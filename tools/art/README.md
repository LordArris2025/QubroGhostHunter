# Art generators

Every file in `public/art/` is made by these scripts. Nothing is drawn by hand and no stock art is used.
The scripts use only the Python 3 standard library, and each one seeds its own random generator, so the
output is the same every time.

Run from the project root:

```sh
bash tools/art/build.sh                      # rebuild all 35 SVG files
python3 tools/art/toyol.py                   # rebuild one asset
bash tools/art/render.sh toyol               # PNG preview in /tmp (needs Google Chrome)
bash tools/art/render.sh backdrop-moon       # backdrops render at 1920 x 1080
bash tools/art/render.sh window-moon 1024x1536   # props at a given size
```

| Script | Output |
|---|---|
| `pontianak.py`, `toyol.py`, `penanggal.py`, `hantu_air.py`, `jiangshi.py`, `orang_minyak.py` | Ghosts, 1024 × 1536, with a separate `-eyes.svg` glow layer (except hantu air). v32: `pontianak.py` also writes the layers `pontianak-mouth-open.svg`, `-arm-{left,right}-{upper,lower}.svg`, `-hand-{left,right}-{open,claw}.svg` and `-front.svg` (the arms and the front hair are no longer in `pontianak.svg`) |
| `anak_pontianak.py` | v53: `anak-pontianak.svg`, the good ghost, the pontianak's daughter (our own invention, not folklore): a girl in a white baju kurung, 1024 × 1536, one file. It imports `pontianak.py` and re-seeds it, so her hair is her mother's own strands; it prints the anchors for `manifest.json` (feet, eye centre, head top, hand) |
| `backdrop_lane.py`, `backdrop_moon.py`, `backdrop_gate.py`, `backdrop_door.py`, `backdrop_manor.py` | Prologue backdrops, 1920 × 1080 |
| `props.py` | `cobweb-corner.svg`, `portrait-faceless.svg`, `window-moon.svg` |
| `icons.py` | `icon-phone`, `icon-bottle`, `icon-nail`, `icon-sweets`, `icon-thorn`, `icon-mirror` (256 × 256) |
| `common.py`, `common_scene.py` | Shared helpers (paths, tubes, eyes, sky, moon, fog, trees, gravestones) |

`public/art/manifest.json` is kept by hand next to the scripts. It records the anchor points the game
needs (feet, eye centre, moon centre, candle flame) and how each asset is mounted. Update it when a
script moves one of those points. See `docs/ARCHITECTURE.md`, section 5a.
