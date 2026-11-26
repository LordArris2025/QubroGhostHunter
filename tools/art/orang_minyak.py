"""Generates public/art/orang-minyak.svg and orang-minyak-eyes.svg (original art).

A glistening, oil-black figure crawling up a wall like a spider, seen from the front: limbs splayed,
strong wet highlights, oil drips, torn dark clothes. The game places it flat on a wall or ceiling.
"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import f, smooth, tube, write, rng, eyes_svg

R = rng(6606)
CX = 512
EYES = [(488, 380), (536, 380)]

DEFS = """
  <linearGradient id="oil" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#1a1f2c"/><stop offset=".45" stop-color="#05060a"/><stop offset="1" stop-color="#010103"/>
  </linearGradient>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#cfe0ff" stop-opacity="0"/><stop offset=".5" stop-color="#eaf2ff" stop-opacity=".9"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="rags" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1c1a18"/><stop offset="1" stop-color="#0a0908"/>
  </linearGradient>
  <radialGradient id="shadowO" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <filter id="gloss" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="17" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
"""

# (centre line, half-widths) for each limb, crawling upward with elbows and knees bent outward.
LIMBS = [
    ([(CX - 70, 480), (CX - 170, 470), (CX - 250, 420), (CX - 290, 320), (CX - 300, 200)], [40, 36, 30, 26, 20]),
    ([(CX + 70, 480), (CX + 180, 480), (CX + 270, 440), (CX + 330, 350), (CX + 360, 240)], [40, 36, 30, 26, 20]),
    ([(CX - 60, 880), (CX - 180, 860), (CX - 290, 900), (CX - 340, 1060), (CX - 360, 1290)], [52, 50, 40, 30, 22]),
    ([(CX + 60, 880), (CX + 190, 880), (CX + 290, 940), (CX + 320, 1110), (CX + 340, 1350)], [52, 50, 40, 30, 22]),
]


def hand(x, y, angle, spread):
    """Long splayed fingers gripping the wall."""
    out = []
    for i in range(5):
        a = math.radians(angle + (i - 2) * spread)
        ln = (52, 70, 76, 68, 50)[i]
        x1, y1 = x + math.sin(a) * ln, y - math.cos(a) * ln
        x2, y2 = x1 + math.sin(a + 0.4) * 26, y1 - math.cos(a + 0.4) * 26
        out.append(f'<path d="{smooth([(x, y), (x1, y1), (x2, y2)])}" stroke="url(#oil)" stroke-width="9" stroke-linecap="round" fill="none"/>')
        out.append(f'<path d="M{f(x1)},{f(y1)} L{f(x2)},{f(y2)}" stroke="#bcd0f0" stroke-opacity=".5" stroke-width="2"/>')
    return "".join(out)


def drips():
    out = []
    for _ in range(12):
        x = CX + R.uniform(-300, 300)
        y = R.uniform(420, 1250)
        ln = R.uniform(40, 110)
        out.append(f'<path d="M{f(x)},{f(y)} q{f(R.uniform(-6, 6))},{f(ln / 2)} {f(R.uniform(-3, 3))},{f(ln)}" stroke="#05060a" stroke-width="{f(R.uniform(4, 8))}" stroke-linecap="round" fill="none"/>')
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y + ln + 4)}" rx="5" ry="7" fill="#05060a"/><circle cx="{f(x - 1.5)}" cy="{f(y + ln + 1)}" r="1.6" fill="#dbe8ff"/>')
    return "".join(out)


def torso():
    body = smooth([(CX, 380), (CX + 80, 420), (CX + 96, 540), (CX + 80, 700), (CX + 70, 860), (CX + 40, 930),
                   (CX, 946), (CX - 40, 930), (CX - 70, 860), (CX - 80, 700), (CX - 96, 540), (CX - 80, 420)], closed=True)
    out = [f'<path d="{body}" fill="url(#oil)" filter="url(#gloss)"/>']
    for side in (-1, 1):
        out.append(f'<ellipse cx="{CX + side * 56}" cy="470" rx="58" ry="44" fill="url(#oil)"/>')
        out.append(f'<ellipse cx="{CX + side * 40}" cy="600" rx="30" ry="70" fill="#1a2234" opacity=".55" filter="url(#blur8)"/>')
    out.append(f'<path d="M{CX},430 V900" stroke="#000" stroke-width="10" opacity=".55" filter="url(#blur3)"/>')
    return "\n".join(out)


def rags():
    """Torn dark trousers and a shredded shirt hanging from the waist and shoulders."""
    top = [(CX - 86, 820), (CX + 86, 820)]
    hem = []
    for i in range(15):
        t = i / 14
        hem.append((CX + 100 - 200 * t, 960 + (R.uniform(30, 80) if i % 2 else R.uniform(-10, 10))))
    shorts = smooth(top + hem, closed=True)
    out = [f'<g filter="url(#cloth)"><path d="{shorts}" fill="url(#rags)"/></g>']
    for side in (-1, 1):
        strip = smooth([(CX + side * 70, 430), (CX + side * 120, 470), (CX + side * 110, 560), (CX + side * 130, 640), (CX + side * 96, 600), (CX + side * 80, 520)], closed=True)
        out.append(f'<g filter="url(#cloth)"><path d="{strip}" fill="url(#rags)" opacity=".9"/></g>')
    for x, y in hem[::2]:
        out.append(f'<path d="M{f(x)},{f(y)} q{f(R.uniform(-6, 6))},20 {f(R.uniform(-4, 4))},{f(R.uniform(30, 60))}" stroke="#1c1a18" stroke-width="1.6" fill="none"/>')
    return "\n".join(out)


def head():
    face = smooth([(CX, 300), (CX + 50, 308), (CX + 74, 346), (CX + 66, 384), (CX + 44, 426), (CX + 18, 452), (CX, 456), (CX - 18, 452), (CX - 44, 426), (CX - 66, 384), (CX - 74, 346), (CX - 50, 308)], closed=True)
    out = [f'<path d="{face}" fill="url(#oil)"/>']
    out.append(f'<path d="M{CX - 60},366 q30,-14 60,-4 q30,-10 60,4" stroke="#000" stroke-width="10" fill="none" opacity=".7"/>')
    out.append(f'<path d="M{CX - 58},360 q28,-12 56,-4" stroke="#bcd0f0" stroke-width="2" fill="none" opacity=".5"/>')
    for x, y in EYES:
        out.append(f'<ellipse cx="{x}" cy="{y}" rx="14" ry="8" fill="#000"/><ellipse cx="{x}" cy="{y}" rx="9" ry="4.5" fill="#3a0606" opacity=".7"/>')
    out.append(f'<path d="M{CX - 40},322 q18,-20 50,-22" stroke="url(#sheen)" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="30 10 12 40"/>')
    out.append(f'<path d="M{CX - 22},424 q22,8 44,0" stroke="#000" stroke-width="4" fill="none"/>')
    return "\n".join(out)


# Which point of each limb is the joint: 0 = shoulder or hip, 2 = elbow or knee, 4 = wrist or ankle.
ARMS = {"left": 0, "right": 1}
LEGS = {"left": 2, "right": 3}
HANDS = {0: (CX - 300, 196, -24, 18), 1: (CX + 360, 236, 30, 18), 2: (CX - 360, 1290, 196, 16), 3: (CX + 340, 1350, 160, 16)}


def highlights():
    """The wet highlights along every limb, per segment (drawn in the same order as before the layers)."""
    out = {i: {0: [], 1: [], 2: [], 3: []} for i in range(4)}
    for i, (centre, widths) in enumerate(LIMBS):
        lit = [(x - w * 0.35, y - w * 0.2) for (x, y), w in zip(centre, widths)]
        for k in range(len(lit) - 1):
            (x0, y0), (x1, y1) = lit[k], lit[k + 1]
            t0, t1 = R.uniform(0.1, 0.35), R.uniform(0.55, 0.9)
            a = (x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0)
            b = (x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1)
            out[i][k].append(f'<path d="M{f(a[0])},{f(a[1])} L{f(b[0])},{f(b[1])}" stroke="#ffffff" stroke-opacity=".75" stroke-width="{f(R.uniform(2, 4))}" stroke-linecap="round" filter="url(#blur2)"/>')
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            out[i][k].append(f'<circle cx="{f(mx)}" cy="{f(my)}" r="{f(R.uniform(2.5, 4.5))}" fill="#ffffff" opacity=".9"/>')
    return out


def limb_layer(i, part, lit):
    """'upper': joint 0 to joint 2; 'lower': joint 2 to joint 4, with a round joint so the bend has no seam."""
    centre, widths = LIMBS[i]
    seg = slice(0, 3) if part == "upper" else slice(2, 5)
    pts, ws = centre[seg], widths[seg]
    shine = [(x - w * 0.35, y - w * 0.2) for (x, y), w in zip(pts, ws)]
    body = []
    if part == "lower":
        # A round joint under the forearm or shin, so the bend has no seam (no gloss filter: no bump).
        jx, jy = pts[0]
        body.append(f'<circle cx="{f(jx)}" cy="{f(jy)}" r="{f(ws[0] * 0.96)}" fill="#05060a"/>')
    body.append(f'<path d="{tube(pts, ws)}" fill="url(#oil)" filter="url(#gloss)"/>')
    ks = (0, 1) if part == "upper" else (2, 3)
    for k in ks:
        body.extend(lit[i][k])
    body.append(f'<path d="{smooth(shine)}" stroke="#9fb8e6" stroke-opacity=".25" stroke-width="14" fill="none" stroke-linecap="round" filter="url(#blur8)"/>')
    if part == "lower" and i >= 2:
        body.append(hand(*HANDS[i]))  # the foot: long toes gripping like fingers
    return f'<g filter="url(#grain)">{"".join(body)}</g>'


def hand_layer(i):
    return f'<g filter="url(#grain)">{hand(*HANDS[i])}</g>'


def main_layer():
    return f'<g filter="url(#grain)"><ellipse cx="{CX + 24}" cy="760" rx="420" ry="640" fill="url(#shadowO)" transform="translate(24,30)"/></g>'


def front_layer():
    body = [torso(), rags(),
            f'<path d="M{CX - 60},460 q-20,160 -10,360" stroke="url(#sheen)" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>',
            f'<path d="M{CX + 50},470 q14,140 6,300" stroke="url(#sheen)" stroke-width="6" fill="none" stroke-linecap="round" opacity=".55"/>',
            head(), drips()]
    return f'<g filter="url(#grain)">{"".join(body)}</g>'


if __name__ == "__main__":
    # The order of the calls is fixed (the seeded random numbers are drawn in this order).
    lit = highlights()
    front = front_layer()
    write("orang-minyak.svg", main_layer(), DEFS)
    for name, i in LEGS.items():
        for part in ("upper", "lower"):
            write(f"orang-minyak-leg-{name}-{part}.svg", limb_layer(i, part, lit), DEFS)
    for name, i in ARMS.items():
        for part in ("upper", "lower"):
            write(f"orang-minyak-arm-{name}-{part}.svg", limb_layer(i, part, lit), DEFS)
        write(f"orang-minyak-hand-{name}.svg", hand_layer(i), DEFS)
    write("orang-minyak-front.svg", front, DEFS)
    write("orang-minyak-eyes.svg", eyes_svg(EYES, size=0.85), raw_defs="")
    for name, i in list(ARMS.items()) + list(LEGS.items()):
        c = LIMBS[i][0]
        print(name, "arm" if i < 2 else "leg", "joints", [c[0], c[2], c[4]])
