/**
 * v30: the first ghost attack in the hall, the pontianak (pure logic, no Three.js, no DOM, no audio).
 *
 * A few seconds after the player comes in (10 to 20 s, seeded), she wakes. She crawls over the
 * ceiling and flies about the hall. Now and then she goes to the chandelier, drops down from it and
 * strikes with a long tongue (the tongue is the project's own invention, not folklore). Later
 * strikes end in a lunge at the player.
 *
 * The flashlight has three uses (owner's decision, v30):
 *   - the lamp (power 1 or 2): lights her and weakens her slowly;
 *   - bright light (power 3): weakens her faster and drives her back from a strike or a lunge;
 *   - electric (a button): captures her in a bottle, but only once she is weak. This wins.
 * In folklore she is calmed, never destroyed, so she never turns to dust.
 *
 * Inverted cry (folklore): her cry is quiet when she is near and loud when she is far.
 *
 * Lose: sanity reaches 0, or her lunge reaches the player. No soft lock: whatever happens she
 * always comes back to roaming, and weakening her always works while the light is on her.
 */
import { createRng } from './rng';
import { HALL_BACK_Z, HALL_HALF_WIDTH, HALL_HEIGHT, TABLE } from './hall';
import type { Point } from './outside';
export type PontianakPhase = 'asleep' | 'crawl' | 'fly' | 'descend' | 'tongue' | 'lunge' | 'retreat' | 'weak' | 'captured';
export type Outcome = 'playing' | 'won' | 'lost';
export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
export interface PontianakState {
  readonly time: number;
  readonly wakeAt: number;
  readonly phase: PontianakPhase;
  /** Seconds spent in the current phase. */
  readonly phaseTime: number;
  readonly pos: Vec3;
  readonly target: Vec3;
  /** 0 = full strength, 1 = weak enough to capture. */
  readonly weakness: number;
  readonly sanity: number;
  readonly outcome: Outcome;
  /** Number of tongue strikes started so far. */
  readonly strikes: number;
  /** Roaming legs since the last strike. */
  readonly legs: number;
  readonly seed: number;
  /** Why the run was lost, for the end screen. */
  readonly lostBy: 'sanity' | 'caught' | null;
}
export interface PontianakInput {
  readonly player: Point;
  /** 0 = flashlight off, else its power level. */
  readonly power: 0 | 1 | 2 | 3;
  /** True if the beam (and the ray) is on her right now. */
  readonly lit: boolean;
}
/** Events for the renderer and the sound, fired by one step. */
export type PontianakEvent = 'wake' | 'tongueStrike' | 'tongueHit' | 'lunge' | 'repelled' | 'weak' | 'recovered' | 'captured' | 'caught' | 'sanityOut';
export const WAKE_MIN = 10;
export const WAKE_MAX = 20;
export const MAX_SANITY = 100;
export const CEILING_Y = HALL_HEIGHT - 0.35;
export const CHANDELIER_Y = 3.6;
export const TONGUE_Y = 2.5;
export const CRAWL_SPEED = 1.8;
export const FLY_SPEED = 3.6;
export const LUNGE_SPEED = 4.2;
/** Horizontal reach of the tongue from under the chandelier. */
export const TONGUE_REACH = 4.2;
export const TONGUE_DAMAGE = 22;
export const TONGUE_WINDUP = 1.6;
export const CATCH_DISTANCE = 0.9;
export const NEAR_DISTANCE = 5;
export const WEAK_SECONDS = 9;
export const CAPTURE_RANGE = 7;
/** Weakening per second while the beam is on her, by power level. */
export const WEAKEN_RATE: Readonly<Record<1 | 2 | 3, number>> = { 1: 0.05, 2: 0.08, 3: 0.13 };
/** Strength she gets back per second while not lit (slowly). */
export const RECOVER_RATE = 0.015;
const MARGIN = 0.6;
const MIN_X = -HALL_HALF_WIDTH + MARGIN;
const MAX_X = HALL_HALF_WIDTH - MARGIN;
const MIN_Z = HALL_BACK_Z + MARGIN;
const MAX_Z = -MARGIN;
/** Where she waits before she wakes: up in the dark over the staircase. */
export const LAIR: Vec3 = { x: 0, z: HALL_BACK_Z + 1, y: CEILING_Y };
export function createPontianak(seed = 1): PontianakState {
  const rng = createRng(seed);
  const wakeAt = WAKE_MIN + (WAKE_MAX - WAKE_MIN) * rng.next();
  return {
    time: 0,
    wakeAt,
    phase: 'asleep',
    phaseTime: 0,
    pos: LAIR,
    target: LAIR,
    weakness: 0,
    sanity: MAX_SANITY,
    outcome: 'playing',
    strikes: 0,
    legs: 0,
    seed: Math.floor(rng.next() * 4294967296),
    lostBy: null,
  };
}
function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}
function dist2(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
/** Horizontal distance between her and the player. */
export function distanceTo(state: PontianakState, p: Point): number {
  return dist2(state.pos, p);
}
function moveTowards(from: Vec3, to: Vec3, step: number): Vec3 {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dz = to.z - from.z;
  const d = Math.hypot(dx, dy, dz);
  if (d <= step || d === 0) return to;
  const k = step / d;
  return { x: from.x + dx * k, y: from.y + dy * k, z: from.z + dz * k };
}
function same(a: Vec3, b: Vec3): boolean {
  return Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6 && Math.abs(a.z - b.z) < 1e-6;
}
/** A new roaming leg: on the ceiling (crawl) or in the air (fly), to a random spot in the hall. */
function nextLeg(state: PontianakState): PontianakState {
  const rng = createRng(state.seed);
  const crawl = rng.next() < 0.5;
  const target: Vec3 = {
    x: MIN_X + (MAX_X - MIN_X) * rng.next(),
    z: MIN_Z + (MAX_Z - MIN_Z) * rng.next(),
    y: crawl ? CEILING_Y : 2.2 + 1.8 * rng.next(),
  };
  return { ...state, phase: crawl ? 'crawl' : 'fly', phaseTime: 0, target, legs: state.legs + 1, seed: Math.floor(rng.next() * 4294967296) };
}
function goTo(state: PontianakState, phase: PontianakPhase, target: Vec3): PontianakState {
  return { ...state, phase, phaseTime: 0, target };
}
/** How many roaming legs before she goes to the chandelier again. */
const LEGS_PER_STRIKE = 2;
/** From this strike on, every strike ends in a lunge. */
const LUNGE_FROM_STRIKE = 2;
export interface StepResult {
  readonly state: PontianakState;
  readonly events: readonly PontianakEvent[];
}
/** One step of game time. Bad input (NaN, negative dt) leaves the state as it is. */
export function stepPontianak(state: PontianakState, dt: number, input: PontianakInput): StepResult {
  if (!Number.isFinite(dt) || dt <= 0 || state.outcome !== 'playing') return { state, events: [] };
  if (!Number.isFinite(input.player.x) || !Number.isFinite(input.player.z)) return { state, events: [] };
  const events: PontianakEvent[] = [];
  let s: PontianakState = { ...state, time: state.time + dt, phaseTime: state.phaseTime + dt };
  const p = input.player;
  const lit = input.lit && input.power > 0;
  // ----- weakening by light -----
  if (s.phase !== 'asleep' && s.phase !== 'captured' && s.phase !== 'weak') {
    const w = lit ? s.weakness + WEAKEN_RATE[input.power as 1 | 2 | 3] * dt : s.weakness - RECOVER_RATE * dt;
    s = { ...s, weakness: clamp(w, 0, 1) };
    if (s.weakness >= 1) {
      events.push('weak');
      s = goTo(s, 'weak', { x: s.pos.x, z: s.pos.z, y: 2.2 });
    }
  }
  // ----- the phases -----
  switch (s.phase) {
    case 'asleep':
      if (s.time >= s.wakeAt) {
        events.push('wake');
        s = nextLeg({ ...s, legs: 0 });
      }
      break;
    case 'crawl':
    case 'fly': {
      s = { ...s, pos: moveTowards(s.pos, s.target, (s.phase === 'crawl' ? CRAWL_SPEED : FLY_SPEED) * dt) };
      if (same(s.pos, s.target) || s.phaseTime > 12) {
        s = s.legs >= LEGS_PER_STRIKE ? goTo(s, 'descend', { x: TABLE.x, z: TABLE.z, y: CHANDELIER_Y }) : nextLeg(s);
      }
      break;
    }
    case 'descend': {
      s = { ...s, pos: moveTowards(s.pos, s.target, FLY_SPEED * dt) };
      if (same(s.pos, s.target) || s.phaseTime > 10) {
        // She drops from the chandelier, hangs head down, and the tongue starts to come out.
        s = { ...goTo(s, 'tongue', { x: TABLE.x, z: TABLE.z, y: TONGUE_Y }), pos: { x: TABLE.x, z: TABLE.z, y: TONGUE_Y }, strikes: s.strikes + 1 };
      }
      break;
    }
    case 'tongue': {
      if (input.power === 3 && lit) {
        events.push('repelled');
        s = { ...goTo(s, 'retreat', { x: s.pos.x, z: s.pos.z, y: CEILING_Y }), legs: 0 };
        break;
      }
      if (s.phaseTime >= TONGUE_WINDUP) {
        events.push('tongueStrike');
        if (dist2(s.pos, p) <= TONGUE_REACH) {
          events.push('tongueHit');
          s = { ...s, sanity: clamp(s.sanity - TONGUE_DAMAGE, 0, MAX_SANITY) };
        }
        if (s.strikes >= LUNGE_FROM_STRIKE) {
          events.push('lunge');
          s = goTo(s, 'lunge', { x: p.x, z: p.z, y: 1.6 });
        } else {
          s = { ...goTo(s, 'retreat', { x: s.pos.x, z: s.pos.z, y: CEILING_Y }), legs: 0 };
        }
      }
      break;
    }
    case 'lunge': {
      if (input.power >= 2 && lit) {
        events.push('repelled');
        s = { ...goTo(s, 'retreat', { x: s.pos.x, z: s.pos.z, y: CEILING_Y }), legs: 0 };
        break;
      }
      const target = { x: p.x, z: p.z, y: 1.6 };
      s = { ...s, target, pos: moveTowards(s.pos, target, LUNGE_SPEED * dt) };
      if (dist2(s.pos, p) <= CATCH_DISTANCE) {
        events.push('caught');
        s = { ...s, outcome: 'lost', lostBy: 'caught' };
      } else if (s.phaseTime > 4) {
        s = { ...goTo(s, 'retreat', { x: s.pos.x, z: s.pos.z, y: CEILING_Y }), legs: 0 };
      }
      break;
    }
    case 'retreat': {
      s = { ...s, pos: moveTowards(s.pos, s.target, FLY_SPEED * dt) };
      if (same(s.pos, s.target) || s.phaseTime > 6) s = nextLeg({ ...s, legs: 0 });
      break;
    }
    case 'weak': {
      s = { ...s, pos: moveTowards(s.pos, s.target, 1.2 * dt) };
      if (s.phaseTime >= WEAK_SECONDS) {
        events.push('recovered');
        s = { ...nextLeg({ ...s, legs: 0 }), weakness: 0.45 };
      }
      break;
    }
    case 'captured':
      break;
  }
  // ----- sanity -----
  if (s.outcome === 'playing' && s.phase !== 'asleep') {
    s = { ...s, sanity: clamp(s.sanity + sanityRate(s, input) * dt, 0, MAX_SANITY) };
    if (s.sanity <= 0) {
      events.push('sanityOut');
      s = { ...s, outcome: 'lost', lostBy: 'sanity' };
    }
  }
  return { state: s, events };
}
/** Sanity change per second once she is awake. The dark and her nearness drain it; light helps a little. */
export function sanityRate(state: PontianakState, input: PontianakInput): number {
  if (state.phase === 'asleep' || state.phase === 'captured') return 0;
  const near = distanceTo(state, input.player) <= NEAR_DISTANCE;
  let rate = 0;
  if (input.power === 0) rate -= 1.2;
  if (near && state.phase !== 'weak') rate -= 2.5;
  if (input.power > 0 && !near) rate += 0.6;
  return rate;
}
/** True if the electric button would capture her now. */
export function canCapture(state: PontianakState, input: PontianakInput): boolean {
  return state.outcome === 'playing' && state.phase === 'weak' && input.lit && input.power > 0 && distanceTo(state, input.player) <= CAPTURE_RANGE;
}
export type ElectricResult = 'captured' | 'tooStrong' | 'missed' | 'none';
/** The electric button. Captures her only when weak and in the beam; otherwise nothing changes. */
export function useElectric(state: PontianakState, input: PontianakInput): { state: PontianakState; result: ElectricResult } {
  if (state.outcome !== 'playing' || state.phase === 'asleep') return { state, result: 'none' };
  if (canCapture(state, input)) return { state: { ...state, phase: 'captured', phaseTime: 0, outcome: 'won' }, result: 'captured' };
  if (state.phase === 'weak') return { state, result: 'missed' };
  return { state, result: 'tooStrong' };
}
/**
 * Inverted cry (folklore): loudness 0.15 when she is right by you, up to 1 when she is across the hall.
 */
export function cryLoudness(state: PontianakState, p: Point): number {
  return clamp(0.15 + (distanceTo(state, p) / 14) * 0.85, 0.15, 1);
}
/** The caption for her cry. It says how loud it is, and what that means. */
export function cryCaption(state: PontianakState, p: Point): string {
  const d = distanceTo(state, p);
  if (d <= NEAR_DISTANCE) return '[a very faint cry, almost a breath... she is close]';
  if (d <= 9) return '[a thin cry somewhere in the hall]';
  return '[a loud wailing cry, far off in the dark]';
}
/** The caption for her laugh (mengilai), inverted like the cry. */
export function laughCaption(state: PontianakState, p: Point): string {
  const d = distanceTo(state, p);
  if (d <= NEAR_DISTANCE) return '[a soft, breathy giggle, right by your ear... she is close]';
  if (d <= 9) return '[a shrill laugh, hi-hi-hi, somewhere in the hall]';
  return '[a loud shrill laugh, mengilai, rings out far off]';
}
/** The tracker signal once she is awake: strong when she is near. */
export function pontianakSignal(state: PontianakState, p: Point): number {
  if (state.phase === 'asleep' || state.phase === 'captured') return 0;
  return clamp(1 - distanceTo(state, p) / 14, 0.15, 1);
}
