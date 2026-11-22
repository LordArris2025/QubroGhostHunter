import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  adjacentRooms,
  canPass,
  DOORS,
  INITIAL_ROOM_ITEMS,
  isSolvable,
  ITEM_IDS,
  reachableRooms,
  ROOM_IDS,
  shortestPath,
  START_ROOM,
} from './manor';

const room = fc.constantFrom(...ROOM_IDS);

describe('manor', () => {
  it('uses only known rooms in doors and has no self-doors', () => {
    for (const d of DOORS) {
      expect(ROOM_IDS).toContain(d.a);
      expect(ROOM_IDS).toContain(d.b);
      expect(d.a).not.toBe(d.b);
    }
  });

  it('places every item exactly once', () => {
    const all = ROOM_IDS.flatMap((r) => INITIAL_ROOM_ITEMS[r]);
    expect([...all].sort()).toEqual([...ITEM_IDS].sort());
  });

  it('is solvable', () => {
    expect(isSolvable()).toBe(true);
  });

  it('puts the items where design section 3 says', () => {
    expect(INITIAL_ROOM_ITEMS.kitchen).toEqual(['nail', 'sweets']);
    expect(INITIAL_ROOM_ITEMS.library).toEqual(['mirror', 'cellarKey']);
    expect(INITIAL_ROOM_ITEMS.bathroom).toEqual(['atticKey']);
    expect(INITIAL_ROOM_ITEMS.ballroom).toEqual(['thorn']);
    expect(ITEM_IDS).not.toContain('lantern');
    expect(ITEM_IDS).not.toContain('talisman');
    expect(ROOM_IDS).toContain('bathroom');
    expect(ROOM_IDS).not.toContain('study');
  });

  it('has the attic key outside the attic and the cellar key outside the cellar', () => {
    expect(INITIAL_ROOM_ITEMS.attic).not.toContain('atticKey');
    expect(INITIAL_ROOM_ITEMS.cellar).not.toContain('cellarKey');
  });

  it('is solvable for any placement of the items in rooms that have no lock in front of them', () => {
    const open = ['foyer', 'library', 'kitchen', 'bathroom', 'ballroom'] as const;
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...open), { minLength: 6, maxLength: 6 }), (where) => {
        const items: Record<(typeof ROOM_IDS)[number], (typeof ITEM_IDS)[number][]> = {
          foyer: [], library: [], kitchen: [], bathroom: [], ballroom: [], cellar: [], attic: [],
        };
        ITEM_IDS.forEach((item, i) => items[where[i]!].push(item));
        return isSolvable(items);
      }),
    );
  });

  it('never loses a reachable room when the player holds more items', () => {
    fc.assert(
      fc.property(fc.subarray([...ITEM_IDS]), fc.constantFrom(...ITEM_IDS), (held, extra) => {
        const before = reachableRooms(START_ROOM, held);
        const after = reachableRooms(START_ROOM, [...held, extra]);
        return before.every((r) => after.includes(r));
      }),
    );
  });

  it('detects an unsolvable layout', () => {
    const bad = { ...INITIAL_ROOM_ITEMS, bathroom: [], attic: ['atticKey'] } as const;
    expect(isSolvable(bad)).toBe(false);
  });

  it('blocks locked doors without the key and allows them with it', () => {
    expect(canPass('kitchen', 'cellar', [])).toBe(false);
    expect(canPass('cellar', 'kitchen', [])).toBe(false);
    expect(canPass('kitchen', 'cellar', ['cellarKey'])).toBe(true);
    expect(canPass('foyer', 'library', [])).toBe(true);
  });

  it('refuses moves with no door', () => {
    expect(canPass('foyer', 'attic', [...ITEM_IDS])).toBe(false);
  });

  it('limits reachable rooms without items', () => {
    const r = reachableRooms(START_ROOM, []);
    expect(r).not.toContain('cellar');
    expect(r).not.toContain('attic');
  });

  it('adjacency is symmetric', () => {
    fc.assert(
      fc.property(room, (a) => adjacentRooms(a).every((b) => adjacentRooms(b).includes(a))),
    );
  });

  it('shortestPath starts and ends correctly and steps through doors', () => {
    fc.assert(
      fc.property(room, room, (from, to) => {
        const p = shortestPath(from, to);
        if (p[0] !== from || p[p.length - 1] !== to) return false;
        for (let i = 1; i < p.length; i++) {
          if (!adjacentRooms(p[i - 1]!).includes(p[i]!)) return false;
        }
        return true;
      }),
    );
  });

  it('shortestPath from a room to itself is that room', () => {
    expect(shortestPath('foyer', 'foyer')).toEqual(['foyer']);
  });
});
