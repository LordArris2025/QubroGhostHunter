import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  ATTACK_GAP_MIN,
  BATTERY_MAX,
  BATTERY_RECHARGE,
  BATTERY_RELIGHT,
  CAPTURE_POINTS,
  DUST_POINTS,
  DUST_SECONDS,
  EAT_SECONDS,
  EAT_WEAKEN,
  FIRST_WAKE_MIN,
  allDone,
  HURT_SECONDS,
  kindOf,
  LEVELS,
  levelSpec,
  LIFE_MAX,
  LIFE_REGEN,
  LUNGE_DAMAGE,
  OIL_FLOOR_Y,
  onWall,
  rolesFor,
  type Level,
  lightWorks,
  placeSweets,
  pontianakDone,
  specOf,
  STEAL_AMOUNT,
  SWEETS_AHEAD,
  TOPS,
  TOYOL_LIGHT_OUT,
  TOYOL_Y,
  attackersNow,
  BIND_SECONDS,
  chandelierLoad,
  createPack,
  FLICKER_SECONDS,
  HIDES,
  IN_PLAY,
  memberOf,
  mouthOpenness,
  MOUTH_OPEN_DISTANCE,
  PACK,
  PERCH,
  sanityRate,
  SLIP_SECONDS,
  stepPack,
  throwLasso,
  type Member,
  type PackEvent,
  type PackInput,
  type PackState,
  type Role,
} from './pack';
import { HALL_START, resolveHall } from './hall';
import { CEILING_Y, MAX_SANITY, WEAK_SECONDS, WEAKEN_RATE } from './pontianak';
import type { Point } from './outside';

const NORTH: Point = { x: 0, z: -1 };
/** The v32 pack (with the floor one, now out of play) and every row, for the tests of those rows. */
const V32: readonly Role[] = ['ceiling', 'chandelier', 'floor'];
const ALL: readonly Role[] = PACK.map((p) => p.role);
const DARK: PackInput = { player: HALL_START, facing: NORTH, power: 0, lit: [] };
const DT = 0.05;
function run(s: PackState, seconds: number, input: (s: PackState) => PackInput) {
  const events: PackEvent[] = [];
  for (let t = 0; t < seconds && s.outcome === 'playing'; t += DT) {
    const r = stepPack(s, DT, input(s));
    s = r.state;
    events.push(...r.events);
  }
  return { s, events };
}
const has = (events: readonly PackEvent[], type: PackEvent['type'], role?: Role) => events.some((e) => e.type === type && (role === undefined || e.role === role));
/** Puts one member in a given state (the others asleep far away), for focused tests. */
function withMember(s: PackState, role: Role, patch: Partial<Member>): PackState {
  return { ...s, members: s.members.map((m) => (m.role === role ? { ...m, ...patch } : { ...m, wakeAt: 1e9 })), nextAttackAt: 1e9 };
}

describe('the table of roles', () => {
  it('has the seven rows; level 1 (v34): two pontianak, then two toyol; the orang minyak come after the toyol', () => {
    expect(PACK.map((p) => p.role)).toEqual(['ceiling', 'chandelier', 'floor', 'toyolA', 'toyolB', 'oilA', 'oilB']);
    expect(IN_PLAY.map((p) => p.role)).toEqual(['ceiling', 'chandelier', 'toyolA', 'toyolB']);
    expect(PACK.filter((p) => p.kind === 'toyol').every((p) => p.afterKind === 'pontianak' && p.afterCount === 2)).toBe(true);
    expect(PACK.filter((p) => p.kind === 'orangMinyak').every((p) => p.afterKind === 'toyol' && p.afterCount === 1)).toBe(true);
    for (const p of PACK) {
      expect(p.wakeMin).toBeLessThan(p.wakeMax);
      expect(p.speed).toBeGreaterThan(0);
    }
  });
  it('each one wakes inside her own window, for any seed', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        const s = createPack(seed, ALL);
        for (const m of s.members) {
          const spec = PACK.find((p) => p.role === m.role);
          expect(m.wakeIn).toBeGreaterThanOrEqual(spec?.wakeMin ?? 0);
          expect(m.wakeIn).toBeLessThanOrEqual(spec?.wakeMax ?? 0);
          expect(m.wakeAt).toBe(spec?.afterKind ? Number.POSITIVE_INFINITY : m.wakeIn);
        }
      }),
      { numRuns: 50 },
    );
  });
  it('after waking: the ceiling one is on the ceiling, the chandelier one perches, the floor one is low', () => {
    const lit: Role[] = [];
    const r = run(createPack(3, V32), 52, () => ({ ...DARK, power: 1, lit })); // v45: the windows start 20 s later
    const s = r.s;
    expect(has(r.events, 'wake', 'ceiling') && has(r.events, 'wake', 'chandelier') && has(r.events, 'wake', 'floor')).toBe(true);
    const c = memberOf(s, 'ceiling');
    if (c.phase === 'roam') expect(c.target.y).toBe(CEILING_Y);
    const f = memberOf(s, 'floor');
    if (f.phase === 'roam' || f.phase === 'hide') expect(f.pos.y).toBeLessThan(0.5);
  });
});

describe('roles', () => {
  it('the chandelier one crouches on top and her weight swings it', () => {
    const s = withMember(createPack(1), 'chandelier', { phase: 'perch', pos: PERCH, target: PERCH, stay: 99, wakeAt: 0 });
    expect(chandelierLoad(s)).toBeCloseTo(1, 5);
    expect(chandelierLoad(withMember(s, 'chandelier', { phase: 'roam', pos: { x: 3, y: 3, z: -3 } }))).toBe(0);
  });
  it('the floor one hides under the sheeted furniture, unseen by the beam', () => {
    const at = HIDES[0] as Member['pos'];
    const s = withMember(createPack(1, V32), 'floor', { phase: 'hide', pos: at, target: at, stay: 99, wakeAt: 0 });
    const r = run(s, 5, () => ({ player: HALL_START, facing: NORTH, power: 3, lit: ['floor'] }));
    expect(memberOf(r.s, 'floor').weakness).toBe(0);
    expect(memberOf(r.s, 'floor').phase).toBe('hide');
  });
  it('the ceiling one moves in jerks: bursts and near-stops', () => {
    const at = { x: -5, y: CEILING_Y, z: -10 };
    let s = withMember(createPack(1), 'ceiling', { phase: 'roam', pos: at, target: { x: 5, y: CEILING_Y, z: -2 }, wakeAt: 0, phaseTime: 0 });
    const steps: number[] = [];
    for (let i = 0; i < 40; i++) {
      const before = memberOf(s, 'ceiling').pos;
      s = stepPack(s, DT, DARK).state;
      const after = memberOf(s, 'ceiling').pos;
      steps.push(Math.hypot(after.x - before.x, after.z - before.z) / DT);
    }
    expect(Math.max(...steps)).toBeGreaterThan(4);
    expect(Math.min(...steps)).toBeLessThan(0.5);
  });
  it('the ceiling one drops to hang in front of the face and the strike costs sanity', () => {
    const at = { x: 0, y: CEILING_Y, z: -3 };
    let s = withMember(createPack(1), 'ceiling', { phase: 'approach', pos: at, target: at, wakeAt: 0 });
    s = { ...s, attacker: 'ceiling' };
    const r = run(s, 6, () => ({ ...DARK, power: 1 }));
    expect(has(r.events, 'windup', 'ceiling')).toBe(true);
    expect(has(r.events, 'hit', 'ceiling')).toBe(true);
    expect(r.s.sanity).toBeLessThan(MAX_SANITY);
  });
});

describe('only one attacks at a time (fair)', () => {
  it('for any seed and any inputs, never two attackers, and attacks start at least ATTACK_GAP_MIN apart', () => {
    fc.assert(
      fc.property(
        fc.integer(),
        fc.array(
          fc.record({
            x: fc.double({ min: -6.5, max: 6.5, noNaN: true }),
            z: fc.double({ min: -13.5, max: -0.5, noNaN: true }),
            power: fc.constantFrom(0, 1, 2, 3),
            lit: fc.subarray(['ceiling', 'chandelier', 'floor'] as Role[]),
          }),
          { minLength: 1, maxLength: 60 },
        ),
        (seed, inputs) => {
          let s = createPack(seed);
          for (let i = 0; i < 2400 && s.outcome === 'playing'; i++) {
            const st = inputs[Math.floor(i / 40) % inputs.length];
            if (!st) break;
            s = stepPack(s, DT, { player: { x: st.x, z: st.z }, facing: NORTH, power: st.power as 0 | 1 | 2 | 3, lit: st.lit }).state;
            expect(attackersNow(s)).toBeLessThanOrEqual(1);
            expect(s.sanity).toBeGreaterThanOrEqual(0);
            expect(s.sanity).toBeLessThanOrEqual(MAX_SANITY);
            for (const m of s.members) expect([m.pos.x, m.pos.y, m.pos.z].every(Number.isFinite)).toBe(true);
          }
          for (let i = 1; i < s.attackStarts.length; i++) {
            expect((s.attackStarts[i] ?? 0) - (s.attackStarts[i - 1] ?? 0)).toBeGreaterThanOrEqual(ATTACK_GAP_MIN);
          }
        },
      ),
      { numRuns: 25 },
    );
  });
  it('no attack starts while one of them is tied by the rope', () => {
    const at = { x: 0, y: 1.8, z: -4 };
    let s = createPack(2, V32);
    s = run(s, 30, () => ({ ...DARK, power: 1 })).s; // all awake
    s = { ...s, attacker: null, pending: null, nextAttackAt: s.time + 0.1, members: s.members.map((m) => (m.role === 'floor' ? { ...m, phase: 'weak', phaseTime: 0, pos: at, target: at, weakness: 1 } : m)) };
    const input: PackInput = { player: HALL_START, facing: NORTH, power: 2, lit: ['floor'] };
    s = throwLasso(s, input).state;
    expect(memberOf(s, 'floor').phase).toBe('bound');
    const r = run(s, BIND_SECONDS - 0.3, () => input);
    expect(r.s.attackStarts.length).toBe(s.attackStarts.length);
  });
});

describe('sanity', () => {
  it('drains faster when more of them are near', () => {
    const base = run(createPack(1), 30, () => ({ ...DARK, power: 1 })).s;
    const near = (n: number): PackState => ({
      ...base,
      members: base.members.map((m, i) => ({ ...m, phase: 'roam', pos: i < n ? { x: 0, y: 2, z: -3 } : { x: 6, y: 2, z: -13 } })),
    });
    const input = { player: HALL_START, power: 1 as const };
    const r1 = sanityRate(near(1), input);
    const r2 = sanityRate(near(2), input);
    const r3 = sanityRate(near(3), input);
    expect(r1).toBeLessThan(0);
    expect(r2).toBeLessThan(r1 * 2);
    expect(r3).toBeLessThan(r2);
    expect(sanityRate(near(0), input)).toBeGreaterThan(0);
  });
});

describe('the electric rope', () => {
  const at = { x: 0, y: 1.8, z: -4 };
  const weakOne = () => withMember(createPack(4), 'chandelier', { phase: 'weak', phaseTime: 0, pos: at, target: at, weakness: 1, wakeAt: 0 });
  const beam: PackInput = { player: HALL_START, facing: NORTH, power: 2, lit: ['chandelier'] };
  it('a strong one shrugs it off', () => {
    const s = withMember(createPack(4), 'chandelier', { phase: 'roam', pos: at, target: at, wakeAt: 0 });
    expect(throwLasso(s, beam).result).toBe('tooStrong');
  });
  it('ties a weak one; holding the beam pulls her into the bottle', () => {
    const t = throwLasso(weakOne(), beam);
    expect(t.result).toBe('lassoed');
    const r = run(t.state, BIND_SECONDS + 0.2, () => beam);
    expect(has(r.events, 'struggle', 'chandelier')).toBe(true);
    expect(has(r.events, 'captured', 'chandelier')).toBe(true);
    expect(memberOf(r.s, 'chandelier').phase).toBe('captured');
  });
  it('she breaks free if the beam leaves her, and can be weakened again', () => {
    const t = throwLasso(weakOne(), beam);
    const r = run(t.state, SLIP_SECONDS + 0.2, () => ({ ...beam, lit: [] }));
    expect(has(r.events, 'escaped', 'chandelier')).toBe(true);
    expect(memberOf(r.s, 'chandelier').phase).toBe('retreat');
    const again = run(r.s, 30, () => ({ ...beam, power: 3 }));
    expect(has(again.events, 'weak', 'chandelier')).toBe(true);
  });
  it('the run is won only when all of them are caught', () => {
    let s = run(createPack(5), 30, () => ({ ...DARK, power: 1 })).s;
    s = { ...s, flickerUntil: 0, attacker: null, members: s.members.map((m) => (m.role === 'toyolB' ? m : { ...m, phase: 'captured' as const })) };
    s = stepPack(s, DT, DARK).state;
    expect(s.outcome).toBe('playing');
    s = { ...s, members: s.members.map((m) => (m.role === 'toyolB' ? { ...m, phase: 'weak' as const, phaseTime: 0, pos: at, target: at, weakness: 1 } : m)) };
    const input: PackInput = { ...beam, lit: ['toyolB'] };
    const r = run(throwLasso(s, input).state, BIND_SECONDS + 0.2, () => input);
    expect(r.s.outcome).toBe('won');
    expect(has(r.events, 'won')).toBe(true);
  });
});

describe('scenes of fear', () => {
  it('the light dies, and when it comes back she is right in front', () => {
    const s0 = run(createPack(8), 50, () => ({ ...DARK, power: 1 })).s; // v45: the windows start 20 s later
    const ready = s0.members.find((m) => m.phase === 'roam' || m.phase === 'perch' || m.phase === 'hide');
    if (!ready) throw new Error('none ready');
    const s: PackState = { ...s0, attacker: null, pending: ready.role, scene: 'flicker', nextAttackAt: s0.time + 0.01, members: s0.members.map((m) => (m.role === ready.role ? m : { ...m, phase: 'retreat' as const, phaseTime: 0 })) };
    const facing = { x: 1, z: 0 };
    const input: PackInput = { player: { x: -2, z: -5 }, facing, power: 2, lit: [] };
    const r1 = stepPack(s, DT, input);
    expect(r1.events.some((e) => e.type === 'flickerOut')).toBe(true);
    expect(r1.state.flickerUntil).toBeGreaterThan(r1.state.time);
    expect(throwLasso(r1.state, input).result).toBe('none'); // no light, no rope
    const r = run(r1.state, FLICKER_SECONDS + 0.1, () => input);
    expect(has(r.events, 'flickerBack')).toBe(true);
    const m = memberOf(r.s, ready.role);
    expect(m.phase).toBe('loom');
    expect(m.pos.x).toBeGreaterThan(-2); // in front, along the facing direction
    expect(Math.abs(m.pos.z + 5)).toBeLessThan(0.2);
  });
  it('she vanishes in the beam and appears behind', () => {
    const at = { x: 0, y: 3, z: -6 };
    const s = withMember(createPack(1), 'ceiling', { phase: 'roam', pos: at, target: { x: 0, y: 3, z: -6.01 }, wakeAt: 0 });
    const input: PackInput = { player: { x: 0, z: -2 }, facing: NORTH, power: 1, lit: ['ceiling'] };
    const r = run(s, 2.5, () => input);
    expect(has(r.events, 'blink', 'ceiling')).toBe(true);
    expect(has(r.events, 'appear', 'ceiling')).toBe(true);
    expect(memberOf(r.s, 'ceiling').pos.z).toBeGreaterThan(-2); // behind: the player looks north (-z)
  });
  it('silence comes before every attack, and a decoy cry comes from the other side', () => {
    let hushes = 0;
    let decoySeen = false;
    let s = createPack(11);
    for (let i = 0; i < 6000 && s.outcome === 'playing'; i++) {
      const r = stepPack(s, DT, { ...DARK, power: 1 });
      for (const e of r.events) {
        if (e.type === 'hush') hushes++;
        if (e.type === 'decoyCry' && r.state.decoy && e.role) {
          const who = memberOf(r.state, e.role).pos;
          const p = HALL_START;
          const dot = (r.state.decoy.x - p.x) * (who.x - p.x) + (r.state.decoy.z - p.z) * (who.z - p.z);
          expect(dot).toBeLessThanOrEqual(0.01);
          decoySeen = true;
        }
      }
      s = { ...r.state, sanity: MAX_SANITY };
    }
    expect(hushes).toBeGreaterThanOrEqual(s.attackStarts.length);
    expect(s.attackStarts.length).toBeGreaterThan(3);
    expect(decoySeen).toBe(true);
  });
});

describe('the open mouth', () => {
  it(`gapes when she is within about ${MOUTH_OPEN_DISTANCE} m of the eyes, shut further off`, () => {
    const m = memberOf(withMember(createPack(1, V32), 'floor', { phase: 'loom', pos: { x: 0, y: 1.6, z: -3.2 }, wakeAt: 0 }), 'floor');
    expect(mouthOpenness({ ...m, pos: { x: 0, y: 1.6, z: -1.2 - 2 } }, HALL_START)).toBe(1);
    expect(mouthOpenness({ ...m, pos: { x: 0, y: 1.6, z: -1.2 - 4 } }, HALL_START)).toBe(0);
    expect(mouthOpenness({ ...m, phase: 'hide' }, HALL_START)).toBe(0);
  });
});

/**
 * A simple player: power 3, the beam on the one that matters most (the one tied, then the attacker,
 * then a weak one, then the nearest seen), walks up to a weak one and throws the rope.
 */
function simplePlayer(s: PackState, me: Point): { input: PackInput; me: Point; throwNow: boolean } {
  const seen = s.members.filter((m) => !['asleep', 'hide', 'vanish', 'captured', 'dust'].includes(m.phase));
  const pickOne =
    seen.find((m) => m.phase === 'bound') ??
    seen.find((m) => m.role === s.attacker) ??
    seen.find((m) => m.phase === 'weak') ??
    [...seen].sort((a, b) => Math.hypot(a.pos.x - me.x, a.pos.z - me.z) - Math.hypot(b.pos.x - me.x, b.pos.z - me.z))[0];
  let next = me;
  if (pickOne && pickOne.phase === 'weak') {
    const d = Math.hypot(pickOne.pos.x - me.x, pickOne.pos.z - me.z);
    if (d > 3) {
      const k = Math.min(1, (2.3 * DT) / d);
      next = resolveHall(me, { x: me.x + (pickOne.pos.x - me.x) * k, z: me.z + (pickOne.pos.z - me.z) * k });
    }
  }
  const f = pickOne ? { x: pickOne.pos.x - next.x, z: pickOne.pos.z - next.z } : NORTH;
  const input: PackInput = { player: next, facing: f, power: 3, lit: pickOne ? [pickOne.role] : [] };
  return { input, me: next, throwNow: !!pickOne && pickOne.phase === 'weak' };
}

describe('no soft lock', () => {
  it('for any seed, a player who keeps the light on them can always capture all three', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        let s = createPack(seed);
        let me: Point = HALL_START;
        for (let i = 0; i < 12000 && s.outcome === 'playing'; i++) {
          const p = simplePlayer(s, me);
          me = p.me;
          if (p.throwNow) s = throwLasso(s, p.input).state;
          s = stepPack(s, DT, p.input).state;
        }
        expect(s.outcome).toBe('won');
      }),
      { numRuns: 40 },
    );
  });
  it('ignores bad dt and bad positions', () => {
    const s = createPack(1);
    expect(stepPack(s, Number.NaN, DARK).state).toBe(s);
    expect(stepPack(s, -1, DARK).state).toBe(s);
    expect(stepPack(s, 0.1, { ...DARK, player: { x: Number.NaN, z: 0 } }).state).toBe(s);
  });
  it('in the dark with no light the run is eventually lost', () => {
    expect(run(createPack(9), 600, () => DARK).s.outcome).toBe('lost');
  });
});

// ---------------------------------------------------------------------------------------- v34
/** Every pontianak caught, the clock at 40 s: the start of the toyol's part of the run. */
function afterPontianak(seed: number, roles: readonly Role[] = IN_PLAY.map((p) => p.role)): PackState {
  const s = createPack(seed, roles);
  return { ...s, time: 40, members: s.members.map((m) => (kindOf(m.role) === 'pontianak' ? { ...m, phase: 'captured' as const } : m)) };
}
const TOYOLS: Role[] = ['toyolA', 'toyolB'];

describe('v34: the toyol come in after two pontianak', () => {
  it('both sleep while fewer than two pontianak are caught, for any seed and inputs', () => {
    fc.assert(
      fc.property(fc.integer(), fc.constantFrom(0, 1, 2, 3), (seed, power) => {
        let s = createPack(seed);
        s = { ...s, members: s.members.map((m) => (m.role === 'ceiling' ? { ...m, phase: 'captured' as const } : m)) };
        for (let i = 0; i < 1200 && s.outcome === 'playing'; i++) {
          s = stepPack(s, DT, { ...DARK, power: power as 0 | 1 | 2 | 3 }).state;
          s = { ...s, sanity: MAX_SANITY };
          for (const r of TOYOLS) expect(memberOf(s, r).phase).toBe('asleep');
        }
      }),
      { numRuns: 15 },
    );
  });
  it('they wake inside their windows counted from the second capture, then dart out of hiding', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        const s0 = afterPontianak(seed);
        const r = run(s0, 10, () => ({ ...DARK, power: 1 }));
        for (const role of TOYOLS) {
          const m = memberOf(r.s, role);
          const spec = specOf(role);
          expect(m.wakeAt - s0.time).toBeGreaterThanOrEqual(spec.wakeMin - DT);
          expect(m.wakeAt - s0.time).toBeLessThanOrEqual(spec.wakeMax + DT);
          expect(has(r.events, 'wake', role)).toBe(true);
        }
      }),
      { numRuns: 25 },
    );
  });
  it('a dust capture counts as caught for the toyol to come in', () => {
    const s = createPack(3);
    const dusted: PackState = { ...s, members: s.members.map((m) => (kindOf(m.role) === 'pontianak' ? { ...m, phase: 'dust' as const } : m)) };
    expect(pontianakDone(dusted)).toBe(2);
    const r = run(dusted, 8, () => ({ ...DARK, power: 1 }));
    expect(has(r.events, 'wake', 'toyolA')).toBe(true);
  });
  it('a toyol runs on the floor and leaps onto the furniture, low and fast', () => {
    let s = afterPontianak(4);
    const ys = new Set<number>();
    let fastest = 0;
    for (let i = 0; i < 1600 && s.outcome === 'playing'; i++) {
      const before = memberOf(s, 'toyolA').pos;
      s = { ...stepPack(s, DT, { ...DARK, power: 1 }).state, sanity: MAX_SANITY };
      const m = memberOf(s, 'toyolA');
      if (m.phase === 'roam') fastest = Math.max(fastest, Math.hypot(m.pos.x - before.x, m.pos.z - before.z) / DT);
      if (m.phase === 'perch') ys.add(Math.round(m.pos.y * 10));
      expect(m.pos.y).toBeLessThan(2);
    }
    expect(fastest).toBeGreaterThan(2.5);
    expect(ys.size).toBeGreaterThan(0); // crouched up on a piece of furniture at least once
    expect(TOPS.every((t) => t.y > TOYOL_Y)).toBe(true);
  });
});

describe('v34: the toyol attack by tricks, never by force', () => {
  /** A toyol right behind the player at the end of its wind-up. */
  function tricked(seed: number): { events: readonly PackEvent[]; s: PackState; before: PackState } {
    const p = HALL_START;
    const at = { x: p.x, y: TOYOL_Y, z: p.z + 0.7 };
    const s0 = afterPontianak(seed);
    const before: PackState = {
      ...withMember({ ...s0, members: s0.members.map((m) => (m.role === 'toyolA' ? m : { ...m, phase: 'captured' as const })) }, 'toyolA', {
        phase: 'windup',
        phaseTime: 0,
        pos: at,
        target: at,
        wakeAt: 0,
        seed,
      }),
      attacker: 'toyolA',
    };
    const r = run(before, specOf('toyolA').windup + 0.1, () => ({ ...DARK, power: 1 }));
    return { ...r, before };
  }
  it('every strike from behind is one of the tricks, and the light can never be the thing that is lost', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 80; seed++) {
      const { events, s, before } = tricked(seed);
      const t = events.find((e) => ['steal', 'lightOut', 'tug', 'giggle'].includes(e.type));
      expect(t).toBeDefined();
      if (!t) continue;
      seen.add(t.type);
      expect(s.outcome).toBe('playing');
      expect(s.life).toBeGreaterThan(0);
      expect(s.sanity).toBeLessThan(before.sanity);
      if (t.type === 'steal') expect(s.battery).toBeLessThanOrEqual(before.battery - STEAL_AMOUNT + 1);
      if (t.type === 'lightOut') {
        expect(lightWorks(s)).toBe(false);
        const back = run(s, TOYOL_LIGHT_OUT + 0.1, () => ({ ...DARK, power: 1 })).s;
        expect(lightWorks(back)).toBe(true); // the light comes back by itself
      }
      expect(memberOf(s, 'toyolA').phase).toBe('retreat'); // it scampers off
    }
    expect([...seen].sort()).toEqual(['giggle', 'lightOut', 'steal', 'tug']);
  });
  it('power 2 in the beam drives it back during the wind-up', () => {
    const at = { x: 0, y: TOYOL_Y, z: -2 };
    const s = { ...withMember(afterPontianak(1), 'toyolA', { phase: 'windup', phaseTime: 0, pos: at, target: at, wakeAt: 0 }), attacker: 'toyolA' as Role };
    const r = run(s, 0.3, () => ({ player: HALL_START, facing: NORTH, power: 2, lit: ['toyolA'] }));
    expect(has(r.events, 'repelled', 'toyolA')).toBe(true);
  });
  it('a flat battery comes back by itself: the light is out at most a few seconds, never for good', () => {
    const s = { ...afterPontianak(2), battery: STEAL_AMOUNT - 1 };
    const flat = { ...s, battery: 0, drained: true };
    expect(lightWorks(flat)).toBe(false);
    const back = run(flat, BATTERY_RELIGHT / BATTERY_RECHARGE + 0.1, () => DARK);
    expect(has(back.events, 'batteryBack')).toBe(true);
    expect(lightWorks(back.s)).toBe(true);
  });
  it('for any seed and inputs: battery in range, never two attackers, and the light is never out for long', () => {
    const longest = BATTERY_RELIGHT / BATTERY_RECHARGE + TOYOL_LIGHT_OUT + FLICKER_SECONDS + 0.2;
    fc.assert(
      fc.property(
        fc.integer(),
        fc.array(
          fc.record({
            x: fc.double({ min: -6.5, max: 6.5, noNaN: true }),
            z: fc.double({ min: -13.5, max: -0.5, noNaN: true }),
            power: fc.constantFrom(0, 1, 2, 3),
            lit: fc.subarray(ALL as Role[]),
            sweets: fc.boolean(),
          }),
          { minLength: 1, maxLength: 60 },
        ),
        (seed, inputs) => {
          // Every row (v36: the orang minyak too, once the toyol are caught), so the shared slot is tested.
          let s = afterPontianak(seed, ALL);
          let dark = 0;
          for (let i = 0; i < 2400 && s.outcome === 'playing'; i++) {
            const st = inputs[Math.floor(i / 40) % inputs.length];
            if (!st) break;
            const input: PackInput = { player: { x: st.x, z: st.z }, facing: NORTH, power: st.power as 0 | 1 | 2 | 3, lit: st.lit };
            if (st.sweets) s = placeSweets(s, input).state;
            s = { ...stepPack(s, DT, input).state, sanity: Math.max(s.sanity, 30) };
            expect(attackersNow(s)).toBeLessThanOrEqual(1);
            expect(s.battery).toBeGreaterThanOrEqual(0);
            expect(s.battery).toBeLessThanOrEqual(BATTERY_MAX);
            dark = lightWorks(s) ? 0 : dark + DT;
            expect(dark).toBeLessThanOrEqual(longest);
            for (const m of s.members) expect([m.pos.x, m.pos.y, m.pos.z].every(Number.isFinite)).toBe(true);
          }
          for (let i = 1; i < s.attackStarts.length; i++) {
            expect((s.attackStarts[i] ?? 0) - (s.attackStarts[i - 1] ?? 0)).toBeGreaterThanOrEqual(ATTACK_GAP_MIN);
          }
        },
      ),
      { numRuns: 25 },
    );
  });
});

describe('v34: sweets lure a toyol', () => {
  const ahead = (s: PackState) => placeSweets(s, { player: HALL_START, facing: NORTH });
  it('cannot be set down before a toyol is about, and only one handful at a time', () => {
    expect(ahead(createPack(1)).result).toBe('notYet');
    const s = run(afterPontianak(1), 8, () => DARK).s;
    const a = ahead(s);
    expect(a.result).toBe('placed');
    expect(a.state.sweets?.z).toBeCloseTo(HALL_START.z - SWEETS_AHEAD, 5);
    expect(ahead(a.state).result).toBe('already');
  });
  it('a toyol comes, stops and eats; eating, it weakens faster in the beam; then the sweets are gone', () => {
    const s = run(afterPontianak(6), 8, () => DARK).s;
    let st = ahead({ ...s, attacker: null, pending: null, nextAttackAt: 1e9 }).state;
    const ev: PackEvent[] = [];
    let eater: Role | null = null;
    for (let i = 0; i < 400 && !eater; i++) {
      const r = stepPack(st, DT, DARK);
      st = { ...r.state, nextAttackAt: 1e9 };
      ev.push(...r.events);
      eater = st.members.find((m) => m.phase === 'eat')?.role ?? null;
    }
    expect(has(ev, 'lured')).toBe(true);
    if (!eater) throw new Error('no toyol came to eat');
    const m = memberOf(st, eater);
    expect(Math.hypot(m.pos.x - (st.sweets?.x ?? 0), m.pos.z - (st.sweets?.z ?? 0))).toBeLessThan(0.05);
    // In the beam at power 1 while eating: weaker after 2 s by EAT_WEAKEN times the normal rate.
    const lit = run(st, 2, () => ({ ...DARK, power: 1, lit: [eater as Role] })).s;
    expect(memberOf(lit, eater).weakness - m.weakness).toBeGreaterThan(2 * WEAKEN_RATE[1] * (EAT_WEAKEN - 0.3));
    // Left alone, it finishes the sweets and runs off.
    const done = run(st, EAT_SECONDS + 0.5, () => DARK);
    expect(has(done.events, 'ate', eater)).toBe(true);
    expect(done.s.sweets).toBeNull();
  });
  it('an eating toyol is never chosen to attack', () => {
    const s = run(afterPontianak(7), 8, () => DARK).s;
    let st = ahead(s).state;
    for (let i = 0; i < 600; i++) {
      st = { ...stepPack(st, DT, DARK).state, sanity: MAX_SANITY };
      const eating = st.members.find((m) => m.phase === 'eat');
      if (eating) expect(st.attacker).not.toBe(eating.role);
    }
  });
});

describe('v34: one way to catch every ghost: the bottle (100) or dust (50)', () => {
  const at = { x: 0, y: 1.8, z: -4 };
  for (const role of ['chandelier', 'toyolA'] as Role[]) {
    const weak = () => {
      const base = role === 'toyolA' ? afterPontianak(2) : createPack(2);
      return { ...withMember(base, role, { phase: 'weak', phaseTime: 0, pos: at, target: at, weakness: 1, wakeAt: 0 }), flickerUntil: 0 };
    };
    it(`${role}: power 3 held on her while weak turns her to dust, ${DUST_POINTS} points`, () => {
      const r = run(weak(), DUST_SECONDS + 0.1, () => ({ player: HALL_START, facing: NORTH, power: 3, lit: [role] }));
      expect(has(r.events, 'dusted', role)).toBe(true);
      expect(memberOf(r.s, role).phase).toBe('dust');
      expect(r.s.score).toBe(DUST_POINTS);
    });
    it(`${role}: the rope pulls her into a bottle, ${CAPTURE_POINTS} points; power 2 never makes dust`, () => {
      const beam: PackInput = { player: HALL_START, facing: NORTH, power: 2, lit: [role] };
      const r = run(throwLasso(weak(), beam).state, BIND_SECONDS + 0.2, () => beam);
      expect(memberOf(r.s, role).phase).toBe('captured');
      expect(r.s.score).toBe(CAPTURE_POINTS);
      const two = run(weak(), WEAK_SECONDS - 0.5, () => beam);
      expect(has(two.events, 'dusted')).toBe(false);
    });
  }
});

describe('v34: no soft lock with the toyol', () => {
  it('for any seed, a player who only uses the light (dust, no rope) catches every ghost', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        let s = createPack(seed);
        let me: Point = HALL_START;
        for (let i = 0; i < 14000 && s.outcome === 'playing'; i++) {
          const p = simplePlayer(s, me);
          me = p.me;
          s = stepPack(s, DT, p.input).state;
        }
        expect(s.outcome).toBe('won');
        expect(s.members.every((m) => m.phase === 'dust')).toBe(true);
      }),
      { numRuns: 25 },
    );
  });
  it('for any seed, a player who sets sweets and uses the rope catches every ghost, in bottles', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        let s = createPack(seed);
        let me: Point = HALL_START;
        for (let i = 0; i < 14000 && s.outcome === 'playing'; i++) {
          const p = simplePlayer(s, me);
          me = p.me;
          if (!s.sweets) s = placeSweets(s, p.input).state;
          // Power 2 once one is weak, so she goes into a bottle and not to dust.
          const input: PackInput = p.throwNow ? { ...p.input, power: 2 } : p.input;
          if (p.throwNow) s = throwLasso(s, input).state;
          s = stepPack(s, DT, s.members.some((m) => m.phase === 'bound') ? { ...input, power: 2 } : input).state;
        }
        expect(s.outcome).toBe('won');
        expect(s.score).toBe(CAPTURE_POINTS * s.members.length);
      }),
      { numRuns: 25 },
    );
  });
});

// ---------------------------------------------------------------------------------------- v36
const LEVEL_IDS: readonly Level[] = [1, 2, 3];
const OILS: Role[] = ['oilA', 'oilB'];
/** Every pontianak and toyol caught: the start of the orang minyak's part of a level 2 run. */
function afterToyol(seed: number, level: Level = 2): PackState {
  const s = createPack(seed, undefined, level);
  return { ...s, time: 80, members: s.members.map((m) => (kindOf(m.role) === 'orangMinyak' ? m : { ...m, phase: 'captured' as const })) };
}
/** The biggest strike in the table: no single one may take a full life. */
const MAX_HIT = Math.max(...PACK.map((p) => Math.max(p.damage, p.lungeDamage)));

describe('v36: levels 1 to 3', () => {
  it('level 1 is v34; level 2 brings back the floor pontianak and adds two orang minyak; level 3 hunts the same rows', () => {
    expect(rolesFor(1)).toEqual(['ceiling', 'chandelier', 'toyolA', 'toyolB']);
    expect(rolesFor(2)).toEqual(['ceiling', 'chandelier', 'floor', 'toyolA', 'toyolB', 'oilA', 'oilB']);
    expect(rolesFor(3)).toEqual(rolesFor(2));
    expect(createPack(1).members.map((m) => m.role)).toEqual(rolesFor(1));
    expect(createPack(1, undefined, 2).level).toBe(2);
  });
  it('level 3 is faster, wakes sooner and drains sanity faster', () => {
    const l2 = levelSpec(2);
    const l3 = levelSpec(3);
    expect(l3.speed).toBeGreaterThan(l2.speed);
    expect(l3.wake).toBeLessThan(l2.wake);
    expect(l3.drain).toBeGreaterThan(l2.drain);
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        const a = createPack(seed, undefined, 2);
        const b = createPack(seed, undefined, 3);
        a.members.forEach((m, i) => expect(b.members[i]?.wakeIn ?? 0).toBeLessThan(m.wakeIn));
      }),
      { numRuns: 30 },
    );
    // v45: 50 s, not 30, because the wake windows start 20 s later.
    const dark2 = sanityRate(run(createPack(1, undefined, 2), 50, () => DARK).s, { player: { x: 6, z: -1 }, power: 0 });
    const dark3 = sanityRate(run(createPack(1, undefined, 3), 50, () => DARK).s, { player: { x: 6, z: -1 }, power: 0 });
    expect(dark3).toBeLessThan(dark2);
    expect(LEVELS.map((l) => l.level)).toEqual([1, 2, 3]);
  });
  for (const level of LEVEL_IDS) {
    it(`level ${level}: for any seed and inputs, never two attackers, attacks apart, life in range and no strike takes it all`, () => {
      fc.assert(
        fc.property(
          fc.integer(),
          fc.array(
            fc.record({
              x: fc.double({ min: -6.5, max: 6.5, noNaN: true }),
              z: fc.double({ min: -13.5, max: -0.5, noNaN: true }),
              power: fc.constantFrom(0, 1, 2, 3),
              lit: fc.subarray(ALL as Role[]),
            }),
            { minLength: 1, maxLength: 60 },
          ),
          fc.boolean(),
          (seed, inputs, late) => {
            // Half the runs start with the pontianak and the toyol caught, so the orang minyak hunt too.
            let s = late && level > 1 ? afterToyol(seed, level) : createPack(seed, undefined, level);
            let lastHurt = -1e9;
            for (let i = 0; i < 2400 && s.outcome === 'playing'; i++) {
              const st = inputs[Math.floor(i / 40) % inputs.length];
              if (!st) break;
              const before = s.life;
              s = { ...stepPack(s, DT, { player: { x: st.x, z: st.z }, facing: NORTH, power: st.power as 0 | 1 | 2 | 3, lit: st.lit }).state };
              expect(attackersNow(s)).toBeLessThanOrEqual(1);
              expect(s.life).toBeGreaterThanOrEqual(0);
              expect(s.life).toBeLessThanOrEqual(LIFE_MAX);
              if (s.life < before - 1e-9) {
                expect(before - s.life).toBeLessThanOrEqual(MAX_HIT);
                expect(s.time - lastHurt).toBeGreaterThanOrEqual(HURT_SECONDS - 1e-9);
                lastHurt = s.time;
              }
              s = { ...s, sanity: Math.max(s.sanity, 30) };
            }
            for (let i = 1; i < s.attackStarts.length; i++) {
              expect((s.attackStarts[i] ?? 0) - (s.attackStarts[i - 1] ?? 0)).toBeGreaterThanOrEqual(ATTACK_GAP_MIN);
            }
          },
        ),
        { numRuns: 15 },
      );
    });
    it(`level ${level}: no soft lock, a simple player catches every ghost for any seed`, () => {
      fc.assert(
        fc.property(fc.integer(), (seed) => {
          let s = createPack(seed, undefined, level);
          let me: Point = HALL_START;
          for (let i = 0; i < 30000 && s.outcome === 'playing'; i++) {
            const p = simplePlayer(s, me);
            me = p.me;
            if (p.throwNow) s = throwLasso(s, p.input).state;
            s = stepPack(s, DT, p.input).state;
          }
          expect(s.outcome).toBe('won');
          expect(s.members.length).toBe(rolesFor(level).length);
        }),
        { numRuns: 12 },
      );
    });
  }
});

describe('v36: the orang minyak', () => {
  it('owner, v36: the toyol come after two pontianak (the third still hunts), the orang minyak after one toyol', () => {
    let s = createPack(5, undefined, 2);
    let n = 0;
    s = { ...s, members: s.members.map((m) => (kindOf(m.role) === 'pontianak' && n++ < 2 ? { ...m, phase: 'captured' as const } : m)) };
    const r = run(s, 8, () => ({ ...DARK, power: 1 }));
    expect(has(r.events, 'wake', 'toyolA')).toBe(true);
    expect(memberOf(r.s, 'oilA').phase).toBe('asleep');
    const one = { ...r.s, sanity: MAX_SANITY, members: r.s.members.map((m) => (m.role === 'toyolA' ? { ...m, phase: 'captured' as const } : m)) };
    const r2 = run(one, 10, () => ({ ...DARK, power: 1 }));
    expect(has(r2.events, 'wake', 'oilA')).toBe(true);
  });
  it('both sleep while no toyol is caught, then wake inside their windows', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        let s = createPack(seed, undefined, 2);
        s = { ...s, members: s.members.map((m) => (kindOf(m.role) === 'pontianak' ? { ...m, phase: 'captured' as const } : m)) };
        for (let i = 0; i < 600; i++) {
          s = { ...stepPack(s, DT, { ...DARK, power: 1 }).state, sanity: MAX_SANITY, life: LIFE_MAX };
          for (const r of OILS) expect(memberOf(s, r).phase).toBe('asleep');
        }
        const s0 = afterToyol(seed);
        expect(allDone(s0.members, 'toyol')).toBe(true);
        const r = run(s0, 10, () => ({ ...DARK, power: 1 }));
        for (const role of OILS) {
          const spec = specOf(role);
          expect(memberOf(r.s, role).wakeAt - s0.time).toBeGreaterThanOrEqual(spec.wakeMin - DT);
          expect(memberOf(r.s, role).wakeAt - s0.time).toBeLessThanOrEqual(spec.wakeMax + DT);
          expect(has(r.events, 'wake', role)).toBe(true);
        }
      }),
      { numRuns: 10 },
    );
  });
  it('it clings to the side walls or lies flat on the boards, and never cuts through the air', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        let s = afterToyol(seed);
        let onWalls = 0;
        for (let i = 0; i < 2400; i++) {
          s = { ...stepPack(s, DT, { ...DARK, power: 1 }).state, sanity: MAX_SANITY, life: LIFE_MAX };
          for (const role of OILS) {
            const m = memberOf(s, role);
            if (m.phase === 'asleep') continue;
            expect(onWall(m.pos) || Math.abs(m.pos.y - OIL_FLOOR_Y) < 1e-6).toBe(true);
            if (onWall(m.pos)) onWalls++;
          }
        }
        expect(onWalls).toBeGreaterThan(0);
      }),
      { numRuns: 10 },
    );
  });
  it('it slides over the boards at you and grabs: it takes life, not the run; power 2 drives it back', () => {
    const at = { x: 0, y: OIL_FLOOR_Y, z: HALL_START.z - 2.8 };
    const s = { ...withMember(afterToyol(3), 'oilA', { phase: 'windup', phaseTime: 0, pos: at, target: at, wakeAt: 0 }), attacker: 'oilA' as Role };
    const r = run(s, 3, () => ({ ...DARK, power: 1 }));
    expect(has(r.events, 'attack', 'oilA')).toBe(true);
    expect(has(r.events, 'hurt')).toBe(true);
    expect(r.s.life).toBe(LIFE_MAX - specOf('oilA').damage);
    expect(r.s.outcome).toBe('playing');
    const back = run(s, 0.3, () => ({ player: HALL_START, facing: NORTH, power: 2, lit: ['oilA'] }));
    expect(has(back.events, 'repelled', 'oilA')).toBe(true);
  });
  it('it is caught the same way: weak, then the rope into a bottle (100) or power 3 to dust (50)', () => {
    const at = { x: 0, y: OIL_FLOOR_Y, z: -4 };
    const weak = () => ({ ...withMember(afterToyol(2), 'oilA', { phase: 'weak', phaseTime: 0, pos: at, target: at, weakness: 1, wakeAt: 0 }), flickerUntil: 0 });
    const beam: PackInput = { player: HALL_START, facing: NORTH, power: 2, lit: ['oilA'] };
    const bottle = run(throwLasso(weak(), beam).state, BIND_SECONDS + 0.2, () => beam);
    expect(memberOf(bottle.s, 'oilA').phase).toBe('captured');
    expect(bottle.s.score).toBe(CAPTURE_POINTS);
    const dust = run(weak(), DUST_SECONDS + 0.1, () => ({ ...beam, power: 3 }));
    expect(memberOf(dust.s, 'oilA').phase).toBe('dust');
    expect(dust.s.score).toBe(DUST_POINTS);
  });
});

describe('v36: life', () => {
  const lungeAt = (life: number): PackState => {
    const at = { x: HALL_START.x, y: EYE_LEVEL, z: HALL_START.z - 1.2 };
    return { ...withMember(createPack(1), 'chandelier', { phase: 'attack', phaseTime: 0, pos: at, target: at, wakeAt: 0, strikes: 2 }), attacker: 'chandelier', life };
  };
  const EYE_LEVEL = 1.6;
  it('no single strike in the table can take a full life', () => {
    expect(MAX_HIT).toBeLessThan(LIFE_MAX);
    expect(LUNGE_DAMAGE).toBe(35);
  });
  it('the chandelier lunge no longer ends the run: it takes LUNGE_DAMAGE life', () => {
    const r = run(lungeAt(LIFE_MAX), 1, () => ({ ...DARK, power: 1 }));
    expect(has(r.events, 'hit', 'chandelier')).toBe(true);
    expect(r.s.outcome).toBe('playing');
    expect(r.s.life).toBe(LIFE_MAX - LUNGE_DAMAGE);
    expect(r.s.hurtUntil).toBeCloseTo(r.s.time - (r.s.time - r.s.hurtUntil), 6);
  });
  it(`after a strike, ${HURT_SECONDS} s in which nothing can hurt you again`, () => {
    const hit = run(lungeAt(LIFE_MAX), 1, () => DARK).s;
    const again = run({ ...lungeAt(hit.life), time: hit.time, hurtUntil: hit.hurtUntil }, 1, () => DARK).s;
    expect(again.life).toBe(hit.life);
    const later = run({ ...lungeAt(hit.life), time: hit.hurtUntil + 0.01, hurtUntil: hit.hurtUntil }, 1, () => DARK).s;
    expect(later.life).toBe(hit.life - LUNGE_DAMAGE);
  });
  it('lose only when life or sanity reaches 0', () => {
    const r = run(lungeAt(LUNGE_DAMAGE - 1), 1, () => DARK);
    expect(r.s.outcome).toBe('lost');
    expect(r.s.lostBy).toBe('life');
    expect(has(r.events, 'lifeOut')).toBe(true);
  });
  it('life comes back slowly with the light on and nothing near, not in the dark', () => {
    const base = withMember(run(createPack(1), 1, () => DARK).s, 'ceiling', { phase: 'perch', pos: { x: 6, y: CEILING_Y, z: -13 }, wakeAt: 0, stay: 99 });
    const s = { ...base, life: 50, hurtUntil: 0 };
    const lit = run(s, 4, () => ({ player: HALL_START, facing: NORTH, power: 1, lit: [] })).s;
    expect(lit.life).toBeCloseTo(50 + 4 * LIFE_REGEN, 0);
    expect(run(s, 4, () => DARK).s.life).toBe(50);
  });
});

// ---------------------------------------------------------------------------------------- v44
describe('v44, v45: time to look round the hall before the first ghost', () => {
  it(`no ghost wakes in the first ${FIRST_WAKE_MIN} s and the first wakes within 2 s after that, at every level, for any seed`, () => {
    for (const p of PACK) if (p.afterKind === null) expect(p.wakeMin).toBeGreaterThanOrEqual(FIRST_WAKE_MIN);
    fc.assert(
      fc.property(fc.integer(), fc.constantFrom(...LEVEL_IDS), (seed, level) => {
        const s = createPack(seed, undefined, level);
        const first = Math.min(...s.members.map((m) => m.wakeAt));
        expect(first).toBeGreaterThanOrEqual(FIRST_WAKE_MIN);
        expect(first).toBeLessThanOrEqual(FIRST_WAKE_MIN + 2);
        // Before then nothing moves, nothing goes quiet for an attack and nothing strikes.
        const r = run(s, FIRST_WAKE_MIN - 0.1, () => DARK);
        expect(r.s.members.every((m) => m.phase === 'asleep')).toBe(true);
        for (const type of ['wake', 'hush', 'attack', 'strike', 'hit', 'hurt'] as const) expect(has(r.events, type)).toBe(false);
      }),
      { numRuns: 60 },
    );
  });
});
