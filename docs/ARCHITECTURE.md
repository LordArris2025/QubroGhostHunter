# Architecture

Status: matches the code as of v0.4.0 (2026-11-21). Parts that are not built are marked **Planned**.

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
| `src/render/scene.ts` | Renderer, scene, camera, exponential fog, resize, placeholder world | Yes (placeholder world) |
| `src/render/controls.ts` | Pointer-lock mouse look and WASD | Yes |
| `src/main.ts` | Entry point and frame loop | Yes (not linked to game state) |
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
- Placeholder floor and five pillars. **Planned:** manor geometry (task 4), real lighting
  (tasks 5, 6), collision (task 4).

## 6. Build, test and deploy

| Step | Command | Notes |
|---|---|---|
| Develop | `./run.sh` | Starts Vite in the background on port 5173. `./run.sh stop` stops it |
| Check | `npm run typecheck`, `npm run lint`, `npm test` | CI runs the same |
| Build | `npm run build` | Output in `dist/`, base path `/QubroGhostHunter/` |
| Deploy | Push to `main` | `.github/workflows/deploy.yml` builds and publishes to GitHub Pages |
| Submission check | `npm run check:submission` | Kiroween rule checks, see [COMPLIANCE.md](../COMPLIANCE.md) |
| Git | `./git-update.sh` | Checks, commit `vX.Y.Z`, tag, push to `LordArris2025/QubroGhostHunter` (`--no-push` to skip the push) |
| Release | `./release.sh` | Backup zip in `~/Downloads/QubroGhostHunter_releases/`, one per version |

## 7. Testing strategy

- Unit tests for each pure module, next to the module (`foo.test.ts`).
- Property-based tests (fast-check) for invariants: sanity range, manor solvability, ghost
  moves only to adjacent rooms, same seed gives the same ghost path, inventory has no
  duplicates, finished runs never change, items are conserved under random action sequences.
- Rendering, audio and UI are not covered by automated tests yet. They are checked by eye.

## 8. Known limitations

- The renderer and the game logic are not connected yet.
- No collision, so the player can walk through pillars.
- The bundle is over 500 kB because of Three.js. Code splitting is not done.
- No performance measurement yet (task 14).
