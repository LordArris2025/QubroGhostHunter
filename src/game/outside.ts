/**
 * Phase 1: outside the manor (pure logic, no Three.js, no DOM, no audio).
 * The player walks from the graveyard lane, through the iron gate, to the front door.
 * Units are metres. x is east, z is south, y is up; the manor lies to the north (-z), as in `layout.ts`.
 * The world matches the approved prologue art in `public/art/` (lane, moon, gate, door, manor).
 */
export interface Point {
  x: number;
  z: number;
}

export const START_POSITION: Point = { x: 0, z: 44 };
/** The iron gate stands across the lane at this z. */
export const GATE_Z = 0;
/** Centre of the front door, on the manor's front wall. */
export const DOOR: Point = { x: 0, z: -24 };
/** How close the player must be to push the door open. */
export const DOOR_REACH = 2.6;
export const PLAYER_RADIUS = 0.3;
const SOUTH_LIMIT = 45;
const NORTH_LIMIT = -22.6;

/**
 * v43: the things in the front yard the player cannot walk through (boxes on the floor, metres). The old
 * car (left, by the gate), the dry colonial fountain (left, by the house) and the side walls of the horse
 * stable (right; its front is open and you can step inside). The middle of the yard (|x| < 2.5) stays clear
 * from the gate to the door.
 */
export interface YardBlock {
  readonly id: 'car' | 'fountain' | 'stableNorth' | 'stableSouth';
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}
export const YARD_BLOCKS: readonly YardBlock[] = [
  { id: 'car', minX: -6.75, maxX: -4.25, minZ: -7.6, maxZ: -2.4 }, // the car and its lean-to's posts
  { id: 'fountain', minX: -6.6, maxX: -3.4, minZ: -16.6, maxZ: -13.4 },
  { id: 'stableSouth', minX: 4.5, maxX: 8.6, minZ: -6.15, maxZ: -5.85 },
  { id: 'stableNorth', minX: 4.5, maxX: 8.6, minZ: -14.15, maxZ: -13.85 },
];
function inBlock(x: number, z: number, r: number): boolean {
  return YARD_BLOCKS.some((b) => x > b.minX - r && x < b.maxX + r && z > b.minZ - r && z < b.maxZ + r);
}
/** True if a player of radius `r` can stand at (x, z): in the lane, the gate opening or the front yard. */
export function isWalkableOutside(x: number, z: number, r: number = PLAYER_RADIUS): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  if (z > SOUTH_LIMIT - r || z < NORTH_LIMIT + r) return false;
  if (z > 2) return Math.abs(x) <= 2.0 - r; // lane between the two fences
  if (z >= -1) return Math.abs(x) <= 1.4 - r; // the gate opening
  return Math.abs(x) <= 8.5 - r && !inBlock(x, z, r); // the front yard, round the car, the fountain and the stable walls
}

const MAX_STEP = PLAYER_RADIUS / 2;

/** Moves from `from` towards `to`, sliding along fences and the gate posts, in small steps. */
export function resolveOutside(from: Point, to: Point): Point {
  if (![from.x, from.z, to.x, to.z].every(Number.isFinite)) return { ...from };
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / MAX_STEP));
  const sx = dx / steps;
  const sz = dz / steps;
  let p: Point = { ...from };
  for (let i = 0; i < steps; i++) {
    const full = { x: p.x + sx, z: p.z + sz };
    if (isWalkableOutside(full.x, full.z)) p = full;
    else if (isWalkableOutside(p.x + sx, p.z)) p = { x: p.x + sx, z: p.z };
    else if (isWalkableOutside(p.x, p.z + sz)) p = { x: p.x, z: p.z + sz };
  }
  return p;
}

/** The moments of the walk. Each happens once, in this order, and has a sound and a caption. */
export const BEAT_IDS = ['owl', 'dog', 'moon', 'goodGhost', 'gate', 'pass', 'door', 'end'] as const;
export type BeatId = (typeof BEAT_IDS)[number];

/** Seconds after the start for the timed beats, and the z the player must pass for the others. */
export const OWL_AT = 3;
export const DOG_AT = 7;
export const MOON_Z = 26;
/** v53: the good ghost crosses the lane once the player has passed this z (after the moon, before the gate). */
export const GOOD_GHOST_Z = 23;
export const GATE_NEAR_Z = 10;
export const PASS_Z = -1;
export const DOOR_NEAR_Z = -17;

export interface OutsideState {
  /** Seconds since the walk began. */
  readonly time: number;
  /** Beats that have happened, in order, without repeats. */
  readonly beats: readonly BeatId[];
  /** True once the door has been pushed open and the phase is over. */
  readonly finished: boolean;
  /** v53: where the good ghost's notebook lies on the lane, once it has fallen (null before). */
  readonly book: Point | null;
  /** v53: true once the player has picked the notebook up and read it. */
  readonly bookRead: boolean;
}

export function createOutside(): OutsideState {
  return { time: 0, beats: [], finished: false, book: null, bookRead: false };
}

export function hasBeat(state: OutsideState, beat: BeatId): boolean {
  return state.beats.includes(beat);
}

export interface StepResult {
  readonly state: OutsideState;
  /** Beats that happened during this step, for sound and captions. */
  readonly fired: readonly BeatId[];
}

function due(beat: BeatId, time: number, p: Point): boolean {
  switch (beat) {
    case 'owl':
      return time >= OWL_AT;
    case 'dog':
      return time >= DOG_AT;
    case 'moon':
      return p.z <= MOON_Z;
    case 'goodGhost':
      return p.z <= GOOD_GHOST_Z;
    case 'gate':
      return p.z <= GATE_NEAR_Z;
    case 'pass':
      return p.z <= PASS_Z;
    case 'door':
      return p.z <= DOOR_NEAR_Z;
    case 'end':
      return false; // only `openDoor` fires it
  }
}

/**
 * Advances the walk by `dt` seconds with the player at `p`. A beat fires once. Beats keep the story
 * order: if a later beat is due (for example the moon, for a player who walks fast), every earlier
 * beat that has not happened yet fires first, so the dog has always barked before the moon silences it.
 */
export function stepOutside(state: OutsideState, dt: number, p: Point): StepResult {
  if (state.finished || !Number.isFinite(dt) || dt <= 0) return { state, fired: [] };
  const time = state.time + dt;
  let last = -1;
  BEAT_IDS.forEach((beat, i) => {
    if (due(beat, time, p)) last = i;
  });
  const fired = BEAT_IDS.slice(0, last + 1).filter((b) => !state.beats.includes(b));
  if (fired.length === 0) return { state: { ...state, time }, fired: [] };
  return { state: { ...state, time, beats: [...state.beats, ...fired] }, fired };
}

/** True if the player stands close enough to the door, after the door beat, to push it open. */
export function canOpenDoor(state: OutsideState, p: Point): boolean {
  return (
    !state.finished &&
    hasBeat(state, 'door') &&
    Math.hypot(p.x - DOOR.x, p.z - DOOR.z) <= DOOR_REACH
  );
}

/** Pushes the door open (E). Refused from too far away. The phase is over after this. */
export function openDoor(state: OutsideState, p: Point): StepResult {
  if (!canOpenDoor(state, p)) return { state, fired: [] };
  return { state: { ...state, beats: [...state.beats, 'end'], finished: true }, fired: ['end'] };
}

/**
 * v53 (owner): the good ghost, the pontianak's daughter (our own invention, not folklore). At her beat she
 * glides once across the lane, from the graves on the west side to the east, a little ahead of the player,
 * and lets a notebook fall on the lane. It holds a warning. Picking it up is optional: nothing on the walk
 * waits for it, so it can never stop the run (no soft lock).
 */
export interface GoodGhostPath {
  readonly from: Point;
  readonly to: Point;
  /** Where the notebook lands: on the lane, where the player can stand. */
  readonly drop: Point;
}
/** How far ahead of the player she crosses. */
export const GOOD_GHOST_AHEAD = 6;
/** The stretch of lane she crosses in: after the moon, before the gate. */
export const GOOD_GHOST_MIN_Z = GATE_NEAR_Z + 4;
export const GOOD_GHOST_MAX_Z = GOOD_GHOST_Z - 2;
/** How close the player must be to pick up the notebook. */
export const BOOK_REACH = 1.6;

/** Her crossing for a player at `p` when the beat fires. */
export function goodGhostPath(p: Point): GoodGhostPath {
  const ahead = Number.isFinite(p.z) ? p.z - GOOD_GHOST_AHEAD : GOOD_GHOST_MAX_Z;
  const z = Math.min(GOOD_GHOST_MAX_Z, Math.max(GOOD_GHOST_MIN_Z, ahead));
  return { from: { x: -3.6, z: z + 0.5 }, to: { x: 3.6, z: z - 0.5 }, drop: { x: 0.35, z } };
}

/** The notebook lands where she let it fall. Once, and only during the walk. */
export function dropBook(state: OutsideState, at: Point): OutsideState {
  if (state.finished || state.book !== null || !Number.isFinite(at.x) || !Number.isFinite(at.z)) return state;
  return { ...state, book: { x: at.x, z: at.z } };
}

/** True if the notebook lies on the lane, has not been taken yet, and the player is close enough. */
export function canPickUpBook(state: OutsideState, p: Point): boolean {
  const b = state.book;
  return !state.finished && !state.bookRead && b !== null && Math.hypot(p.x - b.x, p.z - b.z) <= BOOK_REACH;
}

/** Picks the notebook up to read it (E). Refused from too far away or a second time. */
export function pickUpBook(state: OutsideState, p: Point): OutsideState {
  return canPickUpBook(state, p) ? { ...state, bookRead: true } : state;
}

/** The warning in her notebook (English, the owner's text). The daughter and her note are our own invention. */
export const LANE_NOTE_TEXT = {
  title: 'A small notebook',
  text:
    'WARNING. Do not go into that house.\n\n' +
    'My mother is in there. She is a pontianak, and she is not kind any more. ' +
    'The toyol and the orang minyak are with her.\n\n' +
    'Turn back while you still can.',
} as const;

/** Where the red eyes watch from the bushes by the lane (shown after the gate beat). `y` and `size` are for the renderer. */
export const EYE_SPOTS: ReadonlyArray<{ x: number; y: number; z: number; size: number }> = [
  { x: -3.3, y: 0.75, z: 5.5, size: 0.55 },
  { x: 3.5, y: 0.6, z: 3.6, size: 0.42 },
  { x: -4.2, y: 0.9, z: 12, size: 0.5 },
  { x: 4.4, y: 0.7, z: 17, size: 0.4 },
  { x: -3.6, y: 0.55, z: 23, size: 0.46 },
  { x: 3.8, y: 0.8, z: 9, size: 0.4 },
];

/** The toyol's eyes low by the door (shown at the door beat). */
export const DOOR_EYES: Point = { x: DOOR.x + 0.55, z: DOOR.z + 1.1 };

/**
 * The ghost tracker's signal, 0 to 1 (R17.2: the scanner gets unstable when a ghost is near). It is low
 * on the lane, rises near the eyes in the bushes once the gate beat has happened, and near the door once
 * the toyol is there. The tracker screen shows it as noise and blips.
 */
export function ghostSignal(state: OutsideState, p: Point): number {
  if (state.finished) return 0;
  let s = hasBeat(state, 'moon') ? 0.12 : 0.04;
  const near = (target: Point, range: number) => Math.min(1, Math.max(0, 1 - Math.hypot(p.x - target.x, p.z - target.z) / range));
  if (hasBeat(state, 'gate')) for (const e of EYE_SPOTS) s = Math.max(s, near(e, 10));
  if (hasBeat(state, 'door')) s = Math.max(s, near(DOOR_EYES, 9));
  return s;
}
