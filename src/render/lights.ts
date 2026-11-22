import { PerspectiveCamera, PointLight, Scene, SpotLight } from 'three';
import { ROOM_RECTS } from '../game/layout';
import type { RoomId } from '../game/manor';

/**
 * Light is scarce. Warm light comes from a few candles and the phone light (off until the player
 * presses F); the only cool light is faint moonlight. Everything else stays dark. All values can be scaled with
 * `?light=1.5` in the address while tuning. Flicker is gentle (no blackouts, no strobing) and
 * is reduced when the browser asks for reduced motion.
 */

interface Flicker {
  light: PointLight;
  base: number;
  phase: number;
}

/** Warm candles: only in some rooms, so most of the house is dark. */
const CANDLES: ReadonlyArray<{ room: RoomId; dx: number; dz: number; intensity: number }> = [
  { room: 'foyer', dx: 1.5, dz: 1.5, intensity: 30 },
  { room: 'library', dx: 1.0, dz: -1.5, intensity: 40 },
  { room: 'kitchen', dx: -1.0, dz: 1.5, intensity: 40 },
  { room: 'bathroom', dx: 1.0, dz: 1.0, intensity: 28 },
];

/** Faint cool light as if from the windows. */
const MOONLIT: ReadonlyArray<{ room: RoomId; intensity: number }> = [
  { room: 'foyer', intensity: 14 },
  { room: 'library', intensity: 10 },
  { room: 'ballroom', intensity: 22 },
  { room: 'attic', intensity: 10 },
];

export interface Lighting {
  update(dt: number): void;
  /** Shows or hides the phone light. The battery rule in `game/battery.ts` decides when (R5). */
  setPhoneLight(on: boolean): void;
  /** True if a candle burns in `room`. Reported to the game as `TickInput.roomLit` (R6.1). */
  hasCandle(room: RoomId): boolean;
}

export function createLighting(scene: Scene, camera: PerspectiveCamera): Lighting {
  const requested = Number(new URLSearchParams(window.location.search).get('light'));
  const scale = Number.isFinite(requested) && requested > 0 ? requested : 1;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const amount = calm ? 0.25 : 1; // how much the flames move

  const flickers: Flicker[] = [];
  let seed = 0;

  for (const c of CANDLES) {
    const r = ROOM_RECTS[c.room];
    const light = new PointLight(0xff9a4a, c.intensity * scale, 10, 2);
    light.position.set((r.minX + r.maxX) / 2 + c.dx, 1.1, (r.minZ + r.maxZ) / 2 + c.dz);
    scene.add(light);
    flickers.push({ light, base: c.intensity * scale, phase: seed++ * 1.7 });
  }

  for (const m of MOONLIT) {
    const r = ROOM_RECTS[m.room];
    const light = new PointLight(0x5f7fb8, m.intensity * scale, 11, 2);
    light.position.set((r.minX + r.maxX) / 2, 2.2, (r.minZ + r.maxZ) / 2);
    scene.add(light);
  }

  // The camera must be part of the scene for lights attached to it to move with it.
  scene.add(camera);

  const flash = new SpotLight(0xfff0d8, 220 * scale, 30, 0.42, 0.55, 2);
  flash.position.set(0.12, -0.1, 0);
  flash.target.position.set(0, 0, -6);
  camera.add(flash);
  camera.add(flash.target);


  let on = false;
  let t = 0;

  return {
    setPhoneLight(value) {
      on = value;
    },
    hasCandle(room) {
      return CANDLES.some((c) => c.room === room);
    },
    update(dt) {
      t += dt;
      for (const f of flickers) {
        const n =
          0.5 * Math.sin(t * 7 + f.phase) +
          0.3 * Math.sin(t * 13.3 + f.phase * 2.1) +
          0.2 * Math.sin(t * 23 + f.phase * 3.7);
        f.light.intensity = f.base * (1 + 0.14 * amount * n);
      }
      // The phone light shivers a little. Only the battery rule turns it off.
      const shake = 1 + 0.03 * amount * Math.sin(t * 17) * Math.sin(t * 5.3);
      flash.intensity = on ? 220 * scale * shake : 0;
    },
  };
}
