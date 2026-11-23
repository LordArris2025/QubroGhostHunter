import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  CEILING_Y,
  createPontianak,
  cryCaption,
  cryLoudness,
  laughCaption,
  MAX_SANITY,
  stepPontianak,
  TONGUE_DAMAGE,
  useElectric,
  WAKE_MAX,
  WAKE_MIN,
  type PontianakEvent,
  type PontianakInput,
  type PontianakState,
} from './pontianak';
import { HALL_START, TABLE } from './hall';
const DARK: PontianakInput = { player: HALL_START, power: 0, lit: false };
function run(s: PontianakState, seconds: number, input: (s: PontianakState) => PontianakInput, dt = 0.05) {
  const events: PontianakEvent[] = [];
  for (let t = 0; t < seconds && s.outcome === 'playing'; t += dt) {
    const r = stepPontianak(s, dt, input(s));
    s = r.state;
    events.push(...r.events);
  }
  return { s, events };
}
/** The beam follows her (the player keeps the light on her). */
const beamOn = (power: 1 | 2 | 3) => (): PontianakInput => ({ player: HALL_START, power, lit: true });
describe('pontianak wakes', () => {
  it('wakes between 10 and 20 seconds, for any seed', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        const s = createPontianak(seed);
        expect(s.wakeAt).toBeGreaterThanOrEqual(WAKE_MIN);
        expect(s.wakeAt).toBeLessThanOrEqual(WAKE_MAX);
        const before = run(s, WAKE_MIN - 0.5, () => DARK).s;
        expect(before.phase).toBe('asleep');
        expect(before.sanity).toBe(MAX_SANITY);
        const after = run(s, WAKE_MAX + 0.5, () => DARK);
        expect(after.events).toContain('wake');
      }),
      { numRuns: 30 },
    );
  });
  it('crawls on the ceiling or flies after waking', () => {
    const r = run(createPontianak(3), WAKE_MAX + 1, () => DARK);
    expect(['crawl', 'fly']).toContain(r.s.phase);
    if (r.s.phase === 'crawl') expect(r.s.target.y).toBe(CEILING_Y);
  });
});
describe('attacks', () => {
  it('drops from the chandelier and strikes with the tongue, hurting sanity when near', () => {
    const near: PontianakInput = { player: { x: TABLE.x, z: TABLE.z + 1.5 }, power: 1, lit: false };
    const r = run(createPontianak(5), 90, () => near);
    expect(r.events).toContain('tongueStrike');
    expect(r.events).toContain('tongueHit');
  });
  it('a tongue hit removes TONGUE_DAMAGE sanity', () => {
    let s = createPontianak(5);
    const near: PontianakInput = { player: { x: TABLE.x, z: TABLE.z + 1.5 }, power: 1, lit: false };
    for (let i = 0; i < 4000; i++) {
      const before = s.sanity;
      const r = stepPontianak(s, 0.05, near);
      if (r.events.includes('tongueHit')) {
        expect(before - r.state.sanity).toBeGreaterThanOrEqual(TONGUE_DAMAGE - 0.5);
        return;
      }
      s = r.state;
    }
    throw new Error('no tongue hit');
  });
  it('in the dark with no light, the run is eventually lost', () => {
    const r = run(createPontianak(9), 400, () => DARK);
    expect(r.s.outcome).toBe('lost');
  });
  it('bright light (power 3) drives her back from a strike', () => {
    let s = createPontianak(2);
    // Let her reach the tongue phase in the dark, then shine power 3 on her.
    for (let i = 0; i < 6000 && s.phase !== 'tongue'; i++) s = stepPontianak(s, 0.05, DARK).state;
    expect(s.phase).toBe('tongue');
    const r = stepPontianak(s, 0.05, { player: HALL_START, power: 3, lit: true });
    expect(r.events).toContain('repelled');
    expect(r.state.phase).toBe('retreat');
  });
});
describe('electric capture (win)', () => {
  it('is refused while she is strong', () => {
    const s = run(createPontianak(1), WAKE_MAX + 1, () => DARK).s;
    expect(useElectric(s, beamOn(1)()).result).toBe('tooStrong');
  });
  it('the lamp weakens her and electric captures her: the run is won', () => {
    const r = run(createPontianak(4), 200, beamOn(2));
    expect(r.events).toContain('weak');
    let s = r.s;
    if (s.phase !== 'weak') {
      for (let i = 0; i < 4000 && s.phase !== 'weak'; i++) s = stepPontianak(s, 0.05, beamOn(2)()).state;
    }
    const e = useElectric(s, beamOn(2)());
    expect(e.result).toBe('captured');
    expect(e.state.outcome).toBe('won');
  });
});
describe('no soft lock', () => {
  it('for any seed, keeping power 2 or 3 on her always makes her weak in time', () => {
    fc.assert(
      fc.property(fc.integer(), fc.constantFrom(2, 3) as fc.Arbitrary<2 | 3>, (seed, power) => {
        let s = createPontianak(seed);
        let weak = false;
        for (let i = 0; i < 8000 && !weak && s.outcome === 'playing'; i++) {
          const r = stepPontianak(s, 0.05, beamOn(power)());
          s = r.state;
          weak = s.phase === 'weak';
        }
        expect(weak).toBe(true);
        // The player walks within reach (she hangs inside the hall, so a spot within 7 m is always walkable).
        const close: PontianakInput = { player: { x: s.pos.x * 0.5, z: -1 + (s.pos.z + 1) * 0.5 }, power, lit: true };
        expect(useElectric(s, close).state.outcome).toBe('won');
      }),
      { numRuns: 40 },
    );
  });
  it('after weak she recovers and roams again if not captured', () => {
    let s = createPontianak(6);
    for (let i = 0; i < 8000 && s.phase !== 'weak'; i++) s = stepPontianak(s, 0.05, beamOn(3)()).state;
    const r = run(s, 12, () => DARK);
    expect(r.events).toContain('recovered');
  });
  it('sanity stays in 0..100 and the state stays finite for any inputs', () => {
    fc.assert(
      fc.property(
        fc.integer(),
        fc.array(fc.record({ x: fc.double({ min: -7, max: 7, noNaN: true }), z: fc.double({ min: -14, max: 0, noNaN: true }), power: fc.constantFrom(0, 1, 2, 3), lit: fc.boolean() }), { minLength: 1, maxLength: 300 }),
        (seed, steps) => {
          let s = createPontianak(seed);
          for (const st of steps) {
            s = stepPontianak(s, 0.1, { player: { x: st.x, z: st.z }, power: st.power as 0 | 1 | 2 | 3, lit: st.lit }).state;
            expect(s.sanity).toBeGreaterThanOrEqual(0);
            expect(s.sanity).toBeLessThanOrEqual(MAX_SANITY);
            expect([s.pos.x, s.pos.y, s.pos.z].every(Number.isFinite)).toBe(true);
          }
        },
      ),
      { numRuns: 40 },
    );
  });
  it('ignores bad dt and bad positions', () => {
    const s = createPontianak(1);
    expect(stepPontianak(s, Number.NaN, DARK).state).toBe(s);
    expect(stepPontianak(s, -1, DARK).state).toBe(s);
    expect(stepPontianak(s, 0.1, { ...DARK, player: { x: Number.NaN, z: 0 } }).state).toBe(s);
  });
});
describe('inverted cry', () => {
  it('is quieter when she is nearer', () => {
    const s = { ...createPontianak(1), pos: { x: 0, y: 3, z: -7 } };
    expect(cryLoudness(s, { x: 0, z: -7.5 })).toBeLessThan(cryLoudness(s, { x: 0, z: -1 }));
    expect(cryCaption(s, { x: 0, z: -7.5 })).toMatch(/faint/);
    expect(cryCaption(s, { x: 6, z: -0.5 })).toMatch(/far|thin/);
    expect(laughCaption(s, { x: 0, z: -7.5 })).toMatch(/close/);
    expect(laughCaption(s, { x: 6.5, z: -0.3 })).toMatch(/mengilai|shrill/);
  });
});
