# Design: Qubro Ghost Hunter

## Architecture
Pure logic in `src/game/` is the source of truth. Presentation layers read game state and
send actions. They never mutate it.

```
input (keys/mouse) -> main.ts -> game actions -> new GameState
                                      |
                  render/ (Three.js)  audio/ (Web Audio)  ui/ (HUD, notes)
```

The renderer owns continuous position within a room. The logic owns discrete state: current
room, inventory, sanity, ghost room and mode, status.

## Pure modules (`src/game/`)
| Module | Responsibility |
| --- | --- |
| `rng.ts` | Seeded RNG (mulberry32). Only source of randomness. |
| `manor.ts` | Rooms, doors, locks, item placement, adjacency, shortest path, solvability. |
| `inventory.ts` | Immutable inventory add/has. |
| `sanity.ts` | Sanity drain/restore per tick, clamped to 0..100. |
| `ghost.ts` | Ghost state machine: wander, stalk, hunt. |
| `game.ts` | `GameState`, `move`, `pickUp`, `tick`. Win/lose rules. |

## Manor
Rooms: foyer, library, kitchen, ballroom, study, cellar, attic.
Doors: foyer-library, foyer-kitchen, foyer-ballroom, library-study, kitchen-cellar (locked,
cellarKey), ballroom-attic (locked, atticKey).
Items: lantern (kitchen), cellarKey (study), atticKey (cellar), talisman (attic).
Solution path: foyer -> library -> study (cellarKey) -> library -> foyer -> kitchen (lantern)
-> cellar (atticKey) -> kitchen -> foyer -> ballroom -> attic (talisman) -> ballroom -> foyer.

## Ghost rules
- Mode from sanity: wander above 60, stalk 30..60, hunt below 30.
- Move interval in seconds: wander 8, stalk 5, hunt 2.5.
- Wander: random adjacent room. Stalk/hunt: next step on the shortest path to the player.
- Ghost ignores locks.

## Sanity rules (per second)
- Drain 1.5 in the dark without lantern.
- Drain +3 if ghost is in the same room, +1.5 if adjacent.
- Restore 1 when lit (lantern held or lit by flashlight/room) and the ghost is 2+ rooms away.
- Clamped to 0..100.

## Win / lose
- Lost if sanity is 0, or ghost is in the player's room in hunt mode.
- Won if the player is in the foyer holding the talisman.
- Lose is checked before win on the same tick.

## Rendering
Built (task 3): `src/render/scene.ts` (renderer, fog, camera, resize, placeholder world) and
`src/render/controls.ts` (pointer lock, WASD). See `docs/ARCHITECTURE.md` for current status.
Planned design: exponential fog, near-black clear colour, hemisphere ambient at very low intensity, spot
light as flashlight, flickering point lights. Rooms are simple box geometry. Pointer lock
for look, WASD for move.

## Audio (later tasks)
Noise buffers through filters for wind and room tone, oscillators for drone, scheduled
envelopes for creaks and footsteps. Master gain node. Context created on first gesture.

## Testing
Vitest unit tests per module. fast-check properties: sanity stays in 0..100, manor is
solvable, ghost always moves to a valid adjacent room, same seed gives same ghost path,
finished games ignore actions, inventory never holds duplicates.
