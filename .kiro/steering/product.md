# Product: Qubro Ghost Hunter

Entry for Kiroween 2026, Costume Contest category. Design approved by the owner on 2026-11-22
(plan "Pelan Reka Bentuk", 14 decisions).

## Pitch

A first-person ghost hunt in the browser. A gothic colonial manor stands beside a kampung
graveyard, and Malaysian folklore ghosts live in it. The hunter carries a phone (cold, modern,
glowing HUD) and a bag of glass bottles. The house answers with handwritten notes (warm, analog,
unsettling). The design is the main feature: fog, moonlight, red eyes in the dark, inverted
sound, and the clash between the phone and the notes.

## Core loop (one verb)

1. Prologue outside: graveyard lane, full moon, iron gate, front door (2D backdrops from `public/art/`).
2. Explore the manor in the dark. Light comes only from the phone. Find gadgets, keys and notes.
3. Meet a ghost, set up the right gadget, shine the phone light on it until it is weakened.
4. Capture it in a bottle (100 points) or banish it with light (50 points).
5. Finale in the attic: calm the pontianak, capture her in a bottle and seal it with the iron nail.
6. Score screen with a rank and the Ghost Field Guide.

## Ghosts

- Tier 1 (must ship): pontianak (main chaser, finale), toyol (in the hall).
- Several pontianak hunt at once (owner's decision, v32), each with her own role in one table in
  `src/game/`: one crawls upside down on the ceiling, one crouches on the chandelier, one crawls on
  the floor out from under sheeted furniture. Only one attacks at a time. They are weakened with
  the light, tied with the electric rope thrown from the flashlight (the beam must stay on her or
  she slips free), and pulled into a bottle. Up close her mouth gapes with sharp fangs. The rope,
  the tongue and the roles are the project's own inventions, not folklore.
- Two toyol enter the hall once two pontianak are in bottles (owner's decision, v34). In folklore
  the toyol is a small creature that steals and likes sweets and toys. Project inventions: they run
  and leap over the floor and the sheeted furniture with yellow eyes in the dark, and they harass
  without force (steal battery, switch the flashlight off for a moment, tug at the legs, giggle
  behind the player), which drains sanity. The light can always be switched on again. Sweets set
  down lure a toyol to stop and eat, so it is easy to light and catch. Pontianak and toyol count
  together: only one attacks at a time.
- Tier 2 (planned): penanggal (ballroom), hantu air (bathroom, avoid only).
- Two orang minyak enter the hall at level 2 and 3 as soon as one toyol is caught (owner's decision,
  v36). In folklore an oily man who comes at night and slips out of every grip. Project inventions:
  it clings and crawls over the walls like a spider, slides fast over the boards and grabs.
- Tier 3 (only if time allows): jiangshi (cellar).
- The pontianak's cry is inverted: quiet means near, loud means far.
- One way to catch every ghost, the pontianak too (owner's decision, v34): weaken it with the light,
  then the electric rope pulls it into a bottle (100 points), or bright light held on it turns it to
  fine glowing dust blown into the fog (50 points, no gore). Dust is the project's own invention.
- Levels (owner's decision, v36), chosen in a menu before the hall. Level 1: two pontianak (ceiling,
  chandelier), then two toyol. Level 2: the floor pontianak is back, the toyol come after any two
  pontianak are caught, then the orang minyak. Level 3: as level 2, faster, waking sooner, sanity
  draining faster. The next ghosts come early (two pontianak, one toyol) so a run stays short.

## Gadgets

Phone (light, scanner, Field Guide, limited battery), 3 glass bottles, iron nail, sweets,
thorn branch, hand mirror. No weapons. The player is vulnerable, not powerful.

## Win / lose

- Win: every ghost in the hall is caught, in a bottle or turned to dust (sealing the bottles with
  the iron nail comes later).
- Life (owner's decision, v36): the player has life 0 to 100 on the phone HUD, apart from sanity.
  Strikes take part of it (never all at once), then a few seconds without being hurt; it comes back
  slowly with the light on and no ghost near. No strike ends the run by itself.
- Lose: life reaches 0, or sanity reaches 0 (it drains faster when more of them are near).

## Respect rules (not negotiable)

- No pocong. No religious symbols, verses, prayers or bomoh rituals as mechanics. No mocking of religion.
- No gore (no wounds, organs or dismemberment; a little blood at a mouth is allowed). The toyol may
  show its face (owner's decision, v28): green, bald, pointed ears, yellow eyes, sharp teeth. Still no
  baby body. Frightening ghost faces are allowed in portraits; all art is our own, never copied.
- No names, characters, music or set designs from films or television. Public architectural styles only.
- Folklore is told as "in folklore", with the project's own inventions labelled as such.

## Constraints

- Static site on GitHub Pages. No backend, no accounts, no analytics.
- Keep mechanics simple. A complete 8 to 12 minute run beats extra features.
- Keyboard and mouse. Reduced-motion and low-flash options. Visual cues for important sounds.
- All text in English, with Malay folklore terms.
- Original or properly credited assets only (see CREDITS.md). Art lives in `public/art/`,
  described by `public/art/manifest.json`.

## Schedule (owner's target)

- Everything, including testing, video and submission materials, done by 29 Nov 2026.
- Feature freeze at the end of 27 Nov 2026. After that only fixes, tuning and polish.
- Official deadline: 4 Dec 2026, 2:00 PM Pacific.
- If behind: cut tier 3 ghosts first, then the mirror and the thorn branch. Never cut the
  prologue, the pontianak, the toyol or the sound.
