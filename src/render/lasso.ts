import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Group,
  LatheGeometry,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshStandardMaterial,
  Points,
  PointsMaterial,
  Vector2,
  Vector3,
} from 'three';
/**
 * v32: the electric rope, thrown like a cowboy's lasso from the flashlight. It flies out with a
 * spinning loop, wraps round the weak pontianak in tightening coils and ties her; while she struggles
 * the rope throws sparks; when the beam has held her long enough she is pulled into a glass bottle.
 * Render only: the rules are in `game/pack.ts` (`throwLasso`, the `bound` phase).
 *
 * Calm (reduced motion) and low-flash: no jitter, fewer and dimmer sparks, a steadier glow.
 */
export interface LassoView {
  readonly group: Group;
  /** Throws the rope from `from` towards `to`. `tie` is true if it will wrap her (the logic said 'lassoed'). */
  throwAt(from: Vector3, to: Vector3, tie: boolean): void;
  /** Called every frame. `body` is her middle while she is tied (null when not), `progress` 0..1 the rope's pull. */
  update(dt: number, from: Vector3, body: Vector3 | null, progress: number, calm: boolean, lowFlash: boolean): void;
  /** A burst of sparks on the coils (she struggles). */
  struggle(lowFlash: boolean): void;
  /** She broke free: the rope snaps and falls away. */
  snap(): void;
  /** Captured: the coils shrink into the bottle at `at`, which glows and then fades. */
  bottle(at: Vector3): void;
}
const SPAN = 56;
const COIL = 96;
const SPARKS = 80;
function glowDot(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.25, 'rgba(170,235,255,0.9)');
    r.addColorStop(1, 'rgba(60,160,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
  }
  return new CanvasTexture(c);
}
export function createLasso(): LassoView {
  const group = new Group();
  const dot = glowDot();
  // The span from the lens to her, and the coils round her body. Each is a thin bright core line plus
  // a row of soft glowing points, so the rope reads as thick and electric.
  const spanPos = new Float32Array(SPAN * 3);
  const coilPos = new Float32Array(COIL * 3);
  const spanGeo = new BufferGeometry();
  spanGeo.setAttribute('position', new BufferAttribute(spanPos, 3));
  const coilGeo = new BufferGeometry();
  coilGeo.setAttribute('position', new BufferAttribute(coilPos, 3));
  const coreMat = new LineBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false });
  const glowMat = new PointsMaterial({ map: dot, color: 0x7fd8ff, size: 0.075, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false });
  const spanLine = new Line(spanGeo, coreMat);
  const spanGlow = new Points(spanGeo, glowMat);
  const coilLine = new Line(coilGeo, coreMat);
  const coilGlow = new Points(coilGeo, glowMat);
  for (const o of [spanLine, spanGlow, coilLine, coilGlow]) {
    o.frustumCulled = false;
    group.add(o);
  }
  // Sparks: a small pool of points with velocities.
  const sparkPos = new Float32Array(SPARKS * 3);
  const sparkVel = new Float32Array(SPARKS * 3);
  const sparkLife = new Float32Array(SPARKS);
  const sparkGeo = new BufferGeometry();
  sparkGeo.setAttribute('position', new BufferAttribute(sparkPos, 3));
  const sparkMat = new PointsMaterial({ map: dot, color: 0xc8f2ff, size: 0.05, transparent: true, opacity: 0.95, blending: AdditiveBlending, depthWrite: false, fog: false });
  const sparks = new Points(sparkGeo, sparkMat);
  sparks.frustumCulled = false;
  group.add(sparks);
  // The glass bottle she is pulled into.
  const profile = [
    [0, 0],
    [0.05, 0],
    [0.058, 0.01],
    [0.06, 0.1],
    [0.05, 0.13],
    [0.022, 0.16],
    [0.018, 0.2],
    [0.022, 0.21],
    [0, 0.21],
  ].map(([x, y]) => new Vector2(x, y));
  const glass = new MeshStandardMaterial({ color: 0x9fd0c8, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0, emissive: 0x2a6070, emissiveIntensity: 0, depthWrite: false });
  const bottleMesh = new Mesh(new LatheGeometry(profile, 20), glass);
  const cork = new Mesh(new LatheGeometry([new Vector2(0, 0.2), new Vector2(0.02, 0.2), new Vector2(0.02, 0.235), new Vector2(0, 0.235)], 12), new MeshStandardMaterial({ color: 0x6a4a2a, roughness: 0.9, transparent: true, opacity: 0 }));
  const bottleGroup = new Group();
  bottleGroup.add(bottleMesh, cork);
  bottleGroup.visible = false;
  group.add(bottleGroup);
  type Mode = 'idle' | 'flying' | 'miss' | 'tied' | 'snap' | 'pull';
  let mode: Mode = 'idle';
  let t = 0;
  let time = 0;
  let tie = false;
  const start = new Vector3();
  const end = new Vector3();
  const last = new Vector3();
  let bottleTime = -1;
  const bottleAt = new Vector3();
  let seed = 17;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  /** A rope from a to b with a sag, and an electric jitter. `reach` 0..1 cuts it at that point. */
  function drawSpan(a: Vector3, b: Vector3, reach: number, sag: number, jitter: number): void {
    for (let i = 0; i < SPAN; i++) {
      const u = (i / (SPAN - 1)) * reach;
      const j = i === 0 ? 0 : jitter;
      spanPos[i * 3] = a.x + (b.x - a.x) * u + (rand() - 0.5) * j;
      spanPos[i * 3 + 1] = a.y + (b.y - a.y) * u - Math.sin(Math.PI * u) * sag + (rand() - 0.5) * j;
      spanPos[i * 3 + 2] = a.z + (b.z - a.z) * u + (rand() - 0.5) * j;
    }
    (spanGeo.attributes.position as BufferAttribute).needsUpdate = true;
  }
  /** Coils round a vertical axis at `c`: radius `r`, height `h`, spinning by `spin`. */
  function drawCoil(c: Vector3, r: number, h: number, loops: number, spin: number, jitter: number): void {
    for (let i = 0; i < COIL; i++) {
      const u = i / (COIL - 1);
      const a = u * loops * Math.PI * 2 + spin;
      const rr = r * (0.85 + 0.15 * Math.sin(u * 9 + spin));
      coilPos[i * 3] = c.x + Math.cos(a) * rr + (rand() - 0.5) * jitter;
      coilPos[i * 3 + 1] = c.y + (u - 0.5) * h + (rand() - 0.5) * jitter;
      coilPos[i * 3 + 2] = c.z + Math.sin(a) * rr + (rand() - 0.5) * jitter;
    }
    (coilGeo.attributes.position as BufferAttribute).needsUpdate = true;
  }
  function burst(n: number, around: Vector3, r: number, h: number): void {
    let made = 0;
    for (let i = 0; i < SPARKS && made < n; i++) {
      if ((sparkLife[i] ?? 0) > 0) continue;
      const a = rand() * Math.PI * 2;
      sparkPos.set([around.x + Math.cos(a) * r, around.y + (rand() - 0.5) * h, around.z + Math.sin(a) * r], i * 3);
      sparkVel.set([Math.cos(a) * (0.8 + rand() * 1.6), 0.5 + rand() * 1.8, Math.sin(a) * (0.8 + rand() * 1.6)], i * 3);
      sparkLife[i] = 0.35 + rand() * 0.35;
      made++;
    }
  }
  return {
    group,
    throwAt(from, to, willTie) {
      mode = 'flying';
      t = 0;
      tie = willTie;
      start.copy(from);
      end.copy(to);
    },
    update(dt, from, body, progress, calm, lowFlash) {
      time += dt;
      const jitter = calm || lowFlash ? 0.004 : 0.02;
      const steady = calm || lowFlash ? 0.85 : 0.75 + 0.25 * Math.sin(time * 37) * Math.sin(time * 11);
      t += dt;
      let opacity = 0;
      let coilOn = false;
      if (mode === 'flying') {
        // The loop spins out from the lens to her.
        const k = Math.min(1, t / 0.32);
        const target = body ?? end;
        drawSpan(from, target, k, 0.05, jitter);
        const tip = last.set(spanPos[(SPAN - 1) * 3] ?? 0, spanPos[(SPAN - 1) * 3 + 1] ?? 0, spanPos[(SPAN - 1) * 3 + 2] ?? 0);
        drawCoil(tip, 0.32, 0.04, 1, time * 18, jitter);
        coilOn = true;
        opacity = 0.95;
        if (k >= 1) mode = tie && body ? 'tied' : 'miss';
        t = k >= 1 ? 0 : t;
      } else if (mode === 'miss') {
        // It slaps against nothing (or she shrugs it off) and falls away.
        const k = Math.min(1, t / 0.6);
        last.copy(end).setY(end.y - k * 1.2);
        drawSpan(from, last, 1 - k * 0.6, 0.3 * k, jitter);
        opacity = 0.9 * (1 - k);
        if (k >= 1) mode = 'idle';
      } else if (mode === 'tied' && body) {
        // Coils tighten round her as the pull grows; the span stays taut from the lens.
        const r = 0.34 - 0.14 * progress;
        drawCoil(body, r, 0.95 - 0.25 * progress, 4, time * (calm ? 0.5 : 2.2), jitter);
        drawSpan(from, body, 1, 0.08 * (1 - progress), jitter * 1.5);
        coilOn = true;
        opacity = steady;
      } else if (mode === 'tied' && !body) {
        mode = 'snap';
        t = 0;
      } else if (mode === 'snap') {
        const k = Math.min(1, t / 0.5);
        last.copy(end).setY(end.y - k);
        drawSpan(from, last, 1 - k, 0.4 * k, jitter * 3);
        opacity = 0.9 * (1 - k);
        if (k >= 1) mode = 'idle';
      } else if (mode === 'pull') {
        // The coils shrink into the bottle.
        const k = Math.min(1, t / 1.1);
        last.lerpVectors(end, bottleAt, k);
        drawCoil(last, 0.2 * (1 - k) + 0.02, 0.6 * (1 - k) + 0.02, 4, time * 4, jitter);
        drawSpan(from, last, 1, 0, jitter);
        coilOn = true;
        opacity = 0.9 * (1 - k * 0.7);
        if (k >= 1) mode = 'idle';
      }
      if (body) end.copy(body);
      coreMat.opacity = opacity;
      glowMat.opacity = opacity * (lowFlash ? 0.45 : 0.7);
      coilLine.visible = coilGlow.visible = coilOn;
      spanLine.visible = spanGlow.visible = opacity > 0.01;
      // Sparks fall and fade.
      for (let i = 0; i < SPARKS; i++) {
        const life = sparkLife[i] ?? 0;
        if (life <= 0) {
          sparkPos[i * 3 + 1] = -100;
          continue;
        }
        sparkLife[i] = life - dt;
        sparkVel[i * 3 + 1] = (sparkVel[i * 3 + 1] ?? 0) - 6 * dt;
        for (let k = 0; k < 3; k++) sparkPos[i * 3 + k] = (sparkPos[i * 3 + k] ?? 0) + (sparkVel[i * 3 + k] ?? 0) * dt;
      }
      (sparkGeo.attributes.position as BufferAttribute).needsUpdate = true;
      sparkMat.opacity = lowFlash ? 0.5 : 0.95;
      // The bottle: shows, glows as she goes in, then fades.
      if (bottleTime >= 0) {
        bottleTime += dt;
        bottleGroup.visible = true;
        bottleGroup.position.copy(bottleAt).setY(bottleAt.y - 0.1);
        const show = Math.min(1, bottleTime / 0.3) * (bottleTime > 2.6 ? Math.max(0, 1 - (bottleTime - 2.6) / 0.8) : 1);
        glass.opacity = 0.45 * show;
        (cork.material as MeshStandardMaterial).opacity = show;
        const g = bottleTime > 0.6 && bottleTime < 2.4 ? Math.sin(((bottleTime - 0.6) / 1.8) * Math.PI) : 0;
        glass.emissiveIntensity = (lowFlash ? 0.6 : 1.4) * g;
        if (bottleTime > 3.4) {
          bottleTime = -1;
          bottleGroup.visible = false;
        }
      }
    },
    struggle(lowFlash) {
      if (mode !== 'tied') return;
      burst(lowFlash ? 4 : 14, end, 0.3, 0.9);
    },
    snap() {
      if (mode === 'tied' || mode === 'flying') {
        mode = 'snap';
        t = 0;
        burst(8, end, 0.3, 0.6);
      }
    },
    bottle(at) {
      bottleAt.copy(at);
      bottleTime = 0;
      mode = 'pull';
      t = 0;
    },
  };
}
