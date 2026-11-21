import type { ItemId } from './manor';

export type Inventory = readonly ItemId[];

export const EMPTY_INVENTORY: Inventory = [];

export function hasItem(inv: Inventory, item: ItemId): boolean {
  return inv.includes(item);
}

/** Returns the same inventory if the item is already held (no duplicates). */
export function addItem(inv: Inventory, item: ItemId): Inventory {
  return inv.includes(item) ? inv : [...inv, item];
}
