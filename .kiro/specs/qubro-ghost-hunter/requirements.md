# Requirements: Qubro Ghost Hunter

Rewritten in v11 (2026-11-22) for the design the owner approved on 2026-11-22: a gothic colonial
manor beside a kampung graveyard, Malaysian folklore ghosts, one verb (shine, then capture or
banish). Requirements use EARS syntax. "The game" is the browser application. Numbers such as
times and rates are in `design.md`, so they can be tuned in playtests without changing a requirement.
**Phase note (v22, owner's order):** work is in phases. Phase 1 is the walk outside the manor, from the graveyard
lane to the front door, with sound and effects. R2 is met in phase 1 as a walk in 3D (not four still shots), guided by the
approved prologue art; R19 is met in part (Web Audio, gesture start, volume and mute, limiter, stereo position).
The other requirements wait for phase 2, which the owner designs himself.
Scope labels: **Tier 1** must ship. **Tier 2** planned. **Tier 3** only if time allows.
**Cut order** if behind schedule: tier 3 ghosts first (R13, R14), then the mirror (R15) and the
thorn branch (R11.3, R11.4).

## R1 Game flow

1. WHEN the page loads, THE game SHALL show a title screen on the manor backdrop with a start control.
2. WHEN the player starts a run, THE game SHALL play the prologue (R2) and then place the player in the foyer.
3. WHEN the run ends as won, THE game SHALL show a score screen with points, bonuses, rank and the Field Guide.
4. WHEN the run ends as lost, THE game SHALL show a lose screen that names the cause and offers a restart.
5. WHEN the player restarts, THE game SHALL start a new run without reloading the page and SHALL let the player skip the prologue.
6. WHILE the game is paused, THE game SHALL stop game time (sanity, battery, ghosts, water).
7. WHILE the run has ended, THE game SHALL ignore further actions and ticks.

## R2 Prologue outside the manor (tier 1)

1. THE prologue SHALL show four shots in this order: graveyard lane, full moon, iron gate, front door, using `backdrop-lane.svg`, `backdrop-moon.svg`, `backdrop-gate.svg` and `backdrop-door.svg` from `public/art/`.
2. WHEN the player presses forward or the interact key during a shot, THE prologue SHALL advance to the next shot; WHEN a shot reaches its maximum time, THE prologue SHALL advance by itself.
3. WHEN the player presses the skip key, THE game SHALL end the prologue and place the player in the foyer.
4. WHILE a shot is shown, THE game SHALL play its synthesized sound cue (wind and insects, owl and distant dog, a dog that falls silent when the figure crosses the moon, gate creak, small giggle and running feet).
5. WHEN the front door shot ends, THE game SHALL close the door behind the player with a sound and show the phone tutorial message.
6. WHERE reduced motion is enabled, THE prologue SHALL NOT zoom or pan the backdrops.

## R3 Manor and navigation

1. THE manor SHALL have seven rooms: foyer, library, kitchen, ballroom, bathroom (replaces the study), cellar and attic.
2. WHEN the player moves through a doorway to an adjacent room, THE game SHALL set the player's current room to that room.
3. IF a door is locked and the player does not hold its key, THEN THE game SHALL refuse the move, leave the player's room unchanged and show a locked-door message.
4. THE player SHALL stay on walkable floor and SHALL change room only through an open doorway.
5. THE manor SHALL be solvable: from the start, every room and the finale SHALL be reachable using only items found in reachable rooms and ghosts that can be dealt with.

## R4 Items and the gadget bag

1. WHEN a run starts, THE player SHALL hold the phone and 3 empty bottles, and the iron nail SHALL be held by the toyol (R10.1).
2. WHEN the player picks up an item, THE game SHALL add it to the bag and remove it from the room.
3. WHEN the player already holds an item, THE game SHALL NOT add a duplicate.
4. WHEN the player holds a key, THE game SHALL allow passage through the door that key unlocks.
5. THE sweets, thorn branch and hand mirror SHALL NOT be used up; a bottle SHALL be used up only by a capture.
6. WHEN the player reads a note, THE game SHALL record it as read and show it (R17.3).

## R5 Phone light and battery

1. WHEN the player presses the light key and the battery allows it, THE game SHALL toggle the phone light, a cone that starts at the phone.
2. WHILE the phone light is on, THE game SHALL decrease the battery over time.
3. WHILE the phone light is off, THE game SHALL slowly recharge the battery.
4. IF the battery reaches 0, THEN THE game SHALL turn the light off and SHALL refuse to turn it on until the battery reaches the relight level.
5. THE game SHALL keep the battery between 0 and 100 inclusive.

## R6 Sanity

1. WHILE the player is in the dark (phone light off and the room not candle-lit), THE game SHALL decrease sanity over time.
2. WHILE an active ghost is in the player's room, or the pontianak is in an adjacent room, THE game SHALL decrease sanity faster.
3. WHILE the player is lit and the pontianak is 2 or more rooms away, THE game SHALL slowly restore sanity.
4. THE game SHALL keep sanity between 0 and 100 inclusive.
5. IF sanity reaches 0, THEN THE game SHALL end the run as lost.

## R7 Shine, then capture or banish (the one verb)

1. WHILE the phone light is on, a ghost is inside the beam and within range, and that ghost's condition (R9 to R14) is met, THE game SHALL fill the ghost's lock meter; otherwise THE game SHALL drain it.
2. WHEN a lock meter is full, THE ghost SHALL become weakened for a short window.
3. WHEN the player presses capture while a ghost is weakened and an empty bottle is held, THE game SHALL use one bottle, award 100 points, remove the ghost from play and open its Field Guide entry.
4. WHEN the player presses banish while a ghost other than the pontianak is weakened and the battery covers the banish cost, THE game SHALL take the cost from the battery, award 50 points, remove the ghost from play and open its Field Guide entry.
5. IF a capture would leave no empty bottle while the pontianak is still free, THEN THE game SHALL refuse the capture and say on the phone that the last bottle is kept for her.
6. IF the weakened window ends without a capture or banish, THEN THE ghost SHALL recover and its lock meter SHALL reset.
7. THE game SHALL NOT give the player any weapon; light and gadgets are the only tools.

## R8 Determinism

1. GIVEN the same seed and the same inputs, THE game SHALL produce the same run (ghost moves, timings, score).

## R9 Pontianak, main chaser (tier 1)

1. WHEN the toyol has been captured or banished, THE pontianak SHALL enter the manor at the foyer.
2. THE pontianak SHALL move between rooms through any door, locked or not, wandering while sanity is high, stalking by the shortest path when sanity is lower, and hunting faster when sanity is low.
3. IF the pontianak stays in the player's room in hunt mode for the catch time, THEN THE game SHALL end the run as lost (outside the finale).
4. WHEN the phone light holds on the pontianak for the repel time before the finale, THE pontianak SHALL retreat to an adjacent room farther from the player; THE pontianak SHALL NOT be capturable before the finale.
5. THE pontianak's cry and laugh SHALL be inverted: quieter the nearer she is, louder the farther away.
6. WHEN the player reads the final note in the attic while holding the iron nail, THE finale SHALL start and the pontianak SHALL enter the attic; WHEN the player reads it without the nail, THE note SHALL say the nail is needed.
7. WHILE the finale runs, THE pontianak SHALL alternate between facing the player and turning away, and her lock meter SHALL fill only while she is turned away.
8. WHEN the pontianak is captured in the finale, THE game SHALL seal the bottle with the iron nail, stop her cry, show the closing note and end the run as won. She is calmed, not destroyed, and SHALL NOT be banishable.

## R10 Toyol, kitchen tutorial (tier 1)

1. WHEN the front door closes at the start of a run, THE toyol SHALL take the iron nail and run to the kitchen, and THE phone SHALL say so.
2. THE toyol SHALL be shown only as red eyes at floor level and a dark silhouette, never as a face or a baby body.
3. WHILE no sweets are placed, THE toyol SHALL flee the light and its lock meter SHALL NOT fill.
4. WHEN the player places the sweets in the kitchen, THE toyol SHALL come to them and stay still while it eats, and its lock meter MAY fill.
5. WHEN the toyol is captured or banished, THE game SHALL drop the iron nail where the toyol was.

## R11 Penanggal (tier 2)

1. THE penanggal SHALL drift in the ballroom near the windows as a flickering light and SHALL drain sanity while in the player's room.
2. WHILE the thorn branch is not set, THE penanggal SHALL be avoid-only and its lock meter SHALL NOT fill.
3. WHEN the thorn branch is set at a snag point and the penanggal passes it, THE penanggal SHALL be snagged for the snag time and its lock meter MAY fill. (Cut candidate.)
4. WHERE the thorn branch is cut from scope, THE penanggal SHALL stay avoid-only.

## R12 Hantu air (tier 2, avoid only)

1. WHILE the player is in the bathroom, THE water level SHALL rise; WHILE the player is elsewhere, it SHALL fall.
2. IF the water level becomes full while the player is in the bathroom, THEN a pale hand SHALL grab the player: sanity drops by the grab amount, the player is pushed to the doorway and the "avoided" bonus is lost.
3. WHEN the player leaves the bathroom holding the attic key without having been grabbed, THE game SHALL award the "Hantu air avoided" bonus.
4. THE hantu air SHALL NOT be capturable or banishable.

## R13 Jiangshi (tier 3, optional)

1. THE jiangshi SHALL hop toward the player in the cellar with a rhythmic hop and a small bell.
2. WHILE the player holds their breath, THE jiangshi SHALL stop and its lock meter MAY fill; IF breath is held longer than the breath limit, THEN THE player SHALL gasp, lose a little sanity and release the breath.

## R14 Orang minyak (tier 3, optional)

1. THE orang minyak SHALL crawl over the library walls and ceiling.
2. WHILE the phone light stays on the orang minyak without a break, its lock meter MAY fill; WHEN the beam leaves it, the meter SHALL reset to zero. (This condition is the project's own invention, not folklore.)

## R15 Hand mirror (cut candidate)

1. WHEN the player raises the mirror while the pontianak or the jiangshi faces the player within mirror range, THAT ghost SHALL back away (outside the finale: retreat to another room; in the finale: turn away at once), and THE mirror SHALL then rest for its cooldown.

## R16 Score and rank

1. THE game SHALL award 100 points per capture and 50 points per banish.
2. THE game SHALL award +25 for each bonus: "Steady nerves" (sanity never fell below 50 during the run), "Sealed with the nail" (pontianak captured), "Hantu air avoided" (R12.3).
3. THE game SHALL compute the maximum possible score from the ghosts and gadgets in scope and the number of bottles.
4. THE score screen SHALL show a rank by percentage of the maximum: Pelatih (Trainee) below 40, Pemburu (Hunter) 40 to 69, Pemburu Mahir (Skilled Hunter) 70 to 89, Pawang Rumah (House Pawang) 90 and above.
5. THE score SHALL never be negative and SHALL never exceed the maximum.

## R17 Phone HUD, notes and Field Guide

1. THE game SHALL show a phone-style HUD with battery, sanity, empty bottles, gadgets held, score and a ghost scanner.
2. WHILE a ghost is near, THE scanner SHALL glitch (unstable readings).
3. WHEN the player reads a note, THE game SHALL display it in a handwritten paper style distinct from the phone HUD.
4. WHEN a ghost is captured or banished, THE Field Guide SHALL open that ghost's entry: name, a short "in folklore" summary and how it was dealt with.
5. THE game SHALL show a visual cue on the phone for every sound that matters for play (pontianak cry and its closeness, toyol giggle, rising water).
6. THE game SHALL show a short prompt when an interaction or a capture is possible.
7. THE game SHALL keep text on the HUD and notes legible (contrast and minimum size).

## R18 Rendering and atmosphere

1. THE game SHALL render the manor in first person with exponential fog and low ambient light.
2. WHILE the phone light is on, THE game SHALL light a cone ahead of the camera from the phone.
3. THE game SHALL draw the ghosts from the SVG files in `public/art/`, placed by the anchor points in `public/art/manifest.json`, with the red eyes as a separate glowing layer.
4. WHILE a ghost is in the player's room outside the beam, THE game SHALL show its red eyes in the dark.
5. THE bathroom SHALL look like a bathroom (cracked tiles, a bath, a drain, standing water).
6. THE game SHALL place gothic props from `public/art/` (corner cobwebs, faceless portraits, the moon window in the attic).
7. WHERE reduced motion or low flash is enabled, THE game SHALL suppress camera shake, zoom and strong flicker.

## R19 Audio

1. WHEN the player first interacts with the page, THE game SHALL start the audio context.
2. THE game SHALL synthesize all sound with the Web Audio API and SHALL ship no sound files.
3. THE game SHALL provide a master volume control and a mute option.
4. THE game SHALL add reverb that differs by room size and surface.
5. THE game SHALL play ghost and house sounds from a position in 3D space, so that the player can tell the direction.
6. WHILE a sound comes from another room, THE game SHALL muffle it as if heard through a wall.
7. WHEN the pontianak's mode changes to stalk or hunt, THE game SHALL change the soundscape (drone, heartbeat) without a full-screen flash.
8. THE game SHALL limit loudness with a master limiter and SHALL NOT play sudden loud jump-scare sounds.

## R20 Settings and accessibility

1. THE pause menu SHALL offer master volume, mute, reduced motion and low flash.
2. WHEN the browser reports `prefers-reduced-motion`, THE game SHALL turn reduced motion on by default.
3. THE game SHALL be playable with keyboard and mouse only.

## R21 Respect rules (content)

1. THE game, its art, text and video SHALL NOT include the pocong.
2. THE game SHALL NOT use religious symbols, verses, prayers or bomoh rituals as content or mechanics, and SHALL NOT mock any religion.
3. THE game SHALL NOT show gore.
4. THE game SHALL NOT use names, characters, music or set designs from films or television, and THE manor SHALL use public architectural styles only.
5. THE notes and the Field Guide SHALL present folklore as "in folklore", and SHALL label the project's own inventions as such.

## R22 Performance and delivery

1. THE game SHALL build to a static site served from `/QubroGhostHunter/` with no backend and no runtime network calls to other sites.
2. THE game SHALL ship with a README, CREDITS and an open source LICENSE.
3. THE production build SHALL hold at least 50 fps in every room on the reference machine (MacBook Air M1, Chrome) with the ghosts of that room active.
4. WHERE the low quality setting is chosen, THE game SHALL lower the pixel ratio and the number of active lights.

## R23 Kiroween 2026 submission rules

Source: https://kiroween.devpost.com/rules. Deadline: 4 Dec 2026, 2:00 PM Pacific Time. Owner's target: 29 Nov 2026.

1. THE repository SHALL be public on GitHub and SHALL contain all source, assets and run instructions.
2. THE repository SHALL contain an OSI-approved license file that GitHub can detect.
3. THE repository SHALL contain the `.kiro` directory at its root, and `.gitignore` SHALL NOT mention `.kiro`.
4. THE live game SHALL be free, need no login, and stay online until judging ends.
5. THE demo video SHALL be public on YouTube, under 3 minutes, and show the game running.
6. THE video, assets and audio SHALL NOT include third-party trademarks or copyrighted material without permission.
7. THE submission SHALL include a description and a write-up of how Kiro was used (`docs/KIRO_USAGE.md`).
8. WHEN a task changes behavior, files or status, THE change SHALL update the affected documents in the same pass (see "Definition of done" in `tasks.md`).
