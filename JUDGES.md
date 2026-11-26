# Qubro Ghost Hunter: one page for judges

| | |
|---|---|
| Live game (no login) | https://lordarris2025.github.io/QubroGhostHunter/ |
| Demo video (YouTube, under 3 minutes) | ADD_YOUTUBE_URL_HERE |
| Source (public GitHub) | https://github.com/LordArris2025/QubroGhostHunter |
| Hackathon | Kiroween 2026, category **Costume Contest** |
| Rule-by-rule evidence | [COMPLIANCE.md](COMPLIANCE.md) |
| How Kiro was used | [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) (one section per judging question, evidence table at the top, v39) and [docs/kiro-log.md](docs/kiro-log.md); raw proof in [docs/evidence/](docs/evidence/) |

## Two-minute summary by judging criterion (v39)
Every claim below points to a file in this repository. Nothing here is planned work.

**What it is.** A first-person horror game in the browser. You walk from a kampung graveyard lane into a ruined
colonial manor and catch Malaysian folklore ghosts (pontianak, toyol, orang minyak) with a flashlight and an
electric rope. A run takes a few minutes and needs only a keyboard and a mouse.

### 1. Potential impact
- **Audience:** players who like short horror games, and players outside Malaysia who have never met these
  ghosts. It is entertainment with a cultural side, not a productivity tool. We do not claim it solves a workflow problem.
- **Folklore told respectfully:** in-game text says "in folklore" for the traditional part and labels the
  project's own inventions (the tongue, the rope, the dust, the toyol's tricks). There are no religious symbols,
  no pocong and no gore (respect rules in `product.md`, checked in [COMPLIANCE.md](COMPLIANCE.md)).
- **Accessible:**
  - All 46 sound cues are listed with a caption (`src/audio/captions.ts`). Cues from a direction say which side
    ("a small giggle at your back"), so deaf players get the same scares.
  - Reduced motion follows the OS setting (`prefers-reduced-motion`): no camera snaps, no light stutter.
  - Low-flash mode (`L`): no stutter, dimmer sparks.
  - The hurt signal is a slow red edge, never a flash.
  - The life bar shows its number. There is no loud jump scare (a limiter on the master).
- **Short and replayable:** levels 1 to 3, and a pause menu with Restart and Quit (`Esc`).

### 2. Technological implementation
- **Stack:** Three.js + TypeScript (strict) + Vite + Web Audio. Every sound is synthesized; there are no audio files.
  The site is static, with no backend and no network calls at runtime.
- **Rules are pure and tested:** all ghost behaviour, fairness, life, sanity, battery and score live in
  `src/game/` with no Three.js, DOM, audio or `Math.random`. ESLint enforces this
  ([probe](docs/evidence/v31/steering-rule-enforced-by-eslint.txt)). There are 198 tests, including fast-check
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
- **A complete loop:** title, walk outside, door, level menu, hall, catch, win or lose card, restart or quit.
  All 58 art files are original (generated by our own code).

### 4. Innovation
- Southeast Asian folklore ghosts as playable rules, not only skins:
  - the pontianak's inverted cry is a navigation cue;
  - the toyol's love of sweets is a lure mechanic (`G`);
  - the orang minyak's slipperiness is a wall-and-floor crawler that slides at you.
- One way to catch every ghost (weaken it with light, then bottle it or turn it to dust), so it is easy to learn.
- Several ghosts at once with a fairness rule proven by property tests: only one attacks at a time.
- Art generated as code with joint anchors, so the approved still picture and the animated figure are the same files.

### 5. Presentation: demo walkthrough (under 3 minutes)
| Time | Beat | What to show |
|---|---|---|
| 0:00–0:20 | Problem and audience | Title on the manor backdrop; one line: Malaysian folklore horror, playable in a browser |
| 0:20–0:50 | Atmosphere | The lane: moon, fog, crickets, the soft wind; red eyes at the gate; push the door (`E`) |
| 0:50–1:10 | Core function | Level menu (`1`); the dark hall; flashlight `F`, power `1 2 3`; the tracker rising |
| 1:10–1:50 | Spooky UI that helps | Silence before an attack; a faint cry means she is near; she weakens in the beam; `Q` rope into a bottle |
| 1:50–2:20 | More ghosts | Two caught, the toyol come out; sweets `G` lure one; one toyol caught, the orang minyak on the wall (level 2) |
| 2:20–2:45 | Stakes and fairness | A strike: life bar drops, red edge, "[you are hurt]"; the light always comes back |
| 2:45–3:00 | Resolution | Win card with the score; a glimpse of the Kiro spec, hooks and evidence folder |

Testing aids for recording a clean video (see [docs/USER_GUIDE.md](docs/USER_GUIDE.md)): `?level=1` skips the menu,
`?toyol=1` and `?oil=1` start later in the run, and `?wake=N` sets when the first pontianak wakes.
Level 1 and level 2 runs by the simulated player take about 55 s and 90 s inside the hall.

### Honest limits
- The agent did not play a full run with a real mouse or judge the sounds by ear. The owner did the listening and
  approved the pictures.
- Headless screenshots in clean mode show a faint red tint at the edges; the cause has not been found.
- The demo video link above is still a placeholder.

## Status by version (history)

**Phase 1 (v22):** the outside of the manor is playable: a first-person walk from a graveyard lane to the front door in 3D, with 3D hands (flashlight and ghost tracker, v23), a ray pointer and a floating help button, a ruined manor and wind-blown fog (v24), fog, a full moon, red eyes in the bushes, and synthesized sound with captions. It ends at the door; the inside is phase 2.

**Phase 2a (v26–v29):** the dark hall of the manor after the door. Old furniture under dust-sheets, broken furniture, creepy portraits, a swinging chandelier, red-eyed spiders on threads and crawling, a warning notebook on the round table, all with lighting and sounds. No ghost yet.

**Phase 2b (v30, now built):** the pontianak attacks in the hall, 10–20 s after you enter. She crawls on the ceiling, flies, strikes from the chandelier with a long tongue (our invention), and lunges. Three flashlight uses: lamp (power 1–2) weakens her, bright light (power 3) weakens faster and drives her back, electric (`Q` or right click) captures her when weak. Inverted cry (folklore): quiet when near, loud when far, with captions. Help button in the hall. The game is won by capturing her; lost by sanity 0 or her lunge. Sounds and motion not verified by the agent.

**v32 (now built):** three pontianak hunt the hall at once (v32), each with her own role: one crawls upside down over the ceiling in jerks and drops to hang in front of your face, one crouches on the swinging chandelier and drops head first with a long tongue (our invention), one crawls twisted over the floor out from under the sheeted furniture and pounces. Only one attacks at a time. Up close her mouth gapes with sharp fangs, opening and shutting, and her jointed arms reach and rake with long sharp nails. Keep your flashlight on one to weaken her, press `Q` to throw the electric rope (like a lasso) round her, and keep the beam on her until she is pulled into a bottle; lose the beam and she tears free. Bottle all three to win. Sanity drains faster when more are near; scenes of fear (silence before an attack, a decoy cry, the light dying and her in front, vanishing and appearing behind); low-flash key `L`. Logic in `src/game/pack.ts` with 21 tests (never two attackers; a simple player always captures all three). New art layers from the generator (mouth, arms, hands). Checked with the Chrome DevTools MCP and headless screenshots (`docs/evidence/v32/`). Not verified by the agent: sounds by ear, a full win with a real mouse, the arm motion by eye.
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

## Judging criteria and where to look

| Criterion | Where the evidence is |
|---|---|
| Potential Impact | A short, replayable horror game built on Malaysian folklore. Planned goal (v11 spec): catch the toyol to get your iron nail back, then calm the pontianak in the attic and seal her in a bottle. The current build still has a placeholder goal (enter the attic holding the nail), reachable by picking up the nail (kitchen) and the attic key (bathroom) with `E`. See [docs/USER_GUIDE.md](docs/USER_GUIDE.md) |
| Technological Implementation (use of Kiro) | Steering docs in `.kiro/steering/`, an EARS spec in `.kiro/specs/qubro-ghost-hunter/`, property-based tests with fast-check, a requirement-to-test table in `docs/TRACEABILITY.md`, four hooks in `.kiro/hooks/` (one of them a steering guard with its own test script, checked against the Kiro IDE log), a custom `docs-keeper` agent in `.kiro/agents/`, a per-task log in `docs/kiro-log.md`, the Kiro CLI run headless as an independent reproducibility check, the Chrome DevTools MCP driving a real browser to measure frame rate (`docs/evidence/`), all art generated as seeded code by the agent and checked by the agent reading its own renders (`tools/art/`), and lint rules that enforce the "pure logic" architecture. Details and gaps: [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) |
| Design | Style rules in [style-and-atmosphere.md](.kiro/steering/style-and-atmosphere.md). Built so far: fog, a manor with rooms of different heights and surfaces, details such as faceless portraits and a slipped chandelier. Lighting is built: a phone-light cone with a battery, flickering candles in some rooms and cool moonlight (the only blue). Not built yet: prologue, ghosts, echoing sound, HUD and notes (tasks 10 to 19) |
| Innovation / Idea | Phone HUD versus handwritten notes as the central contrast, and sanity driven by darkness and ghost distance. Planned: folklore rules as mechanics (sweets for the toyol, thorns for the penanggal) and the pontianak's inverted cry (quiet means near) |
| Presentation | Demo video (pending), this page, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |

## What is built and tested today

- Manor graph with locked doors, items and a solvability check.
- Sanity model, ghost AI (wander, stalk, hunt) and win/lose rules, all deterministic from a seed.
- Floor plan and collision as pure logic: the player stays on walkable floor and changes room only
  through an open doorway (checked by a property test over random walks).
- 61 automated tests, including property-based tests (fast-check) for invariants such as
  "sanity stays between 0 and 100" and "a finished run never changes".
- 35 original SVG art files in `public/art/` with a manifest of anchor points (rev6), rebuilt byte for byte by
  `bash tools/art/build.sh`. The pontianak and her layers (eyes, open mouth, jointed arms, hands) are in the game, placed by the manifest's anchors.
- Three.js renderer with exponential fog, pointer-lock mouse look, WASD, and the procedural manor.
  Crossing a doorway updates the game state.

## Numbers we measured

- `npm test`: 110 tests in 12 files, all passing (re-run 2026-11-23, v24).
- Steering-guard hook: 5 of 5 simulated cases pass (`bash tools/hooks/test-protect-steering.sh`, 2026-11-22). **Live test in a new session (v15) failed: a shell command and a file edit naming `.kiro/steering/` were not blocked, and the Kiro IDE log shows no hook running.** The hook is not a working guard at present. v20 rebuilt it (documented matcher tags, a log line per call as proof) and it is not tested live yet.
- Frame rate (2026-11-22, v10): 60 fps, the display's cap, in the foyer, library, ballroom and cellar on a
  MacBook Air M1 in Chrome (1280 × 573 at pixel ratio 2, dev server). 300 frames in 5 s per room,
  p95 frame time at most 17.6 ms, worst frame 17.8 ms. Measured by the Kiro CLI through the Chrome
  DevTools MCP; raw results in [docs/evidence/kiro-cli-mcp-fps.txt](docs/evidence/kiro-cli-mcp-fps.txt).
  Not yet measured: the production build, other machines, and the game once ghosts and sound are in.

## Honest limits

- Walking changes the room in the game state, but time does not run yet: sanity and the ghost are
  not ticked until task 8, and items cannot be picked up until tasks 8 and 9.
- Light levels were set from calculation and one headless screenshot, and the first version was far too
  dark on the owner's screen, so expect further tuning. The look has not been judged on a real display by the
  agent that built it; the owner should look at it (`./run.sh`, then open the address).
- No sound, HUD or notes yet.
- Browser support is tested only in the development browser so far.
- All game content is original. No third-party art or audio is used.
- v26: after the front door you enter the dark hall (phase 2, no ghost yet). `E` or a ray click reads the old notebook. Code: `src/game/hall.ts`, `src/render/hall*.ts`.
