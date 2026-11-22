import { describe, expect, it } from 'vitest';
import { ROOM_IDS } from './manor';
import { NOTE_IDS, NOTES, notesInRoom } from './notes';

describe('notes', () => {
  it('has six notes with their own id, a valid room, a title and text', () => {
    expect(NOTE_IDS).toHaveLength(6);
    for (const id of NOTE_IDS) {
      const n = NOTES[id];
      expect(n.id).toBe(id);
      expect(ROOM_IDS).toContain(n.room);
      expect(n.title.length).toBeGreaterThan(0);
      expect(n.text.length).toBeGreaterThan(60);
    }
  });

  it('puts one note in each of foyer, kitchen, library, bathroom, cellar and attic', () => {
    expect(NOTE_IDS.map((id) => NOTES[id].room).sort()).toEqual(
      ['attic', 'bathroom', 'cellar', 'foyer', 'kitchen', 'library'],
    );
    expect(notesInRoom('ballroom')).toEqual([]);
    expect(notesInRoom('foyer').map((n) => n.id)).toEqual(['cry']);
  });

  it('presents folklore as "in folklore" and labels inventions (R21.5)', () => {
    for (const id of NOTE_IDS) {
      expect(NOTES[id].text.toLowerCase()).toContain('in folklore');
    }
    // The inventions named in design section 10 are labelled as the writer's own.
    for (const id of ['toyol', 'penanggal', 'water', 'bottles', 'final'] as const) {
      expect(NOTES[id].text).toContain('my own');
    }
  });

  it('keeps the respect rules (R21): no pocong, no religious content, no gore', () => {
    const banned = /pocong|prayer|pray|verse|quran|allah|bomoh|blood|gore|organ|intestin|corpse/i;
    for (const id of NOTE_IDS) {
      expect(`${NOTES[id].title} ${NOTES[id].text}`).not.toMatch(banned);
    }
  });
});
