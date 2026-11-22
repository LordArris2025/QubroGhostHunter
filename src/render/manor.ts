import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  TorusGeometry,
  type Texture,
} from 'three';
import { createRng, type Rng } from '../game/rng';
import {
  DOORWAYS,
  DOOR_WIDTH,
  ROOM_RECTS,
  type Doorway,
  type Rect,
} from '../game/layout';
import { canPass, ROOM_IDS, type ItemId, type RoomId } from '../game/manor';

/**
 * The manor as Three.js meshes, built from the pure floor plan in src/game/layout.ts.
 * Everything is procedural: no downloaded models or textures. Lighting is added in tasks 5 and 6,
 * so the surfaces are made dark, damp and uneven and are meant to be found by a small light.
 */

const WALL_T = 0.1; // wall thickness, drawn inside each room
const DOOR_H = 2.1;
const TILE = 2; // metres covered by one texture tile

type Side = 'north' | 'south' | 'west' | 'east';
const SIDES: readonly Side[] = ['north', 'south', 'west', 'east'];

interface SideInfo {
  axis: 'x' | 'z';
  fixed: number;
  from: number;
  to: number;
  /** Direction pointing into the room. */
  nx: number;
  nz: number;
  /** Rotation that turns a +z facing plane to face into the room. */
  rotY: number;
}

interface RoomStyle {
  height: number;
  wall: 'paper' | 'stone';
  floor: 'planks' | 'checker' | 'flagstone';
  wallColor: number;
  floorColor: number;
  windowY: number;
  windowH: number;
}

/** Each room has its own height and surfaces, so it feels different even in the dark. */
const STYLE: Readonly<Record<RoomId, RoomStyle>> = {
  foyer: { height: 4.6, wall: 'paper', floor: 'checker', wallColor: 0x8a7260, floorColor: 0x8a8680, windowY: 2.4, windowH: 2.0 },
  library: { height: 3.2, wall: 'paper', floor: 'planks', wallColor: 0x5c4c6c, floorColor: 0x6a4e36, windowY: 1.8, windowH: 1.4 },
  bathroom: { height: 2.6, wall: 'paper', floor: 'planks', wallColor: 0x486060, floorColor: 0x5a4230, windowY: 1.6, windowH: 1.2 },
  kitchen: { height: 2.8, wall: 'stone', floor: 'flagstone', wallColor: 0x6c7868, floorColor: 0x7a766e, windowY: 1.7, windowH: 1.2 },
  ballroom: { height: 6.2, wall: 'paper', floor: 'checker', wallColor: 0x7c5658, floorColor: 0x9a968e, windowY: 3.0, windowH: 2.8 },
  cellar: { height: 2.3, wall: 'stone', floor: 'flagstone', wallColor: 0x504c46, floorColor: 0x5e5a52, windowY: 1.6, windowH: 0.7 },
  attic: { height: 2.4, wall: 'paper', floor: 'planks', wallColor: 0x706a58, floorColor: 0x58483a, windowY: 1.6, windowH: 0.9 },
};

// ---------- procedural textures (grey patterns, tinted by the material colour) ----------

type Draw = (ctx: CanvasRenderingContext2D, s: number, r: Rng) => void;

function makeTexture(size: number, seed: number, draw: Draw): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is not available');
  draw(ctx, size, createRng(seed));
  const t = new CanvasTexture(canvas);
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function stains(ctx: CanvasRenderingContext2D, s: number, r: Rng, count: number, strength: number): void {
  for (let i = 0; i < count; i++) {
    const x = r.next() * s;
    const y = r.next() * s;
    const rad = 16 + r.next() * 60;
    // Draw the stain again shifted by one tile each way, so it wraps round the edges.
    // Without this, the texture has a visible seam where one tile meets the next.
    for (const dx of [-s, 0, s]) {
      for (const dy of [-s, 0, s]) {
        const cx = x + dx;
        const cy = y + dy;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, `rgba(0,0,0,${strength})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
    }
  }
}

const drawPaper: Draw = (ctx, s, r) => {
  ctx.fillStyle = '#a3a3a3';
  ctx.fillRect(0, 0, s, s);
  for (let x = 0; x < s; x += 32) {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(x, 0, 14, s);
    for (let y = 8; y < s; y += 32) {
      ctx.fillStyle = 'rgba(0,0,0,0.10)';
      ctx.beginPath();
      ctx.arc(x + 23, y + 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  stains(ctx, s, r, 16, 0.42);
  // water drips running down from the top
  for (let i = 0; i < 12; i++) {
    const x = r.next() * s;
    const len = 40 + r.next() * (s - 40);
    ctx.fillStyle = `rgba(0,0,0,${0.1 + r.next() * 0.18})`;
    ctx.fillRect(x, 0, 1 + r.next() * 3, len);
  }
};

const drawStone: Draw = (ctx, s, r) => {
  ctx.fillStyle = '#7a7a7a';
  ctx.fillRect(0, 0, s, s);
  for (let y = 0, row = 0; y < s; y += 32, row++) {
    for (let x = (row % 2) * 32 - 32; x < s; x += 64) {
      const v = 90 + Math.floor(r.next() * 60);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x + 1, y + 1, 62, 30);
      ctx.strokeStyle = 'rgba(0,0,0,0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 64, 32);
    }
  }
  stains(ctx, s, r, 20, 0.5);
};

const drawPlanks: Draw = (ctx, s, r) => {
  for (let x = 0; x < s; x += 32) {
    const v = 80 + Math.floor(r.next() * 70);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 32, s);
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(x, 0, 2, s);
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(x + 4 + r.next() * 22, r.next() * s, 1, 20 + r.next() * 60);
    }
    // a seam across some planks
    if (r.next() < 0.5) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(x, r.next() * s, 32, 2);
    }
  }
  stains(ctx, s, r, 10, 0.5);
};

const drawChecker: Draw = (ctx, s, r) => {
  const n = 64;
  for (let y = 0; y < s; y += n) {
    for (let x = 0; x < s; x += n) {
      const dark = ((x + y) / n) % 2 === 0;
      const v = dark ? 40 + Math.floor(r.next() * 14) : 130 + Math.floor(r.next() * 20);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, n, n);
    }
  }
  // cracks
  ctx.strokeStyle = 'rgba(0,0,0,0.7)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) {
    let x = r.next() * s;
    let y = r.next() * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 6; k++) {
      x += (r.next() - 0.5) * 40;
      y += (r.next() - 0.3) * 40;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  stains(ctx, s, r, 12, 0.45);
};

const drawFlagstone: Draw = (ctx, s, r) => {
  ctx.fillStyle = '#555';
  ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 64) {
    for (let x = 0; x < s; x += 64) {
      const v = 70 + Math.floor(r.next() * 60);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x + 2, y + 2, 60, 60);
    }
  }
  stains(ctx, s, r, 18, 0.55);
};

const drawBooks: Draw = (ctx, s, r) => {
  ctx.fillStyle = '#0c0a09';
  ctx.fillRect(0, 0, s, s);
  const palette = ['#3a1512', '#27302a', '#2c2418', '#1d2433', '#40342a', '#2a1a22', '#4a4338'];
  const rowH = s / 4;
  for (let row = 0; row < 4; row++) {
    let x = 4;
    while (x < s - 10) {
      const w = 6 + r.next() * 10;
      const h = rowH * (0.62 + r.next() * 0.3);
      ctx.fillStyle = palette[Math.floor(r.next() * palette.length)] ?? '#222';
      ctx.fillRect(x, (row + 1) * rowH - 4 - h, w, h);
      x += w + 1;
      if (r.next() < 0.06) x += 14; // a gap where a book is missing
    }
    ctx.fillStyle = '#050403';
    ctx.fillRect(0, (row + 1) * rowH - 4, s, 4);
  }
};

const drawPortrait: Draw = (ctx, s, r) => {
  const bg = ctx.createLinearGradient(0, 0, 0, s);
  bg.addColorStop(0, '#1b130c');
  bg.addColorStop(1, '#070504');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);
  // shoulders and a pale, blank face: there is nothing there to look back at you
  ctx.fillStyle = '#050505';
  ctx.beginPath();
  ctx.ellipse(s / 2, s * 0.98, s * 0.38, s * 0.34, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = 'rgba(150,146,134,0.55)';
  ctx.beginPath();
  ctx.ellipse(s / 2, s * 0.42, s * 0.14, s * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    let x = r.next() * s;
    let y = r.next() * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += (r.next() - 0.5) * 30;
      y += (r.next() - 0.5) * 30;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  stains(ctx, s, r, 6, 0.6);
};

const drawDoor: Draw = (ctx, s, r) => {
  for (let x = 0; x < s; x += 32) {
    const v = 70 + Math.floor(r.next() * 40);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 32, s);
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(x, 0, 2, s);
  }
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, s * 0.18, s, 10);
  ctx.fillRect(0, s * 0.74, s, 10);
  stains(ctx, s, r, 8, 0.5);
};

// ---------- geometry helpers ----------

/** Makes box texture coordinates follow real size, so stripes and planks keep one scale everywhere. */
function boxUV(geo: BoxGeometry, w: number, h: number, d: number): void {
  const uv = geo.getAttribute('uv');
  const dims: ReadonlyArray<readonly [number, number]> = [
    [d, h], [d, h], [w, d], [w, d], [w, h], [w, h],
  ];
  for (let f = 0; f < 6; f++) {
    const [du, dv] = dims[f] as readonly [number, number];
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, (uv.getX(i) * du) / TILE, (uv.getY(i) * dv) / TILE);
    }
  }
  uv.needsUpdate = true;
}

function planeUV(geo: PlaneGeometry, w: number, h: number): void {
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (uv.getX(i) * w) / TILE, (uv.getY(i) * h) / TILE);
  }
  uv.needsUpdate = true;
}

function sideInfo(r: Rect, side: Side): SideInfo {
  switch (side) {
    case 'north':
      return { axis: 'x', fixed: r.minZ, from: r.minX, to: r.maxX, nx: 0, nz: 1, rotY: 0 };
    case 'south':
      return { axis: 'x', fixed: r.maxZ, from: r.minX, to: r.maxX, nx: 0, nz: -1, rotY: Math.PI };
    case 'west':
      return { axis: 'z', fixed: r.minX, from: r.minZ, to: r.maxZ, nx: 1, nz: 0, rotY: Math.PI / 2 };
    case 'east':
      return { axis: 'z', fixed: r.maxX, from: r.minZ, to: r.maxZ, nx: -1, nz: 0, rotY: -Math.PI / 2 };
  }
}

/** Doorways on this wall of this room, as positions along the wall. */
function gapsOn(room: RoomId, info: SideInfo): number[] {
  const out: number[] = [];
  for (const d of DOORWAYS) {
    if (d.a !== room && d.b !== room) continue;
    if (info.axis === 'x' && d.orientation === 'horizontal' && d.z === info.fixed) out.push(d.x);
    if (info.axis === 'z' && d.orientation === 'vertical' && d.x === info.fixed) out.push(d.z);
  }
  return out.sort((a, b) => a - b);
}

/** True if no other room touches this wall, so it is an outside wall. */
function isExterior(room: RoomId, info: SideInfo): boolean {
  for (const id of ROOM_IDS) {
    if (id === room) continue;
    const o = ROOM_RECTS[id];
    if (info.axis === 'x') {
      const touches = o.minZ === info.fixed || o.maxZ === info.fixed;
      const overlap = Math.min(o.maxX, info.to) - Math.max(o.minX, info.from);
      if (touches && overlap > 0) return false;
    } else {
      const touches = o.minX === info.fixed || o.maxX === info.fixed;
      const overlap = Math.min(o.maxZ, info.to) - Math.max(o.minZ, info.from);
      if (touches && overlap > 0) return false;
    }
  }
  return true;
}

/** A spot on the inner face of a wall: position along the wall, where it points, and its rotation. */
function wallPoint(info: SideInfo, along: number, y: number, depth: number) {
  const inner = WALL_T + depth;
  const x = info.axis === 'x' ? along : info.fixed + info.nx * inner;
  const z = info.axis === 'x' ? info.fixed + info.nz * inner : along;
  return { x, y, z, rotY: info.rotY };
}

/** Candidate spots along a wall that are clear of doorways and corners. */
function freeSpots(info: SideInfo, gaps: number[], clearance: number, count: number, r: Rng): number[] {
  const spots: number[] = [];
  const length = info.to - info.from;
  const slots = Math.max(1, Math.floor(length / (clearance * 2)));
  for (let i = 0; i < slots; i++) {
    const c = info.from + ((i + 0.5) * length) / slots + (r.next() - 0.5) * 0.4;
    const nearDoor = gaps.some((g) => Math.abs(g - c) < DOOR_WIDTH / 2 + clearance);
    const nearCorner = c - info.from < clearance + 0.3 || info.to - c < clearance + 0.3;
    if (!nearDoor && !nearCorner) spots.push(c);
  }
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(r.next() * (i + 1));
    [spots[i], spots[j]] = [spots[j] as number, spots[i] as number];
  }
  return spots.slice(0, count);
}

// ---------- the manor ----------

export interface ManorView {
  readonly group: Group;
  /** Hides the doors the player can open with the items held. Locked doors stay shut. */
  setHeldItems(held: readonly ItemId[]): void;
}

export function createManor(): ManorView {
  const group = new Group();
  group.name = 'manor';
  const rng = createRng(1313);

  const paper = makeTexture(256, 11, drawPaper);
  const stone = makeTexture(256, 12, drawStone);
  const planks = makeTexture(256, 13, drawPlanks);
  const checker = makeTexture(256, 14, drawChecker);
  const flag = makeTexture(256, 15, drawFlagstone);
  const books = makeTexture(256, 16, drawBooks);
  const portrait = makeTexture(256, 17, drawPortrait);
  const doorTex = makeTexture(256, 18, drawDoor);
  const wallTex: Record<RoomStyle['wall'], Texture> = { paper, stone };
  const floorTex: Record<RoomStyle['floor'], Texture> = { planks, checker, flagstone: flag };

  const darkWood = new MeshStandardMaterial({ color: 0x241a12, roughness: 0.85 });
  const frameMat = new MeshStandardMaterial({ color: 0x3a2a14, roughness: 0.6, metalness: 0.35 });
  const metal = new MeshStandardMaterial({ color: 0x1c1812, roughness: 0.55, metalness: 0.6 });
  const glassMat = new MeshBasicMaterial({ color: 0x14233c }); // faint moonlight, the only cool light
  const portraitMat = new MeshStandardMaterial({ map: portrait, roughness: 0.9 });
  const booksMat = new MeshStandardMaterial({ map: books, roughness: 1 });

  const add = (mesh: Mesh, x: number, y: number, z: number, rotY = 0): Mesh => {
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    group.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, mat: MeshStandardMaterial, uv = true): Mesh => {
    const geo = new BoxGeometry(w, h, d);
    if (uv) boxUV(geo, w, h, d);
    return new Mesh(geo, mat);
  };

  for (const room of ROOM_IDS) {
    const rect = ROOM_RECTS[room];
    const style = STYLE[room];
    const w = rect.maxX - rect.minX;
    const d = rect.maxZ - rect.minZ;
    const cx = (rect.minX + rect.maxX) / 2;
    const cz = (rect.minZ + rect.maxZ) / 2;
    const H = style.height;

    const wallMat = new MeshStandardMaterial({ map: wallTex[style.wall], color: style.wallColor, roughness: 0.95 });
    const floorMat = new MeshStandardMaterial({ map: floorTex[style.floor], color: style.floorColor, roughness: 0.8 });
    const ceilMat = new MeshStandardMaterial({ map: paper, color: 0x2e2824, roughness: 1 });

    // floor and ceiling
    const floorGeo = new PlaneGeometry(w, d);
    planeUV(floorGeo, w, d);
    const floor = add(new Mesh(floorGeo, floorMat), cx, 0, cz);
    floor.rotation.x = -Math.PI / 2;
    const ceilGeo = new PlaneGeometry(w, d);
    planeUV(ceilGeo, w, d);
    const ceil = add(new Mesh(ceilGeo, ceilMat), cx, H, cz);
    ceil.rotation.x = Math.PI / 2;

    // walls, with openings where the doorways are
    for (const side of SIDES) {
      const info = sideInfo(rect, side);
      const gaps = gapsOn(room, info);
      const place = (a: number, b: number, y0: number, y1: number): void => {
        if (b - a < 0.01 || y1 - y0 < 0.01) return;
        const len = b - a;
        const h = y1 - y0;
        const mid = (a + b) / 2;
        const alongX = info.axis === 'x';
        const m = box(alongX ? len : WALL_T, h, alongX ? WALL_T : len, wallMat);
        add(
          m,
          alongX ? mid : info.fixed + info.nx * (WALL_T / 2),
          y0 + h / 2,
          alongX ? info.fixed + info.nz * (WALL_T / 2) : mid,
        );
      };
      let pos = info.from;
      for (const g of gaps) {
        const gs = g - DOOR_WIDTH / 2;
        const ge = g + DOOR_WIDTH / 2;
        place(pos, gs, 0, H);
        place(gs, ge, DOOR_H, H); // the wall above the door
        pos = ge;
      }
      place(pos, info.to, 0, H);

      // windows on outside walls: the only cool light in the house
      if (isExterior(room, info) && info.to - info.from >= 4) {
        const n = Math.floor((info.to - info.from) / 4);
        for (let i = 0; i < n; i++) {
          const c = info.from + ((i + 0.5) * (info.to - info.from)) / n;
          const wh = style.windowH;
          const ww = 1.0;
          const p = wallPoint(info, c, style.windowY, 0.012);
          add(new Mesh(new PlaneGeometry(ww + 0.2, wh + 0.2), darkWood), p.x, p.y, p.z, p.rotY);
          const g = wallPoint(info, c, style.windowY, 0.02);
          add(new Mesh(new PlaneGeometry(ww, wh), glassMat), g.x, g.y, g.z, g.rotY);
          const bar = wallPoint(info, c, style.windowY, 0.03);
          add(new Mesh(new PlaneGeometry(0.05, wh), darkWood), bar.x, bar.y, bar.z, bar.rotY);
          add(new Mesh(new PlaneGeometry(ww, 0.05), darkWood), bar.x, bar.y, bar.z, bar.rotY);
        }
      }
    }

    // ---- furnishing, so that every room has its own character ----
    const sideList = SIDES.map((s) => ({ s, info: sideInfo(rect, s) })).map((o) => ({
      ...o,
      gaps: gapsOn(room, o.info),
      outside: isExterior(room, o.info),
    }));

    // faceless portraits on inside walls
    const portraitCount: Record<RoomId, number> = {
      foyer: 3, library: 2, bathroom: 2, kitchen: 0, ballroom: 4, cellar: 0, attic: 1,
    };
    let toHang = portraitCount[room];
    for (const o of sideList) {
      if (toHang <= 0) break;
      if (o.outside && o.info.to - o.info.from >= 4) continue; // leave windows alone
      for (const c of freeSpots(o.info, o.gaps, 1.0, 1, rng)) {
        if (toHang <= 0) break;
        const pw = room === 'foyer' || room === 'ballroom' ? 1.1 : 0.8;
        const ph = pw * 1.35;
        const y = Math.min(style.height - ph / 2 - 0.5, 1.9);
        const tilt = (rng.next() - 0.5) * 0.12; // never quite straight
        const f = wallPoint(o.info, c, y, 0.03);
        const frame = add(new Mesh(new BoxGeometry(pw + 0.16, ph + 0.16, 0.06), frameMat), f.x, f.y, f.z, f.rotY);
        frame.rotation.z = tilt;
        const cv = wallPoint(o.info, c, y, 0.065);
        const canvas = add(new Mesh(new PlaneGeometry(pw, ph), portraitMat), cv.x, cv.y, cv.z, cv.rotY);
        canvas.rotation.z = tilt;
        toHang--;
      }
    }

    // bookshelves (library, bathroom): shallow, so they sit inside the player's wall margin
    if (room === 'library' || room === 'bathroom') {
      let shelves = room === 'library' ? 4 : 2;
      for (const o of sideList) {
        if (shelves <= 0) break;
        if (o.outside) continue;
        for (const c of freeSpots(o.info, o.gaps, 1.3, 2, rng)) {
          if (shelves <= 0) break;
          const sh = Math.min(style.height - 0.3, 2.5);
          const p = wallPoint(o.info, c, sh / 2, 0.14);
          const body = box(2.0, sh, 0.28, darkWood, false);
          add(body, p.x, p.y, p.z, p.rotY);
          const fp = wallPoint(o.info, c, sh / 2, 0.285);
          add(new Mesh(new PlaneGeometry(1.9, sh - 0.1), booksMat), fp.x, fp.y, fp.z, fp.rotY);
          shelves--;
        }
      }
    }

    // kitchen counters and cellar racks: low, wall-hugging boxes
    if (room === 'kitchen' || room === 'cellar') {
      let units = room === 'kitchen' ? 3 : 4;
      for (const o of sideList) {
        if (units <= 0) break;
        if (o.outside && room === 'kitchen') continue;
        for (const c of freeSpots(o.info, o.gaps, 1.4, 2, rng)) {
          if (units <= 0) break;
          const rack = room === 'cellar';
          const hh = rack ? 1.9 : 0.9;
          const p = wallPoint(o.info, c, hh / 2, 0.14);
          add(box(2.4, hh, 0.28, darkWood), p.x, p.y, p.z, p.rotY);
          units--;
        }
      }
    }

    // ballroom pilasters
    if (room === 'ballroom') {
      for (const o of sideList) {
        if (o.outside && o.info.to - o.info.from < 4) continue;
        const step = 3;
        for (let c = o.info.from + 1.5; c < o.info.to - 1; c += step) {
          if (o.gaps.some((g) => Math.abs(g - c) < DOOR_WIDTH / 2 + 0.7)) continue;
          const p = wallPoint(o.info, c, H / 2, 0.12);
          add(box(0.5, H, 0.24, wallMat), p.x, p.y, p.z, p.rotY);
        }
      }
    }

    // ceiling beams (cellar, attic, kitchen): low things to feel above you
    if (room === 'cellar' || room === 'attic' || room === 'kitchen') {
      const beams = Math.floor(d / 2.2);
      for (let i = 0; i < beams; i++) {
        const z = rect.minZ + ((i + 0.5) * d) / beams;
        add(box(w, 0.2, 0.22, darkWood), cx, H - 0.1, z);
      }
    }

    // chandeliers (foyer, ballroom): dark shapes hanging over your head
    if (room === 'foyer' || room === 'ballroom') {
      const hang = room === 'foyer' ? 1.0 : 1.6;
      const chand = new Group();
      const stem = new Mesh(new CylinderGeometry(0.03, 0.03, hang, 6), metal);
      stem.position.y = hang / 2;
      chand.add(stem);
      const ring = new Mesh(new TorusGeometry(0.6, 0.03, 6, 20), metal);
      ring.rotation.x = Math.PI / 2;
      chand.add(ring);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const candle = new Mesh(new CylinderGeometry(0.03, 0.03, 0.22, 6), darkWood);
        candle.position.set(Math.cos(a) * 0.6, 0.12, Math.sin(a) * 0.6);
        chand.add(candle);
      }
      chand.position.set(cx, H - hang, cz);
      if (room === 'ballroom') chand.rotation.z = 0.18; // it has slipped
      group.add(chand);
    }
  }

  // doors that are shut until the player holds the key
  const doors: Array<{ mesh: Mesh; doorway: Doorway }> = [];
  const doorMat = new MeshStandardMaterial({ map: doorTex, color: 0x4a3622, roughness: 0.85 });
  for (const dw of DOORWAYS) {
    if (!isLockedDoorway(dw)) continue;
    const vertical = dw.orientation === 'vertical';
    const slab = box(vertical ? 0.12 : DOOR_WIDTH, DOOR_H, vertical ? DOOR_WIDTH : 0.12, doorMat);
    add(slab, dw.x, DOOR_H / 2, dw.z);
    const handle = box(0.08, 0.08, 0.08, metal, false);
    handle.position.set(vertical ? 0.1 : 0.45, 1.0 - DOOR_H / 2, vertical ? 0.45 : 0.1);
    slab.add(handle);
    doors.push({ mesh: slab, doorway: dw });
  }

  return {
    group,
    setHeldItems(held) {
      for (const { mesh, doorway } of doors) {
        mesh.visible = !canPass(doorway.a, doorway.b, held);
      }
    },
  };
}

/** A doorway is a real door (and not just an opening) when manor.ts says it needs a key. */
function isLockedDoorway(dw: Doorway): boolean {
  return !canPass(dw.a, dw.b, []);
}
