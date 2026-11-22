import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  BEAT_IDS,
  canOpenDoor,
  createOutside,
  DOOR,
  DOOR_REACH,
  hasBeat,
  isWalkableOutside,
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
    expect(fired).toEqual(['owl', 'dog', 'moon', 'gate', 'pass', 'door']);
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
