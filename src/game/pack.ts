/**
 * v32: three pontianak hunt in the hall at the same time (pure logic, no Three.js, no DOM, no audio).
 *
 * Each one has her own role, set in one table (`PACK`): when she wakes, how fast she moves, how she
 * strikes and what drives her back.
 *   - ceiling:    crawls upside down over the ceiling, fast and jerky, and drops to hang head down
 *                 in front of the player's face, hair falling.
 *   - chandelier: crouches on the chandelier (it swings with her weight) and watches; she drops head
 *                 first and strikes with a long tongue (our own invention, not folklore); from her
 *                 second strike on she lunges, and that lunge can catch the player.
 *   - floor:      crawls on the floor, twisted, hides under the sheeted sofa, piano and armchair, and
 *                 pounces out of the dark.
 *
 * Fairness (no soft lock):
 *   - Only one of them attacks at a time (`attacker`), with a gap of ATTACK_GAP_MIN seconds or more
 *     between attacks, so the player can always answer one threat at a time.
 *   - No attack starts while one of them is tied by the rope, so the player can hold the beam on her.
 *   - Power 2 (and power 3 for the tongue) in the beam always drives the attacker back.
 *   - The beam always weakens a visible one; hiding and vanishing end by themselves.
 * Win: all of them are caught. Lose: sanity reaches 0, or the chandelier one's lunge reaches you.
 *
 * v34 (owner): the floor one is out of play for now (`inPlay: false`, one switch in the table). Once
 * two pontianak are caught, two toyol come into the hall (`after: TOYOL_AFTER`). In folklore the toyol
 * is a small creature that steals and loves sweets; our own inventions: they run and leap over the floor
 * and the sheeted furniture, and attack by tricks, never by force (steal battery, switch the flashlight
 * off for a moment, tug at the legs, giggle behind you). Sweets set down lure one to stop and eat, and
 * while it eats it weakens faster in the beam. Pontianak and toyol share the one attack slot.
 * One way to catch every ghost (owner, v34): weaken it with the light, then either the electric rope
 * pulls it into a bottle (CAPTURE_POINTS) or power 3 held on it while weak turns it to dust (DUST_POINTS).
 * The battery is never used up by the light; only the toyol steals from it, it recharges by itself, and
 * the light always comes back (no soft lock).
 *
 * Scenes of fear (chosen by time and by where the player stands): silence before an attack (`hush`),
 * a cry from one side while she comes from the other (`decoyCry`), the light dies and when it comes
 * back she is right in front (`flickerOut`), and she vanishes in the beam and appears behind (`blink`).
 */
import { createRng } from './rng';
import { HALL_BACK_Z, HALL_HALF_WIDTH, OBSTACLES, TABLE } from './hall';
import type { Point } from './outside';
import { CAPTURE_RANGE, CATCH_DISTANCE, CEILING_Y, MAX_SANITY, NEAR_DISTANCE, RECOVER_RATE, TONGUE_Y, WEAK_SECONDS, WEAKEN_RATE, type Outcome, type Vec3 } from './pontianak';

export type Role = 'ceiling' | 'chandelier' | 'floor' | 'toyolA' | 'toyolB';
export type Kind = 'pontianak' | 'toyol';
/** A toyol's attack: a trick, never force. */
export type Trick = 'steal' | 'lightOut' | 'tug' | 'giggle';
export type MemberPhase =
  | 'asleep'
  | 'roam'
  | 'perch'
  | 'hide'
  | 'approach'
  | 'windup'
  | 'attack'
  | 'retreat'
  | 'vanish'
  | 'loom'
  | 'weak'
  | 'bound'
  | 'captured'
  /** Toyol: running to the sweets, then eating them. */
  | 'lured'
  | 'eat'
  /** Turned to dust by bright light while weak (out of play, like captured). */
  | 'dust';

/** One row of the table: everything that makes a role different. */
export interface RoleSpec {
  readonly role: Role;
  readonly kind: Kind;
  /** False: kept in the table but out of the game for now (owner, v34). */
  readonly inPlay: boolean;
  /** How many pontianak must be caught before this one wakes; its wake window counts from then. */
  readonly after: number;
  /** Seconds after entering the hall. */
  readonly wakeMin: number;
  readonly wakeMax: number;
  /** Speed while roaming, m/s (the ceiling one moves in jerks around this average). */
  readonly speed: number;
  /** Speed of the lunge or the pounce, m/s (0: she has none). */
  readonly attackSpeed: number;
  /** Seconds of warning before the strike lands. */
  readonly windup: number;
  /** Horizontal reach of the strike, m. */
  readonly reach: number;
  /** Sanity lost when the strike lands. */
  readonly damage: number;
  /** The flashlight power that drives her back during the wind-up. */
  readonly repelPower: 2 | 3;
  /** True if her lunge reaching the player ends the run. */
  readonly canCatch: boolean;
  /** How fast the beam weakens her, times the normal rate (the small toyol give way sooner). */
  readonly frailty: number;
  /** Her weight in the sanity drain when near (a pontianak 1; a toyol is mischief, not death). */
  readonly fear: number;
}

/** The toyol come in once this many pontianak are caught (owner, v34). */
export const TOYOL_AFTER = 2;
export const PACK: readonly RoleSpec[] = [
  { role: 'ceiling', kind: 'pontianak', inPlay: true, after: 0, wakeMin: 8, wakeMax: 14, speed: 2.4, attackSpeed: 0, windup: 1.8, reach: 1.7, damage: 14, repelPower: 2, canCatch: false, frailty: 1, fear: 1 },
  { role: 'chandelier', kind: 'pontianak', inPlay: true, after: 0, wakeMin: 12, wakeMax: 20, speed: 3.2, attackSpeed: 4.2, windup: 1.6, reach: 4.2, damage: 18, repelPower: 3, canCatch: true, frailty: 1, fear: 1 },
  // v34: out of play for now (owner); set inPlay to true to bring her back.
  { role: 'floor', kind: 'pontianak', inPlay: false, after: 0, wakeMin: 18, wakeMax: 28, speed: 1.5, attackSpeed: 5, windup: 1.2, reach: 1.1, damage: 16, repelPower: 2, canCatch: false, frailty: 1, fear: 1 },
  { role: 'toyolA', kind: 'toyol', inPlay: true, after: TOYOL_AFTER, wakeMin: 1.5, wakeMax: 3, speed: 3.4, attackSpeed: 0, windup: 0.8, reach: 1.6, damage: 7, repelPower: 2, canCatch: false, frailty: 1.8, fear: 0.5 },
  { role: 'toyolB', kind: 'toyol', inPlay: true, after: TOYOL_AFTER, wakeMin: 4, wakeMax: 6.5, speed: 3.0, attackSpeed: 0, windup: 0.8, reach: 1.6, damage: 7, repelPower: 2, canCatch: false, frailty: 1.8, fear: 0.5 },
];

export interface Member {
  readonly role: Role;
  readonly phase: MemberPhase;
  /** Seconds in the current phase. */
  readonly phaseTime: number;
  /** How long the current phase lasts, where it has a set length (perch, hide). */
  readonly stay: number;
  readonly pos: Vec3;
  readonly target: Vec3;
  /** 0 = full strength, 1 = weak enough to tie with the rope. */
  readonly weakness: number;
  /** When she wakes (Infinity until the ones before her are caught, for `after` > 0). */
  readonly wakeAt: number;
  /** Seconds from the moment she may wake to her waking (drawn once from her wake window). */
  readonly wakeIn: number;
  /** Seconds of power 3 on her while weak, without a break (DUST_SECONDS turns her to dust). */
  readonly burn: number;
  /** Strikes started so far. */
  readonly strikes: number;
  /** Seconds the beam has been on her without a break. */
  readonly litFor: number;
  /** Rope progress while bound, 0 to 1 (1 = pulled into the bottle). */
  readonly bind: number;
  /** Seconds the beam has been off her while bound. */
  readonly unlit: number;
  /** Where she comes back after vanishing. */
  readonly appear: 'front' | 'behind';
  readonly seed: number;
}

export interface PackState {
  readonly time: number;
  readonly sanity: number;
  readonly outcome: Outcome;
  readonly lostBy: 'sanity' | 'caught' | null;
  readonly members: readonly Member[];
  /** The one attacking now (holds the only attack slot), or null. */
  readonly attacker: Role | null;
  /** The one chosen for the next attack, during the silence before it. */
  readonly pending: Role | null;
  readonly scene: 'plain' | 'decoy' | 'flicker';
  readonly nextAttackAt: number;
  /** The flashlight is dead until this time (the flicker scene). */
  readonly flickerUntil: number;
  /** The decoy cry's position (a cry from the wrong side), while the scene runs. */
  readonly decoy: Vec3 | null;
  readonly lastBlink: number;
  readonly lastScare: number;
  /** Start times of every attack, for the fairness tests. */
  readonly attackStarts: readonly number[];
  /** 0 to BATTERY_MAX. Only the toyol takes from it; it recharges by itself. */
  readonly battery: number;
  /** The battery ran flat: the light is out until it is back to BATTERY_RELIGHT. */
  readonly drained: boolean;
  /** The sweets set down for the toyol, or null. */
  readonly sweets: Vec3 | null;
  /** CAPTURE_POINTS per bottle, DUST_POINTS per ghost turned to dust. */
  readonly score: number;
  readonly seed: number;
}

export interface PackInput {
  readonly player: Point;
  /** Unit vector on the floor: where the player looks. */
  readonly facing: Point;
  /** 0 = flashlight off, else its power level. */
  readonly power: 0 | 1 | 2 | 3;
  /** The ones in the beam right now. */
  readonly lit: readonly Role[];
}

export type PackEventType =
  | 'wake'
  | 'hush'
  | 'decoyCry'
  | 'flickerOut'
  | 'flickerBack'
  | 'blink'
  | 'appear'
  | 'approach'
  | 'windup'
  | 'strike'
  | 'hit'
  | 'attack'
  | 'repelled'
  | 'weak'
  | 'recovered'
  | 'lassoed'
  | 'struggle'
  | 'escaped'
  | 'captured'
  | 'dusted'
  | 'caught'
  | 'sanityOut'
  | 'won'
  // the toyol's tricks and the sweets
  | 'steal'
  | 'lightOut'
  | 'tug'
  | 'giggle'
  | 'lured'
  | 'eat'
  | 'ate'
  | 'batteryDead'
  | 'batteryBack';
export interface PackEvent {
  readonly type: PackEventType;
  readonly role: Role | null;
}

export const ATTACK_GAP_MIN = 6;
export const ATTACK_GAP_MAX = 11;
/** Seconds of silence before an attack. */
export const HUSH_LEAD = 2.2;
export const FLICKER_SECONDS = 0.9;
export const LOOM_SECONDS = 2.4;
export const VANISH_SECONDS = 1;
/** Seconds between two vanish-and-appear-behind scenes. */
export const BLINK_GAP = 25;
/** Seconds of steady beam before she may vanish. */
export const BLINK_LIT = 0.5;
/** Seconds between two flicker scenes. */
export const SCARE_GAP = 18;
/** Seconds of steady beam to pull a bound one into the bottle. */
export const BIND_SECONDS = 2.4;
/** Seconds without the beam before a bound one breaks free. */
export const SLIP_SECONDS = 0.5;
export const STRUGGLE_EVERY = 0.7;
/** Sanity per second for each one near, raised by CROWD_BONUS for each extra one. */
export const NEAR_DRAIN = 2;
export const CROWD_BONUS = 0.25;
export const DARK_DRAIN = 1.2;
export const LIGHT_RESTORE = 0.6;
/** Her mouth gapes open when she is this close (metres, from the player's eyes). */
export const MOUTH_OPEN_DISTANCE = 3;
export const EYE_Y = 1.6;
export const FLOOR_Y = 0.35;
export const DROP_Y = 2.0;
/** On top of the chandelier, crouched. */
export const PERCH: Vec3 = { x: TABLE.x, y: 4.7, z: TABLE.z };
/** Under the sheeted furniture. */
export const HIDES: readonly Vec3[] = ['sofa', 'piano', 'armchair'].map((id) => {
  const o = OBSTACLES.find((b) => b.id === id);
  if (!o) throw new Error(`no obstacle ${id}`);
  return { x: (o.minX + o.maxX) / 2, y: 0.2, z: (o.minZ + o.maxZ) / 2 };
});
const LAIR_CEILING: Vec3 = { x: -3, y: CEILING_Y, z: HALL_BACK_Z + 2 };

// ----- v34: catching, the battery, the toyol -----
export const CAPTURE_POINTS = 100;
export const DUST_POINTS = 50;
/** Seconds of power 3 held on a weak one to turn her to dust. */
export const DUST_SECONDS = 1.5;
export const BATTERY_MAX = 100;
/** Per second, always (the light itself does not use it up). */
export const BATTERY_RECHARGE = 2;
/** After running flat, the light comes back at this charge. */
export const BATTERY_RELIGHT = 15;
export const STEAL_AMOUNT = 25;
/** Seconds the flashlight is off after a toyol flicks it off. */
export const TOYOL_LIGHT_OUT = 1.2;
/** Sanity lost to the small tricks (the tug costs the role's `damage`). */
export const TRICK_DAMAGE = 3;
export const GIGGLE_DAMAGE = 4;
/** Seconds a toyol eats at the sweets; while eating, the beam weakens it EAT_WEAKEN times faster. */
export const EAT_SECONDS = 8;
export const EAT_WEAKEN = 2.2;
/** Height of a toyol's eyes above what it stands on (the art: about 0.7 m, crouched). */
export const TOYOL_Y = 0.7;
/** The tops of the furniture a toyol leaps onto (x, z of the middle; y of its eyes up there). */
export const TOPS: readonly Vec3[] = (
  [
    ['sofa', 0.85],
    ['armchair', 0.9],
    ['piano', 1.0],
    ['chair', 0.95],
    ['desk', 0.8],
    ['table', 0.8],
  ] as const
).map(([id, h]) => {
  const o = OBSTACLES.find((b) => b.id === id);
  if (!o) throw new Error(`no obstacle ${id}`);
  return { x: (o.minX + o.maxX) / 2, y: h + TOYOL_Y, z: (o.minZ + o.maxZ) / 2 };
});

const WEAKENABLE: ReadonlySet<MemberPhase> = new Set(['roam', 'perch', 'approach', 'windup', 'attack', 'retreat', 'loom', 'lured', 'eat']);
/** Phases that hold the attack slot. */
const ATTACKING: ReadonlySet<MemberPhase> = new Set(['approach', 'windup', 'attack']);
/** Phases from which she may be chosen to attack. */
const READY: ReadonlySet<MemberPhase> = new Set(['roam', 'perch', 'hide']);
/** Phases in which she cannot be seen (so the beam does nothing). */
const UNSEEN: ReadonlySet<MemberPhase> = new Set(['asleep', 'hide', 'vanish', 'captured', 'dust']);

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}
function flat(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
function same(a: Vec3, b: Vec3): boolean {
  return Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6 && Math.abs(a.z - b.z) < 1e-6;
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
function inHall(v: Vec3): Vec3 {
  return { x: clamp(v.x, -HALL_HALF_WIDTH + 0.4, HALL_HALF_WIDTH - 0.4), y: v.y, z: clamp(v.z, HALL_BACK_Z + 0.4, -0.4) };
}
/** One random number from a member's or the pack's seed, and the next seed. */
function roll(seed: number): [number, number] {
  const r = createRng(seed);
  return [r.next(), Math.floor(r.next() * 4294967296)];
}
export function specOf(role: Role): RoleSpec {
  const s = PACK.find((p) => p.role === role);
  if (!s) throw new Error(`no role ${role}`);
  return s;
}
function to(m: Member, phase: MemberPhase, target: Vec3, stay = 0): Member {
  return { ...m, phase, phaseTime: 0, target, stay };
}

export function kindOf(role: Role): Kind {
  return specOf(role).kind;
}
/** The rows of the table that are in the game now. */
export const IN_PLAY: readonly RoleSpec[] = PACK.filter((p) => p.inPlay);
/** Out of play: caught in a bottle or turned to dust. */
export function isDone(m: Member): boolean {
  return m.phase === 'captured' || m.phase === 'dust';
}
/** How many pontianak are caught so far. */
export function pontianakDone(state: PackState): number {
  return state.members.filter((m) => kindOf(m.role) === 'pontianak' && isDone(m)).length;
}

/** `roles` picks rows of the table (default: the ones in play); tests use it for a row that is out of play. */
export function createPack(seed = 1, roles: readonly Role[] = IN_PLAY.map((p) => p.role)): PackState {
  const rng = createRng(seed);
  let toyols = 0;
  const members = PACK.filter((p) => roles.includes(p.role)).map((spec): Member => {
    const wakeIn = spec.wakeMin + (spec.wakeMax - spec.wakeMin) * rng.next();
    const home =
      spec.kind === 'toyol' ? { ...(HIDES[(1 + toyols++) % HIDES.length] as Vec3), y: FLOOR_Y } : spec.role === 'ceiling' ? LAIR_CEILING : spec.role === 'chandelier' ? PERCH : (HIDES[0] as Vec3);
    const wakeAt = spec.after > 0 ? Number.POSITIVE_INFINITY : wakeIn;
    return {
      wakeIn,
      burn: 0,
      role: spec.role,
      phase: 'asleep',
      phaseTime: 0,
      stay: 0,
      pos: home,
      target: home,
      weakness: 0,
      wakeAt,
      strikes: 0,
      litFor: 0,
      bind: 0,
      unlit: 0,
      appear: 'behind',
      seed: Math.floor(rng.next() * 4294967296),
    };
  });
  const firstWake = Math.min(...members.map((m) => m.wakeAt));
  return {
    time: 0,
    sanity: MAX_SANITY,
    outcome: 'playing',
    lostBy: null,
    members,
    attacker: null,
    pending: null,
    scene: 'plain',
    nextAttackAt: firstWake + 7,
    flickerUntil: 0,
    decoy: null,
    lastBlink: -1e9,
    lastScare: -1e9,
    attackStarts: [],
    battery: BATTERY_MAX,
    drained: false,
    sweets: null,
    score: 0,
    seed: Math.floor(rng.next() * 4294967296),
  };
}

/** A new roaming target for her role. */
function roamTarget(m: Member): [Vec3, number] {
  const [a, s1] = roll(m.seed);
  const [b, s2] = roll(s1);
  const x = -HALL_HALF_WIDTH + 0.8 + (2 * HALL_HALF_WIDTH - 1.6) * a;
  const z = HALL_BACK_Z + 0.8 + (-HALL_BACK_Z - 1.6) * b;
  if (m.role === 'ceiling') return [{ x, y: CEILING_Y, z }, s2];
  if (kindOf(m.role) === 'toyol') {
    // Darting about: behind a sheet, up on a piece of furniture, or across the floor.
    const [c, s3] = roll(s2);
    const [d, s4] = roll(s3);
    if (c < 0.3) return [{ ...(HIDES[Math.floor(d * HIDES.length)] as Vec3), y: FLOOR_Y }, s4];
    if (c < 0.65) return [TOPS[Math.floor(d * TOPS.length)] as Vec3, s4];
    return [{ x, y: TOYOL_Y, z }, s4];
  }
  if (m.role === 'chandelier') {
    const [c, s3] = roll(s2);
    return [{ x: TABLE.x + (x - TABLE.x) * 0.5, y: 3 + 1.2 * c, z: TABLE.z + (z - TABLE.z) * 0.5 }, s3];
  }
  return [{ x, y: FLOOR_Y, z }, s2];
}
function farthestHide(p: Point): Vec3 {
  return HIDES.reduce((a, b) => (flat(b, p) > flat(a, p) ? b : a));
}
function nearestHide(p: Point): Vec3 {
  return HIDES.reduce((a, b) => (flat(b, p) < flat(a, p) ? b : a));
}
/** Where she goes after an attack or a scare. */
function retreatTarget(m: Member, p: Point): Vec3 {
  if (m.role === 'ceiling') return { x: m.pos.x, y: CEILING_Y, z: m.pos.z };
  if (m.role === 'chandelier') return PERCH;
  return { ...farthestHide(p), y: FLOOR_Y };
}
/** Her resting behaviour once she arrives somewhere: roam on, perch, or hide. */
function settle(m: Member): Member {
  const [r, seed] = roll(m.seed);
  const n = { ...m, seed };
  if (m.role === 'chandelier') return to(n, 'perch', PERCH, 8 + 6 * r);
  const toyol = kindOf(m.role) === 'toyol';
  if ((m.role === 'floor' || toyol) && HIDES.some((h) => flat(h, m.pos) < 0.05)) return to({ ...n, pos: { ...m.pos, y: 0.2 } }, 'hide', m.pos, toyol ? 2 + 2.5 * r : 4 + 4 * r);
  // A toyol up on the furniture crouches there a moment and watches you.
  if (toyol && TOPS.some((t) => flat(t, m.pos) < 0.05 && Math.abs(t.y - m.pos.y) < 0.05)) return to(n, 'perch', m.pos, 1.2 + 1.8 * r);
  const [t, s2] = roamTarget(n);
  return to({ ...n, seed: s2 }, 'roam', t);
}
/** The jerky crawl of the ceiling one: quick bursts and dead stops. */
export function ceilingJerk(phaseTime: number): number {
  return (phaseTime * 2.4) % 1 < 0.5 ? 2 : 0.15;
}
function speedOf(m: Member, spec: RoleSpec): number {
  return m.role === 'ceiling' ? spec.speed * ceilingJerk(m.phaseTime) : spec.speed;
}
/** Where her attack starts from. */
function approachTarget(m: Member, p: Point, f: Point): Vec3 {
  if (m.role === 'ceiling') return inHall({ x: p.x + f.x * 0.8, y: CEILING_Y, z: p.z + f.z * 0.8 });
  if (m.role === 'chandelier') return PERCH;
  // A toyol sneaks up behind you, low by your legs.
  if (kindOf(m.role) === 'toyol') return inHall({ x: p.x - f.x * 0.7, y: TOYOL_Y, z: p.z - f.z * 0.7 });
  return nearestHide(p);
}

interface Env {
  readonly player: Point;
  readonly facing: Point;
  readonly power: 0 | 1 | 2 | 3;
  readonly time: number;
  readonly events: PackEvent[];
  readonly sweets: Vec3 | null;
  damage: number;
  caught: boolean;
  /** Battery taken by a toyol this step. */
  stolen: number;
  lightOut: boolean;
  ate: boolean;
  points: number;
}

function stepMember(m0: Member, dt: number, e: Env, beam: boolean): Member {
  const spec = specOf(m0.role);
  const toyol = spec.kind === 'toyol';
  const p = e.player;
  const lit = beam && e.power > 0 && !UNSEEN.has(m0.phase);
  let m: Member = { ...m0, phaseTime: m0.phaseTime + dt, litFor: lit ? m0.litFor + dt : 0 };
  const push = (type: PackEventType) => e.events.push({ type, role: m.role });
  if (WEAKENABLE.has(m.phase)) {
    const rate = WEAKEN_RATE[e.power as 1 | 2 | 3] * spec.frailty * (m.phase === 'eat' ? EAT_WEAKEN : 1);
    const w = lit ? m.weakness + rate * dt : m.weakness - RECOVER_RATE * dt;
    m = { ...m, weakness: clamp(w, 0, 1) };
    if (m.weakness >= 1) {
      push('weak');
      return { ...to(m, 'weak', { x: m.pos.x, y: toyol ? clamp(m.pos.y, 0.6, 1.8) : clamp(m.pos.y, 1.2, 2.4), z: m.pos.z }), burn: 0 };
    }
  }
  const retreat = (): Member => to(m, 'retreat', retreatTarget(m, p));
  switch (m.phase) {
    case 'asleep':
      if (e.time >= m.wakeAt) {
        push('wake');
        m = settle(m);
      }
      break;
    case 'roam':
      m = { ...m, pos: moveTowards(m.pos, m.target, speedOf(m, spec) * dt) };
      if (same(m.pos, m.target) || m.phaseTime > 12) m = settle(m);
      break;
    case 'perch':
      if (toyol) {
        // Crouched on the furniture, still, watching; then off again.
        if (m.phaseTime >= m.stay) {
          const [t, seed] = roamTarget(m);
          m = to({ ...m, seed }, 'roam', t);
        }
        break;
      }
      m = { ...m, pos: moveTowards(m.pos, PERCH, spec.speed * dt) };
      if (m.phaseTime >= m.stay) {
        // A short flight round the chandelier, then back to it.
        const [t, seed] = roamTarget(m);
        m = to({ ...m, seed }, 'roam', t);
      }
      break;
    case 'hide':
      if (m.phaseTime >= m.stay) {
        const [r, seed] = roll(m.seed);
        const others = HIDES.filter((h) => flat(h, m.pos) > 0.05);
        const next = others[Math.floor(r * others.length)] ?? (HIDES[0] as Vec3);
        if (toyol) {
          // Out from behind the sheet at a run.
          const [t, s2] = roamTarget({ ...m, seed });
          m = to({ ...m, seed: s2, pos: { ...m.pos, y: TOYOL_Y } }, 'roam', t);
        } else m = to({ ...m, seed, pos: { ...m.pos, y: FLOOR_Y } }, 'roam', { ...next, y: FLOOR_Y });
      }
      break;
    case 'lured': {
      // Straight to the sweets; if they are gone, off again.
      if (!e.sweets) {
        m = settle(m);
        break;
      }
      const at = { ...e.sweets, y: TOYOL_Y };
      m = { ...m, target: at, pos: moveTowards(m.pos, at, spec.speed * dt) };
      if (same(m.pos, at)) {
        push('eat');
        m = to(m, 'eat', at, EAT_SECONDS);
      } else if (m.phaseTime > 10) m = settle(m);
      break;
    }
    case 'eat':
      if (!e.sweets) {
        m = settle(m);
        break;
      }
      if (m.phaseTime >= m.stay) {
        push('ate');
        e.ate = true;
        m = to(m, 'retreat', retreatTarget(m, p));
      }
      break;
    case 'approach': {
      const target = m.role === 'ceiling' || toyol ? approachTarget(m, p, e.facing) : m.target;
      m = { ...m, target, pos: moveTowards(m.pos, target, speedOf(m, spec) * 1.8 * dt) };
      if (same(m.pos, target) || m.phaseTime > 4) {
        push('windup');
        const at =
          m.role === 'ceiling'
            ? { x: target.x, y: DROP_Y, z: target.z }
            : m.role === 'chandelier'
              ? { x: TABLE.x, y: TONGUE_Y, z: TABLE.z }
              : { x: target.x, y: toyol ? TOYOL_Y : FLOOR_Y, z: target.z };
        m = { ...to(m, 'windup', at), pos: at, strikes: m.strikes + 1 };
      }
      break;
    }
    case 'windup':
      if (lit && e.power >= spec.repelPower) {
        push('repelled');
        m = retreat();
        break;
      }
      if (m.phaseTime >= spec.windup) {
        push('strike');
        if (toyol) {
          // A trick, never force; then it scampers off giggling.
          if (flat(m.pos, p) <= spec.reach) {
            const [r, seed] = roll(m.seed);
            m = { ...m, seed };
            const trick: Trick = r < 0.28 ? 'steal' : r < 0.56 ? 'lightOut' : r < 0.82 ? 'tug' : 'giggle';
            push(trick);
            if (trick === 'steal') {
              e.stolen += STEAL_AMOUNT;
              e.damage += TRICK_DAMAGE;
            } else if (trick === 'lightOut') {
              e.lightOut = true;
              e.damage += TRICK_DAMAGE;
            } else if (trick === 'tug') e.damage += spec.damage;
            else e.damage += GIGGLE_DAMAGE;
          }
          m = retreat();
          break;
        }
        if (m.role === 'floor') {
          push('attack');
          m = to(m, 'attack', { x: p.x, y: 0.6, z: p.z });
          break;
        }
        if (flat(m.pos, p) <= spec.reach) {
          push('hit');
          e.damage += spec.damage;
        }
        if (m.role === 'chandelier' && m.strikes >= 2) {
          push('attack');
          m = to(m, 'attack', { x: p.x, y: EYE_Y, z: p.z });
        } else m = retreat();
      }
      break;
    case 'attack': {
      if (lit && e.power >= 2) {
        push('repelled');
        m = retreat();
        break;
      }
      const target = { x: p.x, y: m.role === 'floor' ? 0.6 : EYE_Y, z: p.z };
      m = { ...m, target, pos: moveTowards(m.pos, target, spec.attackSpeed * dt) };
      if (flat(m.pos, p) <= CATCH_DISTANCE) {
        if (spec.canCatch) {
          push('caught');
          e.caught = true;
        } else {
          push('hit');
          e.damage += spec.damage;
          m = retreat();
        }
      } else if (m.phaseTime > (m.role === 'floor' ? 1.6 : 4)) m = retreat();
      break;
    }
    case 'retreat':
      m = { ...m, pos: moveTowards(m.pos, m.target, spec.speed * 1.5 * dt) };
      if (same(m.pos, m.target) || m.phaseTime > 6) m = settle(m);
      break;
    case 'vanish':
      if (m.phaseTime >= (m.appear === 'front' ? FLICKER_SECONDS : VANISH_SECONDS)) {
        const k = m.appear === 'front' ? 1.3 : -1.6;
        const at = inHall({ x: p.x + e.facing.x * k, y: EYE_Y + 0.05, z: p.z + e.facing.z * k });
        push('appear');
        m = { ...to(m, 'loom', at), pos: at };
      }
      break;
    case 'loom':
      if (m.phaseTime >= LOOM_SECONDS) m = retreat();
      break;
    case 'weak':
      m = { ...m, pos: moveTowards(m.pos, m.target, 1.2 * dt), burn: lit && e.power === 3 ? m.burn + dt : 0 };
      if (m.burn >= DUST_SECONDS) {
        // Bright light held on a weak one: she turns to fine glowing dust and blows away into the fog.
        push('dusted');
        e.points += DUST_POINTS;
        m = to(m, 'dust', m.pos);
        break;
      }
      if (m.phaseTime >= WEAK_SECONDS) {
        push('recovered');
        m = { ...retreat(), weakness: 0.45 };
      }
      break;
    case 'bound': {
      const pull = { x: p.x, y: toyol ? 0.9 : 1.3, z: p.z };
      const pos = flat(m.pos, p) > 1.5 ? moveTowards(m.pos, pull, 0.5 * dt) : m.pos;
      if (Math.floor(m.phaseTime / STRUGGLE_EVERY) > Math.floor(m0.phaseTime / STRUGGLE_EVERY)) push('struggle');
      if (beam && e.power > 0) {
        m = { ...m, pos, bind: Math.min(1, m.bind + dt / BIND_SECONDS), unlit: 0 };
        if (m.bind >= 1) {
          push('captured');
          e.points += CAPTURE_POINTS;
          m = to(m, 'captured', m.pos);
        }
      } else {
        m = { ...m, pos, unlit: m.unlit + dt };
        if (m.unlit > SLIP_SECONDS) {
          push('escaped');
          m = { ...retreat(), weakness: 0.55, bind: 0, unlit: 0 };
        }
      }
      break;
    }
    case 'captured':
    case 'dust':
      break;
  }
  return m;
}

/** One step of game time. Bad input (NaN, negative dt, bad positions) leaves the state as it is. */
export function stepPack(state: PackState, dt: number, input: PackInput): { state: PackState; events: readonly PackEvent[] } {
  if (!Number.isFinite(dt) || dt <= 0 || state.outcome !== 'playing') return { state, events: [] };
  const { player } = input;
  if (!Number.isFinite(player.x) || !Number.isFinite(player.z)) return { state, events: [] };
  const fl = Math.hypot(input.facing.x, input.facing.z);
  const facing = Number.isFinite(fl) && fl > 1e-6 ? { x: input.facing.x / fl, z: input.facing.z / fl } : { x: 0, z: -1 };
  const events: PackEvent[] = [];
  const time = state.time + dt;
  let s: PackState = { ...state, time };
  // The toyol wake once enough pontianak are caught (their windows count from that moment).
  const caughtP = pontianakDone(s);
  if (s.members.some((m) => m.wakeAt === Number.POSITIVE_INFINITY && caughtP >= specOf(m.role).after)) {
    s = { ...s, members: s.members.map((m) => (m.wakeAt === Number.POSITIVE_INFINITY && caughtP >= specOf(m.role).after ? { ...m, wakeAt: time + m.wakeIn } : m)) };
    // A breath before the first trick.
    const first = Math.min(...s.members.filter((m) => m.phase === 'asleep').map((m) => m.wakeAt));
    if (Number.isFinite(first)) s = { ...s, nextAttackAt: Math.max(s.nextAttackAt, first + ATTACK_GAP_MIN) };
  }
  const dark = time < s.flickerUntil || s.drained;
  if (state.time < state.flickerUntil && time >= state.flickerUntil) events.push({ type: 'flickerBack', role: state.attacker });
  const power = dark ? 0 : input.power;
  const litSet = new Set(power > 0 ? input.lit : []);
  const env: Env = { player, facing, power, time, events, sweets: s.sweets, damage: 0, caught: false, stolen: 0, lightOut: false, ate: false, points: 0 };
  const members = s.members.map((m) => stepMember(m, dt, env, litSet.has(m.role)));
  s = { ...s, members, score: s.score + env.points };
  // ----- the toyol's tricks: the battery and the light -----
  let battery = clamp(s.battery - env.stolen + BATTERY_RECHARGE * dt, 0, BATTERY_MAX);
  let drained = s.drained;
  if (!drained && s.battery - env.stolen <= 0) {
    battery = 0;
    drained = true;
    events.push({ type: 'batteryDead', role: null });
  } else if (drained && battery >= BATTERY_RELIGHT) {
    drained = false;
    events.push({ type: 'batteryBack', role: null });
  }
  s = { ...s, battery, drained };
  if (env.lightOut) s = { ...s, flickerUntil: Math.max(s.flickerUntil, time + TOYOL_LIGHT_OUT) };
  if (env.ate) s = { ...s, sweets: null };
  // ----- the sweets lure one toyol that is not busy -----
  if (s.sweets && !s.members.some((m) => m.phase === 'lured' || m.phase === 'eat')) {
    const sw = s.sweets;
    const free = s.members
      .filter((m) => kindOf(m.role) === 'toyol' && READY.has(m.phase) && m.role !== s.attacker && m.role !== s.pending)
      .sort((a, b) => flat(a.pos, sw) - flat(b.pos, sw))[0];
    if (free) {
      s = { ...s, members: s.members.map((m) => (m.role === free.role ? to(m, 'lured', { ...sw, y: TOYOL_Y }) : m)) };
      events.push({ type: 'lured', role: free.role });
    }
  }
  const idx = (r: Role) => s.members.findIndex((m) => m.role === r);
  const setMember = (i: number, m: Member) => {
    s = { ...s, members: s.members.map((x, j) => (j === i ? m : x)) };
  };
  const anyBound = s.members.some((m) => m.phase === 'bound');
  // ----- the attack slot: freed when the attacker has finished -----
  if (s.attacker) {
    const a = s.members[idx(s.attacker)];
    const holding = a && (ATTACKING.has(a.phase) || (a.phase === 'vanish' && a.appear === 'front') || (a.phase === 'loom' && s.scene === 'flicker'));
    if (!holding) {
      const [r, seed] = roll(s.seed);
      s = { ...s, attacker: null, scene: 'plain', decoy: null, seed, nextAttackAt: time + ATTACK_GAP_MIN + (ATTACK_GAP_MAX - ATTACK_GAP_MIN) * r };
    }
  }
  const awake = s.members.some((m) => m.phase !== 'asleep' && !isDone(m));
  // ----- the silence before the next attack: choose who, and how -----
  if (!s.attacker && !s.pending && awake && time >= s.nextAttackAt - HUSH_LEAD) {
    const ready = s.members.filter((m) => READY.has(m.phase));
    if (anyBound || ready.length === 0) s = { ...s, nextAttackAt: time + HUSH_LEAD + 1 };
    else {
      const [a, s1] = roll(s.seed);
      const [b, s2] = roll(s1);
      const who = ready[Math.floor(a * ready.length)] as Member;
      // The toyol's attack is a plain sneak; the scenes are the pontianak's.
      const scene = kindOf(who.role) === 'toyol' ? 'plain' : b < 0.35 && time - s.lastScare >= SCARE_GAP ? 'flicker' : b < 0.7 ? 'decoy' : 'plain';
      let decoy: Vec3 | null = null;
      if (scene === 'decoy') {
        // The cry comes from the other side of the player.
        const dx = player.x - who.pos.x;
        const dz = player.z - who.pos.z;
        const d = Math.hypot(dx, dz) || 1;
        decoy = inHall({ x: player.x + (dx / d) * 6, y: 2.5, z: player.z + (dz / d) * 6 });
      }
      s = { ...s, pending: who.role, scene, decoy, seed: s2, nextAttackAt: time + HUSH_LEAD };
      events.push({ type: 'hush', role: who.role });
      if (decoy) events.push({ type: 'decoyCry', role: who.role });
    }
  }
  // ----- the attack starts -----
  if (s.pending && time >= s.nextAttackAt) {
    const i = idx(s.pending);
    const m = s.members[i] as Member;
    if (anyBound || !READY.has(m.phase)) s = { ...s, pending: null, scene: 'plain', decoy: null, nextAttackAt: time + 3 };
    else if (s.scene === 'flicker') {
      setMember(i, { ...to(m, 'vanish', m.pos), appear: 'front' });
      s = { ...s, attacker: m.role, pending: null, flickerUntil: time + FLICKER_SECONDS, lastScare: time, attackStarts: [...s.attackStarts, time] };
      events.push({ type: 'flickerOut', role: m.role });
    } else {
      setMember(i, to(m, 'approach', approachTarget(m, player, facing)));
      s = { ...s, attacker: m.role, pending: null, attackStarts: [...s.attackStarts, time] };
      events.push({ type: 'approach', role: m.role });
    }
  }
  // ----- she vanishes in the beam and appears behind you -----
  if (!anyBound && time - s.lastBlink >= BLINK_GAP) {
    const i = s.members.findIndex((m) => kindOf(m.role) === 'pontianak' && (m.phase === 'roam' || m.phase === 'perch') && m.role !== s.attacker && m.role !== s.pending && m.litFor >= BLINK_LIT && m.weakness < 0.5);
    if (i >= 0) {
      const m = s.members[i] as Member;
      setMember(i, { ...to(m, 'vanish', m.pos), appear: 'behind' });
      s = { ...s, lastBlink: time };
      events.push({ type: 'blink', role: m.role });
    }
  }
  // ----- sanity -----
  s = { ...s, sanity: clamp(s.sanity - env.damage + sanityRate(s, { ...input, power }) * dt, 0, MAX_SANITY) };
  if (env.caught) s = { ...s, outcome: 'lost', lostBy: 'caught' };
  else if (s.sanity <= 0) {
    events.push({ type: 'sanityOut', role: null });
    s = { ...s, outcome: 'lost', lostBy: 'sanity' };
  } else if (s.members.every(isDone)) {
    events.push({ type: 'won', role: null });
    s = { ...s, outcome: 'won' };
  }
  return { state: s, events };
}

function nearOnes(state: PackState, p: Point): readonly Member[] {
  return state.members.filter((m) => !UNSEEN.has(m.phase) && m.phase !== 'weak' && m.phase !== 'bound' && flat(m.pos, p) <= NEAR_DISTANCE);
}
/** The ones near the player that count for fear: awake, seen, and not weak or tied. */
export function nearCount(state: PackState, p: Point): number {
  return nearOnes(state, p).length;
}
/** Sanity change per second. The dark drains it; each one near drains more, and more when they crowd in. */
export function sanityRate(state: PackState, input: Pick<PackInput, 'player' | 'power'>): number {
  if (!state.members.some((m) => m.phase !== 'asleep' && !isDone(m))) return 0;
  const near = nearOnes(state, input.player);
  const n = near.length;
  const weight = near.reduce((w, m) => w + specOf(m.role).fear, 0);
  let rate = 0;
  if (input.power === 0) rate -= DARK_DRAIN;
  if (n > 0) rate -= NEAR_DRAIN * weight * (1 + CROWD_BONUS * (n - 1));
  else if (input.power > 0) rate += LIGHT_RESTORE;
  return rate;
}

export type LassoResult = 'lassoed' | 'tooStrong' | 'missed' | 'busy' | 'none';
/**
 * The electric rope, thrown from the flashlight (Q or right click). It ties the nearest weak one in
 * the beam within CAPTURE_RANGE. Then the beam must stay on her for BIND_SECONDS while she struggles;
 * if it leaves her for SLIP_SECONDS she breaks free.
 */
export function throwLasso(state: PackState, input: PackInput): { state: PackState; result: LassoResult; role: Role | null } {
  if (state.outcome !== 'playing' || !lightWorks(state) || input.power === 0) return { state, result: 'none', role: null };
  if (state.members.some((m) => m.phase === 'bound')) return { state, result: 'busy', role: null };
  const lit = state.members.filter((m) => input.lit.includes(m.role) && !UNSEEN.has(m.phase));
  if (lit.length === 0) return { state, result: 'missed', role: null };
  const weak = lit.filter((m) => m.phase === 'weak');
  const inReach = weak.filter((m) => flat(m.pos, input.player) <= CAPTURE_RANGE).sort((a, b) => flat(a.pos, input.player) - flat(b.pos, input.player));
  const m = inReach[0];
  if (!m) return { state, result: weak.length > 0 ? 'missed' : 'tooStrong', role: weak[0]?.role ?? lit[0]?.role ?? null };
  const members = state.members.map((x) => (x.role === m.role ? { ...to(x, 'bound', x.pos), bind: 0, unlit: 0 } : x));
  return { state: { ...state, members }, result: 'lassoed', role: m.role };
}

export function memberOf(state: PackState, role: Role): Member {
  const m = state.members.find((x) => x.role === role);
  if (!m) throw new Error(`no member ${role}`);
  return m;
}
/** True if she can be seen (the renderer hides her otherwise; the beam does nothing). */
export function isSeen(m: Member): boolean {
  return !UNSEEN.has(m.phase);
}
/** How open her mouth is, 0 (shut) to 1 (gaping): it opens as she comes within MOUTH_OPEN_DISTANCE of the player's eyes. */
export function mouthOpenness(m: Member, p: Point): number {
  if (!isSeen(m) || kindOf(m.role) !== 'pontianak') return 0;
  const d = Math.hypot(m.pos.x - p.x, m.pos.y - EYE_Y, m.pos.z - p.z);
  return clamp((MOUTH_OPEN_DISTANCE + 0.4 - d) / 0.8, 0, 1);
}
/** Her weight on the chandelier, 0 to 1: it swings harder while she crouches on it. */
export function chandelierLoad(state: PackState): number {
  const m = state.members.find((x) => x.role === 'chandelier');
  if (!m) return 0;
  if (m.phase === 'perch' || (m.phase === 'approach' && m.role === 'chandelier')) return Math.min(1, Math.max(0, 1 - Math.hypot(m.pos.x - PERCH.x, m.pos.y - PERCH.y, m.pos.z - PERCH.z) / 1.5));
  if (m.phase === 'windup') return 0.6; // she hangs from it head down
  return 0;
}
/** The tracker signal: strong when one of them is near. */
export function packSignal(state: PackState, p: Point): number {
  const ds = state.members.filter((m) => isSeen(m) || m.phase === 'hide').map((m) => flat(m.pos, p));
  if (ds.length === 0) return 0;
  return clamp(1 - Math.min(...ds) / 14, 0.15, 1);
}
/** Inverted cry (folklore): 0.15 when she is right by you, up to 1 across the hall. */
export function cryLoudnessAt(from: Point, p: Point): number {
  return clamp(0.15 + (flat(from, p) / 14) * 0.85, 0.15, 1);
}
export function cryCaptionAt(from: Point, p: Point): string {
  const d = flat(from, p);
  if (d <= NEAR_DISTANCE) return '[a very faint cry, almost a breath... she is close]';
  if (d <= 9) return '[a thin cry somewhere in the hall]';
  return '[a loud wailing cry, far off in the dark]';
}
export function laughCaptionAt(from: Point, p: Point): string {
  const d = flat(from, p);
  if (d <= NEAR_DISTANCE) return '[a soft, breathy giggle, right by your ear... she is close]';
  if (d <= 9) return '[a shrill laugh, hi-hi-hi, somewhere in the hall]';
  return '[a loud shrill laugh, mengilai, rings out far off]';
}
/** How many are attacking right now: 0 or 1, never more (the property tests check it after every step). */
export function attackersNow(state: PackState): number {
  return state.members.filter((m) => ATTACKING.has(m.phase)).length;
}
/** True if the flashlight can shine now: not flicked off, not in the flicker scene, the battery not flat. */
export function lightWorks(state: PackState): boolean {
  return state.time >= state.flickerUntil && !state.drained;
}
/** True once a toyol is in the hall (awake and not caught). */
export function toyolAbout(state: PackState): boolean {
  return state.members.some((m) => kindOf(m.role) === 'toyol' && m.phase !== 'asleep' && !isDone(m));
}
/** How far in front of the player the sweets are set down. */
export const SWEETS_AHEAD = 1.2;
export type SweetsResult = 'placed' | 'already' | 'notYet' | 'none';
/**
 * Sets the sweets down on the floor in front of the player (G). Only one handful at a time; there are
 * always more in the bag (no soft lock). Useful only once a toyol is in the hall.
 */
export function placeSweets(state: PackState, input: Pick<PackInput, 'player' | 'facing'>): { state: PackState; result: SweetsResult } {
  if (state.outcome !== 'playing') return { state, result: 'none' };
  if (!toyolAbout(state)) return { state, result: 'notYet' };
  if (state.sweets) return { state, result: 'already' };
  const fl = Math.hypot(input.facing.x, input.facing.z);
  const f = Number.isFinite(fl) && fl > 1e-6 ? { x: input.facing.x / fl, z: input.facing.z / fl } : { x: 0, z: -1 };
  if (!Number.isFinite(input.player.x) || !Number.isFinite(input.player.z)) return { state, result: 'none' };
  const at = inHall({ x: input.player.x + f.x * SWEETS_AHEAD, y: 0.05, z: input.player.z + f.z * SWEETS_AHEAD });
  return { state: { ...state, sweets: at }, result: 'placed' };
}
