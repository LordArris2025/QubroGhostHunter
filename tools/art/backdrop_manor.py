"""Generates public/art/backdrop-manor.svg (original art, 1920x1080).
The manor establishing shot: a gothic colonial manor on a rise, mansard roof with dormers,
a central tower, chimneys, one warm window among cold dark ones, frangipani and dead trees,
fog at the base. Run from the project root."""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common_scene import (W, H, f, smooth, rng, write, SCENE_FILTERS, sky, stars, moon, moon_defs,
                          fog_band, cloud, dead_tree, frangipani_flower, kemboja_def)
R = rng(7202)
GROUND = 900          # y of the ground line at the manor
MX = 960              # manor centre x


def gothic_window(x, y, w, h, lit=None, broken=False):
    """A pointed-arch window. lit: None dark, 'warm' amber, 'cold' faint blue."""
    d = (f"M{f(x - w / 2)},{f(y)} L{f(x - w / 2)},{f(y - h * 0.55)} "
         f"Q{f(x - w / 2)},{f(y - h * 0.9)} {f(x)},{f(y - h)} "
         f"Q{f(x + w / 2)},{f(y - h * 0.9)} {f(x + w / 2)},{f(y - h * 0.55)} L{f(x + w / 2)},{f(y)} Z")
    g = []
    if lit:
        col = "#f2a54a" if lit == "warm" else "#4a5f88"
        op = ".8" if lit == "warm" else ".45"
        glow = f'<path d="{d}" fill="{col}" filter="url(#blur14)" opacity=".5"/>' if lit == "warm" else ""
        g.append(glow)
        g.append(f'<path d="{d}" fill="{col}" opacity="{op}"/>')
        if lit == "warm":  # curtain half drawn
            g.append(f'<path d="M{f(x - w / 2)},{f(y)} L{f(x - w / 2)},{f(y - h * 0.55)} Q{f(x - w / 2)},{f(y - h * 0.9)} {f(x)},{f(y - h)} L{f(x - w * 0.08)},{f(y - h * 0.62)} L{f(x - w * 0.14)},{f(y)} Z" fill="#8a5424" opacity=".6"/>')
    else:
        g.append(f'<path d="{d}" fill="#060a12" stroke="#1c2636" stroke-width="2"/>')
    # mullions
    g.append(f'<path d="M{f(x)},{f(y)} L{f(x)},{f(y - h * 0.82)} M{f(x - w / 2)},{f(y - h * 0.42)} L{f(x + w / 2)},{f(y - h * 0.42)}" stroke="#10151f" stroke-width="3" fill="none"/>')
    if broken:
        g.append(f'<path d="M{f(x - w * 0.2)},{f(y - h * 0.42)} L{f(x + w * 0.14)},{f(y - h * 0.2)}" stroke="#060a12" stroke-width="5"/>')
    return "".join(g)


def dormer(x, y, w, h, lit=False):
    """A roof dormer with its own little gable and window."""
    g = [f'<path d="M{f(x - w / 2)},{f(y)} L{f(x - w / 2)},{f(y - h * 0.55)} L{f(x)},{f(y - h)} L{f(x + w / 2)},{f(y - h * 0.55)} L{f(x + w / 2)},{f(y)} Z" fill="#0a0e18" stroke="#1a2434" stroke-width="2.5"/>']
    g.append(f'<path d="M{f(x - w * 0.62)},{f(y - h * 0.5)} L{f(x)},{f(y - h * 1.12)} L{f(x + w * 0.62)},{f(y - h * 0.5)}" fill="none" stroke="#232f44" stroke-width="3"/>')
    g.append(gothic_window(x, y - h * 0.06, w * 0.42, h * 0.62, lit="cold" if lit else None))
    return "".join(g)


def chimney(x, y, w, h, pots=2):
    g = [f'<rect x="{f(x - w / 2)}" y="{f(y - h)}" width="{f(w)}" height="{f(h)}" fill="#0a0e18" stroke="#1a2434" stroke-width="2"/>',
         f'<rect x="{f(x - w / 2 - 4)}" y="{f(y - h - 10)}" width="{f(w + 8)}" height="12" fill="#0d1119" stroke="#1a2434" stroke-width="2"/>']
    for k in range(pots):
        px = x - w / 2 + (k + 0.5) * (w / pots)
        g.append(f'<rect x="{f(px - 5)}" y="{f(y - h - 30)}" width="10" height="22" fill="#0a0e18" stroke="#1a2434" stroke-width="1.6"/>')
    # a wisp of smoke
    g.append(f'<path d="{smooth([(x, y - h - 34), (x + 24, y - h - 90), (x - 10, y - h - 150), (x + 30, y - h - 210)])}" fill="none" stroke="#8a9ab6" stroke-width="9" opacity=".18" filter="url(#blur14)"/>')
    return "".join(g)


def manor():
    g = ['<g>']
    # main block: 3 storeys
    g.append(f'<rect x="{MX - 420}" y="{GROUND - 380}" width="840" height="380" fill="#0b0f18" stroke="#1c2636" stroke-width="3" filter="url(#stone)"/>')
    # corner quoins
    for qx in (MX - 420, MX + 404):
        for qy in range(0, 8):
            g.append(f'<rect x="{f(qx)}" y="{f(GROUND - 60 - qy * 44)}" width="16" height="26" fill="#10151f" opacity=".5"/>')
    # mansard roof
    g.append(f'<path d="M{f(MX - 452)},{f(GROUND - 380)} L{f(MX - 372)},{f(GROUND - 520)} L{f(MX + 372)},{f(GROUND - 520)} L{f(MX + 452)},{f(GROUND - 380)} Z" fill="#080b12" stroke="#1c2636" stroke-width="3"/>')
    # slate courses on the mansard
    for k in range(4):
        yy = GROUND - 402 - k * 32
        inset = 442 - k * 20
        g.append(f'<path d="M{f(MX - inset)},{f(yy)} L{f(MX + inset)},{f(yy)}" stroke="#151d2c" stroke-width="3" opacity=".8"/>')
    g.append(f'<path d="M{f(MX - 372)},{f(GROUND - 520)} L{f(MX + 372)},{f(GROUND - 520)}" stroke="#232f44" stroke-width="5"/>')
    # iron cresting along the ridge
    for cx in range(MX - 360, MX + 361, 24):
        g.append(f'<path d="M{f(cx)},{f(GROUND - 520)} l0,-10 m-4,4 l4,-8 l4,8" stroke="#232f44" stroke-width="2.4" fill="none"/>')
    return g


def tower():
    """Central tower: taller, with a steep pointed roof and a lit cold window."""
    g = []
    g.append(f'<rect x="{MX - 110}" y="{GROUND - 560}" width="220" height="560" fill="#0d1119" stroke="#1c2636" stroke-width="3" filter="url(#stone)"/>')
    # string courses
    for yy in (GROUND - 200, GROUND - 380, GROUND - 540):
        g.append(f'<path d="M{f(MX - 116)},{f(yy)} L{f(MX + 116)},{f(yy)}" stroke="#1a2434" stroke-width="5"/>')
    # steep roof with a plain finial spike (no vane: it read as a cross)
    g.append(f'<path d="M{f(MX - 128)},{f(GROUND - 560)} L{f(MX)},{f(GROUND - 760)} L{f(MX + 128)},{f(GROUND - 560)} Z" fill="#070a10" stroke="#1c2636" stroke-width="3"/>')
    g.append(f'<path d="M{f(MX)},{f(GROUND - 756)} L{f(MX)},{f(GROUND - 812)}" stroke="#232f44" stroke-width="4"/>')
    g.append(f'<path d="M{f(MX - 8)},{f(GROUND - 792)} L{f(MX)},{f(GROUND - 826)} L{f(MX + 8)},{f(GROUND - 792)} Z" fill="#232f44"/>')
    g.append(f'<circle cx="{MX}" cy="{f(GROUND - 758)}" r="7" fill="#1c2636"/>')
    # tower windows: the top one faintly cold, as if something passed
    g.append(gothic_window(MX, GROUND - 610, 56, 110, lit="cold"))
    g.append(f'<path d="M{f(MX - 20)},{f(GROUND - 660)} q20,-14 40,0" stroke="#6a7f9f" stroke-width="2" fill="none" opacity=".5"/>')
    g.append(gothic_window(MX, GROUND - 440, 50, 100))
    g.append(gothic_window(MX, GROUND - 260, 50, 100, broken=True))
    return g


body = [f'<rect width="{W}" height="{H}" fill="url(#skyG)"/>']
body.append(stars(R, 120, y_max=520))
body.append(moon(400, 240, 120, R))
body.append(cloud(620, 330, 340, 22, op=0.35))
body.append(cloud(1500, 180, 360, 30, op=0.4))
# a few bats near the moon and the tower
for bx, by, bs in ((560, 180, 1.0), (640, 250, 0.8), (1140, 220, 1.1), (1240, 300, 0.7)):
    body.append(f'<g transform="translate({bx},{by}) scale({bs})" fill="#05070d">'
                '<path d="M0,0 Q-12,-10 -24,-4 Q-16,-2 -14,4 Q-22,2 -30,8 Q-16,10 -8,8 Q-4,12 0,12 Q4,12 8,8 Q16,10 30,8 Q22,2 14,4 Q16,-2 24,-4 Q12,-10 0,0Z"/></g>')
# distant treeline
body.append(f'<path d="M0,{GROUND - 40} Q240,{GROUND - 130} 480,{GROUND - 70} T960,{GROUND - 90} T1440,{GROUND - 66} T1920,{GROUND - 96} L1920,{GROUND} L0,{GROUND} Z" fill="#060a12" opacity=".9"/>')
# the manor on its rise
body.append(f'<path d="M0,{GROUND} Q480,{GROUND - 60} 960,{GROUND - 50} T1920,{GROUND - 20} L1920,{H} L0,{H} Z" fill="#070a10"/>')
body += manor()
body += tower()
body.append('</g>')


# dormers and chimneys on the main roof
for i, dx in enumerate((-300, -170, 170, 300)):
    body.append(dormer(MX + dx, GROUND - 396, 74, 96, lit=(i == 3)))
body.append(chimney(MX - 356, GROUND - 500, 44, 90))
body.append(chimney(MX + 340, GROUND - 508, 50, 104, pots=3))
# windows: two floors on the main block; one warm window, ground floor left
for floor_y, wh in ((GROUND - 60, 120), (GROUND - 220, 130)):
    for dx in (-340, -230, 230, 340):
        lit = "warm" if (floor_y == GROUND - 60 and dx == -230) else None
        body.append(gothic_window(MX + dx, floor_y, 54, wh, lit=lit, broken=(floor_y == GROUND - 220 and dx == 340)))
# porch with pointed arch and a door ajar
body.append(f'<path d="M{f(MX - 90)},{GROUND} L{f(MX - 90)},{f(GROUND - 150)} Q{f(MX - 90)},{f(GROUND - 210)} {MX},{f(GROUND - 236)} Q{f(MX + 90)},{f(GROUND - 210)} {f(MX + 90)},{f(GROUND - 150)} L{f(MX + 90)},{GROUND} Z" fill="#080b12" stroke="#1c2636" stroke-width="3"/>')
body.append(f'<rect x="{MX - 34}" y="{GROUND - 168}" width="68" height="168" fill="#17110c" stroke="#06080e" stroke-width="4"/>')
body.append(f'<rect x="{MX - 3}" y="{GROUND - 168}" width="6" height="168" fill="#f2a54a" opacity=".85"/>')
body.append(f'<rect x="{MX - 3}" y="{GROUND - 168}" width="6" height="168" fill="#f2a54a" opacity=".7" filter="url(#blur6)"/>')
body.append(f'<ellipse cx="{MX}" cy="{GROUND - 4}" rx="180" ry="26" fill="#f2a54a" opacity=".1" filter="url(#blur30)"/>')
# steps
for s in range(3):
    body.append(f'<rect x="{MX - 120 - s * 18}" y="{f(GROUND + 6 + s * 14)}" width="{240 + s * 36}" height="12" fill="#0a0e14" stroke="#1a2434" stroke-width="1.6"/>')
# frangipani tree, left, with pale flowers; dead tree, right
body.append(dead_tree(R, 300, GROUND + 30, 380, 26, color="#04060b", depth=3))
for _ in range(9):
    fx, fy = 300 + R.uniform(-150, 150), GROUND - 340 + R.uniform(-60, 90)
    body.append(frangipani_flower(fx, fy, R.uniform(9, 14), rot=R.uniform(0, 72)))
body.append(dead_tree(R, 1640, GROUND + 40, 430, 30, color="#03050a", depth=4))
# moonlight from the left: faint lit edges on roof slopes, tower and left wall
edge = "#33415c"
body.append(f'<path d="M{f(MX - 452)},{f(GROUND - 380)} L{f(MX - 372)},{f(GROUND - 520)}" stroke="{edge}" stroke-width="3.5" opacity=".7"/>')
body.append(f'<path d="M{f(MX - 128)},{f(GROUND - 560)} L{f(MX)},{f(GROUND - 756)}" stroke="{edge}" stroke-width="3" opacity=".6"/>')
body.append(f'<path d="M{f(MX - 420)},{f(GROUND - 380)} L{f(MX - 420)},{GROUND}" stroke="{edge}" stroke-width="3" opacity=".45"/>')
body.append(f'<path d="M{f(MX - 110)},{f(GROUND - 560)} L{f(MX - 110)},{GROUND}" stroke="{edge}" stroke-width="2.5" opacity=".4"/>')
body.append(f'<rect x="{MX - 420}" y="{GROUND - 380}" width="840" height="380" fill="url(#wallShade)"/>')
body.append(f'<rect x="{MX - 110}" y="{GROUND - 560}" width="220" height="560" fill="url(#wallShade)"/>')
# fog
body.append(fog_band(500, GROUND + 60, 700, 60, 0.3))
body.append(fog_band(1450, GROUND + 80, 760, 70, 0.28))
body.append(fog_band(960, GROUND - 10, 620, 34, 0.22))
defs = sky() + moon_defs() + kemboja_def() + ('<linearGradient id="wallShade" x1="0" y1="0" x2="1" y2=".4">'
     '<stop offset="0" stop-color="#2a3850" stop-opacity=".16"/><stop offset=".5" stop-color="#2a3850" stop-opacity=".05"/>'
     '<stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>')
write("backdrop-manor.svg", "".join(body), defs_inner=defs, raw_defs=f"<defs>{SCENE_FILTERS}{defs}</defs>")
