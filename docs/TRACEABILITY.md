# Traceability: requirement to code and tests

Each requirement in `.kiro/specs/qubro-ghost-hunter/requirements.md` is mapped to the module that
implements it and to how it is checked. Status as of v9 (2026-11-22). Update it with every task.

How it is checked: **Test** = automated test (Vitest, property-based tests use fast-check),
**Script** = `npm run check:submission`, **Eye** = looked at on screen, no automated test,
**Planned** = not built yet.

| Requirement | Implemented in | Checked by | Status |
|---|---|---|---|
| R1.1 Move through a door to the next room | `game.ts` `move`; `layout.ts` `roomAt`; `main.ts` calls `move` when a doorway is crossed | Test: `game.test.ts`, `layout.test.ts` (random walks change room only through an open doorway) | Done |
| R1.2 Locked door refuses the move | `manor.ts` `canPass`; `layout.ts` `openDoorways`, `resolveMovement` (a locked door is a wall) | Test: `game.test.ts`, `manor.test.ts`, `layout.test.ts` | Done |
| R1.3 Every room is reachable by collecting items | `manor.ts` `isSolvable` | Test: `manor.test.ts` (also rejects a broken layout) | Done |
| R2.1 Pick up adds to inventory, removes from room | `game.ts` `pickUp` | Test: `game.test.ts`; property: items are conserved | Done in logic. No way to pick up in the 3D view yet (task 8) |
| R2.2 No duplicate items | `inventory.ts` `addItem` | Test: `inventory.test.ts` (property) | Done |
| R2.3 A key allows passage | `manor.ts` `canPass`; `manor.ts` (render) hides the door | Test: `manor.test.ts`, `layout.test.ts`; door mesh: Eye | Done |
| R3.1 Dark without lantern drains sanity | `sanity.ts` | Test: `sanity.test.ts` | Done in logic. Time does not run yet (task 12) |
| R3.2 Ghost nearby drains faster | `sanity.ts` | Test: `sanity.test.ts` | Done in logic |
| R3.3 Light or lantern restores slowly | `sanity.ts` | Test: `sanity.test.ts` | Done in logic |
| R3.4 Sanity stays within 0 and 100 | `sanity.ts` `clampSanity` | Test: `sanity.test.ts` (property), `game.test.ts` (property) | Done |
| R3.5 Sanity 0 loses the run | `game.ts` `evaluate` | Test: `game.test.ts` | Done in logic |
| R4.1 Ghost uses any door | `ghost.ts` (uses adjacency, ignores locks) | Test: `ghost.test.ts` | Done |
| R4.2 Wander: random adjacent room at intervals | `ghost.ts` | Test: `ghost.test.ts` (property) | Done |
| R4.3 Stalk: shortest path to the player | `ghost.ts`, `manor.ts` `shortestPath` | Test: `ghost.test.ts` (property), `manor.test.ts` | Done |
| R4.4 Hunt: faster | `ghost.ts` `MOVE_INTERVAL` | Test: `ghost.test.ts` | Done |
| R4.5 Hunting ghost in your room loses | `game.ts` `evaluate` | Test: `game.test.ts` | Done in logic |
| R4.6 Same seed, same behaviour | `rng.ts`, `ghost.ts` | Test: `rng.test.ts`, `ghost.test.ts` (property) | Done |
| R5.1 Talisman in the foyer wins | `game.ts` `evaluate` | Test: `game.test.ts` (scripted full solution) | Done in logic |
| R5.2 Finished runs ignore actions | `game.ts` | Test: `game.test.ts` (property) | Done |
| R6.1 First person view, exponential fog, low ambient light | `render/scene.ts`, `render/manor.ts` | Eye (headless screenshot, 2026-11-21) | Done |
| R6.2 Flashlight cone | `render/lights.ts` | Eye | Done |
| R6.3 Reduced motion and low flash | `render/lights.ts` (flicker reduced). Camera shake is not used. Low-flash switch is planned | Eye | Partly (task 13) |
| R7.1 to R7.7 Audio, echo, 3D sound | `src/audio/` | | Planned (task 7) |
| R8.1 to R8.3 Phone HUD and handwritten notes | `src/ui/` | | Planned (tasks 9, 10) |
| R9.1 Title, pause, win, lose screens | `src/ui/` | | Planned (task 13) |
| R9.2 Static build under `/QubroGhostHunter/` | `vite.config.ts`, `.github/workflows/deploy.yml` | Build in CI | Done. Live site waits for the repo to be public and Pages enabled |
| R9.3 README, CREDITS, LICENSE | Root files | Script: `check:submission` | Done |
| R10.1 to R10.8 Kiroween rules | `COMPLIANCE.md`, `tools/submission-check.mjs`, hooks in `.kiro/hooks/` | Script, and the hand checklist in `COMPLIANCE.md` | In progress |
| (not yet a requirement) Original art: ghosts, backdrops, props, gadget icons | `tools/art/*.py` writes `public/art/*.svg` and `manifest.json` | Eye: rendered and reviewed by the owner (rev2 to rev5); reproducible with `bash tools/art/build.sh` | Art done and approved. Not used by the game yet. Requirements for the new design (ghost roster, capture with light, gadgets) will be added when the spec is rewritten |
