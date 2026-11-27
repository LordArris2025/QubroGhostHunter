import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CircleGeometry,
  CylinderGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  RepeatWrapping,
  SphereGeometry,
  SpotLight,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  type Light,
  type Material,
  type Object3D,
} from 'three';
import { createRng } from '../game/rng';

/**
 * The player's two hands in 3D (v23, owner's order): the right hand grips the flashlight, the left hand
 * holds the ghost tracker. Real geometry in camera space, lit by the same moon and lights as the world, so
 * the skin reads as skin: every finger has three segments with knuckles and a nail, the thumb wraps the
 * other way round the grip, the back of the hand shows tendons, and a sleeve comes in from the side.
 * The flashlight beam (a spot light) and the ray pointer start at the flashlight's lens.
 * Hands are drawn in a second pass on their own layer, so they never sink into a fence or a wall.
 */
export const HAND_LAYER = 1;

const UP = new Vector3(0, 1, 0);
const SPHERE = new SphereGeometry(1, 24, 18);
/**
 * Flashlight power levels (keys 1, 2, 3). Level 1 is the beam of v23 to v26; 2 is brighter and wider;
 * 3 is the brightest and widest and reaches furthest. `angle` is the cone half-angle in radians.
 */
export const TORCH_LEVELS = [
  { intensity: 190, angle: 0.36, distance: 32, halo: 1 },
  { intensity: 420, angle: 0.5, distance: 40, halo: 1.35 },
  { intensity: 850, angle: 0.68, distance: 50, halo: 1.8 },
] as const;
export type TorchLevel = 1 | 2 | 3;

export interface Hands {
  setLight(on: boolean): void;
  /** Sets the flashlight power: 1 (as before), 2 (brighter, wider), 3 (brightest, widest). */
  setPower(level: TorchLevel): void;
  /**
   * `walking` is 0 or 1; `signal` is the tracker's ghost signal, 0 to 1. v53: `good` while the good ghost
   * passes: the tracker reads GOOD GHOST and its blips are pale, not red.
   */
  update(dt: number, walking: number, signal: number, good?: boolean): void;
  /** World position of the flashlight lens, where the beam and the ray pointer start. */
  lensWorldPosition(target: Vector3): Vector3;
  setVisible(visible: boolean): void;
}

// ----------------------------------------------------------------------------- materials
function skinTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  if (g) {
    const r = createRng(91);
    g.fillStyle = '#b97c57';
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(165,82,62,${(0.03 + r.next() * 0.05).toFixed(3)})`;
      g.beginPath();
      g.arc(r.next() * 256, r.next() * 256, 10 + r.next() * 26, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 6000; i++) {
      const dark = r.next() < 0.5;
      g.fillStyle = dark
        ? `rgba(110,62,40,${(0.05 + r.next() * 0.08).toFixed(3)})`
        : `rgba(236,184,150,${(0.04 + r.next() * 0.07).toFixed(3)})`;
      g.fillRect(r.next() * 256, r.next() * 256, 1 + r.next() * 1.6, 1 + r.next() * 1.6);
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

function glowTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,250,232,1)');
    grad.addColorStop(0.25, 'rgba(255,240,210,0.55)');
    grad.addColorStop(1, 'rgba(200,220,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

// ----------------------------------------------------------------------------- shape helpers
/** A rounded limb segment between two points (a capsule), so joints blend into each other. */
function bone(parent: Object3D, a: Vector3, b: Vector3, r: number, mat: Material): Mesh {
  const dir = new Vector3().subVectors(b, a);
  const len = Math.max(0.0005, dir.length());
  const mesh = new Mesh(new CapsuleGeometry(r, len, 6, 14), mat);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  parent.add(mesh);
  return mesh;
}

function blob(parent: Object3D, centre: Vector3, scale: Vector3, mat: Material, rotZ = 0): Mesh {
  const mesh = new Mesh(SPHERE, mat);
  mesh.position.copy(centre);
  mesh.scale.copy(scale);
  mesh.rotation.z = rotZ;
  parent.add(mesh);
  return mesh;
}

/** A nail on the back of the fingertip: flat, glossy, a little lighter than the skin. */
function nail(parent: Object3D, tip: Vector3, prev: Vector3, outward: Vector3, r: number, mat: Material): void {
  const z = new Vector3().subVectors(tip, prev).normalize();
  const y = outward.clone().addScaledVector(z, -outward.dot(z)).normalize();
  const x = new Vector3().crossVectors(y, z);
  const m = new Mesh(SPHERE, mat);
  m.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
  m.position.copy(tip).addScaledVector(z, -r * 0.45).addScaledVector(y, r * 0.82);
  m.scale.set(r * 0.74, r * 0.24, r * 0.92);
  parent.add(m);
}

/** A finger: three segments (proximal, middle, distal) through four points, a knuckle and a nail. */
function finger(
  parent: Object3D,
  pts: readonly Vector3[],
  radii: readonly number[],
  outward: Vector3,
  knuckleOut: Vector3,
  skin: Material,
  nailMat: Material,
): void {
  for (let i = 0; i < 3; i++) bone(parent, pts[i] as Vector3, pts[i + 1] as Vector3, radii[i] as number, skin);
  const r0 = radii[0] as number;
  blob(parent, (pts[0] as Vector3).clone().addScaledVector(knuckleOut, r0 * 0.35), new Vector3(r0 * 1.18, r0 * 1.18, r0 * 1.18), skin);
  nail(parent, pts[3] as Vector3, pts[2] as Vector3, outward, radii[2] as number, nailMat);
}

/** Cylinder whose axis runs along z (front is -z). */
function alongZ(rFront: number, rBack: number, length: number, mat: Material, z: number, segments = 28): Mesh {
  const m = new Mesh(new CylinderGeometry(rFront, rBack, length, segments), mat);
  m.rotation.x = -Math.PI / 2;
  m.position.z = z;
  return m;
}

// ----------------------------------------------------------------------------- right hand + flashlight
const R = 0.017; // radius of the flashlight handle
const polar = (deg: number, r: number, z: number) =>
  new Vector3(Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r, z);
const radial = (deg: number) => polar(deg, 1, 0);

interface Torch {
  group: Group;
  lens: Vector3;
  lensMat: MeshBasicMaterial;
  halo: Sprite;
  spot: SpotLight;
}

function buildTorch(skin: Material, nailMat: Material, sleeve: Material): Torch {
  const group = new Group();
  const metal = new MeshStandardMaterial({ color: 0x343842, metalness: 0.55, roughness: 0.36 });
  const dark = new MeshStandardMaterial({ color: 0x15171c, metalness: 0.3, roughness: 0.6 });
  const rubber = new MeshStandardMaterial({ color: 0x0d0e11, roughness: 0.9 });

  // Flashlight body: tail, handle, taper, head, bezel, lens.
  group.add(alongZ(R * 1.02, R * 1.02, 0.008, dark, 0.069));
  group.add(alongZ(R, R, 0.137, metal, -0.0035));
  for (let i = 0; i < 6; i++) group.add(alongZ(R + 0.0007, R + 0.0007, 0.0018, dark, 0.044 + i * 0.0036, 24));
  group.add(alongZ(0.028, R, 0.026, metal, -0.085));
  group.add(alongZ(0.0295, 0.0285, 0.04, metal, -0.118));
  const bezel = new Mesh(new TorusGeometry(0.0272, 0.0032, 10, 36), dark);
  bezel.position.z = -0.1375;
  group.add(bezel);
  const lensMat = new MeshBasicMaterial({ color: 0x2a2c31 });
  const lens = new Mesh(new CircleGeometry(0.025, 36), lensMat);
  lens.rotation.y = Math.PI;
  lens.position.z = -0.1382;
  group.add(lens);
  // Switch on top, a ring on the head.
  const sw = new Mesh(new CylinderGeometry(0.0055, 0.006, 0.004, 18), rubber);
  sw.position.set(0, R + 0.0016, -0.052);
  group.add(sw);
  group.add(alongZ(0.0298, 0.0298, 0.003, dark, -0.1, 30));

  // Fingers curl round the handle: knuckles on the upper right, over the top, down the left, tips underneath.
  const fingers = [
    { z: -0.027, r: 0.0088, k: 1 },
    { z: -0.0055, r: 0.0093, k: 1 },
    { z: 0.0158, r: 0.0087, k: 0.97 },
    { z: 0.0355, r: 0.0076, k: 0.9 },
  ];
  for (const f of fingers) {
    const rr = R + f.r;
    const a = (deg: number) => 30 + (deg - 30) * f.k;
    const pts = [polar(30, rr + 0.012, f.z), polar(a(116), rr + 0.0015, f.z), polar(a(176), rr, f.z), polar(a(224), rr - 0.0006, f.z)];
    finger(group, pts, [f.r * 1.06, f.r, f.r * 0.92], radial(a(224)), radial(40), skin, nailMat);
  }
  // Palm on the right of the handle, the back of the hand facing out.
  blob(group, new Vector3(0.0365, -0.004, 0.004), new Vector3(0.0172, 0.0375, 0.0505), skin, 0.08);
  blob(group, new Vector3(0.03, -0.03, -0.018), new Vector3(0.016, 0.017, 0.02), skin); // thenar (thumb muscle)
  // Tendons on the back of the hand, from each knuckle towards the wrist.
  for (const f of fingers) {
    const from = polar(32, R + f.r + 0.02, f.z);
    bone(group, from, new Vector3(0.052, -0.026, f.z * 0.35 + 0.01), 0.0026, skin);
  }
  // Thumb: from the base of the palm, under the handle, round to the left, over the index fingertip.
  const thumb = [polar(-18, R + 0.026, -0.006), polar(-60, R + 0.018, -0.03), polar(-102, R + 0.0115, -0.043), polar(-140, R + 0.0102, -0.05)];
  for (let i = 0; i < 3; i++) bone(group, thumb[i] as Vector3, thumb[i + 1] as Vector3, [0.0128, 0.0112, 0.0102][i] as number, skin);
  nail(group, thumb[3] as Vector3, thumb[2] as Vector3, radial(-140), 0.0102, nailMat);
  // Wrist, forearm and the sleeve, back towards the lower right corner of the view.
  bone(group, new Vector3(0.04, -0.03, 0.016), new Vector3(0.078, -0.088, 0.075), 0.022, skin);
  bone(group, new Vector3(0.078, -0.088, 0.075), new Vector3(0.2, -0.3, 0.3), 0.027, skin);
  const cuff = new Vector3(0.098, -0.12, 0.11);
  bone(group, cuff, new Vector3(0.27, -0.42, 0.43), 0.043, sleeve);
  const ring = new Mesh(new TorusGeometry(0.041, 0.006, 8, 24), sleeve);
  ring.position.copy(cuff);
  ring.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), new Vector3(0.17, -0.3, 0.32).normalize());
  group.add(ring);

  // The light: a warm-white spot from the lens, and a glow on the lens when it is on.
  const lensPos = new Vector3(0, 0, -0.139);
  const spot = new SpotLight(0xfff1dc, 0, 32, 0.36, 0.55, 2);
  spot.position.copy(lensPos);
  spot.target.position.set(0, 0, -6);
  group.add(spot, spot.target);
  const halo = new Sprite(
    new SpriteMaterial({ map: glowTexture(), blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 }),
  );
  halo.scale.set(0.09, 0.09, 1);
  halo.position.copy(lensPos).add(new Vector3(0, 0, -0.002));
  halo.visible = false;
  group.add(halo);
  return { group, lens: lensPos, lensMat, halo, spot };
}

// ----------------------------------------------------------------------------- left hand + tracker
interface Tracker {
  group: Group;
  canvas: HTMLCanvasElement;
  texture: CanvasTexture;
}

const SCREEN_W = 256;
const SCREEN_H = 236;

function buildTracker(skin: Material, nailMat: Material, sleeve: Material): Tracker {
  const group = new Group();
  const body = new MeshStandardMaterial({ color: 0x23272f, metalness: 0.35, roughness: 0.5 });
  const rubber = new MeshStandardMaterial({ color: 0x0e1014, roughness: 0.92 });
  // Body: a rugged handheld with rubber bumpers, the screen on its upper half.
  const shell = new Mesh(new BoxGeometry(0.066, 0.108, 0.02), body);
  group.add(shell);
  for (const y of [-0.052, 0.052]) {
    const bumper = new Mesh(new BoxGeometry(0.07, 0.008, 0.023), rubber);
    bumper.position.y = y;
    group.add(bumper);
  }
  const frame = new Mesh(new BoxGeometry(0.056, 0.052, 0.002), rubber);
  frame.position.set(0, 0.021, 0.0105);
  group.add(frame);
  const canvas = document.createElement('canvas');
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const screen = new Mesh(new PlaneGeometry(0.05, 0.046), new MeshBasicMaterial({ map: texture }));
  screen.position.set(0, 0.021, 0.0117);
  group.add(screen);
  const dial = new Mesh(new CylinderGeometry(0.0085, 0.0085, 0.004, 24), rubber);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(0.017, -0.03, 0.0115);
  group.add(dial);
  const mark = new Mesh(new BoxGeometry(0.0012, 0.006, 0.0006), new MeshBasicMaterial({ color: 0x9fd4e8 }));
  mark.position.set(0.017, -0.0265, 0.0137);
  group.add(mark);
  for (const x of [-0.016, -0.003]) {
    const b = new Mesh(new CylinderGeometry(0.0045, 0.0045, 0.003, 18), rubber);
    b.rotation.x = Math.PI / 2;
    b.position.set(x, -0.03, 0.0112);
    group.add(b);
  }
  const strip = new Mesh(new BoxGeometry(0.03, 0.004, 0.0005), new MeshBasicMaterial({ color: 0x2c6d86 }));
  strip.position.set(-0.008, -0.012, 0.0102);
  group.add(strip);
  const antenna = new Mesh(new CylinderGeometry(0.0022, 0.0028, 0.05, 10), rubber);
  antenna.position.set(-0.024, 0.08, -0.003);
  antenna.rotation.z = 0.12;
  group.add(antenna);
  const tip = new Mesh(new SphereGeometry(0.004, 12, 10), new MeshBasicMaterial({ color: 0xff3a2a }));
  tip.position.set(-0.027, 0.106, -0.003);
  group.add(tip);
  const screenLight = new PointLight(0x5fd0ff, 0.05, 0.25, 2);
  screenLight.position.set(0, 0.02, 0.035);
  group.add(screenLight);

  // Left hand: palm behind the device, fingers round its right edge with the tips on the front, the thumb on the front lower left.
  const rows = [
    { y: 0.038, r: 0.0084, k: 1 },
    { y: 0.016, r: 0.0089, k: 1 },
    { y: -0.006, r: 0.0084, k: 0.97 },
    { y: -0.027, r: 0.0073, k: 0.9 },
  ];
  const front = new Vector3(0, 0, 1);
  for (const f of rows) {
    const pts = [
      new Vector3(0.004, f.y, -0.027),
      new Vector3(0.036 * f.k, f.y, -0.0215),
      new Vector3(0.0335 + 0.011 * f.k, f.y, 0.0015),
      new Vector3(0.031 * f.k, f.y - 0.002, 0.0195),
    ];
    finger(group, pts, [f.r * 1.06, f.r, f.r * 0.92], front, new Vector3(0, 0, -1), skin, nailMat);
  }
  blob(group, new Vector3(-0.006, 0.004, -0.031), new Vector3(0.037, 0.05, 0.0155), skin);
  blob(group, new Vector3(-0.036, -0.036, -0.018), new Vector3(0.017, 0.02, 0.017), skin);
  const thumb = [
    new Vector3(-0.04, -0.046, -0.026),
    new Vector3(-0.0475, -0.032, -0.002),
    new Vector3(-0.034, -0.029, 0.0185),
    new Vector3(-0.0155, -0.0235, 0.021),
  ];
  for (let i = 0; i < 3; i++) bone(group, thumb[i] as Vector3, thumb[i + 1] as Vector3, [0.0126, 0.011, 0.0101][i] as number, skin);
  nail(group, thumb[3] as Vector3, thumb[2] as Vector3, front, 0.0101, nailMat);
  bone(group, new Vector3(-0.02, -0.045, -0.034), new Vector3(-0.06, -0.1, 0.0), 0.021, skin);
  bone(group, new Vector3(-0.06, -0.1, 0.0), new Vector3(-0.17, -0.3, 0.2), 0.026, skin);
  bone(group, new Vector3(-0.078, -0.13, 0.025), new Vector3(-0.25, -0.43, 0.32), 0.042, sleeve);
  return { group, canvas, texture };
}

// ----------------------------------------------------------------------------- tracker screen
function drawTracker(canvas: HTMLCanvasElement, sweep: number, signal: number, noise: () => number, calm: boolean, good = false): void {
  const g = canvas.getContext('2d');
  if (!g) return;
  const W = SCREEN_W;
  const H = SCREEN_H;
  g.fillStyle = '#04101a';
  g.fillRect(0, 0, W, H);
  const cx = W / 2;
  const cy = 112;
  const radius = 84;
  g.strokeStyle = 'rgba(95,208,255,0.32)';
  g.lineWidth = 1.5;
  for (const k of [0.34, 0.67, 1]) {
    g.beginPath();
    g.arc(cx, cy, radius * k, 0, Math.PI * 2);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(cx - radius, cy);
  g.lineTo(cx + radius, cy);
  g.moveTo(cx, cy - radius);
  g.lineTo(cx, cy + radius);
  g.stroke();
  for (let i = 0; i < 22; i++) {
    const a = sweep - i * 0.05;
    g.strokeStyle = `rgba(95,208,255,${(0.55 * (1 - i / 22)).toFixed(3)})`;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    g.stroke();
  }
  if (signal > 0.25) {
    const count = 1 + Math.floor(signal * 3);
    for (let i = 0; i < count; i++) {
      const a = 1.1 + i * 2.1;
      const d = radius * (1.05 - signal) * (0.55 + 0.25 * i);
      g.fillStyle = good ? `rgba(205,242,255,${(0.5 + 0.5 * signal).toFixed(2)})` : `rgba(255,90,90,${(0.5 + 0.5 * signal).toFixed(2)})`;
      g.beginPath();
      g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4 + signal * 3, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (!calm) {
    const lines = Math.floor(signal * 14);
    for (let i = 0; i < lines; i++) {
      g.fillStyle = `rgba(160,230,255,${(0.08 + noise() * 0.18).toFixed(2)})`;
      g.fillRect(0, noise() * H, W, 1 + noise() * 2);
    }
  }
  const bars = 10;
  const lit = Math.round(signal * bars);
  for (let i = 0; i < bars; i++) {
    g.fillStyle = i < lit ? (i > 6 && !good ? '#ff6a5a' : '#5fd0ff') : 'rgba(95,208,255,0.16)';
    g.fillRect(14 + i * 23, 222 - i * 2, 17, 8 + i * 2);
  }
  g.fillStyle = 'rgba(159,212,232,0.92)';
  g.font = '600 15px system-ui,sans-serif';
  g.textAlign = 'left';
  g.fillText('GHOST SIGNAL', 12, 22);
  g.textAlign = 'right';
  if (good) g.fillStyle = '#d8f6ff';
  g.fillText(good ? 'GOOD GHOST' : signal > 0.7 ? 'NEAR' : signal > 0.25 ? 'FAINT' : 'CLEAR', W - 12, 22);
  g.textAlign = 'left';
}

// ----------------------------------------------------------------------------- the hands
export function createHands(camera: PerspectiveCamera): Hands {
  const skin = new MeshPhysicalMaterial({
    color: 0xffffff,
    map: skinTexture(),
    roughness: 0.6,
    metalness: 0,
    sheen: 0.6,
    sheenRoughness: 0.5,
    sheenColor: 0xff9a80,
    clearcoat: 0.06,
    clearcoatRoughness: 0.7,
  });
  const nailMat = new MeshPhysicalMaterial({ color: 0xe9c6b2, roughness: 0.28, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  const sleeve = new MeshStandardMaterial({ color: 0x1d212b, roughness: 1 });

  const torch = buildTorch(skin, nailMat, sleeve);
  const tracker = buildTracker(skin, nailMat, sleeve);
  const torchBase = new Vector3(0.155, -0.15, -0.34);
  const trackerBase = new Vector3(-0.148, -0.138, -0.33);
  torch.group.position.copy(torchBase);
  torch.group.rotation.set(0.05, 0.07, 0.1, 'YXZ');
  tracker.group.position.copy(trackerBase);
  tracker.group.rotation.set(-0.42, 0.42, 0.08, 'YXZ');
  // A faint fill light on the camera, so the hands are readable but stay dark, as everything else.
  const fill = new PointLight(0xa8b8d8, 0.14, 1.4, 2);
  fill.position.set(0, 0.14, 0.05);
  camera.add(fill, torch.group, tracker.group);

  for (const rig of [torch.group, tracker.group]) {
    rig.traverse((o) => {
      if ((o as Light).isLight) o.layers.enableAll();
      else o.layers.set(HAND_LAYER);
    });
  }
  fill.layers.set(HAND_LAYER); // the fill light lights only the hands

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let on = false;
  let level: (typeof TORCH_LEVELS)[number] = TORCH_LEVELS[0];
  const haloBase = torch.halo.scale.clone();
  let t = 0;
  let sway = 0;
  let sweep = 0;
  let seed = 7;
  const noise = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  return {
    setLight(value) {
      on = value;
      torch.lensMat.color.setHex(on ? 0xfff6dc : 0x2a2c31);
      torch.halo.visible = on;
    },
    setPower(value) {
      level = TORCH_LEVELS[value - 1];
      torch.spot.angle = level.angle;
      torch.spot.distance = level.distance;
      torch.halo.scale.copy(haloBase).multiplyScalar(level.halo);
    },
    update(dt, walking, signal, good = false) {
      t += dt;
      sweep += dt * (calm ? 0.8 : 2.2);
      drawTracker(tracker.canvas, sweep, Math.min(1, Math.max(0, signal)), noise, calm, good);
      tracker.texture.needsUpdate = true;
      torch.spot.intensity = on ? level.intensity * (1 + (calm ? 0.01 : 0.03) * Math.sin(t * 17) * Math.sin(t * 5.3)) : 0;
      if (calm) return;
      sway += (walking - sway) * Math.min(1, dt * 4);
      const a = t * (1.3 + sway * 4.6);
      const amp = 0.002 + sway * 0.006;
      const bob = Math.abs(Math.sin(a * 0.5));
      torch.group.position.set(torchBase.x + Math.sin(a) * amp, torchBase.y + bob * amp * 1.2, torchBase.z);
      tracker.group.position.set(trackerBase.x - Math.sin(a) * amp * 0.8, trackerBase.y + bob * amp, trackerBase.z);
      // Breathing: a very small lift even when standing still.
      const breath = Math.sin(t * 1.6) * 0.0012;
      torch.group.position.y += breath;
      tracker.group.position.y += breath;
    },
    lensWorldPosition(target) {
      torch.group.updateWorldMatrix(true, false);
      return target.copy(torch.lens).applyMatrix4(torch.group.matrixWorld);
    },
    setVisible(visible) {
      torch.group.visible = visible;
      tracker.group.visible = visible;
    },
  };
}
