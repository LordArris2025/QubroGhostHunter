# Qubro Ghost Hunter

**Live game:** https://lordarris2025.github.io/QubroGhostHunter/ · **Demo video:** ADD_YOUTUBE_URL_HERE · **For judges:** [JUDGES.md](JUDGES.md)

A first-person haunted manor in the browser, built for **Kiroween 2026** (category: Costume Contest).
The main feature is the design: fog, light, synthesized sound, and a cold phone-style HUD set against
warm handwritten notes.

Built with Kiro, Three.js, Vite, TypeScript and the Web Audio API. Static site, no backend, no data collected.

## Status (2026-11-21, version v4)

Early. Done: pure game logic with 56 tests, and a walkable manor in Three.js (seven rooms with their own
heights and surfaces, collision, locked doors) lit by a flashlight (`F`), candles and moonlight. Planned: echoing 3D sound, phone HUD, handwritten notes
(see [tasks.md](.kiro/specs/qubro-ghost-hunter/tasks.md)). The documents say clearly what exists and what is planned.

## Run

```sh
npm install
./run.sh          # stops any old server, starts Vite, opens the game in Chrome (or your default browser)
./run.sh --no-open # same, without opening a browser
./run.sh stop     # stop only
```

The browser opens by itself. The address is http://localhost:5173/QubroGhostHunter/ (the base path is required). Click the game, move with
`W A S D`, look with the mouse, `Esc` releases the mouse.

Other commands: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run check:submission`.

## Documentation

| Document | What it covers |
|---|---|
| [JUDGES.md](JUDGES.md) | One page for judges: links, criteria, honest status |
| [COMPLIANCE.md](COMPLIANCE.md) | Kiroween 2026 rule to evidence table and pre-submit checklist |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Modules, manor, game rules, rendering, build and deploy |
| [docs/USER_GUIDE.md](docs/USER_GUIDE.md) | How to run and play |
| [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) | How Kiro was used |
| [docs/kiro-log.md](docs/kiro-log.md) | Per-task log |
| [docs/DEVPOST_SUBMISSION.md](docs/DEVPOST_SUBMISSION.md) | Draft of the Devpost text |
| [PRIVACY.md](PRIVACY.md) | Data handling |
| [CREDITS.md](CREDITS.md) | Libraries, assets, licenses |
| [CHANGELOG.md](CHANGELOG.md) | Version history |

Full index: [docs/README.md](docs/README.md). Steering docs and the spec are in [.kiro/](.kiro/).

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml` (typecheck, lint, test, build, publish).
Enable Pages once: repository Settings, Pages, Source: GitHub Actions. Keep the site online until judging ends.

## License

[MIT](LICENSE) (OSI-approved). Libraries and their licenses are in [CREDITS.md](CREDITS.md).
