import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createGame, ghostDistance, move, pickUp, tick, type GameState } from './game';
import { ITEM_IDS, ROOM_IDS, type RoomId } from './manor';
import { createRng } from './rng';
import { MAX_SANITY } from './sanity';

function walk(state: GameState, ...rooms: RoomId[]): GameState {
  return rooms.reduce(move, state);
}

function solve(): GameState {
  let s = createGame();
  s = walk(s, 'library', 'study');
  s = pickUp(s, 'cellarKey');
  s = walk(s, 'library', 'foyer', 'kitchen');
  s = pickUp(s, 'lantern');
  s = walk(s, 'cellar');
  s = pickUp(s, 'atticKey');
  s = walk(s, 'kitchen', 'foyer', 'ballroom', 'attic');
  s = pickUp(s, 'talisman');
  return walk(s, 'ballroom', 'foyer');
}

describe('game', () => {
  it('starts in the foyer with full sanity', () => {
    const s = createGame();
    expect(s.room).toBe('foyer');
    expect(s.sanity).toBe(MAX_SANITY);
    expect(s.status).toBe('playing');
  });

  it('refuses a locked move and returns the same state', () => {
    const s = walk(createGame(), 'kitchen');
    expect(move(s, 'cellar')).toBe(s);
  });

  it('refuses a move with no door', () => {
    const s = createGame();
    expect(move(s, 'attic')).toBe(s);
  });

  it('picks up an item once and removes it from the room', () => {
    const s = pickUp(walk(createGame(), 'kitchen'), 'lantern');
    expect(s.inventory).toContain('lantern');
    expect(s.roomItems.kitchen).toEqual([]);
    expect(pickUp(s, 'lantern')).toBe(s);
  });

  it('cannot pick up an item from another room', () => {
    const s = createGame();
    expect(pickUp(s, 'lantern')).toBe(s);
  });

  it('wins when returning to the foyer with the talisman', () => {
    const s = solve();
    expect(s.status).toBe('won');
    expect(s.room).toBe('foyer');
  });

  it('does not win without the talisman', () => {
    expect(walk(createGame(), 'library', 'foyer').status).toBe('playing');
  });

  it('loses when sanity reaches 0', () => {
    const s = tick({ ...createGame(), sanity: 0.5 }, 1, false, createRng(1));
    expect(s.status).toBe('lost');
    expect(s.lossReason).toBe('sanity');
  });

  it('loses when a hunting ghost reaches the player', () => {
    const base = createGame();
    const s = tick(
      { ...base, sanity: 10, ghost: { room: 'library', mode: 'hunt', timer: 0.1 } },
      0.2,
      true,
      createRng(1),
    );
    expect(s.status).toBe('lost');
    expect(s.lossReason).toBe('ghost');
  });

  it('loses when walking into a hunting ghost', () => {
    const base = createGame();
    const s = move({ ...base, ghost: { room: 'library', mode: 'hunt', timer: 5 } }, 'library');
    expect(s.lossReason).toBe('ghost');
  });

  it('ignores actions after the run ends', () => {
    const won = solve();
    expect(move(won, 'library')).toBe(won);
    expect(tick(won, 1, false, createRng(1))).toBe(won);
    const lost = tick({ ...createGame(), sanity: 0.1 }, 1, false, createRng(1));
    expect(pickUp(lost, 'lantern')).toBe(lost);
  });

  it('ignores invalid dt', () => {
    const s = createGame();
    for (const dt of [0, -1, NaN, Infinity]) {
      expect(tick(s, dt, true, createRng(1))).toBe(s);
    }
  });

  it('reports ghost distance in doors', () => {
    expect(ghostDistance(createGame())).toBe(1);
  });

  type Action =
    | { t: 'move'; to: RoomId }
    | { t: 'pick'; item: (typeof ITEM_IDS)[number] }
    | { t: 'tick'; dt: number; lit: boolean };

  const action: fc.Arbitrary<Action> = fc.oneof(
    fc.constantFrom(...ROOM_IDS).map((to): Action => ({ t: 'move', to })),
    fc.constantFrom(...ITEM_IDS).map((item): Action => ({ t: 'pick', item })),
    fc
      .record({ dt: fc.double({ min: 0, max: 20, noNaN: true }), lit: fc.boolean() })
      .map((a): Action => ({ t: 'tick', ...a })),
  );

  it('keeps invariants under random action sequences', () => {
    fc.assert(
      fc.property(fc.integer(), fc.array(action, { maxLength: 150 }), (seed, actions) => {
        const rng = createRng(seed);
        let s = createGame();
        let ended = false;
        for (const a of actions) {
          const prev = s;
          s =
            a.t === 'move'
              ? move(s, a.to)
              : a.t === 'pick'
                ? pickUp(s, a.item)
                : tick(s, a.dt, a.lit, rng);
          if (ended && s !== prev) return false;
          if (s.status !== 'playing') ended = true;
          if (s.sanity < 0 || s.sanity > MAX_SANITY) return false;
          if (new Set(s.inventory).size !== s.inventory.length) return false;
          const total =
            s.inventory.length + ROOM_IDS.reduce((n, r) => n + s.roomItems[r].length, 0);
          if (total !== ITEM_IDS.length) return false;
        }
        return true;
      }),
    );
  });
});
