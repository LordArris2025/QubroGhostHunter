# v36 evidence: post-task hooks (task E4)

## How the check was started

- Task **E4** in `.kiro/specs/qubro-ghost-hunter/tasks.md` was started by the owner from the
  IDE task list (task E3 asked him to do this). The task shows as in progress (`[-]`).
- The agent began work on 2026-11-26 at 11:04:30 (+08), the time from `date` in the first
  shell call. Env `UltraHunter2026` was confirmed on every shell call.

## Hook definitions (read, not edited)

| File | Trigger | Action | What it should do |
|---|---|---|---|
| `.kiro/hooks/post-task-checks.json` | `PostTaskExec` | command: `npm run -s typecheck && npm run -s lint && npm test --silent` (timeout 180 s) | Run the CI checks once a spec task is completed |
| `.kiro/hooks/post-task-docs.json` | `PostTaskExec` | agent prompt | Remind the agent of the "Definition of done": version bump, CHANGELOG entry, every affected document, `check:submission`, backup zip last |

Both fire on **completion** of the task, not on its start.

## Observed before completion

- No hook output (no HOOK_INSTRUCTION block) reached the agent when the task was started.
  This is expected: neither hook has a pre-task trigger.
- The agent ran typecheck, lint, tests and `check:submission` itself as part of the
  definition of done; those runs are the agent's own, not the hooks'.

## Observed on completion

Task E4 was marked completed via the task tool on 2026-11-26 (after the sub-agent finished).

- **`post-task-docs`** (PostTaskExec, prompt hook): **FIRED.** The orchestrator received a HOOK_INSTRUCTION block with the Definition-of-done reminder text: version bump, CHANGELOG entry, update docs, check:submission, backup zip last, English, do not edit steering.
  - Payload: `hook_event_name` "PostTaskExec", `session_id` "sess_2c804e90-add2-419f-9ed7-8df2d4124092", `task_success` true, `spec_name` "/.kiro/specs/qubro-ghost-hunter/tasks.md".
  
- **`post-task-checks`** (PostTaskExec, command hook running typecheck, lint, test): **NO output or result reached the orchestrator.** The hook may have run; this session provides no proof. Whether it ran is not proven by this record; the owner may check the Kiro hook log/output panel.

Earlier the sub-agent ran `npm run typecheck`, `npm run lint`, `npm test` manually:
- First run: 1 flaky failure (1/198 tests).
- Second and third runs: clean, all pass.
- Ran `npm run check:submission`: 25 pass, 3 warn, 0 fail.

## Main agent's check afterwards (chat session, 2026-11-26 11:14 +08)
The text above was written by the E4 session itself. The main agent then checked the record from outside:
- Kiro IDE log (`Kiro Logs.log`): `[TaskUpdate] singleUpdate` for E4 at **11:03:56.334** (started, `[-]`) and at
  **11:06:41.093** (completed, `[x]`). `tasks.meta.json` has the same two times (1795662236154, 1795662401033 ms).
- Vitest's own run record (`node_modules/.vite/vitest/<hash>/results.json`, `lastRun`): a full run of all 16 test
  files started at **11:06:46.011**, 4.9 s after the completion. That gap fits `post-task-checks`, which runs
  typecheck and lint first, then `npm test`.
- The E4 session's own terminal commands (Kiro log, "[Terminal] Executing command"): 11:05:25 (typecheck, lint, tests),
  11:05:45 and 11:06:00 (`npm test`), then nothing until 11:08:36. No command of that session was running at 11:06:46,
  and the main agent ran no command between 10:39:34 and 11:04:27 or after (guard log). No Vitest process from
  another source (only the owner's IDE; no watch mode).
**Result:**
- `post-task-docs`: fired on completion (the E4 session received its HOOK_INSTRUCTION block, payload above).
- `post-task-checks`: **fired on completion**, proven by the run record: a full test run at 11:06:46.011 that no agent
  command started. Its typecheck and lint output and the run's pass or fail are not visible to the agents.
Side effect: the E4 session followed the post-task-docs reminder and added a v36 CHANGELOG entry saying "No game change",
which was wrong (v36 also has the levels, the orang minyak and life). The main agent rewrote that entry.
