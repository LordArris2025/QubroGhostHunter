import { describe, expect, it } from 'vitest';
import { createGame } from '../game/game';
import { formatStatus } from './status';

describe('status line', () => {
  it('shows room, light, battery, sanity, bottles and items on one line', () => {
    const text = formatStatus(createGame());
    expect(text).toBe(
      'Room foyer · Light off (F) · Battery 100% · Sanity 100 · Bottles 3 · Items none',
    );
    expect(text).not.toContain('\n');
  });

  it('says when the light is on', () => {
    expect(formatStatus({ ...createGame(), lightOn: true })).toContain('Light on (F)');
  });

  it('says why the light is refused after the battery ran out', () => {
    const text = formatStatus({ ...createGame(), battery: 0, exhausted: true });
    expect(text).toContain('Light out, back at 15%');
    expect(text).toContain('Battery 0%');
  });

  it('lists the items held', () => {
    expect(formatStatus({ ...createGame(), inventory: ['nail', 'atticKey'] })).toContain(
      'Items nail, atticKey',
    );
  });
});
