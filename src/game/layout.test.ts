import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  DOOR_COUNT,
  DOORWAYS,
  isWalkable,
  openDoorways,
  PLAYER_RADIUS,
  resolveMovement,
  ROOM_RECTS,
  roomAt,
  START_POSITION,
  type Point,
} from './layout';
import { DOORS, findDoor, ITEM_IDS, ROOM_IDS, START_ROOM } from './manor';

const allOpen = openDoorways([...ITEM_IDS]);
const noKeys = openDoorways([]);

/** Walks in a straight line in small frames and returns the end point. */
function walk(from: Point, to: Point, open = allOpen): Point {
  let p = from;
  const frames = 40;
  for (let i = 1; i <= frames; i++) {
    p = resolveMovement(p, { x: from.x + ((to.x - from.x) * i) / frames, z: from.z + ((to.z - from.z) * i) / frames }, open);
  }
  return p;
}

describe('layout', () => {
  it('has a rectangle for every room and they do not overlap', () => {
    for (const a of ROOM_IDS) {
      for (const b of ROOM_IDS) {
        if (a >= b) continue;
        const ra = ROOM_RECTS[a];
        const rb = ROOM_RECTS[b];
        const overlapX = Math.min(ra.maxX, rb.maxX) - Math.max(ra.minX, rb.minX);
        const overlapZ = Math.min(ra.maxZ, rb.maxZ) - Math.max(ra.minZ, rb.minZ);
        expect(overlapX > 0 && overlapZ > 0, `${a} overlaps ${b}`).toBe(false);
      }
    }
  });

  it('keeps DOORWAYS in step with DOORS in manor.ts', () => {
    expect(DOORWAYS.length).toBe(DOOR_COUNT);
    for (const d of DOORS) {
      expect(DOORWAYS.filter((w) => findDoor(w.a, w.b) === d).length).toBe(1);
    }
  });

  it('puts every doorway on the shared wall of its two rooms, inside both walls', () => {
    for (const d of DOORWAYS) {
      const a = ROOM_RECTS[d.a];
      const b = ROOM_RECTS[d.b];
      const half = d.width / 2;
      if (d.orientation === 'vertical') {
        const shared = a.maxX === b.minX ? a.maxX : a.minX === b.maxX ? a.minX : NaN;
        expect(d.x).toBe(shared);
        for (const r of [a, b]) {
          expect(d.z - half).toBeGreaterThanOrEqual(r.minZ);
          expect(d.z + half).toBeLessThanOrEqual(r.maxZ);
        }
      } else {
        const shared = a.maxZ === b.minZ ? a.maxZ : a.minZ === b.maxZ ? a.minZ : NaN;
        expect(d.z).toBe(shared);
        for (const r of [a, b]) {
          expect(d.x - half).toBeGreaterThanOrEqual(r.minX);
          expect(d.x + half).toBeLessThanOrEqual(r.maxX);
        }
      }
    }
  });

  it('starts in the start room, and the room centres map back to their rooms', () => {
    expect(roomAt(START_POSITION.x, START_POSITION.z)).toBe(START_ROOM);
    for (const id of ROOM_IDS) {
      const r = ROOM_RECTS[id];
      expect(roomAt((r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2)).toBe(id);
    }
    expect(roomAt(100, 100)).toBeNull();
  });

  it('only opens locked doorways when the key is held', () => {
    expect(noKeys.length).toBe(DOORWAYS.length - 2);
    expect(openDoorways(['cellarKey']).length).toBe(DOORWAYS.length - 1);
    expect(allOpen.length).toBe(DOORWAYS.length);
  });

  it('walks through an open doorway into the next room', () => {
    const end = walk(START_POSITION, { x: -8, z: 0 }, noKeys);
    expect(roomAt(end.x, end.z)).toBe('library');
  });

  it('is stopped by a locked door and by plain walls', () => {
    const toCellar = walk({ x: 8, z: 0 }, { x: 8, z: -8 }, noKeys);
    expect(roomAt(toCellar.x, toCellar.z)).toBe('kitchen');
    expect(roomAt(walk({ x: 8, z: 0 }, { x: 8, z: -8 }, allOpen).x, -8)).toBe('cellar');
    const intoWall = walk(START_POSITION, { x: 0, z: -9 }, allOpen);
    expect(roomAt(intoWall.x, intoWall.z)).toBe('foyer');
  });

  it('slides along a wall instead of stopping dead', () => {
    const start = { x: 0, z: -3.6 };
    const end = walk(start, { x: 3, z: -6 }, noKeys);
    expect(end.x).toBeGreaterThan(2);
  });

  it('does not tunnel through a wall on a very long frame', () => {
    const p = resolveMovement(START_POSITION, { x: 0, z: -50 }, noKeys);
    expect(roomAt(p.x, p.z)).toBe('foyer');
  });

  it('ignores non-finite targets', () => {
    expect(resolveMovement(START_POSITION, { x: NaN, z: 0 }, allOpen)).toEqual(START_POSITION);
  });

  it('always stays in walkable space, and changes room only through an open doorway', () => {
    const offset = fc.record({
      dx: fc.double({ min: -2, max: 2, noNaN: true }),
      dz: fc.double({ min: -2, max: 2, noNaN: true }),
    });
    fc.assert(
      fc.property(
        fc.subarray([...ITEM_IDS]),
        fc.array(offset, { maxLength: 300 }),
        (held, moves) => {
          const open = openDoorways(held);
          let p: Point = { ...START_POSITION };
          let room = roomAt(p.x, p.z);
          for (const m of moves) {
            p = resolveMovement(p, { x: p.x + m.dx, z: p.z + m.dz }, open);
            if (!isWalkable(p, open)) return false;
            const now = roomAt(p.x, p.z);
            if (now === null) return false;
            if (now !== room) {
              const door = open.find(
                (d) => (d.a === room && d.b === now) || (d.b === room && d.a === now),
              );
              if (!door) return false;
              room = now;
            }
          }
          return true;
        },
      ),
    );
  });

  it('keeps a margin from a wall equal to the player radius', () => {
    // z = 2 is away from the doorway at z = 0, so the east wall of the foyer is solid here.
    const p = resolveMovement({ x: 3, z: 2 }, { x: 100, z: 2 }, noKeys);
    expect(p.x).toBeLessThanOrEqual(ROOM_RECTS.foyer.maxX - PLAYER_RADIUS + 1e-9);
    expect(p.x).toBeGreaterThan(ROOM_RECTS.foyer.maxX - PLAYER_RADIUS - 0.2);
  });
});
