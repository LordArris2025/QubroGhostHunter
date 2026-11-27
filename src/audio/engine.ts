import { createRng } from '../game/rng';
import type { CueId } from './captions';

/**
 * All sound is synthesized with the Web Audio API; no sound file is shipped (R19.2). The context
 * starts only after a user gesture (R19.1). A master gain gives volume and mute (R19.3), and a
 * compressor works as a limiter so nothing is ever loud suddenly (R19.8). Silence is used as a tool:
 * at the door the wind and insects fade out.
 */
export interface AudioEngine {
  /** Creates and resumes the audio context. Call from a click or key press. */
  start(): void;
  readonly started: boolean;
  readonly muted: boolean;
  toggleMute(): boolean;
  setVolume(volume: number): void;
  /** Plays one cue. Each cue has its own direction in the stereo field. */
  play(cue: CueId): void;
  /** One footstep, quiet: on gravel outside, on old boards in the hall. Called by the walk loop. */
  step(surface?: 'gravel' | 'wood'): void;
  /** Inside the hall: the wind is only a muffled leak through the boarded windows, the room tone stays. */
  enterHall(): void;
  /** Fades the wind and the insects to nothing: the silence before the door. */
  hush(): void;
  /**
   * v30: the pontianak's cry, inverted as in folklore: `loudness` 0.15 (she is right by you) to 1
   * (far away). `pan` -1 (left) to 1 (right). Still limited by the compressor: never a jump scare.
   */
  pontianakCry(loudness: number, pan: number): void;
  /** v30: her shrill, rising and falling laugh (mengilai), inverted like the cry. */
  pontianakLaugh(loudness: number, pan: number): void;
  /** v32: the room goes silent for `seconds` (the beds fade out), then the sound comes back slowly. */
  silence(seconds: number): void;
  /** v34: a toyol's small giggle from one side (`pan` -1 left to 1 right). Quiet. */
  toyolGiggle(pan: number): void;
  /** v34: tiny bare feet running fast over the boards, from one side. */
  toyolFeet(pan: number): void;
}

const DEFAULT_VOLUME = 0.8;
/** v44: how long the far dog's howl lasts, so the walk can let it finish before the dog stops. */
export const DOG_HOWL_SECONDS = 4.4;
/** v44: the bark and the howl at about the owl's loudness (the old bark was a faint blip). */
const BARK_PEAK = 0.12;
const HOWL_PEAK = 0.12;
/** The levels the wind and insect beds return to after a silence (v32). */
let bedWind = 1;
let bedInsects = 1;

export function createAudioEngine(): AudioEngine {
  const AudioCtx: typeof AudioContext | undefined =
    typeof window !== 'undefined'
      ? (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)
      : undefined;
  let ctx: AudioContext | null = null;
  let master: GainNode;
  let reverbSend: GainNode;
  let wind: GainNode;
  let insects: GainNode;
  // The beds go through their own bus, so fading the bus gives true silence (the LFOs keep moving).
  let windBus: GainNode;
  let insectBus: GainNode;
  let dogBus: GainNode;
  let noise: AudioBuffer;
  let muted = false;
  let volume = DEFAULT_VOLUME;
  let dogTimer: number | undefined;
  /** v44: once the dog has stopped at once, it stays silent until a new walk. */
  let dogStopped = false;
  const rng = createRng(777);

  const now = () => (ctx ? ctx.currentTime : 0);

  function noiseSource(): AudioBufferSourceNode {
    const src = (ctx as AudioContext).createBufferSource();
    src.buffer = noise;
    src.loop = true;
    return src;
  }

  /** A gain node with an envelope: rises over `attack`, falls to 0 over `release`. */
  function envelope(t0: number, attack: number, hold: number, release: number, peak: number): GainNode {
    const g = (ctx as AudioContext).createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + attack);
    g.gain.setValueAtTime(peak, t0 + attack + hold);
    g.gain.linearRampToValueAtTime(0, t0 + attack + hold + release);
    return g;
  }

  /** Connects a voice through an optional pan to the master, with an optional send to the reverb. */
  function out(node: AudioNode, pan: number, wet: number, bus?: AudioNode): void {
    const c = ctx as AudioContext;
    let last: AudioNode = node;
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      last.connect(p);
      last = p;
    }
    last.connect(bus ?? master);
    if (wet > 0) {
      const s = c.createGain();
      s.gain.value = wet;
      last.connect(s);
      s.connect(reverbSend);
    }
  }

  function tone(type: OscillatorType, from: number, to: number, t0: number, length: number): OscillatorNode {
    const o = (ctx as AudioContext).createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + length);
    o.start(t0);
    o.stop(t0 + length + 0.05);
    return o;
  }

  /**
   * v53: the good ghost's hum as she drifts across the lane from left to right: our own five-note tune,
   * soft and close, with a breath of cold air that drifts with her. Quiet, and never a scare.
   */
  function goodHum(t0: number): void {
    const c = ctx as AudioContext;
    const bus = c.createGain();
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.setValueAtTime(-0.6, t0);
      p.pan.linearRampToValueAtTime(0.6, t0 + 3);
      bus.connect(p);
      p.connect(master);
    } else bus.connect(master);
    const send = c.createGain();
    send.gain.value = 0.5;
    bus.connect(send);
    send.connect(reverbSend);
    const notes: ReadonlyArray<readonly [number, number]> = [[440, 0.5], [523.25, 0.42], [493.88, 0.42], [440, 0.5], [329.63, 0.9]];
    let t = t0 + 0.2;
    for (const [hz, len] of notes) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz, t);
      const vibrato = c.createOscillator();
      vibrato.frequency.value = 5.2;
      const depth = c.createGain();
      depth.gain.value = hz * 0.006;
      vibrato.connect(depth);
      depth.connect(o.frequency);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1600;
      o.connect(lp);
      lp.connect(envelope(t, 0.09, len * 0.55, len * 0.45, 0.026)).connect(bus);
      o.start(t);
      vibrato.start(t);
      o.stop(t + len + 0.1);
      vibrato.stop(t + len + 0.1);
      t += len * 0.92;
    }
    const src = noiseSource();
    const band = c.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 900;
    band.Q.value = 0.7;
    src.connect(band);
    band.connect(envelope(t0, 0.8, 1.2, 1.2, 0.012)).connect(bus);
    src.start(t0);
    src.stop(t0 + 3.3);
  }

  function burst(t0: number, length: number, low: number, high: number, peak: number, pan: number, wet = 0): void {
    const c = ctx as AudioContext;
    const src = noiseSource();
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = high;
    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = low;
    const g = envelope(t0, 0.006, length * 0.3, length * 0.7, peak);
    src.connect(hp);
    hp.connect(lp);
    lp.connect(g);
    out(g, pan, wet);
    src.start(t0);
    src.stop(t0 + length + 0.05);
  }

  /**
   * v45 (owner: "a dog goes woof woof ... woof"): a deep, rough "woof" from a big kampung dog. A low voice
   * jumps up and drops in pitch while a resonant filter opens and shuts like a mouth (w-oo-f), a little
   * rasp of breath goes through the same mouth, and a short breathy "f" closes it. Distance dulls the top.
   * (v44's bark was pitched about twice as high and sounded like a yap; v43's was too faint to hear.)
   */
  function bark(t0: number, pitch: number): void {
    const c = ctx as AudioContext;
    const len = 0.24;
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(pitch * 0.85, t0);
    o.frequency.linearRampToValueAtTime(pitch * 1.15, t0 + 0.04);
    o.frequency.exponentialRampToValueAtTime(pitch * 0.7, t0 + len);
    const rasp = noiseSource();
    const raspGain = c.createGain();
    raspGain.gain.value = 0.15;
    const mouth = c.createBiquadFilter();
    mouth.type = 'lowpass';
    mouth.Q.value = 4;
    mouth.frequency.setValueAtTime(320, t0);
    mouth.frequency.linearRampToValueAtTime(950, t0 + 0.04);
    mouth.frequency.exponentialRampToValueAtTime(380, t0 + len);
    const far = c.createBiquadFilter();
    far.type = 'lowpass';
    far.frequency.value = 2000;
    const g = envelope(t0, 0.01, 0.07, 0.16, BARK_PEAK);
    o.connect(mouth);
    rasp.connect(raspGain);
    raspGain.connect(mouth);
    mouth.connect(far);
    far.connect(g);
    out(g, -0.7, 0.6, dogBus);
    // The breathy "f" as the mouth shuts.
    const f = noiseSource();
    const fBand = c.createBiquadFilter();
    fBand.type = 'bandpass';
    fBand.frequency.value = 1700;
    fBand.Q.value = 1.2;
    const fg = envelope(t0 + len - 0.08, 0.01, 0.02, 0.07, BARK_PEAK * 0.15);
    f.connect(fBand);
    fBand.connect(fg);
    out(fg, -0.7, 0.3, dogBus);
    o.start(t0);
    o.stop(t0 + len + 0.05);
    rasp.start(t0, rng.next() * 2);
    rasp.stop(t0 + len + 0.05);
    f.start(t0 + len - 0.08, rng.next() * 2);
    f.stop(t0 + len + 0.05);
  }

  /** "Woof woof ... woof" (owner, v45), then again every 3.5 to 5.5 s, until the dog howls or stops. */
  function barkGroup(): void {
    if (!ctx || dogStopped) return;
    const t = now() + 0.05;
    const pitch = 200 + rng.next() * 40;
    bark(t, pitch);
    bark(t + 0.34 + rng.next() * 0.06, pitch * 0.97);
    bark(t + 1.25 + rng.next() * 0.25, pitch * 0.92);
    dogTimer = window.setTimeout(barkGroup, 3500 + rng.next() * 2000);
  }

  /**
   * v44 (owner: "add a howl, then the dog is frightening"): the long howl of a far dog. In Malay folklore a
   * dog that howls at night has seen a ghost. The voice glides up, holds with a slow quaver that grows,
   * then sinks and fades: a pure tone with a little throat, far off, with a long echo.
   */
  function howl(t0: number): void {
    const c = ctx as AudioContext;
    const L = DOG_HOWL_SECONDS;
    const base = 330 + rng.next() * 40;
    const voice = c.createOscillator();
    voice.type = 'sine';
    const throatTone = c.createOscillator();
    throatTone.type = 'sawtooth';
    for (const o of [voice, throatTone]) {
      o.frequency.setValueAtTime(base, t0);
      o.frequency.linearRampToValueAtTime(base * 1.75, t0 + 1.0);
      o.frequency.linearRampToValueAtTime(base * 1.85, t0 + 2.6);
      o.frequency.linearRampToValueAtTime(base * 1.3, t0 + L - 0.4);
      o.frequency.linearRampToValueAtTime(base * 1.15, t0 + L);
    }
    const quaver = c.createOscillator();
    quaver.frequency.value = 5.3;
    const depth = c.createGain();
    depth.gain.setValueAtTime(3, t0);
    depth.gain.linearRampToValueAtTime(14, t0 + L);
    quaver.connect(depth);
    depth.connect(voice.frequency);
    depth.connect(throatTone.frequency);
    const throatBand = c.createBiquadFilter();
    throatBand.type = 'bandpass';
    throatBand.frequency.value = 900;
    throatBand.Q.value = 1.8;
    const throatGain = c.createGain();
    throatGain.gain.value = 0.45;
    const far = c.createBiquadFilter();
    far.type = 'lowpass';
    far.frequency.value = 2000;
    const g = envelope(t0, 0.7, L - 2.0, 1.3, HOWL_PEAK);
    voice.connect(far);
    throatTone.connect(throatBand);
    throatBand.connect(throatGain);
    throatGain.connect(far);
    far.connect(g);
    out(g, -0.6, 0.9, dogBus);
    for (const o of [voice, throatTone, quaver]) {
      o.start(t0);
      o.stop(t0 + L + 0.05);
    }
  }

  /** v44: the dog falls silent at once (also at the door, so it is never heard inside). */
  function stopDog(): void {
    dogStopped = true;
    if (dogTimer !== undefined) window.clearTimeout(dogTimer);
    dogTimer = undefined;
    if (!ctx) return;
    const t = now();
    dogBus.gain.cancelScheduledValues(t);
    dogBus.gain.setValueAtTime(dogBus.gain.value, t);
    dogBus.gain.linearRampToValueAtTime(0, t + 0.04);
  }

  function reverbImpulse(seconds: number): AudioBuffer {
    const c = ctx as AudioContext;
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (rng.next() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  function build(): void {
    const c = ctx as AudioContext;
    // Master volume, then a limiter so nothing can be loud suddenly.
    master = c.createGain();
    master.gain.value = muted ? 0 : volume;
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 6;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.25;
    master.connect(limiter);
    limiter.connect(c.destination);

    noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = rng.next() * 2 - 1;

    // A cold, open reverb for the far sounds and a longer one for the hall behind the door.
    const convolver = c.createConvolver();
    convolver.buffer = reverbImpulse(2.6);
    reverbSend = c.createGain();
    reverbSend.gain.value = 1;
    const wet = c.createGain();
    wet.gain.value = 0.5;
    reverbSend.connect(convolver);
    convolver.connect(wet);
    wet.connect(master);

    dogBus = c.createGain();
    dogBus.gain.value = 1;
    dogBus.connect(master);

    // Wind (v38, owner: "angin sepoi-sepoi, sayup"): a soft, faraway night breeze. Two thin bands of
    // filtered noise (a breathy "hoo" and a faint high sigh through the trees), quiet, with gusts at random
    // times and lengths and long calm gaps, never a steady rise and fall (v37's even 7.7 s swell sounded
    // like waves on a beach).
    const windSrc = noiseSource();
    const windBand = c.createBiquadFilter();
    windBand.type = 'bandpass';
    windBand.frequency.value = 620;
    windBand.Q.value = 1.6;
    const sighBand = c.createBiquadFilter();
    sighBand.type = 'bandpass';
    sighBand.frequency.value = 1500;
    sighBand.Q.value = 5;
    const sighGain = c.createGain();
    sighGain.gain.value = 0.35;
    // Far away: the top end rolled off.
    const far = c.createBiquadFilter();
    far.type = 'lowpass';
    far.frequency.value = 2400;
    wind = c.createGain();
    wind.gain.value = 0.012;
    windBus = c.createGain();
    windBus.gain.value = 0;
    windSrc.connect(windBand);
    windSrc.connect(sighBand);
    sighBand.connect(sighGain);
    windBand.connect(far);
    sighGain.connect(far);
    far.connect(wind);
    wind.connect(windBus);
    windBus.connect(master);
    windSrc.start();
    // Gusts: each one swells in, holds a little, sighs away; the pitch lifts slightly with its strength.
    const gusts = (from: number): number => {
      let t = from;
      while (t < from + 40) {
        const calm = 2.5 + rng.next() * 7;
        const rise = 1.6 + rng.next() * 2.4;
        const hold = 0.4 + rng.next() * 1.8;
        const fall = 2.2 + rng.next() * 3.5;
        const peak = 0.03 + rng.next() * 0.035;
        const g = wind.gain;
        const at = t + calm;
        g.setTargetAtTime(0.012, t, 1.2);
        g.setTargetAtTime(peak, at, rise / 3);
        g.setTargetAtTime(0.01, at + rise + hold, fall / 3);
        windBand.frequency.setTargetAtTime(560 + peak * 3000, at, rise / 3);
        windBand.frequency.setTargetAtTime(560, at + rise + hold, fall / 3);
        // A strong gust stirs the leaves a little, far off.
        if (peak > 0.05) burst(at + rise * 0.7, hold + 1.2, 2500, 6500, 0.004, (rng.next() - 0.5) * 1.4, 0.4);
        t = at + rise + hold + fall;
      }
      return t;
    };
    let gustEnd = gusts(c.currentTime + 2);
    window.setInterval(() => {
      if (c.currentTime > gustEnd - 15) gustEnd = gusts(gustEnd);
    }, 5000);

    // A low room tone under everything.
    const toneSrc = noiseSource();
    const toneLow = c.createBiquadFilter();
    toneLow.type = 'lowpass';
    toneLow.frequency.value = 90;
    const toneGain = c.createGain();
    toneGain.gain.value = 0.01; // v38: was 0.11 through the wind gain of 0.09
    toneSrc.connect(toneLow);
    toneLow.connect(toneGain);
    toneGain.connect(windBus); // not through the gusts: the room tone stays steady
    toneSrc.start();

    // Night insects: high noise pulsed at about 6 Hz, in slow waves.
    const inSrc = noiseSource();
    const inHigh = c.createBiquadFilter();
    inHigh.type = 'highpass';
    inHigh.frequency.value = 3600;
    const inBand = c.createBiquadFilter();
    inBand.type = 'bandpass';
    inBand.frequency.value = 6200;
    inBand.Q.value = 9;
    insects = c.createGain();
    insects.gain.value = 0.014;
    insectBus = c.createGain();
    insectBus.gain.value = 0;
    const pulse = c.createOscillator();
    pulse.frequency.value = 6.2;
    const pulseDepth = c.createGain();
    pulseDepth.gain.value = 0.01;
    pulse.connect(pulseDepth);
    pulseDepth.connect(insects.gain);
    inSrc.connect(inHigh);
    inHigh.connect(inBand);
    inBand.connect(insects);
    insects.connect(insectBus);
    insectBus.connect(master);
    inSrc.start();
    pulse.start();

    const t = c.currentTime;
    windBus.gain.linearRampToValueAtTime(1, t + 3);
    insectBus.gain.linearRampToValueAtTime(1, t + 4);
  }

  function owl(): void {
    const c = ctx as AudioContext;
    const t = now() + 0.05;
    [[430, 395, 0], [360, 330, 0.75]].forEach(([a, b, d]) => {
      const t0 = t + (d as number);
      const o = tone('sine', a as number, b as number, t0, 0.5);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      const g = envelope(t0, 0.06, 0.2, 0.25, 0.16);
      o.connect(lp);
      lp.connect(g);
      out(g, 0.7, 0.6);
    });
  }

  function cry(peak = 0.035, pan = 0.35): void {
    const c = ctx as AudioContext;
    const t = now() + 0.1;
    const o = c.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(520, t);
    o.frequency.linearRampToValueAtTime(760, t + 1.6);
    o.frequency.linearRampToValueAtTime(470, t + 3.4);
    const vib = c.createOscillator();
    vib.frequency.value = 5.8;
    const vd = c.createGain();
    vd.gain.value = 18;
    vib.connect(vd);
    vd.connect(o.frequency);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    const g = envelope(t, 0.9, 1.3, 1.3, peak); // very faint: in folklore, faint means near
    o.connect(lp);
    lp.connect(g);
    out(g, pan, 0.9);
    o.start(t);
    vib.start(t);
    o.stop(t + 3.6);
    vib.stop(t + 3.6);
  }

  /**
   * Mengilai: a long shrill woman's laugh, "hi-hi-hi-hiii", that climbs and then trails down into a
   * thin wail. Each syllable is a breathy vowel: a pitched voice through two formant filters plus air.
   */
  function laugh(peak: number, pan: number): void {
    const c = ctx as AudioContext;
    const t0 = now() + 0.05;
    const bus = c.createGain();
    bus.gain.value = 1;
    const f1 = c.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.value = 950;
    f1.Q.value = 3;
    const f2 = c.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.value = 2700;
    f2.Q.value = 4;
    const mix = c.createGain();
    mix.gain.value = 1;
    bus.connect(f1);
    bus.connect(f2);
    f1.connect(mix);
    f2.connect(mix);
    out(mix, pan, 0.9);
    const n = 9 + Math.floor(rng.next() * 4);
    let t = t0;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      // Up for the first half, then down; the last syllable is long, a trailing wail.
      const pitch = 760 + 520 * Math.sin(Math.PI * Math.min(1, k * 1.3)) + rng.next() * 40;
      const last = i === n - 1;
      const len = last ? 1.6 : 0.11 + rng.next() * 0.04;
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(pitch * 1.06, t);
      o.frequency.exponentialRampToValueAtTime(pitch * (last ? 0.6 : 0.9), t + len);
      const vib = c.createOscillator();
      vib.frequency.value = 6.5;
      const vd = c.createGain();
      vd.gain.value = last ? 22 : 10;
      vib.connect(vd);
      vd.connect(o.frequency);
      const g = envelope(t, 0.015, len * 0.35, len * 0.6, peak);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      vib.start(t);
      o.stop(t + len + 0.05);
      vib.stop(t + len + 0.05);
      // Breath on each "hi".
      const air = noiseSource();
      const ag = envelope(t, 0.01, len * 0.2, len * 0.5, peak * 0.5);
      air.connect(ag);
      ag.connect(bus);
      air.start(t);
      air.stop(t + len + 0.05);
      t += len + 0.05 + rng.next() * 0.03;
    }
  }
  function creak(): void {
    const c = ctx as AudioContext;
    const t = now() + 0.02;
    const o = tone('sawtooth', 66, 88, t, 1.5);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 14;
    bp.frequency.setValueAtTime(280, t);
    bp.frequency.linearRampToValueAtTime(820, t + 0.9);
    bp.frequency.linearRampToValueAtTime(420, t + 1.5);
    const g = envelope(t, 0.12, 1.0, 0.4, 0.13);
    o.connect(bp);
    bp.connect(g);
    out(g, -0.2, 0.35);
    burst(t, 1.3, 800, 3000, 0.02, -0.2);
  }

  function giggle(pan = 0.55, peak = 0.07, pitch = 1): void {
    const c = ctx as AudioContext;
    const t = now() + 0.05;
    for (let i = 0; i < 4; i++) {
      const t0 = t + i * 0.13;
      const o = tone('sine', (880 + i * 40) * pitch, (1300 + i * 60) * pitch, t0, 0.08);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3000;
      const g = envelope(t0, 0.01, 0.03, 0.05, peak);
      o.connect(lp);
      lp.connect(g);
      out(g, pan, 0.4);
    }
  }

  /** A slow wooden creak: a sawtooth through a narrow, moving band. `pitch` scales it, `pan` places it. */
  function woodCreak(pitch: number, length: number, peak: number, pan: number, wet: number): void {
    const c = ctx as AudioContext;
    const t = now() + 0.02;
    const o = tone('sawtooth', 48 * pitch, 62 * pitch, t, length);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 18;
    bp.frequency.setValueAtTime(380 * pitch, t);
    bp.frequency.linearRampToValueAtTime(620 * pitch, t + length * 0.6);
    bp.frequency.linearRampToValueAtTime(450 * pitch, t + length);
    const g = envelope(t, length * 0.2, length * 0.5, length * 0.3, peak);
    o.connect(bp);
    bp.connect(g);
    out(g, pan, wet);
  }

  function groan(): void {
    const c = ctx as AudioContext;
    const t = now() + 0.05;
    const o = tone('sawtooth', 38, 30, t, 3.2);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 160;
    const g = envelope(t, 1.2, 0.8, 1.2, 0.12);
    o.connect(lp);
    lp.connect(g);
    out(g, (rng.next() - 0.5) * 1.2, 0.8);
  }

  function doorShut(): void {
    const t = now() + 0.05;
    const o = tone('sine', 78, 32, t, 0.55);
    const g = envelope(t, 0.008, 0.06, 0.5, 0.3);
    o.connect(g);
    out(g, 0, 0.9);
    burst(t, 0.18, 120, 1100, 0.14, 0, 0.9);
  }

  return {
    get started() {
      return ctx !== null;
    },
    get muted() {
      return muted;
    },
    start() {
      bedWind = 1;
      bedInsects = 1;
      // v44: a new walk has its dog again.
      dogStopped = false;
      if (ctx) {
        dogBus.gain.cancelScheduledValues(now());
        dogBus.gain.setValueAtTime(1, now());
      }
      if (ctx || !AudioCtx) return;
      ctx = new AudioCtx();
      build();
      void ctx.resume();
    },
    toggleMute() {
      muted = !muted;
      if (ctx) master.gain.setTargetAtTime(muted ? 0 : volume, now(), 0.03);
      return muted;
    },
    setVolume(v) {
      volume = Math.min(1, Math.max(0, v));
      if (ctx && !muted) master.gain.setTargetAtTime(volume, now(), 0.03);
    },
    play(cue) {
      if (!ctx) return;
      const t = now();
      switch (cue) {
        case 'owl':
          owl();
          break;
        case 'dog':
          if (dogTimer === undefined && !dogStopped) barkGroup();
          break;
        case 'dogHowl':
          // v44: the dog stops barking to howl, then barks again until it stops at once.
          if (dogStopped) break;
          if (dogTimer !== undefined) window.clearTimeout(dogTimer);
          howl(t + 0.05);
          dogTimer = window.setTimeout(barkGroup, (DOG_HOWL_SECONDS + 0.3) * 1000);
          break;
        case 'dogStops':
          // The dog stops at once, in the middle of a bark.
          stopDog();
          break;
        case 'cry':
          cry();
          break;
        case 'leaves':
          burst(t + 0.02, 1.6, 1800, 4200, 0.06, -0.3, 0.3);
          break;
        case 'goodGhost':
          goodHum(t + 0.02);
          break;
        case 'bookDrop':
          // v53: a small notebook lands on the packed earth: a soft thud, the flap of its pages, a little bounce.
          burst(t + 0.01, 0.16, 90, 700, 0.09, 0.05, 0.12);
          burst(t + 0.015, 0.06, 1400, 5200, 0.025, 0.05, 0.05);
          burst(t + 0.14, 0.07, 110, 600, 0.03, 0.05, 0.08);
          break;
        case 'feet':
          for (let i = 0; i < 5; i++) burst(t + 0.1 + i * 0.5, 0.09, 120, 450, 0.09, 0.5 - i * 0.12, 0.2);
          break;
        case 'creak':
          creak();
          break;
        case 'giggle':
          giggle();
          break;
        case 'running':
          for (let i = 0; i < 10; i++) burst(t + 0.05 + i * 0.11, 0.06, 150, 650, 0.12 - i * 0.01, 0.5 - i * 0.14, 0.4);
          break;
        case 'doorShut':
          doorShut();
          break;
        case 'click':
          burst(t, 0.03, 900, 3200, 0.05, 0.3);
          break;
        case 'floorCreak':
          woodCreak(0.9 + rng.next() * 0.5, 0.7 + rng.next() * 0.5, 0.06, (rng.next() - 0.5) * 1.6, 0.6);
          break;
        case 'chandelier':
          woodCreak(1.8, 1.6, 0.035, 0, 0.7);
          for (let i = 0; i < 4; i++) burst(t + 0.3 + i * 0.25, 0.05, 3500, 8000, 0.012, (rng.next() - 0.5) * 0.4, 0.6);
          break;
        case 'groan':
          groan();
          break;
        case 'page':
          for (let i = 0; i < 3; i++) burst(t + i * 0.22, 0.14, 1500, 6000, 0.03, 0.1, 0.1);
          break;
        case 'whisper': {
          // Breathy hissed syllables, close, drifting from one ear to the other. Kept quiet.
          const side = rng.next() < 0.5 ? -1 : 1;
          for (let i = 0; i < 9; i++) {
            const lo = 1400 + rng.next() * 1200;
            burst(t + i * 0.16 + rng.next() * 0.06, 0.09 + rng.next() * 0.12, lo, lo + 2500, 0.022, side * (0.9 - i * 0.12), 0.25);
          }
          break;
        }
        case 'knock': {
          const pan = (rng.next() - 0.5) * 1.8;
          for (let i = 0; i < 3; i++) burst(t + i * (0.32 + rng.next() * 0.1), 0.07, 50, 260, 0.09, pan, 0.6);
          break;
        }
        case 'upstairs':
          // Heavy, slow and muffled through the ceiling, from the stairs side.
          for (let i = 0; i < 6; i++) burst(t + i * 0.85, 0.12, 40, 180, 0.07, -0.2 + i * 0.08, 0.8);
          woodCreak(0.8, 0.9, 0.03, 0, 0.8);
          break;
        case 'chain':
          for (let i = 0; i < 5; i++) burst(t + i * 0.38, 0.08, 2200, 6500, 0.018, (rng.next() - 0.5) * 0.3, 0.5);
          woodCreak(2.4, 1.2, 0.025, 0, 0.6);
          break;
        case 'spiders':
          for (let i = 0; i < 40; i++) burst(t + rng.next() * 1.8, 0.015, 4000, 9000, 0.01, (rng.next() - 0.5) * 1.8, 0.2);
          break;
        case 'crawl':
          // Fingers and nails scraping over plaster overhead.
          for (let i = 0; i < 10; i++) burst(t + i * 0.13 + rng.next() * 0.05, 0.05, 2500, 7000, 0.016, (rng.next() - 0.5) * 0.8, 0.5);
          break;
        case 'tongue':
          // A wet, drawn-out hiss, then a snap. Quiet.
          burst(t, 1.3, 600, 2600, 0.03, 0, 0.4);
          burst(t + 1.35, 0.08, 200, 1800, 0.06, 0, 0.3);
          break;
        case 'lunge':
          burst(t, 0.7, 300, 3000, 0.05, 0, 0.3);
          tone('sawtooth', 220, 90, t, 0.7).connect(envelope(t, 0.05, 0.2, 0.45, 0.012)).connect(master);
          break;
        case 'repel':
          burst(t, 0.9, 1200, 5000, 0.035, 0, 0.7);
          break;
        case 'zap':
          for (let i = 0; i < 6; i++) burst(t + i * 0.04, 0.03, 3000, 9000, 0.04, 0, 0.1);
          tone('square', 1800, 600, t, 0.25).connect(envelope(t, 0.005, 0.05, 0.2, 0.01)).connect(master);
          break;
        case 'capture':
          tone('sine', 300, 900, t, 1.4).connect(envelope(t, 0.3, 0.6, 0.6, 0.03)).connect(master);
          burst(t + 0.2, 1.4, 500, 3000, 0.02, 0, 0.8);
          break;
        case 'drop':
          // A soft rush of hair and cloth, close and in front. Quiet on purpose: no jump scare.
          burst(t, 0.6, 900, 4200, 0.03, 0, 0.15);
          woodCreak(1.6, 0.4, 0.015, 0, 0.3);
          break;
        case 'pounce':
          for (let i = 0; i < 12; i++) burst(t + i * 0.06, 0.03, 1800, 6000, 0.03, (rng.next() - 0.5) * 0.6, 0.2);
          burst(t + 0.72, 0.4, 500, 2500, 0.035, 0, 0.3);
          break;
        case 'perch':
          woodCreak(1.4, 2.2, 0.04, 0, 0.7);
          for (let i = 0; i < 3; i++) burst(t + 0.4 + i * 0.5, 0.05, 3000, 7000, 0.012, (rng.next() - 0.5) * 0.3, 0.6);
          break;
        case 'lasso':
          // A whip-like whoosh, then the electric hum of the rope.
          burst(t, 0.3, 400, 2400, 0.04, 0.2, 0.1);
          tone('sawtooth', 120, 180, t + 0.25, 0.9).connect(envelope(t + 0.25, 0.05, 0.5, 0.35, 0.008)).connect(master);
          for (let i = 0; i < 8; i++) burst(t + 0.25 + i * 0.09, 0.025, 3500, 9000, 0.025, 0, 0.1);
          break;
        case 'struggle':
          for (let i = 0; i < 7; i++) burst(t + i * 0.035 + rng.next() * 0.02, 0.025, 3000, 9000, 0.03, (rng.next() - 0.5) * 0.4, 0.1);
          break;
        case 'escape':
          burst(t, 0.12, 2000, 8000, 0.05, 0, 0.2);
          burst(t + 0.1, 0.7, 700, 3000, 0.03, 0, 0.6);
          break;
        case 'flicker':
          tone('square', 100, 100, t, 0.5).connect(envelope(t, 0.01, 0.3, 0.2, 0.006)).connect(master);
          burst(t + 0.5, 0.03, 900, 3200, 0.05, 0.3);
          break;
        // ----- v34: the toyol -----
        case 'toyolWake':
          giggle(-0.2, 0.04, 1.15);
          for (let i = 0; i < 8; i++) burst(t + 0.5 + i * 0.09, 0.04, 200, 900, 0.05, -0.4 + i * 0.1, 0.4);
          break;
        case 'steal':
          burst(t, 0.18, 600, 3000, 0.04, 0, 0.1);
          tone('sine', 520, 180, t + 0.1, 0.5).connect(envelope(t + 0.1, 0.02, 0.1, 0.35, 0.012)).connect(master);
          break;
        case 'lightOut':
          burst(t, 0.03, 900, 3200, 0.06, 0.25);
          giggle(-0.3, 0.05, 1.2);
          break;
        case 'tug':
          burst(t, 0.35, 150, 900, 0.06, 0, 0.2);
          break;
        case 'sweets':
          for (let i = 0; i < 6; i++) burst(t + i * 0.07, 0.05, 2500, 7000, 0.02, 0.1, 0.1);
          break;
        case 'munch':
          for (let i = 0; i < 7; i++) burst(t + i * 0.16 + rng.next() * 0.04, 0.04, 1200, 4200, 0.03, (rng.next() - 0.5) * 0.4, 0.3);
          break;
        case 'dust':
          burst(t, 1.8, 2500, 9000, 0.02, 0, 0.7);
          tone('sine', 700, 1500, t, 1.6).connect(envelope(t, 0.2, 0.6, 0.8, 0.008)).connect(master);
          break;
        case 'batteryDead':
          tone('square', 160, 60, t, 0.4).connect(envelope(t, 0.01, 0.15, 0.25, 0.006)).connect(master);
          break;
        case 'batteryBack':
          burst(t, 0.03, 900, 3200, 0.05, 0.3);
          break;
        case 'appear':
          burst(t, 1.1, 300, 1400, 0.025, (rng.next() - 0.5) * 0.4, 0.05);
          break;
        // ----- v43: the front yard -----
        case 'stableChain':
          for (let i = 0; i < 4; i++) burst(t + i * 0.22 + rng.next() * 0.05, 0.05, 2800, 7500, 0.012, 0.6, 0.5);
          break;
        case 'ropeCreak':
          woodCreak(0.9, 1.6, 0.018, 0.5, 0.6);
          break;
        case 'carCritters':
          for (let i = 0; i < 14; i++) burst(t + i * 0.07 + rng.next() * 0.04, 0.025, 2000, 6500, 0.014, -0.5, 0.3);
          break;
        // ----- v36: the orang minyak, being hurt -----
        case 'oilWake':
          // A wet, sticky slither and a slow drip. Quiet.
          burst(t, 1.4, 120, 900, 0.035, (rng.next() - 0.5) * 0.6, 0.6);
          for (let i = 0; i < 4; i++) burst(t + 0.4 + i * 0.35, 0.03, 1500, 4000, 0.015, 0, 0.5);
          break;
        case 'oilSlide':
          burst(t, 0.9, 150, 1400, 0.05, 0, 0.3);
          break;
        case 'hurt':
          // A dull, low thud and a heartbeat: felt more than heard (no loud jump scare).
          tone('sine', 70, 45, t, 0.35).connect(envelope(t, 0.01, 0.1, 0.25, 0.05)).connect(master);
          tone('sine', 65, 45, t + 0.45, 0.3).connect(envelope(t + 0.45, 0.01, 0.08, 0.2, 0.035)).connect(master);
          break;
      }
    },
    pontianakCry(loudness, pan) {
      if (!ctx) return;
      const l = Math.min(1, Math.max(0.15, loudness));
      cry(0.02 + 0.1 * l, Math.max(-1, Math.min(1, pan)));
    },
    pontianakLaugh(loudness, pan) {
      if (!ctx) return;
      const l = Math.min(1, Math.max(0.15, loudness));
      laugh(0.006 + 0.03 * l, Math.max(-1, Math.min(1, pan)));
    },
    toyolGiggle(pan) {
      if (!ctx) return;
      giggle(Math.max(-1, Math.min(1, pan)), 0.05, 1.1 + rng.next() * 0.2);
    },
    toyolFeet(pan) {
      if (!ctx) return;
      const p = Math.max(-1, Math.min(1, pan));
      for (let i = 0; i < 9; i++) burst(now() + 0.03 + i * 0.085, 0.035, 220, 1100, 0.05 - i * 0.003, p, 0.4);
    },
    silence(seconds) {
      if (!ctx) return;
      const t = now();
      for (const [g, level] of [
        [windBus, bedWind],
        [insectBus, bedInsects],
      ] as const) {
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(g.gain.value, t);
        g.gain.linearRampToValueAtTime(0, t + 0.5);
        g.gain.setValueAtTime(0, t + Math.max(0.5, seconds));
        g.gain.linearRampToValueAtTime(level, t + Math.max(0.5, seconds) + 2.5);
      }
    },
    step(surface = 'gravel') {
      if (!ctx) return;
      if (surface === 'wood') {
        // A dull knock on old boards, in the hall's echo; now and then the board gives a little.
        burst(now(), 0.06, 70, 380, 0.05, (rng.next() - 0.5) * 0.3, 0.35);
        if (rng.next() < 0.18) woodCreak(1.2 + rng.next() * 0.4, 0.35, 0.025, (rng.next() - 0.5) * 0.3, 0.3);
        return;
      }
      burst(now(), 0.07, 140, 520 + rng.next() * 260, 0.045, (rng.next() - 0.5) * 0.3);
    },
    enterHall() {
      bedWind = 0.35;
      bedInsects = 0.08;
      stopDog();
      if (!ctx) return;
      const t = now();
      windBus.gain.cancelScheduledValues(t);
      windBus.gain.setValueAtTime(windBus.gain.value, t);
      windBus.gain.linearRampToValueAtTime(0.35, t + 4);
      insectBus.gain.cancelScheduledValues(t);
      insectBus.gain.setValueAtTime(insectBus.gain.value, t);
      insectBus.gain.linearRampToValueAtTime(0.08, t + 4);
    },
    hush() {
      bedWind = 0;
      bedInsects = 0;
      if (!ctx) return;
      const t = now();
      for (const g of [windBus, insectBus]) {
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(g.gain.value, t);
        g.gain.linearRampToValueAtTime(0, t + 1.4);
      }
    },
  };
}
