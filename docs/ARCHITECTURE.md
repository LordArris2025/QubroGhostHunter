# Architecture

Status: matches the code as of v4 (2026-11-21). Parts that are not built are marked **Planned**.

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
| `src/game/ghost.ts` | Ghost state machine: wander, stalk, hunt | Yes |
| `src/game/game.ts` | `GameState`, `move`, `pickUp`, `tick`, win and lose rules | Yes |
| `src/game/layout.ts` | Floor plan (room rectangles, doorways), `roomAt`, collision (`isWalkable`, `resolveMovement`), which doorways are open for the items held. Pure, no Three.js | Yes |
| `src/render/scene.ts` | Renderer, scene, camera, exponential fog, dim ambient light, resize | Yes |
| `src/render/lights.ts` | Scarce light: flashlight (spot light on the camera, `F`), lantern light, flickering candles in four rooms, faint cool moonlight in four rooms. `?light=1.5` scales all light for tuning | Yes |
| `src/render/manor.ts` | The manor as procedural meshes: rooms of different heights, textures drawn on a canvas, faceless portraits, bookshelves, windows, chandeliers, beams, locked doors | Yes |
| `src/render/controls.ts` | Pointer-lock mouse look and WASD. Every move is passed through a constrain function (walls, locked doors) | Yes |
| `src/main.ts` | Entry point and frame loop. Holds the `GameState`; crossing a doorway calls `move` | Yes |
| `src/audio/` | Synthesized ambience, footsteps, ghost drone | Planned (task 7) |
| `src/ui/` | Phone HUD, handwritten notes, menus | Planned (tasks 9, 10, 13) |

## 3. The manor

```mermaid
flowchart TD
  foyer --- library
  foyer --- kitchen
  foyer --- ballroom
  library --- study
  kitchen -. "locked: cellarKey" .- cellar
  ballroom -. "locked: atticKey" .- attic
```

| Item | Where | Opens or does |
|---|---|---|
| lantern | kitchen | Counts as light for sanity |
| cellarKey | study | Kitchen to cellar door |
| atticKey | cellar | Ballroom to attic door |
| talisman | attic | Win item |

`isSolvable()` collects items from reachable rooms until nothing new is found, then checks that
every item and every room is reachable. A test also checks that a broken layout is rejected.

Floor plan (`layout.ts`, metres, x east, z south): the foyer is the 8 m by 8 m hub at the centre.
The library (west) leads north to the study, the kitchen (east) leads north to the cellar, and
the ballroom (south, 12 m by 10 m) leads south to the attic. A doorway is 1.4 m wide.
Locked doors are real door meshes that disappear once the key is held.

## 4. Game state and rules

```mermaid
stateDiagram-v2
  [*] --> playing
  playing --> lost: sanity is 0 (checked first)
  playing --> lost: hunting ghost in the player's room
  playing --> won: in the foyer holding the talisman
  won --> won: all actions ignored
  lost --> lost: all actions ignored
```

- `move`, `pickUp` and `tick` return a new state. A refused action returns the **same object**.
- Loss is checked before win on the same step.
- `tick(state, dt, lit, rng)` ignores `dt` that is zero, negative, NaN or infinite.

### Sanity (per second)

| Condition | Change |
|---|---|
| In the dark and no lantern | -1.5 |
| Ghost in the same room | -3 |
| Ghost one room away | -1.5 |
| In light (flashlight, lit room or lantern) and ghost 2 or more rooms away | +1 |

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
- Light (`lights.ts`): a very dim ambient light so shapes are never pure black; a flashlight
  (spot light, about 24 degrees, with a slight shiver); a lantern light when the lantern is held;
  candles (warm, flickering) in the foyer, library, kitchen and study; faint blue moonlight in the
  foyer, library, ballroom and attic. The other rooms are lit only by your flashlight. Flicker is
  gentle, never goes to black, and drops to a quarter when the browser asks for reduced motion.
  There are about ten lights, which is fine on a desktop GPU but is measured in task 14.

## 6. Build, test and deploy

| Step | Command | Notes |
|---|---|---|
| Develop | `./run.sh` | Starts Vite in the background on port 5173 and opens the game in Chrome, or the default browser if Chrome is missing (`--no-open` skips that). `./run.sh stop` stops it |
| Check | `npm run typecheck`, `npm run lint`, `npm test` | CI runs the same |
| Build | `npm run build` | Output in `dist/`, base path `/QubroGhostHunter/` |
| Deploy | Push to `main` | `.github/workflows/deploy.yml` builds and publishes to GitHub Pages |
| Submission check | `npm run check:submission` | Kiroween rule checks, see [COMPLIANCE.md](../COMPLIANCE.md) |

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
- Items cannot be picked up yet (task 8), so locked doors cannot be opened in normal play.
  `?items=all` in the address starts with every item, as a testing aid.
- Light levels were set from calculation and one headless screenshot, not tuned on a real display.
  If it is too dark or too bright, use `?light=` and tell the maintainer the value that looks right.
- The flashlight does not yet affect the game state (the `lit` input of `tick`); that comes with task 12.
- The bundle is over 500 kB because of Three.js. Code splitting is not done.
- No performance measurement yet (task 14).
