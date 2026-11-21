# How Kiro was used

Write-up for the Kiroween 2026 submission form. It follows the questions in the rules.
It states what was used and what was not. Update it after every task (see
[kiro-log.md](kiro-log.md) for the raw per-task record).

Status: 2026-11-21, after tasks 1, 2, 2b, 2c and 3.

## Which Kiro apps

Kiro IDE only. The CLI, Web and Crew were not tried.

## Spec-driven development

The spec lives in `.kiro/specs/qubro-ghost-hunter/`:

- `requirements.md`: EARS requirements (R1 to R10), each testable.
- `design.md`: architecture, manor graph, ghost and sanity rules, test strategy.
- `tasks.md`: ordered tasks (1, 2, 2b, 2c, 3 to 15, optional 16, 17) that reference requirements.

How it helped: the pure-logic modules were written against the requirements, and the
property tests check the same rules. Writing the rules first exposed one mismatch (the design
said sanity restores when the ghost is not in the room, the requirement said it drains when
adjacent). It was fixed in the design before more code was built on it.
Comparison with vibe coding: not measured. We did not build the same feature both ways.

## Steering docs

`.kiro/steering/` has four files: `product.md`, `tech.md`, `structure.md`,
`style-and-atmosphere.md`. They are always included. Strategy that mattered most: rules that
can be checked. `tech.md` says `src/game/` must stay pure, and ESLint enforces it, so the
rule is not only advice to the agent. `tech.md` also says to ask before adding a dependency
and not to edit steering without asking.

## Property-based testing (fast-check)

Used for: sanity range, manor solvability, ghost moves, determinism by seed, inventory
duplicates, conservation of items and "finished runs never change" under random action
sequences.
Did it catch bugs the unit tests would miss? **Not so far.** The one failing test in this
build was a mistake in a scripted test, not in the rules. The property tests did give
confidence that the invariants hold over random inputs. The v2 walking and collision property
(the player always stays on walkable floor and changes room only through an open doorway) also
passed on its first run, so it has not found a bug either. We will update this section if PBT
finds a real bug later.

## Agent hooks

Not used yet.

## Custom agents, MCP, Kiro powers

Not used yet. Sub-agents (context gatherer and others) were not needed for this size of code.

## Kiro as a working process

- Per-task log in `docs/kiro-log.md`: what was asked, files changed, what was hard, what the
  agent disagreed with.
- Documentation (architecture, compliance, judges page, changelog) is updated with each change.
- `npm run check:submission` checks the Kiroween rules that can be checked by script.

## Gaps to close before submitting

Decide whether to add one or two real uses of hooks, MCP or powers. Only add them if they
help the build. Do not describe features that were not used.
