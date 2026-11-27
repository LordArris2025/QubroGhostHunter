# Design: Qubro Ghost Hunter

Rewritten in v11 (2026-11-22) for the approved design (plan "Pelan Reka Bentuk", 14 decisions,
approved 2026-11-22). Requirements are in `requirements.md` (R1 to R23). Every number below is a
**starting value** to tune in the two owner playtests; change it here when it changes in code.

## 1. Principles

- **One verb.** Shine the phone light on a ghost until it is weakened, then capture (bottle, 100)
  or banish (battery, 50). Every ghost differs only in its *condition* for the lock meter to fill.
- **Simple mechanics.** One lock meter per ghost, one battery, one sanity value, three bottles.
  No inventory screen, no crafting, no combat.
- **No soft locks.** Gadgets are never used up, a failed attempt can be retried, and the last
  bottle is kept for the pontianak (R7.5). A property test checks that the run stays winnable.
- **Playable after every task.** Each task ends with a run that can be played from the start to
  the furthest point built so far.
- **Cut switches.** Tier and gadget scope live in one table (`SCOPE` in `src/game/ghosts.ts`), so a
  cut is one line plus a doc update.

## Phase 1 design (v22): outside the manor
Owner's order: build the outside first, with sound and effects, based on the approved PDFs. It ends at the front door.
**World (metres, the manor lies to the north, -z):** the player starts at z = 44 in a graveyard lane 4 m wide between two
iron fences. The iron gate stands at z = 0 (opening 2.8 m, the left leaf wide open, the right leaf ajar). Beyond it a yard
17 m wide leads to the manor front at z = -24 with a three-step stoop. v24, owner's order: the manor is a ruin (every window broken, boarded or with a hanging shutter, holes in the roof, a leaning tower, no warm light) and the front door is shut. The moon hangs high
over the manor. Built in Three.js with canvas textures: no model or texture files.
**Walk and beats (`game/outside.ts`):** the owl (3 s), the dog (7 s), the moon (z <= 26: the dog stops at once, then a very faint
far cry, and a far silhouette of the pontianak crosses the moon), the gate (z <= 10: leaves, red eyes appear in the bushes,
soft footsteps), pass (z <= -1: the gate creaks), the door (z <= -17: the toyol's eyes by the door, a small giggle, running feet,
then silence), end (`E` within 2.6 m: the door swings into black, the door shuts behind with a hall echo, black). Fog: torn wisps blown across the lane by gusts. Help: a button that floats at the player's right, reached with the ray from the flashlight. Beats keep story order.
**Hand:** the right hand holds the phone at the lower right; `F` is the phone light (spot light). Sway while walking.
**Sound:** all synthesized. Beds: wind, a low tone, insects. Cues: see `audio/captions.ts`; each has a caption line (R17.5).
**Not in phase 1:** battery, sanity, items, notes, ghosts as threats, the interior. They are phase 2.
## 2. Architecture

Pure logic in `src/game/` is the source of truth. Presentation layers read state and send actions.

```
input (keys/mouse) -> main.ts -> actions + TickInput -> game.ts -> new GameState
                                                   |
               render/ (Three.js)   audio/ (Web Audio)   ui/ (prologue, HUD, notes, guide, menus)
```

The renderer owns continuous positions (player, ghost sprites inside a room, beam geometry). It
reports facts to the logic as a `TickInput` each frame: which ghosts are inside the beam, the
player's room, whether breath is held, whether the mirror is raised, and distances for nearby ghosts.
The logic owns discrete state and all rules.

### Modules

| Module | Responsibility | Status |
|---|---|---|
| `game/rng.ts` | Seeded RNG (mulberry32), the only randomness | Built, kept |
| `game/manor.ts` | Rooms, doors, locks, item placement, adjacency, shortest path, solvability | Built; rooms and items change (task 7) |
| `game/layout.ts` | Floor plan, doorways, collision | Built; `study` renamed `bathroom` |
| `game/inventory.ts` | Immutable bag add/has | Built, kept |
| `game/sanity.ts` | Sanity drain/restore, clamp | Built; inputs change (task 8) |
| `game/battery.ts` | Battery drain, recharge, relight level, banish cost | New (task 8) |
| `game/ghost.ts` | Room-level chaser: wander, stalk, hunt (used by the pontianak) | Built, kept |
| `game/ghosts.ts` | Ghost table (tier, room, condition, capturable, banishable) and `SCOPE` | New (task 10) |
| `game/encounter.ts` | Lock meter, weakened window, capture and banish, last-bottle rule | New (task 10) |
| `game/score.ts` | Points, bonuses, maximum, rank | New (task 10) |
| `game/hazards.ts` | Bathroom water level, grab | New (task 17) |
| `game/game.ts` | `GameState`, actions, `tick`, win and lose | Built; extended each task |
| `render/scene.ts`, `controls.ts`, `lights.ts`, `manor.ts` | Renderer, controls, lights, rooms | Built; phone light and bathroom change |
| `render/sprites.ts` | Loads SVG art as textures, billboards and wall planes, eyes layer, using `manifest.json` | New (task 10) |
| `render/beam.ts` | Which ghosts are inside the phone cone | New (task 10) |
| `audio/engine.ts`, `audio/reverb.ts`, `audio/voices.ts` | Context, master gain and limiter, room reverb, positioned voices | New (task 14) |
| `ui/screens.ts` | Title, lose, score screens (plain first, styled later) | New (task 8) |
| `ui/prologue.ts` | The four prologue shots | New (task 12) |
| `ui/hud.ts`, `ui/notes.ts`, `ui/guide.ts`, `ui/menus.ts` | Phone HUD, notes, Field Guide, pause and settings | New (tasks 9, 19, 20) |

## 3. The manor

Seven rooms (`layout.ts` keeps the existing floor plan; the study becomes the bathroom):

```
                 [attic]           locked: atticKey
                    |
                [ballroom]
                    |
 [library] ---- [foyer] ---- [kitchen]
    |                            |
 [bathroom]                  [cellar]    locked: cellarKey
```

| Room | Look and props | Ghost | Items and notes |
|---|---|---|---|
| Foyer (start) | Grand stair (decor), grandfather clock, chandelier, faceless portrait, candles | Pontianak enters here after the toyol | Note 1 "The cry" (quiet = near) |
| Kitchen | Tins, plates, candles | Toyol (tutorial) | Sweets, note 2 (toyol and sweets); the nail drops here |
| Library | Bookshelves, cobwebbed window, candles | Orang minyak (tier 3) | Hand mirror, cellar key, note 3 (penanggal and thorns) |
| Bathroom (was study) | Cracked tiles, bath, drain, standing water, no candles | Hantu air (tier 2) | Attic key, note 4 (water) |
| Ballroom | Checkerboard floor, slipped chandelier, tall windows | Penanggal (tier 2) | Thorn branch, snag points at two windows |
| Cellar | Stone, broken and empty bottle racks (the story without text), Chinese coffin | Jiangshi (tier 3) | Note 5 (the old owner's bottles; holding breath) |
| Attic | Low beams, coffin bed, moon window (`window-moon.svg`) | Pontianak finale | Final note (starts the finale) |

Items (`ItemId`): `nail`, `sweets`, `thorn`, `mirror`, `cellarKey`, `atticKey`. The old `lantern`
and `talisman` are removed. Bottles are a count, not an item. Candle-lit rooms: foyer, library, kitchen.
**Critical path** (tier 1 and 2, about 8 to 12 minutes): prologue -> foyer (toyol takes the nail)
-> kitchen (sweets, catch the toyol, pick up the nail; the pontianak enters the foyer) -> foyer ->
library -> bathroom (attic key, leave before the water is full) -> library -> foyer -> ballroom
(penanggal: avoid or catch) -> attic (final note, finale) -> score screen. The cellar and the
library's tier 3 ghost are side content.

## 4. Game state

```ts
interface GameState {
  status: 'playing' | 'won' | 'lost'; lossReason?: 'sanity' | 'caught';
  room: RoomId; inventory: ItemId[]; bottles: number;            // empty bottles, starts at 3
  roomItems: Record<RoomId, ItemId[]>; notesRead: NoteId[];
  sanity: number; lowestSanity: number; battery: number; lightOn: boolean;
  pontianak: { active: boolean; ghost: Ghost; catchTimer: number; repel: number;
               finale: 'none' | 'facing' | 'turned'; phaseTimer: number };
  ghosts: Record<GhostId, GhostEncounter>;   // lock, weakened timer, state, position hints
  water: number; grabbed: boolean;           // bathroom hazard
  placed: { sweets?: boolean; thorn?: 0 | 1 }; mirrorCooldown: number; breath: number;
  score: { points: number; bonuses: BonusId[] }; guide: GhostId[]; time: number;
}
```

Actions: `move`, `pickUp`, `readNote`, `toggleLight`, `placeSweets`, `setThorn(point)`,
`raiseMirror`, `capture(ghost)`, `banish(ghost)`. `tick(state, dt, input, rng)` runs in this
order: battery, beam and lock meters, ghosts, hazards, sanity, bonuses, then win/lose. Lose is
checked before win on the same tick. A finished run ignores every action and tick (R1.7).

## 5. Rules and numbers

### Phone light and battery (R5)

- Battery 0..100, starts 100. Drain 0.8/s while on (about 2 minutes of light). Recharge 0.5/s while off.
- At 0 the light turns off; it can be turned on again from 15. Banish costs 20.
- The cone starts at the phone (right, below the camera). Beam test: angle to the ghost's centre
  within 15 degrees and distance at most 8 m, line of sight inside the same room.

### Sanity (R6)

- Drain 1.5/s in the dark. Extra drain: pontianak in the same room +3, adjacent +1.5; another
  active ghost in the same room +1. Restore 1/s when lit and the pontianak is 2 or more rooms away
  (or not yet active). Clamped to 0..100. `lowestSanity` tracks the minimum for the bonus.

### Lock meter (R7)

- Fills 1/s while the light is on, the ghost is in the beam and its condition holds; drains 1/s
  otherwise. Full at the ghost's lock time. Then weakened for 5 s; capture with `E`, banish with `Q`.
- Last-bottle rule: capture of a non-pontianak ghost is refused when `bottles === 1` and the
  pontianak is free. The phone says "Keep the last bottle for her."

### Ghost table (`ghosts.ts`)

| Ghost | Tier | Room | Condition for the lock meter | Lock time | Capture | Banish | Sanity |
|---|---|---|---|---|---|---|---|
| Pontianak | 1 | roams; finale in attic | Finale only, while turned away | 3 s | Yes, needs nail | No | R6 |
| Toyol | 1 | kitchen | Sweets placed and it is eating | 1.5 s | Yes | Yes | +1 same room |
| Penanggal | 2 | ballroom | Snagged on the thorn branch | 2 s | Yes | Yes | +1 same room |
| Hantu air | 2 | bathroom | None, avoid only | - | No | No | grab -30 |
| Jiangshi | 3 | cellar | Player holds breath | 2 s | Yes | Yes | +1 same room |
| Orang minyak | 3 | library | Beam held without a break (own invention) | 4 s | Yes | Yes | +1 same room |

`SCOPE` starts as `{ tier2: true, tier3: false, thorn: true, mirror: true }` and is switched on as
tasks land. A ghost outside scope is not placed. If `thorn` is off, the penanggal is avoid-only.

### Pontianak (R9)

- Inactive (only a far cry) until the toyol is captured or banished; then she enters the foyer.
- Room-level movement from `ghost.ts`: wander above sanity 60 (move every 8 s), stalk 30..60 (5 s,
  shortest path), hunt below 30 (2.5 s). She ignores locks. Inside a room the renderer drifts her
  sprite toward the player, about 0.25 m above the floor (manifest `feet`).
- Caught: in the player's room in hunt mode for 3 s continuously (catch timer resets when she leaves).
- Repel (before the finale): beam on her for 1.5 s, then she moves to the adjacent room farthest
  from the player and her move timer restarts.
- Finale: reading the final note in the attic with the nail starts it. She is in the attic; the
  catch rule is off; sanity drains as "same room". Phases: facing 6 s (drifts closer), turned away
  4 s (wails at the moon window). The lock fills only while turned away. The mirror (if in scope)
  turns her away at once. Capture needs a bottle and the nail: the bottle is sealed, the cry
  stops, the closing note shows, the run is won.

### Toyol (R10)

- At the door shut the nail moves from the bag to the toyol, and the phone shows "Something small
  took your iron nail. It ran to the kitchen."
- Without sweets it runs from the beam (its sprite moves to the farthest corner; no lock).
- `1` places the sweets at a fixed spot on the kitchen table; the toyol comes and eats for 8 s,
  then hides for 4 s and comes again while the sweets stay. Shown as floor-level red eyes and
  silhouette only (`toyol.svg`, `toyol-eyes.svg`).
- Captured or banished: the nail drops at its spot (pick up with `E`).

### Penanggal (R11)

- Drifts between the ballroom windows as a flickering glow (`penanggal.svg`, additive trails).
- `2` sets the thorn branch at the nearer of two snag points (window ledges). When she passes a
  set snag point she is snagged for 8 s. The branch can be picked up and set again.

### Hantu air (R12)

- Water 0..1 rises over 25 s while the player is in the bathroom and falls twice as fast outside.
- Full while inside: a pale hand rises (`hantu-air.svg` at the bath water line), sanity -30, the
  player is pushed to the doorway, the water resets to 0.5 and the bonus is lost for the run.
- Bonus when the player leaves the bathroom holding the attic key and was never grabbed.

### Jiangshi (R13, tier 3)

- Hops toward the player in the cellar (one hop per 0.8 s, small vertical bob). Space holds breath
  up to 6 s; then a gasp (sanity -5) and 3 s before breath can be held again.

### Orang minyak (R14, tier 3)

- A wall plane (`orang-minyak.svg`, `mount: wall`) moving between fixed points on the library walls
  and ceiling. The lock resets to 0 the moment the beam leaves him.

### Hand mirror (R15)

- Hold `3` to raise. Works on the pontianak or jiangshi facing the player within 4 m. Cooldown 20 s.

### Score and rank (R16)

- Capture 100, banish 50. Bonuses +25 each: Steady nerves (`lowestSanity >= 50` at the end),
  Sealed with the nail (always given with the pontianak capture), Hantu air avoided.
- Maximum = `100 * min(C, 3) + 50 * max(C - 3, 0) + 25 * B`, where `C` is the number of ghosts in
  scope that can be captured or banished and `B` the bonuses in scope. With tier 1 and 2 and the
  thorn: C = 3 (toyol, penanggal, pontianak), B = 3, maximum 375.
- Rank by percentage of the maximum: Pelatih (Trainee) < 40, Pemburu (Hunter) 40..69,
  Pemburu Mahir (Skilled Hunter) 70..89, Pawang Rumah (House Pawang) >= 90.

## 6. Prologue (R2)

DOM overlay (`ui/prologue.ts`) above the canvas. No 3D, so it is cheap and fast to build.

| Shot | Art | Min / max time | Cue | Detail |
|---|---|---|---|---|
| Title | `backdrop-manor.svg` | until start | wind | Title, "Start", "Skip prologue" toggle on restart |
| 1 Lane | `backdrop-lane.svg` | 4 / 12 s | wind, insects, owl, far dog | Slow zoom toward the vanishing point (960,470) when `W` is held |
| 2 Moon | `backdrop-moon.svg` | 4 / 10 s | dog stops at once, very faint cry | The figure is in the art; a slow pan up |
| 3 Gate | `backdrop-gate.svg` | 4 / 10 s | leaves, soft feet, gate creak on advance | Red eye pairs flicker as small overlays (nearest pair at 300,700) |
| 4 Door | `backdrop-door.svg` | 4 / 10 s | giggle, running feet, silence | Painted toyol eyes at (1025,984) fade out |
| Shut | black | 1.5 s | door shuts, hall echo | Then the foyer and the phone tutorial message |

`W` or `E` advances after the minimum time. `Enter` skips at any time; a skip still runs the door
shut and the nail theft (R2.5, R10.1). A fog layer (CSS gradient in `#AEBFD8`) drifts over each
shot. With reduced motion there is no zoom or pan; shots cross-fade.

## 7. Rendering (R18)

- Kept: exponential fog, low ambient light, candles, moonlight, procedural rooms (tasks 3 to 6).
- Phone light: the existing spot light moves to the phone position; `F` toggles it through the
  battery rule. A small phone frame in the lower right of the HUD shows that the light is the phone.
- Ghost sprites: SVG files loaded as textures (`THREE.TextureLoader` on the SVG URL, drawn at
  1024 px wide), camera-facing billboards with `depthWrite: false`; the eyes layer is a second
  billboard with additive blending, shown even outside the beam (R18.4). Placement uses manifest
  `feet`, `anchor`, `waterLine` or `center` and `worldHeightMeters`.
- Bathroom: tiled wall and floor textures, a bath box, a water plane whose height follows `water`.
- Props (polish task): cobweb corners, `portrait-faceless.svg` replacing procedural portraits where
  it fits, `window-moon.svg` in the attic.

## 8. Audio (R19)

All synthesized. Context starts on the first gesture (the start click). Master gain, then a
compressor as a limiter, then the output. `M` mutes.

- **Ambience:** filtered noise for wind and room tone, short chirps for insects, an owl (two-tone
  sine glide), a far dog (filtered noise bursts).
- **Reverb per room:** one `ConvolverNode` with a synthetic impulse (decaying noise). Ballroom
  about 3.5 s and airy; cellar and bathroom short and wet; attic dry and close; library damped.
  Crossfade on room change.
- **Positioned voices:** `PannerNode` (HRTF) for ghosts and house sounds. Through walls: low-pass
  and lower level when the source is in another room.
- **Inverted cry (R9.5):** the pontianak's cry level is `lerp(0.15, 1, roomDistance / 3)` and,
  in the same room, also scales with metres; the phone shows a "cry" indicator whose ring tightens
  as she gets nearer (R17.5).
- **Voices:** toyol giggle and tiny running feet, penanggal wet drag, dripping and water rise,
  jiangshi hop and bell, orang minyak slick scrape. No speech.
- **Fear curve:** wander is room tone and rare creaks; stalk adds a low drone and slow heartbeat;
  hunt raises the heartbeat. Sound drops briefly before a reveal. No sudden loud peaks.

## 9. UI (R17, R20)

- **Phone HUD** (cold): battery bar, sanity, bottle icons (`icon-bottle.svg` x3), gadget icons,
  score, scanner (bars that jitter when a ghost is in the room or the pontianak is adjacent),
  cry indicator, message line, prompts such as "E: capture" or "Q: banish (20%)".
- **Notes** (warm): paper `#E8D7AE`, ink, handwriting style, uneven rotation, stains. A
  handwriting web font is an asset: ask the owner before adding one, and list it in CREDITS
  (open licence only). Until then a system cursive stack is used.
- **Field Guide:** `Tab` opens it on the phone. Entries unlock on capture or banish.
- **Menus:** `Esc` pauses (pointer lock released): resume, volume, mute, reduced motion, low flash,
  quality, restart.
- All text is English with Malay terms.

### Controls

| Key | Action |
|---|---|
| `W A S D`, mouse | Move, look |
| `F` | Phone light on or off |
| `E` | Interact (pick up, read, open); capture when a ghost is weakened |
| `Q` | Banish when a ghost is weakened |
| `1` / `2` / `3` (hold) | Place sweets / set thorn branch / raise mirror |
| `Space` (hold) | Hold breath (tier 3) |
| `Tab` | Field Guide |
| `M` | Mute |
| `Esc` | Pause and settings |
| `Enter` | Skip the prologue |

## 10. Respect rules (R21)

Checked by hand against a short checklist before each playtest and before release: no pocong; no
religious symbols, script, verses or rituals (the jiangshi's talisman uses abstract brush marks,
per the manifest); no gore (penanggal trails are glowing ribbons, not organs); toyol is eyes and
silhouette only; no names, characters or set designs from films or television; notes say "in folklore" and label our inventions
(orang minyak's condition, hantu air in a bathroom, the nail as a bottle seal).

## 11. Testing

- Vitest unit tests per module; fast-check properties:
  - sanity and battery stay in 0..100; score stays in 0..maximum;
  - the manor is solvable; the run stays winnable from any reachable state under random action
    sequences (no soft lock: the nail can always be recovered and a bottle is always left for the pontianak);
  - the lock meter never fills while a ghost's condition is false;
  - a finished run never changes; inventory has no duplicates; same seed gives the same run.
- A scripted full-run test: prologue skipped, toyol caught, key taken, finale won, score and rank checked.
- Visual checks: headless screenshots with `?room=` and `?clean=1`; frame rate with the Chrome
  DevTools MCP on the production build (`vite preview`).
- Testing aids (kept and extended): `?room=`, `?yaw=`, `?pitch=`, `?clean=1`, `?light=`, plus
  `?skip=1` (no prologue), `?items=all` (all items, nail and keys), `?finale=1` (start in the attic finale).

## v30: the pontianak in the hall (H7)

**Phase 2 begins.** The game is now only the outside (phase 1, v22-v29) and the hall (phase 2a, v26-v29). Later ghosts in the hall and other rooms are planned for later versions. The pontianak's attack in the hall is the first ghost encounter.

### Pontianak attack logic (v30)

- **Wakes:** 10 to 20 seconds after the player enters the hall (seeded random, `WAKE_MIN` and `WAKE_MAX` in `pontianak.ts`).
- **Movement:** crawls on the ceiling at 1.8 m/s (phase `crawl`, `CRAWL_SPEED`), flies at 3.6 m/s through mid-air (phase `fly`, `FLY_SPEED`), goes to the chandelier at 3.6 m/s (phase `descend`). After every two roaming legs, she goes to the chandelier.
- **Strike:** hangs head-down at the chandelier (phase `tongue`, position `TONGUE_Y = 2.5` m); the tongue comes out slowly over `TONGUE_WINDUP = 1.6` s, then strikes. If she is at power 3 light during wind-up, she is repelled back to the ceiling. Otherwise, if the player is within `TONGUE_REACH = 4.2` m, the strike deals `TONGUE_DAMAGE = 22` sanity. From strike 2 onwards (`LUNGE_FROM_STRIKE`), the strike ends in a lunge at the player (phase `lunge`, `LUNGE_SPEED = 4.2` m/s). The lunge ends if she reaches within `CATCH_DISTANCE = 0.9` m (the player loses, `lostBy: 'caught'`), or after 4 seconds (she retreats).
- **Weakness:** while the lamp beam is on her, she weakens at `WEAKEN_RATE[power]` per second (power 1: 0.05/s, power 2: 0.08/s, power 3: 0.13/s). While not lit, she recovers at `RECOVER_RATE = 0.015` per second. At weakness 1 (fully weak), she enters the `weak` phase and hovers for `WEAK_SECONDS = 9` s. If 9 s pass without a capture, she recovers to `weakness = 0.45` and roams again.
- **Capture:** `useElectric(state, input)` works only when she is weak (phase `weak`), the beam is on her (lit and power > 0), and she is within `CAPTURE_RANGE = 7` m. Result is `'captured'` (the game is won, phase becomes `captured`). Otherwise `'tooStrong'` (she is not weak) or `'missed'` (she is weak but out of beam or range).
- **Sanity:** drains at different rates. While she is awake: dark drains -1.2/s (no light), nearby drains -2.5/s (within `NEAR_DISTANCE = 5` m and not weak), light far from her restores +0.6/s. When sanity reaches 0, the player loses (`lostBy: 'sanity'`). The sanity rule ensures there is always a way forward: power 2 or 3 light stops a lunge (repel) and always weakens her, so she can always be captured if the player has sanity left.
- **Cry and laugh:** inverted folklore rule. Her cry and laugh (`mengilai`) are quiet when she is near (within 5 m: caption "[a very faint cry, almost a breath... she is close]" or "[a soft, breathy giggle, right by your ear... she is close]"), medium at 5-9 m, and loud when far (caption "[a loud wailing cry, far off in the dark]" or "[a loud shrill laugh, mengilai, rings out far off]"). Loudness function: `cryLoudness(state, player) = clamp(0.15 + (distance / 14) * 0.85, 0.15, 1)`.
- **Render (pontianak.ts):** billboards of the approved art (`public/art/pontianak.svg`, rev2: pale kebaya with kemboja flowers, long black hair, feet fading into mist). Poses by phase: flat on the ceiling (crawl), leaning forward (fly, descend, retreat), upside down (tongue), leaning in (lunge). Glowing red eyes (`pontianak-eyes.svg`) shown even outside the beam. The tongue is a cylinder from the mouth toward the player, visible in the `tongue` phase, scaled by wind-up progress. When captured, she shrinks and fades (scale 0.25 to 1, fade to 0). An electric arc zaps from the light source to her when captured.

### Flashlight uses (v30)

Three modes, controlled by power level (keys `1`, `2`, `3`, or the `TORCH_LEVELS` table in `render/hands.ts`):

| Power | Lamp | Beam | Use | Effect on pontianak |
|---|---|---|---|---|
| 1 | Intensity 190, cone 0.36 rad, reach 32 m | Weak beam | Illuminate, explore | Weakens slowly (0.05/s) |
| 2 | 420, 0.50, 40 m | Medium beam | Weaken, fight | Weakens faster (0.08/s), stops a lunge |
| 3 | 850, 0.68, 50 m | Bright light | Capture, drive back | Weakens fastest (0.13/s), repels from tongue or lunge |
| Q or right-click | - | Electric | Capture | Captures when weak, in beam, within 7 m; result `'captured'` (win) or `'tooStrong'` (shrugs it off) |

### Win and lose (v30)

- **Win:** the pontianak is captured (`useElectric` returns `'captured'`, phase becomes `captured`, outcome becomes `'won'`).
- **Lose:** sanity reaches 0 (`lostBy: 'sanity'`), or her lunge reaches the player (`lostBy: 'caught'`). Both show an end card with the reason ("Try the hall again"; the owner may change the text later).
- **No soft lock:** power 2 or 3 light always weakens her and always stops a lunge, so the player can always make progress by using the right power and light. Property test: the game stays winnable from any reachable state under a random sequence of actions (sanity drain, weakness change, lunge, etc.).

### Levels 1–3 plan (owner's design, not built in v30)

The game will have three difficulty levels, all in the hall for now, with only pontianak and toyol:

- **Level 1 (Trainee):** soft introduction. Toyol in kitchen (tutorial, sweets lure). Pontianak wakes after 20 s in the hall, medium threat. Loose capture condition.
- **Level 2 (Hunter):** harder. Pontianak wakes faster (12 s), more aggressive. Possibly an item gated (the nail is locked in the library, etc.).
- **Level 3 (Skilled):** hardest. Pontianak wakes fastest (10 s), ruthless. All items scattered. Sanity drain faster.

This is planned for v31. `SCOPE` will have a `level` field. Other ghosts (penanggal, hantu air, jiangshi, orang minyak) are switched off for now.

## v32: three pontianak at once

Owner's request (v32). The hall now has three pontianak at the same time, each with her own role.
The logic is `src/game/pack.ts`; `src/game/pontianak.ts` keeps the v30 constants it shares (ceiling height, weakening rates, capture range, weak time).

### The table of roles (`PACK`)

| Role | Wakes (s) | Speed (m/s) | Strike | Reach | Sanity lost | Driven back by |
|---|---|---|---|---|---|---|
| ceiling | 8–14 | 2.4 in jerks (bursts and near-stops) | drops to hang head down 0.8 m in front of you, 1.8 s, then strikes | 1.7 m | 14 | power 2 |
| chandelier | 12–20 | 3.2 | perches on the chandelier (it swings with her weight), drops head first, tongue 1.6 s; from the 2nd strike a lunge at 4.2 m/s that can catch you | 4.2 m | 18 | power 3 for the tongue, power 2 for the lunge |
| floor | 18–28 | 1.5 | hides under the sofa, piano or armchair (unseen, the beam does nothing), crouches 1.2 s, pounces at 5 m/s for up to 1.6 s | 1.1 m (catch distance 0.9 m) | 16 | power 2 |

### Fairness

- **One attack slot.** An attack starts only from roaming, perching or hiding; the next attack is 6 to 11 s after the last one ends (`ATTACK_GAP_MIN`, `ATTACK_GAP_MAX`); no attack starts while one is tied by the rope. Property tests: never two attackers, starts at least 6 s apart, for random inputs.
- **Silence first.** 2.2 s before each attack the room goes quiet (`hush`).
- **No soft lock.** The beam always weakens a seen one; hiding (4–8 s) and vanishing (1 s) end by themselves; a weak one recovers after 9 s to weakness 0.45; one that breaks free keeps weakness 0.55. Property test: a simple player (power 3 on the one that matters most, walks to a weak one, throws the rope, holds the beam) captures all three for any seed.

### Sanity

Dark: −1.2/s. Each one near (within 5 m, seen, not weak or tied): −2 × n × (1 + 0.25 × (n − 1)) per second, so −2, −5, −9 for one, two, three. Light with none near: +0.6/s. Each landed strike: its sanity loss.

### Scenes of fear (chosen when an attack is due)

- **Decoy cry** (about a third of attacks, more when a flicker is not allowed yet): her cry or laugh plays from the opposite side of the player, 6 m away; she comes from her own side. The caption says the side the sound comes from, so deaf players get the same scene.
- **Flicker** (about a third of attacks, at most every 18 s): the flashlight dies for 0.9 s (stutters first unless low-flash or reduced motion); when it comes back she is 1.3 m in front of you, looming for 2.4 s with her mouth open. She does not strike from the loom.
- **Vanish** (any time the beam has held a roaming or perched one for 0.5 s, weakness under 0.5, at most every 25 s): she vanishes and appears 1.6 m behind you.
- Otherwise a plain attack after the silence.

### The electric rope (replaces the v30 zap)

`throwLasso` ties the nearest weak one in the beam within 7 m. While tied (`bound`), the beam must stay on her: 2.4 s of beam pulls her into a bottle (`captured`); 0.5 s without it and she tears free. She struggles every 0.7 s (sparks). Win: all three captured.

### Her look

- **Mouth:** a separate layer `pontianak-mouth-open.svg` (from the generator) fades in within about 3 m of the player's eyes (`mouthOpenness`, 3.4 m to 2.6 m) and opens and shuts, faster when she strikes.
- **Arms:** jointed layers from the generator: upper arm (shoulder), forearm (elbow), hand open or claw (wrist), placed by the manifest's `shoulders`, `elbows`, `wrists`. They sway slowly, reach and rake with hooked fingers, take turns, pull her along when she crawls, claw at the rope when tied. `pontianak-front.svg` (hair over the shoulders, flowers) is drawn over them, so at rest the picture is the approved one.
- **Hair:** static, as approved (a moving-hair try was rejected by the owner in v32).
- **Reduced motion:** no light stutter, no head snaps, slow small arm sway, the chandelier only leans. **Low-flash** (`L`): no light stutter, dimmer sparks and rope glow.

## 12. Owner playtests

Two rounds, played by the owner on his own machine with `./run.sh`.

- **Playtest 1** (end of 25 Nov, after the first playable version): one full run from the title to
  the score screen, then a second run trying to lose.
- **Playtest 2** (27 Nov, 15:00 Malaysia time, before feature freeze): a full run with everything
  built by then. Anything not finished at that moment is cut by the cut order.
- Notes go in `docs/playtest-1.md` and `docs/playtest-2.md` (the owner may write in Malay; the agent
  adds an English summary). Questions asked each time: Where did you get stuck? Was it scary or
  only dark? Could you tell where the pontianak was by sound? Was any rule unclear? How long did
  the run take? Anything that feels disrespectful? Each finding becomes a fix item, sorted by
  "blocks the run" first.

## v34: the toyol in the hall; one way to catch every ghost

Owner's decisions (v34, in the chat). The logic stays in `src/game/pack.ts`, in the same table and
the same one attack slot.

- **Rows:** `PACK` gets `kind` (pontianak or toyol), `inPlay`, `after` (pontianak caught before it
  wakes; its wake window counts from then), `frailty` (beam weakening factor) and `fear` (weight in the
  sanity drain). In play: ceiling, chandelier, `toyolA`, `toyolB`. The floor pontianak has
  `inPlay: false` and comes back with the levels (v35). `createPack(seed, roles)` can still build any rows (tests).
- **Toyol:** speed 3.0 to 3.4 m/s, wakes 1.5 to 3 s and 4 to 6.5 s after the second pontianak is
  caught, frailty 1.8, fear 0.5. Roams to a floor point, a furniture top (`TOPS`: sofa, armchair, piano,
  chair, desk, table) where it perches 1.2 to 3 s, or behind a sheet (`HIDES`) where it hides 2 to 4.5 s.
  Its attack sneaks behind the player (0.7 m), winds up 0.8 s (power 2 in the beam drives it back),
  then one trick if within 1.6 m: steal 25 battery (and 3 sanity), light out 1.2 s (and 3), tug (7),
  giggle (4). Then it retreats to the farthest hide. It never catches the player. The scenes (decoy
  cry, flicker, vanish and appear behind) stay the pontianak's.
- **Battery:** 0 to 100, +2 per second always; the light does not use it. At 0 the light is out until 15.
- **Sweets:** `placeSweets` (G) 1.2 m ahead, one handful at a time; the nearest free toyol is lured,
  eats 8 s (weakens 2.2 times faster in the beam, never chosen to attack), then the sweets are gone.
- **Catching, the same for every ghost:** weak (by the beam), then the rope and 2.4 s of beam: bottle,
  `CAPTURE_POINTS` 100; or power 3 held 1.5 s on a weak one (`DUST_SECONDS`): dust, `DUST_POINTS` 50.
  `isDone` = captured or dust. Win: every row in play is done.
- **Art:** `tools/art/toyol.py` draws the approved portrait look in 14 layers (manifest rev7 anchors);
  `render/toyol.ts` turns the hips, knees, shoulders, elbows and wrists; at rest every angle is 0.
- **Tests:** the "v34" blocks in `pack.test.ts` (no soft lock for a light-only and a rope-only player).
## v36: levels, the orang minyak, life
Owner's decisions (v36, in the chat). Logic in `src/game/pack.ts`, same table, same one attack slot.
- **Levels (`LEVELS`):** 1 Trainee (ceiling, chandelier, two toyol); 2 Hunter (adds the floor pontianak and two orang minyak); 3 Skilled (level 2 with speed ×1.2, wake windows ×0.6, sanity drain ×1.35). A row hunts from its `level`.
- **Order (`afterKind`, `afterCount`):** toyol wake once two pontianak are caught; orang minyak once one toyol is caught. The rest keep hunting. Wake windows count from that moment.
- **Orang minyak (`oilA`, `oilB`):** speed 2.0–2.2 m/s on the side walls (x = ±`OIL_WALL_X`) or flat on the floor (`OIL_FLOOR_Y`), never through the air (`oilWaypoint`); perches on the wall 1.5–3.5 s; attack: comes down 2.8 m in front of the player, winds up 1.3 s (power 2 drives it back), slides at 4.4–4.6 m/s for up to 1.8 s, grabs for 22 life. Frailty 1, fear 0.5 (0.8 failed the level 3 no-soft-lock property). No cry.
- **Life:** `LIFE_MAX` 100. A strike takes its `damage` (the chandelier lunge `LUNGE_DAMAGE` 35, no longer the end of the run), the biggest hit in a step only; then `HURT_SECONDS` 3 with no further loss. +`LIFE_REGEN` 1.5/s with the light on, none near, and not within 3 s of a hit. Lose: `lostBy` 'life' or 'sanity'.
- **Tests:** the "v36" blocks in `pack.test.ts`: per level no soft lock and the fairness and life properties.
