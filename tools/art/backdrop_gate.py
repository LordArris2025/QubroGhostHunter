"""Generates public/art/backdrop-gate.svg (original art, 1920x1080).
Prologue scene 3: the iron gate, close. Left leaf closed, right leaf ajar (drawn foreshortened,
swung toward the viewer) with a dark opening between them showing the lane to the manor.
Pairs of red eyes watch from the bushes; only the nearest pair is bright. A small web with a
spider in a corner. Fog low. Run from the project root."""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common_scene import (W, H, f, smooth, rng, write, SCENE_FILTERS, sky, stars,
                          fog_band, eye_pair)
R = rng(7303)
BAR = "#06080e"
EDGE = "#1a2232"


def spear(x, y, s=1.0):
    return (f'<path d="M{f(x)},{f(y - 46 * s)} L{f(x + 9 * s)},{f(y - 12 * s)} L{f(x + 4 * s)},{f(y)} '
            f'L{f(x - 4 * s)},{f(y)} L{f(x - 9 * s)},{f(y - 12 * s)} Z" fill="{BAR}" stroke="{EDGE}" stroke-width="1.6"/>')


def scroll(cx, cy, r, start, sweep, width=7):
    a0, a1 = math.radians(start), math.radians(start + sweep)
    x0, y0 = cx + r * math.cos(a0), cy + r * math.sin(a0)
    x1, y1 = cx + r * math.cos(a1), cy + r * math.sin(a1)
    large = 1 if abs(sweep) > 180 else 0
    sw = 1 if sweep > 0 else 0
    return (f'<path d="M{f(x0)},{f(y0)} A{f(r)},{f(r)} 0 {large} {sw} {f(x1)},{f(y1)}" '
            f'fill="none" stroke="{BAR}" stroke-width="{width}" stroke-linecap="round"/>')


def c_scroll(cx, cy, r, flip=1):
    return (scroll(cx, cy, r, -90 if flip > 0 else 180, 240 * flip) +
            f'<circle cx="{f(cx + flip * r * 0.28)}" cy="{f(cy - r * 0.55)}" r="{f(r * 0.16)}" fill="{BAR}"/>')


def gate_leaf(x0, x1, top, bottom, compress=1.0):
    """One leaf: vertical bars, rails, spearheads, a scroll band. compress<1 foreshortens it."""
    n = max(3, int((x1 - x0) / (92 * compress)))
    step = (x1 - x0) / n
    g = []
    for i in range(n + 1):
        bx = x0 + i * step
        btop = top + (12 if i % 2 == 0 else 34)
        g.append(f'<path d="M{f(bx)},{f(btop - 40)} L{f(bx)},{f(bottom)}" stroke="{BAR}" stroke-width="{f(11 * compress + 3)}"/>')
        g.append(f'<path d="M{f(bx + 1.8)},{f(btop - 40)} L{f(bx + 1.8)},{f(bottom)}" stroke="{EDGE}" stroke-width="2" opacity=".7"/>')
        g.append(f'<g transform="translate({f(bx)},{f(btop - 40)}) scale({f(compress)},1)">{spear(0, 0)}</g>')
    for ry in (top + 150, top + 400, bottom - 90):
        g.append(f'<path d="M{f(x0)},{f(ry)} L{f(x1)},{f(ry)}" stroke="{BAR}" stroke-width="13"/>')
    mid = top + 275
    for i in range(n):
        cx = x0 + (i + 0.5) * step
        g.append(f'<g transform="translate({f(cx)},{f(mid)}) scale({f(compress)},1)">{c_scroll(0, 0, 52, flip=1 if i % 2 == 0 else -1)}</g>')
    return "".join(g)


def bush(cx, cy, rx, ry, R, color="#040610"):
    pts = []
    n = 14
    for i in range(n):
        a = math.pi * (i / (n - 1))
        r = 1 + R.uniform(-0.22, 0.22)
        pts.append((cx + rx * r * math.cos(a), cy - ry * r * math.sin(a)))
    pts += [(cx + rx * 1.15, cy + 8), (cx - rx * 1.15, cy + 8)]
    out = [f'<path d="{smooth(pts, closed=True)}" fill="{color}"/>']
    for _ in range(26):
        x = cx + R.uniform(-rx, rx)
        y = cy - R.uniform(0, ry)
        out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(R.uniform(1, 2.6))}" fill="#0a1220" opacity=".7"/>')
    return "".join(out)


def spider_web(x, y, size=1.0):
    """A small web fan spanning a corner: radial threads plus sagging cross threads."""
    g = [f'<g stroke="#cdd6e6" fill="none" opacity=".4">']
    angs = [-10, 22, 54, 84]
    L = 240 * size
    ends = [(x + L * math.cos(math.radians(a)), y + L * math.sin(math.radians(a))) for a in angs]
    for ex, ey in ends:
        g.append(f'<path d="M{f(x)},{f(y)} L{f(ex)},{f(ey)}" stroke-width="1.6"/>')
    for t in (0.36, 0.62, 0.85):
        seg = [(x + (ex - x) * t, y + (ey - y) * t + 20 * size * t) for ex, ey in ends]
        g.append(f'<path d="{smooth(seg)}" stroke-width="1.3"/>')
    g.append('</g>')
    return "".join(g)


body = [f'<rect width="{W}" height="{H}" fill="url(#skyG)"/>']
body.append(stars(R, 70, y_max=380))
body.append(f'<ellipse cx="420" cy="150" rx="420" ry="240" fill="url(#moonGlow)"/>')
body.append(f'<circle cx="420" cy="150" r="74" fill="url(#moonFace)"/>')
# ground and the lane through the gate, converging on the manor
body.append(f'<rect x="0" y="700" width="{W}" height="380" fill="#070a12"/>')
body.append(f'<path d="M820,1080 L1100,1080 L1006,706 L914,706 Z" fill="#0d1422"/>')
body.append(f'<path d="M846,1080 L1074,1080 L1000,706 L920,706 Z" fill="#141d2e" opacity=".7"/>')
# the manor far up the lane, framed by the opening (scaled about its base at y 700)
body.append('<g transform="translate(966,700) scale(1.25) translate(-966,-700)"><g fill="#05070d" opacity=".92"><rect x="884" y="592" width="152" height="68"/><polygon points="872,596 908,560 1092,560 1048,596"/><rect x="944" y="534" width="44" height="62"/><polygon points="936,536 966,494 996,536"/><rect x="1020" y="548" width="12" height="34"/></g>'
            '<g fill="#f2a54a" opacity=".8"><rect x="912" y="618" width="11" height="18"/><rect x="1000" y="618" width="11" height="18"/></g>'
            '<g fill="#f2a54a" opacity=".35" filter="url(#blur6)"><rect x="912" y="618" width="11" height="18"/><rect x="1000" y="618" width="11" height="18"/></g></g>')
# hedges flanking the lane
body.append(bush(700, 880, 240, 150, R, color="#03050c"))
body.append(bush(1240, 890, 250, 160, R, color="#03050c"))
# bushes behind the gate
body.append(bush(330, 780, 330, 190, R))
body.append(bush(1560, 790, 360, 200, R))
# eyes in the dark: only the nearest pair is bright
for ex, ey, s, bright in ((300, 700, 13, True), (560, 664, 8, False), (860, 690, 6, False),
                          (1180, 668, 7, False), (1420, 690, 10, False), (1660, 726, 15, False)):
    body.append(eye_pair(ex, ey, s, blur=True) if bright else eye_pair(ex, ey, s, color="#c81e1e", hot="#e05a48", blur=False))


# the gate: left leaf closed, right leaf ajar and foreshortened, shadow wedge behind it
body.append(f'<path d="M1060,190 L1260,250 L1260,1080 L1060,1080 Z" fill="#04060c" opacity=".85"/>')
body.append(gate_leaf(120, 860, 170, 1080))
body.append(gate_leaf(1060, 1700, 150, 1080, compress=0.68))
# stiles framing the opening
body.append(f'<rect x="846" y="140" width="26" height="940" fill="{BAR}" stroke="{EDGE}" stroke-width="2"/>')
body.append(f'<g transform="translate(859,132)">{spear(0, 0, 1.25)}</g>')
body.append(f'<rect x="1052" y="140" width="26" height="940" fill="{BAR}" stroke="{EDGE}" stroke-width="2"/>')
body.append(f'<g transform="translate(1065,132)">{spear(0, 0, 1.25)}</g>')
# a chain draped low between the leaves, with the lock ring
chain = []
for t_i in range(13):
    t = t_i / 12
    cx = 872 + (1052 - 872) * t
    cy = 700 + 90 * (1 - (2 * t - 1) ** 2)
    chain.append(f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="9" ry="5.4" fill="none" stroke="{BAR}" stroke-width="4.6" transform="rotate({f(-24 + 48 * t)} {f(cx)} {f(cy)})"/>')
body.append("".join(chain))
body.append(f'<circle cx="962" cy="812" r="34" fill="none" stroke="{BAR}" stroke-width="9"/>')
body.append(f'<circle cx="962" cy="812" r="34" fill="none" stroke="{EDGE}" stroke-width="1.8" opacity=".7"/>')
# a small web tucked between the left stile and the top rail, spider hanging below
body.append(spider_web(150, 326, size=0.62))
body.append('<path d="M222,392 L222,448" stroke="#cdd6e6" stroke-width="1.3" opacity=".5"/>')
body.append('<g fill="#04050a" stroke="#04050a"><ellipse cx="222" cy="458" rx="8" ry="10.5"/><circle cx="222" cy="443" r="5.2"/>'
            '<path d="M215,453 L201,442 M214,458 L198,458 M216,463 L202,475 M229,453 L243,442 M230,458 L246,458 M228,463 L242,475" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>')
# fog low
body.append(fog_band(500, 1020, 700, 60, 0.3))
body.append(fog_band(1450, 1030, 760, 60, 0.3))
defs = sky() + ('<radialGradient id="moonGlow"><stop offset="0" stop-color="#d6e4ff" stop-opacity=".42"/>'
                '<stop offset="1" stop-color="#d6e4ff" stop-opacity="0"/></radialGradient>'
                '<radialGradient id="moonFace" cx=".42" cy=".4" r=".75"><stop offset="0" stop-color="#fbfcff"/>'
                '<stop offset=".8" stop-color="#e9eef9"/><stop offset="1" stop-color="#ccd5e8"/></radialGradient>')
write("backdrop-gate.svg", "".join(body), defs_inner=defs, raw_defs=f"<defs>{SCENE_FILTERS}{defs}</defs>")
