"""Generates public/art/pontianak.svg and public/art/pontianak-eyes.svg.

Original art for Qubro Ghost Hunter (rev2, pass 2+). Seeded, so every run gives the same files.
Run from the project root:  python3 tools/art/pontianak.py
"""
import math
import os
import random

R = random.Random(1313)
W, H = 1024, 1536
CX = 512
TILT = -7  # degrees, head tilted to her right
EYE_Y = 296
EYES = [(490, EYE_Y), (532, EYE_Y)]


def f(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def sway(y):
    """Centre line of the body: a slight S, drifting right near the hem as if in a cold draught."""
    return CX + 14 * math.sin((y - 380) / 520) + max(0.0, y - 950) / 520 * 34


def smooth(points, closed=False):
    """Catmull-Rom spline through points, as an SVG path."""
    p = list(points)
    if closed:
        p = [p[-1]] + p + [p[0], p[1]]
    else:
        p = [p[0]] + p + [p[-1]]
    d = f"M{f(p[1][0])},{f(p[1][1])}"
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p2[0])},{f(p2[1])}"
    return d + ("Z" if closed else "")


def half_width(y):
    """Half width of the gown: a fitted kebaya top over a long kain that flares to the hem."""
    knots = [(392, 34), (428, 112), (520, 104), (640, 96), (700, 112), (900, 150), (1120, 196), (1320, 238), (1440, 262)]
    for (y0, w0), (y1, w1) in zip(knots, knots[1:]):
        if y0 <= y <= y1:
            t = (y - y0) / (y1 - y0)
            t = t * t * (3 - 2 * t)
            return w0 + (w1 - w0) * t
    return knots[-1][1]


DEFS = """
<defs>
  <radialGradient id="aura" cx=".5" cy=".42" r=".5">
    <stop offset="0" stop-color="#cfe0ff" stop-opacity=".16"/>
    <stop offset=".55" stop-color="#9fb4dc" stop-opacity=".05"/>
    <stop offset=".96" stop-color="#9fb4dc" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="gownH" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#58637c"/><stop offset=".16" stop-color="#aab4c8"/>
    <stop offset=".42" stop-color="#eef1f7"/><stop offset=".58" stop-color="#e4e9f1"/>
    <stop offset=".84" stop-color="#97a2b8"/><stop offset="1" stop-color="#4b556c"/>
  </linearGradient>
  <linearGradient id="sleeveG" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#5e6981"/><stop offset=".45" stop-color="#e8ecf3"/><stop offset="1" stop-color="#77829a"/>
  </linearGradient>
  <linearGradient id="dirt" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4f4a38" stop-opacity="0"/><stop offset=".6" stop-color="#4f4a38" stop-opacity="0"/>
    <stop offset=".85" stop-color="#433e2c" stop-opacity=".32"/><stop offset="1" stop-color="#2a271c" stop-opacity=".62"/>
  </linearGradient>
  <linearGradient id="stain" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#3b3626" stop-opacity=".55"/><stop offset="1" stop-color="#3b3626" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0c0f16"/><stop offset=".5" stop-color="#06070c"/><stop offset="1" stop-color="#020306"/>
  </linearGradient>
  <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#f3d68a"/><stop offset=".5" stop-color="#c49a45"/><stop offset="1" stop-color="#7d5a22"/>
  </linearGradient>
  <linearGradient id="skin" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#8b94a6"/><stop offset=".5" stop-color="#d3d8e2"/><stop offset="1" stop-color="#7a8395"/>
  </linearGradient>
  <radialGradient id="face" cx=".5" cy=".42" r=".6">
    <stop offset="0" stop-color="#010103"/><stop offset=".7" stop-color="#04050a"/><stop offset="1" stop-color="#121826"/>
  </radialGradient>
  <radialGradient id="petal" cx=".15" cy=".5" r=".95">
    <stop offset="0" stop-color="#f1c95e"/><stop offset=".32" stop-color="#f6eed6"/>
    <stop offset=".85" stop-color="#eef0f6"/><stop offset="1" stop-color="#b3aa94"/>
  </radialGradient>
  <linearGradient id="hemFade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#000"/>
  </linearGradient>
  <mask id="fadeMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1536">
    <rect width="1024" height="1536" fill="url(#hemFade)"/>
  </mask>
  <filter id="cloth" x="-6%" y="-3%" width="112%" height="106%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.008 0.03" numOctaves="3" seed="7" result="warp"/>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.7 0.28" numOctaves="2" seed="2" result="weave"/>
    <feColorMatrix in="weave" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.22  0 0 0 0 0.27  .55 0 0 0 -.27" result="wa"/>
    <feComposite in="wa" in2="d" operator="in" result="wv"/>
    <feMerge><feMergeNode in="d"/><feMergeNode in="wv"/></feMerge>
  </filter>
  <filter id="hairWave" x="-10%" y="-3%" width="120%" height="106%">
    <feTurbulence type="fractalNoise" baseFrequency="0.0022 0.009" numOctaves="2" seed="5" result="w"/>
    <feDisplacementMap in="SourceGraphic" in2="w" scale="9" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="smoke" x="-30%" y="-40%" width="160%" height="180%">
    <feTurbulence type="fractalNoise" baseFrequency="0.01 0.028" numOctaves="3" seed="9" result="s"/>
    <feDisplacementMap in="SourceGraphic" in2="s" scale="55" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="8"/>
  </filter>
  <filter id="moss" x="-30%" y="-30%" width="160%" height="160%">
    <feTurbulence type="fractalNoise" baseFrequency="0.14" numOctaves="3" seed="4" result="m"/>
    <feDisplacementMap in="SourceGraphic" in2="m" scale="9" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="blur2"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="blur3"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="blur8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="blur14" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .14" result="ga"/>
    <feComposite in="ga" in2="SourceGraphic" operator="in" result="gi"/>
    <feBlend in="gi" in2="SourceGraphic" mode="overlay"/>
  </filter>
</defs>
"""


def hem_points():
    """Torn hem, right to left: long ragged tongues that drift right with the draught."""
    out = []
    n = 34
    for i in range(n + 1):
        t = 1 - i / n
        y_ref = 1430
        x = sway(y_ref) - half_width(y_ref) + 2 * half_width(y_ref) * t
        base = 1400 + 22 * math.sin(t * 8.0)
        long_tongue = R.random() > 0.7
        drop = (110 if long_tongue else 40) * (0.5 + R.random() * 0.5)
        out.append((x + drop * 0.18, base + drop))
        if i < n:
            out.append((x - 564 / n * 0.5 + R.uniform(-4, 4), base - 26 * R.random()))
    return out


def gown_path():
    left = [(sway(y) - half_width(y), y) for y in range(400, 1401, 40)]
    right = [(sway(y) + half_width(y), y) for y in range(1400, 399, -40)]
    return smooth([(sway(386) - 30, 386)] + left + hem_points()[::-1] + right + [(sway(386) + 30, 386)], closed=True)


def kebaya_panel():
    """The kebaya top: a fitted front with a deep V, scalloped edges, over the kain below."""
    edge = [(sway(y) + s * (14 + (y - 400) * 0.16), y) for s in (-1,) for y in range(404, 721, 32)]
    edge_r = [(sway(y) + (14 + (y - 400) * 0.16), y) for y in range(720, 403, -32)]
    hem_l = [(sway(740) - 108, 760), (sway(760) - 60, 790), (sway(770), 780), (sway(760) + 60, 790), (sway(740) + 108, 760)]
    top = smooth([(sway(404) - 112, 432)] + [(sway(y) - half_width(y) + 4, y) for y in range(460, 741, 40)] + hem_l + [(sway(y) + half_width(y) - 4, y) for y in range(740, 459, -40)] + [(sway(404) + 112, 432)] + edge_r + edge[::-1], closed=True)
    out = [f'<path d="{top}" fill="#ffffff" opacity=".2"/>']
    out.append(f'<path d="{smooth(hem_l)}" fill="none" stroke="url(#gold)" stroke-width="3"/>')
    for i in range(14):
        t = i / 13
        x = sway(760) - 108 + 216 * t
        y = 760 + 26 * math.sin(math.pi * t)
        out.append(f'<path d="M{f(x - 8)},{f(y)} a8,8 0 0 0 16,0" fill="none" stroke="#ffffff" stroke-opacity=".7" stroke-width="2"/>')
    for s, side_edge in ((-1, edge), (1, edge_r[::-1])):
        out.append(f'<path d="{smooth(side_edge)}" fill="none" stroke="url(#gold)" stroke-width="3.2"/>')
        for x, y in side_edge[1::2]:
            out.append(f'<circle cx="{f(x + s * 7)}" cy="{f(y)}" r="2.6" fill="#f3d68a"/>')
    for y in (470, 560, 650):
        out.append(f'<circle cx="{f(sway(y))}" cy="{y}" r="7" fill="url(#gold)" stroke="#5b4218" stroke-width="1.5"/><circle cx="{f(sway(y))}" cy="{y}" r="2.5" fill="#fff4c8"/>')
    return "\n".join(out)


def folds():
    """Vertical folds in the kain below the kebaya, shaded and lit, following the flare."""
    out = []
    for k in range(-6, 7):
        u = k / 6.6
        ps = [(sway(y) + u * half_width(y) * 0.9 + 7 * math.sin(y / 85 + k * 1.3), y) for y in range(780, 1441, 40)]
        width = 12 + 8 * R.random()
        out.append(f'<path d="{smooth(ps)}" fill="none" stroke="#3e4962" stroke-opacity=".42" stroke-width="{f(width)}" stroke-linecap="round" filter="url(#blur8)"/>')
        lit = [(x + width * 0.9, y) for x, y in ps]
        out.append(f'<path d="{smooth(lit)}" fill="none" stroke="#ffffff" stroke-opacity=".3" stroke-width="{f(width * 0.4)}" stroke-linecap="round" filter="url(#blur3)"/>')
    for i in range(9):
        x = sway(1300) + R.uniform(-200, 200)
        y = R.uniform(1180, 1360)
        out.append(f'<path d="M{f(x)},{f(y)} q{f(R.uniform(-6, 6))},{f(R.uniform(30, 70))} {f(R.uniform(-4, 4))},{f(R.uniform(80, 140))}" stroke="url(#stain)" stroke-width="{f(R.uniform(6, 14))}" fill="none" filter="url(#blur3)"/>')
    return "\n".join(out)


def hair_back():
    """Floor-length hair behind the figure: a dark mass plus hundreds of thin strands."""
    hx = sway(300)
    mass = smooth([
        (hx, 205), (hx + 70, 222), (hx + 120, 300), (hx + 162, 450), (hx + 196, 700),
        (sway(1000) + 218, 1000), (sway(1300) + 226, 1300), (sway(1450) + 200, 1470),
        (sway(1450) + 100, 1440), (sway(1450), 1470), (sway(1450) - 110, 1442),
        (sway(1450) - 196, 1478), (sway(1300) - 228, 1300), (sway(1000) - 220, 1000),
        (hx - 198, 700), (hx - 164, 450), (hx - 120, 300), (hx - 70, 222),
    ], closed=True)
    out = [f'<g filter="url(#hairWave)"><path d="{mass}" fill="url(#hairG)"/>']
    for i in range(150):
        side = -1 if i % 2 else 1
        y0 = R.uniform(230, 420)
        x0 = hx + side * R.uniform(30, 120)
        y1 = R.uniform(1320, 1520)
        x1 = sway(y1) + side * R.uniform(120, 240)
        ym = (y0 + y1) / 2
        xm = sway(ym) + side * R.uniform(120, 215)
        lit = R.random() < 0.22
        col = "#4a5878" if lit else "#010205"
        op = R.uniform(0.2, 0.5) if lit else R.uniform(0.45, 0.9)
        out.append(f'<path d="{smooth([(x0, y0), (xm, ym), (x1, y1)])}" fill="none" stroke="{col}" stroke-opacity="{f(op)}" stroke-width="{f(R.uniform(0.8, 3.2))}" stroke-linecap="round"/>')
    out.append("</g>")
    return "\n".join(out)


def hair_front():
    """Two curtains of wet hair over the shoulders: bundles of strands, not flat shapes."""
    out = ['<g>']
    for side in (-1, 1):
        x_root = sway(260) + side * 34
        for i in range(70):
            spread = R.uniform(0.0, 1.0)
            y_end = R.uniform(760, 1150)
            x_mid = sway(560) + side * (46 + 56 * spread)
            x_end = sway(y_end) + side * (40 + 70 * spread + R.uniform(-10, 10))
            col = "#03040a" if i % 5 else "#3c4866"
            op = R.uniform(0.55, 0.95) if i % 5 else R.uniform(0.25, 0.5)
            w = R.uniform(1.5, 4.5) if i % 5 else R.uniform(0.8, 1.8)
            d = smooth([(x_root + R.uniform(-8, 8), 250 + R.uniform(0, 30)), (x_mid, R.uniform(520, 620)), (x_end, y_end)])
            out.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-opacity="{f(op)}" stroke-width="{f(w)}" stroke-linecap="round"/>')
        core = smooth([(x_root, 262), (sway(560) + side * 74, 560), (sway(900) + side * 78, 900), (sway(980) + side * 70, 960)])
        out.append(f'<path d="{core}" fill="none" stroke="#02030a" stroke-width="44" stroke-linecap="round" stroke-opacity=".85" filter="url(#blur3)"/>')
    out.append("</g>")
    return "\n".join(out)


def sleeve(side):
    """A long kebaya sleeve, narrower, with folds, falling past the hip."""
    sx, sy = sway(420) + side * 100, 430
    wx, wy = sway(950) + side * 150, 952
    d = smooth([
        (sx - side * 18, 414), (sx + side * 18, 432), (wx + side * 26, 720),
        (wx + side * 28, 930), (wx, 962), (wx - side * 30, 940), (wx - side * 32, 760), (sx - side * 22, 520),
    ], closed=True)
    out = [f'<path d="{d}" fill="url(#sleeveG)" filter="url(#cloth)"/>']
    for k in range(4):
        t = k / 3
        ps = [(sx + (wx - sx) * u + side * (-14 + 26 * t) + 4 * math.sin(u * 7 + k), sy + (wy - sy) * u) for u in (0.1, 0.4, 0.7, 0.95)]
        out.append(f'<path d="{smooth(ps)}" fill="none" stroke="#3f4a62" stroke-opacity=".45" stroke-width="7" filter="url(#blur3)"/>')
    cuff = smooth([(wx - side * 34, 936), (wx, 956), (wx + side * 32, 928)])
    out.append(f'<path d="{cuff}" fill="none" stroke="url(#gold)" stroke-width="4"/>')
    for i in range(7):
        t = i / 6
        x, y = wx - side * 34 + side * 66 * t, 940 + 14 * math.sin(math.pi * t)
        out.append(f'<path d="M{f(x - 5)},{f(y)} a5,5 0 0 0 10,0" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.6"/>')
    return "\n".join(out)


def finger(x0, y0, length, bend, width):
    """One tapered finger as a filled shape, with knuckle shading and a long dark nail."""
    x1, y1 = x0 + bend, y0 + length
    xm, ym = x0 + bend * 0.4, y0 + length * 0.5
    shape = smooth([(x0 - width / 2, y0), (xm - width * 0.45, ym), (x1 - width * 0.3, y1), (x1, y1 + 3),
                    (x1 + width * 0.3, y1), (xm + width * 0.45, ym), (x0 + width / 2, y0)], closed=True)
    out = [f'<path d="{shape}" fill="url(#skin)"/>']
    for t in (0.35, 0.68):
        kx, ky = x0 + bend * t * 0.9, y0 + length * t
        out.append(f'<path d="M{f(kx - width * 0.35)},{f(ky)} q{f(width * 0.35)},3 {f(width * 0.7)},0" stroke="#5c6576" stroke-width="1.2" fill="none" opacity=".7"/>')
    nail = smooth([(x1 - width * 0.3, y1 - 8), (x1 + bend * 0.15 - 2, y1 + 30), (x1 + bend * 0.2, y1 + 42), (x1 + bend * 0.15 + 3, y1 + 30), (x1 + width * 0.3, y1 - 8)], closed=True)
    out.append(f'<path d="{nail}" fill="#1b1611"/><path d="M{f(x1)},{f(y1 - 4)} l{f(bend * 0.12)},28" stroke="#6d6252" stroke-width="1" opacity=".7"/>')
    return "".join(out)


def hand(side):
    """A pale, long hand hanging from the cuff, fingers slightly curled inward."""
    wx, wy = sway(950) + side * 150, 954
    out = []
    back = smooth([(wx - 24, wy), (wx + 24, wy), (wx + 22, wy + 50), (wx + 14, wy + 70), (wx - 14, wy + 70), (wx - 22, wy + 50)], closed=True)
    out.append(f'<path d="{back}" fill="url(#skin)"/>')
    for i, (off, length) in enumerate(((-15, 96), (-5, 112), (5, 106), (15, 84))):
        out.append(finger(wx + off, wy + 62, length, -side * (6 + i * 3), 9.5 - i * 0.6))
    out.append(finger(wx - side * 20, wy + 30, 62, -side * 18, 10))
    out.append(f'<path d="M{f(wx - 16)},{f(wy + 18)} q16,10 32,0" stroke="#5c6576" stroke-width="1.4" fill="none" opacity=".6"/>')
    return "\n".join(out)


def vine(points, scale=1.0):
    """Gold-thread embroidery (sulaman): a curling stem with leaves, buds and dots."""
    out = [f'<path d="{smooth(points)}" fill="none" stroke="url(#gold)" stroke-width="{f(2.4 * scale)}" stroke-linecap="round"/>']
    for i in range(1, len(points) - 1):
        x, y = points[i]
        s = 1 if i % 2 else -1
        out.append(f'<path d="M{f(x)},{f(y)} c{f(s * 6 * scale)},{f(-14 * scale)} {f(s * 20 * scale)},{f(-14 * scale)} {f(s * 22 * scale)},{f(-4 * scale)} c{f(-s * 6 * scale)},{f(6 * scale)} {f(-s * 16 * scale)},{f(6 * scale)} {f(-s * 22 * scale)},{f(4 * scale)}z" fill="url(#gold)" opacity=".9"/>')
        out.append(f'<path d="M{f(x)},{f(y)} q{f(-s * 14 * scale)},{f(6 * scale)} {f(-s * 18 * scale)},{f(18 * scale)}" fill="none" stroke="url(#gold)" stroke-width="{f(1.4 * scale)}"/>')
        out.append(f'<circle cx="{f(x - s * 18 * scale)}" cy="{f(y + 18 * scale)}" r="{f(2.4 * scale)}" fill="#f3d68a"/>')
    return "\n".join(out)


def embroidery():
    out = ['<g opacity=".92">']
    for side in (-1, 1):
        ps = [(sway(y) + side * (half_width(y) * 0.86 + 5 * math.sin(y / 26)), y) for y in range(1180, 1371, 30)]
        out.append(vine(ps, 1.25))
        ps = [(sway(y) + side * (40 + 18 * math.sin(y / 60)), y) for y in range(830, 1181, 50)]
        out.append(vine(ps, 1.0))
    out.append("</g>")
    return "\n".join(out)


def lace(y_band):
    """A band of scalloped lace with eyelets, just above the torn hem."""
    out = ['<g opacity=".85">']
    hw = half_width(y_band)
    n = 28
    for i in range(n):
        x = sway(y_band) - hw + 2 * hw * (i + 0.5) / n
        out.append(f'<path d="M{f(x - 10)},{y_band} a10,11 0 0 0 20,0" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-opacity=".85"/>')
        out.append(f'<circle cx="{f(x)}" cy="{y_band + 5}" r="2.6" fill="#2c3344" opacity=".55"/>')
        out.append(f'<path d="M{f(x)},{y_band + 11} l-3,8 l3,6 l3,-6z" fill="#ffffff" opacity=".45"/>')
    out.append(f'<path d="M{f(sway(y_band) - hw)},{y_band - 5} H{f(sway(y_band) + hw)}" stroke="#ffffff" stroke-opacity=".55" stroke-width="2"/>')
    out.append("</g>")
    return "\n".join(out)


def cobweb(cx, cy, r, angle0, spread, rings=5):
    """A torn cobweb caught on the cloth, with sagging threads and a broken section."""
    out = ['<g stroke="#e6ecf6" fill="none" stroke-linecap="round">']
    spokes = 7
    angles = [angle0 + spread * i / (spokes - 1) for i in range(spokes)]
    for a in angles:
        out.append(f'<path d="M{f(cx)},{f(cy)} L{f(cx + math.cos(a) * r)},{f(cy + math.sin(a) * r)}" stroke-opacity=".45" stroke-width="1.1"/>')
    broken = R.randrange(1, spokes)
    for k in range(1, rings + 1):
        rr = r * k / (rings + 0.4)
        d = ""
        for i, a in enumerate(angles):
            x, y = cx + math.cos(a) * rr, cy + math.sin(a) * rr
            if i == 0 or (i == broken and k > 2):
                d += f" M{f(x)},{f(y)}"
                continue
            pa = angles[i - 1]
            mx = cx + math.cos((a + pa) / 2) * rr * 0.84
            my = cy + math.sin((a + pa) / 2) * rr * 0.84 + 3
            d += f" Q{f(mx)},{f(my)} {f(x)},{f(y)}"
        out.append(f'<path d="{d.strip()}" stroke-opacity="{f(R.uniform(0.22, 0.5))}" stroke-width=".9"/>')
    out.append(f'<path d="M{f(cx + math.cos(angles[-1]) * r)},{f(cy + math.sin(angles[-1]) * r)} q10,30 -4,70" stroke-opacity=".35" stroke-width=".8"/>')
    out.append("</g>")
    return "\n".join(out)


def moss_patch(cx, cy, w, h):
    """A small damp stain with moss specks: dark olive, blurred edges, no flat blobs."""
    out = [f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(w)}" ry="{f(h)}" fill="#3a3a24" opacity=".28" filter="url(#blur8)"/>']
    specks = []
    for _ in range(40):
        x = cx + R.gauss(0, w * 0.4)
        y = cy + R.gauss(0, h * 0.4)
        specks.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(R.uniform(1.2, 3.6))}"/>')
    out.append(f'<g fill="#4b5a2c" opacity=".75" filter="url(#moss)">{"".join(specks)}</g>')
    return "".join(out)


def frangipani(x, y, s, rot):
    """A five-petal frangipani (kemboja) flower with a yellow heart and soft shading."""
    out = [f'<g transform="translate({f(x)},{f(y)}) rotate({f(rot)}) scale({f(s)})">']
    out.append('<circle r="30" fill="#000" opacity=".35" filter="url(#blur8)"/>')
    for i in range(5):
        out.append(f'<path d="M0,0 C5,-11 24,-23 33,-11 C39,-1 26,9 0,0Z" fill="url(#petal)" stroke="#8d8570" stroke-width=".6" transform="rotate({i * 72 + 8})"/>')
        out.append(f'<path d="M3,-2 Q16,-12 28,-10" fill="none" stroke="#c9b98a" stroke-width=".8" opacity=".6" transform="rotate({i * 72 + 8})"/>')
    out.append('<circle r="4.5" fill="#e2b54a"/></g>')
    return "".join(out)


def head():
    """A faceless dark face, tilted, mostly hidden under wet hair. Dark eye hollows only."""
    hx, hy = sway(300), 300
    out = [f'<g transform="rotate({TILT} {f(hx)} {hy})">']
    face = smooth([(hx, 232), (hx + 48, 250), (hx + 60, 308), (hx + 44, 370), (hx, 390), (hx - 44, 370), (hx - 60, 308), (hx - 48, 250)], closed=True)
    out.append(f'<path d="{face}" fill="url(#face)"/>')
    out.append(f'<path d="{face}" fill="none" stroke="#4b5878" stroke-opacity=".45" stroke-width="3" filter="url(#blur3)"/>')
    for x, y in EYES:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="15" ry="8" fill="#000"/><ellipse cx="{x}" cy="{y}" rx="10" ry="5" fill="#3a0606" opacity=".7"/>')
    fringe = smooth([(hx - 64, 312), (hx - 58, 238), (hx, 204), (hx + 58, 238), (hx + 64, 312), (hx + 40, 270),
                     (hx + 24, 330), (hx + 8, 276), (hx - 12, 286), (hx - 30, 268), (hx - 44, 334)], closed=True)
    out.append(f'<path d="{fringe}" fill="#03040a" filter="url(#hairWave)"/>')
    out.append("</g>")
    return "\n".join(out)


def smoke_trail():
    """The torn hem dissolves into cold mist below the figure."""
    blobs = []
    for _ in range(18):
        x = sway(1450) + R.uniform(-260, 260)
        y = R.uniform(1395, 1520)
        blobs.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(R.uniform(40, 120))}" ry="{f(R.uniform(12, 30))}" fill="#dfe6f2" opacity="{f(R.uniform(0.1, 0.26))}"/>')
    return f'<g filter="url(#smoke)">{"".join(blobs)}</g>'


def eye_transform():
    """Both files use the same head tilt, so the eyes file lines up with the face."""
    return f'rotate({TILT} {f(sway(300))} 300)'


def eye_centre():
    """The midpoint of the eyes after the head tilt, for the manifest."""
    hx, hy = sway(300), 300
    mx = sum(x for x, _ in EYES) / 2 - hx
    my = sum(y for _, y in EYES) / 2 - hy
    a = math.radians(TILT)
    return (round(hx + mx * math.cos(a) - my * math.sin(a)), round(hy + mx * math.sin(a) + my * math.cos(a)))


LAYERS = {}


def figure():
    body = [f'<ellipse cx="{CX}" cy="770" rx="470" ry="770" fill="url(#aura)"/>']
    body.append(hair_back())
    gown = gown_path()
    body.append(f'<g mask="url(#fadeMask)"><g filter="url(#cloth)"><path d="{gown}" fill="url(#gownH)"/>')
    body.append(f'<path d="{gown}" fill="url(#dirt)"/></g>')
    body.append(f'<clipPath id="gownClip"><path d="{gown}"/></clipPath><g clip-path="url(#gownClip)">')
    body.append(folds())
    body.append(kebaya_panel())
    body.append(lace(1336))
    body.append(embroidery())
    body.append(moss_patch(sway(1380) - 150, 1384, 70, 26))
    body.append(moss_patch(sway(1400) + 130, 1404, 84, 24))
    body.append(moss_patch(sway(1260) + 40, 1262, 44, 16))
    body.append("</g>")
    body.append(f'<path d="{gown}" fill="none" stroke="#d4e2ff" stroke-opacity=".45" stroke-width="5" filter="url(#blur3)"/></g>')
    body.append(cobweb(sway(1180) - 236, 1176, 118, -1.95, 1.55))
    body.append(cobweb(sway(1240) + 214, 1236, 96, -1.0, 1.35))
    # v32 (owner): the arms move like a person's, from the shoulder, the elbow and the wrist. So the
    # sleeves, the hands and the front hair are their own layers (see arm_layer, front_layer). The
    # cobweb on the right arm and the front hair are still made here, in the same order as before, so
    # the seeded random sequence and every other shape in this file stay exactly as approved.
    LAYERS["cobweb_arm"] = cobweb(sway(760) + 168, 752, 70, 0.35, 1.4, 4)
    neck = smooth([(sway(380) - 20, 376), (sway(380) + 20, 376), (sway(410) + 28, 410), (sway(410) - 28, 410)], closed=True)
    body.append(f'<path d="{neck}" fill="#717b8e"/>')
    body.append(head())
    LAYERS["hair_front"] = hair_front()
    hx = sway(300)
    flowers = [(hx - 70, 252, 1.0, -20), (hx - 98, 302, 0.82, 30), (hx + 80, 262, 0.9, 50),
               (sway(640) - 104, 640, 0.72, 10), (sway(860) + 108, 860, 0.66, -35),
               (sway(1120) - 178, 1120, 0.6, 70), (sway(1300) + 210, 1300, 0.55, 15)]
    LAYERS["flowers_front"] = "".join(frangipani(*fl) for fl in flowers)
    body.append(smoke_trail())
    return f'<g filter="url(#grain)">{"".join(body)}</g>'


def eyes_layer():
    out = [f'<g transform="{eye_transform()}">']
    for x, y in EYES:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="28" ry="15" fill="#ff2a2a" opacity=".5" filter="url(#blur14)"/>')
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="6.5" fill="#ff2a2a" filter="url(#blur3)"/>')
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="6" ry="2.8" fill="#ffb3a0"/>')
    out.append("</g>")
    return "".join(out)


# ----------------------------------------------------------------------------- v32: the open mouth
# A separate layer, drawn over the head when she is close (about 3 m): the jaw drops, the mouth gapes
# wide, rows of sharp fangs, a little blood at one corner only (no gore). Same canvas and the same head
# tilt as the main file, so it lines up when drawn at the same size and place. It has its own seeded
# generator, so adding it does not change a byte of pontianak.svg or pontianak-eyes.svg.
RM = random.Random(3232)
MOUTH_TOP, MOUTH_BOTTOM, MOUTH_HALF = 330, 438, 34

MOUTH_DEFS = """
<defs>
  <radialGradient id="throat" cx=".5" cy=".42" r=".62">
    <stop offset="0" stop-color="#000000"/><stop offset=".55" stop-color="#120204"/><stop offset=".86" stop-color="#3c060c"/><stop offset="1" stop-color="#5b0d16"/>
  </radialGradient>
  <radialGradient id="jaw" cx=".5" cy=".3" r=".75">
    <stop offset="0" stop-color="#05060b"/><stop offset=".7" stop-color="#0a0d16"/><stop offset="1" stop-color="#1a2232"/>
  </radialGradient>
  <linearGradient id="fang" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d9d0b6"/><stop offset=".55" stop-color="#efe8d4"/><stop offset="1" stop-color="#fffaf0"/>
  </linearGradient>
  <linearGradient id="fangUp" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#cfc5aa"/><stop offset=".55" stop-color="#ebe3cd"/><stop offset="1" stop-color="#fffaf0"/>
  </linearGradient>
  <linearGradient id="gum" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3a070c"/><stop offset="1" stop-color="#6e1520"/>
  </linearGradient>
  <filter id="mblur1"><feGaussianBlur stdDeviation="1.2"/></filter>
  <filter id="mblur3"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="mblur8" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
</defs>
"""


def mouth_outline():
    """The gaping mouth: tall and wide, stretched further than a living mouth can open."""
    hx = sway(300)
    top, bot, w = MOUTH_TOP, MOUTH_BOTTOM, MOUTH_HALF
    return [(hx, top - 4), (hx + w * 0.75, top + 4), (hx + w, top + 30), (hx + w * 0.92, top + 70), (hx + w * 0.6, bot - 8),
            (hx, bot), (hx - w * 0.6, bot - 8), (hx - w * 0.92, top + 70), (hx - w, top + 30), (hx - w * 0.75, top + 4)]


def fang_row(edge, down, long_at):
    """Sharp teeth along an edge (left to right). `down` is True for the upper row. Two long fangs."""
    out = []
    n = len(edge) - 1
    for i in range(n):
        (x0, y0), (x1, y1) = edge[i], edge[i + 1]
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        length = (30 if i in long_at else 11) + RM.uniform(-2.5, 3.5)
        lean = (mx - sway(300)) * 0.06 + RM.uniform(-1.5, 1.5)
        tip = (mx + lean, my + (length if down else -length))
        d = smooth([(x0 + 0.6, y0), (mx + lean * 0.2 - (1.6 if down else -1.6), my + (length * 0.55 if down else -length * 0.55)), tip, (x1 - 0.6, y1)])
        grad = "url(#fang)" if down else "url(#fangUp)"
        out.append(f'<path d="{d}Z" fill="{grad}" stroke="#6b604c" stroke-width=".7" stroke-opacity=".7"/>')
        # A wet glint on the longer teeth.
        if i in long_at:
            out.append(f'<path d="M{f(mx - 1.5)},{f(my + (4 if down else -4))} L{f(tip[0] - 0.8)},{f(tip[1] - (5 if down else -5))}" stroke="#ffffff" stroke-width="1.1" stroke-opacity=".75" fill="none"/>')
    return "".join(out)


def mouth_layer():
    hx = sway(300)
    top, bot, w = MOUTH_TOP, MOUTH_BOTTOM, MOUTH_HALF
    out = [f'<g transform="{eye_transform()}">']
    # The jaw hangs low: the dark lower face stretched down past the chin of the closed face.
    jaw = smooth([(hx - 58, 318), (hx - 52, 372), (hx - 40, 430), (hx - 18, 462), (hx, 468), (hx + 18, 462), (hx + 40, 430), (hx + 52, 372), (hx + 58, 318),
                  (hx + 30, 306), (hx, 302), (hx - 30, 306)], closed=True)
    out.append(f'<path d="{jaw}" fill="url(#jaw)"/>')
    out.append(f'<path d="{jaw}" fill="none" stroke="#4b5878" stroke-opacity=".35" stroke-width="3" filter="url(#mblur3)"/>')
    # Taut, cracked lips stretched round the hole, pale and grey.
    lip = smooth(mouth_outline(), closed=True)
    out.append(f'<path d="{lip}" fill="#3a404d" transform="translate({f(hx)} {f((top + bot) / 2)}) scale(1.08 1.05) translate({f(-hx)} {f(-(top + bot) / 2)})"/>')
    # The gums, then the throat: a deep red-black hole.
    out.append(f'<path d="{lip}" fill="url(#gum)"/>')
    inner = smooth([(x, y) for x, y in mouth_outline()], closed=True)
    out.append(f'<path d="{inner}" fill="url(#throat)" transform="translate({f(hx)} {f((top + bot) / 2 + 3)}) scale(.82 .8) translate({f(-hx)} {f(-((top + bot) / 2 + 3))})"/>')
    # The tongue lies low in the mouth, dark and wet.
    out.append(f'<path d="M{f(hx - 22)},{bot - 22} C{f(hx - 12)},{bot - 40} {f(hx + 14)},{bot - 40} {f(hx + 22)},{bot - 22} C{f(hx + 10)},{bot - 14} {f(hx - 10)},{bot - 14} {f(hx - 22)},{bot - 22}Z" fill="#4a0a12"/>')
    out.append(f'<path d="M{f(hx - 9)},{bot - 31} q9,-4 18,0" stroke="#a03040" stroke-width="1.4" fill="none" stroke-opacity=".7"/>')
    # Upper teeth hang from the top edge, lower teeth rise from the bottom edge.
    upper = [(hx + w * (t - 0.5) * 1.72, top + 8 + 24 * (2 * t - 1) ** 2) for t in [i / 10 for i in range(11)]]
    lower = [(hx + w * (t - 0.5) * 1.5, bot - 12 - 22 * (2 * t - 1) ** 2) for t in [i / 9 for i in range(10)]]
    out.append(fang_row(upper, True, {1, 8}))
    out.append(fang_row(lower, False, {1, 7}))
    # Cracks at the corners of the lips, where the mouth is stretched too far.
    for s in (-1, 1):
        cx, cy = hx + s * w * 1.02, top + 32
        out.append(f'<path d="M{f(cx)},{f(cy)} l{f(s * 9)},{f(-4)} M{f(cx)},{f(cy + 4)} l{f(s * 11)},{f(5)}" stroke="#20242e" stroke-width="1.3" fill="none"/>')
    # A little blood: a thin line from one corner and a stain on the lower lip. Nothing more.
    bx, by = hx + w * 0.93, top + 74
    drip = smooth([(bx, by), (bx + 3, by + 12), (bx + 2, by + 24)])
    out.append(f'<path d="{drip}" stroke="#5e0810" stroke-width="3.2" stroke-linecap="round" fill="none" stroke-opacity=".85"/>')
    out.append(f'<circle cx="{f(bx + 4)}" cy="{f(by + 26)}" r="2.8" fill="#5e0810" fill-opacity=".85"/>')
    out.append(f'<ellipse cx="{f(hx + 10)}" cy="{bot + 4}" rx="16" ry="3.5" fill="#5e0810" opacity=".5" filter="url(#mblur1)"/>')
    # Wet hair strands fall across the jaw, so the mouth is half hidden, as in the main file.
    for i in range(14):
        side = -1 if i % 2 else 1
        x0 = hx + side * RM.uniform(30, 62)
        x1 = x0 + side * RM.uniform(-6, 14)
        d = smooth([(x0, 300), (x0 + side * RM.uniform(-4, 6), 380), (x1, 470 + RM.uniform(0, 40))])
        out.append(f'<path d="{d}" fill="none" stroke="#02030a" stroke-opacity="{f(RM.uniform(0.6, 0.95))}" stroke-width="{f(RM.uniform(1.5, 4))}" stroke-linecap="round"/>')
    # A faint cold rim so the dark jaw reads against the dark hall.
    out.append(f'<path d="{jaw}" fill="none" stroke="#9fb4dc" stroke-opacity=".12" stroke-width="10" filter="url(#mblur8)"/>')
    out.append("</g>")
    return "".join(out)


def mouth_centre():
    """The middle of the open mouth after the head tilt, for the manifest."""
    hx, hy = sway(300), 300
    return tuple(round(v) for v in rotate_point((hx, (MOUTH_TOP + MOUTH_BOTTOM) / 2), (hx, hy), TILT))


def rotate_point(p, c, degrees):
    a = math.radians(degrees)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(a) - y * math.sin(a), c[1] + x * math.sin(a) + y * math.cos(a))



# ----------------------------------------------------------------------------- v32: the hands, as layers
# The owner's note (v32): the hands must move, slowly waving and clawing with sharp nails. So the
# hands are no longer in pontianak.svg; each hand has two poses on the same canvas: 'open' (long
# fingers hanging, long sharp nails) and 'claw' (fingers hooked inward, nails like hooks). The game
# turns them round the wrist and blends the two poses. Nothing here uses the random generator, so the
# rest of pontianak.svg is unchanged.
HAND_DEFS = """
<defs>
  <linearGradient id="skin" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#7f8aa0"/><stop offset=".5" stop-color="#dde3ee"/><stop offset="1" stop-color="#6f7a90"/>
  </linearGradient>
  <linearGradient id="nail" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2a221a"/><stop offset=".6" stop-color="#120e0a"/><stop offset="1" stop-color="#050403"/>
  </linearGradient>
  <filter id="hblur3"><feGaussianBlur stdDeviation="3"/></filter>
</defs>
"""


def wrist(side):
    """Where the hand hangs from the cuff: the pivot for the game."""
    return (sway(950) + side * 150, 954)


def hand_tube(points, widths):
    left, right = [], []
    for i, (x, y) in enumerate(points):
        a = points[max(i - 1, 0)]
        b = points[min(i + 1, len(points) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(dx, dy) or 1
        nx, ny = -dy / n, dx / n
        left.append((x + nx * widths[i], y + ny * widths[i]))
        right.append((x - nx * widths[i], y - ny * widths[i]))
    return smooth(left + right[::-1], closed=True)


def claw_finger(x0, y0, seg, curl, spread, width, nail):
    """A long bony finger in three joints that bend by `curl` degrees each, ending in a sharp curved nail."""
    ang = math.radians(90 + spread)
    pts = [(x0, y0)]
    x, y = x0, y0
    for k, share in enumerate((1.0, 0.82, 0.62)):
        x += math.cos(ang) * seg * share
        y += math.sin(ang) * seg * share
        pts.append((x, y))
        ang += math.radians(curl)
    out = [f'<path d="{hand_tube(pts, [width * 0.5, width * 0.46, width * 0.4, width * 0.3])}" fill="url(#skin)"/>']
    for (kx, ky) in pts[1:3]:
        out.append(f'<ellipse cx="{f(kx)}" cy="{f(ky)}" rx="{f(width * 0.42)}" ry="{f(width * 0.22)}" fill="#59637a" opacity=".55"/>')
    # The nail: wide at the base, tapering to a needle point, curving on with the finger.
    tx, ty = pts[-1]
    a1 = ang
    a2 = ang + math.radians(curl * 0.9)
    mid = (tx + math.cos(a1) * nail * 0.55, ty + math.sin(a1) * nail * 0.55)
    tip = (mid[0] + math.cos(a2) * nail * 0.5, mid[1] + math.sin(a2) * nail * 0.5)
    nx, ny = -math.sin(a1), math.cos(a1)
    w = width * 0.36
    shape = smooth([(tx + nx * w, ty + ny * w), (mid[0] + nx * w * 0.55, mid[1] + ny * w * 0.55), tip,
                    (mid[0] - nx * w * 0.55, mid[1] - ny * w * 0.55), (tx - nx * w, ty - ny * w)], closed=True)
    out.append(f'<path d="{shape}" fill="url(#nail)" stroke="#8c8272" stroke-width=".8" stroke-opacity=".6"/>')
    out.append(f'<path d="M{f(tx + nx * w * 0.3)},{f(ty + ny * w * 0.3)} Q{f(mid[0] + nx * w * 0.2)},{f(mid[1] + ny * w * 0.2)} {f(tip[0])},{f(tip[1])}" stroke="#d8d2c4" stroke-width=".9" stroke-opacity=".55" fill="none"/>')
    return "".join(out)


def claw_hand(side, pose):
    """One hand in a pose: 'open' hangs with long spread fingers, 'claw' hooks the fingers inward."""
    wx, wy = wrist(side)
    inward = side  # the turn towards her body, in degrees per joint (sign)
    curl = 6 if pose == "open" else 21
    out = [f'<g>']
    palm = smooth([(wx - 26, wy), (wx + 26, wy), (wx + 24, wy + 54), (wx + 15, wy + 76), (wx - 15, wy + 76), (wx - 24, wy + 54)], closed=True)
    out.append(f'<path d="{palm}" fill="url(#skin)"/>')
    out.append(f'<path d="M{f(wx - 18)},{f(wy + 20)} q18,10 36,0" stroke="#59637a" stroke-width="1.4" fill="none" opacity=".6"/>')
    # Tendons on the back of the hand.
    for k in (-10, -3, 4, 11):
        out.append(f'<path d="M{f(wx + k * 0.6)},{f(wy + 8)} L{f(wx + k)},{f(wy + 66)}" stroke="#8d97ab" stroke-width="1.2" opacity=".5"/>')
    for i, (off, seg) in enumerate(((-16, 54), (-5, 62), (6, 59), (16, 48))):
        spread = (-side) * (i - 1.5) * (3 if pose == "open" else 1.5)
        out.append(claw_finger(wx + off, wy + 70, seg, inward * curl, spread, 11 - i * 0.6, 78 if pose == "open" else 66))
    out.append(claw_finger(wx - side * 22, wy + 34, 36, inward * (curl + 10), -side * 28, 11, 52))
    out.append("</g>")
    return "".join(out)


def hand_layer(side, pose):
    return claw_hand(side, pose)


# ----------------------------------------------------------------------------- v32: jointed arms
def shoulder(side):
    return (sway(420) + side * 100, 430)


ELBOW_Y = 690


def elbow(side):
    sx, sy = shoulder(side)
    wx, wy = wrist(side)
    u = (ELBOW_Y - sy) / (wy - sy)
    return (sx + (wx - sx) * u, ELBOW_Y)


def arm_layer(side, part):
    """The sleeve cut at the elbow: 'upper' (shoulder to elbow) or 'lower' (elbow to the cuff, with a
    rounded elbow so the joint has no seam when it bends)."""
    name = "L" if side < 0 else "R"
    ex, ey = elbow(side)
    if part == "upper":
        clip = f'<clipPath id="arm{name}u"><rect x="0" y="380" width="1024" height="{ey + 16 - 380}"/></clipPath>'
        inner = sleeve(side)
        body = f'{clip}<g clip-path="url(#arm{name}u)">{inner}</g>'
    else:
        clip = f'<clipPath id="arm{name}l"><rect x="0" y="{ey - 16}" width="1024" height="{1000 - (ey - 16)}"/></clipPath>'
        joint = f'<ellipse cx="{f(ex)}" cy="{f(ey - 4)}" rx="34" ry="26" fill="url(#sleeveG)" filter="url(#cloth)"/>'
        inner = joint + sleeve(side) + (LAYERS["cobweb_arm"] if side > 0 else "")
        body = f'{clip}<g clip-path="url(#arm{name}l)">{inner}</g>'
    return f'<g filter="url(#grain)">{body}</g>'


def front_layer():
    """The wet hair over the shoulders and the kemboja flowers: over the arms, as in the approved art."""
    return f'<g filter="url(#grain)">{LAYERS["hair_front"]}{LAYERS["flowers_front"]}</g>'


def write(path, body, defs):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{defs}{body}</svg>\n'
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(svg)
    return len(svg.encode("utf-8"))


if __name__ == "__main__":
    os.makedirs("public/art", exist_ok=True)
    a = write("public/art/pontianak.svg", figure(), DEFS)
    eyes_defs = ('<defs><filter id="blur3"><feGaussianBlur stdDeviation="3"/></filter>'
                 '<filter id="blur14" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="14"/></filter></defs>')
    b = write("public/art/pontianak-eyes.svg", eyes_layer(), eyes_defs)
    c = write("public/art/pontianak-mouth-open.svg", mouth_layer(), MOUTH_DEFS)
    for side, name in ((-1, "left"), (1, "right")):
        for part in ("upper", "lower"):
            write(f"public/art/pontianak-arm-{name}-{part}.svg", arm_layer(side, part), DEFS)
        for pose in ("open", "claw"):
            write(f"public/art/pontianak-hand-{name}-{pose}.svg", hand_layer(side, pose), HAND_DEFS)
    write("public/art/pontianak-front.svg", front_layer(), DEFS)
    for side in (-1, 1):
        print(f"arm {side}: shoulder {tuple(round(v) for v in shoulder(side))} elbow {tuple(round(v) for v in elbow(side))}")
    print(f"hands: left wrist {tuple(round(v) for v in wrist(-1))}, right wrist {tuple(round(v) for v in wrist(1))}")
    print(f"pontianak.svg {a} bytes, pontianak-eyes.svg {b} bytes, pontianak-mouth-open.svg {c} bytes, eyeCenter {eye_centre()}, mouthCenter {mouth_centre()}")
