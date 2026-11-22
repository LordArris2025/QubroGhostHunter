# User guide

For judges and players. Status: describes the build as of v21 (2026-11-22). v21 (task 9) added `E` interaction. v19 (task 8) added the game flow: title, pause, lose and win screens, restart, the phone battery, a text status and walk-over pickup. Features that are not
built yet are marked **Planned**; the honest status of the whole project is in [JUDGES.md](../JUDGES.md).

## 1. Two-minute path

1. Open the live game from [JUDGES.md](../JUDGES.md) in desktop Chrome, Edge or Firefox. No login, no install.
2. Click Start on the title screen; the mouse is captured.
3. Walk with `W A S D`, look with the mouse, press `F` for the phone light, press `Esc` to pause.
4. Read [ARCHITECTURE.md](ARCHITECTURE.md) for how the rules work, and [KIRO_USAGE.md](KIRO_USAGE.md) for how Kiro was used.

## 2. Controls

| Input | Action |
|---|---|
| Start (title) or click (paused) | Start, or continue, and capture the mouse |
| Mouse | Look around |
| `W A S D` | Walk |
| `F` | Phone light on or off (it uses the battery) |
| `Esc` | Pause (releases the mouse; game time stops) |

| `E` | Pick up an item, read a note, try a locked door (look at it, within about two metres); close a note |

**Planned (new design, v11 spec):** `E` also captures, `Q` banish, `1` `2` `3` gadgets, `Tab` Field Guide,
`M` mute, `Esc` pause and settings. The full list is in the design, section 9.

## 3. Goal

**Planned (new design):** after a prologue outside, catch the toyol in the kitchen to get back your iron nail,
then calm the pontianak in the attic: shine your phone light on her and capture her in a bottle sealed with the nail.

**Built today (placeholder rules):** look at an item and press `E`: the nail in the kitchen, the attic key in the bathroom (via the library). Notes lie in six rooms and tell the folklore rules; press `E` to read, click or `E` to put them down (game time stops while you read). Then enter the attic holding the iron nail (a placeholder ending until the pontianak finale). Darkness and the ghost drain your sanity. At 0 sanity, or if the ghost catches you
while it hunts, you lose. The exact rules are in [ARCHITECTURE.md](ARCHITECTURE.md) section 4.

## 4. What is playable today

You can play a short run from the title screen to the placeholder win or a loss. The phone light (`F`) uses a battery of about two minutes and recharges when off; at 0 it stays off until 15 percent. Candles in a room spare your sanity in the dark. The bottom line of the screen shows room, light, battery, sanity, bottles and items. After a win or a loss, press the button to start again without reloading. You can walk through the whole manor: seven rooms (foyer, library, bathroom, kitchen, cellar, ballroom,
attic) with walls you cannot pass and two doors that stay shut. Crossing a doorway updates the room
in the status line. It is dark and foggy on purpose: your phone light (`F`) is the main light, with a few
flickering candles and faint moonlight. Look for faceless portraits, bookshelves, moonlit windows and a slipped chandelier.

Not built yet: the styled phone HUD and handwriting font, the prologue, the real ghosts and the finale. To try the locked doors quickly, add `?items=all` to the
address; you then start holding every item and the doors open as you walk up to them (the attic then ends the run at once, because it is the placeholder win).
If the house is too dark or too bright on your screen, add `?light=1.5` (brighter) or `?light=0.7`
(darker) to the address.

Other optional address switches, for looking at a room quickly or taking screenshots:

| Switch | Effect |
|---|---|
| `?room=ballroom` | Start in the middle of that room (foyer, library, bathroom, kitchen, cellar, ballroom, attic) |
| `?yaw=90` | Start looking that way, in degrees: 0 is north, 90 is west, 180 is south, 270 is east |
| `?pitch=-10` | Start looking up or down, in degrees |
| `?skip=1` | No title screen: the run starts at once |
| `?clean=1` | Hide the on-screen text and the title |
| `?items=all` | Start holding every item |
| `?light=1.5` | Scale all light |

Combine them with `&`, for example `?room=cellar&yaw=0&clean=1`.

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
