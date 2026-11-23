/**
 * Phase 2 (v26): the hall of the manor (pure logic, no Three.js, no DOM, no audio).
 * The player comes in through the front door and explores a dark hall full of old, broken and
 * sheeted furniture, lit only by the flashlight. An old notebook on the round table warns of the
 * danger in this room. No ghost appears yet: the owner decides that later.
 *
 * Units are metres. The hall has its own coordinates: the front door is in the south wall at z = 0,
 * x runs from -HALL_HALF_WIDTH (west) to +HALL_HALF_WIDTH (east), the back wall with the staircase is
 * at z = HALL_BACK_Z (north). The renderer builds the room on the same numbers.
 */
import type { Point } from './outside';

export const HALL_HALF_WIDTH = 7;
export const HALL_BACK_Z = -14;
export const HALL_HEIGHT = 5.6;
/** Where the player stands after coming in, just inside the front door, facing north. */
export const HALL_START: Point = { x: 0, z: -1.2 };
export const HALL_RADIUS = 0.3;

/** A piece of furniture or the staircase: an axis-aligned box on the floor that cannot be walked through. */
export interface Obstacle {
  readonly id: string;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

/** The round table under the chandelier, where the notebook lies. */
export const TABLE: Point = { x: 0, z: -6.6 };
export const TABLE_RADIUS = 0.75;
/** The notebook on the table, on the side nearest the door. */
export const NOTEBOOK: Point = { x: 0.15, z: -6.15 };
/** How close the player must be to pick up and read the notebook. */
export const NOTEBOOK_REACH = 1.9;

export const OBSTACLES: readonly Obstacle[] = [
  { id: 'stairs', minX: -2.4, maxX: 2.4, minZ: -14, maxZ: -10.2 },
  { id: 'table', minX: TABLE.x - TABLE_RADIUS, maxX: TABLE.x + TABLE_RADIUS, minZ: TABLE.z - TABLE_RADIUS, maxZ: TABLE.z + TABLE_RADIUS },
  { id: 'sofa', minX: -6.2, maxX: -5.2, minZ: -7.6, maxZ: -5.0 },
  { id: 'armchair', minX: -4.4, maxX: -3.4, minZ: -4.4, maxZ: -3.4 },
  { id: 'piano', minX: 3.7, maxX: 6.5, minZ: -13.2, maxZ: -11.0 },
  { id: 'cabinet', minX: 5.8, maxX: 7, minZ: -8.6, maxZ: -6.6 },
  { id: 'clock', minX: -7, maxX: -6.4, minZ: -10.2, maxZ: -9.4 },
  { id: 'mirror', minX: -7, maxX: -6.2, minZ: -12.6, maxZ: -11.4 },
  { id: 'chair', minX: 2.6, maxX: 3.4, minZ: -4.4, maxZ: -3.6 },
  { id: 'desk', minX: 5.6, maxX: 7, minZ: -4.4, maxZ: -2.6 },
];

function inside(o: Obstacle, x: number, z: number, r: number): boolean {
  return x > o.minX - r && x < o.maxX + r && z > o.minZ - r && z < o.maxZ + r;
}

/** True if a player of radius `r` can stand at (x, z): inside the walls and clear of all furniture. */
export function isWalkableHall(x: number, z: number, r: number = HALL_RADIUS): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  if (Math.abs(x) > HALL_HALF_WIDTH - r) return false;
  if (z > -r || z < HALL_BACK_Z + r) return false;
  return !OBSTACLES.some((o) => inside(o, x, z, r));
}

const MAX_STEP = HALL_RADIUS / 2;

/** Moves from `from` towards `to` in small steps, sliding along walls and furniture. */
export function resolveHall(from: Point, to: Point): Point {
  if (![from.x, from.z, to.x, to.z].every(Number.isFinite)) return { ...from };
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / MAX_STEP));
  const sx = dx / steps;
  const sz = dz / steps;
  let p: Point = { ...from };
  for (let i = 0; i < steps; i++) {
    const full = { x: p.x + sx, z: p.z + sz };
    if (isWalkableHall(full.x, full.z)) p = full;
    else if (isWalkableHall(p.x + sx, p.z)) p = { x: p.x + sx, z: p.z };
    else if (isWalkableHall(p.x, p.z + sz)) p = { x: p.x, z: p.z + sz };
  }
  return p;
}

export interface HallState {
  /** Seconds spent in the hall (game time). */
  readonly time: number;
  /** True once the notebook has been read. */
  readonly notebookRead: boolean;
}

export function createHall(): HallState {
  return { time: 0, notebookRead: false };
}

export function stepHall(state: HallState, dt: number): HallState {
  if (!Number.isFinite(dt) || dt <= 0) return state;
  return { ...state, time: state.time + dt };
}

/** True if the player is close enough to the notebook to read it. */
export function canReadNotebook(p: Point): boolean {
  return Math.hypot(p.x - NOTEBOOK.x, p.z - NOTEBOOK.z) <= NOTEBOOK_REACH;
}

/** Reads the notebook (E, or a click with the ray on it). Refused from too far away. */
export function readNotebook(state: HallState, p: Point): HallState {
  if (!canReadNotebook(p)) return state;
  return state.notebookRead ? state : { ...state, notebookRead: true };
}

/**
 * The tracker in the hall: no ghost is here yet, so the signal stays low, with a faint, slow swell
 * that is a little stronger near the dark staircase. It never reaches the level of a real ghost.
 */
export function hallSignal(state: HallState, p: Point): number {
  const swell = 0.5 + 0.5 * Math.sin(state.time * 0.35);
  const stairs = Math.max(0, 1 - Math.hypot(p.x, p.z - HALL_BACK_Z) / 9);
  return Math.min(0.3, 0.05 + 0.06 * swell + 0.12 * stairs);
}

/** The old notebook's text (English, owner's story: it warns of the danger in this room). */
export const NOTEBOOK_TEXT = {
  title: 'An old notebook',
  text:
    'Whoever finds this: be careful in this hall. Do not trust the dark here.\n\n' +
    'Something lives in the darkness of this house. It is not an animal and it is not a person. ' +
    'It is old, and it is very evil. It waits where the light does not reach.\n\n' +
    'We covered the furniture and left. The portraits watched us go. At night the chandelier moves ' +
    'when there is no wind.\n\n' +
    'Keep your light with you. Walk slowly. If the light dies, do not move.',
} as const;
