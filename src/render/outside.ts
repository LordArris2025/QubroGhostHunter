import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  FogExp2,
  Group,
  HemisphereLight,
  InstancedMesh,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Raycaster,
  PointsMaterial,
  BufferGeometry,
  Float32BufferAttribute,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  type Texture,
} from 'three';
import { DOOR, DOOR_EYES, EYE_SPOTS, GATE_Z } from '../game/outside';
import { HAND_LAYER } from './hands';
import { addGraves } from './graves';
import { addYard, type YardCue } from './yard';
import { createRng } from '../game/rng';
import {
  brokenWindowTexture,
  eyesTexture,
  groundTexture,
  helpTexture,
  oldWallTexture,
  rottenWoodTexture,
  wispTexture,
  laneTexture,
  moonTexture,
  roofTexture,
  skyTexture,
  towerGhostTexture,
  wallTexture,
} from './outside-textures';

/**
 * The world outside the manor (phase 1), built from the approved prologue art: the graveyard lane
 * with Malay batu nisan in pairs (v43, `graves.ts`) and iron fences, kemboja and banana trees, the iron gate with its leaf
 * ajar, red eyes in the bushes, the full moon over the manor, and the front door ajar with a warm
 * glow. Everything is procedural (no model or texture files) and seeded, so it looks the same each time.
 */
const FOG_COLOUR = 0x0d1626;
const MOON_POSITION = { x: 14, y: 36, z: -150 };

export interface OutsideView {
  readonly group: Group;
  update(dt: number, playerX: number, playerZ: number): void;
  /** Where the ray pointer starts: the flashlight lens, in world space. */
  setRayOrigin(origin: Vector3): void;
  /** 0 = ajar, 1 = pushed wide open (warm light spills out). */
  setDoorOpen(amount: number): void;
  /** Shows the red eyes in the bushes by the gate (opacity 0 to 1). */
  setBushEyes(opacity: number): void;
  /** The toyol's painted eyes low by the door (opacity 0 to 1). */
  setDoorEyes(opacity: number): void;
  /**
   * Starts the pale figure that glides over the roof and across the moon. With `holdAt` (0 to 1) she is
   * held still at that point of her crossing instead (`?moon=`, for screenshots).
   */
  startMoonFigure(holdAt?: number): void;
  /** Holds the pale shape still in the middle of its pass behind the tower window (`?tower=1`, screenshots). */
  holdTowerGhost(): void;
  /** Turns the ray pointer (the aim ray from the hand) on or off. */
  setPointerEnabled(on: boolean): void;
  /** True while the ray points at the help button within reach. */
  readonly helpHovered: boolean;
  /** v43: the yard's cues since the last call (a chain, a rope, critters in the car). */
  takeYardCues(): readonly YardCue[];
}

const dummy = new Object3D();

function standard(color: number, roughness = 0.95, map?: Texture): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness, metalness: 0, ...(map ? { map } : {}) });
}

function tiled(texture: Texture, repeatX: number, repeatY: number): Texture {
  const t = texture.clone();
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.colorSpace = SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function addBox(
  parent: Group,
  w: number,
  h: number,
  d: number,
  material: Material,
  x: number,
  y: number,
  z: number,
): Mesh {
  const m = new Mesh(new BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

/** A branch between two points (a tapered cylinder). */
function bone3(parent: Group, x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, r: number, mat: Material): void {
  const a = new Vector3(x1, y1, z1);
  const b = new Vector3(x2, y2, z2);
  const d = b.clone().sub(a);
  const m = new Mesh(new CylinderGeometry(r * 0.55, r, d.length(), 6), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize());
  parent.add(m);
}

export function createOutside(scene: Scene, camera: PerspectiveCamera): OutsideView {
  const group = new Group();
  group.name = 'outside';
  const rng = createRng(2611);
  const r = (min: number, max: number) => min + rng.next() * (max - min);

  // ----- fog, sky, stars, moon, light -----
  scene.fog = new FogExp2(FOG_COLOUR, 0.03);
  const ctxFog = scene.fog;
  const sky = new Mesh(
    new SphereGeometry(320, 24, 16),
    new MeshBasicMaterial({ map: skyTexture(), side: BackSide, fog: false, depthWrite: false }),
  );
  sky.renderOrder = -10;
  group.add(sky);

  const starPositions: number[] = [];
  for (let i = 0; i < 420; i++) {
    const a = rng.next() * Math.PI * 2;
    const el = 0.12 + rng.next() * 1.25;
    starPositions.push(Math.cos(a) * Math.cos(el) * 300, Math.sin(el) * 300, Math.sin(a) * Math.cos(el) * 300);
  }
  const starGeometry = new BufferGeometry();
  starGeometry.setAttribute('position', new Float32BufferAttribute(starPositions, 3));
  group.add(
    new Points(
      starGeometry,
      new PointsMaterial({ color: 0xcfd8ee, size: 1.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 }),
    ),
  );

  const moon = new Sprite(new SpriteMaterial({ map: moonTexture(), fog: false, depthWrite: false, transparent: true }));
  moon.scale.set(64, 64, 1);
  moon.position.set(MOON_POSITION.x, MOON_POSITION.y, MOON_POSITION.z);
  moon.renderOrder = -5;
  group.add(moon);

  const moonLight = new DirectionalLight(0x8fa8d8, 1.15);
  moonLight.position.set(MOON_POSITION.x, MOON_POSITION.y, MOON_POSITION.z);
  group.add(moonLight);
  group.add(new HemisphereLight(0x3a4a6a, 0x0a0a0f, 0.6));

  // The camera carries the hands and the flashlight (render/hands.ts), so it must be in the scene.
  scene.add(camera);

  // ----- ground and lane -----
  const ground = new Mesh(new PlaneGeometry(240, 240), standard(0x5a6652, 1, tiled(groundTexture(), 50, 50)));
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);
  const lane = new Mesh(new PlaneGeometry(3.4, 72), standard(0x8a826e, 1, tiled(laneTexture(), 2, 34)));
  lane.rotation.x = -Math.PI / 2;
  lane.position.set(0, 0.02, 12);
  group.add(lane);
  const yard = new Mesh(new PlaneGeometry(17, 24), standard(0x7a7462, 1, tiled(laneTexture(), 8, 11)));
  yard.rotation.x = -Math.PI / 2;
  yard.position.set(0, 0.015, -12);
  group.add(yard);

  // ----- iron fences (instanced posts and spear tips, plain rails) -----
  const ironMat = standard(0x14161c, 0.55);
  const segments: ReadonlyArray<[number, number, number, number]> = [
    [-2.4, 45, -2.4, 0.2],
    [2.4, 45, 2.4, 0.2],
    [-1.7, 0, -9, 0],
    [1.7, 0, 9, 0],
    [-9, 0, -9, -24],
    [9, 0, 9, -24],
  ];
  const posts: Array<{ x: number; z: number }> = [];
  for (const [x1, z1, x2, z2] of segments) {
    const length = Math.hypot(x2 - x1, z2 - z1);
    const count = Math.max(2, Math.round(length / 0.9));
    for (let i = 0; i <= count; i++) {
      posts.push({ x: x1 + ((x2 - x1) * i) / count, z: z1 + ((z2 - z1) * i) / count });
    }
    for (const y of [0.4, 1.35]) {
      const alongX = Math.abs(x2 - x1) > Math.abs(z2 - z1);
      const rail = new Mesh(new BoxGeometry(alongX ? length : 0.05, 0.05, alongX ? 0.05 : length), ironMat);
      rail.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
      group.add(rail);
    }
  }
  const bars = new InstancedMesh(new CylinderGeometry(0.025, 0.025, 1.7, 5), ironMat, posts.length);
  const tips = new InstancedMesh(new ConeGeometry(0.055, 0.2, 5), ironMat, posts.length);
  posts.forEach((p, i) => {
    dummy.position.set(p.x, 0.85, p.z);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    bars.setMatrixAt(i, dummy.matrix);
    dummy.position.set(p.x, 1.8, p.z);
    dummy.updateMatrix();
    tips.setMatrixAt(i, dummy.matrix);
  });
  group.add(bars, tips);

  // ----- the iron gate: two stone posts, a leaf swung wide and a leaf ajar -----
  const stone = standard(0x2a2e38, 0.95, tiled(wallTexture(), 1, 2));
  for (const side of [-1, 1]) {
    addBox(group, 0.4, 2.7, 0.4, stone, side * 1.6, 1.35, GATE_Z);
    addBox(group, 0.52, 0.14, 0.52, stone, side * 1.6, 2.77, GATE_Z);
    const ball = new Mesh(new SphereGeometry(0.17, 8, 6), stone);
    ball.position.set(side * 1.6, 2.95, GATE_Z);
    group.add(ball);
  }
  const leaf = (hingeX: number, swing: number) => {
    const g = new Group();
    g.position.set(hingeX, 0, GATE_Z);
    const width = 1.4;
    const dir = hingeX < 0 ? 1 : -1;
    for (let i = 0; i <= 7; i++) {
      const bx = (dir * width * i) / 7;
      const bar = new Mesh(new CylinderGeometry(0.025, 0.025, 2.1, 5), ironMat);
      bar.position.set(bx, 1.1, 0);
      g.add(bar);
      const tip = new Mesh(new ConeGeometry(0.06, 0.24, 5), ironMat);
      tip.position.set(bx, 2.28, 0);
      g.add(tip);
    }
    for (const y of [0.3, 1.0, 1.9]) {
      const rail = new Mesh(new BoxGeometry(width, 0.06, 0.05), ironMat);
      rail.position.set((dir * width) / 2, y, 0);
      g.add(rail);
    }
    g.rotation.y = swing;
    group.add(g);
  };
  leaf(-1.4, -1.25); // the left leaf stands wide open, towards the yard
  leaf(1.4, 0.45); // the right leaf is open a little

  // ----- the graveyard (v43): Malay batu nisan in pairs with mossy kerbs, a sign, an empty grave, bones -----
  addGraves(group, r);
  // ----- trees: kemboja (frangipani) and banana -----
  const bark = standard(0x2a2622, 1);
  const leafMat = standard(0x16261a, 1);
  const flowerMat = new MeshBasicMaterial({ color: 0xeef0f6, side: DoubleSide });
  const flowers: Array<{ x: number; y: number; z: number }> = [];
  const kemboja = (x: number, z: number, scale: number) => {
    const t = new Group();
    t.position.set(x, 0, z);
    const trunk = new Mesh(new CylinderGeometry(0.1 * scale, 0.2 * scale, 2.4 * scale, 6), bark);
    trunk.position.y = 1.2 * scale;
    t.add(trunk);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + r(0, 1);
      const branch = new Mesh(new CylinderGeometry(0.04 * scale, 0.09 * scale, 1.8 * scale, 5), bark);
      branch.position.set(Math.cos(a) * 0.55 * scale, 2.7 * scale, Math.sin(a) * 0.55 * scale);
      branch.rotation.set(Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9);
      t.add(branch);
      const tuft = new Mesh(new SphereGeometry(0.75 * scale, 7, 5), leafMat);
      tuft.position.set(Math.cos(a) * 1.3 * scale, 3.3 * scale, Math.sin(a) * 1.3 * scale);
      tuft.scale.set(1, 0.45, 1);
      t.add(tuft);
      for (let k = 0; k < 3; k++) {
        flowers.push({
          x: x + Math.cos(a) * 1.3 * scale + r(-0.5, 0.5),
          y: 3.3 * scale + r(-0.1, 0.25),
          z: z + Math.sin(a) * 1.3 * scale + r(-0.5, 0.5),
        });
      }
    }
    group.add(t);
  };
  const treeSpots: ReadonlyArray<[number, number]> = [
    [-5.2, 38], [6.4, 33], [-8.5, 27], [7.8, 21], [-6.4, 15], [9.2, 11], [-9.6, 7], [5.6, 5],
  ];
  for (const [x, z] of treeSpots) kemboja(x, z, r(0.9, 1.2));
  const flowerMesh = new InstancedMesh(new CircleGeometry(0.1, 5), flowerMat, flowers.length);
  flowers.forEach((f, i) => {
    dummy.position.set(f.x, f.y, f.z);
    dummy.rotation.set(r(-1, 1), r(0, 6), 0);
    dummy.updateMatrix();
    flowerMesh.setMatrixAt(i, dummy.matrix);
  });
  group.add(flowerMesh);

  const bananaMat = new MeshStandardMaterial({ color: 0x1a3320, roughness: 1, side: DoubleSide });
  const banana = (x: number, z: number) => {
    const t = new Group();
    t.position.set(x, 0, z);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const blade = new Mesh(new PlaneGeometry(0.8, 3.0, 1, 4), bananaMat);
      blade.position.set(Math.cos(a) * 0.5, 1.6, Math.sin(a) * 0.5);
      blade.rotation.set(Math.sin(a) * 0.7, -a + Math.PI / 2, Math.cos(a) * 0.1);
      blade.rotation.order = 'YXZ';
      t.add(blade);
    }
    group.add(t);
  };
  for (const [x, z] of [[-4.4, 41], [4.6, 29], [-11, 18], [11.5, 14], [-3.8, 9]] as const) banana(x, z);

  // ----- low bushes along the fences, where the eyes hide -----
  const bushMat = standard(0x0e1a12, 1);
  for (let i = 0; i < 26; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const bush = new Mesh(new SphereGeometry(r(0.5, 0.9), 7, 5), bushMat);
    bush.position.set(side * r(2.7, 4.2), 0.3, 3 + i * 1.5 + r(-0.4, 0.4));
    bush.scale.y = 0.65;
    group.add(bush);
  }
  const eyeTexture = eyesTexture();
  const bushEyes: Sprite[] = [];
  let bushEyeBase = 0;
  for (const { x, y, z, size } of EYE_SPOTS) {
    const s = new Sprite(
      new SpriteMaterial({ map: eyeTexture, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false }),
    );
    s.scale.set(size * 2, size, 1);
    s.position.set(x, y, z);
    group.add(s);
    bushEyes.push(s);
  }

  // ----- the front yard (v43): grass, path, the old car, the stable with its ropes, the dry fountain -----
  const yardView = addYard(group, r, eyeTexture);
  let yardCues: YardCue[] = [];
  // ----- the manor: old, empty, falling apart -----
  const manor = new Group();
  manor.position.set(0, 0, -30);
  const wall = standard(0xd8dce4, 0.97, tiled(oldWallTexture(), 3, 1.2));
  const roof = standard(0x232833, 0.92, tiled(roofTexture(), 6, 2));
  const wood = standard(0x9a9088, 0.95, tiled(rottenWoodTexture(), 1, 1));
  const black = new MeshBasicMaterial({ color: 0x000000 });
  const frame = standard(0x1a1410, 0.85);
  addBox(manor, 22, 7, 12, wall, 0, 3.5, 0);
  // Plaster fallen off in patches, showing dark holes in the front wall.
  for (const [x, y, w, h] of [[-10.2, 0.9, 1.4, 0.9], [3.8, 6.4, 1.8, 0.7], [-3.6, 4.2, 0.9, 1.1], [9.6, 4.1, 1.2, 1.6], [-7, 6.6, 1.1, 0.5]] as const) {
    const hole = new Mesh(new PlaneGeometry(w, h), black);
    hole.position.set(x, y, 6.012);
    hole.rotation.z = r(-0.3, 0.3);
    manor.add(hole);
  }
  // The roof sags and has holes where slates are gone.
  const lower = new Mesh(new CylinderGeometry(0.55 * Math.SQRT2, 1.05 * Math.SQRT2, 3.2, 4, 1), roof);
  lower.rotation.set(0, Math.PI / 4, 0.025);
  lower.scale.set(11.8, 1, 6.6);
  lower.position.y = 8.55;
  manor.add(lower);
  for (const [x, y, z, w] of [[-5.5, 8.9, 4.6, 1.6], [6.2, 8.4, 5.3, 2.2], [1.5, 9.6, 3.4, 1.1]] as const) {
    const hole = new Mesh(new PlaneGeometry(w, w * 0.6), black);
    hole.position.set(x, y, z);
    hole.rotation.x = -0.75;
    manor.add(hole);
  }
  const upper = new Mesh(new CylinderGeometry(0.2 * Math.SQRT2, 0.55 * Math.SQRT2, 1.6, 4, 1), roof);
  upper.rotation.y = Math.PI / 4;
  upper.scale.set(11.8, 1, 6.6);
  upper.position.y = 11;
  manor.add(upper);
  // The tower leans a little; its spire is broken off.
  const tower = new Group();
  tower.position.set(0, 6, 2);
  tower.rotation.z = 0.035;
  addBox(tower, 5, 8, 5, wall, 0, 4, 0);
  const spire = new Mesh(new CylinderGeometry(0.7, 2.4 * Math.SQRT2, 3.4, 4), roof);
  spire.rotation.y = Math.PI / 4;
  spire.position.set(0, 9.7, 0);
  tower.add(spire);
  const stump = new Mesh(new CylinderGeometry(0.04, 0.04, 1.3, 5), ironMat);
  stump.position.set(0.2, 11.8, 0);
  stump.rotation.z = 0.6; // the bent iron rod
  tower.add(stump);
  manor.add(tower);
  // Chimneys, one of them broken and leaning.
  addBox(manor, 1.2, 4, 1.2, wall, -7.4, 11.4, -1);
  const brokenChimney = addBox(manor, 1.2, 2.4, 1.2, wall, 7.4, 10.4, -1);
  brokenChimney.rotation.z = -0.16;
  for (const x of [-7, 0, 7]) {
    const dormer = addBox(manor, 1.8, 1.7, 1.8, wall, x, 9.3, -5.2);
    const cap = new Mesh(new ConeGeometry(1.4, 1.1, 4), roof);
    cap.rotation.y = Math.PI / 4;
    cap.position.set(x, 10.6, -5.2);
    if (x === 7) {
      cap.rotation.z = 0.35;
      dormer.rotation.z = 0.08;
    }
    manor.add(cap);
  }
  // A gutter that hangs off at one end.
  const gutter = addBox(manor, 11, 0.14, 0.18, ironMat, 4.6, 6.75, 6.2);
  gutter.rotation.z = -0.09;
  // Windows: every pane broken; some boarded up, some with a shutter hanging off one hinge.
  let paneSeed = 40;
  const windowAt = (x: number, y: number, kind: 'broken' | 'boarded' | 'shutter' | 'empty') => {
    addBox(manor, 1.3, 2.3, 0.1, frame, x, y, 6.02);
    const pane = new Mesh(
      new PlaneGeometry(1.0, 2.0),
      kind === 'empty' ? black : new MeshStandardMaterial({ map: brokenWindowTexture(paneSeed++), roughness: 0.25, metalness: 0.2 }),
    );
    pane.position.set(x, y, 6.09);
    manor.add(pane);
    // Shards of glass left in the frame.
    if (kind === 'empty') {
      for (let k = 0; k < 3; k++) {
        const shard = new Mesh(new ConeGeometry(0.12, r(0.3, 0.6), 3), glassShard);
        shard.position.set(x + r(-0.4, 0.4), y - 0.95 + r(0, 0.15), 6.1);
        manor.add(shard);
      }
    }
    if (kind === 'boarded') {
      for (const [dy, rot] of [[0.45, 0.32], [-0.2, -0.25], [-0.7, 0.12]] as const) {
        const board = addBox(manor, 1.5, 0.2, 0.05, wood, x, y + dy, 6.16);
        board.rotation.z = rot;
      }
    }
    if (kind === 'shutter') {
      const hinge = new Group();
      hinge.position.set(x + 0.62, y + 1.0, 6.14);
      const leaf = addBox(hinge, 0.62, 2.1, 0.05, wood, -0.31, -1.05, 0);
      leaf.rotation.z = 0;
      hinge.rotation.z = -0.55; // hangs from its top hinge, swung down and out
      hinge.rotation.y = 0.45;
      manor.add(hinge);
    }
  };
  const glassShard = new MeshStandardMaterial({ color: 0x1c2a3c, roughness: 0.1, metalness: 0.6 });
  const lowerKinds = ['boarded', 'broken', 'empty', 'shutter'] as const;
  [-8.5, -5.5, 5.5, 8.5].forEach((x, i) => windowAt(x, 2.6, lowerKinds[i] as (typeof lowerKinds)[number]));
  const upperKinds = ['empty', 'broken', 'shutter', 'broken', 'boarded', 'empty'] as const;
  [-8.5, -5.5, -2.8, 2.8, 5.5, 8.5].forEach((x, i) => windowAt(x, 5.6, upperKinds[i] as (typeof upperKinds)[number]));
  // The tower window: broken, black inside, and something pale passes behind it now and then.
  const towerPane = new Mesh(new PlaneGeometry(0.9, 1.9), new MeshStandardMaterial({ map: brokenWindowTexture(77), roughness: 0.3 }));
  towerPane.position.set(0, 10.8, 4.54);
  manor.add(towerPane);
  // v43 (owner: nobody could see it): it used to sit behind the solid pane, inside the tower wall, so it
  // never showed. Now it is drawn just in front of the dark glass, soft at the sides, and stays in the frame.
  const towerGhost = new Mesh(
    new PlaneGeometry(0.62, 1.5),
    new MeshBasicMaterial({ map: towerGhostTexture(), color: 0xdfe6f2, transparent: true, opacity: 0, fog: false, depthWrite: false }),
  );
  towerGhost.position.set(0, 10.75, 4.57);
  manor.add(towerGhost);
  // Dead creepers climbing the front wall.
  const vine = standard(0x111611, 1);
  for (const [x0, tilt] of [[-10.6, 0.1], [-1.9, -0.06], [10.4, -0.12], [4.4, 0.08]] as const) {
    let x: number = x0;
    let y = 0;
    for (let k = 0; k < 7; k++) {
      const nx = x + r(-0.35, 0.35) + tilt;
      const ny = y + r(0.6, 1.0);
      const seg = new Mesh(new CylinderGeometry(0.03, 0.045, Math.hypot(nx - x, ny - y), 5), vine);
      seg.position.set((x + nx) / 2, (y + ny) / 2, 6.07);
      seg.rotation.z = Math.atan2(x - nx, ny - y);
      manor.add(seg);
      x = nx;
      y = ny;
    }
  }
  // A dead tree by the house, bare branches against the moon.
  const deadTree = new Group();
  deadTree.position.set(-6.5, 0, -19.5);
  const deadBark = standard(0x1a1714, 1);
  bone3(deadTree, 0, 0, 0, 0.3, 4.4, 0.1, 0.24, deadBark);
  for (const [x, y, z, l, a] of [[0.25, 3.6, 0.1, 2.4, 0.9], [0.2, 3.0, 0.05, 2.0, -1.0], [0.3, 4.2, 0.1, 1.6, 0.3], [0.1, 2.4, 0, 1.4, -0.6]] as const) {
    bone3(deadTree, x, y, z, x + Math.sin(a) * l, y + Math.cos(a) * l * 0.7, z + r(-0.4, 0.4), 0.07, deadBark);
  }
  group.add(deadTree);
  // Stoop: three steps, cracked, the top one broken at the corner.
  for (let i = 0; i < 3; i++) {
    const step = addBox(manor, 3.6 - i * 0.3, 0.2, 1.1 - i * 0.2, stone, 0, 0.1 + i * 0.2, 6.5 - i * 0.35 + 0.2);
    step.rotation.z = [0.012, -0.02, 0.03][i] as number;
  }
  addBox(manor, 0.5, 0.25, 0.4, stone, 1.9, 0.12, 7.4).rotation.set(0.2, 0.5, 0.3); // a fallen piece
  group.add(manor);
  // Faint cold moonlight from the side on the front wall, so the broken windows and holes can be seen.
  const facadeLight = new DirectionalLight(0x7a92c4, 1.6);
  facadeLight.position.set(-30, 18, 10);
  facadeLight.target.position.set(0, 3, -24);
  group.add(facadeLight, facadeLight.target);

  // The door: shut, black inside when it opens. Rotten planks, a split near the bottom.
  const doorway = new Mesh(new PlaneGeometry(1.5, 2.6), black);
  doorway.position.set(DOOR.x, 1.3 + 0.6, DOOR.z + 0.04);
  group.add(doorway);
  addBox(group, 0.2, 3.2, 0.3, frame, DOOR.x - 0.85, 1.9, DOOR.z + 0.1);
  addBox(group, 0.2, 3.2, 0.3, frame, DOOR.x + 0.85, 1.9, DOOR.z + 0.1);
  const lintel = addBox(group, 1.9, 0.2, 0.3, frame, DOOR.x, 3.5, DOOR.z + 0.1);
  lintel.rotation.z = 0.04;
  const doorHinge = new Group();
  doorHinge.position.set(DOOR.x - 0.75, 0.6, DOOR.z + 0.14);
  const leafMesh = new Mesh(new BoxGeometry(1.5, 2.6, 0.08), standard(0x7a7068, 0.95, tiled(rottenWoodTexture(), 1, 1.4)));
  leafMesh.position.set(0.75, 1.3, 0);
  doorHinge.add(leafMesh);
  const split = new Mesh(new PlaneGeometry(0.12, 0.7), black);
  split.position.set(1.15, 0.4, 0.045);
  split.rotation.z = 0.2;
  doorHinge.add(split);
  const knocker = new Mesh(new TorusGeometry(0.09, 0.018, 8, 18), ironMat);
  knocker.position.set(0.75, 1.5, 0.06);
  doorHinge.add(knocker);
  doorHinge.rotation.y = 0.04; // not quite shut
  group.add(doorHinge);
  // The old lantern by the door: dead, hanging crooked.
  const lanternBox = addBox(group, 0.28, 0.42, 0.28, ironMat, DOOR.x - 2.8, 2.5, DOOR.z + 0.35);
  lanternBox.rotation.z = 0.5;

  const doorEyes = new Sprite(
    new SpriteMaterial({ map: eyeTexture, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false }),
  );
  doorEyes.scale.set(0.36, 0.18, 1);
  doorEyes.position.set(DOOR_EYES.x, 0.3, DOOR_EYES.z);
  group.add(doorEyes);

  // ----- fog blown by the wind: torn wisps that drift across the lane, low and slow -----
  const wisps: Array<{ s: Sprite; vx: number; vz: number; base: number; phase: number; spin: number }> = [];
  const wispTextures = [wispTexture(51), wispTexture(52), wispTexture(53), wispTexture(54)];
  const WIND_X = 0.55;
  for (let i = 0; i < 120; i++) {
    const high = i % 5 === 0; // some wisps drift at eye height, through the player
    const s = new Sprite(
      new SpriteMaterial({ map: wispTextures[i % 4], transparent: true, opacity: 0, depthWrite: false, fog: false }),
    );
    const size = high ? r(3, 6) : r(6, 14);
    s.scale.set(size, size * (high ? 0.35 : 0.45), 1);
    s.position.set(r(-22, 22), high ? r(1.2, 2.1) : r(0.1, 1.0), r(-26, 48));
    group.add(s);
    wisps.push({
      s,
      vx: WIND_X * r(0.5, 1.4),
      vz: r(-0.12, 0.12),
      base: high ? r(0.08, 0.16) : r(0.14, 0.32),
      phase: r(0, 6.28),
      spin: r(-0.05, 0.05),
    });
  }

  // ----- the far figure that glides over the roof of the manor and across the moon -----
  // v43 (owner): she was a black silhouette, and against the night nobody saw her. Now she is pale, in her
  // white gown from the approved art, cold in the moonlight, and glides a little higher, so from the lane
  // she seems to stand on the roof as she passes the moon (the tower hides her early in the crossing).
  const figureTexture = new TextureLoader().load(`${import.meta.env.BASE_URL}art/pontianak.svg`, (t) => {
    t.colorSpace = SRGBColorSpace;
  });
  const figure = new Sprite(new SpriteMaterial({ map: figureTexture, color: 0xd5deec, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  figure.scale.set(16, 24, 1);
  figure.position.set(MOON_POSITION.x - 40, MOON_POSITION.y + 7, MOON_POSITION.z + 5);
  figure.renderOrder = -4;
  group.add(figure);
  let figureT = -1;
  let figureHeld = false;
  let towerHeld = false;
  const FIGURE_SECONDS = 9;

  // ----- the help button: it floats at the player's right and follows, like a VR panel; the ray reaches it -----
  const helpMaterial = new MeshBasicMaterial({ map: helpTexture(), transparent: true, fog: false, depthWrite: false });
  const helpButton = new Mesh(new PlaneGeometry(0.2, 0.2), helpMaterial);
  helpButton.layers.set(HAND_LAYER); // drawn over the world, like the hands
  helpButton.position.set(0.7, 1.55, 43.4);
  group.add(helpButton);
  const helpTarget = new Vector3();
  const rayMesh = new Mesh(
    new CylinderGeometry(0.0016, 0.0016, 1, 6),
    new MeshBasicMaterial({ color: 0x7fe3ff, transparent: true, opacity: 0.25, fog: false, blending: AdditiveBlending, depthWrite: false }),
  );
  rayMesh.visible = false;
  group.add(rayMesh);
  const rayDot = new Mesh(new SphereGeometry(0.018, 12, 10), new MeshBasicMaterial({ color: 0xd8f6ff, fog: false }));
  rayDot.visible = false;
  group.add(rayDot);
  const raycaster = new Raycaster();
  raycaster.layers.enableAll();
  const aim = new Vector2(0, 0);
  const up = new Vector3(0, 1, 0);
  let pointerOn = false;
  const rayOrigin = new Vector3();
  let hovered = false;

  let time = 0;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    group,
    update(dt, playerX, playerZ) {
      time += dt;
      yardCues.push(...yardView.update(dt, playerX, playerZ, calm));
      // Wisps drift with the wind and stay around the player, so the mist never runs out.
      const gust = calm ? 1 : 0.75 + 0.45 * Math.sin(time * 0.23) + 0.2 * Math.sin(time * 0.71);
      for (const w of wisps) {
        if (!calm) {
          w.s.position.x += w.vx * gust * dt;
          w.s.position.z += w.vz * dt;
          w.s.material.rotation += w.spin * dt;
        }
        if (w.s.position.x > playerX + 24) w.s.position.x -= 48;
        if (w.s.position.x < playerX - 24) w.s.position.x += 48;
        if (w.s.position.z > playerZ + 30) w.s.position.z -= 60;
        if (w.s.position.z < playerZ - 30) w.s.position.z += 60;
        const d = Math.abs(w.s.position.z - playerZ);
        const near = d < 4 ? d / 4 : 1; // thin out right at the camera so it does not blind
        w.s.material.opacity = w.base * near * (0.7 + 0.3 * Math.sin(time * 0.4 + w.phase));
      }
      if (!calm && ctxFog) ctxFog.density = 0.03 + 0.006 * Math.sin(time * 0.17);
      // Something pale passes behind the broken tower window, now and then (inside the 0.9 m pane).
      const pass = towerHeld ? 0.95 : (time % 23) / 23;
      const across = Math.max(0, (pass - 0.9) / 0.1);
      towerGhost.material.opacity = calm ? 0 : pass > 0.9 ? Math.sin(across * Math.PI) * 0.75 : 0;
      towerGhost.position.x = -0.14 + 0.28 * across;
      // Eyes blink now and then.
      bushEyes.forEach((e, i) => {
        const blink = !calm && Math.sin(time * 0.7 + i * 2.3) > 0.93 ? 0 : 1;
        e.material.opacity = bushEyeBase * (i === 0 ? 1 : 0.65) * blink;
      });
      if (pointerOn) {
        camera.updateMatrixWorld();
        raycaster.setFromCamera(aim, camera);
        const hit = raycaster.intersectObject(helpButton)[0];
        hovered = hit !== undefined && hit.distance <= 3;
        const origin = rayOrigin.clone();
        const end = hovered && hit ? hit.point : raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, 12);
        const dir = end.clone().sub(origin);
        const length = dir.length();
        rayMesh.visible = length > 0.01;
        rayMesh.position.copy(origin).addScaledVector(dir, 0.5);
        rayMesh.scale.set(hovered ? 2.2 : 1, length, hovered ? 2.2 : 1);
        rayMesh.quaternion.setFromUnitVectors(up, dir.normalize());
        (rayMesh.material as MeshBasicMaterial).opacity = hovered ? 0.95 : 0.45;
        rayDot.visible = hovered;
        if (hit) rayDot.position.copy(hit.point);
      } else {
        hovered = false;
        rayMesh.visible = false;
        rayDot.visible = false;
      }
      // Float to the right of the player, a little ahead, with a slow bob; always face the player.
      helpTarget.set(playerX + 0.62, 1.5 + (calm ? 0 : Math.sin(time * 1.3) * 0.025), playerZ - 0.75);
      helpButton.position.lerp(helpTarget, Math.min(1, dt * 2.5));
      helpButton.lookAt(camera.position);
      helpButton.scale.setScalar(hovered ? 1.15 : 1);
      helpMaterial.color.setHex(hovered ? 0xffffff : 0xb9d3e0);
      if (figureT >= 0 && figureT < FIGURE_SECONDS) {
        if (!figureHeld) figureT += dt;
        const k = Math.min(1, figureT / FIGURE_SECONDS);
        figure.position.x = MOON_POSITION.x - 40 + 80 * k;
        figure.material.opacity = Math.sin(Math.PI * k) * 0.9;
      } else if (figureT >= FIGURE_SECONDS) {
        figure.material.opacity = 0;
      }
    },
    setRayOrigin(origin) {
      rayOrigin.copy(origin);
    },
    setDoorOpen(amount) {
      const open = Math.min(1, Math.max(0, amount));
      doorHinge.rotation.y = 0.04 + open * 1.5; // it swings into the black
    },
    takeYardCues() {
      const c = yardCues;
      yardCues = [];
      return c;
    },
    setBushEyes(opacity) {
      bushEyeBase = Math.min(1, Math.max(0, opacity));
    },
    setDoorEyes(opacity) {
      doorEyes.material.opacity = Math.min(1, Math.max(0, opacity));
    },
    setPointerEnabled(on) {
      pointerOn = on;
    },
    get helpHovered() {
      return hovered;
    },
    startMoonFigure(holdAt) {
      if (holdAt !== undefined && Number.isFinite(holdAt)) {
        figureT = Math.min(1, Math.max(0, holdAt)) * FIGURE_SECONDS;
        figureHeld = true;
      } else if (figureT < 0) figureT = 0;
    },
    holdTowerGhost() {
      towerHeld = true;
    },
  };
}
