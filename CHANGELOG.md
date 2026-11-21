# Changelog

Rule: every change gets an entry here and the version in `package.json` is kept in step.
Docs are updated in the same change (see "Definition of done" in `.kiro/specs/qubro-ghost-hunter/tasks.md`).

## v0.4.3 (2026-11-21, git update script and real repo links)

- `git-update.sh`: checks version against CHANGELOG, runs typecheck, lint and tests, refuses `.kiro` in `.gitignore`, scans staged files for secrets (`key.json`, `.env`, `.pem`, zips, `node_modules`), commits as `vX.Y.Z: <summary>`, tags `vX.Y.Z` and pushes to `LordArris2025/QubroGhostHunter` on `main`. `--no-push` stops before the push. Never changes git config, never force-pushes, refuses an existing tag.
- Replaced the `ADD_GITHUB_USER` placeholder with the real account in `README.md`, `JUDGES.md`, `docs/DEVPOST_SUBMISSION.md`.
- `COMPLIANCE.md`: repository row updated (created, still private).

## v0.4.2 (2026-11-21, zip location)

- `release.sh` now writes zips to `~/Downloads/QubroGhostHunter_releases/` (override with `RELEASE_DIR`). v0.4.1 had put them next to the project folder.
- `tasks.md` and `docs/ARCHITECTURE.md` updated to the new path.

## v0.4.1 (2026-11-21, versioning and backup zips)

- `release.sh`: makes `../QubroGhostHunter_releases/QubroGhostHunter-vX.Y.Z.zip` (no `node_modules`, `dist`, `.git`, logs). Refuses if the version differs from the top CHANGELOG entry, and refuses to overwrite an existing zip, so every zip is a new version.
- Versioning rule: patch for fixes and docs, minor for a task or feature. Every change gets a version, a CHANGELOG entry and a zip. Added to "Definition of done" in `tasks.md`.
- `docs/ARCHITECTURE.md` and `docs/USER_GUIDE.md`: release step added.

## v0.4.0 (2026-11-21, documentation and compliance pass)

- Added `COMPLIANCE.md` (Kiroween 2026 rule to evidence), `JUDGES.md`, `PRIVACY.md`, `CHANGELOG.md`.
- Added `docs/README.md`, `docs/ARCHITECTURE.md`, `docs/USER_GUIDE.md`, `docs/KIRO_USAGE.md`, `docs/DEVPOST_SUBMISSION.md`.
- Added `tools/submission-check.mjs` and `npm run check:submission`.
- Spec: new requirement R10 (Kiroween rules), "Definition of done" and task 17 checklist in `tasks.md`.
- `.gitignore`: removed a comment that mentioned `.kiro`. The rules say not to put `.kiro` in `.gitignore`, and an automatic scan could misread the comment.
- README rewritten with the documentation table and run instructions.
- No game or renderer code changed.

## v0.3.1 (2026-11-21, dev tooling)

- `run.sh`: one script. `./run.sh` stops any server of this project and starts Vite in the background; `./run.sh stop` only stops. Uses `.dev-server.pid` and `.dev-server.log`. Only kills processes that belong to this folder.
- `.gitignore`: `.dev-server.pid`.

## v0.3.0 (2026-11-21, task 3)

- Three.js bootstrap: `src/render/scene.ts` (renderer, scene, camera, fog, resize, placeholder floor and pillars), `src/render/controls.ts` (pointer lock, mouse look, WASD), `src/main.ts` (loop, temporary start prompt).
- No collision and no link to `GameState` yet.

## v0.2.0 (2026-11-21, tasks 2, 2b, 2c)

- Pure game logic in `src/game/`: `rng`, `manor`, `inventory`, `sanity`, `ghost`, `game`.
- 44 tests (unit and fast-check property tests).
- ESLint rule bans `three` imports and DOM globals inside `src/game/`.

## v0.1.0 (2026-11-21, task 1)

- Steering docs, spec (requirements, design, tasks).
- Scaffold: Vite, strict TypeScript, Vitest, fast-check, ESLint, GitHub Pages deploy workflow, LICENSE placeholder, README, CREDITS.
