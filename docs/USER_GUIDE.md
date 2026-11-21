# User guide

For judges and players. Status: describes the build as of v1 (2026-11-21). Features that are not
built yet are marked **Planned**; the honest status of the whole project is in [JUDGES.md](../JUDGES.md).

## 1. Two-minute path

1. Open the live game from [JUDGES.md](../JUDGES.md) in desktop Chrome, Edge or Firefox. No login, no install.
2. Click the game to capture the mouse.
3. Walk with `W A S D`, look with the mouse, press `Esc` to release the mouse.
4. Read [ARCHITECTURE.md](ARCHITECTURE.md) for how the rules work, and [KIRO_USAGE.md](KIRO_USAGE.md) for how Kiro was used.

## 2. Controls

| Input | Action |
|---|---|
| Click the game | Capture the mouse and start |
| Mouse | Look around |
| `W A S D` | Walk |
| `Esc` | Release the mouse |

**Planned:** flashlight toggle, pick up and use (task 8), phone HUD (task 9), handwritten notes
(task 10), pause and settings (task 13).

## 3. Goal

Find the lantern and the keys, open the locked doors, take the talisman from the attic and return
to the foyer. Darkness and the ghost drain your sanity. At 0 sanity, or if the ghost catches you
while it hunts, you lose. The exact rules are in [ARCHITECTURE.md](ARCHITECTURE.md) section 4.

## 4. What is playable today

The game rules exist and are tested, but they are not connected to the 3D view yet. Today you can
walk around a dark, foggy test space with a few pillars. The full loop arrives with tasks 4 to 12.

## 5. Run it from source

Requirements: Node.js 20 or newer.

```sh
npm install
npm run dev
```

Open the address that Vite prints. Because the site is built for GitHub Pages, it is served under
`/QubroGhostHunter/`, so the address is http://localhost:5173/QubroGhostHunter/.
There is also `./run.sh` (starts the dev server in the background) and `./run.sh stop`.

## 6. Verify the project

| Command | What it checks |
|---|---|
| `npm run typecheck` | TypeScript strict mode |
| `npm run lint` | ESLint, including the rule that `src/game/` stays free of Three.js and the DOM |
| `npm test` | 44 unit and property-based tests |
| `npm run build` | Production build into `dist/` |
| `npm run check:submission` | Kiroween 2026 rules that a script can check (see [COMPLIANCE.md](../COMPLIANCE.md)) |

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| Blank page at `localhost:5173/` | Use the full address with `/QubroGhostHunter/` |
| Mouse does not look around | Click the game first. Press `Esc` and click again if it was released |
| Port 5173 busy | `./run.sh stop`, then start again |
| Server did not start | Read `.dev-server.log` |
