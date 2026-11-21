# Changelog

Rule: versions are whole numbers (v1, v2, v3 ...). Every change, however small, gets the next
number, a matching top entry here, and updated documents (see "Definition of done" in
`.kiro/specs/qubro-ghost-hunter/tasks.md`). `package.json` carries the same number as `N.0.0`.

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
