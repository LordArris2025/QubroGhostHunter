import {
  AdditiveBlending,
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  DoubleSide,
  FogExp2,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Raycaster,
  SpotLight,
  Vector2,
  Vector3,
  type Object3D,
  type PerspectiveCamera,
  type Scene,
} from 'three';
import { HALL_BACK_Z, HALL_HALF_WIDTH, HALL_HEIGHT, NOTEBOOK, OBSTACLES, TABLE } from '../game/hall';
import { createRng } from '../game/rng';
import {
  box,
  brokenCabinet,
  brokenChair,
  chandelier,
  cobweb,
  createMats,
  desk,
  drape,
  grandfatherClock,
  portrait,
  PROFILES,
  rod,
  roundTable,
} from './hall-furniture';
import { ceilingTexture, floorTexture, moteTexture, notebookTexture, shaftTexture, wallpaperTexture } from './hall-textures';
import { helpTexture, rottenWoodTexture } from './outside-textures';
import { HAND_LAYER } from './hands';
import { createSpiders } from './spiders';
/**
 * Phase 2 (v26): the hall inside the manor. Dark: no lamp, no candle burns. The flashlight is the
 * light; thin cold moonlight comes through cracks in the boarded windows. Old furniture under
 * dust-sheets, broken furniture, creepy portraits, an old chandelier, cobwebs, dust in the beam,
 * a broken staircase into black, and the notebook on the round table. No ghost yet.
 */
export const HALL_FOG = 0x030406;

export interface HallView {
  readonly group: Group;
  /** Makes the hall the active world: its fog and its light. */
  enter(scene: Scene): void;
  update(dt: number, playerX: number, playerZ: number): void;
  setRayOrigin(origin: Vector3): void;
  setPointerEnabled(on: boolean): void;
  /** True while the ray points at the notebook within reach. */
  readonly notebookHovered: boolean;
  /** Hides the notebook once it has been picked up. */
  setNotebookTaken(taken: boolean): void;
  /** True while the ray points at the floating help button within reach (v30: the button is in the hall too). */
  readonly helpHovered: boolean;
  /** v32: the chandelier pontianak's weight on the chandelier, 0..1 (it swings harder). */
  setChandelierLoad(load: number): void;
}

export function createHall(camera: PerspectiveCamera): HallView {
  const group = new Group();
  group.name = 'hall';
  group.visible = false;
  const rng = createRng(2626);
  const r = (a: number, b: number) => a + rng.next() * (b - a);
  const m = createMats();
  const calm = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const W = HALL_HALF_WIDTH;
  const B = HALL_BACK_Z;
  const H = HALL_HEIGHT;
  const solids: Object3D[] = []; // what the ray pointer stops on

  // ----- floor, ceiling, walls -----
  const floorMap = floorTexture();
  floorMap.repeat.set(2, 2);
  const floor = new Mesh(new PlaneGeometry(W * 2, -B), new MeshStandardMaterial({ map: floorMap, roughness: 0.9, color: 0x9a8c7a }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, B / 2);
  group.add(floor);
  solids.push(floor);
  const ceilMap = ceilingTexture();
  ceilMap.repeat.set(2, 2);
  const ceiling = new Mesh(new PlaneGeometry(W * 2, -B), new MeshStandardMaterial({ map: ceilMap, roughness: 1 }));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, H, B / 2);
  group.add(ceiling);
  const paper = wallpaperTexture();
  const wallMat = (len: number) => {
    const t = paper.clone();
    t.repeat.set(len / 2.2, H / 4.4);
    t.needsUpdate = true;
    return new MeshStandardMaterial({ map: t, roughness: 0.95, color: 0x8d8d80 });
  };
  const wall = (len: number, x: number, z: number, ry: number) => {
    const w = new Mesh(new PlaneGeometry(len, H), wallMat(len));
    w.position.set(x, H / 2, z);
    w.rotation.y = ry;
    group.add(w);
    solids.push(w);
    // Dark wood panelling below the dado rail, and the rail itself.
    const panel = new Mesh(new PlaneGeometry(len, 1.0), m.darkWood);
    panel.position.set(x, 0.5, z).add(new Vector3(Math.sin(ry) * 0.02, 0, Math.cos(ry) * 0.02));
    panel.rotation.y = ry;
    group.add(panel);
    const rail = new Mesh(new BoxGeometry(len, 0.06, 0.05), m.wood);
    rail.position.copy(panel.position).setY(1.02);
    rail.rotation.y = ry;
    group.add(rail);
    const cornice = new Mesh(new BoxGeometry(len, 0.22, 0.18), m.plaster);
    cornice.position.set(x, H - 0.11, z);
    cornice.rotation.y = ry;
    group.add(cornice);
  };
  wall(-B, -W, B / 2, Math.PI / 2); // west
  wall(-B, W, B / 2, -Math.PI / 2); // east
  wall(W * 2, 0, B, 0); // north (back)
  wall(W * 2, 0, 0, Math.PI); // south (front door)

  // ----- the front door behind you, shut -----
  const rotten = rottenWoodTexture();
  const doorMat = new MeshStandardMaterial({ map: rotten, roughness: 0.95, color: 0x8a7a66 });
  box(group, 1.6, 2.7, 0.08, doorMat, 0, 1.35, -0.05);
  box(group, 1.9, 0.14, 0.14, m.darkWood, 0, 2.77, -0.05);
  box(group, 0.14, 2.8, 0.14, m.darkWood, -0.87, 1.4, -0.05);
  box(group, 0.14, 2.8, 0.14, m.darkWood, 0.87, 1.4, -0.05);

  // ----- west windows: tall, boarded, with cracks of moonlight -----
  const boardMat = new MeshStandardMaterial({ map: rotten, roughness: 1, color: 0x4a4036 });
  const shaftMat = new MeshBasicMaterial({ map: shaftTexture(), transparent: true, opacity: 0.32, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, fog: false });
  const moonLights: SpotLight[] = [];
  for (const z of [-3.2, -8.4]) {
    const win = new Group();
    box(win, 0.1, 3.0, 1.5, new MeshBasicMaterial({ color: 0x04060b }), 0, 0, 0); // the night behind
    for (let i = 0; i < 6; i++) {
      const b = box(win, 0.06, 0.2, 1.7, boardMat, 0.08, -1.25 + i * 0.5 + r(-0.04, 0.04), 0);
      b.rotation.x = r(-0.08, 0.08);
    }
    box(win, 0.14, 3.2, 0.12, m.darkWood, 0.04, 0, -0.8);
    box(win, 0.14, 3.2, 0.12, m.darkWood, 0.04, 0, 0.8);
    box(win, 0.14, 0.12, 1.7, m.darkWood, 0.04, 1.6, 0);
    win.position.set(-W + 0.03, 2.2, z);
    group.add(win);
    // A cold shaft through the gaps, falling across the floor.
    const shaft = new Mesh(new PlaneGeometry(1.2, 4.2), shaftMat);
    shaft.position.set(-W + 1.6, 1.4, z);
    shaft.rotation.set(0, Math.PI / 2, 0.75);
    group.add(shaft);
    const moon = new SpotLight(0x8fa6d8, 4, 14, 0.42, 0.8, 1.6);
    moon.position.set(-W - 0.5, 3.4, z);
    moon.target.position.set(-W + 3.5, 0, z + 0.4);
    group.add(moon, moon.target);
    moonLights.push(moon);
  }

  // ----- east wall: a boarded doorway into black (the rooms come later) -----
  const door = new Group();
  box(door, 0.1, 2.6, 1.4, new MeshBasicMaterial({ color: 0x000000 }), 0, 1.3, 0);
  for (const [y, tilt] of [[0.7, 0.3], [1.4, -0.25], [2.0, 0.15]] as const) {
    const b = box(door, 0.06, 0.18, 1.7, boardMat, -0.08, y, 0);
    b.rotation.x = tilt;
  }
  box(door, 0.16, 2.8, 0.14, m.darkWood, -0.05, 1.4, -0.77);
  box(door, 0.16, 2.8, 0.14, m.darkWood, -0.05, 1.4, 0.77);
  box(door, 0.16, 0.14, 1.7, m.darkWood, -0.05, 2.75, 0);
  door.position.set(W - 0.03, 0, -10.2);
  group.add(door);

  // ----- the staircase at the back, rising into black, with broken steps and balustrade -----
  const stairs = OBSTACLES.find((o) => o.id === 'stairs');
  if (stairs) {
    const steps = 14;
    const depth = (stairs.maxZ - stairs.minZ - 0.6) / steps;
    const rise = 3.0 / steps;
    const sw = stairs.maxX - stairs.minX;
    for (let i = 0; i < steps; i++) {
      const z = stairs.maxZ - depth * (i + 0.5);
      if (i === 5) {
        // A missing tread: only the riser and a splintered edge.
        box(group, sw * 0.4, 0.04, depth * 0.4, m.wood, -sw * 0.3, rise * (i + 1), z + depth * 0.3);
        continue;
      }
      const s = box(group, sw, rise * (i + 1), depth, m.wood, 0, (rise * (i + 1)) / 2, z);
      solids.push(s);
    }
    box(group, sw, 0.1, 0.6, m.wood, 0, 3.0, B + 0.3); // landing
    // Balustrade: posts with some missing, a rail that has fallen at one side.
    for (const side of [-1, 1]) {
      const x = side * (sw / 2 - 0.05);
      for (let i = 0; i < steps; i += 1) {
        if ((side === 1 && (i === 3 || i === 4 || i === 9)) || (side === -1 && i === 11)) continue;
        const z = stairs.maxZ - depth * (i + 0.5);
        const y0 = rise * (i + 1);
        rod(group, new Vector3(x, y0, z), new Vector3(x, y0 + 0.9, z), 0.022, m.darkWood);
      }
      const newel = box(group, 0.16, 1.3, 0.16, m.darkWood, x, 0.65, stairs.maxZ - 0.1);
      newel.rotation.z = side === 1 ? 0.06 : 0;
      if (side === -1) {
        rod(group, new Vector3(x, 1.3, stairs.maxZ - 0.1), new Vector3(x, 3.9, B + 0.6), 0.03, m.wood);
      } else {
        // The rail is broken and hangs to the floor.
        rod(group, new Vector3(x, 1.3, stairs.maxZ - 0.1), new Vector3(x + 0.1, 1.9, stairs.maxZ - 1.4), 0.03, m.wood);
        rod(group, new Vector3(x + 0.1, 1.9, stairs.maxZ - 1.4), new Vector3(x + 0.5, 0.05, stairs.maxZ - 1.0), 0.03, m.wood);
      }
    }
    // Black opening above the landing: the upstairs, not built yet.
    box(group, 2.4, 2.4, 0.05, new MeshBasicMaterial({ color: 0x000000 }), 0, 4.3, B + 0.03);
  }

  // ----- sheeted furniture -----
  const place = (obj: Object3D, id: string, ry = 0) => {
    const o = OBSTACLES.find((q) => q.id === id);
    if (!o) return;
    obj.position.set((o.minX + o.maxX) / 2, 0, (o.minZ + o.maxZ) / 2);
    obj.rotation.y = ry;
    group.add(obj);
    solids.push(obj);
  };
  place(drape(1.0, 2.6, PROFILES.sofa(1.0, 2.6), 1), 'sofa');
  place(drape(1.0, 1.0, PROFILES.armchair(1.0, 1.0), 2), 'armchair', -0.6);
  place(drape(2.8, 2.2, PROFILES.piano(2.8), 3), 'piano');
  place(drape(0.25, 0.9, PROFILES.tall(), 4), 'mirror');
  const extra = drape(0.6, 0.6, PROFILES.chair(0.6), 5);
  extra.position.set(-6.3, 0, -1.6);
  extra.rotation.y = 0.3;
  group.add(extra);
  // ----- broken furniture -----
  place(brokenCabinet(m), 'cabinet', Math.PI);
  place(grandfatherClock(m), 'clock');
  place(desk(m), 'desk', Math.PI);
  place(brokenChair(m), 'chair', 0.7);
  const table = roundTable(m);
  table.position.set(TABLE.x, 0, TABLE.z);
  group.add(table);
  solids.push(table);
  // Debris: splintered planks, plaster chunks fallen from the ceiling, broken glass, a fallen frame.
  for (let i = 0; i < 16; i++) {
    const p = box(group, r(0.05, 0.5), 0.03, r(0.05, 0.12), m.wood, r(-6, 6), 0.015, r(-9.5, -1.5));
    p.rotation.y = r(0, Math.PI);
  }
  for (let i = 0; i < 22; i++) {
    const s = r(0.04, 0.16);
    const c = box(group, s, s * 0.6, s, m.plaster, r(-3, 3) + TABLE.x, s * 0.3, r(-3, 3) + TABLE.z);
    c.rotation.set(r(0, 1), r(0, 3), r(0, 1));
  }
  for (let i = 0; i < 14; i++) {
    const g = new Mesh(new PlaneGeometry(r(0.03, 0.1), r(0.03, 0.12)), m.glass);
    g.rotation.set(-Math.PI / 2, 0, r(0, 3));
    g.position.set(r(4.6, 5.8), 0.012, r(-9, -6));
    group.add(g);
  }
  const fallenFrame = portrait(m, 1, 0.7, 0.9);
  fallenFrame.position.set(4.2, 0.45, -1.0);
  fallenFrame.rotation.set(-0.35, Math.PI + 0.25, 0.05);
  group.add(fallenFrame);

  // ----- portraits on the walls -----
  const hang = (kind: number, x: number, y: number, z: number, ry: number, tilt = 0, w = 0.9, h = 1.2) => {
    const p = portrait(m, kind, w, h);
    p.position.set(x, y, z);
    p.rotation.set(0, ry, tilt);
    group.add(p);
  };
  hang(0, -W + 0.04, 2.6, -5.8, Math.PI / 2, 0.02, 0.8, 1.05);
  hang(1, -W + 0.04, 2.7, -11.6 + 0.0, Math.PI / 2, -0.12, 0.7, 0.95); // crooked, above the sheeted mirror
  hang(3, W - 0.04, 2.6, -5.2, -Math.PI / 2, 0, 1.0, 1.35);
  hang(4, W - 0.04, 2.5, -12.6, -Math.PI / 2, 0.05);
  hang(2, -4.4, 2.8, B + 0.04, 0, 0, 1.1, 1.5); // the toyol
  hang(1, 4.4, 2.8, B + 0.04, 0, -0.04, 1.1, 1.5);
  hang(3, -3.2, 2.5, -0.04, Math.PI, 0.03, 0.7, 0.9);
  hang(4, 3.2, 2.5, -0.04, Math.PI, 0, 0.7, 0.9);

  // ----- the chandelier over the round table -----
  const chand = chandelier(m, H, H - 1.5);
  chand.group.position.x = TABLE.x;
  chand.group.position.z = TABLE.z;
  group.add(chand.group);
  // ----- red-eyed spiders on threads and on the walls (v29) -----
  const spiders = createSpiders(group, chand.group, { halfWidth: W, backZ: B, height: H });

  // ----- cobwebs in the corners and on the stairs -----
  const corners: Array<[number, number, number, number]> = [
    [-W + 0.02, H - 0.02, -0.02, Math.PI / 2],
    [W - 0.02, H - 0.02, -0.02, Math.PI],
    [-W + 0.02, H - 0.02, B + 0.02, 0],
    [W - 0.02, H - 0.02, B + 0.02, -Math.PI / 2],
  ];
  corners.forEach(([x, y, z, ry], i) => {
    const web = cobweb(i, 1.4);
    web.position.set(x, y, z);
    web.rotation.y = ry;
    group.add(web);
  });
  for (let i = 0; i < 3; i++) {
    const web = cobweb(10 + i, 0.8);
    web.position.set(i === 1 ? 2.3 : -2.3, 1.5 + i * 0.8, -10.6 - i * 1.0);
    web.rotation.y = i === 1 ? -Math.PI / 2 : Math.PI / 2;
    group.add(web);
  }

  // ----- the notebook on the table -----
  const notebook = new Group();
  const cover = new MeshStandardMaterial({ map: notebookTexture(), roughness: 0.8 });
  const pages = new MeshStandardMaterial({ color: 0xcbbd98, roughness: 0.9 });
  const book = new Mesh(new BoxGeometry(0.2, 0.035, 0.27), [pages, pages, cover, m.darkWood, pages, pages]);
  notebook.add(book);
  notebook.position.set(NOTEBOOK.x, 0.82, NOTEBOOK.z);
  notebook.rotation.y = 0.35;
  group.add(notebook);

  // ----- dust in the air: tiny specks round the player -----
  const MOTES = 260;
  const motePos = new Float32Array(MOTES * 3);
  for (let i = 0; i < MOTES; i++) {
    motePos[i * 3] = r(-4, 4);
    motePos[i * 3 + 1] = r(0.3, 2.8);
    motePos[i * 3 + 2] = r(-4, 4);
  }
  const moteGeo = new BufferGeometry();
  moteGeo.setAttribute('position', new BufferAttribute(motePos, 3));
  const motes = new Points(
    moteGeo,
    new PointsMaterial({ map: moteTexture(), size: 0.025, transparent: true, opacity: 0.35, depthWrite: false, color: 0xd8d0bc }),
  );
  group.add(motes);

  // ----- light: almost nothing. A trace of cold ambient so the black has a shape. -----
  const ambient = new AmbientLight(0x2a3346, 0.05);
  group.add(ambient);

  // ----- ray pointer -----
  const up = new Vector3(0, 1, 0);
  const rayMesh = new Mesh(
    new CylinderGeometry(0.0015, 0.0015, 1, 6),
    new MeshBasicMaterial({ color: 0x5fd0ff, transparent: true, opacity: 0.45, depthWrite: false, blending: AdditiveBlending, fog: false }),
  );
  rayMesh.visible = false;
  group.add(rayMesh);
  // ----- the floating help button (v30), as outside: it floats at the player's right and follows -----
  const helpMaterial = new MeshBasicMaterial({ map: helpTexture(), transparent: true, fog: false, depthWrite: false });
  const helpButton = new Mesh(new PlaneGeometry(0.2, 0.2), helpMaterial);
  helpButton.layers.set(HAND_LAYER); // drawn over the world, like the hands
  helpButton.position.set(0.62, 1.5, -1.95);
  group.add(helpButton);
  const helpTarget = new Vector3();
  let helpHover = false;
  const raycaster = new Raycaster();
  const aim = new Vector2(0, 0);
  const rayOrigin = new Vector3();
  let pointerOn = false;
  let hovered = false;
  let taken = false;
  let time = 0;
  let load = 0;
  let loadTarget = 0;

  return {
    group,
    enter(scene) {
      scene.fog = new FogExp2(HALL_FOG, 0.075);
      group.visible = true;
    },
    update(dt, px, pz) {
      time += dt;
      load += (loadTarget - load) * Math.min(1, dt * 1.5);
      chand.update(time, !!calm, load);
      spiders.update(dt, time, !!calm);
      // Motes drift slowly and wrap round the player.
      const a = moteGeo.attributes.position as BufferAttribute;
      for (let i = 0; i < MOTES; i++) {
        let x = a.getX(i);
        let y = a.getY(i);
        let z = a.getZ(i);
        if (!calm) {
          x += Math.sin(time * 0.3 + i) * 0.02 * dt;
          y += (Math.sin(time * 0.2 + i * 1.7) * 0.03 - 0.01) * dt;
          z += Math.cos(time * 0.25 + i) * 0.02 * dt;
        }
        if (x > px + 4) x -= 8;
        if (x < px - 4) x += 8;
        if (z > pz + 4) z -= 8;
        if (z < pz - 4) z += 8;
        if (y < 0.2) y = 2.8;
        a.setXYZ(i, x, y, z);
      }
      a.needsUpdate = true;
      // The moonlight through the cracks shifts a little, as clouds pass.
      const cloud = calm ? 1 : 0.7 + 0.3 * Math.sin(time * 0.13) * Math.sin(time * 0.07 + 1);
      for (const l of moonLights) l.intensity = 4 * cloud;
      shaftMat.opacity = 0.32 * cloud;
      if (pointerOn) {
        camera.updateMatrixWorld();
        raycaster.setFromCamera(aim, camera);
        const helpHit = raycaster.intersectObject(helpButton)[0];
        helpHover = helpHit !== undefined && helpHit.distance <= 3;
        const bookHit = taken ? undefined : raycaster.intersectObject(notebook, true)[0];
        hovered = bookHit !== undefined && bookHit.distance <= 2.4;
        const wallHit = raycaster.intersectObjects(solids, true)[0];
        const end = helpHover && helpHit ? helpHit.point : hovered && bookHit ? bookHit.point : wallHit ? wallHit.point : raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, 12);
        const dir = end.clone().sub(rayOrigin);
        const length = dir.length();
        rayMesh.visible = length > 0.01;
        rayMesh.position.copy(rayOrigin).addScaledVector(dir, 0.5);
        const any = hovered || helpHover;
        rayMesh.scale.set(any ? 2.2 : 1, length, any ? 2.2 : 1);
        rayMesh.quaternion.setFromUnitVectors(up, dir.normalize());
        (rayMesh.material as MeshBasicMaterial).opacity = any ? 0.95 : 0.4;
      } else {
        hovered = false;
        helpHover = false;
        rayMesh.visible = false;
      }
      cover.emissive.setHex(hovered ? 0x2a1c0c : 0x000000);
      helpTarget.set(px + 0.62, 1.5 + (calm ? 0 : Math.sin(time * 1.3) * 0.025), pz - 0.75);
      helpButton.position.lerp(helpTarget, Math.min(1, dt * 2.5));
      helpButton.lookAt(camera.position);
      helpButton.scale.setScalar(helpHover ? 1.15 : 1);
      helpMaterial.color.setHex(helpHover ? 0xffffff : 0xb9d3e0);
    },
    setRayOrigin(origin) {
      rayOrigin.copy(origin);
    },
    setPointerEnabled(on) {
      pointerOn = on;
    },
    get helpHovered() {
      return helpHover;
    },
    get notebookHovered() {
      return hovered;
    },
    setChandelierLoad(v) {
      loadTarget = Math.min(1, Math.max(0, v));
    },
    setNotebookTaken(t) {
      taken = t;
      notebook.visible = !t;
    },
  };
}
