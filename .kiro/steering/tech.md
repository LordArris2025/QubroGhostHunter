# Tech

## Stack
- Three.js (rendering), Vite (build/dev), TypeScript (strict), Web Audio API (synthesized sound).
- Vitest for unit tests, fast-check for property tests.
- ESLint (flat config) with typescript-eslint.
- Deploy: GitHub Actions to GitHub Pages. Vite `base` is `/QubroGhostHunter/`.

## Rules
- Ask the user before adding any dependency.
- Do not modify these steering docs without asking the user first.
- No backend, no network calls at runtime.
- TypeScript `strict` stays on. No `any` without a comment explaining why.
- `src/game/` is pure logic: no Three.js, no DOM, no Web Audio, no `Math.random`
  (use the seeded RNG in `rng.ts`). ESLint enforces the import and global bans.
- Keep `.kiro/` committed. Never add it to `.gitignore`.

## Commands
- `npm run typecheck`, `npm run lint`, `npm test` (single run), `npm run build`.
- Do not run `npm run dev` from the agent. The user runs the dev server.

## Process
- After every spec task, append an entry to `docs/kiro-log.md`.
- Rewrite at most two modules per pass.
