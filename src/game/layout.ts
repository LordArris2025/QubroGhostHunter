import { canPass, DOORS, ROOM_IDS, type ItemId, type RoomId } from './manor';

/** Pure floor plan and walking rules. Units are metres. x is east, z is south, y is up. */

export interface Rect {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface Point {
  x: number;
  z: number;
}

export const ROOM_RECTS: Readonly<Record<RoomId, Rect>> = {
  foyer: { minX: -4, maxX: 4, minZ: -4, maxZ: 4 },
  library: { minX: -12, maxX: -4, minZ: -4, maxZ: 4 },
  bathroom: { minX: -12, maxX: -4, minZ: -12, maxZ: -4 },
  kitchen: { minX: 4, maxX: 12, minZ: -4, maxZ: 4 },
  cellar: { minX: 4, maxX: 12, minZ: -12, maxZ: -4 },
  ballroom: { minX: -6, maxX: 6, minZ: 4, maxZ: 14 },
  attic: { minX: -4, maxX: 4, minZ: 14, maxZ: 22 },
};

export const DOOR_WIDTH = 1.4;
export const PLAYER_RADIUS = 0.3;
/** Largest distance moved in one collision step. Keeps fast frames from tunnelling through walls. */
const MAX_STEP = PLAYER_RADIUS / 2;

export interface Doorway {
  readonly a: RoomId;
  readonly b: RoomId;
  /** Centre of the opening. */
  readonly x: number;
  readonly z: number;
  /** 'vertical' = the wall runs along z at a fixed x. 'horizontal' = it runs along x at a fixed z. */
  readonly orientation: 'vertical' | 'horizontal';
  readonly width: number;
}

/** One opening per entry of DOORS in manor.ts. A test keeps the two lists in step. */
export const DOORWAYS: readonly Doorway[] = [
  { a: 'foyer', b: 'library', x: -4, z: 0, orientation: 'vertical', width: DOOR_WIDTH },
  { a: 'foyer', b: 'kitchen', x: 4, z: 0, orientation: 'vertical', width: DOOR_WIDTH },
  { a: 'foyer', b: 'ballroom', x: 0, z: 4, orientation: 'horizontal', width: DOOR_WIDTH },
  { a: 'library', b: 'bathroom', x: -8, z: -4, orientation: 'horizontal', width: DOOR_WIDTH },
  { a: 'kitchen', b: 'cellar', x: 8, z: -4, orientation: 'horizontal', width: DOOR_WIDTH },
  { a: 'ballroom', b: 'attic', x: 0, z: 14, orientation: 'horizontal', width: DOOR_WIDTH },
];

export const START_POSITION: Point = { x: 0, z: 0 };

/** The room that contains the point. The min edge belongs to the room, the max edge does not. */
export function roomAt(x: number, z: number): RoomId | null {
  for (const id of ROOM_IDS) {
    const r = ROOM_RECTS[id];
    if (x >= r.minX && x < r.maxX && z >= r.minZ && z < r.maxZ) return id;
  }
  return null;
}

/** Doorways a player holding `held` can walk through. Locked ones without their key are walls. */
export function openDoorways(held: readonly ItemId[]): Doorway[] {
  return DOORWAYS.filter((d) => canPass(d.a, d.b, held));
}

function inDoorway(p: Point, d: Doorway, r: number): boolean {
  const half = d.width / 2 - r;
  if (d.orientation === 'vertical') {
    return Math.abs(p.x - d.x) <= r && Math.abs(p.z - d.z) <= half;
  }
  return Math.abs(p.z - d.z) <= r && Math.abs(p.x - d.x) <= half;
}

/**
 * True if a player of radius `r` can stand at `p`: inside a room, away from its walls,
 * or inside an open doorway. The doorway region joins the two rooms' wall margins.
 */
export function isWalkable(p: Point, open: readonly Doorway[], r: number = PLAYER_RADIUS): boolean {
  for (const id of ROOM_IDS) {
    const b = ROOM_RECTS[id];
    if (p.x >= b.minX + r && p.x <= b.maxX - r && p.z >= b.minZ + r && p.z <= b.maxZ - r) {
      return true;
    }
  }
  return open.some((d) => inDoorway(p, d, r));
}

/**
 * Moves from `from` towards `to`, sliding along walls. Returns the reached point.
 * Moves in small steps so a long frame cannot jump through a wall.
 */
export function resolveMovement(
  from: Point,
  to: Point,
  open: readonly Doorway[],
  r: number = PLAYER_RADIUS,
): Point {
  if (![from.x, from.z, to.x, to.z].every(Number.isFinite)) return { ...from };
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / MAX_STEP));
  const sx = dx / steps;
  const sz = dz / steps;
  let p: Point = { ...from };
  for (let i = 0; i < steps; i++) {
    const full = { x: p.x + sx, z: p.z + sz };
    if (isWalkable(full, open, r)) {
      p = full;
      continue;
    }
    const alongX = { x: p.x + sx, z: p.z };
    const alongZ = { x: p.x, z: p.z + sz };
    if (isWalkable(alongX, open, r)) p = alongX;
    else if (isWalkable(alongZ, open, r)) p = alongZ;
  }
  return p;
}

/** Number of doors in manor.ts, for tests that keep the layout and the graph in step. */
export const DOOR_COUNT = DOORS.length;
