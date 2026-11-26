# Tasks: Qubro Ghost Hunter

Rewritten in v11 (2026-11-22) for the approved design. **Re-planned in v22 (2026-11-22) by the owner's order:**
the work is now in phases. **Phase 1 is the outside of the manor** (the walk from the graveyard lane to the front
door, with sound and effects, built from the approved art), then stops. **Phase 2 is designed by the owner
himself** and has no plan yet. The old day-by-day plan below is on hold and is not an instruction.

## Definition of done (every task)

1. `npm run typecheck`, `npm run lint`, `npm test` pass.
2. **Playable:** the game still runs from the start to the furthest point built so far, with no
   console errors. Say in the log how this was checked (owner run, headless screenshot or MCP).
3. Append an entry to `docs/kiro-log.md` (task, what was asked, files, what was hard, disagreements,
   whether the hooks fired).
4. Update every affected document, and only claim what is built:
   - `CHANGELOG.md` and the version in `package.json`
   - `docs/ARCHITECTURE.md` (modules, rules, limits) and `docs/USER_GUIDE.md` (controls, goal)
   - `JUDGES.md` (status, numbers) and `README.md` (status)
   - `docs/KIRO_USAGE.md` (what Kiro features were used) and `docs/TRACEABILITY.md` (requirement status)
   - `COMPLIANCE.md` (status of any rule the task touches) and `CREDITS.md` for new assets, fonts or libraries
   - `docs/DEVPOST_SUBMISSION.md` if the feature list changed
5. Run `npm run check:submission` and note any new FAIL.
   These steps are backed by the hooks in `.kiro/hooks/` and by the `docs-keeper` agent in `.kiro/agents/`.
6. Every change gets the next whole version number (v1, v2, v3 ...): bump `package.json`
   (`npm version major --no-git-tag-version`), add a matching top entry `## vN (date, summary)` to
   `CHANGELOG.md`, update the documents, then make the backup zip. Nothing is edited after the zip.
   The zip and GitHub update tooling is owner-only and is not part of the repository. The GitHub update reads the zip, not the working folder, and never includes `owner/`.

## Schedule and cut rule

- Target: everything done (testing, video, submission materials) by **29 Nov 2026**.
- **Feature freeze at the end of 27 Nov.** After that: fixes, tuning, polish, release only.
- Playtest 2 starts on 27 Nov at 15:00 Malaysia time whatever the state. Anything not finished then
  is cut, in this order: tier 3 ghosts (tasks 24, 23), then the mirror (22) and the thorn branch (21).
  The prologue, pontianak, toyol and sound are never cut.
- If a day slips, move the next day's tasks up and cut from the end of the feature list, not from polish of tier 1.
- Official deadline 4 Dec 2026, 2:00 PM PT. 30 Nov to 4 Dec is emergency buffer only.
- Rules source: https://kiroween.devpost.com/rules

## Done (built before the redesign, reused)

- [x] 1. Steering docs, spec, project scaffold
  - _Requirements: R22.1, R22.2_
- [x] 2. Manor model and inventory (pure): `rng.ts`, `manor.ts`, `inventory.ts`
  - _Requirements: R3, R4.2, R4.3, R4.4_
- [x] 2b. Sanity and ghost AI (pure): `sanity.ts`, `ghost.ts`
  - _Requirements: R6, R9.2, R8_
- [x] 2c. Game state and win/lose rules (pure): `game.ts`
  - _Requirements: R1.7, R6.5_
- [x] 3. Three.js bootstrap: renderer, loop, pointer-lock camera, WASD
  - _Requirements: R18.1_
- [x] 4. Manor geometry: floor plan and collision (`layout.ts`), procedural rooms, locked doors
  - _Requirements: R3.2, R3.3, R3.4_
- [x] 5. Fog and lighting: fog, low ambient, candles, moonlight, reduced flicker
  - _Requirements: R18.1, R18.7_
- [x] 6. Flashlight (becomes the phone light in task 8)
  - _Requirements: R18.2_

## Day 1, Mon 23 Nov: a run from start to a (placeholder) ending

- [x] 7. New design in the pure model
  - `manor.ts`: `study` becomes `bathroom`; items `nail`, `sweets`, `thorn`, `mirror`, `cellarKey`, `atticKey` placed as in design section 3; `lantern` and `talisman` removed; `bottles: 3`. Until task 13 the nail lies on the kitchen floor
  - `layout.ts` and `render/manor.ts`: rename only, so the game looks and plays as before
  - Update tests; solvability property with the new items
  - _Requirements: R3.1, R3.5, R4.1 to R4.5_
- [x] 8. Game flow skeleton
  - Wire `tick` into the loop with `TickInput`; new pure `battery.ts`; phone light through the battery rule (`F`); sanity runs
  - Plain title, lose and win screens (`ui/screens.ts`), restart without reload, a one-line text status (battery, sanity, bottles, room)
  - Temporary walk-over pickup (replaced by `E` in task 9); placeholder win: enter the attic holding the nail (replaced in task 10)
  - `?skip=1`, `?items=all` testing aids
  - Playable: title -> kitchen (nail) -> bathroom (attic key) -> attic -> placeholder win, or lose by sanity
  - _Requirements: R1.1, R1.3, R1.4, R1.5, R1.7, R5, R6_
- [x] 9. Interaction
  - `E` by distance and view direction: pick up items, read notes, locked-door message; prompt line
  - Items shown as small sprites from the gadget icons; notes as a plain overlay (styled in task 19)
  - Note texts 1 to 5 and the final note (English, Malay terms, "in folklore")
  - _Requirements: R3.3, R4.2, R4.6, R17.6, R21.5_

## Phase 1 (v22): outside the manor, before going in
Approved art guides the build (owner's PDFs rev2 to rev5): the lane, moon, gate, door and manor backdrops, the
pontianak, the toyol's eyes, the gadget icons. The world is built in 3D with Three.js and procedural textures,
so it can look deeper and more real than the flat pictures. Ends at the front door; the inside is phase 2.
- [x] P1. Outside walk logic (pure): `game/outside.ts`
  - Walkable area (lane, gate opening, yard), sliding collision, the beats (owl, dog, moon, gate, pass, door, end) in story order, opening the door with `E`
  - Tests, with fast-check properties: the player never leaves walkable ground; beats never repeat and keep their order; a finished walk ignores everything
  - _Requirements: R2.1, R2.3, R2.5, R8_
- [x] P2. The world outside (Three.js): `render/outside.ts`, `render/outside-textures.ts`
  - Sky with stars, full moon, dense dark fog and drifting ground fog, graveyard lane with fences and gravestones, kemboja and banana trees, the iron gate with a leaf ajar, red eyes in the bushes, the manor as a ruin with broken windows and a shut door (v24), wind-blown fog, a far silhouette crossing the moon
  - _Requirements: R2.1, R18.1, R18.4, R21_
- [x] P3. The hand with the phone: `tools/art/hand.py`, `public/art/hand-phone.svg`, `ui/hand.ts`
  - First-person hand holding the phone, fixed at the lower right; `F` switches the phone light (a spot light); the hand sways when walking, not with reduced motion
  - _Requirements: R5.1, R18.2_
- [x] P4. Sound: `audio/engine.ts`, `audio/captions.ts`
  - Web Audio only, started by the Start click, master volume, `M` mute, limiter; wind, insects and a low tone; owl, far dog, the dog that stops, a faint far cry, leaves, soft feet, the gate creak, a small giggle, running feet, the silence, the door shutting with a hall echo; footsteps on gravel; a caption for every cue that matters
  - _Requirements: R19.1, R19.2, R19.3, R19.8, R17.5, R2.4_
- [x] P5. Flow and screens: `main.ts`, `ui/phase1.ts`, `ui/prompt.ts`
  - Title on `backdrop-manor.svg`, pause (mouse released), prompt "E: push the door open", the door opens and the screen fades to black, an end card with "Walk the lane again"
  - Testing aids: `?skip=1`, `?z=`, `?yaw=`, `?clean=1`
  - _Requirements: R1.1, R1.5, R1.6, R2.5_
- [x] P6. **Owner test of phase 1** with `./run.sh`; notes go in `docs/playtest-phase1.md`; fixes follow from them
  - Fixes from the owner's tests were made in v23 and v24; the owner approved phase 1 after v24 (recorded in v25)
## Phase 2 (v26): the hall (owner's design, no ghost yet)
- [x] H1. Hall logic (pure): `game/hall.ts` (walkable floor, furniture, the notebook, low tracker signal) with tests
- [x] H2. The hall in 3D: `render/hall.ts`, `hall-furniture.ts`, `hall-textures.ts` (dark, sheeted and broken furniture, portraits, chandelier, notebook)
- [x] H3. Door to hall flow, notebook overlay, hall sounds and captions (`main.ts`, `audio/`)
- [x] H5. Flashlight power 1 2 3 and the floating FPS / CPU / GPU panel (`P`), owner's request (v27)
- [x] H6. Realistic frightening portraits, own art (`render/portraits.ts`), toyol face allowed by the owner (v28)
- [x] H4. **Owner test of the hall** with `./run.sh` (done by the owner, recorded in v29)
- [x] H7. Hall atmosphere (v29): portraits readable under the flashlight, full-body crouching toyol in rags, the chandelier swaying in a draught from the start, red-eyed spiders on threads and on the walls, whispers, knocks, steps upstairs, the chain creaking, spiders scuttling, all with captions

**Final design (owner, recorded in v29):** the game has only the outside of the manor and the hall. There are
no other rooms. The ghosts come to attack in the hall one at a time: the pontianak first, after she is dealt
with the toyol, then the other ghosts. The ghosts are built in later versions, not now. (`product.md` and
`design.md` still mention rooms, the attic and the kitchen toyol; they will be updated when the owner unlocks steering.)

## v30 (2026-11-23): the pontianak attacks in the hall (H7 build)
- [x] **H7+.** The pontianak wakes 10–20 s after entering the hall. She crawls on the ceiling, flies, strikes from the chandelier with a tongue (our invention), and lunges. Flashlight uses: lamp (power 1–2) weakens her, bright light (power 3) weakens faster and drives her back, electric (`Q` or right click) captures her when weak. Inverted cry: quiet when near, loud when far, with captions. Help button in the hall. Applied the owner-approved art instead of procedural graphics. Tests: 134 (13 new), including properties for wake time, sanity range, and no soft lock. Chrome DevTools MCP verified the art and red eyes in the hall. Sounds and motion not checked by the agent.

## v31 (2026-11-23): evidence of Kiro use
- [x] **E1.** Evidence pass: `docs/evidence/v31/` (live hook block, hook log, Chrome DevTools MCP results, headless screenshots, ESLint probes of the steering rule, the owner's IDE screenshots); the pontianak reads its anchors from `public/art/manifest.json` at runtime (`src/render/art-anchors.ts`, 3 tests); ESLint now bans `Math.random` in `src/game/`; evidence table in `docs/KIRO_USAGE.md`; v30 log errors corrected.
## v32 (2026-11-25): three pontianak at once (owner's request)
- [x] **P1.** Pure logic `game/pack.ts`: one table of roles (`PACK`: ceiling, chandelier, floor; wake window, speed, strike, reach, damage, repel power); one attack slot (never two attackers, at least 6 s between attacks, no attack while one is tied); sanity drains faster with more near; win = all captured; scenes (silence before an attack, decoy cry, flashlight flicker and she is in front, vanish and appear behind); the electric rope (`throwLasso`, `bound`, slip when the beam leaves her). 21 tests incl. properties (no soft lock with a simple player, never two attackers)
  - _Requirements: R7, R9, R16 (capture), R17.5 (captions), R20 (reduced motion, low flash)_
- [x] **P2.** Art from the generator (`tools/art/pontianak.py`): open mouth with fangs, arms cut at the elbow, hands open and claw, front hair layer; manifest rev6 anchors (`mouthCenter`, `shoulders`, `elbows`, `wrists`); `render/art-anchors.ts` + 3 tests
- [x] **P3.** Render: `render/pontianak.ts` per role (poses, chandelier load, mouth opens and shuts, jointed arms reach and rake), `render/lasso.ts` (rope, coils, sparks, bottle); `main.ts` wiring, `L` low-flash, `?show=` poses; `engine.ts` `silence()` and 8 new cues with captions
- [x] **P4.** `product.md` updated after the owner's unlock; evidence `docs/evidence/v32/`; Chrome DevTools MCP check of the build
## v33 (2026-11-25): evidence of Kiro use
- [x] **E2.** First evidence for the `test-game-logic-on-save` hook (`docs/evidence/v33/`); docs-keeper's second run on `docs/KIRO_USAGE.md`, checked and corrected; KIRO_USAGE answers every judging question for v32 and v33
- [ ] **E3.** owner: start one small task from this list in the IDE, so the two post-task hooks can be proven
## v34 (2026-11-25): the toyol in the hall, one way to catch every ghost (owner's request)
- [x] **H9.** Toyol logic in `game/pack.ts` (same table and attack slot as the pontianak): the floor pontianak is out of play for now (`inPlay: false`); two toyol (`toyolA`, `toyolB`, `after: 2`) wake once two pontianak are caught; they run and leap over the floor and the furniture, hide behind the sheets, and attack by tricks (steal battery, flashlight off for a moment, tug, giggle behind); the battery recharges by itself and the light always comes back; sweets (`placeSweets`, G) lure one to stop and eat, and it weakens faster while it eats. 17 new tests incl. properties (toyol asleep before two captures, never two attackers with pontianak and toyol together, battery in range, the light never out for long, no soft lock)
  - _Requirements: R7, R10, R16, R17.5_
- [x] **T1.** One way to catch every ghost (owner, v34: standardised, also for the pontianak): weaken with the light, then the rope into a bottle (100) or power 3 held on a weak one for 1.5 s turns it to dust (50). `render/dust.ts` (fine glowing dust blown into the fog, dimmer with low-flash, fewer and slower with reduced motion)
  - _Requirements: R7, R16.1_
- [x] **A1.** Toyol art from the generator (`tools/art/toyol.py`, rewritten): the approved portrait look (green, bald, pointed ears, yellow eyes, jagged teeth, gaunt goblin body, rags) in 14 jointed layers; manifest rev7 anchors (`shoulders`, `elbows`, `wrists`, `hips`, `knees`, `ragFile`, `frontFile`); `render/toyol.ts` (run, leap, perch, hide, eat, reach, struggle), `render/sweets.ts`; 1 new anchor test
- [ ] **E3.** owner: start one small task from this list in the IDE (for example E4), so the two post-task hooks can be proven
- [x] **E4.** Hook check (v36): started by the owner from the IDE task list; the agent records in `docs/evidence/v36/` what the `post-task-checks` and `post-task-docs` hooks did when the task was completed
- [ ] owner: update `product.md` after the steering unlock: "the pontianak is calmed, never destroyed" no longer holds (dust is for every ghost now), and the floor pontianak is out of play for now
## v35 (2026-11-25): evidence of Kiro use
- [x] **E5.** `docs/KIRO_USAGE.md` rewritten so each judging question is answered with current facts, every claim checked against `docs/evidence/`; second proof of `test-game-logic-on-save` (`docs/evidence/v35/`)
## v36 (2026-11-26): levels 1–3, orang minyak, life
- [x] **L1.** Life 0 to 100 apart from sanity (`pack.ts`, `ui/life.ts`): strikes take life, 3 s without another hurt, slow recovery in the light, lose at life 0 or sanity 0; properties per level
- [x] H8. (v36) Levels 1, 2, 3 (owner, v32: the number and the fierceness of the pontianak, then the toyol)
  - A `level` field; how many rows of the `PACK` table hunt (the floor pontianak comes back here), their wake windows and speeds; sanity drain rates vary
  - Level select menu before the game
  - _Requirements: Updated in design section v30 ("Levels 1–3 plan")_
- [x] H10. (v36) Orang minyak in the hall, two of them, after one toyol (owner, v36), at level 2 and 3 (owner, v34: taken out for now, added back later)
## On hold: the interior and everything after (owner designs phase 2)
The interior game of v19 to v21 (tasks 8 and 9: battery, sanity, screens, `E` pickup, notes) is built and
tested, but `index.html` no longer loads it (`src/main-interior.ts` is kept, unused). The tasks below are not a plan.
## Day 2, Tue 24 Nov: the one verb and the real ending

- [ ] 10a. Shine and capture logic (pure)
  - `ghosts.ts` (table and `SCOPE`), `encounter.ts` (lock meter, weakened window, capture, banish, last-bottle rule), `score.ts` (points, bonuses, maximum, rank)
  - Properties: lock never fills while the condition is false; score in 0..maximum; no soft lock
  - _Requirements: R7, R8, R16_
- [ ] 10b. Pontianak finale
  - `render/sprites.ts` (SVG billboards from the manifest, eyes layer), `render/beam.ts` (cone test)
  - Attic finale: final note with the nail starts it; facing and turned-away phases; capture with bottle and nail; win; score screen (plain) with points and rank. Removes the placeholder win
  - `?finale=1` testing aid
  - _Requirements: R1.3, R9.6, R9.7, R9.8, R18.3, R18.4_
- [ ] 11. Pontianak as the chaser
  - Room-level movement from `ghost.ts`, sprite drifting inside the room, red eyes in the dark, catch after 3 s in hunt mode, repel with the light
  - Until task 13 she activates when the nail is picked up (temporary trigger)
  - _Requirements: R9.2, R9.3, R9.4, R1.4_
- [ ] 12. Prologue
  - Title on `backdrop-manor.svg`; four shots (lane, moon, gate, door) with fog layer, eye overlays, advance, auto-advance, skip; door shut; phone tutorial message. Silent until task 14
  - Reduced motion: cross-fades only
  - _Requirements: R1.1, R1.2, R2.1, R2.2, R2.3, R2.5, R2.6_

## Day 3, Wed 25 Nov: the first playable version

- [ ] 13. Toyol tutorial
  - Nail theft at the door shut; toyol in the kitchen as eyes and silhouette; flees the light; `1` places the sweets; capture or banish; nail drops
  - The pontianak now activates when the toyol is dealt with (replaces the task 11 trigger)
  - _Requirements: R10, R9.1, R21.3_
- [ ] 14. Audio core
  - Engine, start on gesture, master gain and limiter, `M` mute, ambience, footsteps, reverb per room, 3D panners, muffling through walls, fear curve
  - Inverted pontianak cry and the cry indicator on the status line; toyol giggle; prologue cues
  - _Requirements: R19, R9.5, R2.4, R17.5_
- [ ] 15. **Owner playtest 1** (evening 25 Nov)
  - Owner plays a full run (title to score screen) and a run trying to lose, using the questions in design section 12
  - Notes in `docs/playtest-1.md`; the agent adds an English summary and a sorted fix list

## Day 4, Thu 26 Nov: tier 2 and the two UI voices

- [ ] 16. Fixes from playtest 1 (time-boxed to half a day; "blocks the run" items first)
- [ ] 17. Hantu air
  - `hazards.ts`: water rises and falls, grab, push to the doorway, bonus; bathroom look (tiles, bath, drain, water plane); drips and rising water sound and cue
  - _Requirements: R12, R18.5, R16.2_
- [ ] 18. Penanggal, avoid-only
  - Drifts between the ballroom windows as a flickering glow, sanity drain, wet drag sound
  - _Requirements: R11.1, R11.2, R11.4_
- [ ] 19. Phone HUD, notes and Field Guide
  - Styled phone HUD (battery, sanity, bottle and gadget icons, score, scanner glitch, cry indicator, prompts); handwritten note style; Field Guide on `Tab` with entries that open on capture or banish
  - Ask the owner before adding any web font
  - _Requirements: R17_

## Day 5, Fri 27 Nov: last features, playtest 2, feature freeze

- [ ] 20. Menus and settings
  - `Esc` pause menu: resume, volume, mute, reduced motion (default from the browser), low flash, quality, restart; styled title, lose and score screens
  - _Requirements: R1.6, R20, R18.7, R22.4_
- [ ] 21. Thorn branch (cut candidate)
  - `2` sets the branch at a snag point; the penanggal snags for 8 s and can be captured or banished
  - _Requirements: R11.3_
- [ ] 22. Hand mirror (cut candidate)
  - Hold `3`: the pontianak backs away (outside the finale) or turns away (in the finale); cooldown
  - _Requirements: R15_
- [ ] 23. Jiangshi (tier 3, cut first)
  - Cellar, hops toward the player, hold breath with `Space`, hop and bell sounds; mirror pushes it back if task 22 is in
  - _Requirements: R13_
- [ ] 24. Orang minyak (tier 3, cut first)
  - Library walls and ceiling, unbroken beam condition, slick scrape sound
  - _Requirements: R14_
- [ ] 25. **Owner playtest 2** (27 Nov, 15:00 Malaysia time, whatever the state)
  - Full run with everything built; record cuts; notes in `docs/playtest-2.md` with an English summary
- [ ] 26. Fixes from playtest 2, then **feature freeze** (end of 27 Nov)
  - Set `SCOPE` to what shipped; mark cut items as "cut" in requirements, traceability and docs

## Day 6, Sat 28 Nov: polish and testing (no new features)

- [ ] 27. Performance pass
  - Production build (`npm run build`, `vite preview`), frame rate per room with ghosts active through the Chrome DevTools MCP, pixel ratio cap, low quality setting
  - _Requirements: R22.3, R22.4_
- [ ] 28. Atmosphere polish
  - Props from `public/art/` (cobwebs, faceless portraits, attic moon window), dust in the cone, fog and light tuning, audio balance, phone versus notes contrast
  - Respect rules review of all art and text (design section 10)
  - _Requirements: R18.6, R21, R17.7_
- [ ] 29. Full test pass
  - Full runs in Chrome, Edge and Firefox; run time measured; `npm run check:submission`; last bug fixes
  - _Requirements: R20.3, R22.1_

## Day 7, Sun 29 Nov: release and submission materials

- [ ] 30. Release
  - Repo public, Pages deploy verified in a private window, README screenshots, all `ADD_*` placeholders replaced
  - Video under 3:00 on YouTube, following the plan (prologue, toyol, pontianak, tier 2, Kiro, score); no third-party music
  - Devpost description and Kiro write-up final; optional blog post and social post (the owner writes his own post)
  - Final read of the rules; submit, or keep the form ready with a clear submit date before 4 Dec 2026, 2:00 PM PT
  - _Requirements: R22.1, R22.2, R23_
