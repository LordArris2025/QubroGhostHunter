#!/usr/bin/env bash
# Renders public/art/<name>.svg (plus <name>-eyes.svg if it exists) on a dark backdrop to /tmp/<name>.png
# Usage: bash tools/art/render.sh toyol
set -eu
cd "$(dirname "$0")/../.."
N="$1"
if [ "${2:-}" != "" ]; then
  # Usage: render.sh <name> WxH  -> transparent prop on a dark backdrop at that size
  WW="${2%x*}"; HH="${2#*x}"
  cat > "/tmp/prev-$N.html" <<EOF
<html><body style="margin:0;background:radial-gradient(ellipse at 50% 40%,#2a3a58,#0a0e18 75%)">
<img src="file://$PWD/public/art/$N.svg" style="display:block;width:${WW}px;height:${HH}px"></body></html>
EOF
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --window-size="$WW,$HH" \
    --hide-scrollbars --virtual-time-budget=5000 --screenshot="/tmp/$N.png" "file:///tmp/prev-$N.html" >/dev/null 2>&1
  ls -la "/tmp/$N.png" | awk '{print $5, $9}'
  exit 0
fi
if [[ "$N" == backdrop-* ]]; then
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --window-size=1920,1080 \
    --hide-scrollbars --virtual-time-budget=5000 --screenshot="/tmp/$N.png" "file://$PWD/public/art/$N.svg" >/dev/null 2>&1
  ls -la "/tmp/$N.png" | awk '{print $5, $9}'
  exit 0
fi
EYES=""
[ -f "public/art/$N-eyes.svg" ] && EYES="<img src=\"file://$PWD/public/art/$N-eyes.svg\" style=\"position:absolute;inset:0\">"
cat > "/tmp/prev-$N.html" <<EOF
<html><body style="margin:0;background:radial-gradient(ellipse at 50% 40%,#22304a,#0a0e18 70%)"><div style="position:relative;width:1024px;height:1536px">
<img src="file://$PWD/public/art/$N.svg" style="position:absolute;inset:0">$EYES
</div></body></html>
EOF
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --window-size=1024,1536 \
  --hide-scrollbars --virtual-time-budget=5000 --screenshot="/tmp/$N.png" "file:///tmp/prev-$N.html" >/dev/null 2>&1
ls -la "/tmp/$N.png" | awk '{print $5, $9}'
