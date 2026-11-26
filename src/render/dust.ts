import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Group, Points, PointsMaterial, Vector3 } from 'three';
/**
 * v34: "Turn to Dust" (render only; the rule lives in src/game/pack.ts). When bright light is held on a weak ghost it turns to fine, softly glowing dust
 * that the draught blows away into the fog. No gore: only pale motes (fog and kemboja white), fading.
 * Low-flash: dimmer motes. Reduced motion: fewer motes, slower drift.
 */
export interface DustView {
  readonly group: Group;
  /** Starts a cloud of dust from a point (the ghost's middle) up to its eyes. */
  burst(at: Vector3, height: number, calm: boolean, lowFlash: boolean): void;
  update(dt: number): void;
}
const COUNT = 420;
const LIFE = 3.2;
function mote(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  if (g) {
    const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, 'rgba(238,240,246,1)');
    r.addColorStop(0.4, 'rgba(174,191,216,0.5)');
    r.addColorStop(1, 'rgba(174,191,216,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 32, 32);
  }
  return new CanvasTexture(c);
}
export function createDust(): DustView {
  const group = new Group();
  const geo = new BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  const vel = new Float32Array(COUNT * 3);
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  const mat = new PointsMaterial({ map: mote(), size: 0.05, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, color: 0xdfe8f6 });
  const points = new Points(geo, mat);
  points.frustumCulled = false;
  points.visible = false;
  group.add(points);
  let age = LIFE;
  let peak = 0.9;
  let drift = 1;
  return {
    group,
    burst(at, height, calm, lowFlash) {
      const n = calm ? COUNT / 2 : COUNT;
      for (let i = 0; i < COUNT; i++) {
        const on = i < n;
        const y = Math.random() * height;
        pos[i * 3] = at.x + (Math.random() - 0.5) * 0.35;
        pos[i * 3 + 1] = on ? at.y - height * 0.45 + y : -99;
        pos[i * 3 + 2] = at.z + (Math.random() - 0.5) * 0.35;
        // Up and away with the draught, a little spread.
        vel[i * 3] = 0.25 + Math.random() * 0.5;
        vel[i * 3 + 1] = 0.15 + Math.random() * 0.45;
        vel[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      }
      (geo.attributes.position as BufferAttribute).needsUpdate = true;
      peak = lowFlash ? 0.45 : 0.9;
      drift = calm ? 0.4 : 1;
      age = 0;
      points.visible = true;
    },
    update(dt) {
      if (age >= LIFE) {
        points.visible = false;
        return;
      }
      age += dt;
      for (let i = 0; i < COUNT; i++) {
        pos[i * 3] = (pos[i * 3] ?? 0) + (vel[i * 3] ?? 0) * dt * drift;
        pos[i * 3 + 1] = (pos[i * 3 + 1] ?? 0) + (vel[i * 3 + 1] ?? 0) * dt * drift;
        pos[i * 3 + 2] = (pos[i * 3 + 2] ?? 0) + (vel[i * 3 + 2] ?? 0) * dt * drift;
      }
      (geo.attributes.position as BufferAttribute).needsUpdate = true;
      const u = age / LIFE;
      mat.opacity = peak * Math.min(1, u * 6) * (1 - u);
    },
  };
}
