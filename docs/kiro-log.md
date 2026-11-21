# Kiro log

One entry per task: what was asked, files changed, what was hard, and any disagreement.

## Task 1: Steering, spec, scaffold
- **Asked:** Create steering docs (product, tech, structure, style-and-atmosphere) and the spec (EARS requirements, design, tasks 1, 2, 2b, 2c, 3..15, optional 16, 17). Scaffold Vite + TypeScript strict + Three.js + Vitest + fast-check + ESLint, a Pages deploy workflow with base `/QubroGhostHunter/`, LICENSE placeholder, README, CREDITS, and keep `.kiro` out of `.gitignore`.
- **Files:** `.kiro/steering/*.md` (4), `.kiro/specs/qubro-ghost-hunter/{requirements,design,tasks}.md`, `package.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.gitignore`, `index.html`, `src/main.ts`, `.github/workflows/deploy.yml`, `LICENSE`, `README.md`, `CREDITS.md`.
- **Hard:** The task numbers 2b, 2c and 3..15 had no content, so I invented the breakdown (see `tasks.md`). Please check it matches what you had in mind.
- **Disagreed / notes:**
  - Added `@types/three` and `@eslint/js` alongside the dependencies you named. Both are companions of Three.js and ESLint, not separate libraries, but tell me if you want them removed.
  - Added ESLint rules that ban `three` imports and DOM globals inside `src/game/`, so the "pure logic" rule is enforced instead of remembered.
  - Ran `git init` so I could confirm `.kiro` is not ignored. No commits made.
  - The default Vitest/Vite/ESLint/TypeScript versions installed are the latest majors (Vite 8, Vitest 5, ESLint 10, TypeScript 6). If the Pages workflow on Node 22 complains, that is the first place to look.

## Task 2: Manor model and inventory (pure)
- **Asked:** Pure game logic in `src/game/` with unit and fast-check tests.
- **Files:** `src/game/rng.ts`, `manor.ts`, `inventory.ts` and their `.test.ts` files.
- **Hard:** Defining "solvable" as a testable property. `isSolvable` repeatedly collects items from reachable rooms until nothing changes, then checks all items were found and all rooms are reachable. The test includes an intentionally broken layout so the check cannot pass vacuously.
- **Disagreed:** Nothing.

## Task 2b: Sanity and ghost AI (pure)
- **Asked:** Same constraints as task 2.
- **Files:** `src/game/sanity.ts`, `ghost.ts` and their tests.
- **Hard:** Large `dt` values. The ghost makes at most one move per `stepGhost` call and its timer is clamped to the current mode's interval, so a mode switch to hunt takes effect at once and a long frame cannot cause a burst of moves.
- **Disagreed:** The design doc first said sanity restores whenever the ghost is not in the same room, but the code (and R3.2) drains when adjacent. I changed the design doc to match the code: restore only when the ghost is 2+ rooms away.

## Task 2c: Game state and win/lose rules (pure)
- **Asked:** Same constraints as task 2.
- **Files:** `src/game/game.ts`, `game.test.ts`, `.kiro/specs/qubro-ghost-hunter/design.md` (solution path text corrected).
- **Hard:** My first scripted-solution test ended in the ballroom instead of the foyer, so it failed. The bug was in the test, not the rules. A property test also checks that sanity stays in range, items are conserved (4 total), inventory has no duplicates, and a finished run never changes.
- **Disagreed:** A hunting ghost entering the foyer on the same tick the player arrives with the talisman counts as a loss (loss is checked first). That is a design choice from the design doc. It may feel harsh in play, so revisit it in task 15.

## Verification (end of pass)
`npm run typecheck`, `npm run lint`, `npm test` (44 tests, 6 files) and `npm run build` all pass. Confirmed `.kiro` is not ignored by git, and that the lint rule rejects `three` and `document` inside `src/game/`.

## Task 3: Three.js bootstrap
- **Asked:** "teruskan, lanjut" (continue) after the first pass. Next task in `tasks.md`: renderer, resize, game loop, pointer-lock first-person camera, WASD.
- **Files:** `src/render/scene.ts` (renderer, scene, camera, fog, resize, placeholder floor and pillars), `src/render/controls.ts` (pointer lock, mouse look, WASD), `src/main.ts` (loop and temporary "click to start" text), `.kiro/specs/qubro-ghost-hunter/tasks.md` (task 3 ticked).
- **Hard:** I cannot see the browser from here, so only typecheck, lint, tests and build were verified. Look and movement feel are untested until you run `npm run dev`. Movement is yaw-relative and normalised on diagonals. dt is clamped to 0.1 s so a background tab does not teleport the player.
- **Disagreed / notes:** There is no collision, so you can walk through the placeholder pillars. The camera is not yet linked to `GameState`. Both belong to task 4 and task 12. The build warns that the bundle is over 500 kB because of Three.js. That is expected and I did not add code splitting.

## Dev tooling: run.sh (not a numbered task, logged late)
- **Asked:** Shell script to stop old servers and start the dev server; then merge the stop and start scripts into one (`./run.sh`, `./run.sh stop`).
- **Files:** `run.sh`, `.gitignore` (`.dev-server.pid`). A separate `stop.sh` was written and then removed; it no longer exists.
- **Hard:** Not killing someone else's server. The script only stops the saved pid and listeners on ports 5173 and 4173 whose working directory is this folder. Tested: start, restart, stop, port freed.
- **Disagreed / notes:** I did not log this when it was done. It should have been logged then.

## Docs pass: documentation system and Kiroween compliance (not a numbered task)
- **Asked:** AI judges read the documentation before human judges. Create architecture, judges and compliance documents like the other project, update all affected docs after every task, and check the Kiroween 2026 rules.
- **Files:** `COMPLIANCE.md`, `JUDGES.md`, `PRIVACY.md`, `CHANGELOG.md`, `docs/{README,ARCHITECTURE,USER_GUIDE,KIRO_USAGE,DEVPOST_SUBMISSION}.md`, `tools/submission-check.mjs`, `package.json` (script `check:submission`, version 0.4.0), `README.md` (rewritten), `.gitignore`, spec (`requirements.md` R10, `tasks.md` Definition of done and task 17, `design.md` rendering note).
- **Rules read (2026-11-21):** https://kiroween.devpost.com/ and /rules. Points that matter here: new project built 30 Oct to 4 Dec 2026, deadline 4 Dec 2026 2:00 PM PT; public GitHub repo with a detectable open source license; `/.kiro` at the root and never in `.gitignore`; public YouTube video under 3 minutes with no third-party trademarks or copyrighted music; a write-up of how Kiro was used; a free working app link.
- **Hard:** Keeping the docs honest. The game is early, so every document separates "built" from "planned". The `.gitignore` comment I wrote earlier ("`.kiro` must stay tracked") contained the word `.kiro`. The rules warn against `.kiro` in `.gitignore`, and an automatic scan could misread a comment, so I removed it. The check script now fails if `.gitignore` contains `.kiro` anywhere.
- **Disagreed / notes:**
  - I did not edit the steering docs. The "update docs after every task" rule is in the spec (`tasks.md`, Definition of done) instead. If you want it in steering as well, tell me and I will add it.
  - The other project's `THIRD_PARTY.md` is covered here by `CREDITS.md`. I did not make a second file for the same content.
  - `docs/KIRO_USAGE.md` states that hooks, MCP, powers and custom agents are not used. The judging criteria reward variety of Kiro features, but describing unused features would be false.
  - `LICENSE` is still a placeholder and is a FAIL in `check:submission`. It blocks submission until you pick a license.
  - No API.md: there is no backend.

## v0.4.1: versioning and backup zips (not a numbered task)
- **Asked:** Every change gets a version. Make a zip of each version, saved in the Downloads folder, as a backup.
- **Files:** `release.sh`, `CHANGELOG.md`, `package.json` (0.4.1), `tasks.md` (Definition of done step 5), `docs/ARCHITECTURE.md`, `docs/USER_GUIDE.md`.
- **Hard:** Making versions mean something. `release.sh` stops if `package.json` and the top CHANGELOG entry differ, and refuses to overwrite an existing zip, so a new zip always needs a new version.
- **Disagreed / notes:** I said zips are a backup only. Git commits and tags are the real history, and the Kiroween rules want a project built during 30 Oct to 4 Dec 2026, so the repo needs commits. There are none yet. Two earlier commands were cancelled because the IDE is in Supervised mode and waits for approval; they were run after approval.
- **Checks (2026-11-21):** typecheck, lint, 44 tests and build pass. `check:submission`: 22 pass, 3 warn (placeholders for GitHub user and video link), 1 fail (LICENSE placeholder).
- **Model note:** this session used Claude Sonnet 5.5.

## v0.4.2: zip location (not a numbered task)
- **Asked:** Put the zip in the Downloads folder.
- **Files:** `release.sh`, `CHANGELOG.md`, `package.json` (0.4.2), `tasks.md`, `docs/ARCHITECTURE.md`.
- **Hard:** My first edit for this (in an earlier turn that was cancelled) was never saved, so v0.4.1 wrote its zip next to the project folder. I checked the file instead of trusting my earlier message, found it, and redid the change as a new version.
- **Disagreed / notes:** None. The stray v0.4.1 zip folder next to the project was removed.

## v0.4.3: git update script (not a numbered task)
- **Asked:** A `.sh` to update git for this competition project, with a screenshot of the new private GitHub repo `LordArris2025/QubroGhostHunter`. The user also pasted a sample script from an older project, only as an example.
- **Files:** `git-update.sh`, `CHANGELOG.md`, `package.json` (0.4.3), `tasks.md`, `docs/ARCHITECTURE.md`, `docs/USER_GUIDE.md`, `COMPLIANCE.md`, `README.md`, `JUDGES.md`, `docs/DEVPOST_SUBMISSION.md` (real repo links).
- **Hard:** The sample unzips another project over the folder with `rsync`. That does not fit this project and I did not use it. The new script commits only this folder, and stops on a version mismatch, an existing tag, failed checks, `.kiro` in `.gitignore`, or secret-looking staged files.
- **Disagreed / notes:**
  - The commit identity (`LordArris2025` and the GitHub noreply email) comes from the sample the user pasted. The script uses it only when git has no identity, and passes it per command, so git config is not changed.
  - The first push needs a GitHub login that this agent cannot supply. If the push fails, the commit and tag stay local and the script prints the command to run in the user's terminal.
  - The repo is private. The Kiroween rules need it public. GitHub Pages on a private repo may need a paid plan (not verified).

## v0.4.4: zip as the source for GitHub, remote check (not a numbered task)
- **Asked:** A `.sh` to check that GitHub is updated. Then: every update must come from the latest zip version, so committing and pushing always read from it. Every change by the agent must be a new version in both the zip and the local folder; the owner syncs GitHub.
- **Files:** `git-update.sh` (new `check` mode, zip match check), `CHANGELOG.md`, `package.json` (0.4.4), `tasks.md` (working rule), `docs/ARCHITECTURE.md`, `docs/USER_GUIDE.md`.
- **Hard:** The folder is the thing that gets committed, so "read from the zip" is done as a guarantee: `git-update.sh` unpacks the zip of the current version to a temporary folder and compares it to the project folder. If they differ, it stops. I did not unpack the zip over the repo (the sample script the user pasted earlier did that for another project).
- **Disagreed / notes:**
  - The zip must be the last step. Editing a file after `./release.sh` makes the check fail, which is the point: bump the version and make a new zip.
  - The previous attempt to add the `check` mode was cancelled before approval, so its syntax was not tested then. It was tested in this version.
  - `check` also tests whether the repo is public and whether the live game answers, using plain unauthenticated web requests.

## v1: whole-number versions, MIT license, owner tools out of the repo (not a numbered task)
- **Asked:** (1) Versions start at v1 and go v2, v3 ...; every change updates the changelog and all affected documents. (2) A standard license that complies with Kiroween. (3) Whether Kiroween wants full source or a compiled build (full source). (4) Two guides: one only for the owner (Malay, in the zip, not on GitHub), one for judges (USER_GUIDE). Tools such as the GitHub update script and status checks stay in the zip, not in git. Everything else is English.
- **Files:** `LICENSE` (MIT), `package.json` (license, 1.0.0), `CHANGELOG.md` (rewritten: whole numbers, 0.x summarised), `.gitignore` (`owner/`), new `owner/release.sh`, `owner/git-update.sh`, `owner/PANDUAN.txt` (old root `release.sh`, `git-update.sh` and `GUIDELINE.txt` removed), `docs/USER_GUIDE.md` (rewritten for judges), `COMPLIANCE.md`, `CREDITS.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/DEVPOST_SUBMISSION.md`, `tasks.md`, `tools/submission-check.mjs`.
- **Hard:** Several edits in interrupted turns were not saved (scripts, license text, owner folder). I re-listed the folder and searched the files before trusting any earlier message, then redid the work. I also fixed a bug in the GitHub script: on macOS bash 3.2, an empty array under `set -u` fails when git has no identity configured.
- **Disagreed / notes:**
  - MIT was chosen over GPL-3.0: it is the common, simple choice, GitHub detects it, and the libraries are all MIT or Apache-2.0. GPL-3.0 is the alternative if the owner wants reuse to stay open.
  - The earlier pushed commit (v0.4.3) still contains the old root scripts in git history. They hold no secrets. The next push removes them from the current tree. Entries above this one mention those old script names as history.
  - Owner tooling is not in the repository, so public documents no longer reference it.
