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
  PointLight,
  Points,
  Raycaster,
  PointsMaterial,
  BufferGeometry,
  Float32BufferAttribute,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
  Vector3,
  type Texture,
} from 'three';
import { DOOR, DOOR_EYES, EYE_SPOTS, GATE_Z } from '../game/outside';
import { createRng } from '../game/rng';
import {
  doorGlowTexture,
  eyesTexture,
  groundTexture,
  helpTexture,
  laneTexture,
  moonTexture,
  puffTexture,
  roofTexture,
  skyTexture,
  wallTexture,
} from './outside-textures';

/**
 * The world outside the manor (phase 1), built from the approved prologue art: the graveyard lane
 * with paired gravestones and iron fences, kemboja and banana trees, the iron gate with its leaf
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
  /** Starts the far silhouette that crosses the moon. */
  startMoonFigure(): void;
  /** Turns the ray pointer (the aim ray from the hand) on or off. */
  setPointerEnabled(on: boolean): void;
  /** True while the ray points at the help button within reach. */
  readonly helpHovered: boolean;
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

export function createOutside(scene: Scene, camera: PerspectiveCamera): OutsideView {
  const group = new Group();
  group.name = 'outside';
  const rng = createRng(2611);
  const r = (min: number, max: number) => min + rng.next() * (max - min);

  // ----- fog, sky, stars, moon, light -----
  scene.fog = new FogExp2(FOG_COLOUR, 0.03);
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

  // ----- gravestones: pairs of slabs on both sides of the lane, a little crooked -----
  const slabCount = 96;
  const slabs = new InstancedMesh(new BoxGeometry(0.46, 0.85, 0.12), standard(0x7a8498, 0.95, tiled(wallTexture(), 1, 1)), slabCount);
  for (let i = 0; i < slabCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 4 + (i / slabCount) * 40 + r(-0.6, 0.6);
    const x = side * (3.4 + r(0, 12));
    const h = r(0.7, 1.25);
    dummy.position.set(x, (0.85 * h) / 2 - 0.05, z);
    dummy.rotation.set(r(-0.06, 0.06), r(-0.35, 0.35), r(-0.12, 0.12));
    dummy.scale.set(r(0.8, 1.25), h, 1);
    dummy.updateMatrix();
    slabs.setMatrixAt(i, dummy.matrix);
  }
  dummy.scale.set(1, 1, 1);
  group.add(slabs);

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

  // ----- the manor -----
  const manor = new Group();
  manor.position.set(0, 0, -30);
  const wall = standard(0x50566a, 0.95, tiled(wallTexture(), 5, 2));
  const roof = standard(0x1a1f2c, 0.9, tiled(roofTexture(), 6, 2));
  addBox(manor, 22, 7, 12, wall, 0, 3.5, 0);
  const lower = new Mesh(new CylinderGeometry(0.55 * Math.SQRT2, 1.05 * Math.SQRT2, 3.2, 4, 1), roof);
  lower.rotation.y = Math.PI / 4;
  lower.scale.set(11.8, 1, 6.6);
  lower.position.y = 8.6;
  manor.add(lower);
  const upper = new Mesh(new CylinderGeometry(0.2 * Math.SQRT2, 0.55 * Math.SQRT2, 1.6, 4, 1), roof);
  upper.rotation.y = Math.PI / 4;
  upper.scale.set(11.8, 1, 6.6);
  upper.position.y = 11;
  manor.add(upper);
  addBox(manor, 5, 8, 5, wall, 0, 10, 2);
  const spire = new Mesh(new ConeGeometry(2.4 * Math.SQRT2, 5, 4), roof);
  spire.rotation.y = Math.PI / 4;
  spire.position.set(0, 16.5, 2);
  manor.add(spire);
  const rod = new Mesh(new CylinderGeometry(0.04, 0.04, 2.4, 5), ironMat);
  rod.position.set(0, 20.2, 2);
  manor.add(rod);
  for (const x of [-7.4, 7.4]) addBox(manor, 1.2, 4, 1.2, wall, x, 11.4, -1);
  for (const x of [-7, 0, 7]) {
    addBox(manor, 1.8, 1.7, 1.8, wall, x, 9.3, -5.2);
    const cap = new Mesh(new ConeGeometry(1.4, 1.1, 4), roof);
    cap.rotation.y = Math.PI / 4;
    cap.position.set(x, 10.6, -5.2);
    manor.add(cap);
  }
  // Tall narrow windows on the front wall (z = -24 in the world, +6 in the manor group).
  const glass = new MeshStandardMaterial({ color: 0x0a1424, emissive: 0x0b1a33, roughness: 0.2 });
  const warmGlass = new MeshBasicMaterial({ color: 0xffb25a, fog: false });
  const frame = standard(0x1a1410, 0.8);
  const windowAt = (x: number, y: number, warm: boolean) => {
    addBox(manor, 1.3, 2.3, 0.1, frame, x, y, 6.02);
    const pane = new Mesh(new PlaneGeometry(1.0, 2.0), warm ? warmGlass : glass);
    pane.position.set(x, y, 6.09);
    manor.add(pane);
    if (warm) {
      const bar = new Mesh(new PlaneGeometry(0.05, 2.0), frame.clone());
      bar.position.set(x, y, 6.1);
      manor.add(bar);
    }
  };
  for (const x of [-8.5, -5.5, 5.5, 8.5]) windowAt(x, 2.6, x === -5.5);
  for (const x of [-8.5, -5.5, -2.8, 2.8, 5.5, 8.5]) windowAt(x, 5.6, false);
  const towerWindow = new Mesh(new PlaneGeometry(0.9, 1.9), new MeshBasicMaterial({ color: 0x9fb4d8, fog: false }));
  towerWindow.position.set(0, 10.8, 4.54);
  manor.add(towerWindow);
  // Stoop: three steps up to the door.
  for (let i = 0; i < 3; i++) addBox(manor, 3.6 - i * 0.3, 0.2, 1.1 - i * 0.2, stone, 0, 0.1 + i * 0.2, 6.5 - i * 0.35 + 0.2);
  group.add(manor);

  // The door: a warm glow behind the leaf, which is ajar.
  const glow = new Mesh(new PlaneGeometry(1.5, 2.6), new MeshBasicMaterial({ map: doorGlowTexture(), fog: false }));
  glow.position.set(DOOR.x, 1.3 + 0.6, DOOR.z + 0.04);
  group.add(glow);
  addBox(group, 0.2, 3.2, 0.3, frame, DOOR.x - 0.85, 1.9, DOOR.z + 0.1);
  addBox(group, 0.2, 3.2, 0.3, frame, DOOR.x + 0.85, 1.9, DOOR.z + 0.1);
  addBox(group, 1.9, 0.2, 0.3, frame, DOOR.x, 3.5, DOOR.z + 0.1);
  const doorHinge = new Group();
  doorHinge.position.set(DOOR.x - 0.75, 0.6, DOOR.z + 0.14);
  const leafMesh = new Mesh(new BoxGeometry(1.5, 2.6, 0.08), standard(0x3a2818, 0.8));
  leafMesh.position.set(0.75, 1.3, 0);
  doorHinge.add(leafMesh);
  group.add(doorHinge);
  const doorLight = new PointLight(0xff9a4a, 14, 9, 2);
  doorLight.position.set(DOOR.x, 1.8, DOOR.z + 1.4);
  group.add(doorLight);
  const lantern = new PointLight(0xffa24a, 7, 7, 2);
  lantern.position.set(DOOR.x - 3.2, 2.4, DOOR.z + 0.6);
  group.add(lantern);
  const lanternGlow = new Sprite(new SpriteMaterial({ map: puffTexture(), color: 0xffa24a, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }));
  lanternGlow.scale.set(0.9, 0.9, 1);
  lanternGlow.position.copy(lantern.position);
  group.add(lanternGlow);

  const doorEyes = new Sprite(
    new SpriteMaterial({ map: eyeTexture, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, fog: false }),
  );
  doorEyes.scale.set(0.36, 0.18, 1);
  doorEyes.position.set(DOOR_EYES.x, 0.3, DOOR_EYES.z);
  group.add(doorEyes);

  // ----- drifting ground fog (soft puffs) -----
  const puffs: Array<{ s: Sprite; speed: number; baseX: number }> = [];
  const puff = puffTexture();
  for (let i = 0; i < 44; i++) {
    const s = new Sprite(new SpriteMaterial({ map: puff, transparent: true, opacity: r(0.07, 0.16), depthWrite: false, fog: false }));
    const size = r(7, 15);
    s.scale.set(size, size * 0.35, 1);
    const baseX = r(-14, 14);
    s.position.set(baseX, r(0.5, 1.7), r(-18, 46));
    group.add(s);
    puffs.push({ s, speed: r(0.12, 0.35) * (rng.next() < 0.5 ? -1 : 1), baseX });
  }

  // ----- the far figure that crosses the moon (a black silhouette of the pontianak) -----
  const figureTexture = new TextureLoader().load(`${import.meta.env.BASE_URL}art/pontianak.svg`, (t) => {
    t.colorSpace = SRGBColorSpace;
  });
  const figure = new Sprite(new SpriteMaterial({ map: figureTexture, color: 0x000000, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  figure.scale.set(14, 21, 1);
  figure.position.set(MOON_POSITION.x - 40, MOON_POSITION.y - 2, MOON_POSITION.z + 5);
  figure.renderOrder = -4;
  group.add(figure);
  let figureT = -1;
  const FIGURE_SECONDS = 9;

  // ----- the help button on a post by the lane, and the ray pointer that reaches it -----
  addBox(group, 0.07, 1.15, 0.07, ironMat, -1.25, 0.575, 40.35);
  const helpMaterial = new MeshBasicMaterial({ map: helpTexture(), transparent: true, fog: false, depthWrite: false });
  const helpButton = new Mesh(new PlaneGeometry(0.62, 0.62), helpMaterial);
  helpButton.position.set(-1.25, 1.45, 40.4);
  group.add(helpButton);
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
  const aim = new Vector2(0, 0);
  const up = new Vector3(0, 1, 0);
  let pointerOn = false;
  const rayOrigin = new Vector3();
  let hovered = false;

  let time = 0;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    group,
    update(dt, _playerX, playerZ) {
      time += dt;
      for (const p of puffs) {
        if (!calm) p.s.position.x += p.speed * dt;
        if (p.s.position.x > 18) p.s.position.x = -18;
        if (p.s.position.x < -18) p.s.position.x = 18;
        // Keep the puffs near the player so there is always some mist around.
        p.s.visible = Math.abs(p.s.position.z - playerZ) < 40;
      }
      // Eyes blink now and then; the lantern flickers.
      bushEyes.forEach((e, i) => {
        const blink = !calm && Math.sin(time * 0.7 + i * 2.3) > 0.93 ? 0 : 1;
        e.material.opacity = bushEyeBase * (i === 0 ? 1 : 0.65) * blink;
      });
      if (pointerOn) {
        camera.updateMatrixWorld();
        raycaster.setFromCamera(aim, camera);
        const hit = raycaster.intersectObject(helpButton)[0];
        hovered = hit !== undefined && hit.distance <= 9;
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
      helpButton.scale.setScalar(hovered ? 1.15 : 1);
      helpMaterial.color.setHex(hovered ? 0xffffff : 0xb9d3e0);
      lantern.intensity = 7 * (1 + (calm ? 0.03 : 0.12) * Math.sin(time * 9 + Math.sin(time * 3)));
      if (figureT >= 0 && figureT < FIGURE_SECONDS) {
        figureT += dt;
        const k = Math.min(1, figureT / FIGURE_SECONDS);
        figure.position.x = MOON_POSITION.x - 40 + 80 * k;
        figure.material.opacity = Math.sin(Math.PI * k) * 0.95;
      } else if (figureT >= FIGURE_SECONDS) {
        figure.material.opacity = 0;
      }
    },
    setRayOrigin(origin) {
      rayOrigin.copy(origin);
    },
    setDoorOpen(amount) {
      const open = Math.min(1, Math.max(0, amount));
      doorHinge.rotation.y = 0.9 + open * 0.9;
      doorLight.intensity = 14 + open * 40;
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
    startMoonFigure() {
      if (figureT < 0) figureT = 0;
    },
  };
}
