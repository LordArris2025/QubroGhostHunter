# Qubro Ghost Hunter: one page for judges

| | |
|---|---|
| Live game (no login) | https://lordarris2025.github.io/QubroGhostHunter/ |
| Demo video (YouTube, under 3 minutes) | https://youtu.be/1dQL-_obL3k (2:51) |
| Source (public GitHub) | https://github.com/LordArris2025/QubroGhostHunter |
| Hackathon | Kiroween 2026, category **Costume Contest** |
| Rule-by-rule evidence | [COMPLIANCE.md](COMPLIANCE.md) |
| How Kiro was used | [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) (one section per judging question, evidence table at the top, v39) and [docs/kiro-log.md](docs/kiro-log.md); raw proof in [docs/evidence/](docs/evidence/) |
| Blog post (draft, not published yet) | [docs/BLOG_POST.md](docs/BLOG_POST.md) |

## Two-minute summary by judging criterion (v39)
Every claim below points to a file in this repository. Nothing here is planned work.

**What it is.** A short first-person horror game in the browser, built on Malaysian folklore. You walk from a kampung graveyard lane into a ruined
colonial manor and catch Malaysian folklore ghosts (pontianak, toyol, orang minyak) with a flashlight and an
electric rope. A run takes a few minutes and needs only a keyboard and a mouse.

**The ghosts** (what each is in folklore and does in the game: [README](README.md#the-ghosts-you-meet)):

<table>
<tr>
<td align="center"><img src="docs/ghosts/pontianak.png" width="190" alt="The pontianak in the dark hall: white gown, long black hair, red eyes"><br><b>Pontianak</b></td>
<td align="center"><img src="docs/ghosts/pontianak-over-the-roof.png" width="190" alt="Outside: the pale pontianak passes the full moon beside the manor's tower"><br><b>Pontianak, outside</b></td>
<td align="center"><img src="docs/ghosts/toyol.png" width="190" alt="The toyol: small, green and bald, yellow eyes, jagged teeth"><br><b>Toyol</b></td>
<td align="center"><img src="docs/ghosts/orang-minyak.png" width="190" alt="The orang minyak in the hall: black and glistening, red eyes, spread like a spider on the lit wall"><br><b>Orang minyak</b></td>
</tr>
</table>

### 1. Potential impact
- **Audience:** players who like short horror games, and players outside Malaysia who have never met these
  ghosts. It is entertainment with a cultural side, not a productivity tool. We do not claim it solves a workflow problem.
- **Folklore told respectfully:** in-game text says "in folklore" for the traditional part and labels the
  project's own inventions (the tongue, the rope, the dust, the toyol's tricks). There are no religious symbols,
  no pocong and no gore (respect rules in `product.md`, checked in [COMPLIANCE.md](COMPLIANCE.md)).
- **Accessible:**
  - 51 of the 52 sound cues have a caption (`src/audio/captions.ts`); only the flashlight click has none. Cues from a direction say which side
    ("a small giggle at your back"), so deaf players get the same scares.
  - Reduced motion follows the OS setting (`prefers-reduced-motion`): no camera snaps, no light stutter.
  - Low-flash mode (`L`): no stutter, dimmer sparks.
  - The hurt signal is a slow red edge, never a flash.
  - The life bar shows its number. There is no loud jump scare (a limiter on the master).
  - A content note on the title screen (v52): horror, sudden screams and a flickering flashlight, with `L` for low-flash and `M` for sound.
- **Short and replayable:** levels 1 to 3, and a pause menu with Restart and Quit (`Esc`).

### 2. Technological implementation
- **System diagram, data flow and setup:** [docs/ARCHITECTURE.md: System overview](docs/ARCHITECTURE.md#system-overview); setup in [README: Run](README.md#run).
- **Stack:** Three.js + TypeScript (strict) + Vite + Web Audio. Every sound is synthesized; there are no audio files.
  The site is static, with no backend and no network calls at runtime.
- **Rules are pure and tested:** all ghost behaviour, fairness, life, sanity, battery and score live in
  `src/game/` with no Three.js, DOM, audio or `Math.random`. ESLint enforces this
  ([probe](docs/evidence/v31/steering-rule-enforced-by-eslint.txt)). There are 207 tests, including fast-check
  properties:
  - never two attackers at once;
  - a simulated player can always win at every level (no soft lock);
  - life stays in 0..100, and no single strike takes it all.
  
  Two of these properties found real problems: the orang minyak sliding in mid-air, and a level 3 balance flaw.
- **State and coordinate guards:**
  - `stepPack` ignores NaN, negative time steps and bad positions.
  - Ghosts are clamped inside the hall.
  - The orang minyak moves only along walls and the floor (`oilWaypoint`).
  - The light can never be lost for good: the battery recharges by itself, and the light-out times are bounded and tested.
  - After a strike there are 3 s without another hurt.
- **Art placed by data, not guesses:** each ghost is cut into jointed layers. Its anchor points (eyes, shoulders,
  elbows, wrists, hips, knees) are in `public/art/manifest.json` and read at runtime (`src/render/art-anchors.ts`,
  with tests on the real manifest).
- **Kiro:**
  - Spec-driven tasks with requirement ids.
  - Four steering files, plus the owner's global rules.
  - Four hook files, each with live proof: steering guard blocks, a test run on save, and both post-task hooks (v36).
  - Chrome DevTools MCP to check the built game: asset load status, captions, frame rate on the real GPU.
  - A cheap custom docs agent whose output was checked and corrected.
  
  Details and proof: [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md).
- **Model and workflow choices:**
  - The art comes from seeded Python generators (`tools/art/`, standard library only). The agent writes code that
    draws, so `bash tools/art/build.sh` rebuilds every SVG byte for byte, and no image model is in the loop.
  - Different models were used per stage: Claude Opus for the ghosts and props, Kimi K3 for the backdrops
    (kiro-log), the smallest Haiku model for the headless Kiro CLI checks, and a small model for the docs agent.
    The IDE agent itself ran on Claude Sonnet 5.5 in an early session and on Claude Opus 5.5 for the final versions
    ([KIRO_USAGE](docs/KIRO_USAGE.md#which-kiro-apps-ide-cli-web-crew)).

### 3. Design
- **Two visual voices that never mix:** the phone HUD is cold, clean, sans-serif with a cyan glow (life bar,
  status line, level and pause menus). The house speaks through a handwritten paper notebook (`style-and-atmosphere.md`).
- **Light is the interface:** the room is near-black, with dense fog. The flashlight cone is your only light, and
  its power `1 2 3` is also your weapon. The red eyes (pontianak, orang minyak) and yellow eyes (toyol) glow
  through the dark, so you can find a threat before you can see its body.
- **Fear cues that also carry information:**
  - The room goes silent 2.2 s before every attack (a caption says so).
  - The pontianak's cry is inverted, as in folklore: faint means near, loud means far.
  - The tracker in your left hand rises when a ghost is near.
  - Captions name the side a sound comes from.
  
  Each scare tells you what to do next: aim, raise the power, or throw the rope.
- **The walk in (v43):** a kampung graveyard of paired Malay batu nisan (worn blank, no writing), an empty grave,
  a front yard of tall lalang with an abandoned rusted car (red eyes on the back seat), an open stable whose one
  taut rope turns on its own (implied, nothing hanging) and a dry colonial fountain. A pale figure passes the moon
  over the roof. All modelled in code (`src/render/graves.ts`, `yard.ts`, `old-car.ts`).
- **A complete loop:** title, walk outside, door, level menu, hall, catch, win or lose card, restart or quit.
  All 59 art files are original (generated by our own code).

### 4. Innovation
- Southeast Asian folklore ghosts as playable rules, not only skins:
  - the pontianak's inverted cry is a navigation cue;
  - the toyol's love of sweets is a lure mechanic (`G`);
  - the orang minyak's slipperiness is a wall-and-floor crawler that slides at you.
- One way to catch every ghost (weaken it with light, then bottle it or turn it to dust), so it is easy to learn.
- The wider cast is drawn too: penanggal, jiangshi and hantu air have finished art in `public/art/` (generated, with eye layers) but **no gameplay yet**; they are the next ghosts in the plan.
- Several ghosts at once with a fairness rule proven by property tests: only one attacks at a time.
- Art generated as code with joint anchors, so the approved still picture and the animated figure are the same files.

### 5. Presentation: demo walkthrough (under 3 minutes)
The recorded video (2:51, public): https://youtu.be/1dQL-_obL3k. Its chapters, from the YouTube description: 0:00 Intro · 0:07 Graveyard lane and the good ghost · 1:13 The yard and the front door · 1:56 Inside the dark hall · 2:26 Catching the ghosts · 2:39 Built with Kiro. The table below is the plan made before recording.
| Time | Beat | What to show |
|---|---|---|
| 0:00–0:20 | Problem and audience | Title on the manor backdrop; one line: Malaysian folklore horror, playable in a browser |
| 0:20–0:50 | Atmosphere | The lane of Malay graves: moon, fog, crickets, the soft wind, a far dog barking and howling, then silent at once; the pale figure passing the moon over the roof; the good ghost (the pontianak's daughter, our own invention) drifting across the lane and dropping her notebook, then `E` to read its warning; red eyes at the gate; the yard (the rusted car with eyes inside, the turning rope); push the door (`E`) |
| 0:50–1:10 | Core function | Level menu (`1`); the dark hall (about 30 s to look round before the first ghost wakes); flashlight `F`, power `1 2 3`; the tracker rising |
| 1:10–1:50 | Spooky UI that helps | Silence before an attack; a faint cry means she is near; she weakens in the beam; `Q` rope into a bottle |
| 1:50–2:20 | More ghosts | Two caught, the toyol come out; sweets `G` lure one; one toyol caught, the orang minyak on the wall (level 2) |
| 2:20–2:45 | Stakes and fairness | A strike: life bar drops, red edge, "[you are hurt]"; the light always comes back |
| 2:45–3:00 | Resolution | Win card with the score; a glimpse of the Kiro spec, hooks and evidence folder |

Testing aids for recording a clean video (see [docs/USER_GUIDE.md](docs/USER_GUIDE.md)): `?level=1` skips the menu,
`?toyol=1` and `?oil=1` start later in the run, and `?wake=N` sets when the first pontianak wakes. Outside,
`?moon=0.7` holds the pale figure over the roof still for a shot.
Level 1 and level 2 runs by the simulated player took about 55 s and 90 s inside the hall in v36. Since v45 the first ghost wakes about 20 s later, so add about 20 s (not re-measured).

### Honest limits
- The agent did not play a full run with a real mouse or judge the sounds by ear. The owner did the listening and
  approved the pictures.
- Headless screenshots in clean mode show a faint red tint at the edges; the cause has not been found.
- The agent did not watch the demo video. Its length and public status were checked through the Chrome DevTools MCP.

## Status by version (history)

**Phase 1 (v22):** the outside of the manor is playable: a first-person walk from a graveyard lane to the front door in 3D, with 3D hands (flashlight and ghost tracker, v23), a ray pointer and a floating help button, a ruined manor and wind-blown fog (v24), fog, a full moon, red eyes in the bushes, and synthesized sound with captions. It ends at the door; the inside is phase 2.

**Phase 2a (v26–v29):** the dark hall of the manor after the door. Old furniture under dust-sheets, broken furniture, creepy portraits, a swinging chandelier, red-eyed spiders on threads and crawling, a warning notebook on the round table, all with lighting and sounds. No ghost yet.

**Phase 2b (v30, now built):** the pontianak attacks in the hall, 10–20 s after you enter. She crawls on the ceiling, flies, strikes from the chandelier with a long tongue (our invention), and lunges. Three flashlight uses: lamp (power 1–2) weakens her, bright light (power 3) weakens faster and drives her back, electric (`Q` or right click) captures her when weak. Inverted cry (folklore): quiet when near, loud when far, with captions. Help button in the hall. The game is won by capturing her; lost by sanity 0 or her lunge. Sounds and motion not verified by the agent.

**v32 (now built):** three pontianak hunt the hall at once (v32), each with her own role: one crawls upside down over the ceiling in jerks and drops to hang in front of your face, one crouches on the swinging chandelier and drops head first with a long tongue (our invention), one crawls twisted over the floor out from under the sheeted furniture and pounces. Only one attacks at a time. Up close her mouth gapes with sharp fangs, opening and shutting, and her jointed arms reach and rake with long sharp nails. Keep your flashlight on one to weaken her, press `Q` to throw the electric rope (like a lasso) round her, and keep the beam on her until she is pulled into a bottle; lose the beam and she tears free. Bottle all three to win. Sanity drains faster when more are near; scenes of fear (silence before an attack, a decoy cry, the light dying and her in front, vanishing and appearing behind); low-flash key `L`. Logic in `src/game/pack.ts` with 21 tests (never two attackers; a simple player always captures all three). New art layers from the generator (mouth, arms, hands). Checked with the Chrome DevTools MCP and headless screenshots (`docs/evidence/v32/`). Not verified by the agent: sounds by ear, a full win with a real mouse, the arm motion by eye.
**v45:** the first ghost now wakes 30 to 32 s after the hall fades in, at every level, so there is time to look round the frightening hall. The dog's bark is a deep "woof woof ... woof". Not verified by the agent: the bark by ear.

**v44:** a far dog now barks, howls long and low (in folklore, a dog that howls at night has seen a ghost) and then stops at once. Before, its bark was too faint to hear and was cut almost at once. In the hall no ghost wakes in the first 10 s at any level, and the first wakes 10 to 12 s after the hall fades in, so there is time to look round (`FIRST_WAKE_MIN` in `src/game/pack.ts`, with a property test). Not verified by the agent: the bark and the howl by ear.

**v43:** the outside was rebuilt from the owner's notes and reference photos. The graveyard has 44 Malay graves (paired batu nisan, mossy kerbs, a "TANAH PERKUBURAN" sign, an empty grave, the bones of a cat and a dog). The front yard has tall lalang, an abandoned rusted 1950s car under a zinc lean-to with critters' red eyes inside, an open stable with a slowly turning rope, and a dry colonial fountain, with collision in `src/game/outside.ts` (3 new tests). There are three new captioned sounds. The figure over the roof and the shape in the tower window are now pale, so they can be seen. The MCP console check found a NaN in the grass, now fixed. Evidence in `docs/evidence/v43/`. Not verified by the agent: the new sounds by ear.

**v37:** `Esc` opens a pause menu (Resume, Restart, Quit to title); the end card has Quit to title too.

**v36 (now built):** v36: a level menu comes after the front door. Level 1 is two pontianak, then two toyol. Level 2 brings back the floor pontianak and adds two orang minyak (in folklore an oily man who slips out of every grip; our invention: it crawls over the walls like a spider and slides over the boards to grab you). Level 3 is level 2, faster, with sanity draining faster. The next ghosts come early: the toyol after any two pontianak, the orang minyak after one toyol. You now have life (a bar on the phone HUD) apart from sanity: strikes take part of it, never all at once, with a soft red edge and "[you are hurt]"; it comes back slowly in the light. You lose when life or sanity reaches 0. Logic in `src/game/pack.ts` (198 tests; properties per level: no soft lock, never two attackers, life in range, no strike takes a full life). Orang minyak art in jointed layers from `tools/art/orang_minyak.py`. The two post-task hooks fired for the first time (`docs/evidence/v36/`). Not verified by the agent: sounds by ear, a full run with a real mouse.

**v34:** v34: for now two pontianak hunt the hall (one on the ceiling, one on the chandelier; the floor one is switched off and comes back with the levels). When both are caught, two toyol come out from behind the sheeted furniture: small, fast, green and bald with yellow eyes and jagged teeth (the look the owner approved), they run and leap over the floor and the furniture and play tricks from behind, never force (in folklore the toyol steals; the tricks are our invention): they steal battery, flick the flashlight off for a moment, tug at your legs, giggle at your back. The light always comes back. Sweets (`G`) lure one to stop and eat, and while it eats the light weakens it fast. Every ghost is caught the same way: weaken it with the light, then the electric rope (`Q`) pulls it into a bottle (100 points), or power 3 held on it turns it to fine glowing dust (50 points). Catch every ghost to win. Logic in `src/game/pack.ts` (179 tests in all; properties: the toyol sleep until two pontianak are caught, never two attackers, the battery in range, the light never out for long, a player using only the light or only the rope always wins). Toyol art in 14 jointed layers from `tools/art/toyol.py`. Evidence in `docs/evidence/v34/`. Not verified by the agent: sounds by ear, a full run with a real mouse, the toyol's motion by eye.

The game stops there; the other rooms and ghosts are planned for later versions. Not proven: how it sounds and feels (a person has to play it).

**History (updated 2026-11-22, v22):** v1 to v21 built the interior game, now kept but not loaded. the project is early. v11 rewrote the steering docs and the spec
(requirements R1 to R23, design, 30 tasks) for the design the owner approved on 2026-11-22; v16 (task 7) moved the pure model to the new design and v19 (task 8) added the game flow (title, pause, lose and win screens, restart, phone battery, text status) and v21 (task 9) added `E` interaction (pick up, six notes, locked-door message, prompt). The goal is still a placeholder: enter the attic holding the nail. v12 and v13 found, from the Kiro IDE log, that the steering-guard hook
had not been doing the guarding, and fixed it (details in [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md)). The pure game logic is built and
tested. The manor is built in 3D (seven rooms, collision, locked doors, faceless portraits, bookshelves,
moonlit windows) in fog, lit by a phone light with a battery, a few flickering candles and faint moonlight. Echoing 3D
sound, the phone HUD and the handwritten notes are planned. v8 adds 25 pieces of original art
(Malaysian folklore ghosts, prologue backdrops, props, gadget icons), all generated by code in `tools/art/`;
the game does not use them yet. The remaining work is planned in
[tasks.md](.kiro/specs/qubro-ghost-hunter/tasks.md). This page lists only what exists and
marks the rest as planned.

## The idea

A first-person haunted manor in the browser. The design is the main feature: dense fog,
scarce warm light, synthesized sound, and two clashing voices on screen. The player's phone
is a cold, modern HUD. The house answers with handwritten notes on paper.

## 30-second way to try it

1. Open the live link in desktop Chrome, Edge or Firefox.
2. Click the game. Move with `W A S D`, look with the mouse, `Esc` releases the mouse.
3. Read [docs/USER_GUIDE.md](docs/USER_GUIDE.md) for what is playable now.

## Numbers we measured (current build, v61)
- `npm test`: 207 tests in 16 files, all passing (re-run 2026-12-04 for v61). The game-rule tests are in `src/game/*.test.ts`; the art-anchor tests run against the real `public/art/manifest.json`.
- `npm run check:submission` (`tools/submission-check.mjs`): 27 pass, 1 warn, 0 fail on v61. The one warning is the placeholders for the optional social post and blog links in the Devpost text.
- Art: 59 SVG files in `public/art/`, all made by `tools/art/*.py`; `bash tools/art/build.sh` rebuilds them byte for byte (checked again in v36).
- Frame rate, production build, outside on the lane (v22, Kiro CLI through the Chrome DevTools MCP, MacBook Air M1): 58.7, 60.0, 53.9 and 59.9 fps at four places, p95 17.3 to 17.7 ms ([evidence](docs/evidence/kiro-cli-mcp-fps-phase1.txt)). After the v43 scenery (Kiro IDE through the Chrome DevTools MCP, canvas 2560×1146): 60 fps at the gate, by the old car and on the lane, 360 frames in 6 s at each place, p95 16.8 to 17.6 ms ([evidence](docs/evidence/v43/mcp-chrome-devtools-v43.txt)). **Not measured:** the hall with ghosts.
- Browsers: checked in Chrome only (desktop, keyboard and mouse).
