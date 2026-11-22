"""Generates public/art/penanggal.svg and penanggal-eyes.svg (original art).

A floating head with long wet hair, gold subang earrings and a kerongsang brooch caught in the
hair, a long tongue, and glowing ribbon-like trailing parts. No gore: the trails are light.
"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import f, smooth, rotate, eyes_svg, write, rng

R = rng(3303)
HEAD = (512, 360)
TILT = -5
SCALE = 1.32
EYES_LOCAL = [(484, 362), (540, 362)]
EYES = [rotate((HEAD[0] + (x - HEAD[0]) * SCALE, HEAD[1] + (y - HEAD[1]) * SCALE), HEAD, TILT) for x, y in EYES_LOCAL]

DEFS = """
  <radialGradient id="flame" cx=".5" cy=".3" r=".5">
    <stop offset="0" stop-color="#ffb060" stop-opacity=".42"/><stop offset=".35" stop-color="#ff7a3a" stop-opacity=".16"/>
    <stop offset=".75" stop-color="#7a2a10" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="skinP" cx=".45" cy=".35" r=".7">
    <stop offset="0" stop-color="#8f8173"/><stop offset=".5" stop-color="#4e443a"/><stop offset="1" stop-color="#16110d"/>
  </radialGradient>
  <radialGradient id="shade" cx=".5" cy=".3" r=".7">
    <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity=".9"/>
  </radialGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f6dc90"/><stop offset=".5" stop-color="#c79a40"/><stop offset="1" stop-color="#6e4c1a"/>
  </linearGradient>
  <linearGradient id="tongueG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5a2430"/><stop offset=".6" stop-color="#7a3a48"/><stop offset="1" stop-color="#3a1820"/>
  </linearGradient>
  <linearGradient id="ribbonFade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#000"/>
  </linearGradient>
  <mask id="ribbonMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536"><rect width="1024" height="1536" fill="url(#ribbonFade)"/></mask>
  <filter id="glow" x="-50%" y="-20%" width="200%" height="140%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="ribbonWave" x="-20%" y="-5%" width="140%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.004 0.012" numOctaves="2" seed="21" result="w"/>
    <feDisplacementMap in="SourceGraphic" in2="w" scale="14" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
"""


def hair():
    """Long wet hair, swept back and down by flight, spreading wide behind the head."""
    hx, hy = HEAD
    mass = smooth([(hx, hy - 170), (hx + 130, hy - 130), (hx + 176, hy + 20), (hx + 196, hy + 300), (hx + 232, hy + 720),
                   (hx + 150, hy + 820), (hx + 112, hy + 420), (hx, hy + 200), (hx - 116, hy + 440), (hx - 168, hy + 860),
                   (hx - 246, hy + 700), (hx - 200, hy + 300), (hx - 178, hy + 20), (hx - 130, hy - 130)], closed=True)
    out = [f'<g filter="url(#hairWave)"><path d="{mass}" fill="#04050a" opacity=".92"/>']
    out.append(f'<path d="{mass}" fill="none" stroke="#04050a" stroke-width="30" opacity=".5" filter="url(#blur8)"/>')
    for i in range(240):
        side = -1 if i % 2 else 1
        x0, y0 = hx + side * R.uniform(20, 140), hy - R.uniform(60, 140)
        spread = R.uniform(0, 1)
        x1, y1 = hx + side * (100 + 170 * spread) + R.uniform(-30, 30), hy + 500 + 520 * spread * R.uniform(0.7, 1.1)
        xm, ym = hx + side * (170 + 50 * spread), hy + 160 + 200 * spread
        lit = R.random() < 0.2
        col = "#5a4a60" if lit else "#010206"
        out.append(f'<path d="{smooth([(x0, y0), (xm, ym), (x1, y1)])}" fill="none" stroke="{col}" stroke-opacity="{f(R.uniform(0.25, 0.55) if lit else R.uniform(0.5, 0.9))}" stroke-width="{f(R.uniform(0.8, 3))}" stroke-linecap="round"/>')
    out.append("</g>")
    for _ in range(26):
        x = hx + R.uniform(-320, 320)
        y = hy + R.uniform(200, 700)
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(R.uniform(1.5, 3))}" ry="{f(R.uniform(3, 6))}" fill="#9fb8e6" opacity="{f(R.uniform(0.2, 0.5))}"/>')
    return "\n".join(out)


def ribbons():
    """The trailing parts as glowing ribbons of warm light. Stylised, never anatomical."""
    hx, hy = HEAD
    cols = ["#ff7a50", "#ffb060", "#ff9a70", "#ffd09a", "#f06a5a", "#ffc070"]
    out = ['<g mask="url(#ribbonMask)"><g filter="url(#ribbonWave)">']
    for i in range(8):
        x0 = hx - 50 + i * 14
        pts = [(x0, hy + 140)]
        x = x0
        for k in range(1, 8):
            x += R.uniform(-70, 70) + (i - 3.5) * 7
            pts.append((x, hy + 140 + k * 145))
        w = R.uniform(10, 22)
        col = cols[i % len(cols)]
        phase = R.uniform(0, 3)
        left, right = [], []
        for k, (x, y) in enumerate(pts):
            ww = w * (0.25 + 0.75 * abs(math.sin(k * 0.9 + phase)))
            left.append((x - ww, y)); right.append((x + ww, y))
        band = smooth(left + right[::-1], closed=True)
        out.append(f'<path d="{smooth(pts)}" fill="none" stroke="{col}" stroke-width="{f(w * 3)}" stroke-opacity=".16" stroke-linecap="round" filter="url(#blur14)"/>')
        out.append(f'<path d="{band}" fill="{col}" fill-opacity=".62" filter="url(#glow)"/>')
        out.append(f'<path d="{smooth(pts)}" fill="none" stroke="#fff2d8" stroke-width="{f(w * 0.25)}" stroke-opacity=".7" stroke-linecap="round"/>')
    out.append("</g></g>")
    for _ in range(40):
        x, y = hx + R.uniform(-240, 240), R.uniform(hy + 200, 1450)
        out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(R.uniform(1, 3))}" fill="#ffd09a" opacity="{f(R.uniform(0.3, 0.8))}" filter="url(#blur2)"/>')
    return "\n".join(out)


def head():
    """A shadowed face, mostly hidden, with gold subang earrings and a long tongue."""
    hx, hy = HEAD
    out = [f'<g transform="translate({hx} {hy}) rotate({TILT}) scale({SCALE}) translate({-hx} {-hy})">']
    face = smooth([(hx, hy - 118), (hx + 78, hy - 92), (hx + 98, hy - 6), (hx + 82, hy + 86), (hx + 40, hy + 136),
                   (hx, hy + 146), (hx - 40, hy + 136), (hx - 82, hy + 86), (hx - 98, hy - 6), (hx - 78, hy - 92)], closed=True)
    out.append(f'<path d="{face}" fill="url(#skinP)"/><path d="{face}" fill="url(#shade)"/>')
    for x, y in EYES_LOCAL:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="22" ry="12" fill="#050203"/>')
        out.append(f'<path d="M{x - 26},{y - 14} q26,-12 52,0" stroke="#120806" stroke-width="5" fill="none"/>')
    for side in (-1, 1):
        out.append(f'<ellipse cx="{hx + side * 56}" cy="{hy + 52}" rx="22" ry="34" fill="#000" opacity=".45" filter="url(#blur8)"/>')
    out.append(f'<path d="{face}" fill="#000" opacity=".35"/>')
    mouth = smooth([(hx - 20, hy + 96), (hx, hy + 90), (hx + 20, hy + 96), (hx + 22, hy + 114), (hx, hy + 122), (hx - 22, hy + 114)], closed=True)
    out.append(f'<path d="{mouth}" fill="#0a0304"/>')
    centre = [(hx, hy + 106), (hx + 10, hy + 190), (hx - 14, hy + 290), (hx + 22, hy + 390), (hx - 4, hy + 480), (hx + 14, hy + 540)]
    widths = [17, 15, 12, 9, 6, 2]
    left = [(x - w, y) for (x, y), w in zip(centre, widths)]
    right = [(x + w, y) for (x, y), w in zip(centre, widths)][::-1]
    tongue = smooth(left + right, closed=True)
    out.append(f'<path d="{tongue}" fill="url(#tongueG)"/>')
    out.append(f'<path d="{smooth([(x - 4, y) for x, y in centre[:5]])}" stroke="#d898a6" stroke-opacity=".4" stroke-width="2.5" fill="none"/>')
    fringe = smooth([(hx - 104, hy + 40), (hx - 96, hy - 82), (hx, hy - 132), (hx + 96, hy - 82), (hx + 104, hy + 40),
                     (hx + 76, hy - 10), (hx + 48, hy + 54), (hx + 30, hy - 30), (hx - 6, hy - 6), (hx - 34, hy - 40), (hx - 70, hy + 60)], closed=True)
    out.append(f'<path d="{fringe}" fill="#03040a" filter="url(#hairWave)"/>')
    for side in (-1, 1):
        ex, ey = hx + side * 100, hy + 40
        out.append(f'<circle cx="{ex}" cy="{ey}" r="16" fill="url(#gold)" stroke="#4a3210" stroke-width="2"/>')
        for k in range(8):
            a = k * math.pi / 4
            out.append(f'<circle cx="{f(ex + math.cos(a) * 11)}" cy="{f(ey + math.sin(a) * 11)}" r="2.4" fill="#fbe8b0"/>')
        out.append(f'<circle cx="{ex}" cy="{ey}" r="6" fill="#a8162a"/><circle cx="{ex - 2}" cy="{ey - 2}" r="2" fill="#ff9aa8"/>')
    out.append("</g>")
    return "\n".join(out)


def kerongsang(x, y, s):
    """A three-piece linked kerongsang brooch, caught in a lock of hair."""
    out = [f'<g transform="translate({f(x)},{f(y)}) scale({f(s)}) rotate(14)">']
    out.append('<path d="M0,0 V58 M0,58 V104" stroke="url(#gold)" stroke-width="3"/>')
    for cy, r in ((0, 26), (66, 17), (110, 17)):
        out.append(f'<circle cy="{cy}" r="{r}" fill="url(#gold)" stroke="#4a3210" stroke-width="2"/>')
        out.append(f'<circle cy="{cy}" r="{r * 0.62}" fill="none" stroke="#fbe8b0" stroke-width="1.6" stroke-dasharray="3 3"/>')
        out.append(f'<circle cy="{cy}" r="{r * 0.34}" fill="#a8162a"/><circle cx="-2" cy="{cy - 2}" r="{r * 0.12}" fill="#ffc0c8"/>')
    out.append("</g>")
    return "".join(out)


def figure():
    hx, hy = HEAD
    body = [f'<circle cx="{hx}" cy="{hy + 40}" r="440" fill="url(#flame)" transform="translate(0,{hy * 0.3})"/>']
    body.append(ribbons())
    body.append(hair())
    body.append(head())
    body.append(kerongsang(hx + 170, hy + 420, 1.0))
    body.append(f'<circle cx="{hx}" cy="{hy}" r="196" fill="none" stroke="#ffb060" stroke-opacity=".22" stroke-width="10" filter="url(#blur14)"/>')
    return f'<g filter="url(#grain)">{"".join(body)}</g>'


if __name__ == "__main__":
    write("penanggal.svg", figure(), DEFS)
    write("penanggal-eyes.svg", eyes_svg(EYES, size=1.1), raw_defs="")
    print("eyes", [(round(x), round(y)) for x, y in EYES])
