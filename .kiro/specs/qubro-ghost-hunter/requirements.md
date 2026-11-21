# Requirements: Qubro Ghost Hunter

Requirements use EARS syntax. "The game" is the browser application.

## R1 Manor navigation
1. WHEN the player moves through a door to an adjacent room, THE game SHALL set the player's current room to that room.
2. IF a door is locked and the player does not hold its key, THEN THE game SHALL refuse the move and leave the player's room unchanged.
3. THE game SHALL define a manor in which every room is reachable by collecting items found in reachable rooms.

## R2 Items
1. WHEN the player picks up an item in the current room, THE game SHALL add it to the inventory and remove it from the room.
2. WHEN the player already holds an item, THE game SHALL NOT add a duplicate.
3. WHEN the player holds a key, THE game SHALL allow passage through the door that key unlocks.

## R3 Sanity
1. WHILE the player is in the dark without the lantern, THE game SHALL decrease sanity over time.
2. WHILE the ghost is in the player's room or an adjacent room, THE game SHALL decrease sanity faster.
3. WHILE the player is in the light or holds the lantern, THE game SHALL slowly restore sanity.
4. THE game SHALL keep sanity between 0 and 100 inclusive.
5. IF sanity reaches 0, THEN THE game SHALL end the run as lost.

## R4 Ghost
1. THE ghost SHALL move between rooms through any door, locked or not.
2. WHILE the ghost is in wander mode, THE ghost SHALL move to a random adjacent room at intervals.
3. WHEN sanity falls below the stalk threshold, THE ghost SHALL switch to stalk mode and move toward the player's room by the shortest path.
4. WHEN sanity falls below the hunt threshold, THE ghost SHALL switch to hunt mode and move faster.
5. IF the ghost is in the player's room while in hunt mode, THEN THE game SHALL end the run as lost.
6. GIVEN the same seed and the same inputs, THE ghost SHALL behave identically.

## R5 Win condition
1. WHEN the player holds the talisman and enters the foyer, THE game SHALL end the run as won.
2. WHILE the run has ended, THE game SHALL ignore further moves, pickups and ticks.

## R6 Rendering and atmosphere
1. THE game SHALL render the manor in first person with exponential fog and low ambient light.
2. WHILE the flashlight is on, THE game SHALL illuminate a cone ahead of the camera.
3. WHERE the user has enabled reduced motion or low flash, THE game SHALL suppress camera shake and strong flicker.

## R7 Audio
1. WHEN the player first interacts with the page, THE game SHALL start the audio context.
2. THE game SHALL synthesize ambience, footsteps and a ghost-proximity drone with the Web Audio API.
3. THE game SHALL provide a master volume control and a mute option.
4. THE game SHALL add reverb to every sound, and THE reverb SHALL differ by room size and surface (a long tail in the ballroom, a short wet tail in the cellar).
5. THE game SHALL play ghost and house sounds (creaks, knocks, whispers, distant footsteps) from a position in 3D space, so that the player can tell the direction.
6. WHILE the ghost is in another room, THE game SHALL muffle its sounds as if heard through a wall.
7. WHEN the ghost's mode changes to stalk or hunt, THE game SHALL change the soundscape (heartbeat, closer drone) without a full-screen flash.

## R8 HUD and notes
1. THE game SHALL show a phone-style HUD with sanity and a ghost proximity scanner.
2. WHEN the player picks up a note, THE game SHALL display it in a handwritten paper style distinct from the phone HUD.
3. THE game SHALL keep text on the HUD and notes legible (contrast and minimum size).

## R9 Flow and delivery
1. THE game SHALL provide title, pause, win and lose screens.
2. THE game SHALL build to a static site served from `/QubroGhostHunter/` with no backend.
3. THE game SHALL ship with a README, CREDITS and an open source LICENSE.

## R10 Kiroween 2026 submission rules
Source: https://kiroween.devpost.com/rules. Deadline: 4 Dec 2026, 2:00 PM Pacific Time.
1. THE repository SHALL be public on GitHub and SHALL contain all source, assets and run instructions.
2. THE repository SHALL contain an OSI-approved license file that GitHub can detect.
3. THE repository SHALL contain the `.kiro` directory at its root, and `.gitignore` SHALL NOT mention `.kiro`.
4. THE live game SHALL be free, need no login, and stay online until judging ends.
5. THE demo video SHALL be public on YouTube, under 3 minutes, and show the game running.
6. THE video, assets and audio SHALL NOT include third-party trademarks or copyrighted material without permission.
7. THE submission SHALL include a description and a write-up of how Kiro was used (`docs/KIRO_USAGE.md`).
8. WHEN a task changes behavior, files or status, THE change SHALL update the affected documents in the same pass (see "Definition of done" in `tasks.md`).
