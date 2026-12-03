# Devpost submission
Keep this in step with the final build and the video (checked against v62).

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
For judges: the criterion-by-criterion summary and the demo walkthrough are in [JUDGES.md](../JUDGES.md#two-minute-summary-by-judging-criterion-v39). This text matches the build as of v62.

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
Three.js, TypeScript (strict), Vite and the Web Audio API; a static site on GitHub Pages. The rules are pure logic in `src/game/` (no Three.js, DOM, audio or `Math.random`, enforced by ESLint) with 207 tests including fast-check properties. The 3D world, the graves, the yard and the old car included, is modelled in code at runtime. All 59 art files are SVG drawn by our seeded Python generators (`tools/art/`), cut into jointed layers with anchors in `public/art/manifest.json`. With Kiro: a spec, four steering files, five hooks in four files with live proof, the Chrome DevTools MCP, a custom docs agent and the Kiro CLI as a headless checker (below).

### Challenges
Keeping the owner-approved still pictures while making the ghosts move (solved by jointed layers drawn in the original order); proving that hooks really fired (solved by reading Vitest's run record and the guard log); keeping several ghosts fair (only one attacker at a time, proven by property tests).

### Accomplishments
A complete loop from the title to a win or lose card; property tests that found two real problems (an orang minyak sliding in mid-air, a level 3 balance flaw); every Kiro claim backed by a file in `docs/evidence/`.

### What we learned
A cheap documentation agent saves time but must be checked (about seven errors in each of its two runs). Rules a linter checks hold better than rules written only in a prompt.

### What's next
Penanggal, jiangshi and hantu air (their art is already in `public/art/`, no gameplay yet), the phone Field Guide, and sealing the bottles with the iron nail.

## How Kiro was used

The answer for the form's Kiro question. The full write-up, with proof, is [KIRO_USAGE.md](KIRO_USAGE.md).

```text
Qubro Ghost Hunter was built with Kiro from an empty folder, starting on 21 Nov 2026. The /.kiro folder (spec, steering, hooks, a custom agent) is committed, and the proof for every point below is in docs/KIRO_USAGE.md, docs/kiro-log.md and docs/evidence/.

Kiro IDE: the main builder. Its agent wrote the TypeScript game, the seeded Python art generators (59 SVG files), 207 tests and the documents, over more than 50 numbered versions, and kept a per-task log. I set the design, played every build, approved every picture and judged every sound.

Kiro CLI: a second, independent checker, run headless on a small model (claude-haiku-5.5) with a short tool allow-list. It rebuilt all the art and confirmed with git that it was byte-identical to an earlier tag, and it drove the Chrome DevTools MCP to measure frame rates.

Spec: .kiro/specs/qubro-ghost-hunter holds the requirements in EARS form (R1 to R23), the design, and a task list that names each task's requirements and tests. docs/TRACEABILITY.md maps every requirement to its code and tests. The spec covers the rules; for the look and feel we used a fast loop of screenshots and my notes.

Steering: four files (product and respect rules, tech stack, folder structure, style and atmosphere). The key rule keeps src/game/ pure logic (no Three.js, DOM, Web Audio or Math.random), and ESLint enforces it. Testing the rule showed that Math.random was not banned yet, so we fixed the lint config.

Hooks: five hooks in four files, made with Kiro's hook tool, and each has been seen firing live. A steering guard (one hook for file tools, one for shell commands) blocks edits to the steering files unless I unlock them. A save hook runs the tests when a file in src/game/ is saved. Two post-task hooks run the checks and remind the agent of the documentation rules after a task from the task list. My first guard never matched; Kiro's own log showed it, and the documented category matchers (write, shell) fixed it.

Custom agent: docs-keeper, made with Kiro's custom agent creator, on a small model (claude-haiku-4.5) with read, write and shell tools. It updates the documents after a change. Each of its two runs had seven errors that we found and fixed, so its work always gets a review.

MCP: the Chrome DevTools MCP let Kiro open the game in a real Chrome browser. It checked that every art file loaded, read the captions, clicked through the pause menu and measured 60 fps. Its console check caught a real bug, NaN in the grass geometry, which we fixed.

Property-based testing: fast-check properties for any seed and level: never two attackers at once, life always 0 to 100, no strike takes a full life, no ghost in the first 30 s, and a simple simulated player can always win (no soft lock). They found real problems: an orang minyak that could slide off a wall in mid-air, and a level 3 balance where sanity drained too fast to win.

Models: we picked a model for each job in Kiro. Claude Opus wrote the art generators for the ghosts and props, and Kimi K3 the backdrops. The Kiro IDE agent ran on Claude models: Claude Sonnet 5.5 in an early session and Claude Opus 5.5 for the final versions. The cheap, repeatable checks run on small models: claude-haiku-5.5 for the Kiro CLI and claude-haiku-4.5 for the docs-keeper agent.

Not used: Kiro Web, Kiro Crew and Kiro powers.
```

## Testing instructions (for judges)

For the form's testing field. Do not add an address shortcut such as `?hall=1`: it skips the Start click, so the sound never starts.

```text
No login and no install. Open the live link in a desktop browser with a keyboard and mouse (tested in Chrome). Headphones help.
Content note: horror, sudden screams and a flickering flashlight. Press L for low-flash mode, M for sound.

1. Click Start (this also starts the sound). Walk with W A S D, look with the mouse, F turns the flashlight on.
2. Walk up the graveyard lane to the front door and press E to push it open. On the way a good ghost drops a notebook: E reads it (optional).
3. Choose level 1, the shortest. You get about 30 s to look round the dark hall.
4. Keep the beam on a ghost until it is weak, then press Q and hold the beam: it is pulled into a bottle. Or, once it is weak, hold power 3 on it to turn it to dust. G sets down sweets for the toyol. Catch every ghost to win.

H shows help at any time, Esc pauses.
```

## Disclosures

- Built during the Submission Period (30 Oct to 4 Dec 2026). No pre-existing code. Libraries
  only, listed in [CREDITS.md](../CREDITS.md).
- No third-party art, music or trademarks. Game audio is synthesized.
- The demo video narration is a synthetic voice (Kokoro-82M, Apache-2.0); no real person's voice is cloned. Put the same sentence in the YouTube description: "Narration is a synthetic voice."
- No backend, no data collected ([PRIVACY.md](../PRIVACY.md)).
- Open source under the GNU Affero General Public License v3.0 (`AGPL-3.0-only`, [LICENSE](../LICENSE)); v1 to v59 used the MIT License.

## Optional bonus entries

Not entered (owner's choice, v62): no social post and no published blog post. In the form, leave the Social Blitz and Bonus Blog boxes unticked. The unpublished build story is in [BLOG_POST.md](BLOG_POST.md).
