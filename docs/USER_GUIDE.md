# User guide

For judges and players. Status: describes the build as of v24 (2026-11-23). v22 is phase 1: the walk outside the manor. The interior game of v19 to v21 is not loaded; its notes at the end of this page are history. v19 (task 8) added the game flow: title, pause, lose and win screens, restart, the phone battery, a text status and walk-over pickup. Features that are not
built yet are marked **Planned**; the honest status of the whole project is in [JUDGES.md](../JUDGES.md).

## 1. Two-minute path
1. Open the live game from [JUDGES.md](../JUDGES.md) in desktop Chrome, Edge or Firefox. No login, no install. Put on headphones.
2. Click **Start** (this also starts the sound). The mouse is captured.
3. Walk up the lane with `W`, look with the mouse, press `F` for the flashlight. Your left hand holds a ghost tracker. A glowing ? button floats at your right: turn a little, touch it with the ray and click for help.
4. Walk through the gate to the front door. Press `E` to push it open. The game ends there (phase 1).
5. Read [ARCHITECTURE.md](ARCHITECTURE.md) for how it works and [KIRO_USAGE.md](KIRO_USAGE.md) for how Kiro was used.
## 2. Controls
| Input | Action |
|---|---|
| Start button (title) or click (paused) | Start or continue, and capture the mouse |
| Mouse | Look around |
| `W A S D` | Walk |
| `F` | Flashlight on or off (right hand) |
| `R` | Ray pointer on or off (from the flashlight tip); aim it at the glowing ? sign and click for help |
| `H` | Help |
| `E` | Push the front door (near it) |
| `M` | Sound on or off |
| `Esc` | Pause (releases the mouse; the walk and its sounds stop) |
## 3. Goal
Phase 1 has no enemy and no way to lose. The goal is to reach the door, feel the place, and push it open. The inside of the manor, the ghosts as threats, the gadgets and the real goal are phase 2, designed by the owner.
## 4. What is playable today
A walk of about 30 to 60 seconds (66 metres at walking pace; the length is not tuned yet) in a graveyard lane at night: fog, a full moon, iron fences, leaning gravestones, kemboja and banana trees, an
iron gate with one leaf open, red eyes in the bushes, fog blown across the lane, and a ruined gothic manor: broken windows, boards and hanging shutters, holes in the roof, no light inside, the front door shut. You
hear wind, insects, an owl, a far dog that stops barking at once, a very faint cry, the gate creaking, a small giggle by the door, running feet and then silence. A caption at the bottom
says what you hear, for players who cannot hear it. Address switches, for looking and screenshots:
| Switch | Effect |
|---|---|
| `?skip=1` | No title screen |
| `?z=10` | Start at that place on the lane (44 is the start, 0 the gate, -17 by the door) |
| `?yaw=90` | Start looking that way, in degrees (0 is north, towards the manor) |
| `?clean=1` | Hide all text and the hands, no title |
The interior game of v19 to v21 (rooms, battery, sanity, notes) is not loaded; see [ARCHITECTURE.md](ARCHITECTURE.md) section 0.
## 5. Run it from source

Requirements: Node.js 20 or newer.

```sh
npm install
npm run dev
```

Open the address that Vite prints. Because the site is built for GitHub Pages, it is served under
`/QubroGhostHunter/`, so the address is http://localhost:5173/QubroGhostHunter/.
There is also `./run.sh`, which starts the dev server in the background and opens the game in
Chrome (or the default browser if Chrome is not installed). Use `./run.sh --no-open` to skip the
browser and `./run.sh stop` to stop the server.

## 6. Verify the project

| Command | What it checks |
|---|---|
| `npm run typecheck` | TypeScript strict mode |
| `npm run lint` | ESLint, including the rule that `src/game/` stays free of Three.js and the DOM |
| `npm test` | 61 unit and property-based tests |
| `npm run build` | Production build into `dist/` |
| `npm run check:submission` | Kiroween 2026 rules that a script can check (see [COMPLIANCE.md](../COMPLIANCE.md)) |
| `bash tools/art/build.sh` | Rebuilds every file in `public/art/` from its seeded generator (byte for byte) |
| `bash tools/hooks/test-protect-steering.sh` | The Kiro hook that guards the steering docs, with simulated input |

## 7. Troubleshooting

| Problem | Fix |
|---|---|
| Blank page at `localhost:5173/` | Use the full address with `/QubroGhostHunter/` |
| Mouse does not look around | Click the game first. Press `Esc` and click again if it was released |
| Port 5173 busy | `./run.sh stop`, then start again |
| Server did not start | Read `.dev-server.log` |
- v26: after the front door you enter the dark hall (phase 2, no ghost yet). `E` or a ray click reads the old notebook. Code: `src/game/hall.ts`, `src/render/hall*.ts`.
- v27: flashlight power with `1`, `2`, `3` (3 is brightest and widest); `P` shows a floating panel with FPS, CPU (the game's main-thread share) and GPU (drawing time, where the browser allows it).
