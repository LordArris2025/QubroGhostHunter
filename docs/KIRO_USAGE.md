# How Kiro was used

Write-up for the Kiroween 2026 submission form. It follows the questions in the rules and states
what was used and what was not. Update it after every change (the per-task record is in
[kiro-log.md](kiro-log.md)).

Status: v34, 2026-11-25.

## Evidence at a glance (v31 to v34)
Each Kiro feature, the proof a judge can open, and what it shows. Files are in [`docs/evidence/`](evidence/).

| Kiro feature | Proof | What it shows |
|---|---|---|
| Agent hook `protect-steering` (v34) | [`v34/hook-live-block-v34.txt`](evidence/v34/hook-live-block-v34.txt), [`v34/hook-protect-steering-log-2026-11-25-v34.txt`](evidence/v34/hook-protect-steering-log-2026-11-25-v34.txt) | The owner opened the unlock twice himself; the `product.md` edits went through only then. Between the two, with no unlock, a `str_replace` on `product.md` was blocked live, and so was the first try at writing the evidence file (it quoted the steering path) |
| Steering (owner-approved change, v34) | CHANGELOG v34, the files above | `product.md`: the toyol in the hall after two pontianak, one way to catch every ghost (bottle or dust; "never destroyed" removed), two pontianak for now, the win |
| MCP (Chrome DevTools, v34) | [`v34/mcp-chrome-devtools-v34.txt`](evidence/v34/mcp-chrome-devtools-v34.txt) | The built game: all 14 toyol layer files and `manifest.json` load with status 200; the on-screen captions of a light-out trick, a giggle behind and running feet with their side; sweets lure a toyol; no console errors. Saving a screenshot to a file was refused again (`filePath` outside the server's roots) |
| Screenshots of the build (v34) | `v34/headless-toyol-*.png`, `v34/art-toyol-layers-at-rest.png` | The toyol running, at rest, eating the sweets (hands to the mouth), tied by the rope, turning to dust; the 14 layers drawn together at rest. The owner looked at them and approved before the zip |
| Art anchors (v34) | `public/art/manifest.json` rev7, `src/render/art-anchors.ts` + 7 tests | The toyol's joints `shoulders`, `elbows`, `wrists`, `hips`, `knees` and its layer files, read at runtime; the limbs turn round them |
| Spec-driven logic (v34) | `src/game/pack.ts`, `pack.test.ts` (38 tests) | The toyol in the same table and attack slot; properties: the toyol sleep until two pontianak are caught, never two attackers (pontianak and toyol counted together), battery in range, the light never out for long, a player using only the light (dust) or only the rope (bottles) always catches every ghost |
| Agent hook `protect-steering` (v32) | [`v32/hook-live-block-v32.txt`](evidence/v32/hook-live-block-v32.txt), [`v32/hook-protect-steering-log-2026-11-25.txt`](evidence/v32/hook-protect-steering-log-2026-11-25.txt) | With the owner's unlock open, the two `product.md` edits went through (log lines 02:28:32). After the owner removed it, a harmless shell command naming the steering file was blocked live. Also found: the guard blocks any write whose text quotes the steering path (a false positive, recorded, not changed) |
| Steering (owner-approved change, v32) | CHANGELOG v32, the hook file above | `product.md` now describes several pontianak, the rope and the win; changed only while the owner's unlock existed |
| MCP (Chrome DevTools, v32) | [`v32/mcp-chrome-devtools-v32.txt`](evidence/v32/mcp-chrome-devtools-v32.txt) | The built game in Chrome: the open mouth, the rope, the hand poses, the jointed arms in two poses a second apart; 13 pontianak art files and `manifest.json` load with status 200. Also used to compare the approved art with the new layers at rest |
| Screenshots of the build (v32) | `v32/headless-*.png`, `v32/art-hands-open-claw.png` | Each pontianak (ceiling crawl, ceiling drop, chandelier, floor), the open mouth with clawing arms, the arms reaching, the electric rope, the two hand poses |
| Art anchors (v32) | `public/art/manifest.json` rev6, `src/render/art-anchors.ts` + 6 tests | New anchors `mouthCenter`, `shoulders`, `elbows`, `wrists` and the layer files, read at runtime; the arms turn round those joints |
| Spec-driven logic (v32) | `src/game/pack.ts`, `pack.test.ts` (21 tests) | The roles in one table; properties: never two attackers, at least 6 s between attacks, a simple player always captures all three (no soft lock) |
| Agent hook `protect-steering` (PreToolUse) | [`v31/hook-live-block-v31.txt`](evidence/v31/hook-live-block-v31.txt), [`v31/hook-protect-steering-log-2026-11-23.txt`](evidence/v31/hook-protect-steering-log-2026-11-23.txt), owner's IDE screenshots `v31/ide-agent-hooks-1.png`, `-2.png` | A harmless shell command naming a steering file was blocked live with the BLOCKED message (v31, also v28). The guard script logged 122 calls on 2026-11-23. The IDE shows "1 tool call · 1 hook triggered" and the five hook entries |
| Other hooks (`post-task-checks`, `post-task-docs`) | none | No evidence they fired: work was done in chat, not from the spec task view. In v34 the owner was asked to press "Start task" on task E4 in the IDE; it was not started before the zip. Not claimed |
| Agent hook `test-game-logic-on-save` (v33) | [`v33/hook-test-game-logic-on-save-v33.txt`](evidence/v33/hook-test-game-logic-on-save-v33.txt) | First evidence: saving a file in `src/game/` runs the full test suite within 0.5 s; saving in `src/render/` does not. Method: comment-only edits timed by the guard log and Vitest's lastRun record in results.json |
| Steering | [`v31/steering-rule-enforced-by-eslint.txt`](evidence/v31/steering-rule-enforced-by-eslint.txt) | `tech.md` rules for `src/game/` checked with ESLint probes. Found a gap (`Math.random` was not banned), fixed in v31, probe re-run |
| Steering (owner-approved change) | CHANGELOG v28 | `product.md` changed only after the owner ran the unlock himself |
| MCP (Chrome DevTools) | [`v31/mcp-chrome-devtools-v31.txt`](evidence/v31/mcp-chrome-devtools-v31.txt), [`kiro-cli-mcp-fps.txt`](evidence/kiro-cli-mcp-fps.txt), [`kiro-cli-mcp-fps-phase1.txt`](evidence/kiro-cli-mcp-fps-phase1.txt) | v31: the built game in Chrome, the art and `manifest.json` loaded (status 200), console has only the favicon 404. v10/v22: FPS runs from the Kiro CLI |
| Screenshots of the build | [`v31/headless-pontianak-in-hall.png`](evidence/v31/headless-pontianak-in-hall.png), [`v31/headless-help-button-in-hall.png`](evidence/v31/headless-help-button-in-hall.png) | The pontianak with red eyes in the beam, the help button floating in the hall (headless Chrome, because the MCP server refused to save files) |
| Art anchors (`public/art/manifest.json`) | `src/render/art-anchors.ts` + test, MCP result above | v31: the pontianak is placed from the manifest's eye centre, feet and height, fetched at runtime; the test checks the real manifest |
| Custom agent `docs-keeper` | `docs/kiro-log.md` v30 | First real run in v30: it updated 11 documents. The agent checked its work afterwards and found errors (see below) |
| Spec | `.kiro/specs/qubro-ghost-hunter/` | requirements (EARS), design, tasks with ids, traced in `docs/TRACEABILITY.md` |
| Kiro CLI | [`kiro-cli-art-check-run1.txt`](evidence/kiro-cli-art-check-run1.txt), `run2` | Headless second checker for the art rebuild |

## Which Kiro apps

- **Kiro IDE:** steering, spec, code, art, docs (almost all of the work).
- **Kiro CLI 3.5.0 (v9):** used headless as a second, independent checker. Command:
  `kiro-cli chat --no-interactive --model claude-haiku-5.5 --trust-tools=fs_read,shell "<task>"`.
  Task: rebuild all art with `tools/art/build.sh` and confirm with git that `public/art/` is
  byte-identical to tag v8, without editing anything. Result: identical (25 SVG files, empty
  `git status` and `git diff --stat v8`). The IDE agent confirmed the same. The cheapest model
  (0.06x credits) and a short tool allow-list were chosen on purpose.
  What went wrong first: `--trust-tools=fs_read,execute_bash` used the wrong name for the shell
  tool, so in non-interactive mode every command was denied. The CLI did not pretend; it reported
  that nothing had run. Transcripts: [`docs/evidence/`](evidence/).
- **Web and Crew:** not used.

## Phase 1 (v22): how each Kiro feature was used while building the outside of the manor
Honest summary first: some features helped a lot, one (the steering hook) is still not proven, and some were not used.
- **Kiro IDE and CLI:** the IDE did the work (spec, code, art generator, docs). The Kiro CLI 3.5.0 was used headless again, this time to drive the
  Chrome DevTools MCP on the phase 1 production build (below). Difference seen in practice: the IDE session is where files are edited with approvals; the CLI run is a
  cheap, repeatable, independent check with a short tool allow-list (`fs_read` and `@chrome-devtools` only). Kiro Web and Crew: not used.
- **Spec-driven development:** the spec (`requirements.md` in EARS, `design.md`, `tasks.md`) was re-planned on the owner's order: phases, with phase 1 the outside only.
  New design section "Phase 1 design", new tasks P1 to P6, each with its requirement ids, and the old day plan put on hold. How it helped: every phase 1 piece
  has a requirement id in `docs/TRACEABILITY.md` and a test where logic exists. Honest comparison with vibe coding: the spec made the first 21 versions
  orderly but put the visible work (prologue, ghosts, sound, the hand) at the back, so the owner saw a dark box with a text line. The owner had to
  correct the order. The lesson: a spec needs the owner's priorities and a visible first milestone, not only a correct dependency order. Phase 1 fixes that.
- **Steering docs:** `product.md`, `structure.md`, `tech.md` and `style-and-atmosphere.md` were read first and followed, and none was edited. Rules that
  shaped phase 1: pure logic in `src/game/` with no Three.js and no `Math.random` (the walk and its beats are pure and tested; the world, sound and
  textures use the seeded generator); render, audio and ui may import game, never the other way; no new dependency; the palette and the dense dark fog;
  light is scarce; no sudden loud sound (a limiter on the master); every important sound has a visual cue; reduced motion respected (no hand sway, no eye blinks, softer flicker);
  respect rules (no gore, toyol as eyes only). The strategy that made the biggest difference was "the game must stay playable after every task" together with "ask
  before editing steering": it kept steering stable as a fixed brief.
- **Agent hooks:** four hooks exist (`.kiro/hooks/`): `post-task-checks` (typecheck, lint, tests after a task), `post-task-docs` (the Definition of done as an agent prompt),
  `test-game-logic-on-save` (tests when `src/game/` is saved) and `protect-steering` (blocks changes to the steering docs). **Not shown to run in phase 1:** the Kiro IDE log has no
  hook-run line, no `src/game/` save triggered the test hook, and the task view was not used, so the two post-task hooks did not apply. `protect-steering` did not block in v15 and, in v20, the guard script
  (now logging each call to `$TMPDIR/qubro-protect-steering.log`) was never called by a file write in the v19 session. v20 rebuilt it with the documented matcher tags `write` and `shell`.
  The live test needs a new IDE session: ask the agent for one harmless file write, then look for a line in that log. We do not claim the hooks improved the work until that shows.
- **Custom agent:** `docs-keeper` (`.kiro/agents/docs-keeper.md`, small model, edits documents only) exists since v5. It was **not run** in phase 1 (v22, v23): it was not in this IDE session's agent list, and running it through the Kiro CLI (`kiro-cli chat --agent`) was not tried. The main agent updated the documents by following the same Definition of done. We do not count it as used.
- **MCP:** Chrome DevTools MCP (`.kiro/settings/mcp.json`, pinned, isolated profile, no usage statistics). Phase 1 use: the Kiro CLI opened the production build at
  four places on the lane (`?skip=1&z=44|20|4|-15`) and measured frames in the real browser. Result: 58.7, 60.0, 53.9 and 59.9 fps (p95 17.3 to 17.7 ms), one 266.7 ms hitch at the gate (the first
  frame there, most likely textures and shaders being prepared), no console messages, GPU Apple M1. Without MCP the agent could take screenshots but not time a real GPU. Evidence:
  `docs/evidence/kiro-cli-mcp-fps-phase1.txt`, prompt `tools/perf/fps-prompt-phase1.txt`. In the IDE session the MCP tools were not available to the agent, so screenshots and the scripted
  walk-through used a throw-away Chrome DevTools Protocol script instead (not in the repository); this is said plainly because it is not the MCP.
- **Property-based testing (fast-check):** `outside.test.ts` has two properties: (1) whatever moves are asked, the player never ends on unwalkable ground; (2) whatever the walk and door presses, beats never repeat,
  keep story order, and the walk is finished exactly when the end beat has happened. A third property (v23) keeps the tracker signal in 0..1 for any walk. While writing property 2 the author saw that a fast walker could reach the moon before the owl, so the logic was changed to fire earlier beats first. That
  was found by writing the property, before it ran. We do not claim PBT found a bug that unit tests would have missed in v22. Older properties (sanity, battery, interaction) are in the interior game's tests.
- **Kiro powers:** none used. None is installed (`~/.kiro/powers` holds only an empty registry folder) and we did not search for one. Correction in v23: earlier text said we "did not find one that fit", which suggested a search that did not happen.
- **Hands (v23):** the owner rejected the flat SVG hand of v22 as not real. They are now procedural 3D geometry (`render/hands.ts`), checked by headless screenshots; the owner approves them by playing.
## Spec-driven development

The spec lives in `.kiro/specs/qubro-ghost-hunter/`:

- `requirements.md`: EARS requirements R1 to R23, each testable (rewritten in v11 for the new design).
- `design.md`: architecture, manor and room roles, game state, every rule with its starting numbers, ghost table, prologue, rendering, audio, UI and controls, respect rules, test strategy, owner playtests.
- `tasks.md`: ordered tasks (1 to 30, grouped by day from 23 to 29 Nov 2026) with a "Definition of done" that every task follows, two owner playtests and a written cut order.
- [TRACEABILITY.md](TRACEABILITY.md): each requirement mapped to the module that implements it and the test that checks it.

How it helped: the pure-logic modules were written against the requirements and the property tests
check the same rules. Writing the rules first exposed a mismatch (the design said sanity restores
when the ghost is not in the room, the requirement said it drains when adjacent); it was fixed in
the design before more code was built on it. A later request (echoing, positioned sound) went into
the requirements (R7.4 to R7.7) and the design before any audio code. In v11 the whole spec was
rewritten from the owner-approved design plan before any new game code: the plan's 14 decisions became
requirements, the plan's open details (where each item lies, what each ghost needs, the numbers) were decided in
the design, and the tasks were ordered so the game stays playable after every task. Rules that could leave a run
unwinnable (for example using the last bottle on a minor ghost) were found while writing the design and turned into
requirements (R7.5) with a planned property test. Comparison with vibe coding:
not measured. We did not build the same feature both ways.

## Steering docs

`.kiro/steering/` has four files: `product.md`, `tech.md`, `structure.md`,
`style-and-atmosphere.md`. They are always included. In v11 all four were rewritten for the new design, with the
owner's approval: the folklore roster and tiers, the respect rules, the palette, the inverted sound rule, the schedule
and the cut order now steer every task. The strategy that mattered most was rules
that can be checked: `tech.md` says `src/game/` must stay pure, and ESLint enforces it. `tech.md`
also says to ask before adding a dependency. The `style-and-atmosphere.md` rules (scarce warm
light, cool blue only from the moon, no strobing, reduced motion) shaped the lighting code.
v31 tested the "ESLint enforces it" claim with probes ([evidence](evidence/v31/steering-rule-enforced-by-eslint.txt)):
Three.js imports and `window` were blocked, but `Math.random` was not, so the claim was only partly true.
v31 adds a `no-restricted-properties` rule for `Math.random` in `src/game/`, and the probe now fails as it should.
`structure.md` says art is placed by the manifest's anchors; v31 makes the pontianak read them from
`public/art/manifest.json` at runtime instead of copying the numbers into the code.

## Agent hooks

Four hooks in `.kiro/hooks/`, created with Kiro's hook tool:

| Hook | Trigger | What it does |
|---|---|---|
| `protect-steering` | PreToolUse on file-writing tools (`write` tag) and shell commands (`shell` tag), two hook entries (v20) | Blocks (exit code 2) any call that targets `.kiro/steering/` and tells the agent to ask the owner in the chat; the owner unlocks with `touch owner/steering-unlock` (15 minutes). Script: `tools/hooks/protect-steering.sh`, tests: `tools/hooks/test-protect-steering.sh` |
| `post-task-checks` | PostTaskExec | Runs typecheck, lint and tests after a task |
| `post-task-docs` | PostTaskExec (agent) | Reminds the agent of the Definition of done: new whole version, changelog, all affected documents |
| `test-game-logic-on-save` | PostFileSave on `src/game/*.ts` | Runs the tests when game logic is saved |

Honest status (v11 to v13, the first session after the hooks were added):

- `protect-steering` (checked in the Kiro IDE log, v12): the session log shows all four hooks loaded
  (`hooks.reload.loaded {"read":4,"registered":4}`). Each of the four steering writes got the policy result
  `ask`, and the owner approved it in the chat within 2 to 6 seconds. Writes to the spec and docs got `allow`
  and no prompt. But the same `ask` on steering writes also appears on 2026-11-21, when no hooks existed
  (`registered: 0`). So the prompt comes from Kiro's own permission policy, and the log has no line showing
  that our hook ran. Result: steering was protected, but we cannot credit the hook for it.
  Likely reasons from the Kiro docs (kiro.dev/docs/hooks): the `permissionDecision: "ask"` output is documented
  only for the Kiro CLI, not the IDE; and our file puts `timeout` inside `action`, where the docs put it on the
  hook.
- `protect-steering` fixed in v13: it now blocks with exit code 2 (the documented IDE way) instead of the
  CLI-only "ask" output, it also watches shell commands (`run_command`), `timeout` moved to the hook level, and
  the owner approves with a short-lived unlock file in the private `owner/` folder. Five simulated cases pass
  (`bash tools/hooks/test-protect-steering.sh`). Not yet seen working live: a harmless shell command naming a
  steering path was not blocked in the same session, and the log shows no hook reload after the file changed, so
  the new version should take effect in a new session. To be re-tested there.
- **Live test in a new session (v15): the hook did not block.** The log shows `hooks.reload.loaded
  {"read":4,"registered":4}` at session start (15:34:37, after the v13 file change), so the hook files were loaded.
  Then (1) `echo "hook live test: .kiro/steering/tech.md"` ran with exit code 0 and was not blocked, and (2) a
  one-blank-line `str_replace` on `.kiro/steering/tech.md` succeeded, with no "BLOCKED by protect-steering" message and
  no approval prompt. The edit was reverted straight away; the file's SHA-1 is unchanged. The log has no line
  that mentions a hook running (the only hook lines are the load lines), so there is no evidence the hook ran,
  and the simulated tests (5 of 5) only prove the script, not that Kiro calls it. Possible causes, none verified:
  the IDE may not run PreToolUse command hooks for these tool calls; the `matcher` may not match the tool IDs
  the IDE uses (the log names the shell tool `run_command` in the policy line and `execute_bash` in the stream
  line); or hook runs are not logged. Writes to `.kiro/hooks/` need the owner's approval, so nothing was changed.
  Result: `protect-steering` is not working live in this build. Do not claim it as a working guard.
- Task 7 (v16): no hook can be shown to have fired. The Kiro IDE log has no hook line apart from the load at session start. `post-task-checks` and `post-task-docs` trigger on a spec task run from Kiro's task view, and task 7 was done through chat, so they most likely did not apply; the agent ran typecheck, lint, tests and the Definition of done by hand. `test-game-logic-on-save` (PostFileSave on `src/game/*.ts`): the game files were edited by shell scripts (Python), not by the file tool, and no test run by a hook appears in the log. `protect-steering` did not block (see the v15 test above). Result: all four hooks are unproven in a live session.
- Task 8 (v19): no hook can be shown to have fired. After `hooks.reload.loaded {"read":4,"registered":4}` at the start of the session (16:39), the Kiro IDE log has policy lines for every tool call and no line that mentions a hook, a block, PostFileSave or PostTaskExec. `protect-steering`: no steering file was touched, so there was nothing to block; its live failure from v15 is still open. `post-task-checks` and `post-task-docs`: task 8 was done in chat, not from the task view, so they most likely did not apply; the agent ran typecheck, lint, tests, build and the Definition of done by hand. `test-game-logic-on-save`: files in `src/game/` were written with the file tool and a Python script; the log shows the writes as allowed but no test run started by a hook.
- **v20, hook investigation (owner approved trying a fix):** the guard script was changed to append one line per call to `$TMPDIR/qubro-protect-steering.log` (outside the repository). In the v19 session, with the hooks loaded at 16:39 (`registered: 4`), a `fs_write` to `/tmp`, an `fs_write` and a `str_replace` on a workspace file all left no line, so the loaded hook never called the script (the first write changed the script itself; the later ones tested the new script). A temporary extra hook file was picked up with a Kiro log warning ("Hook has no matcher and will run on every tool call") but, as the log says, "hooks load at session start", so it could not be tested in the same session; it was deleted. Kiro's log has no hook-run lines at all. Docs read in v20 (kiro.dev/docs/hooks/types): the Pre Tool Use matcher is a tool ID, a category tag (`read`, `write`, `shell`, `web`, `spec`), `@mcp`-style source selectors, or a regex; the JSON file also accepts `*` and `?` wildcards. Our v15 matcher was `^(fs_write|str_replace|...|run_command)$`. The most likely cause is that this was not interpreted as intended (for example as a wildcard pattern, or the IDE's tool IDs differ from the policy-log names), but this is not proven. v20 uses the plain tags `write` and `shell`. **Live result pending:** it needs a new session; then one harmless write plus a look at the log file settles it. If the log still has no line, the IDE does not run PreToolUse command hooks for this agent, and the guard must be described as not working.
- Task 9 (v21): same picture as task 8. No hook line in the Kiro IDE log after the session-start load, and `$TMPDIR/qubro-protect-steering.log` was not created. The hooks were loaded once at session start (16:39); the v20 hook file and matcher are not active in this session, so `protect-steering` v20 is still untested live. `post-task-checks`, `post-task-docs`: not triggered (task done in chat). `test-game-logic-on-save`: no evidence.
- **v25, live test of the v20 protect-steering hook:** In this session the Kiro IDE log shows `hooks.reload.loaded {"read":5,"registered":5}` at 04:56:55 on 2026-11-23 (the two v20 protect-steering hooks plus the other three), so the v20 hook file was loaded. After that the agent made one harmless `fs_write` (new file `docs/evidence/hook-probe-v25.txt`) and several shell commands. `$TMPDIR/qubro-protect-steering.log` (and `/tmp/qubro-protect-steering.log`) did not exist afterwards (checked 05:10). The guard script writes a line on every call before anything else, so the script was never called. **Result: protect-steering does not work in the Kiro IDE for this agent, even with the documented `write` and `shell` category matchers.** It must be described as not working; steering is protected only by the agent following the owner's rule.
- `post-task-checks` and `post-task-docs`: did not fire. They trigger on a spec task run, and v11 rewrote the
  spec without running a spec task. The agent ran the same checks and the Definition of done by hand.
- `test-game-logic-on-save`: did not fire. No file in `src/game/` was saved in v11.

**v32, protect-steering:** More live evidence (it has worked live since v28). With the owner's unlock open (the owner ran `touch owner/steering-unlock` himself), the agent changed product.md with two `str_replace` calls. The guard was called for both and let them through (`$TMPDIR/qubro-protect-steering.log` lines 02:28:32 on 2026-11-25). After the owner removed the unlock, a harmless shell command naming the steering path was **blocked** live with the BLOCKED message. Also found: a false positive. The guard blocks any file write whose text quotes the steering path, not only files in the steering folder. This was recorded in the hook-live-block-v32.txt evidence file, not changed.

**v33, test-game-logic-on-save:** Now has evidence. The hook was tested in the IDE by three comment-only edits in the agent's own tool calls (str_replace). Times come from the guard log (`$TMPDIR/qubro-protect-steering.log`) and from Vitest's record of test run times (`node_modules/.vite/vitest/<hash>/results.json`, the lastRun field). Edit 1 and 2 were in `src/game/pack.ts`; a full run of all 16 test files started 0.5 s after each (03:18:55 and 03:24:28; the agent ran no test command in between). Control edit in `src/render/pontianak.ts` did not trigger a test run. What this shows: the hook fires and runs all tests when a src/game/ file is saved. What it does not show: whether a failing test run is reported to the agent or the hook's output elsewhere. The two post-task hooks (`post-task-checks`, `post-task-docs`) still fire only on a spec task started from the IDE task list, which the agent cannot do from chat.

**v34, protect-steering:** live again. The owner opened the unlock himself twice. With it open, the agent's `str_replace` calls on product.md went through; between the two unlocks a `str_replace` on product.md (18:09:21) was blocked, and so was the agent's first try at writing the evidence file, because its text quoted the steering path (18:09:36). Evidence: `docs/evidence/v34/hook-live-block-v34.txt` and a copy of the guard log. **test-game-logic-on-save** was not re-checked in v34 (most edits to `src/game/` were made by scripts, which are not IDE saves; Vitest keeps only the last run). **post-task-checks and post-task-docs:** the owner was asked to start task E4 from the IDE task list; it was not started before the zip, so they still have no evidence.
## Custom agents

One custom agent, `docs-keeper` (`.kiro/agents/docs-keeper.md`), made with Kiro's custom agent
creator. It keeps the documents in step after a change, uses a small, cheap model to save credits,
and has a prompt that forbids touching source code, steering and the private owner folder.
Honest status: created in v5, first run in v30, when the main agent sent it the v30 changelog entry and a
list of documents. It updated 11 documents in one pass. Then the main agent checked its output and found
errors, corrected in v31: an art count of 26 instead of 25; "No ghost yet" left at the end of the v30
feature list; a toyol "in the kitchen" (the final design has no kitchen); "Turn to Dust when captured"
instead of "by bright light"; "Tick H7" (already ticked in v29); a guessed cause for a busy port; and
"no hook observed", which the hook log disproves. Lesson: a cheap documentation agent saves credits, but
its output must be checked against the code and the logs. The tool permissions cannot be limited by
path, so the limits are enforced by its prompt, not by Kiro. **v33:** `docs-keeper` was run a second time as a sub-agent in the Kiro IDE, in this session, to update KIRO_USAGE.md so its body matches v32 and v33. The main agent then checked its output against the evidence files and the code and found seven errors (listed in CHANGELOG v33), which it corrected. As in v30, the agent saves work, but its output must be checked.

## Generated art: the agent writes code that draws

All 25 art files in `public/art/` (six ghosts, five backdrops, three props, six icons) were made
by the Kiro agent writing seeded Python generators in `tools/art/`, not by an image model and not
from stock art. The loop for each asset:

1. The agent writes or changes the generator, runs it, and renders a PNG with headless Chrome (`tools/art/render.sh`).
2. The agent looks at the image itself (it can read PNGs), names the defects, and fixes the code. Each asset had at least three rounds; the lane backdrop had five.
3. The agent builds a review PDF (new art next to the concept sketch, honest notes on what is still weak) and the owner approves or asks for changes.

Examples of defects the agent caught in its own renders: a tower finial that read as a cross
(removed, because the steering rules forbid religious symbols), stone joints that read as twigs,
window tracery that stuck out past the glass, a review page whose icon row wrapped.
Because the generators are seeded, `bash tools/art/build.sh` rebuilds every file byte for byte;
this was checked when the scripts moved to `tools/art/` in v8 (24 of 25 files identical, and
one, the manor backdrop, came out 18 bytes smaller with no visible difference side by side.
The likely cause is a shared helper edited after that file was approved; this was not proven). Different models were used per stage: Claude Opus for ghosts and props,
Kimi K3 for the backdrops.

## MCP and Kiro powers

**MCP (v10): Chrome DevTools MCP**, configured in `.kiro/settings/mcp.json`. Why: the agent could
take still screenshots but could not run the game in a real browser or time it. The owner chose this
server over Playwright MCP because it can also measure performance.

- Pinned to `chrome-devtools-mcp@1.13.0` (Apache-2.0), started with `npx`. Development only; not in `package.json`.
- Privacy settings: `--isolated` (throwaway Chrome profile, the owner's accounts are never touched),
  `--no-usage-statistics` and `CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS=1` (Google's tool statistics are on
  by default), `--no-performance-crux` (do not send URLs to Google's CrUX API). Not headless, so frame
  times come from the real GPU.
- The agent was not allowed to write `.kiro/settings/` (a Kiro safety rule), so the owner created the file himself.
- First real use: the Kiro CLI (`claude-haiku-5.5`, trusting only `fs_read` and `@chrome-devtools`) opened
  four rooms with `?room=` and ran a timing script in the page. Result: 60 fps (the display cap) in
  every room, no console errors. Prompt: `tools/perf/fps-prompt.txt`. Transcript: `docs/evidence/kiro-cli-mcp-fps.txt`.
- Credits: screenshots and performance traces were forbidden in the prompt, because their output is large.
- Problems: on the first run the page closed after the first navigation and the CLI reopened it; the
  model's table was checked against the raw tool results of a second run (stream-json output), and they agree.

**v30 and v31, the IDE agent drives the MCP directly:** `new_page`, `navigate_page`, `take_screenshot`,
`list_console_messages` and `evaluate_script` on the production build (`vite preview`), with testing aids in
the address (`?hall=1&auto=1&light=1&power=2&show=1`). It was used to judge the look of the pontianak: the
first, procedural figure looked like a robot to the owner, so it was replaced with the approved art and
checked again. In v31 `evaluate_script` read the resource timings to prove that `manifest.json` and the art
load with status 200, and the console check found only a favicon 404. Limit: `take_screenshot` with
`filePath` was refused ("not within any of the configured workspace roots"), so image files were made with
headless Chrome. Record: [`v31/mcp-chrome-devtools-v31.txt`](evidence/v31/mcp-chrome-devtools-v31.txt).

**v32:** Chrome DevTools MCP was used in the IDE to verify the pontianak's new look (open mouth, electric rope, hand poses, jointed arms in two poses). It checked the approved art (the layered arms at rest alongside the main art) and confirmed all 13 pontianak art files and `manifest.json` load with status 200. The browser could not open a file in `/tmp` (ERR_FILE_NOT_FOUND), so temporary test pages were served by vite preview instead. After a tab closed, some calls returned "No page found"; a fresh page fixed it. Saving a screenshot with `filePath` was refused again, so the image files were made with headless Chrome at the same URLs. Record: [`v32/mcp-chrome-devtools-v32.txt`](evidence/v32/mcp-chrome-devtools-v32.txt).

**Kiro powers:** not used. We did not find a need for one, and adding one only for the list would not be honest.

## Property-based testing (fast-check)

Used for: sanity range, manor solvability, ghost moves, determinism by seed, inventory duplicates,
conservation of items, "finished runs never change" under random action sequences, and (v2) walking
and collision: the player always stays on walkable floor and changes room only through an open doorway.

**v32:** New properties in `src/game/pack.test.ts` for the three pontianak pack: (1) never two attackers, (2) attacks at least ATTACK_GAP_MIN (6 s) apart under random inputs, (3) a simple player (power 3; the beam goes to the one tied by the rope, else the attacker, else a weak one, else the nearest seen one; it walks to a weak one and throws the rope) captures all three for any seed within 600 s of game time (no soft lock); the same random-input property also keeps sanity in 0..100 and every position finite, and (4) each one's wake time is in her own role's wake window for any seed. These passed on their first run. PBT has not yet found a bug that unit tests missed; its value here is confidence that the owner's fairness rules ("only one attacks at a time", "always possible to capture all") hold over thousands of random states and inputs, not a few hand-chosen ones.

**v34:** New properties for the toyol (asleep until two pontianak are caught; never two attackers with all five rows in play; battery in range and the light never out for longer than a bound; no soft lock for a player who only uses the light, and for one who uses sweets and the rope). The light-only property failed on its first two runs. The first failure was a real balance finding: the simulated player lost all its sanity to the second toyol, so the toyol were made easier to weaken (1.8 times) and half as frightening in the sanity drain. The second was a bug in the test's simulated player (it kept aiming at a ghost that had already turned to dust).
Did it catch bugs the unit tests would miss? **Not so far.** The one failing test in this build was
a mistake in a scripted test, not in the rules, and the v2 walking property passed on its first
run. The property tests did give confidence that the invariants hold over random inputs. We will
update this section if PBT finds a real bug later.

## Working process

- Per-task log in `docs/kiro-log.md`: what was asked, files changed, what was hard, what the agent disagreed with.
- Every change gets a whole version number and a changelog entry; documents are updated in the same pass.
- Models: a stronger model for building features, a small model for documentation work.
- Rules that must survive a change of model: the owner's standing rules live in a private user-level steering file (`~/.kiro/steering/owner-rules.md`, not in the repository). It is injected at the start of each session, so it applies to any model. Whether a model follows it is not guaranteed.
- Release flow (v17): bump the version, update the documents, make the zip with the owner's `release.sh` as the last edit, then the owner's `git-update.sh` commits and tags from that zip (never from the working folder, and never with `owner/`). The scripts are owner-only and are not in the repository.
- `npm run check:submission` checks the Kiroween rules that a script can check.
- A lesson from the log: several interrupted turns lost edits without a warning, so files are re-read before trusting an earlier message.

## Gaps to close before submitting

- `protect-steering` has worked live since v28 (blocked and let through on demand). v32 has evidence. No gap.
- `test-game-logic-on-save` now has evidence in v33: runs the full suite when src/game/ is saved. No gap.
- `post-task-checks` and `post-task-docs`: still fire only when a spec task is started from the IDE task list (PostTaskExec). The agent works in chat and cannot press the button. To prove them, the owner opens .kiro/specs/qubro-ghost-hunter/tasks.md, starts a task, and watches the results.json file. Currently no way to prove it without a manual step from the owner.
- Do not describe features that were not used.
- **v30 and v31:** protect-steering ran on every tool call (log) and blocked a live probe in v31. The three other hooks still had no evidence of firing.
- **v28, protect-steering works live:** After the owner restarted the laptop, the IDE ran the hook: `$TMPDIR/qubro-protect-steering.log` now has a line for every tool call (first lines 14:31 on 2026-11-23), and a shell command that only searched `.kiro/steering/product.md` was **blocked** with the BLOCKED message (exit 2). The owner then ran `touch owner/steering-unlock` himself (15:36) and the `str_replace` on `product.md` went through. **Correction of v25:** the v25 result ('does not work') was wrong for the IDE after a restart; the likely cause is that the IDE had not loaded the v20 hook into the running agent before the restart. protect-steering now works live, for both shell and file-writing tools.
- **v32 and v33:** protect-steering and test-game-logic-on-save are now proven live. The two post-task hooks remain untestable from chat.
- **v34:** still open for the two post-task hooks: task E4 in tasks.md is ready for the owner to start from the IDE.
