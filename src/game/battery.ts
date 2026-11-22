export const MAX_BATTERY = 100;
/** Battery lost per second while the phone light is on (about 2 minutes of light). */
export const BATTERY_DRAIN = 0.8;
/** Battery gained per second while the phone light is off. */
export const BATTERY_RECHARGE = 0.5;
/** After the battery ran out, the light stays refused until the battery reaches this level (R5.4). */
export const RELIGHT_LEVEL = 15;
/** Battery cost of a banish (used from task 10). */
export const BANISH_COST = 20;

export interface PhoneState {
  readonly battery: number;
  readonly lightOn: boolean;
  /** True from the moment the battery hit 0 until it reaches RELIGHT_LEVEL again. */
  readonly exhausted: boolean;
}

export const START_PHONE: PhoneState = { battery: MAX_BATTERY, lightOn: false, exhausted: false };

export function clampBattery(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(MAX_BATTERY, Math.max(0, value));
}

/** True if the player may turn the light on now. */
export function canLight(phone: PhoneState): boolean {
  return !phone.exhausted && phone.battery > 0;
}

/** Toggles the light. A refused switch-on returns the same object. */
export function toggleLight(phone: PhoneState): PhoneState {
  if (phone.lightOn) return { ...phone, lightOn: false };
  return canLight(phone) ? { ...phone, lightOn: true } : phone;
}

/** Advances the battery by `dt` seconds. Invalid or zero `dt` returns the same object. */
export function stepBattery(phone: PhoneState, dt: number): PhoneState {
  if (!Number.isFinite(dt) || dt <= 0) return phone;
  if (phone.lightOn) {
    const battery = clampBattery(phone.battery - BATTERY_DRAIN * dt);
    if (battery <= 0) return { battery: 0, lightOn: false, exhausted: true };
    return { ...phone, battery };
  }
  const battery = clampBattery(phone.battery + BATTERY_RECHARGE * dt);
  return { ...phone, battery, exhausted: phone.exhausted && battery < RELIGHT_LEVEL };
}
