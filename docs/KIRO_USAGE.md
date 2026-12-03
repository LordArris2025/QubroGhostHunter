# How Kiro was used

Write-up for the Kiroween 2026 submission form. Each section answers one judging question with
the facts of the current build (v36) and names the file that proves it. Where
a feature was not used, or has no proof, this says so. The per-task record is in
[kiro-log.md](kiro-log.md); the raw proof is in [`docs/evidence/`](evidence/).

Status: v61, 2026-12-04.

## Evidence at a glance

| Kiro feature | Proof | What it shows |
|---|---|---|
| MCP Chrome DevTools (v43) | [`v43/mcp-chrome-devtools-v43.txt`](evidence/v43/mcp-chrome-devtools-v43.txt) | On the built game: 60 fps at the gate, by the old car and on the lane. The console check found a real bug: every grass blade's tip was NaN ("computeBoundingSphere(): Computed radius is NaN"), so the tops were never drawn. Fixed, and the console was clean on the re-check. `filePath` screenshots were refused again |
| Screenshots of the build (v43) | `v43/*.png` (12 files) | The Malay graves, the sign, the empty grave, the bones, the yard, the old car, the stable, the fountain, the pale figure over the roof and the shape in the tower window. The owner approved them |
| MCP Chrome DevTools (v37) | [`v37/mcp-chrome-devtools-v37.txt`](evidence/v37/mcp-chrome-devtools-v37.txt) | Clicked the new pause menu on the built game: Restart goes back to the level menu, Quit to title reloads to the title screen |
| Hooks `post-task-checks`, `post-task-docs` (v36, first proof) | [`v36/README.md`](evidence/v36/README.md) | The owner started task E4 from the IDE task list. On completion (11:06:41.093, Kiro log) `post-task-docs` gave the E4 session its Definition-of-done reminder, and a full Vitest run of 16 files started at 11:06:46.011 that no agent command started (`post-task-checks`). Side effect: the E4 session wrote a wrong CHANGELOG line, corrected |
| Steering changed with the owner's unlock (v36) | CHANGELOG v36, `product.md` | Orang minyak in the hall, levels 1 to 3, life in Win / lose; the edits went through at 10:20 while the unlock existed; the owner removed it afterwards |
| MCP Chrome DevTools (v36) | [`v36/mcp-chrome-devtools-v36.txt`](evidence/v36/mcp-chrome-devtools-v36.txt) | All 13 orang minyak layer files and `manifest.json` status 200 on the built game; the hurt overlay off when nobody is hurt |
| Screenshots of the build (v36) | `v36/headless-oil-*.png`, `headless-life-hurt.png`, `headless-level-menu.png`, `art-orang-minyak-rest-and-moving.png` | The orang minyak still on the wall, crawling on the wall and on the floor; the layers at rest and turned; the life bar at 65 after a strike with "[you are hurt]"; the level menu. The owner approved them |
| Property tests at every level (v36) | `src/game/pack.test.ts` (56 tests) | Per level: never two attackers, life in 0..100, no strike takes a full life, 3 s between hurts, no soft lock. Found a real bug: the orang minyak could slide off a wall in mid-air |
| Hook `test-game-logic-on-save` (v35) | [`v35/hook-test-game-logic-on-save-v35.txt`](evidence/v35/hook-test-game-logic-on-save-v35.txt), [`v35/guard-log-excerpt-v35.txt`](evidence/v35/guard-log-excerpt-v35.txt) | Second live check: a comment edit in `src/game/rng.ts` at 22:22:26 was followed by a full run of 16 test files at 22:22:26.978 that the agent did not start; a control edit in `src/render/dust.ts` started no run |
| Hook `protect-steering` (v35) | [`v35/hook-live-block-v35.txt`](evidence/v35/hook-live-block-v35.txt) | The first write of this file was blocked live because its text quoted the steering folder's path (the known false positive) |
| Hook `test-game-logic-on-save` (v33) | [`v33/hook-test-game-logic-on-save-v33.txt`](evidence/v33/hook-test-game-logic-on-save-v33.txt) | First live check: two edits in `src/game/pack.ts`, each followed 0.5 s later by a full run; a control edit in `src/render/` started none |
| Hook `protect-steering` (v34) | [`v34/hook-live-block-v34.txt`](evidence/v34/hook-live-block-v34.txt), [`v34/hook-protect-steering-log-2026-11-25-v34.txt`](evidence/v34/hook-protect-steering-log-2026-11-25-v34.txt) | Edits to `product.md` went through only while the owner's unlock existed; between his two unlocks a `str_replace` on it was blocked live (18:09:21) |
| Hook `protect-steering` (v32, v31) | [`v32/hook-live-block-v32.txt`](evidence/v32/hook-live-block-v32.txt), [`v31/hook-live-block-v31.txt`](evidence/v31/hook-live-block-v31.txt), guard logs in the same folders, owner's IDE screenshots `v31/ide-agent-hooks-1.png`, `-2.png` | Live blocks with the BLOCKED message; the IDE shows "1 tool call · 1 hook triggered" |
| Steering enforced by ESLint | [`v31/steering-rule-enforced-by-eslint.txt`](evidence/v31/steering-rule-enforced-by-eslint.txt) | Probes of the `tech.md` rules for `src/game/`; `Math.random` was not banned, fixed in v31, probe re-run |
| Steering changed only with the owner's unlock | CHANGELOG v28, v32, v34 and the hook files above | `product.md` edited in three versions, each time after the owner ran the unlock himself |
| Spec-driven logic | `.kiro/specs/qubro-ghost-hunter/`, `src/game/pack.ts`, `pack.test.ts` (38 tests) | Tasks H9, T1, A1 (v34) trace to requirement ids and to tests; properties for fairness and no soft lock |
| Property-based tests | `src/game/*.test.ts` (fast-check), CHANGELOG v34 | The light-only property failed on its first run and led to a balance change for the toyol |
| MCP Chrome DevTools (v34) | [`v34/mcp-chrome-devtools-v34.txt`](evidence/v34/mcp-chrome-devtools-v34.txt) | The built game: 14 toyol files and `manifest.json` status 200, captions read from the page, no console errors; `filePath` screenshot refused |
| MCP Chrome DevTools (v32, v31) | [`v32/mcp-chrome-devtools-v32.txt`](evidence/v32/mcp-chrome-devtools-v32.txt), [`v31/mcp-chrome-devtools-v31.txt`](evidence/v31/mcp-chrome-devtools-v31.txt) | Pontianak art, open mouth, rope, jointed arms checked in the real browser; resource status 200 |
| MCP through the Kiro CLI | [`kiro-cli-mcp-fps.txt`](evidence/kiro-cli-mcp-fps.txt), [`kiro-cli-mcp-fps-phase1.txt`](evidence/kiro-cli-mcp-fps-phase1.txt) | Frame rate measured on the real GPU (v10, v22) |
| Kiro CLI as a second checker | [`kiro-cli-art-check-run1.txt`](evidence/kiro-cli-art-check-run1.txt), [`kiro-cli-art-check-run2.txt`](evidence/kiro-cli-art-check-run2.txt) | Headless art rebuild check, byte-identical to tag v8; the first run failed on a wrong tool name |
| Custom agent `docs-keeper` | `.kiro/agents/docs-keeper.md`, kiro-log v30 and v33, CHANGELOG v31 and v33 | Two real runs; seven errors found in its output each time, all corrected |
| Screenshots of the build | `v31/`, `v32/`, `v34/` `headless-*.png` | Every ghost pose, taken by headless Chrome because the MCP refused to save files |
| Art anchors | `public/art/manifest.json` rev7, `src/render/art-anchors.ts` + 7 tests | Ghost joints and eye centres read at runtime, not copied into code |

## Which Kiro apps: IDE, CLI, Web, Crew

- **Kiro IDE: used for almost everything.** Spec, steering, game code, the art generators, the
  documents, the hooks and the Chrome DevTools MCP calls. It is where files change with the owner
  watching, where hooks fire (file saves, tool calls) and where the owner approves pictures and
  steering unlocks in the chat.
- **Kiro CLI 3.5.0: used headless as a second, independent checker** (v9, v10, v22). Command:
  `kiro-cli chat --no-interactive --model claude-haiku-5.5 --trust-tools=fs_read,shell "<task>"`.
  Tasks: rebuild all art and confirm with git that `public/art/` is byte-identical to tag v8
  (result: identical, 25 files), and drive the Chrome DevTools MCP to measure frame rates on the
  production build (58.7, 60.0, 53.9 and 59.9 fps at four places on the lane, v22). Difference seen
  in practice: the CLI run is cheap (the smallest model), repeatable from a prompt file
  (`tools/perf/`), and limited to a short tool allow-list, so it cannot edit anything. It also failed
  honestly: the first art check named the shell tool `execute_bash` instead of `shell`, every command
  was denied, and the CLI reported that nothing ran.
- **Kiro Web: not used.** **Kiro Crew: not used.** We have no evidence of either and claim nothing.
- **Models: one for each job.** The Kiro IDE agent ran on Claude models: Claude Sonnet 5.5 in an early session (kiro-log, v0.4.1) and Claude Opus 5.5 for the final versions (v49 onward). Claude Opus wrote the art generators for the ghosts and props, and Kimi K3 the backdrops (kiro-log, v8). The cheap, repeatable checks run on small models: `claude-haiku-5.5` for the Kiro CLI (above) and `claude-haiku-4.5` for `docs-keeper` (below). The models of the other sessions were not recorded.

## Custom agents

One custom agent, [`docs-keeper`](../.kiro/agents/docs-keeper.md), made with Kiro's custom agent
creator in v5. Its job: after a change, update the project documents to match the code, following
the Definition of done in `tasks.md`. Its settings: a small model (`claude-haiku-4.5`) to save
credits, tools `read`, `write`, `shell`, no MCP, no powers, and a prompt that forbids touching source
code, steering and the private `owner/` folder.

- **First run (v30):** sent the v30 changelog entry and a list of documents; it updated 11
  documents in one pass. The main agent checked the output against the code and logs and corrected
  seven errors in v31: an art count of 26 (it was 25); "No ghost yet" left in a feature list; a
  toyol "in the kitchen" (there is no kitchen); "Turn to Dust when captured" (it is by bright
  light); "Tick H7" (already ticked); a guessed cause for a busy port; and "no hook observed",
  which the guard log disproves.
- **Second run (v33):** run as a sub-agent in the IDE to bring the body of this file up to v32 and
  v33. It touched only this file (and ran `check:submission`, which its tools allow). Seven errors
  again, listed in CHANGELOG v33: it said the guard "now has evidence" (it had since v28), gave two
  timings where both were 0.5 s, described the simulated player's strategy wrongly, invented a "win
  window", deleted a history note, pointed to findings that were not in the entry, and left out the
  refused `filePath` limit.
- **Effect:** it saves the main agent's time on routine edits across many files, but in both runs
  about seven claims were wrong or unsupported. Its output is a draft that must be checked against
  the code and the evidence. Kiro cannot limit its write tool to `docs/` by path, so that limit is
  enforced only by its prompt. This v35 rewrite was done by the main agent, not by `docs-keeper`.

## Agent hooks

Four hook files in [`.kiro/hooks/`](../.kiro/hooks/) (five hook entries), made with Kiro's hook tool.
The workflow they automate is the project's Definition of done: keep steering fixed unless the
owner says so, keep the pure logic tested on every save, and keep checks and documents in step
after each task.

| Hook | Trigger | What it automates | Proof | Gap |
|---|---|---|---|---|
| `protect-steering` (2 entries) | PreToolUse, matchers `write` and `shell` | Blocks (exit 2) any tool call that names the steering folder unless the owner has run `touch owner/steering-unlock` in the last 15 minutes. Script `tools/hooks/protect-steering.sh`, tests `tools/hooks/test-protect-steering.sh` | Live blocks in v28, v31, v32, v34, v35; a log line for every tool call in `$TMPDIR/qubro-protect-steering.log` | False positive: it also blocks a write whose text merely quotes the steering path (recorded, not changed) |
| `test-game-logic-on-save` | PostFileSave, `src/game/.*\.ts$` | Runs `npm test` when pure game logic is saved | v33 and v35: Vitest's `lastRun` times in `results.json` match the save times; control edits outside `src/game/` start nothing | The hook's output is not visible to the agent; a failing run was never tried. Edits made by scripts (not IDE saves) do not trigger it |
| `post-task-checks` | PostTaskExec | typecheck, lint and tests after a spec task | v36: a full Vitest run 4.9 s after task E4 was completed, started by no agent command | Its output (pass or fail) is not visible to the agents. It fires only for tasks run from the IDE task list, which the owner must start |
| `post-task-docs` | PostTaskExec (agent prompt) | Reminds the agent of the Definition of done (version, changelog, every document, zip last) | v36: the E4 session received the reminder block on completion | The agent obeyed it too literally: it wrote a v36 CHANGELOG entry that said "No game change" (wrong; corrected) |

How we got here (shortened; full notes in kiro-log): the first guard (v11 to v15) used the
CLI-only "ask" output and a regex matcher of tool names, and did not block in a live test (v15).
v20 switched to the documented `write` and `shell` category tags and added a call log. v25 still saw
no call; after the owner restarted the laptop (v28) the log had a line for every call and the guard
blocked live. The v25 "does not work" was wrong for a freshly started IDE, and this is recorded as a
correction. Because the agent works through the chat, the agent itself runs the checks that the two
post-task hooks would run.

## Spec-driven development

The spec is in [`.kiro/specs/qubro-ghost-hunter/`](../.kiro/specs/qubro-ghost-hunter/):

- `requirements.md`: EARS requirements R1 to R23, each testable.
- `design.md`: architecture, rules with their numbers, and a section per feature (v30 pontianak,
  v32 three pontianak, v34 toyol).
- `tasks.md`: tasks with ids, each linked to requirement ids, under a "Definition of done" that
  every task follows. [TRACEABILITY.md](TRACEABILITY.md) maps requirements to modules and tests.

**Example, v34 (the toyol):** the owner's request in chat became three tasks.
- **H9** (toyol logic, _R7, R10, R16, R17.5_): design section "v34" fixed the numbers first: new table
  columns `kind`, `inPlay`, `after`, `frailty`, `fear`; toyol speed 3.0 to 3.4 m/s; tricks with their
  costs (steal 25 battery, light out 1.2 s, tug 7, giggle 4); battery +2 per second; sweets eaten
  for 8 s. Then `src/game/pack.ts` was written against it, with 17 new tests.
- **T1** (one way to catch every ghost, _R7, R16.1_): bottle by rope for 100 points, or power 3 held
  1.5 s on a weak one for dust and 50 points; tests for both paths on a pontianak and a toyol.
- **A1** (art): the generator `tools/art/toyol.py` and manifest rev7 anchors, with an anchor test.

**Compared with vibe coding:** we did not build any feature both ways, so there is no measured
comparison. What we saw: the spec work kept rules testable and found conflicts before code (for
example a sanity rule that said "restore" in the design and "drain" in a requirement, v11). The look
of the ghosts was closer to vibe coding: the owner gave notes on pictures in the chat ("the hair is
stiff", "where are her hands?") and the agent iterated, because a spec cannot say what is
frightening. In v22 the spec's dependency order hid the visible work until late, and the owner had
to re-order it into phases; since then each phase starts with something he can see.

## Steering

Four workspace steering files (`product.md`, `tech.md`, `structure.md`, `style-and-atmosphere.md`,
always included) and one global steering file of the owner's, `owner-rules.md`, in the user-level
steering folder in his home directory (outside the repository, so it cannot be shown here).

The strategies that made the most difference:
1. **Global owner rules that survive a model change.** The owner's standing rules (the conda
   environment on every command, the release order "version, changelog, documents, check, zip last",
   no push by the agent, speak Malay with him, documents in English) live in the global file, so
   every session and every model starts with them. Whether a model follows them is not guaranteed;
   the kiro-log records each version's release steps.
2. **Steering that is guarded.** `protect-steering` (above) blocks edits to steering unless the owner
   unlocks it himself. So steering is a fixed brief: `product.md` changed only in v28, v32 and v34,
   each time after the owner's unlock, and the agent asks once for all changes in a version.
3. **Steering that a tool enforces.** `tech.md` says `src/game/` is pure logic with no Three.js, DOM,
   Web Audio or `Math.random`. ESLint (`eslint.config.js`) bans those imports and globals there. A
   probe in v31 found that `Math.random` was still allowed; a `no-restricted-properties` rule was
   added and the probe re-run ([evidence](evidence/v31/steering-rule-enforced-by-eslint.txt)).
   Rules that a linter checks hold; rules that only a prompt states depend on the model.

## MCP

**Chrome DevTools MCP** (`chrome-devtools-mcp@1.13.0`, Apache-2.0), configured in
`.kiro/settings/mcp.json` (the owner created the file; Kiro does not let the agent write
`.kiro/settings/`). Started with `--isolated` (throwaway profile), `--no-usage-statistics` and
`--no-performance-crux`. Development only, not in `package.json`.

What it made possible that was not possible without it:
- **Timing on a real GPU** (v10, v22, through the Kiro CLI): frame rates in the browser instead of
  guesses from still images.
- **Checking the built game from inside the page** (v30 to v34, IDE): `evaluate_script` read the
  browser's resource timings to prove that every ghost layer file and `manifest.json` load with status
  200 on the production build; it read the on-screen captions (for example a toyol's giggle and its
  side) and the console (no errors). A screenshot cannot show a network status or a caption that was
  on screen for two seconds.
- **Judging the look with the owner** (v30, v32): the first procedural pontianak looked like a robot
  in the browser and was replaced with the approved art; the layered arms were compared with the
  approved picture at rest.

Limits found: `take_screenshot` with `filePath` is refused ("not within any of the configured
workspace roots") in v31, v32 and v34, so image files are made with headless Chrome at the same
URLs. The browser could not open files in `/tmp` (v32), so test pages were served by `vite preview`.
After a tab closed some calls returned "No page found" until a new page was opened.

## Property-based testing (fast-check)

Requirements the properties protect (all in `src/game/*.test.ts`):
- **Never two attackers** and at least 6 s between attacks, for any seed and random inputs, with
  the pontianak and the toyol counted together (owner's fairness rule).
- **No soft lock:** a simulated simple player catches every ghost for any seed, in three versions:
  any method, light only (dust), and sweets plus rope (bottles).
- **Ranges:** sanity in 0..100, battery in 0..100, every position finite, the light never out for
  longer than a fixed bound even when the toyol steal the battery.
- **Order:** the toyol stay asleep until two pontianak are caught; each ghost wakes inside its own
  window.
- Older ones: walking stays on walkable ground, the outside story beats keep order, determinism by
  seed, inventory conservation.

What they found:
- **v36, a real bug in the rules:** the property "the orang minyak is always on a wall or flat on the boards"
  failed for seed 1853873113. It could leave a wall at a height of 0.15 m and slide in mid-air, because a wall
  test used a tolerance that was too wide. Fixed in `onWall`; it then passed 200 runs.
- **v36, a balance problem:** the level 3 no-soft-lock property lost for seed 938447170: the simulated player ran out
  of sanity to the two orang minyak. Their weight in the sanity drain went from 0.8 to 0.5; then 60 seeds per level won.
- **v36:** the no-soft-lock property was extended to every level (a simple player wins levels 1 to 3 for any seed),
  and a life property was added (life always 0..100, no single strike takes a full life, 3 s between hurts).
- **v34, a balance problem:** the light-only property failed on its first run. The simulated player
  lost all its sanity to the second toyol. The rules were changed, not the test: toyol weaken 1.8
  times faster (`frailty`) and count half (`fear` 0.5) in the sanity drain.
- **v34, a bug in the test itself:** the second failure was the simulated player aiming at a ghost
  that had already turned to dust.
- **v22:** writing a property (before it ran) showed that a fast walker could reach the moon before
  the owl; the beat logic was changed.
- Most other properties passed on their first run. Unit tests had not caught the v36 wall bug. Their value is confidence that the owner's
  fairness rules hold over thousands of random states, not a long list of bugs.

## Kiro powers

**Not used.** None is installed (`~/.kiro/powers/installed.json` has an empty list) and we did not
search for one. Adding one only to tick a box would not be honest.

## Generated art: the agent writes code that draws

Every file in `public/art/` comes from seeded Python generators in `tools/art/` written by the
agent, not from an image model or stock art. The loop: change the generator, render a PNG with
headless Chrome, look at it, fix, and show the owner before the zip. Ghosts are drawn in jointed
layers with anchors in `public/art/manifest.json`, so the game moves them at the joints and the
picture at rest is the one the owner approved. `bash tools/art/build.sh` rebuilds every file byte
for byte.

## Working process

- Every change gets a whole version number, a changelog entry and updated documents, then
  `npm run check:submission`, then the owner's zip as the last step. GitHub is updated by the owner
  from that zip; the agent does not push.
- Per-task log in [kiro-log.md](kiro-log.md): what was asked, files, what was hard, disagreements,
  and whether each hook fired.
- A lesson from the log: interrupted turns lost edits without a warning, so files are re-read
  before trusting an earlier message.

## Gaps before submitting

- `post-task-checks`: proven to run (v36), but its result is not visible to the agent.
- `test-game-logic-on-save`: a failing run has never been tried, and its output is not visible.
- Kiro Web, Kiro Crew and powers: not used.
