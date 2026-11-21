import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { addItem, EMPTY_INVENTORY, hasItem } from './inventory';
import { ITEM_IDS } from './manor';

describe('inventory', () => {
  it('adds an item', () => {
    const inv = addItem(EMPTY_INVENTORY, 'lantern');
    expect(hasItem(inv, 'lantern')).toBe(true);
    expect(hasItem(inv, 'talisman')).toBe(false);
  });

  it('does not mutate the previous inventory', () => {
    addItem(EMPTY_INVENTORY, 'lantern');
    expect(EMPTY_INVENTORY).toEqual([]);
  });

  it('never holds duplicates', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...ITEM_IDS)), (items) => {
        const inv = items.reduce(addItem, EMPTY_INVENTORY);
        return new Set(inv).size === inv.length && items.every((i) => inv.includes(i));
      }),
    );
  });
});
