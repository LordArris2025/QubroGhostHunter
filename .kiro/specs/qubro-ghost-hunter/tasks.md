# Tasks: Qubro Ghost Hunter

## Definition of done (every task)

1. `npm run typecheck`, `npm run lint`, `npm test` pass.
2. Append an entry to `docs/kiro-log.md` (task, what was asked, files, what was hard, disagreements).
3. Update every affected document, and only claim what is built:
   - `CHANGELOG.md` and the version in `package.json`
   - `docs/ARCHITECTURE.md` (modules, rules, limits) and `docs/USER_GUIDE.md` (controls, goal)
   - `JUDGES.md` (status, numbers) and `README.md` (status)
   - `docs/KIRO_USAGE.md` (what Kiro features were used)
   - `COMPLIANCE.md` (status of any rule the task touches) and `CREDITS.md` for new assets, fonts or libraries
   - `docs/DEVPOST_SUBMISSION.md` if the feature list changed
4. Run `npm run check:submission` and note any new FAIL.
   These steps are backed by the hooks in `.kiro/hooks/` and by the `docs-keeper` agent in
   `.kiro/agents/`. Keep `docs/TRACEABILITY.md` up to date when a requirement is built.
5. Every change gets the next whole version number (v1, v2, v3 ...): bump `package.json`
   (`npm version major --no-git-tag-version`), add a matching top entry `## vN (date, summary)` to
   `CHANGELOG.md`, update the documents, then make the backup zip. Nothing is edited after the zip.
   The zip and GitHub update tooling is owner-only and is not part of the repository.

Rules source: https://kiroween.devpost.com/rules (deadline 4 Dec 2026, 2:00 PM PT).

- [x] 1. Steering docs, spec, project scaffold
  - Steering, spec, package.json, Vite, strict TypeScript, Vitest, fast-check, ESLint, deploy workflow, LICENSE placeholder, README, CREDITS
  - _Requirements: R9.2, R9.3_
- [x] 2. Manor model and inventory (pure)
  - `rng.ts`, `manor.ts`, `inventory.ts` with unit and property tests
  - _Requirements: R1, R2_
- [x] 2b. Sanity and ghost AI (pure)
  - `sanity.ts`, `ghost.ts` with unit and property tests
  - _Requirements: R3, R4_
- [x] 2c. Game state and win/lose rules (pure)
  - `game.ts` combining the modules, with unit and property tests
  - _Requirements: R1, R2, R3, R4, R5_
- [x] 3. Three.js bootstrap
  - Renderer, resize handling, game loop, pointer-lock first-person camera, WASD
  - _Requirements: R6.1_
- [x] 4. Manor geometry
  - Pure floor plan and collision (`src/game/layout.ts`), procedural rooms with their own height and surfaces, faceless portraits, bookshelves, windows, chandeliers, locked doors; crossing a doorway calls `move`
  - _Requirements: R1_
- [x] 5. Fog and lighting
  - Exponential fog, low ambient, flickering candles in four rooms, faint moonlight in four rooms (`src/render/lights.ts`); reduced-motion lowers the flicker
  - _Requirements: R6.1, R6.3_
- [x] 6. Flashlight and lantern
  - Spot light cone toggled with `F`; the lantern adds a warm light around the player. Its sanity effect is already in `sanity.ts` and starts to matter when time runs (task 12)
  - _Requirements: R6.2, R3.3_
- [ ] 7. Web Audio engine
  - Context on first gesture, ambience, footsteps, creaks, master volume and mute
  - Reverb that changes per room (convolver with a synthetic impulse), 3D positioned ghost and house sounds (panner), muffling through walls, fear curve by ghost mode (drone, heartbeat), master limiter
  - _Requirements: R7_
- [ ] 8. Interaction
  - Raycast pick-up of items and notes, door use, locked-door feedback
  - _Requirements: R1.2, R2_
- [ ] 9. Phone HUD
  - Sanity meter, ghost proximity scanner, cold styling
  - _Requirements: R8.1, R8.3_
- [ ] 10. Handwritten notes
  - Note overlay in paper/ink style, note content and placement
  - _Requirements: R8.2, R8.3_
- [ ] 11. Ghost presence
  - Visible apparition in rooms, proximity drone, hunt-mode cues
  - _Requirements: R4, R7.2_
- [ ] 12. Game flow
  - Wire `tick` into the loop, win and lose conditions, restart
  - _Requirements: R3.5, R4.5, R5_
- [ ] 13. Menus and settings
  - Title, pause, win, lose screens; volume, reduced motion, low flash
  - _Requirements: R9.1, R6.3, R7.3_
- [ ] 14. Performance pass
  - Frame budget, pixel ratio cap, low-quality fallback
- [ ] 15. Atmosphere polish
  - Tune fog, light, audio balance, and the phone vs notes contrast
  - _Requirements: R6, R7, R8_
- [ ]* 16. Optional: photo mode or ghost capture mini-game
- [ ] 17. Release
  - Real LICENSE, README screenshots, CREDITS complete, Pages deploy verified
  - Public GitHub repo, `npm run check:submission` has no FAIL, all `ADD_*` placeholders replaced
  - Video recorded (public YouTube, under 3:00), Kiro write-up and description pasted into Devpost
  - Final read of https://kiroween.devpost.com/rules, submit before 4 Dec 2026, 2:00 PM PT
  - _Requirements: R9.2, R9.3, R10_
