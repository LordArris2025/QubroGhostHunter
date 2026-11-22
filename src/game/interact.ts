import type { GameState } from './game';
import { DOORWAYS, ROOM_RECTS } from './layout';
import { canPass, findDoor, type ItemId, type RoomId } from './manor';
import { NOTE_IDS, NOTES, type NoteId } from './notes';

/** Where things lie, as a floor position in metres. Offsets are from the centre of the room. */
export interface Spot {
  readonly room: RoomId;
  readonly x: number;
  readonly z: number;
}

function spot(room: RoomId, dx: number, dz: number): Spot {
  const r = ROOM_RECTS[room];
  return { room, x: (r.minX + r.maxX) / 2 + dx, z: (r.minZ + r.maxZ) / 2 + dz };
}

/** Items lie where `INITIAL_ROOM_ITEMS` in manor.ts says; a test keeps the two in step. */
export const ITEM_SPOTS: Readonly<Record<ItemId, Spot>> = {
  nail: spot('kitchen', -1.5, -1.5),
  sweets: spot('kitchen', 1.5, -1.5),
  mirror: spot('library', -1.5, 1.5),
  cellarKey: spot('library', 1.5, -1.0),
  thorn: spot('ballroom', 2.0, 0),
  atticKey: spot('bathroom', 0, 1.5),
};

/** Each note lies in the room named by `NOTES`. */
export const NOTE_SPOTS: Readonly<Record<NoteId, Spot>> = {
  cry: spot('foyer', -1.5, -2.0),
  toyol: spot('kitchen', 2.5, 1.5),
  penanggal: spot('library', 0, 2.2),
  water: spot('bathroom', -1.5, -1.5),
  bottles: spot('cellar', 1.5, 1.0),
  final: spot('attic', 1.5, 0),
};

/** How far the player can reach, in metres on the floor. */
export const REACH = 1.8;
/** Half the width of the view cone used to choose a target, in radians (about 40 degrees). */
export const VIEW_HALF_ANGLE = 0.7;

export type Target =
  | { readonly kind: 'item'; readonly item: ItemId; readonly x: number; readonly z: number }
  | { readonly kind: 'note'; readonly note: NoteId; readonly x: number; readonly z: number }
  | { readonly kind: 'door'; readonly key: ItemId; readonly x: number; readonly z: number };

/** Everything the player could use with `E` in the current room: items, notes and locked doors. */
export function targetsIn(state: GameState): Target[] {
  const out: Target[] = [];
  for (const item of state.roomItems[state.room]) {
    const s = ITEM_SPOTS[item];
    out.push({ kind: 'item', item, x: s.x, z: s.z });
  }
  for (const note of NOTE_IDS) {
    if (NOTES[note].room !== state.room) continue;
    const s = NOTE_SPOTS[note];
    out.push({ kind: 'note', note, x: s.x, z: s.z });
  }
  for (const d of DOORWAYS) {
    if (d.a !== state.room && d.b !== state.room) continue;
    if (canPass(d.a, d.b, state.inventory)) continue;
    const key = findDoor(d.a, d.b)?.lockedBy;
    if (key) out.push({ kind: 'door', key, x: d.x, z: d.z });
  }
  return out;
}

/**
 * The target `E` acts on: the nearest one within REACH that lies inside the view cone. `yaw` is the
 * camera yaw in radians; 0 faces north (-z), as in `render/controls.ts`.
 */
export function pickTarget(
  targets: readonly Target[],
  x: number,
  z: number,
  yaw: number,
): Target | null {
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  let best: Target | null = null;
  let bestDistance = Infinity;
  for (const t of targets) {
    const dx = t.x - x;
    const dz = t.z - z;
    const distance = Math.hypot(dx, dz);
    if (distance > REACH || distance >= bestDistance) continue;
    // Very close things count as in view, so the player does not have to aim at their feet.
    if (distance > 0.5) {
      const cos = (dx * fx + dz * fz) / distance;
      if (Math.acos(Math.min(1, Math.max(-1, cos))) > VIEW_HALF_ANGLE) continue;
    }
    best = t;
    bestDistance = distance;
  }
  return best;
}

const KEY_NAMES: Readonly<Record<ItemId, string>> = {
  nail: 'iron nail',
  sweets: 'sweets',
  thorn: 'thorn branch',
  mirror: 'hand mirror',
  cellarKey: 'cellar key',
  atticKey: 'attic key',
};

export function itemName(item: ItemId): string {
  return KEY_NAMES[item];
}

/** The prompt line shown while a target is in reach (R17.6). */
export function promptFor(target: Target): string {
  if (target.kind === 'item') return `E: pick up ${itemName(target.item)}`;
  if (target.kind === 'note') return 'E: read the note';
  return 'E: try the door';
}

/** The message after `E` on a locked door (R3.3). */
export function lockedMessage(key: ItemId): string {
  return `Locked. It needs the ${itemName(key)}.`;
}
