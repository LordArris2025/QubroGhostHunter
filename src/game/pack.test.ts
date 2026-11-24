import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  ATTACK_GAP_MIN,
  attackersNow,
  BIND_SECONDS,
  chandelierLoad,
  createPack,
  FLICKER_SECONDS,
  HIDES,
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
import { CEILING_Y, MAX_SANITY } from './pontianak';
import type { Point } from './outside';

const NORTH: Point = { x: 0, z: -1 };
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
  it('has the three roles, each with its own wake time and speed', () => {
    expect(PACK.map((p) => p.role)).toEqual(['ceiling', 'chandelier', 'floor']);
    for (const p of PACK) {
      expect(p.wakeMin).toBeLessThan(p.wakeMax);
      expect(p.speed).toBeGreaterThan(0);
    }
  });
  it('each one wakes inside her own window, for any seed', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        const s = createPack(seed);
        for (const m of s.members) {
          const spec = PACK.find((p) => p.role === m.role);
          expect(m.wakeAt).toBeGreaterThanOrEqual(spec?.wakeMin ?? 0);
          expect(m.wakeAt).toBeLessThanOrEqual(spec?.wakeMax ?? 0);
        }
      }),
      { numRuns: 50 },
    );
  });
  it('after waking: the ceiling one is on the ceiling, the chandelier one perches, the floor one is low', () => {
    const lit: Role[] = [];
    const r = run(createPack(3), 32, () => ({ ...DARK, power: 1, lit }));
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
    const s = withMember(createPack(1), 'floor', { phase: 'hide', pos: at, target: at, stay: 99, wakeAt: 0 });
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
    let s = createPack(2);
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
  it('the run is won only when all of them are captured', () => {
    let s = run(createPack(5), 30, () => ({ ...DARK, power: 1 })).s;
    s = { ...s, members: s.members.map((m) => (m.role === 'floor' ? m : { ...m, phase: 'captured' as const })) };
    expect(s.outcome).toBe('playing');
    s = { ...s, members: s.members.map((m) => (m.role === 'floor' ? { ...m, phase: 'weak' as const, phaseTime: 0, pos: at, target: at, weakness: 1 } : m)) };
    const input: PackInput = { ...beam, lit: ['floor'] };
    const r = run(throwLasso(s, input).state, BIND_SECONDS + 0.2, () => input);
    expect(r.s.outcome).toBe('won');
    expect(has(r.events, 'won')).toBe(true);
  });
});

describe('scenes of fear', () => {
  it('the light dies, and when it comes back she is right in front', () => {
    const s0 = run(createPack(8), 30, () => ({ ...DARK, power: 1 })).s;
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
    const m = memberOf(withMember(createPack(1), 'floor', { phase: 'loom', pos: { x: 0, y: 1.6, z: -3.2 }, wakeAt: 0 }), 'floor');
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
  const seen = s.members.filter((m) => !['asleep', 'hide', 'vanish', 'captured'].includes(m.phase));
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
