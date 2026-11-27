import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  BEAT_IDS,
  BOOK_REACH,
  canOpenDoor,
  canPickUpBook,
  createOutside,
  DOOR,
  DOOR_REACH,
  dropBook,
  EYE_SPOTS,
  GATE_NEAR_Z,
  ghostSignal,
  GOOD_GHOST_AHEAD,
  GOOD_GHOST_MAX_Z,
  GOOD_GHOST_MIN_Z,
  GOOD_GHOST_Z,
  goodGhostPath,
  hasBeat,
  isWalkableOutside,
  LANE_NOTE_TEXT,
  MOON_Z,
  pickUpBook,
  YARD_BLOCKS,
  openDoor,
  resolveOutside,
  START_POSITION,
  stepOutside,
  type OutsideState,
  type Point,
} from './outside';

function walkTo(state: OutsideState, p: Point, dt = 0.1): { state: OutsideState; fired: string[] } {
  const r = stepOutside(state, dt, p);
  return { state: r.state, fired: [...r.fired] };
}

describe('outside walkable area', () => {
  it('starts on walkable ground', () => {
    expect(isWalkableOutside(START_POSITION.x, START_POSITION.z)).toBe(true);
  });

  it('keeps the player between the fences, in the gate opening and in the yard', () => {
    expect(isWalkableOutside(2.5, 20)).toBe(false); // behind the lane fence
    expect(isWalkableOutside(0, 20)).toBe(true);
    expect(isWalkableOutside(1.2, 0)).toBe(false); // the gate post
    expect(isWalkableOutside(0, 0)).toBe(true);
    expect(isWalkableOutside(6, -10)).toBe(true); // the yard is wider than the lane
    expect(isWalkableOutside(0, -23)).toBe(false); // the manor wall
    expect(isWalkableOutside(NaN, 0)).toBe(false);
  });

  it('slides along a fence instead of stopping dead', () => {
    const p = resolveOutside({ x: 1.6, z: 20 }, { x: 2.4, z: 18 });
    expect(p.z).toBeLessThan(20);
    expect(isWalkableOutside(p.x, p.z)).toBe(true);
  });

  it('never leaves walkable ground, whatever the moves (property)', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            x: fc.double({ min: -30, max: 30, noNaN: true }),
            z: fc.double({ min: -40, max: 60, noNaN: true }),
          }),
          { maxLength: 60 },
        ),
        (targets) => {
          let p: Point = { ...START_POSITION };
          for (const t of targets) {
            p = resolveOutside(p, t);
            if (!isWalkableOutside(p.x, p.z)) return false;
          }
          return true;
        },
      ),
    );
  });

  it('returns the start point for a move with a NaN in it', () => {
    expect(resolveOutside({ x: 0, z: 10 }, { x: NaN, z: 5 })).toEqual({ x: 0, z: 10 });
  });
});

describe('outside beats', () => {
  it('fires nothing at the start', () => {
    const r = walkTo(createOutside(), START_POSITION);
    expect(r.fired).toEqual([]);
  });

  it('fires the owl and then the dog by time, once each', () => {
    let s = createOutside();
    const fired: string[] = [];
    for (let i = 0; i < 200; i++) {
      const r = walkTo(s, START_POSITION);
      s = r.state;
      fired.push(...r.fired);
    }
    expect(fired).toEqual(['owl', 'dog']);
  });

  it('fires the moon, gate, pass and door beats as the player walks north', () => {
    let s = createOutside();
    const fired: string[] = [];
    for (let z = 44; z >= -20; z -= 0.5) {
      const r = walkTo(s, { x: 0, z }, 0.2);
      s = r.state;
      fired.push(...r.fired);
    }
    expect(fired).toEqual(['owl', 'dog', 'moon', 'goodGhost', 'gate', 'pass', 'door']);
  });

  it('makes the owl and the dog come before the moon silences it, even for a fast walker', () => {
    const r = walkTo(createOutside(), { x: 0, z: 25 });
    expect(r.fired).toEqual(['owl', 'dog', 'moon']);
  });

  it('opens the door only near it and only after the door beat', () => {
    const near: Point = { x: DOOR.x, z: DOOR.z + 1.5 };
    const early = createOutside();
    expect(canOpenDoor(early, near)).toBe(false);
    expect(openDoor(early, near).state).toBe(early);

    let s = walkTo(createOutside(), { x: 0, z: -18 }).state;
    expect(hasBeat(s, 'door')).toBe(true);
    expect(canOpenDoor(s, { x: 0, z: DOOR.z + DOOR_REACH + 1 })).toBe(false);
    const done = openDoor(s, near);
    expect(done.fired).toEqual(['end']);
    expect(done.state.finished).toBe(true);
    s = done.state;
    // A finished walk ignores everything.
    expect(stepOutside(s, 1, near).state).toBe(s);
    expect(openDoor(s, near).state).toBe(s);
  });

  it('ignores invalid dt', () => {
    const s = createOutside();
    for (const dt of [0, -1, NaN, Infinity]) expect(stepOutside(s, dt, START_POSITION).state).toBe(s);
  });

  it('never repeats a beat and keeps them in story order, whatever the walk (property)', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            dt: fc.double({ min: 0, max: 5, noNaN: true }),
            z: fc.double({ min: -22, max: 44, noNaN: true }),
            open: fc.boolean(),
          }),
          { maxLength: 80 },
        ),
        (steps) => {
          let s = createOutside();
          for (const { dt, z, open } of steps) {
            const p = { x: 0, z };
            s = (open ? openDoor(s, p) : stepOutside(s, dt, p)).state;
          }
          const order = s.beats.map((b) => BEAT_IDS.indexOf(b));
          const noRepeat = new Set(s.beats).size === s.beats.length;
          const sorted = order.every((v, i) => i === 0 || (order[i - 1] as number) < v);
          return noRepeat && sorted && s.finished === s.beats.includes('end');
        },
      ),
    );
  });
});

describe('ghost tracker signal', () => {
  it('is low on the lane before the gate, and rises near the eyes after it', () => {
    const early = createOutside();
    expect(ghostSignal(early, START_POSITION)).toBeLessThan(0.1);
    const atGate = walkTo(createOutside(), { x: 0, z: 9 }).state;
    expect(hasBeat(atGate, 'gate')).toBe(true);
    const eye = EYE_SPOTS[0] as { x: number; z: number };
    expect(ghostSignal(atGate, { x: eye.x + 0.5, z: eye.z })).toBeGreaterThan(0.85);
    expect(ghostSignal(atGate, { x: 0, z: 40 })).toBeLessThan(0.2);
  });

  it('rises near the door once the toyol is there, and is 0 after the walk ends', () => {
    const s = walkTo(createOutside(), { x: 0, z: -18 }).state;
    expect(ghostSignal(s, { x: 0, z: DOOR.z + 1.5 })).toBeGreaterThan(0.8);
    const done = openDoor(s, { x: 0, z: DOOR.z + 1.5 }).state;
    expect(ghostSignal(done, { x: 0, z: DOOR.z + 1.5 })).toBe(0);
  });

  it('stays between 0 and 1 for any walk (property)', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            dt: fc.double({ min: 0, max: 5, noNaN: true }),
            x: fc.double({ min: -9, max: 9, noNaN: true }),
            z: fc.double({ min: -23, max: 45, noNaN: true }),
          }),
          { maxLength: 60 },
        ),
        (steps) => {
          let s = createOutside();
          for (const { dt, x, z } of steps) {
            s = stepOutside(s, dt, { x, z }).state;
            const v = ghostSignal(s, { x, z });
            if (!(v >= 0 && v <= 1)) return false;
          }
          return true;
        },
      ),
    );
  });
});

describe('v43: the front yard (car, fountain, stable)', () => {
  it('the player cannot stand inside the car, the fountain or a stable wall', () => {
    for (const b of YARD_BLOCKS) expect(isWalkableOutside((b.minX + b.maxX) / 2, (b.minZ + b.maxZ) / 2)).toBe(false);
    expect(isWalkableOutside(6, -10)).toBe(true); // inside the open stable
  });
  it('the middle of the yard is clear: walking straight from the gate always reaches the door', () => {
    for (const b of YARD_BLOCKS) expect(b.minX >= 2.5 || b.maxX <= -2.5).toBe(true);
    let p = { x: 0, z: 2 };
    for (let i = 0; i < 400; i++) p = resolveOutside(p, { x: p.x, z: p.z - 0.1 });
    expect(Math.hypot(p.x - DOOR.x, p.z - DOOR.z)).toBeLessThanOrEqual(DOOR_REACH);
  });
  it('for any start in the yard, walking towards the door never ends inside a block or off the ground', () => {
    fc.assert(
      fc.property(fc.double({ min: -8, max: 8, noNaN: true }), fc.double({ min: -21, max: -1.5, noNaN: true }), (x, z) => {
        if (!isWalkableOutside(x, z)) return;
        let p = { x, z };
        for (let i = 0; i < 300; i++) {
          p = resolveOutside(p, { x: p.x + (DOOR.x - p.x) * 0.05, z: p.z - 0.1 });
          expect(isWalkableOutside(p.x, p.z)).toBe(true);
        }
      }),
      { numRuns: 100 },
    );
  });
});

describe('the good ghost and her notebook (v53)', () => {
  it('crosses after the moon and before the gate, once', () => {
    expect(BEAT_IDS.indexOf('goodGhost')).toBe(BEAT_IDS.indexOf('moon') + 1);
    expect(BEAT_IDS.indexOf('goodGhost')).toBe(BEAT_IDS.indexOf('gate') - 1);
    expect(GOOD_GHOST_Z).toBeLessThan(MOON_Z);
    expect(GOOD_GHOST_Z).toBeGreaterThan(GATE_NEAR_Z);
    const before = walkTo(createOutside(), { x: 0, z: GOOD_GHOST_Z + 0.5 });
    expect(hasBeat(before.state, 'goodGhost')).toBe(false);
    const at = walkTo(before.state, { x: 0, z: GOOD_GHOST_Z - 0.5 });
    expect(at.fired).toEqual(['goodGhost']);
    expect(walkTo(at.state, { x: 0, z: GOOD_GHOST_Z - 1 }).fired).toEqual([]);
  });

  it('crosses from beyond the west fence to beyond the east fence, and the notebook falls on the lane (property)', () => {
    fc.assert(
      fc.property(fc.double({ min: -1.7, max: 1.7, noNaN: true }), fc.double({ min: -30, max: 60, noNaN: true }), (x, z) => {
        const path = goodGhostPath({ x, z });
        expect(path.from.x).toBeLessThan(-2);
        expect(path.to.x).toBeGreaterThan(2);
        expect(isWalkableOutside(path.drop.x, path.drop.z)).toBe(true);
        expect(path.drop.z).toBeGreaterThanOrEqual(GOOD_GHOST_MIN_Z);
        expect(path.drop.z).toBeLessThanOrEqual(GOOD_GHOST_MAX_Z);
        // A player who reaches the beat in the usual stretch sees her cross ahead, not behind.
        if (z >= GOOD_GHOST_MIN_Z + GOOD_GHOST_AHEAD && z <= GOOD_GHOST_Z) expect(path.drop.z).toBeLessThan(z);
      }),
    );
  });

  it('lets the notebook be picked up only after it lands, only when near, and only once', () => {
    const path = goodGhostPath({ x: 0, z: GOOD_GHOST_Z });
    let s = createOutside();
    expect(canPickUpBook(s, path.drop)).toBe(false);
    s = dropBook(s, path.drop);
    expect(s.book).toEqual(path.drop);
    expect(dropBook(s, { x: 1, z: 1 }).book).toEqual(path.drop);
    expect(canPickUpBook(s, { x: path.drop.x, z: path.drop.z + BOOK_REACH + 0.5 })).toBe(false);
    expect(canPickUpBook(s, { x: path.drop.x, z: path.drop.z + BOOK_REACH - 0.1 })).toBe(true);
    s = pickUpBook(s, path.drop);
    expect(s.bookRead).toBe(true);
    expect(canPickUpBook(s, path.drop)).toBe(false);
    expect(pickUpBook(s, path.drop)).toBe(s);
  });

  it('never blocks the walk: without picking up the notebook the door still opens (no soft lock)', () => {
    let s = createOutside();
    for (let z = START_POSITION.z; z >= DOOR.z + 1; z -= 0.5) {
      s = stepOutside(s, 0.2, { x: 0, z }).state;
      if (hasBeat(s, 'goodGhost') && s.book === null) s = dropBook(s, goodGhostPath({ x: 0, z }).drop);
    }
    expect(s.book).not.toBeNull();
    expect(s.bookRead).toBe(false);
    const done = openDoor(s, { x: 0, z: DOOR.z + 1 });
    expect(done.state.finished).toBe(true);
    expect(canPickUpBook(done.state, done.state.book as Point)).toBe(false);
  });

  it('keeps the note to the respect rules and names the ghosts of the house', () => {
    const all = `${LANE_NOTE_TEXT.title} ${LANE_NOTE_TEXT.text}`;
    expect(all).not.toMatch(/pocong|prayer|pray|verse|quran|allah|bomoh|blood|gore|organ|intestin|corpse/i);
    for (const name of ['pontianak', 'toyol', 'orang minyak']) expect(all).toContain(name);
    expect(all).toContain('WARNING');
  });
});
