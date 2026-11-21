# Changelog

Rule: versions are whole numbers (v1, v2, v3 ...). Every change, however small, gets the next
number, a matching top entry here, and updated documents (see "Definition of done" in
`.kiro/specs/qubro-ghost-hunter/tasks.md`). `package.json` carries the same number as `N.0.0`.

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
