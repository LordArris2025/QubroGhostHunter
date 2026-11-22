"""Generates public/art/toyol.svg and toyol-eyes.svg (original art).

Respect rule: no face and no baby body. A small dark shape wrapped in a torn rag,
a big head, tiny clawed hands holding the rag, and red eyes only.
"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import f, smooth, rotate, eyes_svg, write, rng

R = rng(2101)
CX = 512
HEAD = (520, 820)          # centre of the head
TILT = 12                  # head tilt, degrees
EYES_LOCAL = [(472, 846), (566, 846)]
EYES = [rotate(p, HEAD, TILT) for p in EYES_LOCAL]

DEFS = """
  <radialGradient id="headG" cx=".38" cy=".3" r=".75">
    <stop offset="0" stop-color="#1b2232"/><stop offset=".55" stop-color="#07090f"/><stop offset="1" stop-color="#020306"/>
  </radialGradient>
  <linearGradient id="ragG" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3a352a"/><stop offset=".45" stop-color="#1d1a15"/><stop offset="1" stop-color="#0a0907"/>
  </linearGradient>
  <linearGradient id="ragDirt" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".6"/>
  </linearGradient>
  <radialGradient id="shadowG"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="auraT" cx=".5" cy=".55" r=".5">
    <stop offset="0" stop-color="#ff3a2a" stop-opacity=".1"/><stop offset=".6" stop-color="#7a1a10" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
"""


def head():
    hx, hy = HEAD
    shape = smooth([(hx, hy - 210), (hx + 150, hy - 170), (hx + 205, hy - 40), (hx + 180, hy + 110),
                    (hx + 90, hy + 175), (hx, hy + 185), (hx - 92, hy + 172), (hx - 182, hy + 104),
                    (hx - 204, hy - 46), (hx - 148, hy - 172)], closed=True)
    out = [f'<g transform="rotate({TILT} {hx} {hy})">', f'<path d="{shape}" fill="url(#headG)"/>']
    out.append(f'<path d="{shape}" fill="none" stroke="#9fb8e6" stroke-opacity=".35" stroke-width="4" filter="url(#blur3)"/>')
    for x, y in EYES_LOCAL:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="30" ry="17" fill="#000"/><ellipse cx="{x}" cy="{y}" rx="20" ry="10" fill="#3a0606" opacity=".75"/>')
    for i in range(9):
        a = -2.4 + i * 0.22
        x0, y0 = hx + math.cos(a) * 170, hy + math.sin(a) * 180
        out.append(f'<path d="M{f(x0)},{f(y0)} q{f(R.uniform(-30, 30))},{f(-R.uniform(30, 70))} {f(R.uniform(-50, 50))},{f(-R.uniform(50, 110))}" stroke="#05060a" stroke-width="{f(R.uniform(1.5, 3))}" fill="none" opacity=".8"/>')
    hood = smooth([(hx - 196, hy + 214), (hx - 236, hy + 80), (hx - 222, hy - 60), (hx - 170, hy - 196), (hx - 60, hy - 246),
                   (hx + 80, hy - 244), (hx + 196, hy - 176), (hx + 238, hy - 40), (hx + 236, hy + 96), (hx + 200, hy + 214),
                   (hx + 168, hy + 150), (hx + 190, hy + 20), (hx + 176, hy - 104), (hx + 96, hy - 170), (hx, hy - 186),
                   (hx - 104, hy - 162), (hx - 178, hy - 92), (hx - 196, hy + 30), (hx - 172, hy + 150)], closed=True)
    out.append(f'<g filter="url(#cloth)"><path d="{hood}" fill="url(#ragG)"/></g>')
    out.append(f'<path d="{hood}" fill="none" stroke="#a9bde0" stroke-opacity=".4" stroke-width="3" filter="url(#blur2)"/>')
    out.append("</g>")
    return "\n".join(out)


def rag():
    """The torn rag wrapped round the crouching body, falling to the floor in tongues."""
    top = [(CX - 150, 930), (CX - 210, 1000), (CX - 268, 1150), (CX - 300, 1300)]
    hem = []
    for i in range(41):
        t = i / 40
        x = CX - 300 + 610 * t
        tongue = R.random()
        y = 1380 + 18 * math.sin(t * 5) + (R.uniform(60, 120) if tongue > 0.78 else R.uniform(10, 55) if i % 2 else R.uniform(-25, 5))
        hem.append((x + R.uniform(-10, 10), y))
    right = [(CX + 312, 1290), (CX + 282, 1140), (CX + 222, 990), (CX + 160, 926)]
    shape = smooth(top + hem + right + [(CX + 40, 980), (CX - 40, 984)], closed=True)
    out = [f'<g filter="url(#cloth)"><path d="{shape}" fill="url(#ragG)"/><path d="{shape}" fill="url(#ragDirt)"/></g>']
    out.append(f'<path d="{shape}" fill="none" stroke="#a9bde0" stroke-opacity=".35" stroke-width="4" filter="url(#blur3)"/>')
    for k in range(7):
        x = CX - 220 + k * 72 + R.uniform(-12, 12)
        out.append(f'<path d="{smooth([(x, 1010 + abs(k - 3) * 18), (x + R.uniform(-20, 20), 1200), (x + R.uniform(-26, 26), 1400)])}" stroke="#0a0907" stroke-opacity=".55" stroke-width="{f(R.uniform(8, 16))}" fill="none" filter="url(#blur8)"/>')
    for k in range(4):
        x = CX - 170 + k * 110 + R.uniform(-25, 25)
        y = R.uniform(1160, 1320)
        hole = smooth([(x + math.cos(a) * R.uniform(10, 26), y + math.sin(a) * R.uniform(14, 34)) for a in [i * 0.9 for i in range(7)]], closed=True)
        out.append(f'<path d="{hole}" fill="#000" opacity=".85"/>')
        for _ in range(6):
            a = R.uniform(0, 6.28)
            out.append(f'<path d="M{f(x + math.cos(a) * 20)},{f(y + math.sin(a) * 26)} l{f(math.cos(a) * 12)},{f(math.sin(a) * 12 + 6)}" stroke="#4a4436" stroke-width="1.2" opacity=".7"/>')
    for x, y in hem[::3]:
        out.append(f'<path d="M{f(x)},{f(y)} q{f(R.uniform(-8, 8))},{f(R.uniform(15, 30))} {f(R.uniform(-6, 6))},{f(R.uniform(30, 60))}" stroke="#2b271f" stroke-width="1.4" fill="none" opacity=".8"/>')
    return "\n".join(out)


def tiny_hand(x, y, side):
    """A tiny dark hand gripping the rag edge: knuckles, four thin fingers and small claws."""
    out = []
    for i in range(3):
        fx = x - 22 + i * 22
        reach = (46, 56, 44)[i]
        d = smooth([(fx, y + 26), (fx + side * 2, y - reach * 0.6), (fx + side * 14, y - reach), (fx + side * 26, y - reach * 0.55)])
        out.append(f'<path d="{d}" stroke="#05060a" stroke-width="12" stroke-linecap="round" fill="none"/>')
        out.append(f'<path d="{d}" stroke="#8fa6d0" stroke-opacity=".35" stroke-width="2" fill="none" transform="translate({-side * 3},-2)"/>')
        tip = (fx + side * 26, y - reach * 0.55)
        out.append(f'<path d="M{f(tip[0])},{f(tip[1] - 4)} q{f(side * 10)},10 {f(side * 4)},30" stroke="#1c1812" stroke-width="4.5" stroke-linecap="round" fill="none"/>')
        out.append(f'<circle cx="{f(fx + side * 4)}" cy="{f(y - reach * 0.55)}" r="3" fill="#3a4660" opacity=".7"/>')
    return "".join(out)


def toes():
    out = []
    for side in (-1, 1):
        for i in range(3):
            x = CX + side * (90 + i * 22)
            out.append(f'<ellipse cx="{f(x)}" cy="{f(1452 + i * 4)}" rx="11" ry="8" fill="#06070b"/>')
            out.append(f'<path d="M{f(x)},{f(1458 + i * 4)} l{f(side * 2)},10" stroke="#2a221a" stroke-width="3" stroke-linecap="round"/>')
    return "".join(out)


def dust():
    out = []
    for _ in range(40):
        x, y = R.uniform(120, 900), R.uniform(500, 1460)
        out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(R.uniform(0.8, 2.4))}" fill="#cfdcff" opacity="{f(R.uniform(0.15, 0.45))}"/>')
    return "".join(out)


def figure():
    body = [f'<ellipse cx="{CX}" cy="1100" rx="460" ry="520" fill="url(#auraT)"/>']
    body.append(f'<ellipse cx="{CX + 10}" cy="1478" rx="330" ry="46" fill="url(#shadowG)"/>')
    body.append(rag())
    body.append(toes())
    body.append(head())
    body.append(tiny_hand(CX - 118, 1086, 1))
    body.append(tiny_hand(CX + 126, 1100, -1))
    body.append(dust())
    return f'<g filter="url(#grain)">{"".join(body)}</g>'


if __name__ == "__main__":
    write("toyol.svg", figure(), DEFS)
    write("toyol-eyes.svg", eyes_svg(EYES, size=1.35), raw_defs="")
    mx = sum(x for x, _ in EYES) / 2
    my = sum(y for _, y in EYES) / 2
    print("eyes", [(round(x), round(y)) for x, y in EYES], "centre", (round(mx), round(my)))
