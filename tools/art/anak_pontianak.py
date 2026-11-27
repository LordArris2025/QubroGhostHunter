"""Generates public/art/anak-pontianak.svg: the pontianak's daughter, the good ghost (v53).

Original art for Qubro Ghost Hunter. Seeded, so every run gives the same file.
She is our own invention, not folklore: a girl ghost in a white baju kurung who crosses the lane
and leaves the player a warning. Her hair is her mother's: the same seeded floor-length strands from
tools/art/pontianak.py, parted in front so that her pale face shows. Her eyes are a soft white-blue,
never red: in this game red eyes mean danger.
Run from the project root:  python3 tools/art/anak_pontianak.py
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pontianak as mom  # noqa: E402  (her mother's hair, helpers and filters)

W, H = mom.W, mom.H
CX = mom.CX
R = random.Random(5353)
SCALE = 0.82  # she is smaller than her mother; drawn in her mother's frame, then scaled about the feet
FEET_Y = 1500
TILT = 4  # degrees, a small tilt of the head, the other way from her mother's
f, smooth, sway = mom.f, mom.smooth, mom.sway
HX, HY = sway(300), 300
EYES = [(HX - 21, 302), (HX + 21, 302)]

AK_DEFS = """
  <radialGradient id="akSkin" cx=".5" cy=".4" r=".62">
    <stop offset="0" stop-color="#e8edf5"/><stop offset=".62" stop-color="#c4cbd9"/><stop offset="1" stop-color="#8a94a9"/>
  </radialGradient>
  <linearGradient id="akLimb" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#9aa3b6"/><stop offset=".5" stop-color="#dfe4ed"/><stop offset="1" stop-color="#8d97ab"/>
  </linearGradient>
  <linearGradient id="akKain" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#66718c"/><stop offset=".2" stop-color="#b7c0d2"/><stop offset=".5" stop-color="#eef1f7"/>
    <stop offset=".8" stop-color="#a8b2c6"/><stop offset="1" stop-color="#5b6680"/>
  </linearGradient>
  <linearGradient id="akSoil" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#4f4a38" stop-opacity="0"/><stop offset=".84" stop-color="#4f4a38" stop-opacity="0"/>
    <stop offset="1" stop-color="#3b3626" stop-opacity=".28"/>
  </linearGradient>
  <radialGradient id="akEye" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#f6fcff"/><stop offset=".55" stop-color="#d4ecff"/><stop offset="1" stop-color="#93c2ea"/>
  </radialGradient>
  <filter id="akGlow" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="7"/></filter>
"""
DEFS = mom.DEFS.replace("</defs>", AK_DEFS + "</defs>")


def mid(y):
    """Her centre line: her mother's slight S near the head, much less drift towards the hem."""
    if y <= 950:
        return sway(y)
    return sway(950) + (sway(y) - sway(950)) * 0.35


def tx(p):
    """A point in her mother's frame to the final canvas (the scale about the feet)."""
    return (CX + (p[0] - CX) * SCALE, FEET_Y + (p[1] - FEET_Y) * SCALE)


def foot(side):
    """A bare foot hanging below the hem: she floats, so the toes point down."""
    x = mid(1460) + side * 27
    d = smooth([(x - 14, 1426), (x + 14, 1426), (x + 13, 1462), (x + 7, 1490), (x - 3, 1498), (x - 11, 1482), (x - 13, 1458)], closed=True)
    toes = "".join(f'<path d="M{f(x - 7 + 4.5 * i)},{f(1487 + (i % 2))} l{f(0.6 * side)},7" stroke="#7d879b" stroke-width="1.6" stroke-linecap="round"/>' for i in range(4))
    return f'<path d="{d}" fill="url(#akLimb)"/>{toes}'


def kain_path():
    """The long kain of the baju kurung: straight, to the ankles."""
    return smooth([
        (mid(900) - 134, 900), (mid(900) + 134, 900), (mid(1100) + 140, 1100), (mid(1300) + 134, 1300),
        (mid(1438) + 128, 1438), (mid(1448) + 64, 1446), (mid(1450), 1449), (mid(1448) - 64, 1446),
        (mid(1438) - 128, 1438), (mid(1300) - 134, 1300), (mid(1100) - 140, 1100),
    ], closed=True)


def kain_details():
    """The ombak (the gathered pleats) on her left side, and a few long soft folds."""
    out = []
    for i in range(5):
        x0 = mid(960) - 70 - i * 11
        x1 = mid(1430) - 84 - i * 9
        out.append(f'<path d="{smooth([(x0, 950), (x0 - 6 + 3 * i, 1180), (x1, 1430)])}" fill="none" stroke="#6f7a92" stroke-opacity="{f(0.75 - 0.08 * i)}" stroke-width="{f(3.6 - 0.4 * i)}"/>')
        out.append(f'<path d="{smooth([(x0 + 4, 952), (x0 - 2 + 3 * i, 1180), (x1 + 4, 1432)])}" fill="none" stroke="#f4f6fb" stroke-opacity=".35" stroke-width="1.4"/>')
    for _ in range(6):
        x = R.uniform(-30, 110)
        out.append(f'<path d="{smooth([(mid(980) + x, 980), (mid(1200) + x + R.uniform(-8, 8), 1200), (mid(1420) + x + R.uniform(-10, 10), 1420)])}" fill="none" stroke="#8a95ab" stroke-opacity="{f(R.uniform(0.18, 0.34))}" stroke-width="{f(R.uniform(1.4, 3))}"/>')
    return "".join(out)


def baju_path():
    """The baju: a loose tunic to the knee, with the round teluk belanga neckline."""
    return smooth([
        (mid(398) - 32, 398), (mid(424), 427), (mid(398) + 32, 398),
        (mid(420) + 90, 424), (mid(442) + 110, 446),
        (mid(620) + 118, 620), (mid(800) + 132, 800), (mid(924) + 148, 928),
        (mid(942) + 72, 943), (mid(946), 945), (mid(942) - 72, 943),
        (mid(924) - 148, 928), (mid(800) - 132, 800), (mid(620) - 118, 620),
        (mid(442) - 110, 446), (mid(420) - 90, 424),
    ], closed=True)


def baju_details():
    """Soft folds, and the small tulang belut stitch round the neckline."""
    out = []
    for i in range(7):
        x = -96 + i * 32 + R.uniform(-6, 6)
        y0 = R.uniform(470, 560)
        out.append(f'<path d="{smooth([(mid(y0) + x * 0.8, y0), (mid(720) + x * 1.05, 720), (mid(920) + x * 1.2 + R.uniform(-6, 6), 925)])}" fill="none" stroke="#8a95ab" stroke-opacity="{f(R.uniform(0.18, 0.36))}" stroke-width="{f(R.uniform(1.5, 3.2))}"/>')
    neck = smooth([(mid(398) - 28, 404), (mid(424), 433), (mid(398) + 28, 404)])
    out.append(f'<path d="{neck}" fill="none" stroke="#cdd6e8" stroke-width="2.2" stroke-dasharray="3 4" stroke-opacity=".9"/>')
    return "".join(out)


def sleeve(side):
    """A long, loose baju kurung sleeve; the arm hangs at her side."""
    d = smooth([
        (mid(434) + side * 100, 432), (mid(600) + side * 150, 600), (mid(866) + side * 186, 868),
        (mid(884) + side * 170, 888), (mid(882) + side * 138, 884), (mid(700) + side * 118, 700), (mid(520) + side * 98, 520),
    ], closed=True)
    cuff = smooth([(mid(866) + side * 186, 868), (mid(884) + side * 170, 888), (mid(882) + side * 138, 884)])
    return (f'<path d="{d}" fill="url(#sleeveG)" filter="url(#cloth)"/>'
            f'<path d="{cuff}" fill="none" stroke="#cdd6e8" stroke-width="2" stroke-dasharray="3 4" stroke-opacity=".8"/>')


def hand(side):
    """A small relaxed hand, coming out of the cuff."""
    x, y = mid(890) + side * 158, 880
    palm = smooth([(x - 15, y), (x + 15, y), (x + 17, y + 32), (x + 8, y + 50), (x - 8, y + 50), (x - 17, y + 32)], closed=True)
    out = [f'<path d="{palm}" fill="url(#akLimb)"/>']
    for i in range(4):
        fx = x - 11 + 7.4 * i
        out.append(f'<path d="M{f(fx)},{f(y + 44)} q{f(side * 1.5)},16 {f(side * 0.5)},{f(30 - abs(i - 1.5) * 4)}" fill="none" stroke="#c9d0dc" stroke-width="6" stroke-linecap="round"/>')
        out.append(f'<path d="M{f(fx)},{f(y + 44)} q{f(side * 1.5)},16 {f(side * 0.5)},{f(30 - abs(i - 1.5) * 4)}" fill="none" stroke="#7d879b" stroke-opacity=".35" stroke-width="1"/>')
    out.append(f'<path d="M{f(x - side * 15)},{f(y + 14)} q{f(-side * 8)},14 {f(-side * 5)},28" fill="none" stroke="#c9d0dc" stroke-width="7" stroke-linecap="round"/>')
    return "".join(out)


def hair_front():
    """Her mother's wet curtains of hair over the shoulders, parted so that her face shows."""
    out = ['<g>']
    for side in (-1, 1):
        x_root = HX + side * 60
        for i in range(56):
            spread = R.uniform(0.0, 1.0)
            y_end = R.uniform(760, 1120)
            x_mid = sway(560) + side * (70 + 48 * spread)
            x_end = sway(y_end) + side * (66 + 62 * spread + R.uniform(-10, 10))
            col = "#03040a" if i % 5 else "#3c4866"
            op = R.uniform(0.55, 0.95) if i % 5 else R.uniform(0.25, 0.5)
            w = R.uniform(1.5, 4.5) if i % 5 else R.uniform(0.8, 1.8)
            d = smooth([(x_root + R.uniform(-6, 6), 262 + R.uniform(0, 40)), (x_mid, R.uniform(520, 620)), (x_end, y_end)])
            out.append(f'<path d="{d}" fill="none" stroke="{col}" stroke-opacity="{f(op)}" stroke-width="{f(w)}" stroke-linecap="round"/>')
        core = smooth([(x_root + side * 4, 300), (sway(560) + side * 92, 560), (sway(880) + side * 96, 880), (sway(950) + side * 90, 940)])
        out.append(f'<path d="{core}" fill="none" stroke="#02030a" stroke-width="34" stroke-linecap="round" stroke-opacity=".85" filter="url(#blur3)"/>')
    out.append("</g>")
    return "\n".join(out)


def head():
    """A pale young face that shows: soft white-blue eyes, worried brows, a small closed mouth."""
    out = [f'<g transform="rotate({TILT} {f(HX)} {HY})">']
    face = smooth([(HX, 228), (HX + 50, 246), (HX + 60, 300), (HX + 46, 358), (HX, 384), (HX - 46, 358), (HX - 60, 300), (HX - 50, 246)], closed=True)
    out.append(f'<path d="{face}" fill="url(#akSkin)"/>')
    out.append(f'<path d="{face}" fill="none" stroke="#7f8aa3" stroke-opacity=".5" stroke-width="3" filter="url(#blur3)"/>')
    for side in (-1, 1):
        out.append(f'<ellipse cx="{f(HX + side * 44)}" cy="330" rx="16" ry="30" fill="#6f7a94" opacity=".35" filter="url(#blur8)"/>')
    for x, y in EYES:
        out.append(f'<ellipse cx="{f(x)}" cy="{y + 1}" rx="21" ry="14" fill="#5d6884" opacity=".45" filter="url(#blur3)"/>')
        out.append(f'<ellipse cx="{f(x)}" cy="{y + 11}" rx="15" ry="5" fill="#6d7896" opacity=".4" filter="url(#blur3)"/>')
        out.append(f'<ellipse cx="{f(x)}" cy="{y}" rx="19" ry="10" fill="#9fd4ff" opacity=".5" filter="url(#akGlow)"/>')
        eye = f"M{f(x - 13)},{y} Q{f(x)},{y - 9} {f(x + 13)},{y} Q{f(x)},{y + 7} {f(x - 13)},{y}Z"
        out.append(f'<path d="{eye}" fill="url(#akEye)"/>')
        out.append(f'<circle cx="{f(x)}" cy="{y}" r="4.6" fill="#7fb0dc" opacity=".8"/><circle cx="{f(x - 1.5)}" cy="{y - 1.6}" r="1.4" fill="#fff"/>')
        out.append(f'<path d="M{f(x - 14)},{y} Q{f(x)},{y - 10} {f(x + 14)},{y - 1}" fill="none" stroke="#3a4560" stroke-width="2.4" stroke-linecap="round"/>')
        inner = 1 if x < HX else -1
        out.append(f'<path d="M{f(x - 14 * inner)},{y - 18} Q{f(x)},{y - 24} {f(x + 15 * inner)},{y - 21}" fill="none" stroke="#4e5872" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>')
    out.append(f'<path d="M{f(HX + 2)},{316} q-3,14 -7,20 q5,3 10,1" fill="none" stroke="#8d97ab" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>')
    out.append(f'<path d="M{f(HX - 11)},{352} Q{f(HX)},{348} {f(HX + 11)},{352}" fill="none" stroke="#7b7287" stroke-width="2.6" stroke-linecap="round"/>')
    out.append(f'<path d="M{f(HX - 7)},{356} Q{f(HX)},{359} {f(HX + 7)},{356}" fill="none" stroke="#b5aebf" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>')
    # Her hair is parted in the middle and falls smooth over the top of her head, like her mother's.
    cap = smooth([(HX - 68, 330), (HX - 66, 240), (HX - 32, 204), (HX, 198), (HX + 32, 204), (HX + 66, 240), (HX + 68, 330),
                  (HX + 55, 304), (HX + 47, 264), (HX + 24, 240), (HX, 235), (HX - 24, 240), (HX - 47, 264), (HX - 55, 304)], closed=True)
    out.append(f'<path d="{cap}" fill="#03040a" filter="url(#hairWave)"/>')
    out.append(f'<path d="M{f(HX)},{200} Q{f(HX + 2)},{218} {f(HX)},{236}" fill="none" stroke="#3c4866" stroke-width="2" stroke-opacity=".6"/>')
    for side in (-1, 1):
        for i in range(9):
            x0 = HX + side * (6 + i * 6)
            out.append(f'<path d="{smooth([(x0, 204 + i * 2), (HX + side * (30 + i * 4), 226 + i * 6), (HX + side * (50 + i * 1.6), 262 + i * 6)])}" fill="none" stroke="#2b3550" stroke-width="1.2" stroke-opacity=".55"/>')
    out.append("</g>")
    return "\n".join(out)


def mist():
    """A little cold mist under her feet: she does not touch the ground."""
    blobs = []
    for _ in range(12):
        x = mid(1480) + R.uniform(-200, 200)
        y = R.uniform(1480, 1530)
        blobs.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(R.uniform(40, 110))}" ry="{f(R.uniform(10, 24))}" fill="#dfe6f2" opacity="{f(R.uniform(0.08, 0.2))}"/>')
    return f'<g filter="url(#smoke)">{"".join(blobs)}</g>'


def figure():
    body = [f'<ellipse cx="{CX}" cy="800" rx="440" ry="760" fill="url(#aura)"/>']
    mom.R.seed(1313)  # her mother's seed: the first strands drawn are her mother's own
    body.append(mom.hair_back())
    body.append(foot(-1) + foot(1))
    kain = kain_path()
    body.append(f'<g filter="url(#cloth)"><path d="{kain}" fill="url(#akKain)"/><path d="{kain}" fill="url(#akSoil)"/></g>')
    body.append(f'<clipPath id="akKainClip"><path d="{kain}"/></clipPath><g clip-path="url(#akKainClip)">{kain_details()}</g>')
    neck = smooth([(mid(380) - 19, 370), (mid(380) + 19, 370), (mid(410) + 25, 412), (mid(410) - 25, 412)], closed=True)
    body.append(f'<path d="{neck}" fill="#9aa3b6"/>')
    # The baju's hem casts a soft shadow on the kain, so the two pieces of the baju kurung read apart.
    shade = smooth([(mid(924) - 150, 938), (mid(942) - 72, 954), (mid(946), 957), (mid(942) + 72, 954), (mid(924) + 150, 938)])
    body.append(f'<path d="{shade}" fill="none" stroke="#2f3a55" stroke-width="22" stroke-opacity=".55" stroke-linecap="round" filter="url(#blur8)"/>')
    baju = baju_path()
    body.append(f'<g filter="url(#cloth)"><path d="{baju}" fill="url(#gownH)"/></g>')
    body.append(f'<clipPath id="akBajuClip"><path d="{baju}"/></clipPath><g clip-path="url(#akBajuClip)">{baju_details()}</g>')
    body.append(f'<path d="{baju}" fill="none" stroke="#d4e2ff" stroke-opacity=".45" stroke-width="5" filter="url(#blur3)"/>')
    hem = smooth([(mid(924) - 144, 924), (mid(942) - 72, 938), (mid(946), 940), (mid(942) + 72, 938), (mid(924) + 144, 924)])
    body.append(f'<path d="{hem}" fill="none" stroke="#cdd6e8" stroke-width="2.2" stroke-dasharray="3 4" stroke-opacity=".9"/>')
    for side in (-1, 1):
        body.append(hand(side))
        body.append(sleeve(side))
    body.append(head())
    body.append(hair_front())
    body.append(mom.frangipani(HX - 66, 252, 0.9, -20) + mom.frangipani(HX - 92, 296, 0.72, 30))
    body.append(mist())
    inner = "".join(body)
    return f'<g filter="url(#grain)"><g transform="translate({CX} {FEET_Y}) scale({SCALE}) translate({-CX} {-FEET_Y})">{inner}</g></g>'


def anchors():
    """The points the game needs, on the final canvas: feet, eye centre, the top of her hair."""
    a = math.radians(TILT)
    my = sum(y for _, y in EYES) / 2 - HY
    eye = (HX - my * math.sin(a), HY + my * math.cos(a))
    return {"feet": tuple(round(v) for v in tx((mid(1498), 1498))), "eyeCenter": tuple(round(v) for v in tx(eye)),
            "headTop": tuple(round(v) for v in tx((HX, 205))), "hand": tuple(round(v) for v in tx((mid(890) + 158, 910)))}


def write(path, body, defs):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{defs}{body}</svg>\n'
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(svg)
    return len(svg.encode("utf-8"))


if __name__ == "__main__":
    os.makedirs("public/art", exist_ok=True)
    n = write("public/art/anak-pontianak.svg", figure(), DEFS)
    print(f"anak-pontianak.svg {n} bytes, anchors {anchors()}")
