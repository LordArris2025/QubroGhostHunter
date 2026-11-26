# Traceability: requirement to code and tests

Each requirement in `.kiro/specs/qubro-ghost-hunter/requirements.md` is mapped to the module that
implements it and to how it is checked. Status as of v40 (2026-11-26; v40 corrected R20 (partly built, not planned); v36 moved R14 forward: the orang minyak in the hall, plus levels and life; v34 moved R7, R10 and R16 forward in the hall: the toyol, bottle or dust, the score. v32 moved R9 forward: several pontianak, the rope. Earlier: v24, 2026-11-22; requirements not changed in v17 to v22, a phase note was added in v22). v21 (task 9) moved R3.3, R4.2, R4.6, R17.3, R17.6 and R21.5 forward. v19 (task 8) moved R1.1, R1.4 to R1.7, R5 and R6.1 forward. v16 (task 7) moved R3.1, R3.5, R4.1 and R6.1 to R6.4 forward. Update it with every task.

v11 rewrote the requirements for the approved new design (R1 to R23; the old R1 to R10 are
replaced). Code built before the redesign is mapped to the new numbers where it still applies.
"Old design" means the code works but still uses the old names or rules (one generic ghost,
instant catch) until the task named.

How it is checked: **Test** = automated test (Vitest, property-based tests use fast-check),
**Script** = `npm run check:submission`, **Eye** = looked at on screen, no automated test,
**Planned** = not built yet.

| Requirement | Implemented in | Checked by | Status |
|---|---|---|---|
| R1.1 to R1.6 Title, prologue start, score and lose screens, restart, pause | `src/ui/screens.ts`, `src/main.ts` | Checked by eye and with a scripted headless run (faked pointer lock); no unit test | Partly (v19): plain title, lose screen with cause, restart without reload, pause (game time stops when the mouse is released). Planned: prologue (task 12), score screen (10b), pause menu (20) |
| R1.7 Finished runs ignore actions and ticks | `game.ts` | Test: `game.test.ts` (property) | Done in logic |
| R2 Prologue (four shots, advance, skip, cues, door shut, reduced motion) | `src/game/outside.ts`, `src/render/outside.ts`, `src/audio/` | Tests: `outside.test.ts` (properties); sound and look by eye | Partly (v22): met as a 3D walk, not four still shots (owner's order). Lane, moon, gate and door beats with their cues, door shut. No prologue skip key (the walk is short). Not heard by the agent |
| R3.1 Seven rooms including the bathroom | `manor.ts`, `layout.ts`, `render/manor.ts` | Test: `manor.test.ts`, `layout.test.ts` | Done (v16: the study is now the bathroom) |
| R3.2 Move through a doorway changes the room | `game.ts` `move`; `layout.ts` `roomAt`; `main.ts` | Test: `game.test.ts`, `layout.test.ts` (random walks) | Done |
| R3.3 Locked door refuses the move, with a message | `manor.ts` `canPass`; `layout.ts` `resolveMovement` | Test: `game.test.ts`, `manor.test.ts`, `layout.test.ts` | Done (v21): `E` on a locked door shows "Locked. It needs the ..."; walking into it is still refused silently. Test: `interact.test.ts` |
| R3.4 Walkable floor, room change only through an open doorway | `layout.ts` | Test: `layout.test.ts` (property) | Done |
| R3.5 Manor is solvable | `manor.ts` `isSolvable` | Test: `manor.test.ts` (also rejects a broken layout) | Done for the new items (v16: placement, and a property over rooms without a lock); ghosts to follow (task 10a) |
| R4.1 Start bag: phone, 3 bottles; the toyol holds the nail | `manor.ts`, `game.ts` | Test: `game.test.ts` (3 bottles, empty bag) | Partly: 3 bottles done (v16); the nail lies in the kitchen until the toyol exists (task 13) |
| R4.2 Pick up adds to the bag, removes from the room | `game.ts` `pickUp` | Test: `game.test.ts` (items conserved) | Done (v21): `E` by reach and view cone (`interact.ts`, `interact.test.ts` with a property); sprites in the 3D view |
| R4.3 No duplicate items | `inventory.ts` `addItem` | Test: `inventory.test.ts` (property) | Done |
| R4.4 A key allows passage | `manor.ts` `canPass`; `render/manor.ts` hides the door | Test: `manor.test.ts`, `layout.test.ts`; door mesh: Eye | Done |
| R4.5 Gadgets never used up; bottles only by capture | `game.ts`, `encounter.ts` | | Partly: nothing uses up an item or a bottle yet; capture planned (task 10a) |
| R4.6 Notes recorded as read | `game.ts` `readNote` | Test: `game.test.ts` (once, own room, random actions) | Done (v21) |
| R5 Phone light and battery | `battery.ts`, `game.ts` `toggleLight`, `render/lights.ts` | Test: `battery.test.ts` (bounds are a property), `game.test.ts` | Done (v19). The cone starts at the phone position; the banish cost exists as a constant, used in task 10 |
| R6.1 to R6.4 Sanity drain, faster near ghosts, restore when lit, clamp | `sanity.ts` | Test: `sanity.test.ts` (clamp is a property) | Done in logic (v16: lantern input removed; one generic ghost); time runs since v19 (task 8): the dark drains, the phone light or a candle spares |
| R6.5 Sanity 0 loses | `game.ts` `evaluate` | Test: `game.test.ts` | Done in logic |
| R7 Shine, lock meter, capture or banish, last-bottle rule | v34 in the hall: `src/game/pack.ts` (weaken in the beam; rope into a bottle or power 3 to dust, for every ghost), `render/dust.ts`, `render/lasso.ts`. Lock meter as such and the last-bottle rule: `ghosts.ts`, `encounter.ts` | Test (`pack.test.ts`: bottle 100 and dust 50 for a pontianak and a toyol; no soft lock with light only or rope only) | Partly built (v34); last-bottle rule planned |
| R8 Same seed, same run | `rng.ts`, `ghost.ts` | Test: `rng.test.ts`, `ghost.test.ts` (property) | Done for ghost moves; extended with each new rule |
| R9.2 Pontianak moves through any door: wander, stalk, hunt | `ghost.ts`, `manor.ts` `shortestPath` | Test: `ghost.test.ts` (property), `manor.test.ts` | Done in logic (as the generic ghost) |
| R9.3 Caught after the catch time in hunt mode | `game.ts` `evaluate` | Test: `game.test.ts` | Old design: instant catch, no timer (task 11) |
| R9.1, R9.4 to R9.8 Pontianak wakes, attacks, inverted cry, finale, calming | `src/game/pontianak.ts` (phases, positions, weakness, sanity, capture), `src/render/pontianak.ts` (approved art, poses, red eyes), `src/audio/engine.ts` (cry, laugh, sounds), `src/main.ts` (integration) | Tests: `pontianak.test.ts` (properties: wake time, sanity range, weakness rate, no soft lock); Chrome DevTools MCP: art verified, red eyes visible in hall | Done (v30): wakes 10–20 s, crawls/flies, strikes from chandelier with tongue (own invention), lunges. Inverted cry (quiet near, loud far) with captions. Captured when weak in beam. Repelled by power 2–3 light. No soft lock: power 2–3 always weakens and stops lunge. Sounds not checked by agent (needs person). **v32:** three at once with roles in one table (`src/game/pack.ts`, `pack.test.ts`: never two attackers, at least 6 s between attacks, a simple player captures all three); the electric rope replaces the zap; open mouth and jointed arms (`src/render/pontianak.ts`, `lasso.ts`); checked with the Chrome DevTools MCP and screenshots (`docs/evidence/v32/`). Finale with the nail: not built |
| R10 Toyol | v34: in the hall, not the kitchen (owner's final design). `src/game/pack.ts` (two toyol after two pontianak, tricks, sweets lure and eat), `render/toyol.ts`, `render/sweets.ts`, art `tools/art/toyol.py` | Test (`pack.test.ts`, 17 v34 tests incl. properties); Eye (headless screenshots, `docs/evidence/v34/`) | Built in the hall (v34) |
| R11 Penanggal | `ghosts.ts`, `render/sprites.ts` | | Planned (tasks 18, 21) |
| R12 Hantu air | `hazards.ts`, `render/manor.ts` | | Planned (task 17) |
| R13 Jiangshi (tier 3) | `ghosts.ts` | | Planned (task 23), first to cut |
| R14 Orang minyak | v36: in the hall at level 2 and 3, not the library (owner). `src/game/pack.ts`, `render/orang-minyak.ts`, art `tools/art/orang_minyak.py` | Test (`pack.test.ts` v36 blocks incl. properties); Eye (`docs/evidence/v36/`) | Built in the hall (v36) |
| R15 Hand mirror | `game.ts` | | Planned (task 22), cut candidate |
| R16 Score, bonuses, maximum, rank | v34: points only (`PackState.score`: 100 per bottle, 50 per dust), shown on the top line and the end card. Bonuses, maximum, rank: `score.ts` | Test (score after a bottle and after dust) | Partly built (v34) |
| R17 Phone HUD, notes, Field Guide, visual sound cues | `src/ui/notes.ts`, `src/ui/prompt.ts` | Notes: `notes.test.ts`; prompt: eye and a scripted headless run | Partly (v21): R17.3 plain paper overlay (not the final style), R17.6 prompt line. Planned: HUD, Field Guide, cues (task 19) |
| R18.1 First person, fog, low ambient light | `render/scene.ts`, `render/manor.ts` | Eye (headless screenshots, 2026-11-21) | Done |
| R18.2 Light cone from the phone | `render/hands.ts` | Eye (screenshots) | Done for phase 1 (v23): the beam starts at the flashlight lens in the right hand |
| R18.3 to R18.6 Ghost sprites from `public/art/`, red eyes, bathroom, gothic props | `render/sprites.ts`, `render/manor.ts` | | Planned (tasks 10b, 17, 28). The art itself is done (v8) |
| R18.7 Reduced motion and low flash | `render/lights.ts` (flicker reduced) | Eye | Partly: low-flash switch planned (task 20) |
| R19 Audio | `src/audio/engine.ts`, `captions.ts` | No unit test (Web Audio); headless run without console errors | Partly (v22–v30): R19.1 to R19.3 and R19.8 done; R19.4 two reverbs (open foyer, hall); R19.5 stereo pan only; R19.6, R19.7 not met yet. v30 adds pontianak cry (inverted, quiet near, loud far), laugh, tongue hiss, lunge shriek, electric crackle, capture. Not heard by the agent |
| R20 Settings and accessibility | Reduced motion from `prefers-reduced-motion` (`src/main.ts`, `render/*`), low-flash `L`, mute `M`, the pause menu (`src/ui/phase1.ts`, v37), the slow hurt edge (`src/ui/life.ts`). Volume and quality settings: not built | Eye (headless screenshots, MCP clicks in `docs/evidence/v37/`) | Partly built (v37); a settings menu is planned |
| R21 Respect rules | Steering `product.md`; design section 10; art in `tools/art/` | Eye: the art was reviewed by the owner (v8); a defect that read as a cross was removed | Art: done. Notes (v21): done, with a test for "in folklore", labelled inventions and banned words. Other game text and video: planned (tasks 28, 30) |
| R22.1 Static build under `/QubroGhostHunter/` | `vite.config.ts`, `.github/workflows/deploy.yml` | Build in CI | Done. Live site waits for the repo to be public and Pages enabled |
| R22.2 README, CREDITS, LICENSE | Root files | Script: `check:submission` | Done |
| R22.3 At least 50 fps per room | | Chrome DevTools MCP (v10, v30): 60 fps in four rooms on dev and production, old design without ghosts (v10); v30 on built game with pontianak | Partly (task 27: production build, all rooms built, ghosts active) |
| R22.4 Low quality setting | `render/scene.ts` | | Planned (tasks 20, 27) |
| R23 Kiroween rules | `COMPLIANCE.md`, `tools/submission-check.mjs`, hooks in `.kiro/hooks/` | Script, and the hand checklist in `COMPLIANCE.md` | In progress |
| R17.5 A visual cue for every sound that matters | `audio/captions.ts`, `ui/prompt.ts` | Headless run reads the captions | Done for phase 1 (v22): all cues have a caption; footsteps and the light click do not, on purpose |
| R17.2 The scanner gets unstable near a ghost | `game/outside.ts` `ghostSignal`, `render/hands.ts` | Tests: `outside.test.ts` (range property) | Done for phase 1 (v23): tracker noise, blips and signal bar |
