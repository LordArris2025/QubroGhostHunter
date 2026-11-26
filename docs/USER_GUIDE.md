# User guide

For judges and players. Status: describes the build as of v36 (2026-11-26). v36: a level menu comes after the front door. Level 1 is two pontianak, then two toyol. Level 2 brings back the floor pontianak and adds two orang minyak (in folklore an oily man who slips out of every grip; our invention: it crawls over the walls like a spider and slides over the boards to grab you). Level 3 is level 2, faster, with sanity draining faster. The next ghosts come early: the toyol after any two pontianak, the orang minyak after one toyol. You now have life (a bar on the phone HUD) apart from sanity: strikes take part of it, never all at once, with a soft red edge and "[you are hurt]"; it comes back slowly in the light. You lose when life or sanity reaches 0. v22 is phase 1: the walk outside the manor. v26–v29 is phase 2a: the dark hall with furniture, portraits, chandelier and spiders. v30 adds the first ghost: the pontianak attacks in the hall. v32: several pontianak hunt the hall at once, and the electric rope captures them. v34: two pontianak for now, then two toyol; every ghost is caught in a bottle or turned to dust. The interior game of v19 to v21 is not loaded; its notes at the end of this page are history. Features that are not built yet are marked **Planned**; the honest status of the whole project is in [JUDGES.md](../JUDGES.md).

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
| `1 2 3` | Flashlight power: 1 lamp, 2 brighter and wider, 3 bright light. 2 stops a lunge at you; 3 also drives her back from the tongue. |
| `Q` | Electric rope (or right click): thrown from the flashlight, it ties a weak ghost in the beam. Keep the beam on her about 2.5 s while she struggles and she is pulled into a bottle; lose the beam for half a second and she tears free. A strong ghost shrugs it off |
| `1` `2` `3` in the level menu | Choose level 1, 2 or 3 before the hall (v36); a click works too |
| `Esc` | Pause menu (v37): Resume, Restart (the level menu in the hall), Quit to title. The end card also has Quit to title |
| `G` | Set down sweets in front of you (v34): a toyol runs to them and stops to eat; while it eats, the light weakens it fast. One handful at a time |
| `R` | Ray pointer on or off (from the flashlight tip); aim it at the glowing ? sign and click for help |
| `H` | Help |
| `E` | Pick up the notebook in the hall (phase 2 only) |
| `P` | Performance panel on or off: FPS, CPU and GPU |
| `M` | Sound on or off |
| `L` | Low-flash mode on or off: the light does not stutter, sparks are softer (also `?lowflash=1`) |
| `Esc` | Pause (releases the mouse; the walk and its sounds stop) |
## 3. Goal
Phase 1 (outside): reach the front door and push it open. No enemy, no way to lose.

Phase 2 (the hall): two pontianak wake one after another, 8 to 20 seconds after you come in. When both are caught, two toyol come in. Every ghost is caught the same way: keep your light on it until it is weak (the top line says "Q: rope into a bottle (100) · hold power 3: dust (50)"), then either press `Q` to throw the rope and hold the beam on it until it is in the bottle (100 points), or hold power 3 on it for 1.5 seconds until it turns to dust (50 points). Catch every ghost to win. The top line also shows your sanity, the battery, how many are caught and the score. If your sanity reaches 0 (the dark drains it; more of them near drains it faster), or the one from the chandelier reaches you with her lunge, you lose. The scanner on your left hand shows how near a ghost is (the signal bar and red blips rise), and her cry is inverted: a faint cry means she is very close, a loud cry means she is far. Use power 2 light to drive back a drop, a pounce or a lunge; power 3 also drives back the tongue. Only one of them attacks at a time, and the room goes silent just before.
## 4. What is playable today
Two phases:

**Phase 1:** a walk of about 30 to 60 seconds in a graveyard lane at night: fog, a full moon, iron fences, leaning gravestones, kemboja and banana trees, an iron gate with one leaf open, red eyes in the bushes, fog blown across the lane, and a ruined gothic manor (broken windows, boards and hanging shutters, holes in the roof, no light inside, the front door shut). You hear wind, insects, an owl, a far dog that stops at once, a very faint cry, the gate creaking, a small giggle by the door, running feet and then silence. A caption at the bottom says what you hear.

**Phase 2:** after the door, you enter the dark hall of the manor. Only the flashlight lights it, with thin moonlight through cracks in the boarded windows. Peeling damp wallpaper, old furniture under dirty dust-sheets with moth holes, broken furniture (smashed glass cabinet, leaning grandfather clock, chair on its side), cracked plaster and floorboards, creepy portraits in tarnished frames, and a hanging iron and brass chandelier swinging in a draught. Cobwebs, dust floating in the light, spiders crawling and on threads, 44 red-eyed spiders down from the ceiling, a staircase into black, boarded doorways. Sounds: footsteps on wood, floorboard creaks, chandelier creaking, house groaning, slow footsteps upstairs, many legs scuttling, the wind muffled. A notebook on the round table warns you in handwritten text: an evil lives here and you must keep your light.

**The toyol (v34).** Two come out from behind the sheeted furniture once both pontianak are caught: small, green and bald, with pointed ears, yellow eyes and jagged teeth. In folklore a toyol is a small creature that steals and loves sweets. In this game (our own inventions) they run fast and leap onto the sofa, the piano, the table and the chairs, crouch there watching you, and hide behind the sheets so that only their eyes show. They do not hurt you by force: they sneak up behind you and steal battery, flick your flashlight off for a moment, pull at your legs or giggle at your back, and each trick costs a little sanity. Your light always comes back (the battery recharges by itself). Press `G` to set sweets down in front of you: a toyol runs to them and stops to eat, and while it eats your light weakens it fast. A giggle and tiny running feet tell you where they are; the caption says which side.

**The pontianak (v32; v34 keeps two).** The floor one below is switched off for now and comes back with the levels. The one on the ceiling crawls upside down in fast jerks and drops to hang in front of your face. The one on the chandelier crouches on top of it (it swings harder under her), watches with red eyes, drops head first and strikes with a long tongue; from her second strike she lunges. The one on the floor crawls twisted over the boards, hides under the sheeted sofa, piano and armchair (only her eyes show) and pounces out of the dark. Close up, her mouth gapes with sharp fangs and opens and shuts; her arms move from the shoulder, elbow and wrist and rake with long sharp nails. Watch for: silence before an attack, a cry from one side while she comes from the other, the light dying and coming back with her in front of you, and one vanishing in your beam and appearing behind you.

**Before v32, one pontianak:** she woke 10 to 20 seconds after you enter. She crawls on the ceiling, flies, strikes from the chandelier with a long tongue (our invention, not in folklore), and lunges at you if she is strong. Keep the light on her to weaken her (the lamp at power 1 or 2 weakens her slowly, the bright light at power 3 weakens her faster and also drives her back from the tongue or lunge). Once she is fully weak, the glass of the light glows; press `Q` to capture her in a bottle and win. If your sanity reaches 0 or she catches you, the game ends with "Try the hall again". Her cry (and laugh) are quiet when she is near and loud when she is far, so you hear in the darkness where she is.
## 5. Address switches and testing aids
| Switch | Effect |
|---|---|
| `?skip=1` | No title screen |
| `?z=10` | Start at that place on the lane (44 is the start, 0 the gate, -17 by the door) |
| `?yaw=90` | Start looking that way, in degrees (0 is north, towards the manor) |
| `?hall=1` | Start inside the hall (phase 2), skipping the walk |
| `?light=1` | Start with the flashlight on |
| `?power=1..3` | Set flashlight power |
| `?wake=N` | Pontianak wakes after N seconds |
| `?show=1` | Pontianak hangs still in front of you, 4 m away (screenshots) |
| `?level=1..3` | Skip the level menu (v36) |
| `?oil=1` | Start with the pontianak and toyol caught: the orang minyak come in (level 2 or 3) |
| `?toyol=1` | Start with both pontianak already caught: the toyol come in at once (v34) |
| `?show=toyol` | A toyol posed still in front of you: also `toyol-rest`, `toyol-eat`, `toyol-lasso`, `toyol-dust` (screenshots) |
| `?auto=1` | The hall runs without a captured mouse (headless checks) |
| `?clean=1` | Hide all text and the hands, no title (screenshots) |

## 6. Run it from source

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

## 7. Verify the project

| Command | What it checks |
|---|---|
| `npm run typecheck` | TypeScript strict mode |
| `npm run lint` | ESLint, including the rule that `src/game/` stays free of Three.js and the DOM |
| `npm test` | 137 unit and property-based tests |
| `npm run build` | Production build into `dist/` |
| `npm run check:submission` | Kiroween 2026 rules that a script can check (see [COMPLIANCE.md](../COMPLIANCE.md)) |
| `bash tools/art/build.sh` | Rebuilds every file in `public/art/` from its seeded generator (byte for byte) |
| `bash tools/hooks/test-protect-steering.sh` | The Kiro hook that guards the steering docs, with simulated input |

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| Blank page at `localhost:5173/` | Use the full address with `/QubroGhostHunter/` |
| Mouse does not look around | Click the game first. Press `Esc` and click again if it was released |
| Port 5173 busy | `./run.sh stop`, then start again |
| Server did not start | Read `.dev-server.log` |
- v26: after the front door you enter the dark hall (phase 2, no ghost yet). `E` or a ray click reads the old notebook. Code: `src/game/hall.ts`, `src/render/hall*.ts`.
- v27: flashlight power with `1`, `2`, `3` (3 is brightest and widest); `P` shows a floating panel with FPS, CPU (the game's main-thread share) and GPU (drawing time, where the browser allows it).
