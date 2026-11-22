import { addItem, EMPTY_INVENTORY, hasItem, type Inventory } from './inventory';
import { createGhost, stepGhost, type Ghost } from './ghost';
import {
  canPass,
  INITIAL_ROOM_ITEMS,
  shortestPath,
  START_ROOM,
  type ItemId,
  type RoomId,
} from './manor';
import type { Rng } from './rng';
import { MAX_SANITY, stepSanity } from './sanity';

export type GameStatus = 'playing' | 'won' | 'lost';
export type LossReason = 'sanity' | 'ghost';

export interface GameState {
  readonly room: RoomId;
  readonly inventory: Inventory;
  /** Empty bottles left. A bottle is used up only by a capture (R4.5). */
  readonly bottles: number;
  readonly roomItems: Readonly<Record<RoomId, readonly ItemId[]>>;
  readonly sanity: number;
  readonly ghost: Ghost;
  readonly status: GameStatus;
  readonly lossReason: LossReason | null;
  /** Elapsed play time in seconds. */
  readonly time: number;
}

export const START_BOTTLES = 3;
export const GHOST_START_ROOM: RoomId = 'ballroom';

export function createGame(): GameState {
  return {
    room: START_ROOM,
    inventory: EMPTY_INVENTORY,
    bottles: START_BOTTLES,
    roomItems: INITIAL_ROOM_ITEMS,
    sanity: MAX_SANITY,
    ghost: createGhost(GHOST_START_ROOM),
    status: 'playing',
    lossReason: null,
    time: 0,
  };
}

/** Number of doors between the ghost and the player. 0 means the same room. */
export function ghostDistance(state: GameState): number {
  return shortestPath(state.ghost.room, state.room).length - 1;
}

/** Applies win/lose rules. Losing is checked before winning. */
function evaluate(state: GameState): GameState {
  if (state.status !== 'playing') return state;
  if (state.sanity <= 0) {
    return { ...state, status: 'lost', lossReason: 'sanity' };
  }
  if (state.ghost.room === state.room && state.ghost.mode === 'hunt') {
    return { ...state, status: 'lost', lossReason: 'ghost' };
  }
  // Placeholder win until the pontianak finale (task 10): enter the attic holding the nail.
  if (state.room === 'attic' && hasItem(state.inventory, 'nail')) {
    return { ...state, status: 'won' };
  }
  return state;
}

/** Moves the player through a door. Refused moves return the same state object. */
export function move(state: GameState, to: RoomId): GameState {
  if (state.status !== 'playing') return state;
  if (!canPass(state.room, to, state.inventory)) return state;
  return evaluate({ ...state, room: to });
}

/** Picks up `item` from the current room. Returns the same state if it is not here. */
export function pickUp(state: GameState, item: ItemId): GameState {
  if (state.status !== 'playing') return state;
  const here = state.roomItems[state.room];
  if (!here.includes(item)) return state;
  return {
    ...state,
    inventory: addItem(state.inventory, item),
    roomItems: { ...state.roomItems, [state.room]: here.filter((i) => i !== item) },
  };
}

/** Advances time by `dt` seconds. `lit` is true if the player is lit by flashlight or room light. */
export function tick(state: GameState, dt: number, lit: boolean, rng: Rng): GameState {
  if (state.status !== 'playing') return state;
  if (!Number.isFinite(dt) || dt <= 0) return state;

  const sanity = stepSanity(state.sanity, dt, {
    lit,
    ghostDistance: ghostDistance(state),
  });
  const ghost = stepGhost(state.ghost, dt, state.room, sanity, rng);
  return evaluate({ ...state, sanity, ghost, time: state.time + dt });
}
