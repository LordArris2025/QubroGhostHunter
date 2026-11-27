#!/usr/bin/env bash
# Regenerates every file in public/art/ from the seeded generators in tools/art/.
# The output is deterministic: running this twice gives byte-identical SVGs.
# Usage: bash tools/art/build.sh        (needs python3, no extra packages)
set -eu
cd "$(dirname "$0")/../.."
export PYTHONDONTWRITEBYTECODE=1
for g in pontianak anak_pontianak toyol penanggal hantu_air jiangshi orang_minyak \
         backdrop_moon backdrop_manor backdrop_gate backdrop_door backdrop_lane \
         props icons; do
  python3 "tools/art/$g.py" >/dev/null
  echo "ok  $g"
done
echo "public/art/ rebuilt ($(ls public/art/*.svg | wc -l | tr -d ' ') SVG files)"
