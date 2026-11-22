import { START_PHONE, stepBattery, toggleLight as togglePhoneLight, type PhoneState } from './battery';
import { addItem, EMPTY_INVENTORY, hasItem, type Inventory } from './inventory';
import { createGhost, stepGhost, type Ghost } from './ghost';
import {
  canPass,
  INITIAL_ROOM_ITEMS,
  ITEM_IDS,
  shortestPath,
  START_ROOM,
  type ItemId,
  type RoomId,
} from './manor';
import { NOTES, type NoteId } from './notes';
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
  /** Notes the player has read, in order, without duplicates (R4.6). */
  readonly notesRead: readonly NoteId[];
  readonly sanity: number;
  /** Phone battery, 0..100 (R5.5). */
  readonly battery: number;
  /** The phone light. Only the battery rule in `battery.ts` may turn it on. */
  readonly lightOn: boolean;
  /** True from battery 0 until the relight level; the light is refused meanwhile (R5.4). */
  readonly exhausted: boolean;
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
    notesRead: [],
    sanity: MAX_SANITY,
    ...START_PHONE,
    ghost: createGhost(GHOST_START_ROOM),
    status: 'playing',
    lossReason: null,
    time: 0,
  };
}

/** Testing aid (`?items=all`): the player holds every item and no room has any left. */
export function withAllItems(state: GameState): GameState {
  const empty: Record<RoomId, readonly ItemId[]> = {
    foyer: [],
    library: [],
    kitchen: [],
    ballroom: [],
    bathroom: [],
    cellar: [],
    attic: [],
  };
  return { ...state, inventory: [...ITEM_IDS], roomItems: empty };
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

function phoneOf(state: GameState): PhoneState {
  return { battery: state.battery, lightOn: state.lightOn, exhausted: state.exhausted };
}

/**
 * Records that the player read a note. The note must lie in the player's room. Reading it again, or
 * a note from another room, returns the same state (the screen can still show it again).
 */
export function readNote(state: GameState, note: NoteId): GameState {
  if (state.status !== 'playing') return state;
  if (NOTES[note].room !== state.room) return state;
  if (state.notesRead.includes(note)) return state;
  return { ...state, notesRead: [...state.notesRead, note] };
}

/** Switches the phone light (F). A refused switch-on returns the same state (R5.4). */
export function toggleLight(state: GameState): GameState {
  if (state.status !== 'playing') return state;
  const before = phoneOf(state);
  const after = togglePhoneLight(before);
  return after === before ? state : { ...state, ...after };
}

/** Facts the renderer reports each frame. Grows with later tasks (beam hits, breath, mirror). */
export interface TickInput {
  /** True if a candle burns in the player's room (R6.1). */
  readonly roomLit: boolean;
}

/** Advances time by `dt` seconds: battery, then ghost and sanity, then win and lose (design section 4). */
export function tick(state: GameState, dt: number, input: TickInput, rng: Rng): GameState {
  if (state.status !== 'playing') return state;
  if (!Number.isFinite(dt) || dt <= 0) return state;
  const phone = stepBattery(phoneOf(state), dt);
  const sanity = stepSanity(state.sanity, dt, {
    lit: phone.lightOn || input.roomLit,
    ghostDistance: ghostDistance(state),
  });
  const ghost = stepGhost(state.ghost, dt, state.room, sanity, rng);
  return evaluate({ ...state, ...phone, sanity, ghost, time: state.time + dt });
}
