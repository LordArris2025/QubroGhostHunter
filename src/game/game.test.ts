import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  createGame,
  ghostDistance,
  move,
  pickUp,
  readNote,
  tick,
  toggleLight,
  withAllItems,
  type GameState,
  type TickInput,
} from './game';
import { ITEM_IDS, ROOM_IDS, type RoomId } from './manor';
import { BATTERY_DRAIN, MAX_BATTERY } from './battery';
import { NOTE_IDS } from './notes';
import { createRng } from './rng';
import { MAX_SANITY } from './sanity';

const DARK: TickInput = { roomLit: false };
const CANDLE: TickInput = { roomLit: true };

function walk(state: GameState, ...rooms: RoomId[]): GameState {
  return rooms.reduce(move, state);
}

/** A full walk on the critical path of the new design, ending in the attic with the nail. */
function solve(): GameState {
  let s = createGame();
  s = walk(s, 'library', 'bathroom');
  s = pickUp(s, 'atticKey');
  s = walk(s, 'library', 'foyer', 'kitchen');
  s = pickUp(s, 'nail');
  return walk(s, 'foyer', 'ballroom', 'attic');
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
    const s = pickUp(walk(createGame(), 'kitchen'), 'sweets');
    expect(s.inventory).toContain('sweets');
    expect(s.roomItems.kitchen).toEqual(['nail']);
    expect(pickUp(s, 'sweets')).toBe(s);
  });

  it('cannot pick up an item from another room', () => {
    const s = createGame();
    expect(pickUp(s, 'nail')).toBe(s);
  });

  it('starts with 3 bottles and no items (R4.1)', () => {
    const s = createGame();
    expect(s.bottles).toBe(3);
    expect(s.inventory).toEqual([]);
  });

  it('keeps the placeholder win: enter the attic holding the nail', () => {
    const s = solve();
    expect(s.status).toBe('won');
    expect(s.room).toBe('attic');
  });

  it('does not win in the attic without the nail', () => {
    let s = walk(createGame(), 'library', 'bathroom');
    s = pickUp(s, 'atticKey');
    s = walk(s, 'library', 'foyer', 'ballroom', 'attic');
    expect(s.room).toBe('attic');
    expect(s.status).toBe('playing');
  });

  it('does not win by walking back to the foyer', () => {
    expect(walk(createGame(), 'library', 'foyer').status).toBe('playing');
  });

  it('loses when sanity reaches 0', () => {
    const s = tick({ ...createGame(), sanity: 0.5 }, 1, DARK, createRng(1));
    expect(s.status).toBe('lost');
    expect(s.lossReason).toBe('sanity');
  });

  it('loses when a hunting ghost reaches the player', () => {
    const base = createGame();
    const s = tick(
      { ...base, sanity: 10, ghost: { room: 'library', mode: 'hunt', timer: 0.1 } },
      0.2,
      CANDLE,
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
    expect(tick(won, 1, DARK, createRng(1))).toBe(won);
    expect(toggleLight(won)).toBe(won);
    const lost = tick({ ...createGame(), sanity: 0.1 }, 1, DARK, createRng(1));
    expect(pickUp(lost, 'nail')).toBe(lost);
  });

  it('ignores invalid dt', () => {
    const s = createGame();
    for (const dt of [0, -1, NaN, Infinity]) {
      expect(tick(s, dt, CANDLE, createRng(1))).toBe(s);
    }
  });

  it('reports ghost distance in doors', () => {
    expect(ghostDistance(createGame())).toBe(1);
  });

  it('starts with a full battery and the light off', () => {
    const s = createGame();
    expect(s.battery).toBe(MAX_BATTERY);
    expect(s.lightOn).toBe(false);
  });

  it('drains sanity in the dark and spares it with the phone light or a candle (R6.1)', () => {
    // The ghost is two doors away, so only light and dark decide the rate.
    const base: GameState = { ...createGame(), ghost: { room: 'cellar', mode: 'wander', timer: 8 } };
    const dark = tick(base, 1, DARK, createRng(1));
    const candle = tick(base, 1, CANDLE, createRng(1));
    const phone = tick(toggleLight(base), 1, DARK, createRng(1));
    expect(dark.sanity).toBeLessThan(base.sanity);
    expect(candle.sanity).toBe(base.sanity);
    expect(phone.sanity).toBe(base.sanity);
  });

  it('runs the battery down while the light is on and recharges it when off (R5)', () => {
    const lit = tick(toggleLight(createGame()), 10, CANDLE, createRng(1));
    expect(lit.battery).toBeCloseTo(MAX_BATTERY - BATTERY_DRAIN * 10);
    const off = tick(toggleLight(lit), 10, CANDLE, createRng(1));
    expect(off.battery).toBeGreaterThan(lit.battery);
  });

  it('turns the light off at battery 0 and refuses it until relight (R5.4)', () => {
    let s = toggleLight({ ...createGame(), battery: 1 });
    s = tick(s, 5, CANDLE, createRng(1));
    expect(s).toMatchObject({ battery: 0, lightOn: false, exhausted: true });
    expect(toggleLight(s)).toBe(s);
  });

  it('records a note read in its own room once (R4.6)', () => {
    const s0 = createGame();
    expect(s0.notesRead).toEqual([]);
    const s1 = readNote(s0, 'cry');
    expect(s1.notesRead).toEqual(['cry']);
    expect(readNote(s1, 'cry')).toBe(s1);
  });

  it('refuses a note from another room and ignores notes after the run ends', () => {
    const s = createGame();
    expect(readNote(s, 'toyol')).toBe(s);
    const won = solve();
    expect(readNote(won, 'final')).toBe(won);
  });

  it('gives every item and empties the rooms with withAllItems', () => {
    const s = withAllItems(createGame());
    expect(s.inventory).toHaveLength(ITEM_IDS.length);
    expect(ROOM_IDS.every((r) => s.roomItems[r].length === 0)).toBe(true);
  });

  type Action =
    | { t: 'move'; to: RoomId }
    | { t: 'pick'; item: (typeof ITEM_IDS)[number] }
    | { t: 'light' }
    | { t: 'note'; note: (typeof NOTE_IDS)[number] }
    | { t: 'tick'; dt: number; lit: boolean };

  const action: fc.Arbitrary<Action> = fc.oneof(
    fc.constantFrom(...ROOM_IDS).map((to): Action => ({ t: 'move', to })),
    fc.constantFrom(...ITEM_IDS).map((item): Action => ({ t: 'pick', item })),
    fc.constant<Action>({ t: 'light' }),
    fc.constantFrom(...NOTE_IDS).map((note): Action => ({ t: 'note', note })),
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
                : a.t === 'light'
                  ? toggleLight(s)
                  : a.t === 'note'
                    ? readNote(s, a.note)
                    : tick(s, a.dt, { roomLit: a.lit }, rng);
          if (ended && s !== prev) return false;
          if (s.status !== 'playing') ended = true;
          if (s.sanity < 0 || s.sanity > MAX_SANITY) return false;
          if (s.battery < 0 || s.battery > MAX_BATTERY) return false;
          if (s.exhausted && s.lightOn) return false;
          if (new Set(s.notesRead).size !== s.notesRead.length) return false;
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
