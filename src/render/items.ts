import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from 'three';
import { ROOM_RECTS } from '../game/layout';
import { ITEM_IDS, ROOM_IDS, type ItemId, type RoomId } from '../game/manor';

/**
 * Temporary item markers for task 8: small coloured blocks on the floor that the player picks up by
 * walking over them. Task 9 replaces this with `E` pickup and sprites from the gadget icons.
 */

/** Where each item lies, as an offset from the centre of its room. */
const SPOTS: Readonly<Record<ItemId, { room: RoomId; dx: number; dz: number }>> = {
  nail: { room: 'kitchen', dx: -1.5, dz: -1.5 },
  sweets: { room: 'kitchen', dx: 1.5, dz: -1.5 },
  mirror: { room: 'library', dx: -1.5, dz: 1.5 },
  cellarKey: { room: 'library', dx: 1.5, dz: -1.0 },
  thorn: { room: 'ballroom', dx: 2.0, dz: 0 },
  atticKey: { room: 'bathroom', dx: 0, dz: 1.5 },
};

const COLOURS: Readonly<Record<ItemId, number>> = {
  nail: 0xd0d6dc,
  sweets: 0xe86aa0,
  mirror: 0x9fd0e8,
  cellarKey: 0xe0b44a,
  thorn: 0x6fae5a,
  atticKey: 0xe0b44a,
};

/** How close the player must be, in metres on the floor, to pick an item up. */
export const PICKUP_RADIUS = 0.8;

export interface ItemMarkers {
  readonly group: Group;
  /** Shows a marker only while its item still lies in a room. */
  sync(roomItems: Readonly<Record<RoomId, readonly ItemId[]>>): void;
  /** Items lying in `room` within PICKUP_RADIUS of the point. */
  near(room: RoomId, x: number, z: number, roomItems: readonly ItemId[]): ItemId[];
}

function spotPosition(item: ItemId): { x: number; z: number } {
  const spot = SPOTS[item];
  const r = ROOM_RECTS[spot.room];
  return { x: (r.minX + r.maxX) / 2 + spot.dx, z: (r.minZ + r.maxZ) / 2 + spot.dz };
}

export function createItemMarkers(): ItemMarkers {
  const group = new Group();
  group.name = 'item-markers';
  const geometry = new BoxGeometry(0.22, 0.22, 0.22);
  const meshes = new Map<ItemId, Mesh>();
  for (const item of ITEM_IDS) {
    const mesh = new Mesh(geometry, new MeshBasicMaterial({ color: COLOURS[item] }));
    const p = spotPosition(item);
    mesh.position.set(p.x, 0.2, p.z);
    mesh.rotation.y = 0.6;
    mesh.name = `item-${item}`;
    group.add(mesh);
    meshes.set(item, mesh);
  }
  return {
    group,
    sync(roomItems) {
      const lying = new Set<ItemId>(ROOM_IDS.flatMap((r) => roomItems[r]));
      for (const [item, mesh] of meshes) mesh.visible = lying.has(item);
    },
    near(room, x, z, roomItems) {
      return roomItems.filter((item) => {
        if (SPOTS[item].room !== room) return false;
        const p = spotPosition(item);
        return Math.hypot(p.x - x, p.z - z) <= PICKUP_RADIUS;
      });
    },
  };
}
