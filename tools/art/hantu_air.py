"""Generates public/art/hantu-air.svg (original art).

A pale hand and forearm rising from dark water, a torn wet sleeve and water weed clinging to it,
rings of ripples and a cold blue glow from below. No eyes file: this ghost is seen, not stared at.
"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import f, smooth, write, rng

R = rng(4404)
CX = 512
WATER_Y = 1250

DEFS = """
  <radialGradient id="pool" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#3aa0ff" stop-opacity=".55"/><stop offset=".45" stop-color="#1b4a7a" stop-opacity=".55"/>
    <stop offset=".8" stop-color="#0b1a2c" stop-opacity=".7"/><stop offset="1" stop-color="#0b1a2c" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="upGlow" cx=".5" cy=".62" r=".5">
    <stop offset="0" stop-color="#5ab4ff" stop-opacity=".3"/><stop offset=".55" stop-color="#1b4a7a" stop-opacity=".08"/><stop offset=".95" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="armG" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6a7f96"/><stop offset=".45" stop-color="#dde8f2"/><stop offset=".7" stop-color="#b6c6d6"/><stop offset="1" stop-color="#55687e"/>
  </linearGradient>
  <linearGradient id="armFade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff"/><stop offset=".78" stop-color="#fff"/><stop offset=".845" stop-color="#000"/><stop offset="1" stop-color="#000"/>
  </linearGradient>
  <mask id="underwater" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536"><rect width="1024" height="1536" fill="url(#armFade)"/></mask>
  <linearGradient id="sleeveW" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#3c4a58"/><stop offset=".5" stop-color="#8fa2b4"/><stop offset="1" stop-color="#2e3a46"/>
  </linearGradient>
  <filter id="wet" x="-20%" y="-10%" width="140%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.02 0.06" numOctaves="2" seed="13" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
"""


def tube(centre, widths):
    """A filled limb along a centre line with a width at each point."""
    pts = list(centre)
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[max(i - 1, 0)]; b = pts[min(i + 1, len(pts) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(dx, dy) or 1
        nx, ny = -dy / n, dx / n
        left.append((x + nx * widths[i], y + ny * widths[i])); right.append((x - nx * widths[i], y - ny * widths[i]))
    return smooth(left + right[::-1], closed=True)


ARM = [(CX + 40, 1310), (CX + 26, 1150), (CX + 2, 990), (CX - 20, 860), (CX - 34, 760)]
ARM_W = [62, 56, 46, 40, 36]


def arm_outline():
    return tube(ARM, ARM_W)


def finger(x0, y0, angle, lengths, curl, width):
    """A clawed finger: three segments that curl a little more at each joint."""
    pts = [(x0, y0)]
    a = math.radians(angle)
    for k, ln in enumerate(lengths):
        a += math.radians(curl) * (k + 1)
        x, y = pts[-1]
        pts.append((x + math.sin(a) * ln, y - math.cos(a) * ln))
    ws = [width, width * 0.9, width * 0.75, width * 0.5]
    out = [f'<path d="{tube(pts, ws)}" fill="url(#armG)"/>']
    for x, y in pts[1:3]:
        out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(width * 0.55)}" fill="#7f93a8" opacity=".55"/>')
    tx, ty = pts[-1]
    out.append(f'<path d="M{f(tx - width * 0.45)},{f(ty + 4)} L{f(tx + math.sin(a) * 28)},{f(ty - math.cos(a) * 28)} L{f(tx + width * 0.45)},{f(ty + 4)}Z" fill="#11161c"/>')
    return "".join(out)


def hand():
    wx, wy = ARM[-1]
    palm = smooth([(wx - 34, wy + 8), (wx - 50, wy - 40), (wx - 58, wy - 92), (wx - 40, wy - 124), (wx + 4, wy - 136), (wx + 46, wy - 120), (wx + 62, wy - 80), (wx + 48, wy - 30), (wx + 30, wy + 8)], closed=True)
    out = [f'<path d="{palm}" fill="url(#armG)"/>']
    for x0, y0, ang, lens, curl, w in ((wx - 44, wy - 110, -30, (62, 46, 38), 9, 10), (wx - 18, wy - 128, -12, (72, 54, 42), 10, 10.5),
                                        (wx + 12, wy - 130, 4, (76, 56, 42), 10, 10.5), (wx + 42, wy - 112, 18, (62, 46, 36), 11, 9.5)):
        out.append(finger(x0, y0, ang, lens, curl, w))
    out.append(finger(wx + 52, wy - 44, 62, (46, 38, 30), -14, 11))
    out.append(f'<ellipse cx="{wx + 2}" cy="{wy - 70}" rx="30" ry="40" fill="#5a6e84" opacity=".25" filter="url(#blur8)"/>')
    return "".join(out)


def sleeve():
    """A torn, soaked sleeve clinging to the forearm and dripping."""
    top = []
    for i in range(9):
        t = i / 8
        top.append((CX - 66 + 132 * t, 960 + (R.uniform(30, 90) if i % 2 else R.uniform(-10, 20))))
    shape = smooth([(CX - 30, 1310)] + [(x - 20 + (y - 960) * -0.05, y) for x, y in top] + [(CX + 110, 1310)], closed=True)
    out = [f'<g filter="url(#wet)"><path d="{shape}" fill="url(#sleeveW)" opacity=".92"/></g>']
    for k in range(3):
        x = CX - 10 + k * 34
        out.append(f'<path d="M{f(x)},{f(1040 + R.uniform(0, 40))} q{f(R.uniform(-14, 14))},110 {f(R.uniform(-10, 10))},240" stroke="#1c252e" stroke-width="{f(R.uniform(8, 14))}" fill="none" opacity=".45" filter="url(#blur3)"/>')
    for x, y in top[1::2]:
        out.append(f'<path d="M{f(x)},{f(y)} q-2,{f(R.uniform(20, 50))} 2,{f(R.uniform(50, 110))}" stroke="#8fa2b4" stroke-width="1.6" fill="none" opacity=".6"/>')
    return "".join(out)


def weed():
    """Dark green water weed wrapped round the wrist and trailing down."""
    out = []
    for i in range(7):
        y0 = R.uniform(840, 960)
        side = 1 if i % 2 else -1
        pts = [(CX + side * 40 - 10, y0), (CX + side * 58, y0 + 90), (CX + side * 66 + R.uniform(-16, 16), y0 + 200), (CX + side * 72 + R.uniform(-24, 24), y0 + 330)]
        out.append(f'<path d="{smooth(pts)}" stroke="#1f3a24" stroke-width="{f(R.uniform(3, 6))}" fill="none" opacity=".85" filter="url(#wet)"/>')
        for k in range(1, 4):
            x, y = pts[k]
            out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(R.uniform(5, 9))}" ry="{f(R.uniform(14, 22))}" fill="#2c4a2c" opacity=".8" transform="rotate({f(R.uniform(-40, 40))} {f(x)} {f(y)})"/>')
    return "".join(out)


def drops():
    out = []
    for _ in range(26):
        x, y = CX + R.uniform(-110, 80), R.uniform(560, 1220)
        r = R.uniform(2, 5)
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(r)}" ry="{f(r * 1.6)}" fill="#cfe6ff" opacity=".75"/><circle cx="{f(x - r * 0.3)}" cy="{f(y - r * 0.6)}" r="{f(r * 0.3)}" fill="#fff"/>')
    return "".join(out)


def water():
    out = [f'<ellipse cx="{CX}" cy="{WATER_Y + 60}" rx="460" ry="140" fill="url(#pool)"/>']
    for k in range(1, 7):
        rx, ry = 70 + k * 62, 18 + k * 17
        out.append(f'<ellipse cx="{CX}" cy="{WATER_Y + 60}" rx="{rx}" ry="{ry}" fill="none" stroke="#9fd0ff" stroke-opacity="{f(0.6 - k * 0.07)}" stroke-width="{f(3.2 - k * 0.3)}" filter="url(#wet)"/>')
    for _ in range(18):
        x, y = CX + R.uniform(-380, 380), WATER_Y + 60 + R.uniform(-90, 90)
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(R.uniform(10, 40))}" ry="{f(R.uniform(2, 5))}" fill="#dff0ff" opacity="{f(R.uniform(0.2, 0.5))}"/>')
    return "".join(out)


def figure():
    body = [f'<ellipse cx="{CX}" cy="900" rx="500" ry="700" fill="url(#upGlow)"/>']
    body.append(water())
    arm = [f'<path d="{arm_outline()}" fill="url(#armG)"/>', hand(), sleeve(), weed(), drops()]
    body.append(f'<g mask="url(#underwater)">{"".join(arm)}</g>')
    body.append(f'<path d="{arm_outline()}" fill="none" stroke="#bfe0ff" stroke-opacity=".5" stroke-width="4" filter="url(#blur3)"/>')
    body.append(f'<ellipse cx="{CX}" cy="{WATER_Y + 60}" rx="90" ry="22" fill="#cfe6ff" opacity=".35" filter="url(#blur8)"/>')
    return f'<g filter="url(#grain)">{"".join(body)}</g>'


if __name__ == "__main__":
    write("hantu-air.svg", figure(), DEFS)
