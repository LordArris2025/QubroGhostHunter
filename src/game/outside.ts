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

/** True if a player of radius `r` can stand at (x, z): in the lane, the gate opening or the front yard. */
export function isWalkableOutside(x: number, z: number, r: number = PLAYER_RADIUS): boolean {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  if (z > SOUTH_LIMIT - r || z < NORTH_LIMIT + r) return false;
  if (z > 2) return Math.abs(x) <= 2.0 - r; // lane between the two fences
  if (z >= -1) return Math.abs(x) <= 1.4 - r; // the gate opening
  return Math.abs(x) <= 8.5 - r; // the front yard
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
export const BEAT_IDS = ['owl', 'dog', 'moon', 'gate', 'pass', 'door', 'end'] as const;
export type BeatId = (typeof BEAT_IDS)[number];

/** Seconds after the start for the timed beats, and the z the player must pass for the others. */
export const OWL_AT = 3;
export const DOG_AT = 7;
export const MOON_Z = 26;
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
}

export function createOutside(): OutsideState {
  return { time: 0, beats: [], finished: false };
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
