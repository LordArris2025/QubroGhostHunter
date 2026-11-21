import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { MAX_SANITY, sanityRate, stepSanity } from './sanity';

describe('sanity', () => {
  it('drains in the dark', () => {
    expect(sanityRate({ lit: false, hasLantern: false, ghostDistance: 5 })).toBeLessThan(0);
  });

  it('restores in the light when the ghost is far', () => {
    expect(sanityRate({ lit: true, hasLantern: false, ghostDistance: 3 })).toBeGreaterThan(0);
  });

  it('lantern counts as light', () => {
    expect(sanityRate({ lit: false, hasLantern: true, ghostDistance: 3 })).toBeGreaterThan(0);
  });

  it('drains faster when the ghost is in the room than when adjacent', () => {
    const same = sanityRate({ lit: true, hasLantern: false, ghostDistance: 0 });
    const adj = sanityRate({ lit: true, hasLantern: false, ghostDistance: 1 });
    expect(same).toBeLessThan(adj);
    expect(adj).toBeLessThan(0);
  });

  it('clamps to 0..100', () => {
    expect(stepSanity(99.9, 100, { lit: true, hasLantern: false, ghostDistance: 4 })).toBe(
      MAX_SANITY,
    );
    expect(stepSanity(0.1, 100, { lit: false, hasLantern: false, ghostDistance: 0 })).toBe(0);
  });

  it('stays within 0..100 for any input', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 100, noNaN: true }),
        fc.double({ min: 0, max: 1e6, noNaN: true }),
        fc.boolean(),
        fc.boolean(),
        fc.integer({ min: 0, max: 6 }),
        (s, dt, lit, hasLantern, ghostDistance) => {
          const next = stepSanity(s, dt, { lit, hasLantern, ghostDistance });
          return next >= 0 && next <= MAX_SANITY;
        },
      ),
    );
  });
});
