export const ROOM_IDS = [
  'foyer',
  'library',
  'kitchen',
  'ballroom',
  'bathroom',
  'cellar',
  'attic',
] as const;
export type RoomId = (typeof ROOM_IDS)[number];

export const ITEM_IDS = ['nail', 'sweets', 'thorn', 'mirror', 'cellarKey', 'atticKey'] as const;
export type ItemId = (typeof ITEM_IDS)[number];

export interface Door {
  readonly a: RoomId;
  readonly b: RoomId;
  /** Item that unlocks this door. Undefined means always open. */
  readonly lockedBy?: ItemId;
}

export const START_ROOM: RoomId = 'foyer';

export const DOORS: readonly Door[] = [
  { a: 'foyer', b: 'library' },
  { a: 'foyer', b: 'kitchen' },
  { a: 'foyer', b: 'ballroom' },
  { a: 'library', b: 'bathroom' },
  { a: 'kitchen', b: 'cellar', lockedBy: 'cellarKey' },
  { a: 'ballroom', b: 'attic', lockedBy: 'atticKey' },
];

/**
 * Where each item lies at the start (design section 3). Until task 13 the nail lies on the
 * kitchen floor; from then on the toyol holds it (R4.1). Bottles are a count, not an item.
 */
export const INITIAL_ROOM_ITEMS: Readonly<Record<RoomId, readonly ItemId[]>> = {
  foyer: [],
  library: ['mirror', 'cellarKey'],
  kitchen: ['nail', 'sweets'],
  ballroom: ['thorn'],
  bathroom: ['atticKey'],
  cellar: [],
  attic: [],
};
export function findDoor(x: RoomId, y: RoomId): Door | undefined {
  return DOORS.find((d) => (d.a === x && d.b === y) || (d.a === y && d.b === x));
}

/** Rooms directly connected to `room`, ignoring locks. */
export function adjacentRooms(room: RoomId): RoomId[] {
  const out: RoomId[] = [];
  for (const d of DOORS) {
    if (d.a === room) out.push(d.b);
    else if (d.b === room) out.push(d.a);
  }
  return out;
}

/** True if a player holding `held` can walk from `from` to `to` in one step. */
export function canPass(from: RoomId, to: RoomId, held: readonly ItemId[]): boolean {
  const door = findDoor(from, to);
  if (!door) return false;
  return door.lockedBy === undefined || held.includes(door.lockedBy);
}

/** Rooms reachable from `start` by a player holding exactly `held`. Includes `start`. */
export function reachableRooms(start: RoomId, held: readonly ItemId[]): RoomId[] {
  const seen = new Set<RoomId>([start]);
  const queue: RoomId[] = [start];
  while (queue.length > 0) {
    const room = queue.shift() as RoomId;
    for (const next of adjacentRooms(room)) {
      if (!seen.has(next) && canPass(room, next, held)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return [...seen];
}

/** Shortest path ignoring locks (ghost movement). Includes both ends. */
export function shortestPath(from: RoomId, to: RoomId): RoomId[] {
  const prev = new Map<RoomId, RoomId>();
  const seen = new Set<RoomId>([from]);
  const queue: RoomId[] = [from];
  while (queue.length > 0) {
    const room = queue.shift() as RoomId;
    if (room === to) break;
    for (const next of adjacentRooms(room)) {
      if (!seen.has(next)) {
        seen.add(next);
        prev.set(next, room);
        queue.push(next);
      }
    }
  }
  const path: RoomId[] = [to];
  let cur = to;
  while (cur !== from) {
    const p = prev.get(cur);
    if (p === undefined) throw new Error(`no path from ${from} to ${to}`);
    path.unshift(p);
    cur = p;
  }
  return path;
}

/**
 * True if every item can be collected starting from START_ROOM with nothing held.
 * Repeatedly collects items from reachable rooms until nothing new is found.
 */
export function isSolvable(
  items: Readonly<Record<RoomId, readonly ItemId[]>> = INITIAL_ROOM_ITEMS,
): boolean {
  let held: ItemId[] = [];
  for (;;) {
    const found = reachableRooms(START_ROOM, held).flatMap((r) => items[r]);
    const next = ITEM_IDS.filter((i) => found.includes(i));
    if (next.length === held.length) break;
    held = next;
  }
  const total = ROOM_IDS.reduce((n, r) => n + items[r].length, 0);
  return held.length === total && reachableRooms(START_ROOM, held).length === ROOM_IDS.length;
}
