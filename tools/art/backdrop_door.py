"""Generates public/art/backdrop-door.svg (original art, 1920x1080).
Prologue scene 4: the manor's front door, close. A stone gothic arch around a double door,
the right door ajar with a warm light slit, a lantern on the wall, cobwebs in the arch,
fallen frangipani on the steps, and a small pair of eyes low in the dark gap (the toyol).
Run from the project root."""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common_scene import (W, H, f, smooth, rng, write, SCENE_FILTERS, fog_band,
                          frangipani_flower, kemboja_def, eye_pair)
R = rng(7404)
DX = 960  # door centre x


def wall():
    """Stone wall: courses of large blocks, damp stains, rough texture."""
    g = [f'<rect width="{W}" height="{H}" fill="url(#wallG)"/>']
    y = 0
    row = 0
    while y < H:
        h = 108 + (row % 2) * 14
        x = -R.uniform(0, 90) if row % 2 == 0 else -R.uniform(90, 180)
        while x < W:
            w = R.uniform(190, 300)
            shade = R.uniform(-0.02, 0.03)
            g.append(f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{h}" fill="none" stroke="#060a12" stroke-width="3" opacity=".8"/>')
            if shade > 0:
                g.append(f'<rect x="{f(x + 4)}" y="{f(y + 4)}" width="{f(w - 8)}" height="{h - 8}" fill="#1a2334" opacity="{f(shade * 4)}"/>')
            x += w
        y += h
        row += 1
    # damp stains running down
    for sx, sw, sop in ((180, 130, 0.5), (1620, 170, 0.45), (700, 90, 0.35)):
        g.append(f'<path d="M{f(sx)},0 C{f(sx - 20)},300 {f(sx + 30)},640 {f(sx - 10)},{H} L{f(sx + sw)},{H} C{f(sx + sw - 26)},620 {f(sx + sw + 14)},290 {f(sx + sw - 8)},0 Z" fill="#05080f" opacity="{f(sop)}" filter="url(#blur30)"/>')
    g.append(f'<rect width="{W}" height="{H}" fill="url(#wallShadeD)" filter="url(#rough)"/>')
    return "".join(g)


def arch():
    """The gothic arch frame around the door, with a hood mould."""
    d_outer = (f"M{f(DX - 560)},{H} L{f(DX - 560)},480 Q{f(DX - 560)},220 {DX},110 Q{f(DX + 560)},220 {f(DX + 560)},480 L{f(DX + 560)},{H}")
    d_inner = (f"M{f(DX - 470)},{H} L{f(DX - 470)},500 Q{f(DX - 470)},280 {DX},190 Q{f(DX + 470)},280 {f(DX + 470)},500 L{f(DX + 470)},{H}")
    g = [f'<path d="{d_outer} L{f(DX + 470)},{H} L{f(DX + 470)},500 Q{f(DX + 470)},280 {DX},190 Q{f(DX - 470)},280 {f(DX - 470)},500 L{f(DX - 470)},{H} Z" fill="#131a28" stroke="#232f44" stroke-width="4" fill-rule="evenodd" filter="url(#stone)"/>']
    # voussoir stones along the arch
    for i in range(13):
        t = i / 12
        a = math.pi * (1 - t)
        ox, oy = DX - 515 * math.cos(a), 300 - 215 * math.sin(a) + 170
        g.append(f'<circle cx="{f(ox)}" cy="{f(oy)}" r="3" fill="#060a12" opacity=".5"/>')
    # inner darkness of the doorway
    g.append(f'<path d="{d_inner} Z" fill="#05070d"/>')
    return "".join(g), d_inner


def door_leaf(x_hinge, width, y_top, ajar=0.0):
    """A wooden door leaf hung at x_hinge, free edge at x_hinge+width.
    ajar>0 swings the free edge toward the viewer: the leaf is drawn foreshortened and the
    free edge moves back toward the hinge side and drops a little. Returns (svg, free_x)."""
    x_free = x_hinge + width
    g = []
    if ajar > 0:
        push = width * 0.3 * ajar
        xf = x_free + push  # free edge comes toward the viewer: drawn shifted outward and lower
        drop = 60 * ajar
        d = (f"M{f(x_hinge)},{f(y_top)} L{f(xf)},{f(y_top + 46)} "
             f"L{f(xf)},{f(H + drop)} L{f(x_hinge)},{f(H)} Z")
        g.append(f'<path d="{d}" fill="url(#woodG)" stroke="#06080e" stroke-width="6"/>')
        n = 6
        for i in range(1, n):
            t = i / n
            px0 = x_hinge + width * t
            px1 = x_hinge + width * t + push * t
            g.append(f'<path d="M{f(px0)},{f(y_top + 46 * t)} L{f(px1)},{f(H + drop * t)}" stroke="#0c0805" stroke-width="3.4" opacity=".85"/>')
        # studs along the free edge and a ring handle
        for sy in range(int(y_top) + 110, H - 40, 140):
            g.append(f'<circle cx="{f(xf - 24)}" cy="{f(sy)}" r="6" fill="#241a10" stroke="#06080e" stroke-width="2"/>')
        ring_y = y_top + 330
        g.append(f'<circle cx="{f(xf - 44)}" cy="{f(ring_y)}" r="26" fill="none" stroke="#3a2a16" stroke-width="8"/>')
        g.append(f'<circle cx="{f(xf - 44)}" cy="{f(ring_y - 26)}" r="9" fill="#3a2a16"/>')
        # lit outer edge of the swung door
        g.append(f'<path d="M{f(xf)},{f(y_top + 46)} L{f(xf)},{f(H + drop)}" stroke="#3a2c1a" stroke-width="4" opacity=".8"/>')
        return "".join(g), xf
    d = f"M{f(x_hinge)},{f(y_top)} L{f(x_free)},{f(y_top)} L{f(x_free)},{f(H)} L{f(x_hinge)},{f(H)} Z"
    g.append(f'<path d="{d}" fill="url(#woodG)" stroke="#06080e" stroke-width="6"/>')
    n = 6
    for i in range(1, n):
        px = x_hinge + width * i / n
        g.append(f'<path d="M{f(px)},{f(y_top + 6)} L{f(px)},{f(H)}" stroke="#0c0805" stroke-width="3.4" opacity=".85"/>')
    for sx in range(int(x_hinge) + 60, int(x_free) - 30, 110):
        for sy in range(int(y_top) + 90, H - 60, 150):
            g.append(f'<circle cx="{f(sx)}" cy="{f(sy)}" r="6" fill="#241a10" stroke="#06080e" stroke-width="2"/>')
    return "".join(g), x_free


def lantern(x, y):
    g = [f'<path d="M{f(x - 70)},{f(y - 96)} q30,-40 70,-40 q40,0 70,40" fill="none" stroke="#0a0d15" stroke-width="8"/>',
         f'<rect x="{f(x - 56)}" y="{f(y - 100)}" width="112" height="150" rx="10" fill="#0a0d15" stroke="#232f44" stroke-width="3.5"/>',
         f'<path d="M{f(x - 62)},{f(y - 100)} L{f(x)},{f(y - 148)} L{f(x + 62)},{f(y - 100)} Z" fill="#06080e" stroke="#232f44" stroke-width="3"/>']
    # candle and flame
    g.append(f'<rect x="{f(x - 12)}" y="{f(y - 16)}" width="24" height="58" fill="#e8d7ae"/>')
    g.append(f'<ellipse cx="{f(x)}" cy="{f(y - 26)}" rx="10" ry="22" fill="#ffd88a" filter="url(#blur6)"/>')
    g.append(f'<path d="M{f(x)},{f(y - 46)} C{f(x + 8)},{f(y - 30)} {f(x + 6)},{f(y - 16)} {f(x)},{f(y - 12)} C{f(x - 6)},{f(y - 16)} {f(x - 8)},{f(y - 30)} {f(x)},{f(y - 46)} Z" fill="#ffbe5a"/>')
    g.append(f'<ellipse cx="{f(x)}" cy="{f(y - 20)}" rx="90" ry="110" fill="url(#warmGlow)"/>')
    return "".join(g)


def cobweb(cx, cy, angs, L, op=0.4):
    """A web fan anchored in a corner of the arch."""
    g = [f'<g stroke="#cdd6e6" fill="none" opacity="{f(op)}">']
    ends = [(cx + L * math.cos(math.radians(a)), cy + L * math.sin(math.radians(a))) for a in angs]
    for ex, ey in ends:
        g.append(f'<path d="M{f(cx)},{f(cy)} L{f(ex)},{f(ey)}" stroke-width="1.7"/>')
    for t in (0.4, 0.68, 0.9):
        seg = [(cx + (ex - cx) * t, cy + (ey - cy) * t + 24 * t) for ex, ey in ends]
        g.append(f'<path d="{smooth(seg)}" stroke-width="1.3"/>')
    g.append('</g>')
    return "".join(g)


body = [wall()]
arch_svg, d_inner = arch()
body.append(arch_svg)
# the doorway: left door closed (hinge left), right door ajar (hinge right), gap at the centre
y_top = 300
leaf_l, _ = door_leaf(DX - 470, 460, y_top, ajar=0.0)
body.append(leaf_l)
# right door, hinge at the right jamb, swung out toward the viewer:
# the free edge draws back toward the hinge and drops, so the leaf foreshortens
hinge_r = DX + 470
w_r = 460
k = 0.769  # foreshorten factor (1 - 0.42*0.55)
free_x = hinge_r - w_r * k
drop = 33
rd = [f'<path d="M{f(hinge_r)},{f(y_top)} L{f(free_x)},{f(y_top + 46)} L{f(free_x)},{f(H + drop)} L{f(hinge_r)},{f(H)} Z" fill="url(#woodG)" stroke="#06080e" stroke-width="6"/>']
for i in range(1, 6):
    xc = hinge_r - w_r * i / 6
    xd = hinge_r - w_r * k * i / 6
    rd.append(f'<path d="M{f(xc)},{f(y_top + 4)} L{f(xd)},{f(H + drop * i / 6)}" stroke="#0c0805" stroke-width="3.4" opacity=".85"/>')
for sy in range(int(y_top) + 110, H - 40, 140):
    rd.append(f'<circle cx="{f(free_x + 26)}" cy="{f(sy)}" r="6" fill="#241a10" stroke="#06080e" stroke-width="2"/>')
ring_y = y_top + 330
rd.append(f'<circle cx="{f(free_x + 44)}" cy="{f(ring_y)}" r="26" fill="none" stroke="#3a2a16" stroke-width="8"/>')
rd.append(f'<circle cx="{f(free_x + 44)}" cy="{f(ring_y - 26)}" r="9" fill="#3a2a16"/>')
rd.append(f'<path d="M{f(free_x)},{f(y_top + 46)} L{f(free_x)},{f(H + drop)}" stroke="#3a2c1a" stroke-width="4" opacity=".8"/>')
body.append("".join(rd))
# the warm gap between the leaves, with hints of a hall inside
gap_l, gap_r = DX - 10, free_x - 6
body.append(f'<path d="M{f(gap_l)},{f(y_top + 6)} L{f(gap_r)},{f(y_top + 60)} L{f(gap_r)},{H} L{f(gap_l)},{H} Z" fill="url(#warmGap)"/>')
# depth inside: a darker back wall on the right and a door frame line
body.append(f'<path d="M{f(gap_r - 40)},{f(y_top + 52)} L{f(gap_r)},{f(y_top + 60)} L{f(gap_r)},{H} L{f(gap_r - 40)},{H} Z" fill="#8a5424" opacity=".8"/>')
body.append(f'<path d="M{f(gap_l + 34)},{f(y_top + 40)} L{f(gap_l + 34)},{H}" stroke="#a86a2c" stroke-width="3" opacity=".6"/>')
# a candle stand hint inside, left of the gap
body.append(f'<path d="M{f(gap_l + 60)},{f(H - 220)} l0,130" stroke="#5a3818" stroke-width="4"/>')
body.append(f'<path d="M{f(gap_l + 48)},{f(H - 88)} l24,0 M{f(gap_l + 52)},{f(H - 220)} l16,0" stroke="#5a3818" stroke-width="4"/>')
body.append(f'<ellipse cx="{f(gap_l + 60)}" cy="{f(H - 232)}" rx="7" ry="14" fill="#ffd88a" filter="url(#blur6)"/>')
body.append(f'<path d="M{f(gap_l)},{f(y_top + 6)} L{f(gap_r)},{f(y_top + 60)}" stroke="#ffcf8a" stroke-width="3.4" opacity=".7" filter="url(#blur2)"/>')
body.append(f'<path d="M{f(gap_l)},{f(y_top + 6)} L{f(gap_l)},{H}" stroke="#ffcf8a" stroke-width="3" opacity=".55" filter="url(#blur2)"/>')
# the swung door's thickness along its free edge
body.append(f'<path d="M{f(free_x)},{f(y_top + 46)} L{f(free_x + 14)},{f(y_top + 54)} L{f(free_x + 14)},{f(H + drop + 10)} L{f(free_x)},{f(H + drop)} Z" fill="#0c0805"/>')
# light spilling out onto the steps
body.append(f'<path d="M{f(gap_l - 10)},{H - 30} L{f(gap_r + 10)},{H - 30} L{f(gap_r + 260)},{H} L{f(gap_l - 260)},{H} Z" fill="#f2a54a" opacity=".13" filter="url(#blur30)"/>')
body.append(f'<ellipse cx="{f((gap_l + gap_r) / 2)}" cy="{f(H - 8)}" rx="300" ry="30" fill="#f2a54a" opacity=".1" filter="url(#blur30)"/>')
# the toyol's small eyes, low in the gap's dark lower edge
body.append(eye_pair((gap_l + gap_r) / 2 + 10, H - 96, 7, color="#ff1a1a", hot="#ff8a68"))
# lantern on the left wall
body.append(lantern(300, 420))
# cobwebs in the arch corners, clear of the gap
body.append(cobweb(DX - 465, 330, [-16, 14, 44, 72], 270, op=0.3))
body.append(cobweb(DX + 465, 340, [112, 140, 166, 192], 240, op=0.26))
# steps and fallen frangipani
for s in range(3):
    body.append(f'<rect x="{DX - 620 - s * 60}" y="{H - 6 - s * 0}" width="{1240 + s * 120}" height="{10 + s * 2}" fill="#0a0e16" opacity="{.5 - s * .12}"/>')
for fx, fy, fr, rot in ((640, 1010, 16, 20), (700, 1032, 13, 130), (1230, 1020, 15, 260), (1290, 1044, 12, 75), (580, 1046, 11, 300)):
    body.append(frangipani_flower(fx, fy, fr, rot=rot, fallen=True))
body.append(fog_band(300, 1060, 500, 40, 0.22))
body.append(fog_band(1620, 1064, 520, 40, 0.22))
defs = ('<linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1220"/>'
        '<stop offset=".55" stop-color="#111a2a"/><stop offset="1" stop-color="#0a0f1a"/></linearGradient>'
        '<linearGradient id="wallShadeD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/>'
        '<stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>'
        '<linearGradient id="woodG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241a12"/>'
        '<stop offset=".6" stop-color="#1a120c"/><stop offset="1" stop-color="#120c08"/></linearGradient>'
        '<linearGradient id="warmGap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9822e"/>'
        '<stop offset=".55" stop-color="#f2a54a"/><stop offset="1" stop-color="#8a5424"/></linearGradient>'
        '<radialGradient id="warmGlow"><stop offset="0" stop-color="#f2a54a" stop-opacity=".4"/>'
        '<stop offset="1" stop-color="#f2a54a" stop-opacity="0"/></radialGradient>') + kemboja_def()
write("backdrop-door.svg", "".join(body), defs_inner=defs, raw_defs=f"<defs>{SCENE_FILTERS}{defs}</defs>")
