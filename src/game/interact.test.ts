import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createGame, move, pickUp, withAllItems, type GameState } from './game';
import {
  ITEM_SPOTS,
  lockedMessage,
  NOTE_SPOTS,
  pickTarget,
  promptFor,
  REACH,
  targetsIn,
  type Target,
} from './interact';
import { isWalkable, openDoorways, roomAt } from './layout';
import { INITIAL_ROOM_ITEMS, ITEM_IDS, ROOM_IDS } from './manor';
import { NOTE_IDS, NOTES } from './notes';

const item = (x: number, z: number): Target => ({ kind: 'item', item: 'nail', x, z });
const NORTH = 0;
const EAST = -Math.PI / 2;

describe('interaction', () => {
  it('keeps every item and note spot inside its room and on walkable floor', () => {
    for (const id of ITEM_IDS) {
      const s = ITEM_SPOTS[id];
      expect(roomAt(s.x, s.z)).toBe(s.room);
      expect(isWalkable(s, openDoorways(ITEM_IDS))).toBe(true);
    }
    for (const id of NOTE_IDS) {
      const s = NOTE_SPOTS[id];
      expect(s.room).toBe(NOTES[id].room);
      expect(roomAt(s.x, s.z)).toBe(s.room);
      expect(isWalkable(s, openDoorways(ITEM_IDS))).toBe(true);
    }
  });

  it('puts each item at a spot in the room where manor.ts starts it', () => {
    for (const room of ROOM_IDS) {
      for (const id of INITIAL_ROOM_ITEMS[room]) expect(ITEM_SPOTS[id].room).toBe(room);
    }
  });

  it('picks the target ahead of the player within reach', () => {
    expect(pickTarget([item(0, -1)], 0, 0, NORTH)).not.toBeNull();
    expect(pickTarget([item(0, -(REACH + 0.2))], 0, 0, NORTH)).toBeNull();
  });

  it('ignores a target behind the player, but not one underfoot', () => {
    expect(pickTarget([item(0, 1.2)], 0, 0, NORTH)).toBeNull();
    expect(pickTarget([item(0, 0.3)], 0, 0, NORTH)).not.toBeNull();
  });

  it('follows the view direction (east is yaw -90 degrees)', () => {
    expect(pickTarget([item(1.2, 0)], 0, 0, EAST)).not.toBeNull();
    expect(pickTarget([item(1.2, 0)], 0, 0, NORTH)).toBeNull();
  });

  it('chooses the nearest target in view', () => {
    const far = item(0, -1.6);
    const near: Target = { kind: 'note', note: 'cry', x: 0, z: -0.9 };
    expect(pickTarget([far, near], 0, 0, NORTH)).toBe(near);
  });

  it('lists items, notes and locked doors of the current room', () => {
    const kitchen = move(createGame(), 'kitchen');
    expect(targetsIn(kitchen).map((t) => t.kind)).toEqual(['item', 'item', 'note', 'door']);
    const foyer = createGame();
    expect(targetsIn(foyer).map((t) => t.kind)).toEqual(['note']);
  });

  it('stops listing an item once it is picked up, and a door once it can be opened', () => {
    let s: GameState = pickUp(move(createGame(), 'kitchen'), 'nail');
    expect(targetsIn(s).filter((t) => t.kind === 'item')).toHaveLength(1);
    s = withAllItems(s);
    expect(targetsIn(s).some((t) => t.kind === 'door')).toBe(false);
  });

  it('words the prompt and the locked-door message', () => {
    expect(promptFor(item(0, 0))).toBe('E: pick up iron nail');
    expect(promptFor({ kind: 'note', note: 'cry', x: 0, z: 0 })).toBe('E: read the note');
    expect(promptFor({ kind: 'door', key: 'atticKey', x: 0, z: 0 })).toBe('E: try the door');
    expect(lockedMessage('atticKey')).toBe('Locked. It needs the attic key.');
  });

  it('never picks a target out of reach or out of the view cone (property)', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -3, max: 3, noNaN: true }),
        fc.double({ min: -3, max: 3, noNaN: true }),
        fc.double({ min: -7, max: 7, noNaN: true }),
        (tx, tz, yaw) => {
          const hit = pickTarget([item(tx, tz)], 0, 0, yaw);
          if (!hit) return true;
          const d = Math.hypot(tx, tz);
          if (d > REACH) return false;
          if (d <= 0.5) return true;
          const cos = (tx * -Math.sin(yaw) + tz * -Math.cos(yaw)) / d;
          return Math.acos(Math.min(1, Math.max(-1, cos))) <= 0.7 + 1e-9;
        },
      ),
    );
  });
});
