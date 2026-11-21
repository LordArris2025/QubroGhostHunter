import { adjacentRooms, shortestPath, type RoomId } from './manor';
import { pick, type Rng } from './rng';

export type GhostMode = 'wander' | 'stalk' | 'hunt';

export const STALK_BELOW = 60;
export const HUNT_BELOW = 30;

/** Seconds between ghost moves, per mode. */
export const MOVE_INTERVAL: Readonly<Record<GhostMode, number>> = {
  wander: 8,
  stalk: 5,
  hunt: 2.5,
};

export interface Ghost {
  readonly room: RoomId;
  readonly mode: GhostMode;
  /** Seconds until the next move. */
  readonly timer: number;
}

export function modeForSanity(sanity: number): GhostMode {
  if (sanity < HUNT_BELOW) return 'hunt';
  if (sanity < STALK_BELOW) return 'stalk';
  return 'wander';
}

export function createGhost(room: RoomId): Ghost {
  return { room, mode: 'wander', timer: MOVE_INTERVAL.wander };
}

/** Advances the ghost by `dt` seconds. Makes at most one move per call. */
export function stepGhost(
  ghost: Ghost,
  dt: number,
  playerRoom: RoomId,
  sanity: number,
  rng: Rng,
): Ghost {
  const mode = modeForSanity(sanity);
  let timer = Math.min(ghost.timer, MOVE_INTERVAL[mode]) - dt;
  let room = ghost.room;

  if (timer <= 0) {
    if (mode === 'wander') {
      room = pick(rng, adjacentRooms(room));
    } else {
      const path = shortestPath(room, playerRoom);
      room = path[1] ?? room;
    }
    timer = MOVE_INTERVAL[mode];
  }
  return { room, mode, timer };
}
