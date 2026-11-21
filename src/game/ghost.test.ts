import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  createGhost,
  HUNT_BELOW,
  modeForSanity,
  MOVE_INTERVAL,
  STALK_BELOW,
  stepGhost,
  type Ghost,
} from './ghost';
import { adjacentRooms, ROOM_IDS, shortestPath } from './manor';
import { createRng } from './rng';

const room = fc.constantFrom(...ROOM_IDS);

describe('ghost', () => {
  it('picks mode from sanity thresholds', () => {
    expect(modeForSanity(100)).toBe('wander');
    expect(modeForSanity(STALK_BELOW)).toBe('wander');
    expect(modeForSanity(STALK_BELOW - 1)).toBe('stalk');
    expect(modeForSanity(HUNT_BELOW)).toBe('stalk');
    expect(modeForSanity(HUNT_BELOW - 1)).toBe('hunt');
  });

  it('does not move before its timer expires', () => {
    const g = createGhost('ballroom');
    const next = stepGhost(g, 1, 'foyer', 100, createRng(1));
    expect(next.room).toBe('ballroom');
    expect(next.timer).toBeCloseTo(MOVE_INTERVAL.wander - 1);
  });

  it('wanders to an adjacent room when the timer expires', () => {
    fc.assert(
      fc.property(room, room, fc.integer(), (start, player, seed) => {
        const g: Ghost = { room: start, mode: 'wander', timer: 0.1 };
        const next = stepGhost(g, 1, player, 100, createRng(seed));
        return adjacentRooms(start).includes(next.room) && next.timer === MOVE_INTERVAL.wander;
      }),
    );
  });

  it('stalking moves one step closer to the player', () => {
    fc.assert(
      fc.property(room, room, fc.integer(), (start, player, seed) => {
        const g: Ghost = { room: start, mode: 'stalk', timer: 0.1 };
        const next = stepGhost(g, 1, player, 50, createRng(seed));
        const before = shortestPath(start, player).length;
        const after = shortestPath(next.room, player).length;
        return next.mode === 'stalk' && (start === player ? after === 1 : after === before - 1);
      }),
    );
  });

  it('switches to the faster hunt interval immediately', () => {
    const g: Ghost = { room: 'attic', mode: 'wander', timer: 8 };
    const next = stepGhost(g, 0.1, 'foyer', 10, createRng(1));
    expect(next.mode).toBe('hunt');
    expect(next.timer).toBeLessThanOrEqual(MOVE_INTERVAL.hunt);
  });

  it('ignores locked doors', () => {
    const g: Ghost = { room: 'kitchen', mode: 'hunt', timer: 0.1 };
    expect(stepGhost(g, 1, 'cellar', 0, createRng(1)).room).toBe('cellar');
  });

  it('is deterministic for a given seed', () => {
    fc.assert(
      fc.property(fc.integer(), fc.array(fc.double({ min: 0.1, max: 4, noNaN: true })), (seed, dts) => {
        const run = () => {
          const rng = createRng(seed);
          let g = createGhost('ballroom');
          const trail: string[] = [];
          for (const dt of dts) {
            g = stepGhost(g, dt, 'foyer', 100, rng);
            trail.push(g.room);
          }
          return trail;
        };
        return JSON.stringify(run()) === JSON.stringify(run());
      }),
    );
  });
});
