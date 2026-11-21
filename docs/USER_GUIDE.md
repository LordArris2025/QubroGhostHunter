# User guide

Status: describes the build as of v0.4.0. Features not built yet are marked **Planned**.

## 1. Run it

Online: open the live link from [JUDGES.md](../JUDGES.md) in a desktop browser.

Locally:

```sh
npm install      # once
./run.sh         # stops any old server of this project, then starts Vite
```

Open http://localhost:5173/QubroGhostHunter/. Stop with `./run.sh stop`.
Other commands: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
Backup zip of the current version: `./release.sh`. Commit, tag and push: `./git-update.sh`
(see CHANGELOG.md for the versioning rule).

## 2. Controls

| Input | Action |
|---|---|
| Click the game | Capture the mouse and start |
| Mouse | Look around |
| `W A S D` | Walk |
| `Esc` | Release the mouse |

**Planned:** flashlight toggle, pick up and use (task 8), phone HUD (task 9), notes (task 10),
pause and settings (task 13).

## 3. Goal

Find the lantern and the keys, open the locked doors, take the talisman from the attic and
return to the foyer. Darkness and the ghost drain your sanity. At 0 sanity, or if the ghost
catches you while it hunts, you lose. See [ARCHITECTURE.md](ARCHITECTURE.md) section 4 for
the exact rules.

## 4. What is playable today

The game rules exist and are tested, but they are not connected to the 3D view yet.
Today you can walk around a dark foggy test space with a few pillars. The full loop arrives
with tasks 4 to 12.

## 5. Troubleshooting

| Problem | Fix |
|---|---|
| Blank page at `localhost:5173/` | Use the full address with `/QubroGhostHunter/` |
| Mouse does not look around | Click the game first. Press `Esc` and click again if it was released |
| Port 5173 busy | Run `./run.sh stop`, then `./run.sh` |
| Server did not start | Read `.dev-server.log` |
