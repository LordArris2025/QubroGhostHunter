import type { RoomId } from './manor';

/**
 * The house's handwritten notes (design section 3). English, with Malay folklore terms. Every note
 * says "in folklore" for what comes from folklore and labels the project's own inventions (R21.5).
 * No religious content, no gore (R21).
 */
export const NOTE_IDS = ['cry', 'toyol', 'penanggal', 'water', 'bottles', 'final'] as const;
export type NoteId = (typeof NOTE_IDS)[number];

export interface Note {
  readonly id: NoteId;
  readonly room: RoomId;
  readonly title: string;
  readonly text: string;
}

export const NOTES: Readonly<Record<NoteId, Note>> = {
  cry: {
    id: 'cry',
    room: 'foyer',
    title: 'The cry',
    text:
      'If you hear her cry, listen to how loud it is. In folklore the pontianak cries the wrong way round: ' +
      'a faint cry means she is close, a loud cry means she is far. I wish I had believed that sooner.',
  },
  toyol: {
    id: 'toyol',
    room: 'kitchen',
    title: 'Small hands',
    text:
      'Things go missing from the kitchen. In folklore a toyol is a small spirit kept by a master to steal, ' +
      'and it is said to love sweets. Leave sweets out and it forgets everything else. ' +
      '(That it runs from bright light is my own guess, not folklore.)',
  },
  penanggal: {
    id: 'penanggal',
    room: 'library',
    title: 'The ballroom windows',
    text:
      'At night something glows between the ballroom windows and drifts without a sound. In folklore the ' +
      'penanggal is said to fear thorns, and a branch of limau purut is kept in the house for it. ' +
      'Do not shine your light in its face for long. (How the light works on it is my own idea.)',
  },
  water: {
    id: 'water',
    room: 'bathroom',
    title: 'The water',
    text:
      'The bath water rises and falls and no pipe explains it. In folklore a hantu air lives in still water ' +
      'and pulls at people who linger. Leave before the water is high. ' +
      '(Putting her in a bathroom is my own invention; folklore keeps her in rivers and wells.)',
  },
  bottles: {
    id: 'bottles',
    room: 'cellar',
    title: 'The bottles',
    text:
      'I kept my glass bottles down here, and now they lie broken. I believed I could hold what I found. ' +
      'In folklore the jiangshi comes from Chinese tradition: it hops, and is said to sense the living by ' +
      'their breath. (The bottles are my own invention.)',
  },
  final: {
    id: 'final',
    room: 'attic',
    title: 'Last note',
    text:
      'I could not destroy her, and no one can. In folklore the pontianak is calmed, never destroyed. ' +
      'Wait until she turns away from you, shine your light, and close her in a bottle. ' +
      '(Sealing the bottle with an iron nail is my own idea.) Forgive me.',
  },
};

export function notesInRoom(room: RoomId): Note[] {
  return NOTE_IDS.map((id) => NOTES[id]).filter((n) => n.room === room);
}
