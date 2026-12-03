# Qubro Ghost Hunter
**Live game:** https://lordarris2025.github.io/QubroGhostHunter/ · **Demo video:** https://youtu.be/1dQL-_obL3k · **For judges:** [JUDGES.md](JUDGES.md) (a two-minute summary by judging criterion at the top)

Built for **Kiroween 2026** (category: Costume Contest) with Kiro, Three.js, Vite, TypeScript and the Web Audio API. Static site, no backend, no data collected.

## What it is (v62)
A short first-person horror game in the browser, built on Malaysian folklore. You walk from a kampung graveyard lane into a ruined colonial manor and catch its ghosts (pontianak, toyol, orang minyak) with a flashlight and an electric rope.

**Who it is for.** For players who want a scare of a few minutes with no install or login, and for players who have never met these ghosts outside Southeast Asia. It is entertainment with a cultural side, not a productivity tool.

**How you play.** Light is your only tool: `F` switches the flashlight on, `1 2 3` set its power. A ghost in the beam grows weak; then `Q` throws the electric rope, and holding the beam on it pulls it into a bottle (100 points), or power 3 held on it turns it to dust (50 points). Choose a level after the front door: level 1 is two pontianak, then two toyol; level 2 adds a third pontianak and two orang minyak; level 3 is faster. The next ghosts come early: the toyol once two pontianak are caught, the orang minyak once one toyol is caught. Only one ghost attacks at a time. Sweets (`G`) lure a toyol. You lose when your life or your sanity reaches 0. `Esc` opens Resume, Restart and Quit to title.

**Why the haunting helps.** The spooky cues are also the feedback: the room goes silent 2.2 s before every attack; the pontianak's cry is inverted as in folklore (faint means near); glowing eyes show a ghost before its body; the tracker in your left hand rises when one is close; every sound that matters has a caption that names its side; a strike shows a soft red edge, "[you are hurt]" and the life bar's number.

**What it is made of.** Every sound is synthesized in the browser (no audio files). All 59 art files in `public/art/` are SVG drawn by our own seeded Python generators in [`tools/art/`](tools/art/) (`bash tools/art/build.sh` rebuilds them byte for byte); the ghosts are cut into jointed layers placed by the anchors in `public/art/manifest.json` and animated by `src/render/`. The 3D world (the Malay graves, the front yard with its rusted car, stable and fountain, the manor) is modelled in code at runtime, with no model or texture files. The game rules are pure TypeScript in `src/game/` with 207 tests, including property-based tests. How Kiro was used, with proof: [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md#evidence-at-a-glance).

**Not in the game (yet):** penanggal, jiangshi and hantu air have finished art in `public/art/` but no gameplay; the phone Field Guide, the iron nail and the score rank are planned. Plan: [tasks.md](.kiro/specs/qubro-ghost-hunter/tasks.md). Version history: [CHANGELOG.md](CHANGELOG.md).

## The ghosts you meet
Pictures from the game and its art (all our own). What each ghost is in folklore, then what it does here; our own inventions are marked.

<table>
<tr>
<td align="center"><img src="docs/ghosts/pontianak.png" width="190" alt="The pontianak in the dark hall: a woman in a white gown, long black hair, red eyes, kemboja flowers in her hair, one arm reaching out"><br><b>Pontianak</b></td>
<td align="center"><img src="docs/ghosts/pontianak-over-the-roof.png" width="190" alt="Outside: the pale pontianak passes the full moon beside the manor's tower"><br><b>Pontianak, outside</b></td>
<td align="center"><img src="docs/ghosts/toyol.png" width="190" alt="The toyol: small, green and bald, pointed ears, glowing yellow eyes, jagged teeth, crouching"><br><b>Toyol</b></td>
<td align="center"><img src="docs/ghosts/orang-minyak.png" width="190" alt="The orang minyak in the hall: a black, glistening oily man with red eyes, spread like a spider on the wall in the flashlight beam"><br><b>Orang minyak</b></td>
</tr>
</table>

| Ghost | In folklore | In this game |
|---|---|---|
| **Pontianak** | The spirit of a woman in a white gown with long black hair. Her cry is inverted: faint when she is near, loud when she is far. | Two or three hunt the hall at once: one on the ceiling, one on the chandelier, and at level 2 and 3 one on the floor. Red eyes in the dark; up close her mouth gapes with fangs. Outside, a pale one passes the moon over the roof. The tongue, the rope and the roles are our inventions. |
| **Toyol** | A small creature that steals, and loves sweets and toys. | Two come out once two pontianak are caught. They play tricks, never force: they steal battery, flick your light off, tug at your legs and giggle behind you (our inventions). Sweets (`G`) lure one to stop and eat. |
| **Orang minyak** | An oily man who slips out of every grip. | Two hunt at level 2 and 3, once one toyol is caught. They crawl over the walls like spiders and slide over the boards to grab you (our invention). |
| **Anak pontianak, the good ghost** | Not from folklore: she is our own invention. | On the graveyard lane, the pontianak's daughter drifts once across your path, see-through, in a white baju kurung with her mother's long hair. She drops a notebook that warns you not to go in, and the phone labels her "Good ghost (hantu yang baik)". She never attacks and cannot be caught (v53). |

Every ghost is caught the same way: weaken it in the flashlight beam, then the electric rope pulls it into a bottle, or bright light turns it to dust.

## Run

Requirements: Node.js 20 or newer (CI uses 22) and a desktop browser with WebGL 2 (tested in Chrome). Python 3 only if you rebuild the art. How it is built: [system diagram](docs/ARCHITECTURE.md#system-overview).

```sh
npm install
./run.sh          # stops any old server, starts Vite, opens the game in Chrome (or your default browser)
./run.sh --no-open # same, without opening a browser
./run.sh stop     # stop only
```

The browser opens by itself. The address is http://localhost:5173/QubroGhostHunter/ (the base path is required). Click Start, walk with
`W A S D`, look with the mouse, `F` flashlight, `1 2 3` power, `Q` rope, `G` sweets, `E` push the door or read, `R` ray pointer, `H` help, `M` sound, `L` low-flash, `P` performance panel, `Esc` pause menu. Headphones help.

Content note: horror, sudden (volume-limited) screams, and a flashlight that flickers in some scares. Press `L` for low-flash mode, which stops the flicker (the OS reduced-motion setting stops it too), and `M` to mute.

Other commands: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run check:submission`. The production build locally: `npm run build && npm run preview`, then open http://localhost:4173/QubroGhostHunter/. Rebuild the art: `bash tools/art/build.sh`.

## Documentation

| Document | What it covers |
|---|---|
| [JUDGES.md](JUDGES.md) | For judges: a two-minute summary by criterion, the demo walkthrough, numbers, honest limits |
| [COMPLIANCE.md](COMPLIANCE.md) | Kiroween 2026 rule to evidence table and pre-submit checklist |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System diagram, modules, manor, game rules, rendering, art pipeline, build and deploy |
| [docs/USER_GUIDE.md](docs/USER_GUIDE.md) | How to run and play |
| [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) | How Kiro was used |
| [docs/kiro-log.md](docs/kiro-log.md) | Per-task log |
| [docs/DEVPOST_SUBMISSION.md](docs/DEVPOST_SUBMISSION.md) | Draft of the Devpost text |
| [docs/BLOG_POST.md](docs/BLOG_POST.md) | The story of how the game was built with Kiro, written as a blog post (not published; pictures in `docs/blog/`) |
| [PRIVACY.md](PRIVACY.md) | Data handling |
| [CREDITS.md](CREDITS.md) | Libraries, assets, licenses |
| [CHANGELOG.md](CHANGELOG.md) | Version history |

Full index: [docs/README.md](docs/README.md). Steering docs and the spec are in [.kiro/](.kiro/).

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml` (typecheck, lint, test, build, publish).
Enable Pages once: repository Settings, Pages, Source: GitHub Actions. Keep the site online until judging ends.

## License

Copyright (C) 2026 LordArris2025.

This program is free software: you can redistribute it and/or modify it under the terms of the GNU Affero General Public License as published by the Free Software Foundation, version 3 ([LICENSE](LICENSE), `AGPL-3.0-only`, OSI-approved). It is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the license for more details.

In short: anyone may use, copy and change it, but whoever shares a changed version, or lets others use a changed version over a network, must make its source code available under the same license and keep this copyright notice. Versions v1 to v59 used the MIT License; from v60 the project is under AGPL-3.0. Libraries and their licenses are in [CREDITS.md](CREDITS.md).
