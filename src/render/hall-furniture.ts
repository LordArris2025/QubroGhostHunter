import {
  BoxGeometry,
  BufferAttribute,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  PlaneGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type Material,
} from 'three';
import { createRng } from '../game/rng';
import { cobwebTexture, sheetTexture } from './hall-textures';
import { portraitTexture } from './portraits';
/**
 * The furniture of the hall (phase 2): dust-sheets draped over old furniture, broken furniture,
 * portraits in tarnished frames and the old chandelier. All procedural and seeded.
 */
export function box(parent: Group, w: number, h: number, d: number, mat: Material, x: number, y: number, z: number): Mesh {
  const m = new Mesh(new BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
/** A rod between two points. */
export function rod(parent: Group, a: Vector3, b: Vector3, r: number, mat: Material, segments = 6): Mesh {
  const d = b.clone().sub(a);
  const m = new Mesh(new CylinderGeometry(r, r, d.length(), segments), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize());
  parent.add(m);
  return m;
}
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
/**
 * A dust-sheet over furniture. `top(x, z)` is the height of the furniture under the sheet, in the
 * footprint `w` by `d` (centred). The cloth falls from the edges to the floor with folds and a flared hem.
 */
export function drape(w: number, d: number, top: (x: number, z: number) => number, seed: number): Mesh {
  const r = createRng(seed);
  const margin = 0.16;
  const n = 64;
  const geo = new PlaneGeometry(w + margin * 2, d + margin * 2, n, n);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as BufferAttribute;
  const ph = [r.next() * 6, r.next() * 6, r.next() * 6];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const cx = Math.max(-w / 2, Math.min(w / 2, x));
    const cz = Math.max(-d / 2, Math.min(d / 2, z));
    const out = Math.hypot(x - cx, z - cz);
    const h = top(cx, cz);
    const fall = smooth(0, margin, out); // 0 on top, 1 at the hem
    let y = h * (1 - fall) + 0.01;
    // Soft wrinkles on top, deeper folds where it hangs.
    y += Math.sin(x * 9 + ph[0]!) * Math.sin(z * 7 + ph[1]!) * 0.012 * (1 - fall);
    const fold = Math.sin((x + z) * 11 + ph[2]!) * 0.035 + Math.sin((x - z) * 23) * 0.012;
    const nx = out > 0 ? (x - cx) / out : 0;
    const nz = out > 0 ? (z - cz) / out : 0;
    // Hanging cloth sits close to the side; the hem flares out on the floor.
    const flare = fall * (0.02 + 0.1 * fall * fall) + fold * fall;
    pos.setX(i, cx + nx * flare);
    pos.setZ(i, cz + nz * flare);
    pos.setY(i, Math.max(0.01, y));
  }
  geo.computeVertexNormals();
  const tex = sheetTexture(seed);
  tex.repeat.set(1.5, 1.5);
  const mat = new MeshStandardMaterial({ color: 0xbab3a0, roughness: 1, map: tex, side: DoubleSide });
  return new Mesh(geo, mat);
}

/** Height profiles of the sheeted furniture (local footprint coordinates, x across, z along). */
export const PROFILES = {
  /** A sofa whose back is on the -x side and arms at both ends of z. */
  sofa: (w: number, d: number) => (x: number, z: number) => {
    let h = 0.48;
    h = Math.max(h, 0.95 * smooth(-w / 2 + 0.35, -w / 2 + 0.2, x));
    h = Math.max(h, 0.7 * smooth(d / 2 - 0.3, d / 2 - 0.18, Math.abs(z)));
    return h;
  },
  armchair: (w: number, d: number) => (x: number, z: number) => {
    let h = 0.46;
    h = Math.max(h, 1.05 * smooth(-w / 2 + 0.32, -w / 2 + 0.18, x));
    h = Math.max(h, 0.66 * smooth(d / 2 - 0.26, d / 2 - 0.14, Math.abs(z)));
    return h;
  },
  /** A grand piano with its lid propped a little open. */
  piano: (w: number) => (x: number) => 1.0 + 0.25 * smooth(0, w / 2, x),
  /** A tall standing mirror. */
  tall: () => () => 2.1,
  /** A sheeted chair with a high back. */
  chair: (w: number) => (x: number) => (x < -w / 2 + 0.12 ? 1.0 : 0.47),
};

export interface Mats {
  wood: MeshStandardMaterial;
  darkWood: MeshStandardMaterial;
  gilt: MeshStandardMaterial;
  iron: MeshStandardMaterial;
  brass: MeshStandardMaterial;
  glass: MeshStandardMaterial;
  wax: MeshStandardMaterial;
  plaster: MeshStandardMaterial;
}

export function createMats(): Mats {
  return {
    wood: new MeshStandardMaterial({ color: 0x3d2817, roughness: 0.85 }),
    darkWood: new MeshStandardMaterial({ color: 0x1f140b, roughness: 0.8 }),
    gilt: new MeshStandardMaterial({ color: 0x6b5328, roughness: 0.5, metalness: 0.6 }),
    iron: new MeshStandardMaterial({ color: 0x24211c, roughness: 0.6, metalness: 0.7 }),
    brass: new MeshStandardMaterial({ color: 0x4a3b22, roughness: 0.45, metalness: 0.75 }),
    glass: new MeshStandardMaterial({ color: 0xc8d2dc, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55 }),
    wax: new MeshStandardMaterial({ color: 0xcfc4a6, roughness: 0.7 }),
    plaster: new MeshStandardMaterial({ color: 0x5d584d, roughness: 1 }),
  };
}

/** A chair lying on its side with a broken leg. */
export function brokenChair(m: Mats): Group {
  const g = new Group();
  box(g, 0.46, 0.05, 0.46, m.wood, 0, 0.45, 0); // seat
  box(g, 0.46, 0.55, 0.05, m.wood, 0, 0.75, -0.21); // back
  for (const [x, z, len] of [[-0.2, -0.2, 0.45], [0.2, -0.2, 0.45], [-0.2, 0.2, 0.45], [0.2, 0.2, 0.18]] as const) {
    box(g, 0.045, len, 0.045, m.wood, x, 0.45 - len / 2, z);
  }
  g.rotation.z = Math.PI / 2; // on its side
  g.position.y = 0.23;
  return g;
}

/** A tall glass-fronted cabinet, smashed: one door hangs off, glass teeth, a shelf has fallen. */
export function brokenCabinet(m: Mats): Group {
  const g = new Group();
  const W = 1.9;
  const H = 2.3;
  const D = 0.55;
  box(g, D, H, 0.05, m.darkWood, 0, H / 2, -W / 2); // sides
  box(g, D, H, 0.05, m.darkWood, 0, H / 2, W / 2);
  box(g, 0.05, H, W, m.darkWood, D / 2 - 0.03, H / 2, 0); // back (against the wall)
  box(g, D + 0.06, 0.08, W + 0.06, m.darkWood, 0, H, 0); // top
  box(g, D, 0.2, W, m.darkWood, 0, 0.1, 0);
  box(g, D - 0.05, 0.03, W - 0.1, m.wood, 0, 1.2, 0); // one shelf
  const fallen = box(g, D - 0.05, 0.03, W - 0.1, m.wood, -0.1, 0.55, 0.1);
  fallen.rotation.x = 0.5; // a shelf has dropped at one end
  // Doors: the left is shut with broken glass, the right hangs open on one hinge.
  const frame = (z: number, open: number, tilt: number) => {
    const door = new Group();
    box(door, 0.03, H - 0.3, 0.05, m.darkWood, 0, 0, -0.45);
    box(door, 0.03, H - 0.3, 0.05, m.darkWood, 0, 0, 0.45);
    box(door, 0.03, 0.05, 0.9, m.darkWood, 0, (H - 0.3) / 2, 0);
    box(door, 0.03, 0.05, 0.9, m.darkWood, 0, -(H - 0.3) / 2, 0);
    // Glass teeth left in the frame.
    const shard = new Mesh(new PlaneGeometry(0.4, 0.6), m.glass);
    shard.position.set(0, 0.5, -0.2);
    shard.rotation.set(0, Math.PI / 2, 0.4);
    door.add(shard);
    const pivot = new Group();
    pivot.position.set(-D / 2 - 0.02, H / 2 + 0.05, z);
    door.position.z = z > 0 ? -0.47 : 0.47;
    pivot.add(door);
    pivot.rotation.y = open;
    pivot.rotation.x = tilt;
    g.add(pivot);
  };
  frame(-W / 4 - 0.45, 0, 0);
  frame(W / 2, -1.2, 0.18);
  return g;
}

/** A grandfather clock with its face cracked and its pendulum stopped. */
export function grandfatherClock(m: Mats): Group {
  const g = new Group();
  box(g, 0.4, 0.5, 0.6, m.darkWood, 0, 0.25, 0);
  box(g, 0.34, 1.3, 0.46, m.darkWood, 0, 1.15, 0);
  box(g, 0.42, 0.6, 0.62, m.darkWood, 0, 2.1, 0);
  const face = new Mesh(new CylinderGeometry(0.2, 0.2, 0.02, 24), new MeshStandardMaterial({ color: 0x9c9277, roughness: 0.8 }));
  face.rotation.z = Math.PI / 2;
  face.position.set(0.22, 2.1, 0);
  g.add(face);
  rod(g, new Vector3(0.235, 2.1, 0), new Vector3(0.235, 2.22, 0.05), 0.006, m.iron);
  rod(g, new Vector3(0.235, 2.1, 0), new Vector3(0.235, 2.04, -0.12), 0.005, m.iron);
  rod(g, new Vector3(0.18, 1.8, 0), new Vector3(0.18, 1.0, 0.02), 0.006, m.brass);
  const bob = new Mesh(new CylinderGeometry(0.07, 0.07, 0.015, 20), m.brass);
  bob.rotation.z = Math.PI / 2;
  bob.position.set(0.18, 0.95, 0.02);
  g.add(bob);
  g.rotation.z = -0.05; // it leans
  return g;
}

/** A writing desk whose sheet has slipped to the floor; a drawer hangs out. */
export function desk(m: Mats): Group {
  const g = new Group();
  box(g, 0.75, 0.05, 1.7, m.wood, 0, 0.78, 0);
  for (const [x, z] of [[-0.32, -0.78], [0.32, -0.78], [-0.32, 0.78], [0.32, 0.78]] as const) box(g, 0.05, 0.76, 0.05, m.wood, x, 0.38, z);
  const drawer = box(g, 0.5, 0.14, 0.5, m.darkWood, -0.4, 0.62, 0.3);
  drawer.rotation.z = 0.25;
  const slipped = drape(1.0, 0.8, () => 0.05, 77);
  slipped.position.set(-0.75, 0, -0.3);
  g.add(slipped);
  return g;
}

/** The round table under the chandelier, with a candle stub and a broken glass. */
export function roundTable(m: Mats): Group {
  const g = new Group();
  const top = new Mesh(new CylinderGeometry(0.75, 0.75, 0.05, 40), m.wood);
  top.position.y = 0.78;
  g.add(top);
  const leg = new Mesh(new CylinderGeometry(0.07, 0.11, 0.74, 12), m.darkWood);
  leg.position.y = 0.39;
  g.add(leg);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    rod(g, new Vector3(0, 0.12, 0), new Vector3(Math.cos(a) * 0.45, 0.02, Math.sin(a) * 0.45), 0.03, m.darkWood);
  }
  const holder = new Mesh(new CylinderGeometry(0.06, 0.08, 0.03, 16), m.brass);
  holder.position.set(-0.3, 0.82, -0.15);
  g.add(holder);
  const stub = new Mesh(new CylinderGeometry(0.025, 0.028, 0.07, 10), m.wax);
  stub.position.set(-0.3, 0.87, -0.15);
  g.add(stub);
  const cup = new Mesh(new CylinderGeometry(0.035, 0.03, 0.1, 12, 1, true), m.glass);
  cup.rotation.z = Math.PI / 2;
  cup.position.set(0.35, 0.84, -0.35);
  g.add(cup);
  return g;
}

/** A portrait in a tarnished gilt frame. `kind` picks the sitter. */
export function portrait(m: Mats, kind: number, w = 0.9, h = 1.2): Group {
  const g = new Group();
  const canvasMat = new MeshStandardMaterial({ map: portraitTexture(kind), roughness: 0.75 });
  const pic = new Mesh(new PlaneGeometry(w, h), canvasMat);
  pic.position.z = 0.02;
  g.add(pic);
  const t = 0.09;
  box(g, w + t * 2, t, 0.06, m.gilt, 0, h / 2 + t / 2, 0.02);
  box(g, w + t * 2, t, 0.06, m.gilt, 0, -h / 2 - t / 2, 0.02);
  box(g, t, h, 0.06, m.gilt, -w / 2 - t / 2, 0, 0.02);
  box(g, t, h, 0.06, m.gilt, w / 2 + t / 2, 0, 0.02);
  box(g, w + t * 2, h + t * 2, 0.02, m.darkWood, 0, 0, -0.01);
  return g;
}

/** A cobweb plane; it is drawn from one corner, so rotate it to fit a corner. */
export function cobweb(seed: number, size: number): Mesh {
  const m = new Mesh(
    new PlaneGeometry(size, size),
    new MeshStandardMaterial({ map: cobwebTexture(seed), transparent: true, depthWrite: false, side: DoubleSide, roughness: 1 }),
  );
  m.geometry.translate(size / 2, -size / 2, 0);
  return m;
}

export interface Chandelier {
  group: Group;
  /** `load` 0..1: a pontianak's weight on it (v32), it swings harder. */
  update(time: number, calm: boolean, load?: number): void;
}

/**
 * The old chandelier: an iron and brass frame on a chain, two tiers of curved arms with candle cups,
 * most candles burnt down or gone, crystal drops (some missing), two broken arms and cobwebs.
 * It hangs still, and now and then it turns and sways a little with no wind.
 */
export function chandelier(m: Mats, ceilingY: number, hangY: number): Chandelier {
  const r = createRng(5150);
  const group = new Group();
  const body = new Group();
  // Chain: alternating links.
  const links = Math.floor((ceilingY - hangY) / 0.08);
  for (let i = 0; i < links; i++) {
    const link = new Mesh(new TorusGeometry(0.03, 0.008, 6, 12), m.iron);
    link.position.y = ceilingY - hangY - i * 0.08 - 0.04;
    link.rotation.y = i % 2 ? Math.PI / 2 : 0;
    group.add(link);
  }
  const rose = new Mesh(new CylinderGeometry(0.22, 0.28, 0.08, 24), m.iron);
  rose.position.y = ceilingY - hangY - 0.04;
  group.add(rose);
  // Stem: a lathe-like stack.
  const stem: Array<[number, number, number]> = [[0.05, 0.05, 0.4], [0.12, 0.06, 0.12], [0.2, 0.12, 0.1], [0.08, 0.2, 0.06], [0.06, 0.06, 0.35], [0.16, 0.06, 0.1], [0.04, 0.16, 0.12]];
  let y = 0;
  for (const [rt, rb, h] of stem) {
    const s = new Mesh(new CylinderGeometry(rt, rb, h, 16), m.brass);
    s.position.y = y - h / 2;
    body.add(s);
    y -= h;
  }
  const finial = new Mesh(new OctahedronGeometry(0.06), m.brass);
  finial.position.y = y - 0.04;
  body.add(finial);
  const tiers = [
    { y: -0.62, radius: 0.72, arms: 8 },
    { y: -0.2, radius: 0.42, arms: 6 },
  ];
  const broken = new Set([2, 5]); // two arms of the lower tier are broken
  tiers.forEach((tier, ti) => {
    const ring = new Mesh(new TorusGeometry(tier.radius * 0.55, 0.012, 8, 48), m.iron);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = tier.y - 0.05;
    body.add(ring);
    for (let i = 0; i < tier.arms; i++) {
      const a = (i / tier.arms) * Math.PI * 2 + ti * 0.3;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const isBroken = ti === 0 && broken.has(i);
      const reach = isBroken ? 0.45 : 1;
      const pts = [
        new Vector3(ca * 0.05, tier.y, sa * 0.05),
        new Vector3(ca * tier.radius * 0.45 * reach, tier.y - 0.12, sa * tier.radius * 0.45 * reach),
        new Vector3(ca * tier.radius * 0.85 * reach, tier.y - 0.02, sa * tier.radius * 0.85 * reach),
        new Vector3(ca * tier.radius * reach, tier.y + 0.1, sa * tier.radius * reach),
      ];
      if (isBroken && i === 5) {
        // This arm is bent down, hanging.
        pts[2] = new Vector3(ca * tier.radius * 0.5, tier.y - 0.3, sa * tier.radius * 0.5);
        pts[3] = new Vector3(ca * tier.radius * 0.52, tier.y - 0.5, sa * tier.radius * 0.52);
      }
      const arm = new Mesh(new TubeGeometry(new CatmullRomCurve3(pts), 16, 0.012, 6), m.brass);
      body.add(arm);
      if (isBroken) continue;
      const tip = pts[3] as Vector3;
      const cupMesh = new Mesh(new CylinderGeometry(0.045, 0.025, 0.05, 12), m.brass);
      cupMesh.position.copy(tip).setY(tip.y + 0.025);
      body.add(cupMesh);
      const drip = new Mesh(new CylinderGeometry(0.05, 0.05, 0.008, 12), m.wax);
      drip.position.copy(tip).setY(tip.y + 0.05);
      body.add(drip);
      const left = r.next();
      if (left > 0.3) {
        const h = 0.03 + left * 0.12;
        const candle = new Mesh(new CylinderGeometry(0.018, 0.02, h, 10), m.wax);
        candle.position.copy(tip).setY(tip.y + 0.05 + h / 2);
        candle.rotation.z = (r.next() - 0.5) * 0.3;
        body.add(candle);
      }
    }
  });
  // Crystal drops hang from the lower ring; some are missing.
  const crystal = new OctahedronGeometry(0.035);
  crystal.scale(0.6, 1.6, 0.6);
  for (let i = 0; i < 28; i++) {
    if (r.next() < 0.3) continue;
    const a = (i / 28) * Math.PI * 2;
    const rr = 0.72 * 0.55;
    const len = 0.06 + r.next() * 0.12;
    const top = new Vector3(Math.cos(a) * rr, -0.67, Math.sin(a) * rr);
    const end = top.clone().setY(top.y - len);
    rod(body, top, end, 0.002, m.iron, 3);
    const c = new Mesh(crystal, m.glass);
    c.position.copy(end).setY(end.y - 0.05);
    body.add(c);
  }
  // Cobwebs between the arms and down from the bottom.
  for (let i = 0; i < 4; i++) {
    const web = cobweb(i + 20, 0.5 + r.next() * 0.3);
    const a = (i / 4) * Math.PI * 2 + 0.4;
    web.position.set(Math.cos(a) * 0.1, -0.15, Math.sin(a) * 0.1);
    web.rotation.y = -a;
    web.rotation.z = -0.4;
    body.add(web);
  }
  group.add(body);
  // It swings from the ceiling rose, so the pivot is at the top of the chain.
  const pivot = new Group();
  pivot.position.y = ceilingY;
  group.position.y = hangY - ceilingY;
  pivot.add(group);
  return {
    group: pivot,
    update(time, calm, load = 0) {
      if (calm) {
        // Reduced motion: no swing, only a slight lean under her weight.
        pivot.rotation.set(0, 0, 0.02 * load);
        return;
      }
      // v29: it swings from the start, as if a draught blows through the hall, with slow gusts;
      // every 17 s a stronger push, as if something brushed it.
      const k = (time % 17) / 17;
      const push = k > 0.78 ? Math.sin(((k - 0.78) / 0.22) * Math.PI) : 0;
      const gust = 0.7 + 0.3 * Math.sin(time * 0.23) * Math.sin(time * 0.11 + 2);
      // v32: her weight makes it swing slower and further, with a lean to one side.
      const heavy = 1 + 1.8 * load;
      pivot.rotation.z = Math.sin(time * (0.9 - 0.25 * load)) * (0.045 * gust + 0.03 * push) * heavy + 0.03 * load;
      pivot.rotation.x = Math.sin(time * (0.75 - 0.2 * load) + 1) * (0.028 * gust + 0.02 * push) * heavy;
      body.rotation.y = Math.sin(time * 0.2) * 0.08 + push * 0.12;
    },
  };
}
