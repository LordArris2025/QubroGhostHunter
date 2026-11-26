import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
  type Texture,
} from 'three';
import { YARD_BLOCKS } from '../game/outside';
import { corrugatedSheet, createOldCar, zincTexture } from './old-car';
/**
 * v43 (owner): the front yard is no longer an empty flat ground. Our own procedural shapes, all on the
 * blocks the logic knows (`YARD_BLOCKS` in `game/outside.ts`), so what you see is what stops you:
 *   - tall lalang grass round every edge, thickest round the car, the stable and the fountain, swaying
 *     in the soft wind (still with reduced motion);
 *   - a broken stone path from the gate to the steps, dry leaves and fallen branches;
 *   - an old 1950s saloon rotting under a sagging zinc lean-to (`old-car.ts`): rust, broken glass, flat
 *     tyres, one corner on bricks; small red eyes of critters blink on the back seat, and once, as you
 *     come in, a larger pair looks out;
 *   - a horse stable on the right, open at the front, sagging roof with holes, empty stalls, straw;
 *     ropes hang from the beam and sway, and one rope is different: taut, turning slowly on its own,
 *     frayed and cut at the end, a stool knocked over below it (nothing is shown hanging);
 *   - a dry colonial fountain on the left: cracked mossy basins, black water at the bottom, a small
 *     plain statue with its head broken off (no idol, no religious symbol).
 */
export type YardCue = 'chain' | 'rope' | 'critters';
export interface YardView {
  /** Returns the cues to play this frame (with captions in main.ts). */
  update(dt: number, playerX: number, playerZ: number, calm: boolean): readonly YardCue[];
}
type Rand = (min: number, max: number) => number;

function block(id: (typeof YARD_BLOCKS)[number]['id']) {
  const b = YARD_BLOCKS.find((x) => x.id === id);
  if (!b) throw new Error(`no yard block ${id}`);
  return { cx: (b.minX + b.maxX) / 2, cz: (b.minZ + b.maxZ) / 2, w: b.maxX - b.minX, d: b.maxZ - b.minZ, ...b };
}

/** Grass that sways in the vertex shader (one uniform per frame, no per-blade work on the CPU). */
function grassMaterial(): { mat: MeshStandardMaterial; time: { value: number } } {
  const time = { value: 0 };
  const mat = new MeshStandardMaterial({ color: 0x2c3620, roughness: 1, side: DoubleSide });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float h = clamp(position.y / 1.1, 0.0, 1.0);
        vec4 base = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sway = sin(uTime * 1.3 + base.x * 0.7 + base.z * 0.5) * 0.6 + sin(uTime * 0.37 + base.z) * 0.4;
        transformed.x += sway * 0.12 * h * h;
        transformed.z += sway * 0.05 * h * h;`,
      );
  };
  return { mat, time };
}

export function addYard(group: Group, rand: Rand, eyeTexture: Texture): YardView {
  const dummy = new Object3D();
  const wood = new MeshStandardMaterial({ color: 0x2e241a, roughness: 1 });
  const oldWood = new MeshStandardMaterial({ color: 0x3a3024, roughness: 1 });
  const stone = new MeshStandardMaterial({ color: 0x676b64, roughness: 1 });
  const moss = new MeshStandardMaterial({ color: 0x34422a, roughness: 1 });
  const straw = new MeshStandardMaterial({ color: 0x5a4a2a, roughness: 1 });
  const ropeMat = new MeshStandardMaterial({ color: 0x5c4e38, roughness: 1 });

  // ----- grass: tall lalang round the edges and the big things, sparse near the path -----
  // A blade of lalang: wide at the root, narrowing to a sharp point (flat, so the light falls evenly).
  const blade = new PlaneGeometry(0.07, 1.1, 1, 6);
  blade.translate(0, 0.55, 0);
  const bp = blade.attributes.position;
  if (bp) {
    for (let i = 0; i < bp.count; i++) {
      // Clamped: positions are float32, so the tip's y is a hair above 1.1, and a negative base to the
      // power 1.3 is NaN (found by the MCP console check: computeBoundingSphere radius NaN).
      const t = Math.min(1, Math.max(0, bp.getY(i) / 1.1));
      bp.setX(i, bp.getX(i) * Math.max(0.04, (1 - t) ** 1.3));
    }
    bp.needsUpdate = true;
  }
  const g = grassMaterial();
  const spots: Array<{ x: number; z: number }> = [];
  const near = (x: number, z: number) =>
    YARD_BLOCKS.some((b) => x > b.minX - 1.2 && x < b.maxX + 1.2 && z > b.minZ - 1.2 && z < b.maxZ + 1.2);
  for (let i = 0; i < 2600 && spots.length < 1400; i++) {
    const x = rand(-8.4, 8.4);
    const z = rand(-21.5, -0.8);
    const edge = Math.abs(x) > 5.5 || near(x, z);
    if (Math.abs(x) < 1.3) continue; // the path
    const cb = YARD_BLOCKS.find((b) => b.id === 'car');
    if (cb && x > cb.minX + 0.35 && x < cb.maxX - 0.35 && z > cb.minZ + 0.35 && z < cb.maxZ - 0.35 && rand(0, 1) < 0.85) continue; // not through the car
    if (!edge && rand(0, 1) < 0.75) continue;
    spots.push({ x, z });
  }
  const grass = new InstancedMesh(blade, g.mat, spots.length * 2);
  spots.forEach((p, i) => {
    for (let k = 0; k < 2; k++) {
      dummy.position.set(p.x + rand(-0.08, 0.08), 0, p.z + rand(-0.08, 0.08));
      dummy.rotation.set(rand(-0.15, 0.15), rand(0, Math.PI), rand(-0.2, 0.2));
      const h = rand(0.45, 1.2);
      dummy.scale.set(rand(0.8, 1.6), h, 1);
      dummy.updateMatrix();
      grass.setMatrixAt(i * 2 + k, dummy.matrix);
    }
  });
  grass.instanceMatrix.needsUpdate = true;
  group.add(grass);

  // ----- the broken stone path, leaves and fallen branches -----
  const slab = new InstancedMesh(new BoxGeometry(1, 0.06, 1), stone, 34);
  for (let i = 0; i < 34; i++) {
    const z = -1.2 - i * 0.62 + rand(-0.1, 0.1);
    dummy.position.set(rand(-0.4, 0.4), rand(-0.02, 0.02), z);
    dummy.rotation.set(rand(-0.05, 0.05), rand(-0.4, 0.4), rand(-0.05, 0.05));
    const missing = rand(0, 1) < 0.2;
    dummy.scale.set(missing ? 0.01 : rand(0.4, 0.75), 1, missing ? 0.01 : rand(0.3, 0.5));
    dummy.updateMatrix();
    slab.setMatrixAt(i, dummy.matrix);
  }
  group.add(slab);
  const leafMat = new MeshStandardMaterial({ color: 0x3a2a18, roughness: 1, side: DoubleSide });
  const leaves = new InstancedMesh(new PlaneGeometry(0.1, 0.06), leafMat, 500);
  for (let i = 0; i < 500; i++) {
    dummy.position.set(rand(-8.3, 8.3), 0.025, rand(-21.5, -0.6));
    dummy.rotation.set(-Math.PI / 2, 0, rand(0, Math.PI));
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);
  }
  group.add(leaves);
  for (let i = 0; i < 9; i++) {
    const br = new Mesh(new CylinderGeometry(0.02, 0.04, rand(0.8, 1.8), 5), wood);
    br.position.set(rand(-8, 8) * (rand(0, 1) < 0.5 ? 1 : 1), 0.04, rand(-21, -1.5));
    if (Math.abs(br.position.x) < 1.5) br.position.x += 2.5 * Math.sign(br.position.x || 1);
    br.rotation.set(Math.PI / 2, 0, rand(0, Math.PI));
    group.add(br);
  }

  // ----- the old car (left, by the gate), under a sagging zinc lean-to -----
  const c = block('car');
  const old = createOldCar(rand, eyeTexture);
  old.group.position.set(c.cx, 0, c.cz + 0.1);
  old.group.rotation.y = Math.PI / 2 + 0.1; // its smashed headlights stare at the gate
  group.add(old.group);
  const zinc = new MeshStandardMaterial({ map: zincTexture(rand), roughness: 0.75, metalness: 0.35, side: DoubleSide });
  const lean = new Group();
  lean.position.set(c.cx, 0, c.cz);
  for (const [x, z, h] of [
    [-1.1, -2.45, 2.55],
    [1.1, -2.45, 2.2],
    [-1.1, 2.45, 2.5],
    [1.1, 2.45, 2.15],
  ] as const) {
    const post = new Mesh(new BoxGeometry(0.11, h, 0.11), oldWood);
    post.position.set(x, h / 2, z);
    post.rotation.set(rand(-0.04, 0.04), 0, rand(-0.05, 0.05));
    lean.add(post);
  }
  for (const x of [-1.1, 1.1]) {
    const rail = new Mesh(new BoxGeometry(0.1, 0.12, 5.1), wood);
    rail.position.set(x, x < 0 ? 2.5 : 2.15, 0);
    lean.add(rail);
  }
  // Three sheets; one has slipped and hangs down at a corner, a gap where a fourth has gone.
  for (const [z, slip] of [
    [-1.75, 0],
    [-0.05, 0.22],
    [1.85, 0],
  ] as const) {
    const sheet = new Mesh(corrugatedSheet(1.7, 2.6), zinc);
    sheet.position.set(0, 2.36 - slip * 0.6, z);
    sheet.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
    sheet.rotateX(-0.15 - slip);
    lean.add(sheet);
  }
  group.add(lean);
  const critterEyes = old.critterEyes.map((s) => ({ s, phase: rand(0, 10), rate: rand(0.6, 1.4) }));
  const bigEyes = old.bigEyes;

  // ----- the horse stable (right): open front facing the path -----
  const st = { x0: 4.6, x1: 8.5, z0: -14, z1: -6 };
  const stable = new Group();
  for (const z of [st.z0, st.z1]) {
    // Side walls of planks with gaps.
    for (let k = 0; k < 9; k++) {
      const plank = new Mesh(new BoxGeometry(st.x1 - st.x0, 0.32, 0.06), oldWood);
      plank.position.set((st.x0 + st.x1) / 2, 0.2 + k * 0.36, z);
      plank.rotation.z = rand(-0.02, 0.02);
      if (rand(0, 1) > 0.12) stable.add(plank);
    }
  }
  for (let k = 0; k < 12; k++) {
    const plank = new Mesh(new BoxGeometry(0.06, 3.1, 0.62), oldWood);
    plank.position.set(st.x1, 1.55, st.z0 + 0.35 + k * 0.66);
    if (rand(0, 1) > 0.1) stable.add(plank);
  }
  // Posts stop under the beam (T joints), so no post and beam ever cross into a cross shape (respect rules).
  for (const z of [st.z0, -11.3, -8.7, st.z1]) {
    const post = new Mesh(new BoxGeometry(0.16, 2.9, 0.16), wood);
    post.position.set(st.x0, 1.45, z);
    post.rotation.x = z === -8.7 ? 0.05 : 0;
    stable.add(post);
  }
  const beam = new Mesh(new BoxGeometry(0.18, 0.2, st.z1 - st.z0 + 0.4), wood);
  beam.position.set(st.x0, 3.0, (st.z0 + st.z1) / 2);
  stable.add(beam);
  // The sagging zinc roof, holes torn in it (left out panels).
  for (let k = 0; k < 8; k++) {
    if (k === 2 || k === 5) continue;
    const sheet = new Mesh(corrugatedSheet(1.05, 4.4), zinc);
    sheet.position.set((st.x0 + st.x1) / 2, 3.15 - (k % 2) * 0.05, st.z0 + 0.5 + k * 1.0);
    sheet.rotation.set(-Math.PI / 2, 0.2, Math.PI / 2 + rand(-0.06, 0.06));
    stable.add(sheet);
  }
  // Two stall dividers, a trough, straw.
  for (const z of [-11.3, -8.7]) {
    const div = new Mesh(new BoxGeometry(3.0, 1.2, 0.08), oldWood);
    div.position.set(st.x1 - 1.5, 0.6, z);
    stable.add(div);
  }
  const trough = new Mesh(new BoxGeometry(0.5, 0.4, 2.2), oldWood);
  trough.position.set(st.x1 - 0.4, 0.45, -10);
  stable.add(trough);
  const hay = new InstancedMesh(new SphereGeometry(0.35, 6, 4), straw, 14);
  for (let i = 0; i < 14; i++) {
    dummy.position.set(rand(st.x0 + 0.8, st.x1 - 0.4), 0.05, rand(st.z0 + 0.4, st.z1 - 0.4));
    dummy.rotation.set(0, rand(0, 3), 0);
    dummy.scale.set(rand(1, 2), 0.3, rand(1, 2));
    dummy.updateMatrix();
    hay.setMatrixAt(i, dummy.matrix);
  }
  stable.add(hay);
  // A rusty chain on the back wall.
  const chainMat = new MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.85, metalness: 0.4 });
  const chain = new Group();
  for (let k = 0; k < 9; k++) {
    const link = new Mesh(new TorusGeometry(0.035, 0.01, 4, 8), chainMat);
    link.position.set(0, -k * 0.06, 0);
    link.rotation.y = (k % 2) * (Math.PI / 2);
    chain.add(link);
  }
  chain.position.set(st.x1 - 0.08, 2.2, -12.5);
  stable.add(chain);
  group.add(stable);
  // Ropes from the beam that sway; one is taut, turning slowly on its own, cut and frayed, a stool fallen below.
  const ropes: Array<{ g: Group; phase: number; odd: boolean }> = [];
  for (let k = 0; k < 7; k++) {
    const odd = k === 3;
    const len = odd ? 1.25 : rand(0.7, 1.9);
    const r = new Group();
    r.position.set(st.x0, 2.9, st.z0 + 0.6 + k * 1.1);
    const strand = new Mesh(new CylinderGeometry(0.014, 0.014, len, 5), ropeMat);
    strand.position.y = -len / 2;
    r.add(strand);
    if (odd) {
      for (let f = 0; f < 6; f++) {
        const fray = new Mesh(new CylinderGeometry(0.004, 0.002, 0.14, 3), ropeMat);
        fray.position.set(Math.cos(f) * 0.012, -len - 0.06, Math.sin(f) * 0.012);
        fray.rotation.set(Math.cos(f) * 0.5, 0, Math.sin(f) * 0.5);
        r.add(fray);
      }
      const stool = new Group();
      const seat = new Mesh(new CylinderGeometry(0.2, 0.2, 0.05, 10), oldWood);
      stool.add(seat);
      for (let l = 0; l < 3; l++) {
        const leg = new Mesh(new CylinderGeometry(0.02, 0.02, 0.45, 4), oldWood);
        const a = (l / 3) * Math.PI * 2;
        leg.position.set(Math.cos(a) * 0.14, -0.22, Math.sin(a) * 0.14);
        stool.add(leg);
      }
      stool.position.set(r.position.x + 0.35, 0.2, r.position.z + 0.15);
      stool.rotation.set(0, 0.6, Math.PI / 2 - 0.1);
      stable.add(stool);
    }
    stable.add(r);
    ropes.push({ g: r, phase: rand(0, 6), odd });
  }

  // ----- the dry colonial fountain (left, by the house) -----
  const f = block('fountain');
  const fountain = new Group();
  fountain.position.set(f.cx, 0, f.cz);
  const basin = new Mesh(new CylinderGeometry(1.5, 1.6, 0.55, 20, 1, true), stone);
  basin.position.y = 0.27;
  fountain.add(basin);
  const rimRing = new Mesh(new TorusGeometry(1.55, 0.1, 6, 24), moss);
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.55;
  fountain.add(rimRing);
  // A collapsed part of the rim.
  const rubble = new InstancedMesh(new BoxGeometry(0.25, 0.18, 0.2), stone, 7);
  for (let i = 0; i < 7; i++) {
    dummy.position.set(1.7 + rand(0, 0.5), 0.08, rand(-0.6, 0.6));
    dummy.rotation.set(rand(0, 1), rand(0, 3), rand(0, 1));
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    rubble.setMatrixAt(i, dummy.matrix);
  }
  fountain.add(rubble);
  const water = new Mesh(new PlaneGeometry(2.6, 2.6), new MeshStandardMaterial({ color: 0x05070a, roughness: 0.15, metalness: 0.6 }));
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.12;
  fountain.add(water);
  const pillar = new Mesh(new CylinderGeometry(0.18, 0.28, 1.1, 10), stone);
  pillar.position.y = 0.6;
  fountain.add(pillar);
  const bowl = new Mesh(new CylinderGeometry(0.7, 0.25, 0.25, 14), stone);
  bowl.position.y = 1.2;
  fountain.add(bowl);
  // A small plain statue, its head broken off (the head lies in the basin).
  const torso = new Mesh(new CylinderGeometry(0.12, 0.17, 0.55, 8), moss);
  torso.position.y = 1.6;
  fountain.add(torso);
  const head = new Mesh(new SphereGeometry(0.1, 8, 6), moss);
  head.position.set(0.6, 0.18, 0.4);
  fountain.add(head);
  group.add(fountain);

  // ----- life in it -----
  let time = 0;
  let seen = false;
  let bigT = -1;
  let nextChain = 6;
  let nextRope = 11;
  return {
    update(dt, px, pz, calm) {
      time += dt;
      g.time.value = calm ? 0 : time;
      const cues: YardCue[] = [];
      const inYard = pz < -1.2;
      for (const r of ropes) {
        if (calm) {
          r.g.rotation.set(0, 0, 0);
          continue;
        }
        if (r.odd) {
          // Taut and still except for a slow turn that stops and starts again.
          const turn = Math.sin(time * 0.35 + r.phase);
          r.g.rotation.set(0, (turn > 0 ? turn : 0) * 1.6 + time * 0.02, 0);
        } else r.g.rotation.set(Math.sin(time * 0.8 + r.phase) * 0.08, 0, Math.sin(time * 0.6 + r.phase * 1.7) * 0.1);
      }
      // Critter eyes in the back seat blink at their own pace, brighter when you are near.
      const dCar = Math.hypot(px - c.cx, pz - c.cz);
      const close = Math.max(0, Math.min(1, 1 - (dCar - 2) / 10));
      for (const e of critterEyes) {
        const blink = Math.sin(time * e.rate + e.phase) > (calm ? -1 : -0.2) ? 1 : 0;
        e.s.material.opacity = 0.75 * close * blink;
      }
      // Once, as you come into the yard: a larger pair looks out of the back seat for a moment.
      if (inYard && !seen) {
        seen = true;
        bigT = 0;
        cues.push('critters');
      }
      if (bigT >= 0) {
        bigT += dt;
        const k = bigT < 0.3 ? bigT / 0.3 : bigT < 1.2 ? 1 : Math.max(0, 1 - (bigT - 1.2) / 0.4);
        bigEyes.material.opacity = k;
        if (bigT > 1.6) bigT = -1;
      }
      if (inYard && time >= nextChain) {
        nextChain = time + 13 + Math.sin(time) * 4;
        cues.push('chain');
      }
      const dStable = Math.hypot(px - (st.x0 + st.x1) / 2, pz - (st.z0 + st.z1) / 2);
      if (inYard && dStable < 9 && time >= nextRope) {
        nextRope = time + 17;
        cues.push('rope');
      }
      return cues;
    },
  };
}
