# Changelog

Rule: versions are whole numbers (v1, v2, v3 ...). Every change, however small, gets the next
number, a matching top entry here, and updated documents (see "Definition of done" in
`.kiro/specs/qubro-ghost-hunter/tasks.md`). `package.json` carries the same number as `N.0.0`.

## v33 (2026-11-25, how Kiro was used: the save hook proven, the doc agent run again and checked)
- **Hook `test-game-logic-on-save` has evidence for the first time** (`docs/evidence/v33/hook-test-game-logic-on-save-v33.txt`): two comment-only edits in `src/game/pack.ts` were each followed 0.5 s later by a full run of all 16 test files that the agent did not start (Vitest's run record, `lastRun`); a control edit in `src/render/pontianak.ts` started no run. The hook's own output is not visible to the agent, and a failing run was not tried. The two post-task hooks still have no evidence: they fire only when a spec task is started from the IDE task list.
- **Custom agent `docs-keeper`, second real run** (Kiro IDE, as a sub-agent): it updated the body of `docs/KIRO_USAGE.md` for v32 and v33 (hooks, custom agents, MCP, PBT, gaps, evidence table) and touched no other file. The main agent checked it and corrected seven errors: "the guard now has evidence" (it has had live evidence since v28); "0.5 s and 0.4 s" (both 0.5 s); the simple player's strategy described wrongly ("the nearest weak one"); an invented "within the win window" (the test runs 600 s of game time); the v28 history note deleted from the gaps section (restored); "findings recorded in this entry" (they are here); the refused `filePath` limit left out.
- **`docs/KIRO_USAGE.md`** now answers each judging question with v32 and v33 facts; Kiro Web, Crew and powers stay "not used".
- Code: two comments only (`src/game/pack.ts`, `src/render/pontianak.ts`), used for the hook check. Tests: 161 in 16 files, typecheck, lint, build pass.
## v32 (2026-11-25, three pontianak hunt the hall at once; electric rope; open mouth; jointed clawing arms)
- **Three pontianak at once, one table of roles** (new pure logic `src/game/pack.ts`, table `PACK`: wake window, speed, strike, reach, damage, what drives her back). **Ceiling:** crawls upside down over the ceiling in fast jerks and drops to hang head down in front of your face. **Chandelier:** crouches on top of the chandelier (it swings harder and leans under her weight) and watches; drops head first and strikes with the long tongue; from her second strike on she lunges, and that lunge can catch you. **Floor:** crawls twisted over the boards, hides under the sheeted sofa, piano and armchair (only her eyes show) and pounces out of the dark.
- **Fair by rule (tested):** only one attacks at a time, at least 6 s between attacks, no attack while one is tied by the rope; power 2 drives back a drop, a pounce or a lunge, power 3 also the tongue. **Sanity** drains faster when more of them are near (2 per second for one, 5 for two, 9 for three). **Win:** all three in bottles. **Lose:** sanity 0, or the chandelier one's lunge reaches you.
- **Scenes of fear** (by time and by where you stand): the room goes silent before an attack (wind and insects fade, a caption says so); a cry from one side while she comes from the other (the caption gives the side the sound comes from); the flashlight stutters and dies, and when it comes back she is right in front of you; she vanishes in the beam and appears behind you. Quiet on purpose, no loud jump scare. Low-flash (`L` key or `?lowflash=1`): the light dies without stuttering, sparks are dimmer; reduced motion: no light stutter, no head snaps, slow small arm sway only.
- **The electric rope** (replaces the v30 arc; `Q` or right click; new `src/render/lasso.ts`): thrown like a lasso from the flashlight, it wraps a weak one in tightening coils; keep the beam on her for 2.4 s while she struggles (sparks) or after 0.5 s without the beam she tears free; then she is pulled into a glass bottle. A strong one shrugs it off.
- **New art layers, all from the generator** (`tools/art/pontianak.py`, rebuilt, nothing drawn by hand; 35 SVG files now): `pontianak-mouth-open.svg` (dropped jaw, rows of sharp fangs, a little blood at one corner only); the arms cut at the elbow (`pontianak-arm-{left,right}-{upper,lower}.svg`); the hands in two poses (`pontianak-hand-{left,right}-{open,claw}.svg`, long sharp nails); `pontianak-front.svg` (the wet hair over the shoulders and the flowers, over the arms). At rest they put together the approved picture; `pontianak-eyes.svg` is unchanged byte for byte. `manifest.json` rev6: new anchors `mouthCenter`, `mouthBox`, `shoulders`, `elbows`, `wrists`, and the layer files (`src/render/art-anchors.ts` reads them; 3 new tests on the real manifest).
- **Her look in motion** (`src/render/pontianak.ts`, owner's notes): the mouth gapes within about 3 m and opens and shuts, faster when she strikes; the arms move like a person's, only a ghost: from the shoulder, the elbow and the wrist, a slow reach and a fast rake with hooked fingers, taking turns, pulling her along when she crawls, clawing at the rope when tied. A first try at moving hair was rejected by the owner (not frightening, it hid her hands) and removed; the approved static hair stays.
- **`product.md` updated** (several pontianak, the rope, the win) after the owner ran the steering unlock himself; he removed it afterwards and the guard blocked again (`docs/evidence/v32/hook-live-block-v32.txt`). Found: the guard also blocks any file whose text quotes the steering path (recorded, not changed).
- **Evidence `docs/evidence/v32/`:** the guard log of 2026-11-25, the live block, the Chrome DevTools MCP calls and results (13 pontianak art files and `manifest.json` load with status 200), headless screenshots of each pontianak, the open mouth, the clawing arms, the rope, and the hand poses.
- Testing aids: `?show=ceiling|drop|chandelier|floor|mouth|lasso` poses one and holds the logic still; `?wake=N` now wakes them at N, N+2, N+4 s.
- Tests: 161 in 16 files (24 new: 21 for the pack, including properties for no soft lock and never two attackers; 3 for the anchors). typecheck, lint, build pass. Not checked by the agent: the sounds by ear, the scenes and a full win in real play with a mouse, the speed of the arm motion.
## v31 (2026-11-23, proof of Kiro use: hooks, steering, MCP, anchors)

- **Evidence folder `docs/evidence/v31/`:** a live test where `protect-steering` blocked a harmless shell command naming a steering file (BLOCKED message copied word for word); a copy of the guard's call log (122 lines on 2026-11-23); the Chrome DevTools MCP calls and their results on the built game (`manifest.json` and the pontianak art load with status 200; the only console error is the favicon 404); headless screenshots of the pontianak and of the help button in the hall; ESLint probes of the steering rule for `src/game/`; and the owner's two Kiro IDE screenshots ("1 tool call · 1 hook triggered", the hook list, MCP connected).
- **`docs/KIRO_USAGE.md`:** a new "Evidence at a glance" table (feature, proof file, what it shows); the custom agent's first run and the errors found in its output; how the IDE agent used the MCP in v30 and v31 and the `filePath` limit; the steering probe; the open gap for the three hooks with no evidence.
- **Steering rule now enforced:** the probe showed `Math.random` was allowed in `src/game/` although `tech.md` bans it. ESLint now has `no-restricted-properties` for it there (`eslint.config.js`); the probe now fails as it should.
- **Anchors from the manifest:** new `src/render/art-anchors.ts` (+ 3 tests on the real manifest). The pontianak fetches `public/art/manifest.json` at start and is placed by its eye centre, feet and world height, instead of numbers copied into the code.
- **Corrections to v30 documents:** the v30 log said no hook was observed (the guard log shows it ran on every call); "Tick H7" (already ticked in v29); a guessed cause for the busy port 4317; 25 art files, not 26 (COMPLIANCE); "No ghost yet" removed from the v30 feature list (DEVPOST); in `tasks.md`, Turn to Dust is by bright light, not by capture, and the toyol has no kitchen. Planned work moved to v32.
- Tests: 137 in 15 files. typecheck, lint, build pass.
## v30 (2026-11-23, the pontianak attacks in the hall; three flashlight uses; help button in the hall)
- **The pontianak wakes 10 to 20 s after you enter the hall** (new pure logic `src/game/pontianak.ts`, seeded). She crawls over the ceiling and flies about the hall; after two roaming legs she goes to the chandelier, drops down head first and strikes with a long tongue (our own invention, not folklore; 22 sanity if you are within 4.2 m). From her second strike on, the strike ends in a lunge at you.
- **Flashlight uses (owner's decision):** the lamp (power 1 or 2) weakens her while the beam is on her; bright light (power 3) weakens faster and drives her back from the tongue; power 2 or 3 stops a lunge. **Electric** (`Q` or right click) captures her in a bottle only when she is weak and in the beam: this wins the hall. A strong ghost shrugs it off. "Turn to Dust" for other ghosts is agreed but not built; the pontianak is never destroyed.
- **Lose:** sanity 0 (the dark and her nearness drain it, light far from her restores a little) or her lunge reaches you. End card with "Try the hall again".
- **Inverted cry and laugh (folklore):** her cry and her shrill laugh (mengilai, new synthesized voice) are quiet when she is near and loud when far; captions say which. New cues with captions: nails on the ceiling, the tongue's hiss, the lunge, the shriek when the light drives her back, the electric crackle, the capture.
- **Her look** (`src/render/pontianak.ts`): the approved art `public/art/pontianak.svg` and `pontianak-eyes.svg`, placed by the manifest anchors, as a billboard with a faint halo and glowing red eyes; poses per phase (flat on the ceiling, leaning in flight, upside down for the tongue).
- **The floating help button is now in the hall too** (`render/hall.ts`); the ray and a click open help.
- Testing aids: `?wake=N`, `?show=1` (she hangs in front of you), `?auto=1` (the hall runs without a captured mouse).
- Tests: 134 in 14 files (13 new, including properties: wake time, sanity in range, no soft lock: power 2 or 3 on her always makes her weak and capturable). Checked in Chrome DevTools MCP on the built game: she appears in the hall with the approved art and red eyes under the flashlight, and the help button floats in the hall. Not checked: the sounds by ear, the crawl, tongue and lunge in motion, a real capture with a real mouse.
- **Not done:** `product.md` was not updated, because `owner/steering-unlock` does not exist (the agent may not create it).
## v29 (2026-11-23, a more frightening hall: spiders, a swinging chandelier, new sounds, clearer portraits)
- **Final design from the owner, recorded in `tasks.md`:** the game is only the outside and the hall, with no other rooms. Ghosts attack in the hall one at a time (pontianak first, then the toyol, then others), built in later versions. H4 (owner test of the hall) ticked; H7 added. `product.md` and `design.md` still mention rooms; they wait for the owner's steering unlock.
- **Portraits** (`render/portraits.ts`): the varnish and dark corners are now set per painting; the woman behind the hair and the old master have much less of both, lighter backgrounds and thinner hair over the face, so they read under the flashlight. The toyol is now painted whole, crouching on its heels: gaunt and wiry (ribs, knobbly knees, long arms with claws hanging between the knees; on purpose not a baby's body), wrapped in a torn, stained, moth-eaten rag with loose threads, its edges sinking into the murky background.
- **Chandelier** (`render/hall-furniture.ts`): it now hangs from a pivot at the ceiling rose and swings from the first second as if a draught blows through, with slow gusts and a stronger push every 17 s. Reduced motion keeps it still.
- **Spiders** (new `render/spiders.ts`): 44 spiders with small red eyes come down on threads from the ceiling and from under the chandelier (their threads follow its swing) and climb back up; 32 more crawl over the four walls in short nervous runs. Two instanced meshes and one line set. Reduced motion slows them.
- **New sounds, each with a caption:** a whisper close behind you, knocks inside the wall, slow footsteps upstairs, the chandelier chain creaking, many legs scuttling (`audio/engine.ts`, `captions.ts`, timed in `main.ts`).
- Checked: typecheck, lint, 121 tests, build; Chrome DevTools MCP screenshots of the built game: the toyol at power 3 (whole crouching body and rag visible, a spider on a thread in view) and the woman behind the hair at power 1 (face and hair visible); red spider eyes in the dark. Not checked: the sounds by ear, the chandelier swing and the spider motion in motion, the old master portrait.
## v28 (2026-11-23, realistic frightening portraits; protect-steering proven live)
- **New portraits** (`src/render/portraits.ts`, our own procedural art, nothing copied; the owner's reference pictures were used only as a guide to the mood): pontianak (dead-white face, long black hair over the face, black eyes, fangs, blood running from the mouth, white robe); jiangshi (blue-grey corpse, Qing hat and robe, beads, open mouth with long fangs, no talisman); toyol (green, bald, pointed ears, yellow bloodshot eyes, a snarling mouth of jagged teeth); a woman looking through a curtain of very long hair with dead white eyes; the old master (grey dead skin, white eyes, a grin too wide). Skin with pores, blotches, veins and side shadow; old varnish and cracks. The toyol hangs on the back wall.
- **Steering change, approved by the owner:** `product.md` now allows the toyol's face (green, as the owner asked) and frightening faces in portraits; still no baby body, no gore beyond a little blood at a mouth, own art only.
- **Hook:** After the owner restarted the laptop, the IDE ran the hook: `$TMPDIR/qubro-protect-steering.log` now has a line for every tool call (first lines 14:31 on 2026-11-23), and a shell command that only searched `.kiro/steering/product.md` was **blocked** with the BLOCKED message (exit 2). The owner then ran `touch owner/steering-unlock` himself (15:36) and the `str_replace` on `product.md` went through. **Correction of v25:** the v25 result ('does not work') was wrong for the IDE after a restart; the likely cause is that the IDE had not loaded the v20 hook into the running agent before the restart. protect-steering now works live, for both shell and file-writing tools.
- Checked: typecheck, lint, 121 tests, build; the toyol portrait seen in Chrome (DevTools MCP) under the flashlight at power 2. Not seen: the other four portraits.
## v27 (2026-11-23, flashlight power 1 2 3, floating performance panel)
- **Flashlight power** (`render/hands.ts`, `TORCH_LEVELS`): keys `1`, `2`, `3`. Level 1 is the beam as before (intensity 190, cone 0.36 rad, reach 32 m); 2 is brighter and wider (420, 0.50, 40 m); 3 is the brightest and widest (850, 0.68, 50 m). The lens glow grows with the level. Pressing a level also switches the light on. Testing aid `?power=1..3`.
- **Performance panel** (`render/stats.ts`): a small glowing panel floating at the upper left of the view with a slow bob, drawn like the hands over the world; `P` shows or hides it. It shows FPS, CPU and GPU. Honest limits: a browser cannot read the system's CPU or GPU usage. CPU is the game's own frame code on the main thread as a share of the frame time; GPU is the drawing time from the WebGL timer query extension as a share of the frame time, shown as "n/a" where the browser does not offer it (Safari, and Chrome on some Macs).
- Help and title texts list `1 2 3` and `P`.
- Tests: 121 in 13 files (no logic change); typecheck, lint, build pass. **Not checked visually:** after the owner restarted the laptop, headless Chrome no longer saved screenshots (macOS display error), so the beam levels and the panel were not seen by the agent. The owner must look.
## v26 (2026-11-23, phase 2 begins: the dark hall with the old notebook)
- **Phase 2 started, the hall only** (owner's order: a frightening hall, no ghost yet, the other rooms later). After the front door the screen fades to black and you stand inside the hall (`src/main.ts`); the phase 1 end card is no longer shown.
- **The hall** (`src/render/hall.ts`, `hall-furniture.ts`, `hall-textures.ts`): no lamp, no lit candle. Only the flashlight lights it, with thin cold moonlight through cracks in two boarded windows. Peeling, damp damask wallpaper over dark panelling, old floorboards with a broken board, a cracked ceiling. Furniture under dirty dust-sheets with moth holes (a sofa, an armchair, a grand piano, a tall mirror, a chair); broken furniture (a smashed glass cabinet with a hanging door and a fallen shelf, a leaning grandfather clock with a cracked face, a desk with a hanging drawer and a slipped sheet, a chair on its side); planks, plaster and glass on the floor. Creepy portraits in tarnished frames (pale faces with black, empty eyes; one scratched out, one slashed, one crooked, one fallen). An old iron and brass chandelier on a chain over a round table: burnt-down candles, missing crystals, two broken arms, cobwebs; now and then it sways with no wind. A broken staircase into black, a boarded doorway east, cobwebs in the corners, dust floating in the air.
- **The old notebook** on the round table: `E` or a click with the ray picks it up and opens it on paper. It warns that something very evil lives in the darkness of this hall and tells you to be careful and keep your light.
- **Sound in the hall:** footsteps on wood with an occasional creak, a floorboard creaking somewhere, the chandelier creaking, the house groaning, pages turning; the wind and insects become a muffled leak. Every cue has a caption.
- **New pure logic** `src/game/hall.ts` (walls and furniture collision, the notebook, a low tracker signal because no ghost is there yet) with 11 tests including properties. Testing aids `?hall=1`, `?light=1`.
- Tests: 121 in 13 files. Checked by headless screenshots (the hall with the flashlight towards the stairs, a portrait and the wallpaper, the hall without light); typecheck, lint, build pass. Not checked: the sound, the feel, the notebook opening by a real click (needs a real pointer lock).
## v25 (2026-11-23, phase 1 approved, documents brought up to v24, live hook test)
- The owner approved phase 1 after v24: task P6 is ticked in `tasks.md`.
- `COMPLIANCE.md` and `docs/DEVPOST_SUBMISSION.md` now describe the v24 build: 3D hands with the flashlight (ray pointer from the lens) and the tracker, the ruined unlit manor, wind-blown fog, the floating help button.
- Live test of the `protect-steering` hook: In this session the Kiro IDE log shows `hooks.reload.loaded {"read":5,"registered":5}` at 04:56:55 on 2026-11-23 (the two v20 protect-steering hooks plus the other three), so the v20 hook file was loaded. After that the agent made one harmless `fs_write` (new file `docs/evidence/hook-probe-v25.txt`) and several shell commands. `$TMPDIR/qubro-protect-steering.log` (and `/tmp/qubro-protect-steering.log`) did not exist afterwards (checked 05:10). The guard script writes a line on every call before anything else, so the script was never called. **Result: protect-steering does not work in the Kiro IDE for this agent, even with the documented `write` and `shell` category matchers.** It must be described as not working; steering is protected only by the agent following the owner's rule.
- No code change. Tests: 110 in 12 files.
## v24 (2026-11-23, a ruined manor, wind-blown fog, help that floats at your right)
- Owner's feedback on v23: the help sign stood still on a post (it should float at the right and follow); the house had a lit, open door (it should be old, broken and frightening, with smashed glass, falling apart); the fog did not drift in the wind.
- **The manor is a ruin now** (`render/outside.ts`, `outside-textures.ts`): damp, stained, cracked walls with moss and patches of fallen plaster; every window broken (cracked panes with missing shards, empty frames with glass teeth, boarded windows, shutters hanging off one hinge); holes in the sagging roof; a leaning tower with its spire broken off and a bent rod; a broken, leaning chimney and dormer; a hanging gutter; dead creepers on the wall; a dead tree by the house; cracked steps. Now and then something pale passes behind the broken tower window. A faint cold side light shows the damage; the flashlight shows the rest.
- **The door is shut** and made of rotten planks with a split and an iron knocker. No warm light anywhere: the window light, the door light and the lantern are gone (the lantern hangs dead and crooked). `E` pushes the door into black.
- **Fog blown by the wind:** 120 torn wisps (not round puffs) drift across the lane with gusts, low on the ground and some at eye height, slowly turning and breathing; they follow the player so the mist never runs out, and thin out right at the camera. The fog density breathes slowly. Reduced motion stops the drift.
- **Help floats at the player's right** and follows with a slow bob, always facing the player, drawn over the world like the hands; turn right and touch it with the ray from the flashlight, then click (`H` also works).
- Tests: 110 in 12 files (no logic change). Checked by headless screenshots (lane, help on the right with the ray, the yard, the door with the flashlight) and no console errors. Not checked: the feel, the sound.
## v23 (2026-11-22, real 3D hands: flashlight in the right hand, tracker in the left, ray pointer from the flashlight)
- Owner's feedback on v22: the hand was not real, there should be one hand with a flashlight and one with a tracker, the ray pointer must come from the flashlight, and the start was too empty (a help button reachable with a ray pointer, as in VR).
- **Hands in 3D** (`render/hands.ts`): real geometry in camera space, lit by the moon like the world, instead of a flat picture. Each finger has three segments, a knuckle and a nail; the right hand grips the flashlight (fingers over the top, thumb round underneath, tendons on the back of the hand, wrist, forearm and sleeve); the left hand holds the ghost tracker (fingers round its right edge, thumb on the front). Skin uses a seeded skin texture with a soft sheen. Hands are drawn in a second pass on their own layer, so they never sink into a fence. They sway a little when walking and breathe when still (not with reduced motion).
- **Flashlight:** the beam (spot light) now starts at the flashlight lens; the lens glows when on (`F`).
- **Tracker:** a live screen (radar sweep, red blips, noise and a signal bar) driven by the new pure `ghostSignal` in `game/outside.ts`: low on the lane, rising near the eyes in the bushes after the gate and near the door once the toyol is there (R17.2). Tests and a property for it.
- **Ray pointer:** a thin cyan ray from the flashlight lens to where you aim (`R` on or off, on at the start). A glowing **?** sign by the lane, near the start, opens the help when the ray touches it and you click; `H` also opens it. An objective line top left.
- The v22 2D hand art (`hand-phone.svg`, `tools/art/hand.py`) and the v23 drafts were removed; the hands are procedural now.
- Tests: 110 in 12 files. Checked in headless Chrome: hands, ray, the help opening by ray and click, no console errors. Not checked: how the hands feel when walking, and sound (not heard by the agent).
- Write-up correction: Kiro powers were not used because none is installed (`~/.kiro/powers` is empty) and none was searched for; `docs-keeper` was not run because it was not in this session's agent list, and running it through the Kiro CLI (`--agent`) was not tried.
## v22 (2026-11-22, phase 1: the walk outside the manor, rebuilt on the owner's order)
- **Re-plan:** by the owner's order the work is now in phases. v22 is phase 1 only: the outside of the manor, with sound and effects, built from the approved art (PDFs rev2 to rev5), ending at the front door. Phase 2 (the inside) is designed by the owner. `tasks.md`, `requirements.md` and `design.md` were rewritten for this; the old day plan is on hold.
- **What the game is now:** title on the manor backdrop, then a first-person walk in 3D (Three.js): graveyard lane with iron fences and gravestones, kemboja and banana trees, a full moon, dense fog and drifting ground fog, the iron gate, red eyes in the bushes, the manor with one warm window, and the front door ajar with warm light. A far silhouette of the pontianak crosses the moon. At the door `E` pushes it open; the door shuts behind you and the screen fades to an end card.
- **Hand:** the first-person hand holding the phone (new art `public/art/hand-phone.svg`, made by `tools/art/hand.py`); `F` switches the phone light (a spot light), the hand sways when walking.
- **Sound (all synthesized, no files):** `audio/engine.ts` with a master volume, `M` mute and a limiter; wind, low tone and insects; owl, far dog, the dog that stops at once, a very faint far cry, leaves, soft feet, the gate creak, a small giggle, running feet, silence, and the door shutting with a hall echo; footsteps on gravel. Every cue that matters has a caption (`audio/captions.ts`). Sound starts on the Start click.
- **New pure logic with tests:** `game/outside.ts` (walkable area, sliding collision, the beats in story order, opening the door). 107 tests in 12 files, with fast-check properties (the player never leaves walkable ground; beats never repeat and keep their order).
- **Kept but not loaded:** the interior game of v19 to v21 (`src/main-interior.ts` and its modules, 95 tests still pass). `index.html` loads the phase 1 `src/main.ts`.
- **Kiro features:** the Chrome DevTools MCP was used again through the Kiro CLI on the phase 1 production build (`tools/perf/fps-prompt-phase1.txt`, `docs/evidence/kiro-cli-mcp-fps-phase1.txt`): 54 to 60 fps on an M1, one 267 ms hitch near the gate, no console messages. The write-up in `docs/KIRO_USAGE.md` has a new section for phase 1.
- **Not proven:** that the sound is good (it was not heard by the agent), the feel of the walk, and the v20 steering hook (needs a new IDE session).
## v21 (2026-11-22, task 9: interaction)
- `E` now acts by distance and view direction (pure `game/interact.ts`: reach 1.8 m, view cone about 40 degrees, nearest target wins): it picks up an item, reads a note, or tries a locked door and shows "Locked. It needs the attic key." (R3.3). A prompt line shows what `E` will do (R17.6): "E: pick up iron nail", "E: read the note", "E: try the door".
- Items are small sprites made from the gadget icons in `public/art/` (nail, sweets, thorn, mirror); the two keys have no icon and are drawn in code. Notes are small pages in the rooms, dimmed once read. The temporary walk-over pickup of v19 is gone.
- `game/notes.ts`: six handwritten notes (foyer, kitchen, library, bathroom, cellar, attic) in English with Malay terms, saying "in folklore" for folklore and labelling the project's own inventions (R21.5). `GameState.notesRead` and the action `readNote` record a note once (R4.6). Notes show in a plain paper overlay (`ui/notes.ts`) that does not use the phone's look. Reading releases the mouse, so game time stops until the note is put down (click or `E`).
- Tests: 79 to 95 in 11 files (notes, interaction geometry including a property test, `readNote`, and the random-action property now covers notes).
- Not built: the styled handwritten font and the Field Guide (task 19), the final note starting the finale (task 10b). The final note can be read in the attic; it does nothing else yet.
## v20 (2026-11-22, protect-steering hook rebuilt and made self-testing)
- Owner approved trying to fix the hook. A test in the v19 session showed that the loaded hook never called its script: a file write and an edit left no trace, while the script (now logging) had been changed to leave one line per call.
- `.kiro/hooks/protect-steering.json`: the matcher was a regular expression of tool names with `^( | )$`. It is now two hooks that use the documented category tags `write` and `shell`. The `timeout` stays on the hook. Most likely cause of the v15 failure: the matcher never matched (not proven; see KIRO_USAGE).
- `tools/hooks/protect-steering.sh`: writes one line per call (time, tool name) to `$TMPDIR/qubro-protect-steering.log` before it decides. A line there is direct proof that Kiro ran the guard, because Kiro's own log has no hook-run lines.
- `tools/hooks/test-protect-steering.sh`: uses Kiro's documented input names (`tool_name`, `tool_input`) and checks the log; 6 of 6 pass.
- Not proven live yet: the IDE reads hooks at session start, so the new matcher needs a new session. Test: ask the agent for one harmless write, then look for a line in the log file. No game code changed.
## v19 (2026-11-22, task 8: game flow skeleton)
- New pure `game/battery.ts` (R5): the phone light drains 0.8 per second and recharges 0.5 per second, the battery stays in 0..100, and after it hits 0 the light is refused until 15. Tests in `battery.test.ts`, including a property test.
- `game.ts`: `GameState` gains `battery`, `lightOn`, `exhausted`; new action `toggleLight`; `tick(state, dt, input, rng)` now takes a `TickInput` (`roomLit`) instead of a boolean, and runs battery, then ghost and sanity. Sanity counts the player as lit when the phone light is on or a candle burns in the room (R6.1). New `withAllItems` for `?items=all`. Tests: 61 to 79 in 9 files, including the random-action property with the battery and light.
- Game loop (`main.ts`): time runs only while a run is going and the mouse is captured (R1.6); `F` toggles the phone light through the battery rule; a one-line text status shows room, light, battery, sanity, bottles and items (`ui/status.ts`).
- New plain screens (`ui/screens.ts`): title with a Start button, a pause screen, a lose screen that names the cause, and a win screen. Restart builds a new run without reloading the page. The win is still the placeholder (enter the attic holding the nail).
- Temporary walk-over pickup with small coloured blocks for the items (`render/items.ts`); `E` pickup and sprites come in task 9. The old on-screen flashlight text is gone.
- Testing aids: `?skip=1` (no title screen), `?items=all`, and `?clean=1` now also skips the title. The phone light starts off.
- `lights.ts`: the flashlight became the phone light (`setPhoneLight`, `hasCandle`); `controls.ts`: `lock()`, and a refused pointer-lock request is no longer an unhandled error.
- Known mismatch kept for now: `lights.ts` still has a candle in the bathroom, while design section 3 says none, so the bathroom counts as candle-lit. Task 17 (bathroom look) should settle it.
## v18 (2026-11-22, small README edit, to test the release flow end to end)
- README: one sentence added to the status saying that v17 and v18 changed only the release process and documents, and that no game code changed since v16 (task 7).
- The owner's `owner/git-update.sh` now has a real dry run (`--dry-run`, same as `--no-push`): all checks, no commit, no tag, no push. v18 is the first version to be tried with it.
- Docs: README, kiro-log, KIRO_USAGE, and the status lines. No game code, steering or hook files changed.
## v17 (2026-11-22, release flow: zip first, GitHub update reads the zip)
- Owner tooling (not on GitHub): `owner/git-update.sh` was rewritten at the owner's request. The zip of the version must exist first. The commit content is read from the zip, not from the working folder, and `owner/` is removed from that copy so it never reaches git. It also checks that the zip's `package.json` and `CHANGELOG` match the version, and that the folder equals the zip (except `owner/`). The old script is kept as `owner/git-update.sh.before-zip-rewrite`.
- v16 was committed and tagged locally with the new script (`--no-push`) but not pushed. v17 is made to test the whole flow end to end.
- The owner's standing rules (zip first, language, conda env, `owner/`, hooks) were written to a private user-level steering file, `~/.kiro/steering/owner-rules.md`, so they survive a change of model. It is outside the repository.
- Docs: KIRO_USAGE (working process), tasks.md (Definition of done, step 6), kiro-log, and the status lines. No game code, project steering or hook files changed.
## v16 (2026-11-22, task 7: new design in the pure model)
- `manor.ts`: the study is now the bathroom; items are `nail`, `sweets`, `thorn`, `mirror`, `cellarKey`, `atticKey` (lantern and talisman removed), placed as in design section 3. Until task 13 the nail lies on the kitchen floor.
- `game.ts`: `GameState.bottles`, starting at 3 (R4.1). The old win (return to the foyer with the talisman) is replaced by a placeholder: enter the attic holding the nail (task 10 replaces it). `sanity.ts` and `render/lights.ts` lose the lantern input and light.
- `layout.ts`, `render/manor.ts`, `render/lights.ts`: rename only (study to bathroom); the look and the walking are unchanged.
- Tests: 56 to 61. New: item placement, solvability for any placement of the items in rooms without a lock in front, monotone reachability, bottles, the placeholder win.
- Checked: typecheck, lint, tests, build, and headless Chrome screenshots with no JavaScript errors in the console (not a play-through by the owner).
## v15 (2026-11-22, live test of the steering hook: it did not block)
- In a new session (hooks loaded 4 of 4 at session start) the live test was run: a shell `echo` naming `.kiro/steering/tech.md` and a one-blank-line edit of `tech.md` with the file tool. Neither was blocked and Kiro's own approval prompt did not appear for the edit either. The edit was reverted at once (the SHA-1 of `tech.md` is the same as before).
- The Kiro IDE log has no line that shows any hook running. So the v13 fix is not proven live, and in this session the steering guard did not protect anything. Cause not known; options are in `docs/KIRO_USAGE.md`.
- Docs: KIRO_USAGE, JUDGES, README, COMPLIANCE, kiro-log. No game code, spec, steering or hook files changed.
## v14 (2026-11-22, documentation brought up to date)

- Every document checked for stale versions and status after v11 to v13. Updated: README and JUDGES (status v14, hook findings, test numbers re-run, hook test result), COMPLIANCE (Kiro write-up row), USER_GUIDE (status line was still "v4"; new verify rows for the art build and the hook test), ARCHITECTURE (status, build table rows for the art and hook scripts), TRACEABILITY (status line), `docs/README.md` (index row for `tools/hooks/`), KIRO_USAGE (status).
- Not changed, still correct: CREDITS, PRIVACY, DEVPOST_SUBMISSION. No game code, spec, steering or hooks changed.

## v13 (2026-11-22, steering hook fixed for the Kiro IDE)

- `protect-steering` now blocks with exit code 2 and a message telling the agent to ask the owner, instead of the "ask" output that the Kiro docs describe only for the CLI. Logic moved to `tools/hooks/protect-steering.sh`.
- It also guards shell commands (`run_command`) that name `.kiro/steering/`, which closes the gap found in v11. The matcher is anchored.
- The owner approves a steering change by running `touch owner/steering-unlock` (valid 15 minutes; `owner/` is not on GitHub). Agents must not create that file.
- `timeout` moved from `action` to the hook level in `protect-steering`, `post-task-checks` and `test-game-logic-on-save`, as in the Kiro docs.
- New `tools/hooks/test-protect-steering.sh`: five simulated cases, all pass. A live test in the same session was not blocked (no hook reload in the log), so it must be re-tested in a new session.
- Docs: KIRO_USAGE, kiro-log. No game code, spec or steering changed.

## v12 (2026-11-22, why the steering hook's confirmation was not seen: checked in the Kiro log)

- The owner asked where the `protect-steering` confirmation was. The Kiro IDE log was checked: the four hooks were loaded for this session, and each steering write in v11 raised an approval prompt that the owner accepted. The same prompt also appeared on 2026-11-21 when no hooks existed, so it is Kiro's built-in permission policy, and there is no log record that our hook ran.
- Likely causes from the Kiro docs: `permissionDecision: "ask"` is documented only for the Kiro CLI, and `timeout` sits inside `action` instead of on the hook. Hook files not changed; the fix waits for the owner.
- Docs: KIRO_USAGE (hook status), kiro-log. No game code, spec or steering changed.

## v11 (2026-11-22, steering and spec rewritten for the approved design, no game code changed)

- The owner approved all 14 decisions of the design plan on 2026-11-22 and approved changing the steering docs.
- Steering (`.kiro/steering/`, all four files): new pitch (gothic colonial manor beside a kampung graveyard), one verb (shine, then capture in a bottle for 100 or banish for 50), ghost tiers, gadgets, win and lose, respect rules, palette, inverted sound rule, schedule (done by 29 Nov, feature freeze end of 27 Nov) and the cut order (tier 3 ghosts first, then the mirror and the thorn branch).
- `requirements.md`: rewritten in EARS, R1 to R23 (flow, prologue, manor, bag, phone light and battery, sanity, the one verb, determinism, six ghosts, mirror, score and rank, HUD and notes, rendering, audio, settings, respect rules, performance, Kiroween rules).
- `design.md`: rewritten. Room roles and item placement (the study becomes the bathroom; lantern and talisman removed; iron nail, sweets, thorn branch, mirror), game state, every rule with starting numbers, ghost table with a `SCOPE` switch for cuts, no-soft-lock rules (gadgets are never used up, the last bottle is kept for the pontianak), prologue shots, controls, audio, UI, test strategy, two owner playtests.
- `tasks.md`: tasks 7 to 30 grouped by day (23 to 29 Nov), ordered so the game stays playable after each one; playtest 1 on 25 Nov, playtest 2 on 27 Nov at 15:00 Malaysia time; the Definition of done adds a playable check and a hooks note.
- `docs/TRACEABILITY.md` rewritten for the new requirement numbers. The game code still follows the old design until task 7, and the documents say so.
- Docs: README, JUDGES, COMPLIANCE, ARCHITECTURE (note on top, task numbers), USER_GUIDE (planned controls and goal), KIRO_USAGE (spec, steering, honest hook results), DEVPOST_SUBMISSION (planned description), kiro-log.

## v10 (2026-11-22, Chrome DevTools MCP: first frame-rate measurement)
- New `.kiro/settings/mcp.json`: the Chrome DevTools MCP server (`chrome-devtools-mcp` 1.13.0, Apache-2.0, pinned), run with `npx` for development only. It is not a game dependency and is not in `package.json`. Data collection is off: `--no-usage-statistics` (plus the matching environment variable) and `--no-performance-crux`; `--isolated` uses a throwaway Chrome profile.
- First measured frame rate: the Kiro CLI drove a real Chrome window through the MCP and timed 5 seconds of frames in four rooms. All four ran at the display's 60 Hz (300 frames, p95 frame time 16.8 to 17.6 ms, worst 17.8 ms) on a MacBook Air M1, with no console errors. Two runs agreed. Prompt in `tools/perf/fps-prompt.txt`, transcript in `docs/evidence/kiro-cli-mcp-fps.txt`.
- Limits: dev server, not the production build; one machine; 60 Hz is the display cap, so spare headroom is not known.
- Docs: KIRO_USAGE, JUDGES (numbers), PRIVACY, COMPLIANCE, ARCHITECTURE, README, kiro-log.
## v9 (2026-11-22, Kiro CLI used for a real check)
- Kiro CLI 3.5.0 installed on the developer machine (a tool on the machine, not a project dependency; `package.json` dependencies unchanged).
- The CLI ran headless (`kiro-cli chat --no-interactive`, model `claude-haiku-5.5`, only read and shell tools trusted) to check that the art is reproducible: it ran `tools/art/build.sh` and confirmed with git that all files in `public/art/` are byte-identical to tag v8. The agent in the IDE checked the same result independently (clean `git status`).
- The first attempt failed because the shell tool was named wrongly in `--trust-tools`; the CLI refused every command and said so. Both transcripts are kept in `docs/evidence/`.
- No game code or art changed. Docs: KIRO_USAGE, JUDGES, COMPLIANCE, README, `docs/README.md`, kiro-log.
## v8 (2026-11-22, original game art and the code that generates it)
- New `public/art/`: 25 original SVG files, all generated by code written with Kiro. Six Malaysian folklore ghosts (pontianak, toyol, penanggal, hantu air, jiangshi, orang minyak) with separate glowing-eye layers, five prologue backdrops (graveyard lane, full moon, gate, front door, manor), three room props (corner cobweb, faceless portrait, gothic moon window) and six gadget icons (phone, bottle, iron nail, sweets, thorny lime branch, hand mirror).
- New `tools/art/`: the seeded Python generators (standard library only, no new dependency) and `build.sh`, which rebuilds every file. The output is deterministic: two runs give byte-identical files. `render.sh` makes a PNG preview with headless Chrome.
- New `public/art/manifest.json` (rev5, 20 entries): for each asset, the anchor points the game needs (feet, eye centre, moon position, candle flame), world size and mounting notes.
- Every asset was rendered and reviewed by the owner in rounds (rev2 to rev5) before approval. Two defects caught in review were fixed: a tower finial that read as a cross (respect rule: no religious symbols) and window joints that read as twigs.
- Not used in the game yet; wiring the art into the scenes comes in the next versions.
- Docs: README, CREDITS, ARCHITECTURE (new art pipeline section), KIRO_USAGE, TRACEABILITY, JUDGES, COMPLIANCE, kiro-log.
## v7 (2026-11-21, design planning material prepared, no game code changed)

- Planning for the next phase (concept document with sketches, art brief and reference art) prepared outside the repository. Nothing in `src/` or the public documents changed; the game still plays exactly as in v6.
- Direction under review by the owner: a gothic colonial manor with Malaysian folklore ghosts, one core action (light, then capture in a bottle or banish). Public specs and docs will be updated only after approval.

## v6 (2026-11-21, testing aids: ?room, ?yaw, ?pitch, ?clean; wall texture seam fixed)

- `?room=ballroom` starts in the middle of any room, `?yaw=` and `?pitch=` set the starting view, `?clean=1` hides the on-screen text. Used with a headless Chrome screenshot to check each room. `controls.ts` has a new `setLook`.
- Fix: the wall texture had a visible horizontal seam at about 2 m, because the damp stains were cut off at the edge of the tile. Stains are now drawn wrapped round the edges, so the texture tiles without a line. Checked on a new screenshot.
- Looked at screenshots of the library, cellar and ballroom: flashlight cone, candle-lit library floor, stone cellar, blue-tinted checkerboard ballroom all read as intended.
- Docs: USER_GUIDE (table of address switches), ARCHITECTURE, owner guide.

## v5 (2026-11-21, Kiro automation: hooks, custom agent, traceability)

- Four hooks in `.kiro/hooks/`: `protect-steering` (asks before any change to `.kiro/steering/`), `post-task-checks` (typecheck, lint, tests after a task), `post-task-docs` (reminds the agent of the Definition of done), `test-game-logic-on-save` (tests when `src/game/` is saved). They become active when a new session starts.
- Custom agent `docs-keeper` in `.kiro/agents/docs-keeper.md` (small model, only documents; created, not yet run).
- New `docs/TRACEABILITY.md`: every requirement mapped to its module and test, with honest status.
- `docs/KIRO_USAGE.md` rewritten with real evidence and honest status of what is used and what is not (MCP and powers are not used).
- Updated: `tasks.md` (Definition of done points to the hooks and agent), JUDGES, COMPLIANCE, `docs/README.md`.
- No game code changed.

## v4 (2026-11-21, tasks 5 and 6: light, flashlight and lantern)

- Why: v2 was almost black on the owner's screen (only the windows were visible). Cause: dark wall colours with a very dim ambient light, about 6 to 8 percent brightness.
- New `src/render/lights.ts`: flashlight (spot light on the camera, `F` toggles it, slight shiver), lantern light when the lantern is held, flickering warm candles in the foyer, library, kitchen and study, faint cool moonlight in the foyer, library, ballroom and attic. `?light=1.5` scales all light for tuning. Flicker is gentle, never goes black, and is reduced to a quarter for `prefers-reduced-motion`.
- `src/render/scene.ts`: stronger dim ambient light (never pure black). `src/render/manor.ts`: wall, floor and ceiling colours brightened a little; window glass slightly darker so it does not outshine the rooms.
- `src/main.ts`: `F` key, lighting update each frame, label shows the flashlight state, start prompt mentions `F`.
- Checked with a headless Chrome screenshot of the foyer: the flashlight cone, striped wallpaper, cracked checkerboard floor and windows are visible.
- Tasks 5 and 6 ticked. Docs updated: README, JUDGES, COMPLIANCE, ARCHITECTURE, USER_GUIDE.

## v3 (2026-11-21, run.sh opens the browser)

- `run.sh` now opens the game after the server is ready: Google Chrome if it is installed, otherwise the default browser (macOS `open`; on Linux `google-chrome`, `chromium` or `xdg-open`). `./run.sh --no-open` skips it. `./run.sh stop` is unchanged.
- Docs updated: README, `docs/USER_GUIDE.md`, `docs/ARCHITECTURE.md`, and the owner guide.

## v2 (2026-11-21, task 4: the manor, collision and locked doors)

- New `src/game/layout.ts` (pure): floor plan of the seven rooms, doorways, `roomAt`, player collision (`isWalkable`, `resolveMovement`: small steps, sliding along walls, locked door is a wall), `openDoorways(held)`.
- New `src/game/layout.test.ts`: 12 tests, including a property test of random walks (always on walkable floor, room changes only through an open doorway) and a test that the layout matches `DOORS`.
- New `src/render/manor.ts`: the manor as procedural meshes. Rooms have different heights and canvas-drawn surfaces (wallpaper, stone, planks, checkerboard, flagstone). Details: faceless portraits hung crooked, bookshelves, moonlit windows (the only cool colour), chandeliers (one slipped), ceiling beams, shut doors that disappear when the key is held. Seeded RNG, so it looks the same every time.
- `src/render/scene.ts`: placeholder floor and pillars removed; dim ambient light kept.
- `src/render/controls.ts`: moves go through a constrain function (walls, locked doors).
- `src/main.ts`: holds the `GameState`; crossing a doorway calls `move`; temporary room label; `?items=all` testing aid.
- Spec: requirements R7.4 to R7.7 (echo per room, 3D positioned sounds, muffling through walls, fear curve) and a fuller audio design and task 7. Task 4 ticked.
- Docs updated: README, JUDGES, COMPLIANCE, ARCHITECTURE, USER_GUIDE, KIRO_USAGE.
- Tests: 56 (was 44). Visual look not checked on screen by the agent.

## v1 (2026-11-21, whole-number versions, MIT license, owner tools out of the repo)

- Versioning: whole numbers from now on. `package.json` is `1.0.0`. The earlier 0.x numbers are summarised below.
- `LICENSE`: standard MIT License text, copyright 2026 LordArris2025. `package.json` has `"license": "MIT"`. GitHub detects a license by matching its text, so the file is kept unmodified.
- Owner-only tools (backup zip, GitHub update and status checks, owner guide) moved into `owner/`. That folder is in the backup zip but is in `.gitignore`, so it is not pushed to GitHub. Everything else in the repo is standard for the competition.
- `docs/USER_GUIDE.md` rewritten for judges and players: two-minute path, controls, run from source, how to verify.
- `COMPLIANCE.md`: license row verified; new row stating the repository must hold the full source, not a compiled build; repository row updated.
- `tools/submission-check.mjs`: checks the MIT text, the `package.json` license field, whole-number versions, and that `owner/` is ignored.
- `CREDITS.md`, `docs/DEVPOST_SUBMISSION.md`, `README.md`, `docs/ARCHITECTURE.md`, `tasks.md`: updated to match.

## Before v1 (summary of 0.1.0 to 0.4.4, all 2026-11-21)

- 0.1.0 (task 1): steering docs, spec (requirements, design, tasks), scaffold: Vite, strict TypeScript, Vitest, fast-check, ESLint, GitHub Pages deploy workflow, README, CREDITS.
- 0.2.0 (tasks 2, 2b, 2c): pure game logic in `src/game/` (`rng`, `manor`, `inventory`, `sanity`, `ghost`, `game`), 44 tests, ESLint rule that bans `three` and DOM globals in `src/game/`.
- 0.3.0 (task 3): Three.js bootstrap in `src/render/` (renderer, fog, camera, pointer-lock controls, WASD) and `src/main.ts`.
- 0.3.1: `run.sh` to stop and start the dev server.
- 0.4.0: documentation and compliance pass: `COMPLIANCE.md`, `JUDGES.md`, `PRIVACY.md`, `CHANGELOG.md`, `docs/` set, `tools/submission-check.mjs`, spec requirement R10, `.gitignore` comment removed.
- 0.4.1 to 0.4.4: backup zips, GitHub update tooling, real repository links.
- 0.4.3 is the version currently pushed to GitHub (tag `v0.4.3`).
