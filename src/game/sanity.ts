export const MAX_SANITY = 100;

export const DARK_DRAIN = 1.5;
export const GHOST_SAME_ROOM_DRAIN = 3;
export const GHOST_ADJACENT_DRAIN = 1.5;
export const LIGHT_RESTORE = 1;

export interface SanityInput {
  /** True if the player is lit by a flashlight or a lit room. */
  lit: boolean;
  hasLantern: boolean;
  /** Ghost distance in rooms: 0 = same room, 1 = adjacent. */
  ghostDistance: number;
}

/** Sanity change per second. Negative drains, positive restores. */
export function sanityRate(input: SanityInput): number {
  const inLight = input.lit || input.hasLantern;
  let rate = 0;
  if (!inLight) rate -= DARK_DRAIN;
  if (input.ghostDistance <= 0) rate -= GHOST_SAME_ROOM_DRAIN;
  else if (input.ghostDistance === 1) rate -= GHOST_ADJACENT_DRAIN;
  else if (inLight) rate += LIGHT_RESTORE;
  return rate;
}

export function clampSanity(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(MAX_SANITY, Math.max(0, value));
}

export function stepSanity(sanity: number, dt: number, input: SanityInput): number {
  return clampSanity(sanity + sanityRate(input) * dt);
}
