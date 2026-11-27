# Architecture

Status: the system overview and the module table in section 0 match the code as of v56 (2026-11-27); sections 1 to 8 describe the v24 interior game, which is kept in the repository but not loaded (`src/main-interior.ts`). Parts that are not built are marked **Planned**.

**Note (v11):** the spec was rewritten for the approved new design (see
[design.md](../.kiro/specs/qubro-ghost-hunter/design.md)). The sections below describe the code as it is built
today. Since v16 (task 7) the pure model follows the new design (bathroom, six new items, 3 bottles); the ghost is still one generic ghost until tasks 10 to 13. Since v19 (task 8) the game flow exists: battery, phone light, screens, restart and a text status.

## System overview
The current build (v56). The same overview as a picture: [blog/system-diagram.png](blog/system-diagram.png). The diagrams in sections 1 to 8 below are of the v24 interior game, which is not loaded.

```mermaid
flowchart LR
  subgraph Browser["Browser: one static page, no backend"]
    main["src/main.ts<br/>frame loop, input, wiring"]
    subgraph Game["src/game/: pure logic, tested"]
      outside["outside.ts<br/>walk, beats, yard collision"]
      pack["pack.ts<br/>ghosts, levels, life, sanity, score"]
      hallG["hall.ts<br/>floor, furniture, notebook"]
      rng["rng.ts<br/>seeded random"]
    end
    subgraph Render["src/render/: Three.js"]
      world["outside.ts, graves.ts, yard.ts,<br/>old-car.ts, good-ghost.ts"]
      hallR["hall.ts, hall-furniture.ts,<br/>spiders.ts, portraits.ts"]
      ghosts["pontianak.ts, toyol.ts,<br/>orang-minyak.ts, lasso.ts, dust.ts"]
      player["hands.ts, controls.ts,<br/>scene.ts, stats.ts"]
    end
    subgraph Audio["src/audio/: Web Audio"]
      engine["engine.ts<br/>every sound synthesized"]
      captions["captions.ts<br/>a caption per cue"]
    end
    subgraph UI["src/ui/: DOM"]
      hud["status line, life bar, level and<br/>pause menus, notebook, help"]
    end
  end
  gen["tools/art/*.py<br/>seeded generators"] --> art[("public/art/<br/>59 SVG + manifest.json")]
  art -- "loaded at runtime, same site" --> ghosts
  main -- "input, dt" --> outside & pack & hallG
  outside & pack & hallG -- "new state, events" --> main
  pack --> rng
  main -- "draw from state" --> world & hallR & ghosts & player
  main -- "cues" --> engine
  main -- "captions, HUD" --> hud
  captions --> hud
```

**Technical implementation**
- **One frame loop** (`requestAnimationFrame` in `src/main.ts`). Each frame reads the keys and the mouse and steps the pure logic (`stepOutside` outside, `stepPack` in the hall). It then plays the cues that the logic's events ask for, each with its caption, and draws in two passes: first the world, then the hands on their own layer, so they never sink into a wall.
- **Pure, tested rules:** `src/game/` holds every rule and imports no Three.js, DOM, Web Audio or `Math.random`; ESLint enforces this. Randomness comes from the seeded `rng.ts`, so a seed gives the same run. 207 tests, with fast-check properties: no soft lock at any level, never two attackers at once, life in range, no ghost in the first 30 s of the hall.
- **Rendering:** Three.js with exponential fog and very low ambient light. The flashlight is a spot light from the hand, and its cone is the player's light. The world is built at runtime from simple shapes and seeded canvas textures, with instanced meshes for the grass, graves and spiders. The ghosts are SVG layers placed by the anchors in `manifest.json` and turned at their joints.
- **Sound:** Web Audio only, with no audio files: a master gain and a limiter, a reverb send, stereo pan. The pontianak's cry is inverted (faint means near).
- **Build and deploy:** Vite with the base path `/QubroGhostHunter/`, TypeScript strict. GitHub Actions runs typecheck, lint, tests and build, then publishes `dist/` to GitHub Pages. At runtime the page makes no network calls except loading its own art files.

```mermaid
flowchart LR
  spec["Kiro spec<br/>requirements, design, tasks"] --> code["src/ (TypeScript strict)"]
  steer["Kiro steering docs"] --> code
  hooks["Kiro hooks: steering guard, tests on save,<br/>checks and docs after a task"] -.-> code
  code --> checks["typecheck, ESLint,<br/>Vitest + fast-check"]
  checks --> build["vite build: dist/"]
  build --> pages["GitHub Actions: GitHub Pages"]
  mcp["Chrome DevTools MCP: frame rate,<br/>console, asset loads"] -.-> build
```

**Setup:** see [README: Run](../README.md#run) and [USER_GUIDE section 6](USER_GUIDE.md#6-run-it-from-source).

## 0. Phase 1 and Phase 2a–2b (v22–v30)
`index.html` loads `src/main.ts`, which loads phase 1 (outside) and phase 2a–2b (the hall with the pontianak). The interior game (sections 3, 4 and parts of 5 below, v19 to v21) is built and
tested but not loaded; its entry is `src/main-interior.ts`.
| Module | Responsibility |
|---|---|
| `src/game/outside.ts` | Pure: walkable area (lane, gate opening, yard; v43: `YARD_BLOCKS` for the car and its lean-to posts, the fountain and the stable's side walls, which `yard.ts` builds on), sliding collision, the beats (owl, dog, moon, goodGhost, gate, pass, door, end) in story order, opening the door, the tracker's `ghostSignal`; v53: the good ghost's crossing (`goodGhostPath`) and her notebook (`dropBook`, `canPickUpBook`, `pickUpBook`, `LANE_NOTE_TEXT`), optional so it never blocks the walk |
| `src/game/hall.ts` | Pure: walkable floor in the hall, furniture collision, the notebook, low tracker signal (no ghost) |
| `src/game/pontianak.ts` | Pure: the v30 single-pontianak state machine; v32 keeps it for the constants the pack shares (ceiling height, weakening rates, capture range, weak time) and its tests. The game no longer steps it |
| `src/game/pack.ts` | v45: `FIRST_WAKE_MIN` = 30 (no ghost wakes in the first 30 s of the hall, at any level; the first wakes 30 to 32 s in; v44 had 10). v36: `LEVELS` (speed, wake and drain factors) and the `level` column; `afterKind`/`afterCount` (toyol after two pontianak, orang minyak after one toyol); the orang minyak rows (walls and floor, slide and grab); life (`LIFE_MAX`, `HURT_SECONDS`, `LIFE_REGEN`, `LUNGE_DAMAGE`); lose = life or sanity 0. 56 tests. v32, pure: the pontianak at once (v34: two in play, the floor row switched off by `inPlay`). v34: the two toyol in the same table and the same attack slot (`kind`, `after`, `frailty`, `fear`), their tricks (steal, light out, tug, giggle), the battery (recharges, never out for long), the sweets (`placeSweets`, lured, eat), one way to catch every ghost (rope into a bottle, 100; power 3 on a weak one, dust, 50) and the score. 38 tests with properties. v32: One table of roles (`PACK`), one attack slot (never two attackers, 6 s or more apart, none while one is tied), sanity with crowding, scenes (silence, decoy cry, flicker, vanish and appear behind), the electric rope (`throwLasso`, bound, slip), mouth openness, chandelier load, inverted cry captions. 21 tests with properties |
| `src/render/outside.ts`, `outside-textures.ts` | The 3D world: sky, stars, moon, fog, lane, fences, the graves (`graves.ts`), trees, the gate, the front yard (`yard.ts`), the ruined manor, the shut door, red eyes, wind-blown fog wisps, the pale figure that passes the moon over the roof and the pale shape in the tower window (both pale since v43), the floating help button and the ray. Procedural, seeded, no model or texture files |
| `src/render/good-ghost.ts` | v53: the good ghost, the pontianak's daughter (our own invention): `anak-pontianak.svg` placed by its manifest anchors, see-through (a plain copy at 0.45 and an added glow), gliding across the lane in 3 s, holding the notebook and letting it fall; the phone's label "Good ghost (hantu yang baik)" over her head; `takeLanded` tells `main.ts` when the notebook lands |
| `src/render/graves.ts` | v43: 44 Malay graves as instanced meshes: paired batu nisan (the head one taller, worn blank), mossy kerbs, dry leaves and kemboja petals; the "TANAH PERKUBURAN" sign; one empty grave; the bones of a cat and a dog. All outside the lane, so the walk is unchanged |
| `src/render/yard.ts` | v43: the front yard, placed on the `YARD_BLOCKS` of `game/outside.ts`: lalang that sways in a vertex shader, the stone path, leaves and branches, the stable (zinc roof, stalls, a chain, ropes, the taut rope that turns and the fallen stool), the dry fountain. `update` returns the yard cues (chain, rope, critters) that `main.ts` plays with captions |
| `src/render/old-car.ts` | v43: the procedural 1950s saloon (body extruded from a side profile with wheel arches, cabin and glass, seats and steering wheel), canvas textures for the paint, rust, glass and zinc, the corrugated sheet, the critters' eyes |
| `src/render/hall.ts`, `hall-furniture.ts`, `hall-textures.ts` | The dark hall: 3D floor, walls, old furniture under dust-sheets, broken furniture, portraits, chandelier chain, cobwebs, dust in the light, moonlight through boarded windows, floating help button. Procedural, seeded |
| `src/render/spiders.ts` | 44 spiders with red eyes descending on threads and crawling on walls, two instanced meshes and one line set. Procedural |
| `src/render/portraits.ts` | Five unique, frightening portraits procedurally drawn (pontianak, jiangshi, toyol, woman in hair, old master), own art |
| `src/render/lasso.ts` | v32: the electric rope: flies out of the flashlight with a spinning loop, wraps the weak one in tightening coils, sparks when she struggles, snaps when she breaks free, shrinks into a glass bottle on capture. Low-flash and reduced motion: steadier, dimmer |
| `src/render/art-anchors.ts` | v31: finds a sprite's anchors (viewBox, eye centre, feet, world height) in the parsed `public/art/manifest.json` and turns them into a size and offset in metres. v32: also the mouth centre, the shoulders, elbows and wrists, and the layer files; v34: the hips, knees and rag file (the toyol); `anchorOffset` gives a point's place in metres from the eye centre. No Three.js; tested against the real manifest |
| `src/render/orang-minyak.ts` | v36: one view per orang minyak from `public/art/orang-minyak*.svg` (jointed layers, manifest rev8 anchors): flat on a side wall or the floor, spider gait at the shoulders, elbows, wrists, hips and knees; rears in the wind-up; reduced motion: slow sway only |
| `src/ui/life.ts`, `src/ui/levels.ts` | v36: the life bar with its number on the phone HUD and the soft red hurt edge (no flash; fainter with low-flash); the level menu before the hall |
| `src/render/toyol.ts` | v34: one view per toyol from `public/art/toyol*.svg` (14 layers), placed by the manifest anchors: the legs turn at the hips and knees, the arms at the shoulders, elbows and wrists; at rest every joint is 0 and the layers give the approved picture. Run, leap, perch, hide (eyes only), eat, reach, struggle, capture, dust fade. Reduced motion: slow small sway only |
| `src/render/dust.ts`, `sweets.ts` | v34: the dust cloud when a weak ghost is held in power 3 (pale motes drifting into the fog; low-flash dimmer, reduced motion fewer and slower); the handful of sweets on the boards |
| `src/render/pontianak.ts` | v32 (v34: also fades when turned to dust): one view per role (ceiling, chandelier, floor) from the approved art `public/art/pontianak.svg` and its layers: red eyes, the open mouth (fades in within about 3 m, opens and shuts), jointed arms (upper arm, forearm, hand open or claw, turned at the shoulder, elbow and wrist), the front hair and flowers over the arms. Placed by the anchors fetched from `manifest.json` (same values as a fallback until it loads). Poses per role and phase, the floor one's kinked body, the tongue, capture fade into the bottle |
| `src/render/controls.ts`, `scene.ts` | Pointer-lock look and WASD (speed option), renderer; reused from the interior game |
| `src/audio/engine.ts`, `captions.ts` | Web Audio: gesture start, master volume and mute, limiter, wind, tone, insects, the cues (pontianak cry, laugh, tongue sounds, lunge, electric crackle; v32: drop, pounce, chandelier weight, rope, struggle, escape, flashlight dying, a breath behind you, and `silence()` before an attack), reverb; the caption for each cue, inverted cry captions |
| `src/render/hands.ts` | 3D hands in camera space (v23): right hand with the flashlight (spot light from the lens, three power levels v27), left hand with the tracker (live canvas screen); drawn on layer 1 in a second pass |
| `src/ui/phase1.ts`, `help.ts`, `prompt.ts` | Title on the manor backdrop; the pause menu (v37: Resume, Restart, Quit to title); the phase 1 end card; help panel; prompt and caption line |
| `src/main.ts` | Frame loop: controls, `stepOutside`, `stepHall`, `stepPontianak`, beats to sound, captions, effects, the end of the walk and the hall game state |
Limits: only a stereo pan places sounds (no true 3D panner, no muffling, R19.5 and R19.6 are not met); no battery or sanity in phase 1; the gravestone and tree shapes are simple; pontianak sounds and motion checked by the agent through screenshots and logic tests only.
## 1. Overview

A static single-page browser game. No backend, no network calls at runtime.

```mermaid
flowchart LR
  Input["Keyboard and mouse"] --> Main["src/main.ts<br/>loop and wiring"]
  Main --> Render["src/render/<br/>Three.js scene, camera, controls"]
  Main -. Planned .-> Game
  Main -. Planned .-> Audio["src/audio/<br/>Web Audio engine"]
  Main -. Planned .-> UI["src/ui/<br/>phone HUD, notes, menus"]
  Game["src/game/<br/>pure logic"] -. read state .-> Render
  Game -. read state .-> Audio
  Game -. read state .-> UI
```

The rule: **`src/game/` is the source of truth and knows nothing about the screen.** Rendering,
audio and UI read its state and send actions. They never change it directly.
ESLint enforces this: `src/game/**` may not import `three` or use `window`, `document`,
`AudioContext` and similar globals.

## 2. Modules

| Module | Responsibility | Built |
|---|---|---|
| `src/game/rng.ts` | Seeded random numbers (mulberry32). The only randomness allowed in game logic | Yes |
| `src/game/manor.ts` | Rooms, doors, locks, item placement, adjacency, shortest path, solvability check | Yes |
| `src/game/inventory.ts` | Immutable inventory without duplicates | Yes |
| `src/game/sanity.ts` | Sanity drain and restore per second, clamped to 0..100 | Yes |
| `src/game/battery.ts` | Phone battery: drain 0.8/s while the light is on, recharge 0.5/s while off, clamp 0..100, refuse the light after 0 until 15 | Yes |
| `src/game/ghost.ts` | Ghost state machine: wander, stalk, hunt | Yes |
| `src/game/game.ts` | `GameState`, `move`, `pickUp`, `readNote`, `toggleLight`, `tick` with a `TickInput`, `withAllItems`, win and lose rules | Yes |
| `src/game/layout.ts` | Floor plan (room rectangles, doorways), `roomAt`, collision (`isWalkable`, `resolveMovement`), which doorways are open for the items held. Pure, no Three.js | Yes |
| `src/render/scene.ts` | Renderer, scene, camera, exponential fog, dim ambient light, resize | Yes |
| `src/render/lights.ts` | Scarce light: phone light (spot light on the camera, switched by the game state; `F`), `hasCandle(room)` for the game, flickering candles in four rooms, faint cool moonlight in four rooms. `?light=1.5` scales all light for tuning | Yes |
| `src/render/manor.ts` | The manor as procedural meshes: rooms of different heights, textures drawn on a canvas, faceless portraits, bookshelves, windows, chandeliers, beams, locked doors | Yes |
| `src/render/controls.ts` | Pointer-lock mouse look and WASD. Every move is passed through a constrain function (walls, locked doors) | Yes |
| `src/game/notes.ts` | The six handwritten notes (text, room), `notesInRoom` | Yes |
| `src/game/interact.ts` | Where items and notes lie, which targets `E` can use in a room (items, notes, locked doors), choosing the target by reach and view cone, prompt and locked-door texts. Pure | Yes |
| `src/render/items.ts` | Item sprites (gadget icons from `public/art/`, keys drawn in code) and note pages in the rooms | Yes |
| `src/ui/notes.ts`, `src/ui/prompt.ts` | Plain paper overlay for a note; prompt line and message line | Yes |
| `src/ui/screens.ts`, `src/ui/status.ts` | Plain title, pause, lose and win screens; the one-line text status | Yes |
| `src/main.ts` | Entry point and frame loop. Holds the `GameState`; crossing a doorway calls `move`; `E` picks up, reads or tries a door through `interact.ts`; calls `tick` only while a run is going and the mouse is captured; shows the screens; restart builds a new run | Yes |
| `src/audio/` | Synthesized ambience, footsteps, ghost drone | Planned (task 14) |
| `src/ui/` (rest) | Phone HUD, handwritten notes, menus | Planned (tasks 9, 12, 19, 20) |

## 3. The manor

```mermaid
flowchart TD
  foyer --- library
  foyer --- kitchen
  foyer --- ballroom
  library --- bathroom
  kitchen -. "locked: cellarKey" .- cellar
  ballroom -. "locked: atticKey" .- attic
```

| Item | Where | Opens or does |
|---|---|---|
| nail | kitchen (floor, until task 13) | Placeholder win item |
| sweets | kitchen | Planned: toyol lure (task 13) |
| thorn | ballroom | Planned: penanggal snare (task 21) |
| mirror | library | Planned: pushes the pontianak back (task 22) |
| cellarKey | library | Kitchen to cellar door |
| atticKey | bathroom | Ballroom to attic door |

The cellar and the attic hold no item. Bottles are a count in `GameState` (`bottles`, starts at 3), not an item.

`isSolvable()` collects items from reachable rooms until nothing new is found, then checks that
every item and every room is reachable. A test also checks that a broken layout is rejected.

Floor plan (`layout.ts`, metres, x east, z south): the foyer is the 8 m by 8 m hub at the centre.
The library (west) leads north to the bathroom, the kitchen (east) leads north to the cellar, and
the ballroom (south, 12 m by 10 m) leads south to the attic. A doorway is 1.4 m wide.
Locked doors are real door meshes that disappear once the key is held.

## 4. Game state and rules

```mermaid
stateDiagram-v2
  [*] --> playing
  playing --> lost: sanity is 0 (checked first)
  playing --> lost: hunting ghost in the player's room
  playing --> won: in the attic holding the nail (placeholder until task 10)
  won --> won: all actions ignored
  lost --> lost: all actions ignored
```

- `move`, `pickUp` and `tick` return a new state. A refused action returns the **same object**.
- Loss is checked before win on the same step.
- `tick(state, dt, input, rng)` (`input.roomLit`: a candle burns in the room) runs battery, then ghost and sanity. It ignores `dt` that is zero, negative, NaN or infinite.

### Sanity (per second)

| Condition | Change |
|---|---|
| In the dark | -1.5 |
| Ghost in the same room | -3 |
| Ghost one room away | -1.5 |
| In light (phone light on or a candle in the room) and ghost 2 or more rooms away | +1 |

Clamped to 0..100.

### Ghost

| Mode | Sanity | Move every | Movement |
|---|---|---|---|
| wander | 60 or more | 8 s | Random adjacent room |
| stalk | 30 to under 60 | 5 s | One step on the shortest path to the player |
| hunt | under 30 | 2.5 s | Same as stalk |

The ghost ignores locked doors. It makes at most one move per call, so a long frame cannot
cause a burst of moves. All randomness comes from the seeded RNG, so a run is reproducible.

## 5. Rendering (current)

- `WebGLRenderer`, pixel ratio capped at 2.
- `FogExp2` density 0.12, near-black background, very low ambient light.
- Camera uses `YXZ` rotation order. Mouse look changes yaw and pitch (pitch clamped).
- `dt` is clamped to 0.1 s per frame so a background tab cannot teleport the player.
- The manor (`src/render/manor.ts`) is built from `layout.ts`. Each room has its own height
  (cellar 2.3 m, attic 2.4 m, ballroom 6.2 m) and its own surfaces: wallpaper, stone, planks,
  checkerboard, flagstone, all drawn on a canvas and tinted per room. Details: faceless portraits
  hung slightly crooked, bookshelves, windows with faint moonlight (the only cool colour),
  chandeliers (one has slipped), ceiling beams, doors that stay shut until you hold the key.
- Collision is pure logic in `layout.ts`: the player is a circle of radius 0.3 m. A move is made in
  small steps so a long frame cannot pass through a wall, and it slides along walls. A locked door
  is a wall until the key is held. When the player crosses a doorway, `main.ts` calls `move`.
- Decoration uses the seeded RNG, so the manor looks the same every time.
- Light (`lights.ts`): a very dim ambient light so shapes are never pure black; the phone light
  (spot light, about 24 degrees, with a slight shiver; off until `F`);
  candles (warm, flickering) in the foyer, library, kitchen and bathroom; faint blue moonlight in the
  foyer, library, ballroom and attic. The other rooms are lit only by your phone light. Flicker is
  gentle, never goes to black, and drops to a quarter when the browser asks for reduced motion.
  There are about ten lights, which is fine on a desktop GPU but is measured in task 27.

## 5a. Art pipeline (v8)

All art is code. `tools/art/` holds seeded Python generators (standard library only) that write
SVG files to `public/art/`. Nothing is drawn by hand and no stock art is used.

```mermaid
flowchart LR
  Gen["tools/art/*.py<br/>seeded generators"] --> SVG["public/art/*.svg<br/>35 files"]
  Gen --> Man["public/art/manifest.json<br/>anchors, sizes, mounting"]
  SVG --> Prev["tools/art/render.sh<br/>headless Chrome PNG"]
  Prev --> Review["owner review rounds<br/>rev2 to rev5"]
  SVG -. Planned .-> Game["src/render/<br/>sprites and backdrops"]
```

| File | Makes |
|---|---|
| `common.py` | Shared helpers: number formatting, smooth paths, tapered tubes, eye layers, `write()` |
| `common_scene.py` | Scenery helpers for 1920 × 1080 backdrops: sky, stars, moon, fog bands, clouds, trees, Malay gravestones (batu nisan), red eye pairs |
| `pontianak.py`, `toyol.py`, `penanggal.py`, `hantu_air.py`, `jiangshi.py`, `orang_minyak.py` | The six ghosts (1024 × 1536) plus a separate `-eyes.svg` glow layer for five of them |
| `anak_pontianak.py` | v53: the good ghost, the pontianak's daughter (our own invention), one file; it imports `pontianak.py` and re-seeds it, so her hair is her mother's own strands |
| `backdrop_*.py` | Five prologue backdrops: lane, moon, gate, door, manor |
| `props.py` | Corner cobweb, faceless portrait, gothic moon window |
| `icons.py` | Six gadget icons (256 × 256) |
| `build.sh` | Runs every generator. Two runs give byte-identical files |
| `render.sh` | Renders one asset to a PNG in `/tmp` for checking |

- **Deterministic:** each generator seeds its own `random.Random`, so the same code always gives
  the same file. Changing art means changing code, which shows up in a normal diff.
- **Manifest:** `manifest.json` gives the game the points it needs without guessing: a ghost's
  feet or anchor point, eye centre and world height; the moon centre and candle flame of the
  window; where props are mounted. Coordinates are SVG viewBox units, origin top-left.
- **Respect rules** (from the steering docs) are checked at review: no pocong, no religious
  symbols, no gore, no toyol face or baby body. A tower finial that looked like a cross was
  replaced with a plain rod.
- **Not wired in yet.** The game does not load these files yet. That comes in the next versions.

## 6. Build, test and deploy

| Step | Command | Notes |
|---|---|---|
| Develop | `./run.sh` | Starts Vite in the background on port 5173 and opens the game in Chrome, or the default browser if Chrome is missing (`--no-open` skips that). `./run.sh stop` stops it |
| Check | `npm run typecheck`, `npm run lint`, `npm test` | CI runs the same |
| Build | `npm run build` | Output in `dist/`, base path `/QubroGhostHunter/` |
| Deploy | Push to `main` | `.github/workflows/deploy.yml` builds and publishes to GitHub Pages |
| Submission check | `npm run check:submission` | Kiroween rule checks, see [COMPLIANCE.md](../COMPLIANCE.md) |
| Art | `bash tools/art/build.sh` | Rebuilds `public/art/` from the seeded generators, see section 5a |
| Kiro hook guard | `bash tools/hooks/test-protect-steering.sh` | Tests `tools/hooks/protect-steering.sh`, the PreToolUse hook that blocks changes to `.kiro/steering/` until the owner unlocks them |

## 7. Testing strategy

- Unit tests for each pure module, next to the module (`foo.test.ts`).
- Property-based tests (fast-check) for invariants: sanity range, manor solvability, ghost
  moves only to adjacent rooms, same seed gives the same ghost path, inventory has no
  duplicates, finished runs never change, items are conserved under random action sequences.
- Layout and collision (`layout.test.ts`): rooms do not overlap, every doorway lies on the shared
  wall of its two rooms and matches `DOORS`, and a property test walks random paths: the player
  always stays on walkable floor and only changes room through an open doorway.
- Rendering, audio and UI are not covered by automated tests yet. They are checked by eye.

## 8. Known limitations

- Only the walls and doors stop the player. Furniture and portraits are decoration and have no
  collision yet, so they are kept shallow and against the walls.
- Items and notes are used with `E` (v21). The sprites are not lit and are dimmed by hand; positions were chosen by calculation and checked in a few headless screenshots, and props have no collision, so a sprite may overlap a prop. `?skip=1` skips the title and `?items=all` starts with every item, as testing aids. `?room=`, `?yaw=`, `?pitch=` and `?clean=1` start in a
  chosen room and view without text, which is how each room is checked with a headless screenshot.
- Light levels were set from calculation and one headless screenshot, not tuned on a real display.
  If it is too dark or too bright, use `?light=` and tell the maintainer the value that looks right.
- The bathroom still has a candle in `lights.ts`, so it counts as candle-lit, although design section 3 says it has none (task 17).
- The pause is the released mouse: Esc stops game time. Headless browsers cannot capture the mouse, so v19 was checked with a faked pointer-lock state (see kiro-log).
- The bundle is over 500 kB because of Three.js. Code splitting is not done.
- Performance: measured once (v10): 60 fps, the display cap, in four rooms on a MacBook Air M1, dev server.
  Production build, other machines and the full game are not measured yet (task 27).
- v26: after the front door you enter the dark hall (phase 2, no ghost yet). `E` or a ray click reads the old notebook. Code: `src/game/hall.ts`, `src/render/hall*.ts`.

## Hall atmosphere (v29)
- `src/render/spiders.ts`: red-eyed spiders, instanced. Hangers on threads from the ceiling and the chandelier (anchors follow the chandelier's pivot); crawlers on the four walls.
- The chandelier swings from a pivot at the ceiling rose (`hall-furniture.ts`).
- `src/render/portraits.ts`: per-portrait varnish and vignette; full-body crouching toyol.
