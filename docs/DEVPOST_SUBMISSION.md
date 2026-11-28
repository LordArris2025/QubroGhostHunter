# Devpost submission
Keep this in step with the final build and the video (checked against v58).

| Field | Value |
|---|---|
| Project name | Qubro Ghost Hunter |
| Category | Costume Contest |
| Tagline | Catch Malaysian folklore ghosts with a flashlight and an electric rope in a ruined colonial manor, in your browser. |
| Live app | https://lordarris2025.github.io/QubroGhostHunter/ |
| Public repository | https://github.com/LordArris2025/QubroGhostHunter |
| Demo video | https://youtu.be/1dQL-_obL3k |
| Built with | Kiro, Three.js, Vite, TypeScript, Web Audio API, Vitest, fast-check |
| Image gallery | Upload the four pictures in `docs/ghosts/`: `pontianak.png`, `pontianak-over-the-roof.png`, `toyol.png`, `orang-minyak.png`. If there is room, add five from `docs/blog/`: `cover.png`, `good-ghost.png`, `yard-car.png`, `game-flow.png`, `system-diagram.png` |

## Description
For judges: the criterion-by-criterion summary and the demo walkthrough are in [JUDGES.md](../JUDGES.md#two-minute-summary-by-judging-criterion-v39). This text matches the build as of v58.

### Inspiration
Pontianak, toyol and orang minyak are well known in Malaysia and almost absent from games. We wanted a short horror game where the folklore is the rules, not only the costume, told with respect.

### What it does
A short first-person horror game in the browser, built on Malaysian folklore. You walk from a kampung graveyard lane into a ruined colonial manor and catch its ghosts (pontianak, toyol, orang minyak) with a flashlight and an electric rope.
- **Who it is for:** For players who want a scare of a few minutes with no install or login, and for players who have never met these ghosts outside Southeast Asia. It is entertainment with a cultural side, not a productivity tool.
- **One way to catch every ghost:** weaken it in the flashlight beam (power `1 2 3`), then the electric rope (`Q`) pulls it into a bottle (100 points), or power 3 held on it turns it to dust (50 points).
- **The cast in the hall:** pontianak on the ceiling, on the chandelier and (level 2 and 3) on the floor; two toyol that steal battery, flick your light off, tug and giggle, and stop to eat sweets (`G`); two orang minyak (level 2 and 3) that crawl over the walls like spiders and slide over the boards to grab you. Only one attacks at a time.
- **Levels 1 to 3**, a life bar apart from sanity, and a pause menu (Resume, Restart, Quit to title).
- **Why the haunting helps:** The spooky cues are also the feedback: the room goes silent 2.2 s before every attack; the pontianak's cry is inverted as in folklore (faint means near); glowing eyes show a ghost before its body; the tracker in your left hand rises when one is close; every sound that matters has a caption that names its side; a strike shows a soft red edge, "[you are hurt]" and the life bar's number.
- **The walk in (v43):** a kampung graveyard of paired Malay batu nisan, an empty grave, a front yard of tall lalang with an abandoned rusted car under a zinc lean-to (red eyes on the back seat), an open stable with a rope that turns on its own, and a dry colonial fountain; a far dog barks, howls and falls silent at once; a pale figure passes the moon over the roof; then a good ghost, the pontianak's daughter in a white baju kurung (our own invention), drifts once across the lane, see-through, and drops a notebook that warns you not to go in (v53). Inside, you get about 30 s to look round the hall before the first ghost wakes.
- **Accessible:** captions for 51 of the 52 sound cues (all but the flashlight click), reduced motion from the OS setting, a low-flash mode (`L`), no loud jump scare (a limiter on the master), and a content note on the title screen (sudden screams, a flickering flashlight, `L` for low-flash).
- **Respect:** no gore, no pocong, no religious symbols; folklore is labelled "in folklore", and our own inventions (the good ghost, the tongue, the rope, the dust, the toyol's tricks, the wall crawl) are labelled as ours.

### How we built it
Three.js, TypeScript (strict), Vite and the Web Audio API; a static site on GitHub Pages. The rules are pure logic in `src/game/` (no Three.js, DOM, audio or `Math.random`, enforced by ESLint) with 207 tests including fast-check properties. The 3D world, the graves, the yard and the old car included, is modelled in code at runtime. All 59 art files are SVG drawn by our seeded Python generators (`tools/art/`), cut into jointed layers with anchors in `public/art/manifest.json`. With Kiro: a spec, steering files, four hooks with live proof, the Chrome DevTools MCP, a custom docs agent and the Kiro CLI as a headless checker (below).

### Challenges
Keeping the owner-approved still pictures while making the ghosts move (solved by jointed layers drawn in the original order); proving that hooks really fired (solved by reading Vitest's run record and the guard log); keeping several ghosts fair (only one attacker at a time, proven by property tests).

### Accomplishments
A complete loop from the title to a win or lose card; property tests that found two real problems (an orang minyak sliding in mid-air, a level 3 balance flaw); every Kiro claim backed by a file in `docs/evidence/`.

### What we learned
A cheap documentation agent saves time but must be checked (about seven errors in each of its two runs). Rules a linter checks hold better than rules written only in a prompt.

### What's next
Penanggal, jiangshi and hantu air (their art is already in `public/art/`, no gameplay yet), the phone Field Guide, and sealing the bottles with the iron nail.

## How Kiro was used

Paste from [KIRO_USAGE.md](KIRO_USAGE.md).

## Testing instructions (for judges)

Open the live link in a desktop browser (tested in Chrome). Click Start, move with `W A S D`, look with the
mouse, `F` for the flashlight. Walk to the front door and press `E`, then pick a level (1 is the shortest).
`H` shows help at any time, `Esc` pauses. To jump straight into the hall: add `?hall=1&level=1` to the address.
No login, no install.

## Disclosures

- Built during the Submission Period (30 Oct to 4 Dec 2026). No pre-existing code. Libraries
  only, listed in [CREDITS.md](../CREDITS.md).
- No third-party art, music or trademarks. Game audio is synthesized.
- The demo video narration is a synthetic voice (Kokoro-82M, Apache-2.0); no real person's voice is cloned. Put the same sentence in the YouTube description: "Narration is a synthetic voice."
- No backend, no data collected ([PRIVACY.md](../PRIVACY.md)).
- Open source under the MIT License ([LICENSE](../LICENSE)).

## Optional bonus entries

- Social Blitz: post starting with `#KiroweenHackathon26`, URL: ADD_POST_URL_HERE
- Bonus Blog: public blog post mentioning Kiroween 2026, URL: ADD_BLOG_URL_HERE (the draft is [BLOG_POST.md](BLOG_POST.md))
