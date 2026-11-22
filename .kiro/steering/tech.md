# Tech

## Stack

- Three.js (rendering), Vite (build/dev), TypeScript (strict), Web Audio API (synthesized sound).
- Vitest for unit tests, fast-check for property tests.
- ESLint (flat config) with typescript-eslint.
- Deploy: GitHub Actions to GitHub Pages. Vite `base` is `/QubroGhostHunter/`.
- Development tools only (not game dependencies): Kiro CLI, Chrome DevTools MCP
  (`.kiro/settings/mcp.json`), Python standard library for `tools/art/`.

## Rules

- Ask the user before adding any dependency.
- Do not modify these steering docs without asking the user first.
- No backend, no network calls at runtime. Art is loaded from `public/art/` on the same site.
- TypeScript `strict` stays on. No `any` without a comment explaining why.
- `src/game/` is pure logic: no Three.js, no DOM, no Web Audio, no `Math.random`
  (use the seeded RNG in `rng.ts`). ESLint enforces the import and global bans.
- Game rules (capture conditions, battery, sanity, score, ghost behaviour) live in `src/game/`
  with tests. Render, audio and UI only show state and send actions.
- Keep mechanics simple: no rule may leave the run unwinnable (soft lock). Add a test for it.
- Keep `.kiro/` committed. Never add it to `.gitignore`.

## Commands

- `npm run typecheck`, `npm run lint`, `npm test` (single run), `npm run build`,
  `npm run check:submission`.
- Do not run `npm run dev` from the agent. The user runs the dev server (`./run.sh`).

## Process

- Follow the "Definition of done" in `tasks.md` after every change.
- After every spec task, append an entry to `docs/kiro-log.md`.
- The game must stay playable after every task.
- Rewrite at most two modules per pass.
