# Qubro Ghost Hunter: one page for judges

| | |
|---|---|
| Live game (no login) | https://lordarris2025.github.io/QubroGhostHunter/ |
| Demo video (YouTube, under 3 minutes) | ADD_YOUTUBE_URL_HERE |
| Source (public GitHub) | https://github.com/LordArris2025/QubroGhostHunter |
| Hackathon | Kiroween 2026, category **Costume Contest** |
| Rule-by-rule evidence | [COMPLIANCE.md](COMPLIANCE.md) |
| How Kiro was used | [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) and [docs/kiro-log.md](docs/kiro-log.md) |

**Honest status (updated 2026-11-21):** the project is early. The pure game logic is built and
tested. The manor is built in 3D (seven rooms, collision, locked doors, faceless portraits, bookshelves,
moonlit windows) in fog, lit by a flashlight, a few flickering candles and faint moonlight. Echoing 3D
sound, the phone HUD and the handwritten notes are planned
in [tasks.md](.kiro/specs/qubro-ghost-hunter/tasks.md). This page lists only what exists and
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
| Potential Impact | A short, replayable horror game with a clear goal (find the talisman and return to the foyer). See [docs/USER_GUIDE.md](docs/USER_GUIDE.md) |
| Technological Implementation (use of Kiro) | Steering docs in `.kiro/steering/`, an EARS spec in `.kiro/specs/qubro-ghost-hunter/`, property-based tests with fast-check, a per-task log in `docs/kiro-log.md`, and lint rules that enforce the "pure logic" architecture. Details and gaps: [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) |
| Design | Style rules in [style-and-atmosphere.md](.kiro/steering/style-and-atmosphere.md). Built so far: fog, a manor with rooms of different heights and surfaces, details such as faceless portraits and a slipped chandelier. Lighting is built: a flashlight cone, flickering candles in some rooms and cool moonlight (the only blue). Not built yet: echoing sound, HUD and notes (tasks 7 to 10) |
| Innovation / Idea | Phone HUD versus handwritten notes as the central contrast, and sanity driven by darkness and ghost distance |
| Presentation | Demo video (pending), this page, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |

## What is built and tested today

- Manor graph with locked doors, items and a solvability check.
- Sanity model, ghost AI (wander, stalk, hunt) and win/lose rules, all deterministic from a seed.
- Floor plan and collision as pure logic: the player stays on walkable floor and changes room only
  through an open doorway (checked by a property test over random walks).
- 56 automated tests, including property-based tests (fast-check) for invariants such as
  "sanity stays between 0 and 100" and "a finished run never changes".
- Three.js renderer with exponential fog, pointer-lock mouse look, WASD, and the procedural manor.
  Crossing a doorway updates the game state.

## Numbers we measured

- `npm test`: 56 tests in 7 files, all passing (2026-11-21).
- No frame-rate measurement yet. It will be recorded in task 14.

## Honest limits

- Walking changes the room in the game state, but time does not run yet: sanity and the ghost are
  not ticked until task 12, and items cannot be picked up until task 8.
- Light levels were set from calculation and one headless screenshot, and the first version was far too
  dark on the owner's screen, so expect further tuning. The look has not been judged on a real display by the
  agent that built it; the owner should look at it (`./run.sh`, then open the address).
- No sound, HUD or notes yet.
- Browser support is tested only in the development browser so far.
- All game content is original. No third-party art or audio is used.
