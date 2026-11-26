# Devpost submission (DRAFT)

Update this at task 30. Everything here must match the final build and the video.

| Field | Value |
|---|---|
| Project name | Qubro Ghost Hunter |
| Category | Costume Contest |
| Tagline | A haunted manor where your phone is the cold, modern thing and the house writes back by hand. |
| Live app | https://lordarris2025.github.io/QubroGhostHunter/ |
| Public repository | https://github.com/LordArris2025/QubroGhostHunter |
| Demo video | ADD_YOUTUBE_URL_HERE |
| Built with | Kiro, Three.js, Vite, TypeScript, Web Audio API, Vitest, fast-check |

## Description (draft)

For judges: the criterion-by-criterion summary and the demo walkthrough are in [JUDGES.md](../JUDGES.md#two-minute-summary-by-judging-criterion-v39).

**What is built (v36: levels, the orang minyak, life):** v36: a level menu comes after the front door. Level 1 is two pontianak, then two toyol. Level 2 brings back the floor pontianak and adds two orang minyak (in folklore an oily man who slips out of every grip; our invention: it crawls over the walls like a spider and slides over the boards to grab you). Level 3 is level 2, faster, with sanity draining faster. The next ghosts come early: the toyol after any two pontianak, the orang minyak after one toyol. You now have life (a bar on the phone HUD) apart from sanity: strikes take part of it, never all at once, with a soft red edge and "[you are hurt]"; it comes back slowly in the light. You lose when life or sanity reaches 0.

**Built in v34 (the toyol come in; bottle or dust):** v34: for now two pontianak hunt the hall (one on the ceiling, one on the chandelier; the floor one is switched off and comes back with the levels). When both are caught, two toyol come out from behind the sheeted furniture: small, fast, green and bald with yellow eyes and jagged teeth (the look the owner approved), they run and leap over the floor and the furniture and play tricks from behind, never force (in folklore the toyol steals; the tricks are our invention): they steal battery, flick the flashlight off for a moment, tug at your legs, giggle at your back. The light always comes back. Sweets (`G`) lure one to stop and eat, and while it eats the light weakens it fast. Every ghost is caught the same way: weaken it with the light, then the electric rope (`Q`) pulls it into a bottle (100 points), or power 3 held on it turns it to fine glowing dust (50 points). Catch every ghost to win.

**Built in v32 (three pontianak at once; v34 keeps two):** Three pontianak hunt the hall at once (v32), each with her own role: one crawls upside down over the ceiling in jerks and drops to hang in front of your face, one crouches on the swinging chandelier and drops head first with a long tongue (our invention), one crawls twisted over the floor out from under the sheeted furniture and pounces. Only one attacks at a time. Up close her mouth gapes with sharp fangs, opening and shutting, and her jointed arms reach and rake with long sharp nails. Keep your flashlight on one to weaken her, press `Q` to throw the electric rope (like a lasso) round her, and keep the beam on her until she is pulled into a bottle; lose the beam and she tears free. Bottle all three to win. Sanity drains faster when more are near, and scenes of fear come before attacks (silence, a decoy cry, the light dying, one appearing behind you).

**Built before (v30, phase 2b, the pontianak attack):** the walk outside the manor (phase 1, v22–v24), the dark hall with furniture, portraits, chandelier and spiders (phase 2a, v26–v29), and the pontianak's attack in the hall (phase 2b, v30). She wakes 10–20 seconds after you enter; crawls on the ceiling, flies, strikes from the chandelier with a long tongue (our invention), and lunges. Keep your flashlight on her to weaken her (the lamp at power 1–2 weakens her slowly, the bright light at power 3 weakens her faster and also drives her back). Once weak, press `Q` to capture her in a bottle and win. If your sanity reaches 0 or she catches you, the game ends. Her cry and her shrill laugh are inverted (quiet when near, loud when far) with captions.

Qubro Ghost Hunter is a first-person ghost hunt in the browser. A gothic colonial manor stands beside a
kampung graveyard, and Malaysian folklore ghosts live in it. You carry a phone and three glass bottles.

- **Prologue:** a graveyard lane, a full moon with a pale figure, an iron gate, a front door left ajar.
- **One verb:** shine your phone light on a ghost until it is weakened, then capture it in a bottle or banish it.
- **Folklore as rules:** sweets lure the toyol, thorns snag the penanggal, the iron nail seals the pontianak's bottle.
- **Sound:** synthesized with Web Audio. The pontianak's cry is inverted: quiet means she is near.
- **Two voices on screen:** a cold phone HUD (battery, sanity, bottles, scanner) against warm handwritten notes.
- **Respect:** no gore, no pocong, no religious symbols; the pontianak is calmed, not destroyed.

TODO at task 30: replace the list above with what really shipped. Remove anything not built.

## How Kiro was used

Paste from [KIRO_USAGE.md](KIRO_USAGE.md).

## Testing instructions (for judges)

Open the live link in a desktop browser. Click the game, move with `W A S D`, look with the
mouse. No login, no install.

## Disclosures

- Built during the Submission Period (30 Oct to 4 Dec 2026). No pre-existing code. Libraries
  only, listed in [CREDITS.md](../CREDITS.md).
- No third-party art, music or trademarks. Audio is synthesized.
- No backend, no data collected ([PRIVACY.md](../PRIVACY.md)).
- Open source under the MIT License ([LICENSE](../LICENSE)).

## Optional bonus entries

- Social Blitz: post starting with `#KiroweenHackathon26`, URL: ADD_POST_URL_HERE
- Bonus Blog: public blog post mentioning Kiroween 2026, URL: ADD_BLOG_URL_HERE
