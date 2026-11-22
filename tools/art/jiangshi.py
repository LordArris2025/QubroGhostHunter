"""Generates public/art/jiangshi.svg and jiangshi-eyes.svg (original art).

A stiff corpse in an embroidered Qing-style official robe, round official hat, a yellow paper
talisman hanging from the brim (abstract red brush marks, no real script), grey-green skin,
long nails, arms held forward, feet together mid-hop. Not based on any film design.
"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import f, smooth, write, rng, eyes_svg

R = rng(5505)
CX = 512
EYES = [(462, 382), (562, 382)]

DEFS = """
  <linearGradient id="robe" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#06120f"/><stop offset=".3" stop-color="#123a32"/><stop offset=".5" stop-color="#1b4a40"/>
    <stop offset=".72" stop-color="#0f3029"/><stop offset="1" stop-color="#040b09"/>
  </linearGradient>
  <linearGradient id="skinJ" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#55664f"/><stop offset=".5" stop-color="#93a28a"/><stop offset="1" stop-color="#4a5a46"/>
  </linearGradient>
  <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f2d65a"/><stop offset="1" stop-color="#c9a43a"/>
  </linearGradient>
  <linearGradient id="goldJ" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f6dc90"/><stop offset=".5" stop-color="#c79a40"/><stop offset="1" stop-color="#6e4c1a"/>
  </linearGradient>
  <radialGradient id="shadowJ"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="auraJ" cx=".5" cy=".4" r=".5">
    <stop offset="0" stop-color="#7fe3a0" stop-opacity=".1"/><stop offset=".6" stop-color="#1f5a40" stop-opacity=".04"/><stop offset=".95" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
"""


def robe():
    hem_y = 1330
    shape = smooth([(CX - 70, 470), (CX - 168, 520), (CX - 196, 700), (CX - 214, 1000), (CX - 236, hem_y),
                    (CX, hem_y + 16), (CX + 236, hem_y), (CX + 214, 1000), (CX + 196, 700), (CX + 168, 520), (CX + 70, 470)], closed=True)
    out = [f'<path d="{shape}" fill="url(#robe)"/>']
    out.append(f'<clipPath id="robeClip"><path d="{shape}"/></clipPath><g clip-path="url(#robeClip)">')
    cols = ["#7a1a1a", "#c79a40", "#2a5aa0", "#e8e0c8", "#1b4a40"]
    for k in range(10):
        y = hem_y - 150 + k * 16
        band = "M" + " ".join(f"{f(CX - 270 + i * 18)},{f(y + 8 * math.sin(i * 0.7 + k * 0.9))}" for i in range(31))
        out.append(f'<path d="{band}" stroke="{cols[k % 5]}" stroke-width="13" fill="none" opacity=".72" stroke-linejoin="round"/>')
    wave = "M" + " ".join(f"{f(CX - 260 + i * 26)},{f(hem_y - 165 + (10 if i % 2 else -10))}" for i in range(21))
    out.append(f'<path d="{wave}" stroke="#e8e0c8" stroke-width="5" fill="none" opacity=".8"/>')
    for i in range(7):
        x = CX - 210 + i * 70
        out.append(f'<path d="M{x},{hem_y - 200} q20,-30 40,0 q-10,-14 -20,-2" stroke="#c79a40" stroke-width="3" fill="none" opacity=".75"/>')
    for k in range(5):
        x = CX - 150 + k * 75 + R.uniform(-10, 10)
        out.append(f'<path d="{smooth([(x, 560), (x + R.uniform(-12, 12), 900), (x + R.uniform(-18, 18), 1300)])}" stroke="#020605" stroke-opacity=".5" stroke-width="{f(R.uniform(10, 18))}" fill="none" filter="url(#blur8)"/>')
    out.append(f'<path d="M{CX},480 V{hem_y}" stroke="#c79a40" stroke-width="3" opacity=".6"/>')
    out.append("</g>")
    for cx_, cy_, sc in ((CX - 120, 560, 1.0), (CX + 120, 560, 1.0), (CX - 150, 860, 0.9), (CX + 150, 860, 0.9), (CX - 120, 1040, 0.8), (CX + 120, 1040, 0.8)):
        out.append(cloud(cx_, cy_, sc))
    out.append(rank_badge(CX, 690))
    out.append(f'<path d="{shape}" fill="none" stroke="#9fe0c0" stroke-opacity=".3" stroke-width="4" filter="url(#blur3)"/>')
    return "\n".join(out)


def cloud(x, y, s):
    """An auspicious-cloud scroll in gold thread."""
    d = (f"M{f(x - 40 * s)},{f(y)} q{f(10 * s)},{f(-26 * s)} {f(30 * s)},{f(-10 * s)} q{f(10 * s)},{f(-24 * s)} {f(32 * s)},{f(-4 * s)} "
         f"q{f(24 * s)},{f(-6 * s)} {f(22 * s)},{f(18 * s)} q{f(-10 * s)},{f(16 * s)} {f(-26 * s)},{f(4 * s)}")
    return (f'<path d="{d}" stroke="#c79a40" stroke-width="{f(3 * s)}" fill="none" opacity=".75"/>'
            f'<circle cx="{f(x + 22 * s)}" cy="{f(y + 2 * s)}" r="{f(5 * s)}" fill="none" stroke="#c79a40" stroke-width="{f(2 * s)}" opacity=".75"/>')


def rank_badge(x, y):
    """A square embroidered badge with an original crane-like bird over clouds and waves."""
    out = [f'<rect x="{x - 86}" y="{y - 86}" width="172" height="172" fill="#0b1f3a" stroke="url(#goldJ)" stroke-width="6"/>']
    out.append(f'<rect x="{x - 74}" y="{y - 74}" width="148" height="148" fill="none" stroke="#c79a40" stroke-width="2" stroke-dasharray="6 4"/>')
    out.append(f'<circle cx="{x + 40}" cy="{y - 44}" r="14" fill="#a8162a"/>')
    body = smooth([(x - 24, y + 4), (x + 4, y - 10), (x + 30, y - 4), (x + 22, y + 14), (x - 6, y + 18)], closed=True)
    out.append(f'<path d="{body}" fill="#f2efe4"/>')
    out.append(f'<path d="M{x + 24},{y - 6} q16,-22 4,-44 q-6,-10 6,-16" stroke="#f2efe4" stroke-width="6" fill="none" stroke-linecap="round"/>')
    out.append(f'<path d="M{x + 34},{y - 66} l16,6" stroke="#2a2a2a" stroke-width="4" stroke-linecap="round"/><circle cx="{x + 32}" cy="{y - 68}" r="5" fill="#a8162a"/>')
    out.append(f'<path d="M{x - 4},{y - 6} q-40,-50 -66,-30 q30,0 40,24 q-34,-18 -50,4 q30,-4 44,14Z" fill="#f2efe4" stroke="#c7c0a8" stroke-width="1"/>')
    out.append(f'<path d="M{x - 66},{y - 30} l-4,-8 M{x - 60},{y - 20} l-6,-6" stroke="#1a1a1a" stroke-width="3"/>')
    out.append(f'<path d="M{x - 2},{y + 16} l-8,34 M{x + 8},{y + 16} l2,34" stroke="#2a2a2a" stroke-width="3"/>')
    out.append(f'<path d="M{x - 66},{y + 56} q16,-14 32,0 t32,0 t32,0 t32,0" stroke="#4a8acf" stroke-width="4" fill="none"/>')
    out.append(f'<path d="M{x - 60},{y - 50} q12,-10 24,0 q-6,10 -24,0Z" fill="#c79a40" opacity=".8"/>')
    return "".join(out)


def arm(side):
    """Arm held stiffly forward: a short foreshortened upper sleeve with a long hanging cuff."""
    sx = CX + side * 160
    sleeve = smooth([(sx - side * 10, 500), (sx + side * 70, 540), (sx + side * 108, 600), (sx + side * 96, 720),
                     (sx + side * 70, 900), (sx + side * 20, 940), (sx - side * 10, 760), (sx - side * 30, 600)], closed=True)
    out = [f'<g filter="url(#cloth)"><path d="{sleeve}" fill="url(#robe)"/></g>']
    out.append(f'<path d="M{f(sx - side * 20)},{f(930)} q{f(side * 50)},20 {f(side * 92)},-30" stroke="url(#goldJ)" stroke-width="7" fill="none"/>')
    cuff = smooth([(sx + side * 6, 560), (sx + side * 104, 560), (sx + side * 112, 610), (sx + side * 6, 612)], closed=True)
    out.append(f'<path d="{cuff}" fill="#0b1f3a" stroke="url(#goldJ)" stroke-width="4"/>')
    hx, hy = sx + side * 58, 600
    back = smooth([(hx - 30, hy + 6), (hx + 30, hy + 6), (hx + 34, hy + 46), (hx + 20, hy + 64), (hx - 20, hy + 64), (hx - 34, hy + 46)], closed=True)
    out.append(f'<path d="{back}" fill="url(#skinJ)"/>')
    for i in range(4):
        fx = hx - 24 + i * 16
        ln = (64, 78, 76, 60)[i]
        fing = smooth([(fx - 6, hy + 56), (fx - 4, hy + 56 + ln * 0.6), (fx, hy + 56 + ln), (fx + 4, hy + 56 + ln * 0.6), (fx + 6, hy + 56)], closed=True)
        out.append(f'<path d="{fing}" fill="url(#skinJ)"/>')
        out.append(f'<path d="M{f(fx - 4)},{f(hy + 56 + ln * 0.45)} h8" stroke="#3a4a36" stroke-width="1.5"/>')
        out.append(f'<path d="M{f(fx)},{f(hy + 52 + ln)} q{f(side * 3)},30 {f(side * 8)},58" stroke="#1a1610" stroke-width="5" stroke-linecap="round" fill="none"/>')
    return "\n".join(out)


def head():
    out = []
    neck = smooth([(CX - 30, 440), (CX + 30, 440), (CX + 36, 486), (CX - 36, 486)], closed=True)
    out.append(f'<path d="{neck}" fill="url(#skinJ)"/>')
    face = smooth([(CX, 300), (CX + 66, 318), (CX + 82, 380), (CX + 70, 440), (CX, 470), (CX - 70, 440), (CX - 82, 380), (CX - 66, 318)], closed=True)
    out.append(f'<path d="{face}" fill="url(#skinJ)"/>')
    for side in (-1, 1):
        out.append(f'<ellipse cx="{CX + side * 50}" cy="{382}" rx="24" ry="16" fill="#1a2418"/>')
        out.append(f'<ellipse cx="{CX + side * 44}" cy="{422}" rx="18" ry="22" fill="#2a3a28" opacity=".6" filter="url(#blur8)"/>')
    out.append(f'<path d="M{CX - 30},452 q30,8 60,0" stroke="#1a2418" stroke-width="4" fill="none"/>')
    out.append(f'<rect x="{CX - 74}" y="472" width="148" height="20" fill="#0b1f3a" stroke="url(#goldJ)" stroke-width="3"/>')
    for k in range(9):
        out.append(f'<circle cx="{CX - 64 + k * 16}" cy="482" r="5" fill="#2a4a3a" stroke="#c79a40" stroke-width="1"/>')
    hat_brim = smooth([(CX - 140, 300), (CX - 110, 250), (CX, 236), (CX + 110, 250), (CX + 140, 300), (CX + 90, 296), (CX, 290), (CX - 90, 296)], closed=True)
    hat_crown = smooth([(CX - 90, 262), (CX - 82, 196), (CX, 168), (CX + 82, 196), (CX + 90, 262)], closed=True)
    out.append(f'<path d="{hat_crown}" fill="#0a0a0c"/><path d="{hat_brim}" fill="#16120e" stroke="#3a2e22" stroke-width="2"/>')
    for i in range(18):
        a = math.pi * (0.1 + 0.8 * i / 17)
        out.append(f'<path d="M{CX},{176} L{f(CX - math.cos(a) * 86)},{f(176 + math.sin(a) * 82)}" stroke="#8a1a1a" stroke-width="3" opacity=".85"/>')
    out.append(f'<circle cx="{CX}" cy="164" r="14" fill="url(#goldJ)"/><circle cx="{CX}" cy="164" r="6" fill="#a8162a"/>')
    return "\n".join(out)


def talisman():
    """A yellow paper strip hanging from the brim over the face, with abstract red brush marks."""
    top, bottom = 286, 500
    paper = smooth([(CX - 25, top), (CX + 25, top), (CX + 28, bottom - 40), (CX + 20, bottom), (CX + 4, bottom - 12), (CX - 14, bottom + 6), (CX - 28, bottom - 30)], closed=True)
    out = [f'<path d="{paper}" fill="#000" opacity=".35" filter="url(#blur3)" transform="translate(6,4)"/>', f'<path d="{paper}" fill="url(#paper)" filter="url(#cloth)"/>']
    y = top + 24
    while y < bottom - 40:
        w = R.uniform(10, 22)
        out.append(f'<path d="M{f(CX - w)},{f(y)} q{f(w)},{f(R.uniform(-6, 6))} {f(2 * w)},{f(R.uniform(-4, 4))}" stroke="#a01818" stroke-width="{f(R.uniform(3, 6))}" stroke-linecap="round" fill="none"/>')
        if R.random() < 0.5:
            out.append(f'<path d="M{f(CX + R.uniform(-8, 8))},{f(y - 6)} v{f(R.uniform(12, 22))}" stroke="#a01818" stroke-width="4" stroke-linecap="round"/>')
        y += R.uniform(18, 28)
    out.append(f'<circle cx="{CX}" cy="{bottom - 52}" r="12" fill="none" stroke="#a01818" stroke-width="3"/>')
    return "\n".join(out)


def feet():
    out = [f'<ellipse cx="{CX}" cy="1478" rx="200" ry="30" fill="url(#shadowJ)"/>']
    for side in (-1, 1):
        x = CX + side * 46
        boot = smooth([(x - 40, 1340), (x + 40, 1340), (x + 44, 1408), (x + 52, 1424), (x - 52, 1424), (x - 44, 1408)], closed=True)
        out.append(f'<path d="{boot}" fill="#0b0b0e"/><path d="M{x - 30},1360 q30,-8 60,0" stroke="#3a3a44" stroke-width="2" fill="none"/><rect x="{x - 54}" y="1420" width="108" height="14" rx="4" fill="#d8d2c4"/>')
    return "".join(out)


def figure():
    body = [f'<ellipse cx="{CX}" cy="760" rx="470" ry="760" fill="url(#auraJ)"/>', feet(), robe()]
    for side in (-1, 1):
        body.append(arm(side))
    body.append(head())
    body.append(talisman())
    return f'<g filter="url(#grain)">{"".join(body)}</g>'


if __name__ == "__main__":
    write("jiangshi.svg", figure(), DEFS)
    write("jiangshi-eyes.svg", eyes_svg(EYES, size=0.95), raw_defs="")
