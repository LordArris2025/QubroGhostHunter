/** Every sound that matters for play has a visual cue on screen (R17.5), for deaf and hard-of-hearing players. */
export const CUE_IDS = [
  'owl',
  'dog',
  'dogStops',
  'cry',
  'leaves',
  'feet',
  'creak',
  'giggle',
  'running',
  'doorShut',
  'click',
  'floorCreak',
  'chandelier',
  'groan',
  'page',
] as const;
export type CueId = (typeof CUE_IDS)[number];

/** Short captions in the style of subtitles. `click` and footsteps have none: they are the player's own. */
export const CAPTIONS: Readonly<Partial<Record<CueId, string>>> = {
  owl: '[an owl calls from the dark]',
  dog: '[a dog barks far away]',
  dogStops: '[the dog stops barking at once]',
  cry: '[a very faint, far-off cry]',
  leaves: '[leaves rustle]',
  feet: '[soft footsteps in the bushes]',
  creak: '[the iron gate creaks]',
  giggle: '[a small giggle by the door]',
  running: '[tiny feet run away inside]',
  doorShut: '[the door shuts behind you]',
  floorCreak: '[a floorboard creaks somewhere in the hall]',
  chandelier: '[the chandelier creaks overhead]',
  groan: '[the old house groans]',
  page: '[pages turn]',
};
