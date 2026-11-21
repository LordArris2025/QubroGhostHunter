import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createRng, pick } from './rng';

describe('rng', () => {
  it('gives the same sequence for the same seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    expect([a.next(), a.next(), a.next()]).toEqual([b.next(), b.next(), b.next()]);
  });

  it('gives different sequences for different seeds', () => {
    expect(createRng(1).next()).not.toBe(createRng(2).next());
  });

  it('always returns values in [0, 1)', () => {
    fc.assert(
      fc.property(fc.integer(), (seed) => {
        const rng = createRng(seed);
        for (let i = 0; i < 20; i++) {
          const v = rng.next();
          if (v < 0 || v >= 1) return false;
        }
        return true;
      }),
    );
  });

  it('pick returns a member and throws on empty input', () => {
    fc.assert(
      fc.property(fc.integer(), fc.array(fc.integer(), { minLength: 1 }), (seed, items) => {
        return items.includes(pick(createRng(seed), items));
      }),
    );
    expect(() => pick(createRng(1), [])).toThrow();
  });
});
