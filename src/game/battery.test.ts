import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  BATTERY_DRAIN,
  BATTERY_RECHARGE,
  canLight,
  MAX_BATTERY,
  RELIGHT_LEVEL,
  START_PHONE,
  stepBattery,
  toggleLight,
  type PhoneState,
} from './battery';

const on: PhoneState = { battery: 50, lightOn: true, exhausted: false };

describe('battery', () => {
  it('starts full with the light off', () => {
    expect(START_PHONE).toEqual({ battery: 100, lightOn: false, exhausted: false });
  });

  it('drains while the light is on (R5.2)', () => {
    expect(stepBattery(on, 10).battery).toBeCloseTo(50 - BATTERY_DRAIN * 10);
  });

  it('recharges while the light is off (R5.3)', () => {
    const off: PhoneState = { battery: 50, lightOn: false, exhausted: false };
    expect(stepBattery(off, 10).battery).toBeCloseTo(50 + BATTERY_RECHARGE * 10);
  });

  it('turns the light off at 0 and marks the phone exhausted (R5.4)', () => {
    const s = stepBattery({ battery: 0.5, lightOn: true, exhausted: false }, 5);
    expect(s).toEqual({ battery: 0, lightOn: false, exhausted: true });
  });

  it('refuses the light until the relight level is reached (R5.4)', () => {
    const dead: PhoneState = { battery: 0, lightOn: false, exhausted: true };
    expect(toggleLight(dead)).toBe(dead);
    const recharging = stepBattery(dead, 10); // 5 percent
    expect(recharging.exhausted).toBe(true);
    expect(toggleLight(recharging)).toBe(recharging);
    const ready = stepBattery(recharging, 25); // 17.5 percent
    expect(ready.exhausted).toBe(false);
    expect(toggleLight(ready).lightOn).toBe(true);
  });

  it('lets the player relight a low but not exhausted battery', () => {
    expect(canLight({ battery: 3, lightOn: false, exhausted: false })).toBe(true);
    expect(RELIGHT_LEVEL).toBe(15);
  });

  it('toggles the light on and off', () => {
    const off = toggleLight(START_PHONE);
    expect(off.lightOn).toBe(true);
    expect(toggleLight(off).lightOn).toBe(false);
  });

  it('ignores invalid dt', () => {
    for (const dt of [0, -1, NaN, Infinity]) expect(stepBattery(on, dt)).toBe(on);
  });

  it('keeps the battery in 0..100 and never lights an exhausted phone', () => {
    const step = fc.record({
      dt: fc.double({ min: 0, max: 500, noNaN: true }),
      toggle: fc.boolean(),
    });
    fc.assert(
      fc.property(fc.array(step, { maxLength: 80 }), (steps) => {
        let p = START_PHONE;
        for (const { dt, toggle } of steps) {
          p = stepBattery(toggle ? toggleLight(p) : p, dt);
          if (p.battery < 0 || p.battery > MAX_BATTERY) return false;
          if (p.exhausted && p.lightOn) return false;
          if (p.lightOn && p.battery <= 0) return false;
        }
        return true;
      }),
    );
  });
});
