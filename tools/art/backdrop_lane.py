"""Generates public/art/backdrop-lane.svg (original art, 1920x1080).
Prologue scene 1: the graveyard lane. Rows of Malay gravestones (batu nisan) and an iron fence
recede toward the manor on the hill. Dead frangipani trees, low fog, big moon, an owl.
The player's view walking in. Run from the project root."""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common_scene import (W, H, f, smooth, rng, write, SCENE_FILTERS, sky, stars, moon, moon_defs,
                          fog_band, cloud, dead_tree, batu_nisan, frangipani_flower, kemboja_def)
R = rng(7505)
VP = (960, 470)   # vanishing point at the manor door
GY = 620          # ground horizon at the manor


def lane():
    """The lane as a gravel strip converging on the manor, with wheel ruts and stones."""
    g = [f'<path d="M280,{H} L1640,{H} L1040,{GY} L880,{GY} Z" fill="#0b1220"/>']
    g.append(f'<path d="M480,{H} L1440,{H} L1016,{GY} L904,{GY} Z" fill="#141d2e"/>')
    # ruts
    for t in (0.3, 0.7):
        x0 = 280 + (1640 - 280) * t
        x1 = 880 + (1040 - 880) * t
        g.append(f'<path d="M{f(x0)},{H} L{f(x1)},{GY}" stroke="#0a1018" stroke-width="14" opacity=".7"/>')
    # scattered stones, larger near the viewer
    for _ in range(70):
        t = R.uniform(0, 1) ** 0.6
        y = GY + (H - GY) * t
        half = 80 + (680 - 80) * t
        x = 960 + R.uniform(-half, half)
        r = 1 + 5 * t * R.uniform(0.5, 1.4)
        g.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(r)}" ry="{f(r * 0.5)}" fill="#232f44" opacity="{f(0.3 + 0.4 * t)}"/>')
    # moonlit centre
    g.append(f'<path d="M700,{H} L1220,{H} L990,{GY} L930,{GY} Z" fill="#2a3850" opacity=".28" filter="url(#blur30)"/>')
    return "".join(g)


def grave_row(side):
    """Receding rows of batu nisan pairs beside the lane."""
    g = []
    for i, t in enumerate((0.06, 0.2, 0.38, 0.6, 0.84)):
        y = GY + (H - GY) * t
        h = 34 + 200 * t
        off = 150 + 560 * t
        for k in range(2 + (1 if t > 0.5 else 0)):
            x = 960 + side * (off + k * (90 + 120 * t))
            if x < -40 or x > W + 40:
                continue
            g.append(batu_nisan(x, y, h, h * 0.42, lean=R.uniform(-4, 4) * t, color="#060a12", edge="#141d2c"))
            # a second smaller stone beside it (they come in pairs)
            g.append(batu_nisan(x + side * h * 0.62, y + 4, h * 0.72, h * 0.3, lean=R.uniform(-4, 4) * t, color="#060a12", edge="#141d2c"))
    return "".join(g)


def fence(side):
    """An iron fence receding toward the gate, posts and two rails."""
    g = []
    n = 7
    for i in range(n):
        t = i / (n - 1)
        tt = t ** 1.6
        y = GY + 8 + (H - GY) * tt
        x = 960 + side * (120 + 600 * tt)
        ph = 30 + 130 * tt
        g.append(f'<path d="M{f(x)},{f(y)} L{f(x)},{f(y - ph)}" stroke="#04060b" stroke-width="{f(2 + 5 * tt)}"/>')
        g.append(f'<circle cx="{f(x)}" cy="{f(y - ph - 5)}" r="{f(2 + 4 * tt)}" fill="#04060b"/>')
        if i > 0:
            pt = ((i - 1) / (n - 1)) ** 1.6
            py = GY + 8 + (H - GY) * pt
            px = 960 + side * (120 + 600 * pt)
            pph = 30 + 130 * pt
            for frac in (0.35, 0.7):
                g.append(f'<path d="M{f(px)},{f(py - pph * frac)} L{f(x)},{f(y - ph * frac)}" stroke="#04060b" stroke-width="{f(1.6 + 3 * tt)}"/>')
    return "".join(g)


body = [f'<rect width="{W}" height="{H}" fill="url(#skyG)"/>']
body.append(stars(R, 130, y_max=560))
body.append(moon(1330, 200, 130, R))
body.append(cloud(1330, 258, 300, 20, op=0.22))
body.append(cloud(420, 150, 340, 26, op=0.45))
# distant kampung rooflines and a coconut palm, far left and right, very dark
body.append('<g fill="#05080f" opacity=".9">'
            '<path d="M60,640 L130,596 L200,640 Z"/><rect x="96" y="640" width="70" height="34"/>'
            '<path d="M1620,630 L1700,584 L1780,630 Z"/><rect x="1658" y="630" width="86" height="40"/></g>')
# coconut palm silhouette, left
body.append('<g stroke="#04070d" fill="none" stroke-linecap="round">'
            '<path d="M330,690 C336,610 326,540 344,470" stroke-width="13"/>'
            '<path d="M344,472 C300,462 266,470 236,496" stroke-width="7"/>'
            '<path d="M344,470 C310,444 280,440 246,452" stroke-width="6"/>'
            '<path d="M346,468 C390,452 424,456 452,478" stroke-width="7"/>'
            '<path d="M345,466 C380,436 414,430 448,440" stroke-width="6"/>'
            '<path d="M344,470 C342,438 330,414 308,398" stroke-width="5.4"/></g>')
# the manor on the hill at the end of the lane (scaled up about its base)
body.append(f'<path d="M0,{GY + 30} Q480,{GY - 26} 960,{GY - 20} T1920,{GY + 24} L1920,{H} L0,{H} Z" fill="#060a12"/>')
body.append('<g transform="translate(960,600) scale(1.14) translate(-960,-600)"><g fill="#04060c">'
            '<rect x="846" y="478" width="228" height="120"/>'
            '<polygon points="826,482 890,428 1030,428 1094,482"/>'
            '<rect x="922" y="400" width="76" height="100"/>'
            '<polygon points="908,402 960,340 1012,402"/>'
            '<rect x="1058" y="436" width="16" height="60"/></g>'
            '<g stroke="#33415c" stroke-width="3" opacity=".55" fill="none">'
            '<path d="M826,482 L890,428 L1030,428"/><path d="M908,402 L960,340"/></g></g>')
# one warm window and the door slit (same scale-up as the manor)
body.append('<g transform="translate(960,600) scale(1.14) translate(-960,-600)">'
            '<g fill="#f2a54a"><rect x="884" y="520" width="16" height="26" opacity=".85"/>'
            '<rect x="956" y="540" width="8" height="58" opacity=".9"/>'
            '<rect x="1030" y="520" width="16" height="26" opacity=".4"/></g>'
            '<g fill="#f2a54a" filter="url(#blur6)" opacity=".5"><rect x="884" y="520" width="16" height="26"/><rect x="956" y="540" width="8" height="58"/></g></g>')
# the lane, fences and grave rows
body.append(lane())
body.append(fence(-1))
body.append(fence(1))
body.append(grave_row(-1))
body.append(grave_row(1))
# dead frangipani trees framing the view, with a few flowers left
body.append(dead_tree(R, 130, 1020, 560, 40, color="#03050a", depth=4))
body.append(dead_tree(R, 1790, 1030, 590, 44, color="#03050a", depth=4))
for _ in range(7):
    fx, fy = 130 + R.uniform(-70, 80), 460 + R.uniform(-60, 120)
    body.append(frangipani_flower(fx, fy, R.uniform(7, 11), rot=R.uniform(0, 72)))
for _ in range(6):
    fx, fy = 1790 + R.uniform(-80, 70), 450 + R.uniform(-50, 120)
    body.append(frangipani_flower(fx, fy, R.uniform(7, 11), rot=R.uniform(0, 72)))
# fog: many small patches drifting at different depths, not one sheet
patches = [(500, 680, 300, 22, 0.2), (1400, 690, 320, 24, 0.2), (960, 660, 340, 20, 0.16),
           (300, 800, 280, 34, 0.24), (1620, 820, 300, 36, 0.24), (900, 850, 380, 30, 0.2),
           (200, 960, 340, 44, 0.28), (760, 990, 400, 40, 0.26), (1400, 1000, 420, 44, 0.26),
           (1900, 950, 300, 40, 0.26), (960, 1060, 700, 40, 0.24)]
for px, py, rx, ry, op in patches:
    body.append(fog_band(px, py, rx, ry, op))
defs = sky() + moon_defs() + kemboja_def()
write("backdrop-lane.svg", "".join(body), defs_inner=defs, raw_defs=f"<defs>{SCENE_FILTERS}{defs}</defs>")
