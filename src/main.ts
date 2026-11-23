import { AmbientLight, Vector3, type Light } from 'three';
import { CAPTIONS, type CueId } from './audio/captions';
import { createAudioEngine } from './audio/engine';
import {
  canOpenDoor,
  createOutside as createWalk,
  ghostSignal,
  openDoor,
  resolveOutside,
  START_POSITION,
  stepOutside,
  type BeatId,
  type OutsideState,
} from './game/outside';
import {
  canReadNotebook,
  createHall as createHallState,
  HALL_START,
  hallSignal,
  NOTEBOOK_TEXT,
  readNotebook,
  resolveHall,
  stepHall,
  type HallState,
} from './game/hall';
import {
  createPontianak as createPontianakState,
  cryCaption,
  cryLoudness,
  laughCaption,
  pontianakSignal,
  stepPontianak,
  useElectric,
  type PontianakEvent,
  type PontianakInput,
  type PontianakState,
} from './game/pontianak';
import { createFirstPersonControls } from './render/controls';
import { createPontianak } from './render/pontianak';
import { createHands, HAND_LAYER, TORCH_LEVELS } from './render/hands';
import { createHall } from './render/hall';
import { createOutside } from './render/outside';
import { createStatsPanel } from './render/stats';
import { createRenderContext, EYE_HEIGHT } from './render/scene';
import { createHelpPanel } from './ui/help';
import { createNoteOverlay } from './ui/notes';
import { createPhase1Screens, type Phase1Screen } from './ui/phase1';
import { createPromptLine } from './ui/prompt';

/**
 * Phase 1 (v22): the walk outside the manor, from the graveyard lane to the front door, with sound.
 * Phase 2 (v26): through the door into the dark hall (old sheeted and broken furniture, portraits,
 * the chandelier, the notebook).
 * v30: 10 to 20 s after you come in, the pontianak wakes and hunts (logic in `game/pontianak.ts`).
 * The interior game of v19 to v21 is kept in `main-interior.ts` and is not loaded.
 *
 * Testing aids in the address (all optional):
 *   ?skip=1     no title screen (the mouse still has to be captured by a click)
 *   ?z=10       start at that z along the lane (44 = the start, 0 = the gate, -18 = the yard by the door)
 *   ?yaw=90     start looking that way, in degrees (0 = north, towards the manor)
 *   ?hall=1     start inside the hall (phase 2), skipping the walk (?x= and ?z= place you in it)
 *   ?light=1    start with the flashlight on (?power=1..3 sets its power)
 *   ?wake=2     the pontianak wakes after that many seconds in the hall (testing)
 *   ?show=1     the pontianak hangs still in front of you, 4 m away (screenshots of her look)
 *   ?auto=1     the hall runs without a captured mouse (for headless checks with ?clean=1)
 *   ?clean=1    hide all on-screen text and the hands, for screenshots (also skips the title)
 */
const app = document.getElementById('app');
if (!app) throw new Error('#app not found');
app.style.cssText = 'position:fixed;inset:0;background:#050507;overflow:hidden;';

const params = new URLSearchParams(window.location.search);
const clean = params.get('clean') === '1';
const autoplay = params.get('auto') === '1';
const startZ = Number.isFinite(Number(params.get('z'))) && params.has('z') ? Number(params.get('z')) : START_POSITION.z;

const ctx = createRenderContext(app);
ctx.camera.far = 420;
ctx.camera.updateProjectionMatrix();
for (const child of ctx.scene.children) {
  if (child instanceof AmbientLight) child.intensity = 0.25; // the outside gets its light from the moon
}
const world = createOutside(ctx.scene, ctx.camera);
ctx.scene.add(world.group);
const outsideFog = ctx.scene.fog;
const hall = createHall(ctx.camera);
ctx.scene.add(hall.group);
const ghost = createPontianak();
hall.group.add(ghost.group);
const baseAmbient = ctx.scene.children.filter((c): c is AmbientLight => c instanceof AmbientLight);

const audio = createAudioEngine();
const prompt = createPromptLine(app);
const hands = createHands(ctx.camera);
const stats = createStatsPanel(ctx.camera, ctx.renderer);
let frameDt = 0;

// Two passes: the world, then the hands on their own layer over it, so they never sink into a fence.
// Lights light both layers. The sky sphere replaces the flat background colour.
ctx.scene.background = null;
ctx.renderer.setClearColor(0x05070d, 1);
ctx.renderer.autoClear = false;
ctx.scene.traverse((o) => {
  if ((o as Light).isLight && o.layers.mask === 1) o.layers.enableAll();
});
function renderFrame(): void {
  const { renderer, scene, camera } = ctx;
  stats.beginGpu();
  renderer.clear();
  camera.layers.set(0);
  renderer.render(scene, camera);
  renderer.clearDepth();
  camera.layers.set(HAND_LAYER);
  renderer.render(scene, camera);
  camera.layers.set(0);
  stats.endGpu();
  stats.end(frameDt);
}
const lens = new Vector3();
let rayOn = true;
// A small dot in the middle: the end of the ray pointer. The objective is always on screen, top left.
const dot = document.createElement('div');
dot.style.cssText =
  'position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;' +
  'background:rgba(190,235,255,0.75);box-shadow:0 0 6px rgba(95,208,255,0.8);pointer-events:none;display:none;';
app.appendChild(dot);
const objective = document.createElement('div');
objective.textContent = 'Reach the front door of the manor · H: help';
objective.style.cssText =
  'position:absolute;left:14px;top:12px;color:#7f98a8;font:13px system-ui,sans-serif;letter-spacing:0.05em;' +
  'pointer-events:none;text-shadow:0 0 4px #000;display:none;';
app.appendChild(objective);
const help = createHelpPanel(app, closeHelp);
const note = createNoteOverlay(app, closeNote);
// A black cover for the passage through the door into the hall.
const blackout = document.createElement('div');
blackout.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;';
app.appendChild(blackout);
type Mode = 'outside' | 'hall';
let mode: Mode = 'outside';
let hallState: HallState = createHallState();
let hallFade = 0;
let hallSounds: Array<{ at: number; cue: CueId; every: number }> = [];
let pont: PontianakState = createPontianakState(1);
let power: 1 | 2 | 3 = 1;
let nextCry = 0;
let laughNext = true;
let nextCrawl = 0;
let hallOver = false;
// The end of a run in the hall: captured (won) or lost. Plain screen, the phone's cold voice.
const endCard = document.createElement('div');
endCard.style.cssText =
  'position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;' +
  'text-align:center;background:rgba(0,0,0,0.88);color:#cfd8dc;font:16px system-ui,sans-serif;';
app.appendChild(endCard);
function showEnd(won: boolean, why: string): void {
  hallOver = true;
  document.exitPointerLock();
  endCard.replaceChildren();
  const h = document.createElement('h1');
  h.textContent = won ? 'The pontianak is in the bottle' : 'The hall takes you';
  h.style.cssText = `font:600 34px Georgia,serif;letter-spacing:0.06em;margin:0;color:${won ? '#e8eef5' : '#ff6a6a'};`;
  const p = document.createElement('p');
  p.textContent = why;
  p.style.cssText = 'max-width:34em;line-height:1.55;color:#9fb4bd;margin:0;';
  const again = document.createElement('button');
  again.textContent = 'Try the hall again';
  again.style.cssText = 'font:16px system-ui,sans-serif;padding:10px 30px;color:#cfd8dc;background:#0b1424;border:1px solid #6f8fa8;border-radius:8px;cursor:pointer;';
  again.addEventListener('click', () => {
    endCard.style.display = 'none';
    enterHall();
    hallFade = 0;
    controls.lock();
  });
  endCard.append(h, p, again);
  endCard.style.display = 'flex';
}
if (clean) {
  prompt.hide();
  hands.setVisible(false);
  stats.setVisible(false);
}

let walk: OutsideState = createWalk();
let started = params.get('skip') === '1' || clean;
let phoneOn = false;
let bushEyes = 0;
let bushEyesTarget = 0;
let doorEyes = 0;
let doorEyesTarget = 0;
let endTime = -1;
let stepDistance = 0;
/** Things that happen a few seconds after a beat. Time here is game time, so it stops when paused. */
let later: Array<{ at: number; run: () => void }> = [];

function after(seconds: number, run: () => void): void {
  later.push({ at: walk.time + seconds, run });
}

function cue(id: CueId): void {
  audio.play(id);
  const caption = CAPTIONS[id];
  if (caption) prompt.say(caption, 4200);
}

const controls = createFirstPersonControls(
  ctx.camera,
  ctx.renderer.domElement,
  () => refreshScreen(),
  (from, to) => (mode === 'hall' ? resolveHall(from, to) : resolveOutside(from, to)),
  2.3,
);

function place(): void {
  ctx.camera.position.set(0, EYE_HEIGHT, startZ);
  controls.setLook(Number(params.get('yaw')) || 0, Number(params.get('pitch')) || 0);
}

/** Through the door: the outside goes away, the dark hall comes up out of black. */
function enterHall(): void {
  mode = 'hall';
  hallState = createHallState();
  hallFade = 1;
  world.group.visible = false;
  world.setPointerEnabled(false);
  hall.enter(ctx.scene);
  hall.setNotebookTaken(false);
  pont = createPontianakState(1 + Math.floor(Math.random() * 1e6));
  if (params.has('wake')) pont = { ...pont, wakeAt: Math.max(0, Number(params.get('wake')) || 0) };
  if (params.get('show') === '1') {
    const at = { x: 0, y: 1.9, z: HALL_START.z - 2.6 };
    pont = { ...pont, phase: 'weak', phaseTime: -1e9, pos: at, target: at, wakeAt: 0 };
  }
  nextCry = 0;
  nextCrawl = 0;
  hallOver = false;
  endCard.style.display = 'none';
  for (const a of baseAmbient) a.intensity = 0.01;
  ctx.camera.position.set(HALL_START.x, EYE_HEIGHT, HALL_START.z);
  controls.setLook(0, 0);
  audio.enterHall();
  later = [];
  // The house is not quiet: a board, the chandelier, the walls. Times in seconds of hall time.
  hallSounds = [
    { at: 6, cue: 'floorCreak', every: 14 },
    { at: 13.3, cue: 'chandelier', every: 17 },
    { at: 24, cue: 'groan', every: 47 },
    { at: 3, cue: 'chain', every: 11 },
    { at: 9, cue: 'spiders', every: 19 },
    { at: 18, cue: 'knock', every: 29 },
    { at: 33, cue: 'upstairs', every: 41 },
    { at: 44, cue: 'whisper', every: 37 },
  ];
  objective.textContent = 'The hall. Look around with the flashlight (F) · H: help';
}
function leaveHall(): void {
  mode = 'outside';
  hall.group.visible = false;
  world.group.visible = true;
  ctx.scene.fog = outsideFog;
  for (const a of baseAmbient) a.intensity = 0.25;
  blackout.style.opacity = '0';
  objective.textContent = 'Reach the front door of the manor · H: help';
}
function startRun(): void {
  audio.start(); // from the Start click: browsers allow audio only after a gesture (R19.1)
  leaveHall();
  walk = createWalk();
  later = [];
  phoneOn = false;
  bushEyes = bushEyesTarget = doorEyes = doorEyesTarget = 0;
  endTime = -1;
  stepDistance = 0;
  world.setDoorOpen(0);
  world.setBushEyes(0);
  world.setDoorEyes(0);
  hands.setLight(false);
  hands.setPower(1);
  power = 1;
  help.hide();
  place();
  started = true;
  refreshScreen();
  controls.lock();
}

const screens = createPhase1Screens(app, { onStart: startRun, onRestart: startRun });

function wantedScreen(): Phase1Screen | null {
  if (!started) return 'title';
  if (help.isOpen || note.isOpen) return null;
  if (mode === 'hall') return !controls.isLocked && !clean && !autoplay && !hallOver ? 'paused' : null;
  if (!controls.isLocked && !walk.finished) return clean ? null : 'paused';
  return null;
}

function refreshScreen(): void {
  const want = wantedScreen();
  if (want === screens.current) return;
  if (want === null) screens.hide();
  else screens.show(want);
}

/** What happens at each beat: a sound, a caption, and sometimes something to see. */
function onBeat(beat: BeatId): void {
  switch (beat) {
    case 'owl':
      cue('owl');
      break;
    case 'dog':
      cue('dog');
      break;
    case 'moon':
      cue('dogStops');
      after(1.2, () => {
        cue('cry');
        world.startMoonFigure();
      });
      break;
    case 'gate':
      cue('leaves');
      bushEyesTarget = 1;
      after(2, () => cue('feet'));
      break;
    case 'pass':
      cue('creak');
      break;
    case 'door':
      doorEyesTarget = 1;
      after(2.5, () => cue('giggle'));
      after(3.8, () => {
        doorEyesTarget = 0;
        cue('running');
      });
      after(6, () => audio.hush());
      break;
    case 'end':
      endTime = 0;
      break;
  }
}

const END_FADE_START = 3;
const END_FADE_LENGTH = 2.5;

function pushDoor(): void {
  const r = openDoor(walk, { x: ctx.camera.position.x, z: ctx.camera.position.z });
  walk = r.state;
  for (const b of r.fired) onBeat(b);
}

/** Opens the help panel. The mouse is released so the panel can be clicked shut. */
function openHelp(): void {
  help.show();
  document.exitPointerLock();
}

/** Picks up the notebook and reads it. The mouse is released so the page can be clicked shut. */
function openNotebook(): void {
  const p = { x: ctx.camera.position.x, z: ctx.camera.position.z };
  if (!canReadNotebook(p)) return;
  const first = !hallState.notebookRead;
  hallState = readNotebook(hallState, p);
  hall.setNotebookTaken(true);
  cue('page');
  note.show(NOTEBOOK_TEXT);
  document.exitPointerLock();
  if (first) objective.textContent = 'Be careful in the hall. Keep the light with you · H: help';
}
function closeNote(): void {
  note.hide();
  controls.lock();
  refreshScreen();
}
function closeHelp(): void {
  help.hide();
  controls.lock();
  refreshScreen();
}

// A click while the ray points at the help sign opens the help.
window.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || !started || !controls.isLocked) return;
  if (mode === 'hall') {
    if (hall.helpHovered) openHelp();
    else if (hall.notebookHovered) openNotebook();
  } else if (!walk.finished && world.helpHovered) openHelp();
});

// Right click: the electric button, like Q.
window.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('mousedown', (e) => {
  if (e.button === 2 && started && (controls.isLocked || autoplay) && mode === 'hall') electric();
});
window.addEventListener('keydown', (e) => {
  if (e.repeat || !started) return;
  if (e.code === 'KeyH') {
    if (help.isOpen) closeHelp();
    else if (controls.isLocked && (mode === 'hall' || !walk.finished)) openHelp();
    return;
  }
  if (e.code === 'KeyP') {
    prompt.say(stats.toggle() ? 'Performance panel on.' : 'Performance panel off.', 1500);
    return;
  }
  if (e.code === 'KeyM') {
    prompt.say(audio.toggleMute() ? 'Sound off.' : 'Sound on.', 1800);
    return;
  }
  if ((!controls.isLocked && !autoplay) || (mode === 'outside' && walk.finished)) return;
  if (e.code === 'KeyR') {
    rayOn = !rayOn;
    prompt.say(rayOn ? 'Ray pointer on.' : 'Ray pointer off.', 1500);
  } else if (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3') {
    const lvl = Number(e.code.slice(5)) as 1 | 2 | 3;
    hands.setPower(lvl);
    power = lvl;
    if (!phoneOn) {
      phoneOn = true;
      hands.setLight(true);
    }
    audio.play('click');
    prompt.say(`Flashlight power ${lvl}.`, 1500);
  } else if (e.code === 'KeyQ') {
    if (mode === 'hall') electric();
  } else if (e.code === 'KeyF') {
    phoneOn = !phoneOn;
    hands.setLight(phoneOn);
    audio.play('click');
  } else if (e.code === 'KeyE') {
    if (mode === 'outside') pushDoor();
    else if (canReadNotebook({ x: ctx.camera.position.x, z: ctx.camera.position.z })) openNotebook();
    else if (ctx.camera.position.z > -2.2 && Math.abs(ctx.camera.position.x) < 1.6) prompt.say('The door will not open.', 2200);
  }
});

place();
if (params.get('hall') === '1') {
  started = true;
  enterHall();
  hallFade = 0;
  if (params.has('x')) ctx.camera.position.x = Number(params.get('x')) || 0;
  if (params.has('z')) ctx.camera.position.z = startZ;
  controls.setLook(Number(params.get('yaw')) || 0, Number(params.get('pitch')) || 0);
}
if (params.has('power')) {
  power = Math.min(3, Math.max(1, Number(params.get('power')) || 1)) as 1 | 2 | 3;
  hands.setPower(power);
}
if (params.get('light') === '1') {
  phoneOn = true;
  hands.setLight(true);
}
if (started && clean && !phoneOn) hands.setLight(false);
refreshScreen();

let last = performance.now();
let lastX = ctx.camera.position.x;
let lastZ = ctx.camera.position.z;
function frame(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  frameDt = dt;
  stats.begin();
  controls.update(dt);
  if (mode === 'hall') {
    hallFrame(dt);
    requestAnimationFrame(frame);
    return;
  }
  // Game time runs only while the walk is going and the mouse is captured (pause = release the mouse).
  const playing = started && controls.isLocked && !walk.finished;
  world.setPointerEnabled(playing && rayOn);
  const showHud = !clean && started && !walk.finished;
  dot.style.display = showHud && controls.isLocked ? 'block' : 'none';
  objective.style.display = showHud ? 'block' : 'none';
  let walking = 0;
  if (playing) {
    const p = { x: ctx.camera.position.x, z: ctx.camera.position.z };
    const moved = Math.hypot(p.x - lastX, p.z - lastZ);
    walking = dt > 0 && moved / dt > 0.3 ? 1 : 0;
    stepDistance += moved;
    if (stepDistance > 0.8) {
      stepDistance = 0;
      audio.step();
    }
    const r = stepOutside(walk, dt, p);
    walk = r.state;
    for (const b of r.fired) onBeat(b);
    const due = later.filter((l) => l.at <= walk.time);
    later = later.filter((l) => l.at > walk.time);
    for (const l of due) l.run();
    prompt.setPrompt(canOpenDoor(walk, p) ? 'E: push the door open' : null);
  } else if (!walk.finished) {
    prompt.setPrompt(null);
  }
  lastX = ctx.camera.position.x;
  lastZ = ctx.camera.position.z;

  // The door opens, the light spills out, and the screen fades to black (the door shuts behind you).
  if (walk.finished && endTime >= 0) {
    endTime += dt;
    prompt.setPrompt(null);
    world.setDoorOpen(endTime / 2);
    if (endTime > 1 && !endSoundPlayed) {
      endSoundPlayed = true;
      cue('doorShut');
    }
    if (endTime >= END_FADE_START) blackout.style.opacity = String(Math.min(1, (endTime - END_FADE_START) / END_FADE_LENGTH));
    if (endTime >= END_FADE_START + END_FADE_LENGTH) enterHall();
  } else {
    endSoundPlayed = false;
  }

  bushEyes += (bushEyesTarget - bushEyes) * Math.min(1, dt * 0.8);
  doorEyes += (doorEyesTarget - doorEyes) * Math.min(1, dt * 3);
  world.setBushEyes(bushEyes);
  world.setDoorEyes(doorEyes);
  hands.update(dt, walking, ghostSignal(walk, { x: ctx.camera.position.x, z: ctx.camera.position.z }));
  ctx.camera.updateMatrixWorld();
  world.setRayOrigin(hands.lensWorldPosition(lens));
  world.update(dt, ctx.camera.position.x, ctx.camera.position.z);
  refreshScreen();
  renderFrame();
  requestAnimationFrame(frame);
}
let endSoundPlayed = false;
let hallLastX = HALL_START.x;
let hallLastZ = HALL_START.z;
/** One frame inside the hall. */
function hallFrame(dt: number): void {
  const playing = started && (controls.isLocked || autoplay) && !help.isOpen && !note.isOpen;
  const p = { x: ctx.camera.position.x, z: ctx.camera.position.z };
  hall.setPointerEnabled(playing && rayOn);
  const showHud = !clean && started;
  dot.style.display = showHud && controls.isLocked ? 'block' : 'none';
  objective.style.display = showHud ? 'block' : 'none';
  let walking = 0;
  const live = playing && !hallOver;
  if (live) {
    hallState = stepHall(hallState, dt);
    pontianakFrame(dt, p);
    const moved = Math.hypot(p.x - hallLastX, p.z - hallLastZ);
    walking = dt > 0 && moved / dt > 0.3 ? 1 : 0;
    stepDistance += moved;
    if (stepDistance > 0.75) {
      stepDistance = 0;
      audio.step('wood');
    }
    for (const s of hallSounds) {
      if (hallState.time >= s.at) {
        s.at += s.every;
        cue(s.cue);
      }
    }
    const reach = canReadNotebook(p);
    prompt.setPrompt(reach ? (hallState.notebookRead ? 'E: read the notebook again' : 'E: pick up the old notebook') : null);
  } else {
    prompt.setPrompt(null);
  }
  hallLastX = p.x;
  hallLastZ = p.z;
  if (hallFade > 0) hallFade = Math.max(0, hallFade - dt / 2.5);
  blackout.style.opacity = String(hallFade);
  hands.update(dt, walking, Math.max(hallSignal(hallState, p), pontianakSignal(pont, p)));
  ctx.camera.updateMatrixWorld();
  ghost.update(dt, pont, ctx.camera.position, !!reducedMotion);
  hall.setRayOrigin(hands.lensWorldPosition(lens));
  hall.update(dt, p.x, p.z);
  refreshScreen();
  renderFrame();
}
const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const toHer = new Vector3();
const forward = new Vector3();
const headPos = new Vector3();
/** What the logic needs this frame: where you stand, the power, and whether the beam is on her. */
function pontInput(p: { x: number; z: number }): PontianakInput {
  let lit = false;
  if (phoneOn && pont.phase !== 'asleep') {
    ghost.headPosition(headPos);
    toHer.copy(headPos).sub(ctx.camera.position);
    const d = toHer.length();
    ctx.camera.getWorldDirection(forward);
    const lvl = TORCH_LEVELS[power - 1];
    lit = d < lvl.distance && forward.angleTo(toHer) < lvl.angle * 0.85 + Math.min(0.25, 0.5 / Math.max(d, 0.5));
  }
  return { player: p, power: phoneOn ? power : 0, lit };
}
function sanityText(): string {
  if (pont.phase === 'asleep') return 'Be careful in the hall. Keep the light with you · H: help';
  const weak = Math.round(pont.weakness * 100);
  return `Sanity ${Math.round(pont.sanity)} · She is weakened ${weak}%${pont.phase === 'weak' ? ' · Q: electric NOW' : ''} · H: help`;
}
function onGhost(ev: PontianakEvent): void {
  switch (ev) {
    case 'wake':
      cue('crawl');
      nextCry = pont.time + 1.5; // she laughs soon after she wakes
      prompt.say('Something moves on the ceiling. Find her with the light.', 3500);
      break;
    case 'tongueHit':
      prompt.say('The tongue lashes across you. Your sanity drops.', 3000);
      break;
    case 'lunge':
      cue('lunge');
      break;
    case 'repelled':
      cue('repel');
      break;
    case 'weak':
      prompt.say('She hangs weak in the air. Keep the light on her and press Q (electric)!', 4000);
      break;
    case 'recovered':
      prompt.say('She is strong again.', 2000);
      break;
    case 'caught':
      showEnd(false, 'She reached you. Next time, use power 2 or 3 when she rushes at you.');
      break;
    case 'sanityOut':
      showEnd(false, 'Your sanity is gone. Keep the light on, and keep away from her.');
      break;
    default:
      break;
  }
}
let lastPhase = pont.phase;
function pontianakFrame(dt: number, p: { x: number; z: number }): void {
  const r = stepPontianak(pont, dt, pontInput(p));
  pont = r.state;
  for (const ev of r.events) onGhost(ev);
  if (pont.phase === 'tongue' && lastPhase !== 'tongue') cue('tongue');
  lastPhase = pont.phase;
  if (pont.phase !== 'asleep' && pont.outcome === 'playing') {
    // Her cry, inverted: faint when near, loud when far. The caption tells which, for deaf players.
    if (pont.time >= nextCry) {
      nextCry = pont.time + 7 + Math.random() * 4;
      ctx.camera.getWorldDirection(forward);
      const side = forward.x * (pont.pos.z - p.z) - forward.z * (pont.pos.x - p.x);
      const pan = Math.max(-1, Math.min(1, -side / 4));
      // She takes turns: the shrill laugh (mengilai), then the cry.
      if (laughNext) {
        audio.pontianakLaugh(cryLoudness(pont, p), pan);
        prompt.say(laughCaption(pont, p), 3500);
      } else {
        audio.pontianakCry(cryLoudness(pont, p), pan);
        prompt.say(cryCaption(pont, p), 3500);
      }
      laughNext = !laughNext;
    }
    if (pont.phase === 'crawl' && pont.time >= nextCrawl) {
      nextCrawl = pont.time + 5;
      cue('crawl');
    }
  }
  objective.textContent = sanityText();
}
/** The electric button: captures her if she is weak and in the beam. */
function electric(): void {
  if (hallOver || !phoneOn) {
    if (!phoneOn) prompt.say('The flashlight is off. Press F first.', 1800);
    return;
  }
  const p = { x: ctx.camera.position.x, z: ctx.camera.position.z };
  const input = pontInput(p);
  const r = useElectric(pont, input);
  hands.lensWorldPosition(lens);
  ghost.headPosition(headPos);
  ctx.camera.getWorldDirection(forward);
  ghost.zap(lens, input.lit ? headPos : lens.clone().addScaledVector(forward, 3));
  cue('zap');
  if (r.result === 'captured') {
    pont = r.state;
    cue('capture');
    window.setTimeout(() => showEnd(true, 'Captured with the electric light. Sealing her with the iron nail comes in a later version.'), 1600);
  } else if (r.result === 'tooStrong') prompt.say('She is too strong. Weaken her with the light first.', 2200);
  else if (r.result === 'missed') prompt.say('Missed. Keep the beam on her, and get closer.', 2000);
}
// The hall's lights must light the hands too (second pass).
ctx.scene.traverse((o) => {
  if ((o as Light).isLight && o.layers.mask === 1) o.layers.enableAll();
});
requestAnimationFrame(frame);
