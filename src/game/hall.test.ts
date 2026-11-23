import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  canReadNotebook,
  createHall,
  HALL_BACK_Z,
  HALL_HALF_WIDTH,
  HALL_START,
  hallSignal,
  isWalkableHall,
  NOTEBOOK,
  NOTEBOOK_TEXT,
  OBSTACLES,
  readNotebook,
  resolveHall,
  stepHall,
  TABLE,
} from './hall';

describe('hall walkable area', () => {
  it('starts on walkable floor', () => {
    expect(isWalkableHall(HALL_START.x, HALL_START.z)).toBe(true);
  });
  it('keeps the player inside the walls and out of the furniture', () => {
    expect(isWalkableHall(HALL_HALF_WIDTH, -5)).toBe(false);
    expect(isWalkableHall(0, 0.1)).toBe(false); // the front door wall
    expect(isWalkableHall(0, HALL_BACK_Z + 0.1)).toBe(false);
    expect(isWalkableHall(TABLE.x, TABLE.z)).toBe(false);
    expect(isWalkableHall(0, -12)).toBe(false); // the staircase
    expect(isWalkableHall(NaN, -5)).toBe(false);
  });
  it('has no furniture outside the room', () => {
    for (const o of OBSTACLES) {
      expect(o.minX).toBeGreaterThanOrEqual(-HALL_HALF_WIDTH);
      expect(o.maxX).toBeLessThanOrEqual(HALL_HALF_WIDTH);
      expect(o.minZ).toBeGreaterThanOrEqual(HALL_BACK_Z);
      expect(o.maxZ).toBeLessThanOrEqual(0);
    }
  });
  it('never lets the player end up inside a wall or furniture (property)', () => {
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.double({ min: -3, max: 3, noNaN: true }), fc.double({ min: -3, max: 3, noNaN: true })), {
          maxLength: 40,
        }),
        (moves) => {
          let p = { ...HALL_START };
          for (const [dx, dz] of moves) {
            p = resolveHall(p, { x: p.x + dx, z: p.z + dz });
            if (!isWalkableHall(p.x, p.z)) return false;
          }
          return true;
        },
      ),
    );
  });
  it('slides along a wall instead of stopping dead', () => {
    const p = resolveHall({ x: 6.5, z: -2 }, { x: 7.5, z: -1.5 });
    expect(p.z).toBeGreaterThan(-2);
  });
});

describe('the notebook', () => {
  it('can be reached from walkable floor', () => {
    expect(isWalkableHall(NOTEBOOK.x, NOTEBOOK.z + 1.2)).toBe(true);
    expect(canReadNotebook({ x: NOTEBOOK.x, z: NOTEBOOK.z + 1.2 })).toBe(true);
  });
  it('cannot be read from the door', () => {
    expect(canReadNotebook(HALL_START)).toBe(false);
    expect(readNotebook(createHall(), HALL_START).notebookRead).toBe(false);
  });
  it('is read once', () => {
    const s = readNotebook(createHall(), { x: 0, z: -5 });
    expect(s.notebookRead).toBe(true);
    expect(readNotebook(s, { x: 0, z: -5 })).toBe(s);
  });
  it('warns of the darkness and has no banned words', () => {
    expect(NOTEBOOK_TEXT.text).toMatch(/careful/);
    expect(NOTEBOOK_TEXT.text).toMatch(/dark/);
    expect(NOTEBOOK_TEXT.text.toLowerCase()).not.toMatch(/delve|leverage|robust/);
  });
});

describe('hall time and tracker', () => {
  it('counts time and ignores bad steps', () => {
    const s = stepHall(createHall(), 0.5);
    expect(s.time).toBeCloseTo(0.5);
    expect(stepHall(s, -1)).toBe(s);
    expect(stepHall(s, NaN)).toBe(s);
  });
  it('keeps the tracker low: no ghost in the hall yet (property)', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 1000, noNaN: true }),
        fc.double({ min: -7, max: 7, noNaN: true }),
        fc.double({ min: -14, max: 0, noNaN: true }),
        (t, x, z) => {
          const v = hallSignal({ time: t, notebookRead: false }, { x, z });
          return v >= 0 && v <= 0.3;
        },
      ),
    );
  });
});
