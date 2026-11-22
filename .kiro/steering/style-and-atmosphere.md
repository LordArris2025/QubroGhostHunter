# Style and atmosphere

The look and sound are the main feature. Protect them.

## Tone

Stylish gothic with a real threat. A Victorian colonial manor (steep mansard roof, tall narrow
windows, pointed arches, ornate cornices) from the Malayan colonial era, beside a kampung
graveyard with kemboja and banana trees. Small dark humour (faceless portraits, a slipped
chandelier, cobwebs), but the danger is real. Fear comes from expectation, not gore.

## Palette

Night `#05070D`, sky `#0B1424`, fog `#AEBFD8`, moon `#F0F3FB`, candle `#F2A54A`,
eyes `#FF2A2A`, kemboja `#EEF0F6`, paper `#E8D7AE`.

## Visual

- Dense dark fog (exponential), near-black background, very low ambient light.
- Light is scarce. Warm only from candles. Cool blue only from the phone and the moon.
- The phone light is the player's light: a cone from the phone, not from a hand.
- Do not show full ghost bodies for long. Best fear: red eyes in the dark, a silhouette, a short
  glimpse in the phone's cone.
- Avoid flat bright rooms. If a room is readable without a light source, it is too bright.

## Two UI voices

- Phone HUD: cold, clean, sans-serif, rounded rectangle, pale cyan/white glow. Shows battery,
  sanity, bottles, scanner and the Field Guide. The scanner glitches when a ghost is near, so the
  player learns to trust the notes.
- Handwritten notes: warm paper, ink, handwriting font, uneven rotation, stains. Notes carry the
  folklore rules and the story of the old owner. They never use the phone's styling.
- Keep the two voices visually distinct everywhere.

## Sound (Web Audio, synthesized, no sound files)

- Constant low room tone, wind, night insects, an owl, a distant dog. Silence is a tool: drop
  sound before a scare.
- Inverted rule from folklore: the pontianak's cry and laugh are quiet when she is near and loud
  when she is far.
- 3D positioned sound, muffled through walls, reverb that changes per room.
- Footsteps vary by surface. Start audio only after a user gesture. Master volume and mute.
- Limit loudness. No sudden loud jump scares.

## Accessibility

- Respect `prefers-reduced-motion`: no camera shake, softer flicker, no zoom in the prologue.
- No rapid full-screen flashes. Provide a low-flash toggle.
- Every sound that matters for play has a visual cue on the phone (for deaf players).
- Text on notes and HUD must stay readable (contrast, minimum size).
