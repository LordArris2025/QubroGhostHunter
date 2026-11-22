"""Generates step-4 props (original art), transparent backgrounds:
  public/art/cobweb-corner.svg     1024x1024, web anchored in the top-left corner (mirror in-game)
  public/art/portrait-faceless.svg 768x1024, ornate frame, a woman in kebaya whose face is worn away
  public/art/window-moon.svg       1024x1536, gothic window, the moon and a dead branch behind it
Run from the project root."""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from common import f, smooth, tube, rng

FILTERS = """
  <filter id="blur2"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="blur6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="blur14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="blur30" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter>
  <filter id="silk" x="-5%" y="-5%" width="110%" height="110%">
    <feGaussianBlur in="SourceGraphic" stdDeviation="1.6" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="paint" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="3" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .35  0 0 0 .35 -.1" result="na"/>
    <feComposite in="na" in2="SourceGraphic" operator="in" result="ni"/>
    <feBlend in="ni" in2="SourceGraphic" mode="multiply"/>
  </filter>
  <filter id="worn" x="-20%" y="-20%" width="140%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="8" result="w"/>
    <feDisplacementMap in="SourceGraphic" in2="w" scale="38" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="3"/>
  </filter>
  <filter id="wood" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.02 0.4" numOctaves="3" seed="5" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .03  0 0 0 .6 -.2" result="ga"/>
    <feComposite in="ga" in2="SourceGraphic" operator="in" result="gi"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge>
  </filter>
"""


def save(name, w, h, body, defs=""):
    common.W, common.H = w, h
    common.write(name, body, raw_defs=f"<defs>{FILTERS}{defs}</defs>")


def cobweb():
    """An old orb web filling a corner: radials from (0,0), a sagging spiral, torn strands
    hanging loose, dew and dust beads, a caught leaf and a small spider."""
    R = rng(8101)
    S = 1024
    g = []
    # radials: from the corner out to the two edges and the open diagonal
    angs = [2, 11, 20, 30, 40, 50, 60, 70, 79, 88]
    radials = []
    for a in angs:
        L = R.uniform(0.86, 1.02) * S * (1.18 if 25 < a < 65 else 1.0)
        ex, ey = L * math.cos(math.radians(a)), L * math.sin(math.radians(a))
        radials.append((a, ex, ey))
        # radials sag slightly under dust
        mx, my = ex * 0.5, ey * 0.5 + L * 0.025
        g.append(f'<path d="M0,0 Q{f(mx)},{f(my)} {f(ex)},{f(ey)}" stroke="#dfe6f2" stroke-width="{f(R.uniform(1.3, 2.1))}" opacity="{f(R.uniform(.32, .52))}"/>')
        # a long loose strand drooping from many outer ends
        if R.random() < 0.6:
            g.append(f'<path d="{smooth([(ex, ey), (ex + R.uniform(-30, 10), ey + R.uniform(60, 120)), (ex + R.uniform(-50, 20), ey + R.uniform(160, 300))])}" stroke="#dfe6f2" stroke-width="1" opacity=".28" fill="none"/>')
    # spiral rings that sag between radials
    rings = []
    r = 70
    while r < S * 0.92:
        rings.append(r)
        r *= R.uniform(1.12, 1.2)
    for ri, rr in enumerate(rings):
        pts = []
        for a, ex, ey in radials:
            L = math.hypot(ex, ey)
            rj = rr * R.uniform(0.97, 1.03)
            if rj > L * 0.9:
                continue
            pts.append((rj * math.cos(math.radians(a)), rj * math.sin(math.radians(a))))
        if len(pts) < 3:
            continue
        # outer rings are often torn: drop a segment
        torn = R.random() < (0.25 + ri * 0.04) and ri > 1
        cut = R.randint(1, len(pts) - 2) if torn else -1
        segs = [pts[:cut], pts[cut:]] if torn else [pts]
        for seg in segs:
            if len(seg) < 2:
                continue
            d = f"M{f(seg[0][0])},{f(seg[0][1])}"
            for (x0, y0), (x1, y1) in zip(seg, seg[1:]):
                mx, my = (x0 + x1) / 2, (y0 + y1) / 2
                seglen = math.hypot(x1 - x0, y1 - y0)
                # slight sag toward the hub's side and down, like silk under its own weight
                d += f" Q{f(mx * 0.97)},{f(my * 0.97 + seglen * 0.08)} {f(x1)},{f(y1)}"
            g.append(f'<path d="{d}" stroke="#dfe6f2" stroke-width="{f(0.9 + ri * 0.03)}" opacity="{f(R.uniform(.2, .42))}" fill="none"/>')
        if torn:
            # loose strand hanging from the tear
            x0, y0 = pts[cut]
            g.append(f'<path d="{smooth([(x0, y0), (x0 + R.uniform(-20, 20), y0 + 70), (x0 + R.uniform(-30, 30), y0 + R.uniform(140, 240))])}" stroke="#dfe6f2" stroke-width="1.2" opacity=".45" fill="none"/>')
    # dew and dust beads along threads
    for _ in range(110):
        a = math.radians(R.choice(angs) + R.uniform(-0.6, 0.6))
        d = R.uniform(60, S * 0.9)
        x, y = d * math.cos(a), d * math.sin(a)
        rr = R.uniform(1.2, 3.4)
        g.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rr)}" fill="#f4f8ff" opacity="{f(R.uniform(.35, .85))}"/>')
    # dense silk mat in the corner itself, plus dusty clumps where threads gathered dirt
    g.append('<path d="M0,0 L230,0 Q140,60 0,210 Z" fill="#dfe6f2" opacity=".14" filter="url(#blur6)"/>')
    for _ in range(7):
        a = math.radians(R.uniform(8, 82))
        d = R.uniform(150, 640)
        cx, cy = d * math.cos(a), d * math.sin(a)
        g.append(f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(R.uniform(30, 80))}" ry="{f(R.uniform(10, 26))}" fill="#c9d2e2" opacity=".08" filter="url(#blur14)" transform="rotate({f(math.degrees(a) + 90)} {f(cx)} {f(cy)})"/>')
    for k in range(16):
        g.append(f'<path d="M0,{f(R.uniform(0, 150))} Q{f(R.uniform(40, 120))},{f(R.uniform(20, 90))} {f(R.uniform(80, 200))},0" stroke="#dfe6f2" stroke-width="1" opacity=".3" fill="none"/>')
    return g


def cobweb_extras():
    """A dried leaf caught in the web and a small spider waiting near the hub."""
    g = []
    # dried leaf at about (520,430)
    lx, ly = 520, 430
    g.append(f'<g transform="rotate(38 {lx} {ly})">'
             f'<path d="M{lx - 46},{ly} C{lx - 30},{ly - 26} {lx + 30},{ly - 26} {lx + 50},{ly} C{lx + 30},{ly + 22} {lx - 30},{ly + 24} {lx - 46},{ly} Z" fill="#5a4026" opacity=".85"/>'
             f'<path d="M{lx - 46},{ly} L{lx + 50},{ly}" stroke="#2a1d10" stroke-width="2"/>'
             f'<path d="M{lx - 10},{ly} l-12,-12 M{lx + 12},{ly} l-10,-14 M{lx - 8},{ly} l-12,12 M{lx + 14},{ly} l-10,12" stroke="#2a1d10" stroke-width="1.4"/>'
             '</g>')
    # spider near the hub, legs bent, a faint rim light
    sx, sy = 230, 200
    legs = []
    for side in (-1, 1):
        for base in (-58, -22, 14, 48):  # degrees from horizontal, front to back
            a = math.radians(base)
            a2 = math.radians(base * 1.45)   # the lower leg splays further out
            kx = sx + side * 32 * math.cos(a)
            ky = sy + 4 + 32 * math.sin(a)
            tx = kx + side * 40 * math.cos(a2)
            ty = ky + 40 * math.sin(a2) + 6
            legs.append(f'<path d="M{sx},{sy + 4} Q{f((sx + kx) / 2)},{f((sy + ky) / 2 - 6)} {f(kx)},{f(ky)} L{f(tx)},{f(ty)}" stroke="#05070c" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
    g.append("".join(legs))
    g.append(f'<ellipse cx="{sx}" cy="{sy + 14}" rx="15" ry="19" fill="#05070c"/>')
    g.append(f'<circle cx="{sx}" cy="{sy - 6}" r="9" fill="#05070c"/>')
    g.append(f'<path d="M{sx - 12},{sy + 4} Q{sx - 14},{sy + 24} {sx - 4},{sy + 32}" stroke="#55657e" stroke-width="2" fill="none" opacity=".7"/>')
    g.append(f'<circle cx="{sx - 3}" cy="{sy - 9}" r="1.6" fill="#ff3a2a"/><circle cx="{sx + 3}" cy="{sy - 9}" r="1.6" fill="#ff3a2a"/>')
    return g


body = ['<g fill="none" filter="url(#silk)">'] + cobweb() + ['</g>'] + cobweb_extras()
save("cobweb-corner.svg", 1024, 1024, "".join(body))


def portrait():
    """An old oil portrait in a carved gilt frame: a woman in a dark kebaya with a sanggul,
    seated, hands folded. Her face has been worn away: a smudged blank with paint running down.
    Frame outer 768x1024, painting inset."""
    R = rng(8202)
    W, H = 768, 1024
    fx, fy, fw, fh = 70, 80, 628, 864      # painting area
    g = []
    # frame: outer moulding, inner bevel, carved corners
    g.append(f'<rect x="8" y="8" width="{W - 16}" height="{H - 16}" rx="14" fill="url(#gilt)" stroke="#2a1d10" stroke-width="4" filter="url(#wood)"/>')
    g.append(f'<rect x="34" y="34" width="{W - 68}" height="{H - 68}" rx="8" fill="none" stroke="#3a2812" stroke-width="10"/>')
    g.append(f'<rect x="{fx - 16}" y="{fy - 16}" width="{fw + 32}" height="{fh + 32}" fill="url(#giltIn)" stroke="#2a1d10" stroke-width="3"/>')
    # carved bead row around the inner moulding
    for i in range(0, fw + 32, 18):
        g.append(f'<circle cx="{fx - 16 + i}" cy="{fy - 26}" r="4" fill="#8a6a2c" stroke="#2a1d10" stroke-width="1"/>')
        g.append(f'<circle cx="{fx - 16 + i}" cy="{fy + fh + 26}" r="4" fill="#8a6a2c" stroke="#2a1d10" stroke-width="1"/>')
    for i in range(0, fh + 32, 18):
        g.append(f'<circle cx="{fx - 26}" cy="{fy - 16 + i}" r="4" fill="#8a6a2c" stroke="#2a1d10" stroke-width="1"/>')
        g.append(f'<circle cx="{fx + fw + 26}" cy="{fy - 16 + i}" r="4" fill="#8a6a2c" stroke="#2a1d10" stroke-width="1"/>')
    # dark patina in the recesses
    g.append(f'<rect x="8" y="8" width="{W - 16}" height="{H - 16}" rx="14" fill="none" stroke="#000" stroke-width="18" opacity=".35" filter="url(#blur6)"/>')
    for cx, cy, sx, sy in ((40, 40, 1, 1), (W - 40, 40, -1, 1), (40, H - 40, 1, -1), (W - 40, H - 40, -1, -1)):
        g.append(f'<path d="M{cx},{cy} q{sx * 50},{sy * 4} {sx * 70},{sy * 30} q{-sx * 26},{-sy * 6} {-sx * 40},{sy * 14} q{-sx * 6},{-sy * 20} {-sx * 30},{-sy * 44} Z" fill="#c9a24a" stroke="#4a3416" stroke-width="2" opacity=".9"/>')
        g.append(f'<circle cx="{cx + sx * 22}" cy="{cy + sy * 22}" r="9" fill="#e0c070" stroke="#4a3416" stroke-width="2"/>')
    # top cartouche (blank, no text)
    g.append(f'<path d="M{W / 2 - 70},20 Q{W / 2},-6 {W / 2 + 70},20 Q{W / 2 + 40},46 {W / 2},50 Q{W / 2 - 40},46 {W / 2 - 70},20 Z" fill="#d4ae58" stroke="#4a3416" stroke-width="2"/>')
    # painting: dark varnished background with a faint warm vignette
    g.append(f'<clipPath id="canvas"><rect x="{fx}" y="{fy}" width="{fw}" height="{fh}"/></clipPath>')
    g.append('<g clip-path="url(#canvas)" filter="url(#paint)">')
    g.append(f'<rect x="{fx}" y="{fy}" width="{fw}" height="{fh}" fill="url(#varnish)"/>')
    # a draped curtain behind, left
    g.append(f'<path d="M{fx},{fy} L{fx + 200},{fy} C{fx + 170},{fy + 300} {fx + 230},{fy + 560} {fx + 150},{fy + fh} L{fx},{fy + fh} Z" fill="#3a1418" opacity=".7"/>')
    for k in range(5):
        x0 = fx + 30 + k * 34
        g.append(f'<path d="M{x0},{fy} C{x0 - 20},{fy + 300} {x0 + 26},{fy + 560} {x0 - 30},{fy + fh}" stroke="#1e080a" stroke-width="10" fill="none" opacity=".6"/>')
    return g, (fx, fy, fw, fh), R


def portrait_sitter(box, R):
    """The seated woman. Kebaya in deep teal with gold trim, batik sarong, sanggul with a pin,
    folded pale hands. Face worn away."""
    fx, fy, fw, fh = box
    cx = fx + fw / 2 + 20
    hy = fy + 250          # head centre
    g = []
    # chair back behind her
    g.append(f'<path d="M{cx - 190},{fy + fh} L{cx - 190},{hy + 40} Q{cx},{hy - 60} {cx + 190},{hy + 40} L{cx + 190},{fy + fh} Z" fill="#2a1a0e"/>')
    g.append(f'<path d="M{cx - 190},{hy + 40} Q{cx},{hy - 60} {cx + 190},{hy + 40}" stroke="#6a4a22" stroke-width="6" fill="none"/>')
    # sarong (batik lower body), a few motif rows
    sar = f"M{cx - 210},{fy + fh} L{cx - 170},{hy + 380} Q{cx},{hy + 350} {cx + 170},{hy + 380} L{cx + 210},{fy + fh} Z"
    g.append(f'<path d="{sar}" fill="#4a2a14"/>')
    for row in range(6):
        y = hy + 410 + row * 40
        for k in range(9):
            x = cx - 170 + k * 42 + (row % 2) * 20
            op = R.uniform(.25, .5)
            g.append(f'<path d="M{x},{y} q10,-12 20,0 q-10,12 -20,0 M{x + 10},{y - 14} l0,-6" stroke="#8a5a24" stroke-width="1.2" fill="#8a5a24" opacity="{f(op)}"/>')
    # a darker kepala kain band and folds over the knees
    g.append(f'<path d="M{cx - 60},{hy + 460} L{cx - 74},{fy + fh} L{cx + 10},{fy + fh} L{cx + 4},{hy + 462} Z" fill="#2a160a" opacity=".6"/>')
    for k in range(4):
        x0 = cx - 150 + k * 100
        g.append(f'<path d="M{x0},{hy + 470} C{x0 + 6},{hy + 540} {x0 - 8},{hy + 600} {x0 + 4},{fy + fh}" stroke="#1e1008" stroke-width="8" fill="none" opacity=".5"/>')
    # kebaya torso: sloping shoulders, fitted waist, long flared front panels
    keb = (f"M{cx - 40},{hy + 74} C{cx - 90},{hy + 84} {cx - 128},{hy + 100} {cx - 136},{hy + 150} "
           f"C{cx - 120},{hy + 250} {cx - 100},{hy + 300} {cx - 150},{hy + 440} "
           f"Q{cx},{hy + 470} {cx + 150},{hy + 440} "
           f"C{cx + 100},{hy + 300} {cx + 120},{hy + 250} {cx + 136},{hy + 150} "
           f"C{cx + 128},{hy + 100} {cx + 90},{hy + 84} {cx + 40},{hy + 74} Z")
    g.append(f'<path d="{keb}" fill="url(#kebaya)"/>')
    # sleeves: from the shoulders down and inward to the lap, long and close-fitting
    for s in (-1, 1):
        sl = (f"M{cx + s * 120},{hy + 110} C{cx + s * 168},{hy + 170} {cx + s * 176},{hy + 250} {cx + s * 150},{hy + 310} "
              f"C{cx + s * 120},{hy + 350} {cx + s * 70},{hy + 356} {cx + s * 30},{hy + 346} "
              f"L{cx + s * 34},{hy + 314} C{cx + s * 70},{hy + 318} {cx + s * 104},{hy + 300} {cx + s * 116},{hy + 270} "
              f"C{cx + s * 124},{hy + 220} {cx + s * 110},{hy + 170} {cx + s * 92},{hy + 140} Z")
        g.append(f'<path d="{sl}" fill="#14403a" stroke="#0a2422" stroke-width="3"/>')
        g.append(f'<path d="M{cx + s * 34},{hy + 314} L{cx + s * 30},{hy + 346}" stroke="#d4ae58" stroke-width="4"/>')
    # folds
    for k in range(5):
        x0 = cx - 110 + k * 55 + R.uniform(-8, 8)
        g.append(f'<path d="M{f(x0)},{hy + 360} C{f(x0 - 6)},{hy + 390} {f(x0 + 8)},{hy + 420} {f(x0 - 4)},{hy + 446}" stroke="#0a2422" stroke-width="6" fill="none" opacity=".55"/>')
    g.append(f'<path d="M{cx - 110},{hy + 140} C{cx - 96},{hy + 220} {cx - 90},{hy + 280} {cx - 70},{hy + 300}" stroke="#0a2422" stroke-width="6" fill="none" opacity=".5"/>')
    g.append(f'<path d="M{cx + 110},{hy + 140} C{cx + 96},{hy + 220} {cx + 90},{hy + 280} {cx + 70},{hy + 300}" stroke="#0a2422" stroke-width="6" fill="none" opacity=".5"/>')
    # gold trim along the front opening and hem, kerongsang brooches
    g.append(f'<path d="M{cx - 34},{hy + 74} L{cx - 8},{hy + 300} L{cx + 8},{hy + 300} L{cx + 34},{hy + 74}" stroke="#d4ae58" stroke-width="5" fill="none"/>')
    g.append(f'<path d="M{cx - 180},{hy + 440} Q{cx},{hy + 470} {cx + 180},{hy + 440}" stroke="#d4ae58" stroke-width="5" fill="none"/>')
    for k in range(3):
        y = hy + 130 + k * 50
        g.append(f'<circle cx="{cx}" cy="{y}" r="11" fill="#e8c870" stroke="#6e4c1a" stroke-width="2"/><circle cx="{cx}" cy="{y}" r="4" fill="#b02a2a"/>')
    # folded pale hands on the lap: right hand resting over the left, long fingers
    g.append(f'<path d="M{cx - 34},{hy + 316} C{cx - 10},{hy + 306} {cx + 20},{hy + 312} {cx + 44},{hy + 330} '
             f'C{cx + 30},{hy + 352} {cx - 6},{hy + 356} {cx - 30},{hy + 346} Z" fill="#cbb89c"/>')
    g.append(f'<path d="M{cx + 34},{hy + 316} C{cx + 6},{hy + 312} {cx - 26},{hy + 320} {cx - 52},{hy + 338} '
             f'C{cx - 40},{hy + 358} {cx},{hy + 360} {cx + 30},{hy + 346} Z" fill="#dccbb2"/>')
    for k in range(4):
        x = cx - 44 + k * 12
        g.append(f'<path d="M{x},{hy + 336} q-6,10 -4,20" stroke="#a8927a" stroke-width="1.8" fill="none" stroke-linecap="round"/>')
        g.append(f'<path d="M{x - 3},{hy + 357} l-1,3" stroke="#eadbc4" stroke-width="2.2" stroke-linecap="round"/>')
    # neck
    g.append(f'<path d="M{cx - 26},{hy + 40} L{cx - 30},{hy + 84} Q{cx},{hy + 96} {cx + 30},{hy + 84} L{cx + 26},{hy + 40} Z" fill="#cdb898"/>')
    # head group is scaled down a little about the chin so the head sits in proportion
    g.append(f'<g transform="translate({cx},{hy + 64}) scale(.84) translate({-cx},{-(hy + 64)})">')
    # hair: sanggul bun at the back, parted, dark, with a few loose strands catching light
    g.append(f'<ellipse cx="{cx}" cy="{hy - 8}" rx="74" ry="84" fill="#0d0907"/>')
    g.append(f'<path d="M{cx - 60},{hy - 50} Q{cx - 20},{hy - 92} {cx + 10},{hy - 88}" stroke="#3a2a1c" stroke-width="2" fill="none"/>')
    g.append(f'<path d="M{cx + 64},{hy - 40} Q{cx + 30},{hy - 90} {cx - 4},{hy - 88}" stroke="#3a2a1c" stroke-width="2" fill="none"/>')
    g.append(f'<ellipse cx="{cx + 40}" cy="{hy - 70}" rx="56" ry="44" fill="#0d0907"/>')
    g.append(f'<path d="M{cx + 70},{hy - 104} l40,-30" stroke="#d4ae58" stroke-width="5" stroke-linecap="round"/><circle cx="{cx + 112}" cy="{hy - 136}" r="7" fill="#e8c870"/>')
    # face shape
    face = f"M{cx - 50},{hy - 30} C{cx - 54},{hy + 30} {cx - 30},{hy + 66} {cx},{hy + 70} C{cx + 30},{hy + 66} {cx + 54},{hy + 30} {cx + 50},{hy - 30} C{cx + 40},{hy - 70} {cx - 40},{hy - 70} {cx - 50},{hy - 30} Z"
    g.append(f'<path d="{face}" fill="#cdb898"/>')
    return g, (cx, hy, face)


def worn_face(cx, hy, face, R):
    """The face is not painted: a dark worn smudge, scraped and running downward."""
    g = []
    g.append(f'<clipPath id="faceClip"><path d="{face}"/></clipPath>')
    # paint layers scraped away: face tone, then bare dark ground showing through
    g.append(f'<g clip-path="url(#faceClip)"><g filter="url(#worn)">')
    g.append(f'<ellipse cx="{cx}" cy="{hy + 8}" rx="60" ry="74" fill="#2a1c12" opacity=".9"/>')
    g.append(f'<ellipse cx="{cx - 6}" cy="{hy}" rx="40" ry="50" fill="#0a0604" opacity=".95"/>')
    g.append('</g></g>')
    # a soft dark halo so the edge of the scraped area does not look cut out
    g.append(f'<path d="{face}" fill="none" stroke="#3a2a1a" stroke-width="10" opacity=".55" filter="url(#blur6)"/>')
    # streaks of paint running down from the face onto the kebaya
    for k in range(7):
        x0 = cx - 34 + k * 11 + R.uniform(-4, 4)
        L = R.uniform(60, 220)
        g.append(f'<path d="M{f(x0)},{hy + 30} C{f(x0 + R.uniform(-6, 6))},{f(hy + 30 + L * 0.4)} {f(x0 + R.uniform(-8, 8))},{f(hy + 30 + L * 0.8)} {f(x0 + R.uniform(-6, 6))},{f(hy + 30 + L)}" '
                 f'stroke="#0d0805" stroke-width="{f(R.uniform(2.5, 6))}" fill="none" opacity="{f(R.uniform(.5, .85))}" stroke-linecap="round"/>')
        g.append(f'<circle cx="{f(x0)}" cy="{f(hy + 30 + L)}" r="{f(R.uniform(2.5, 4.5))}" fill="#0d0805" opacity=".8"/>')
    # scratch marks across the face, as if scraped
    for k in range(5):
        y = hy - 30 + k * 16 + R.uniform(-4, 4)
        g.append(f'<path d="M{f(cx - 52)},{f(y)} L{f(cx + 50)},{f(y + R.uniform(-10, 10))}" stroke="#8a7a62" stroke-width="1.4" opacity=".5"/>')
    return g


def craquelure(box, R):
    """Fine cracks over the whole canvas plus a darkened varnish edge."""
    fx, fy, fw, fh = box
    g = []
    for _ in range(60):
        x, y = fx + R.uniform(0, fw), fy + R.uniform(0, fh)
        pts = [(x, y)]
        for _ in range(R.randint(2, 4)):
            x += R.uniform(-28, 28)
            y += R.uniform(-28, 28)
            pts.append((x, y))
        d = "M" + " L".join(f"{f(px)},{f(py)}" for px, py in pts)
        g.append(f'<path d="{d}" stroke="#000" stroke-width=".8" fill="none" opacity=".35"/>')
    g.append(f'<rect x="{fx}" y="{fy}" width="{fw}" height="{fh}" fill="url(#vign)"/>')
    return g


pg, box, PR = portrait()
sitter, (pcx, phy, pface) = portrait_sitter(box, PR)
body = pg + sitter + worn_face(pcx, phy, pface, PR) + ['</g>'] + craquelure(box, PR) + ['</g>']
# tone down the bright corner ornaments and cartouche: an aged glaze over the whole frame
body.append('<path fill-rule="evenodd" d="M8,8 H760 V1016 H8 Z M70,80 V944 H698 V80 Z" fill="#1a1006" opacity=".28"/>')
# a cobweb strand across the top-right corner of the frame and a little dust
body.append('<path d="M560,40 Q640,120 728,150" stroke="#dfe6f2" stroke-width="1.2" fill="none" opacity=".45"/>')
body.append('<path d="M600,40 Q660,90 728,104" stroke="#dfe6f2" stroke-width="1" fill="none" opacity=".35"/>')
pdefs = ('<linearGradient id="gilt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a4016"/>'
         '<stop offset=".28" stop-color="#9a7a34"/><stop offset=".5" stop-color="#3e2a10"/><stop offset=".78" stop-color="#7e6028"/>'
         '<stop offset="1" stop-color="#2a1c0a"/></linearGradient>'
         '<linearGradient id="giltIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a88a44"/>'
         '<stop offset="1" stop-color="#4a3414"/></linearGradient>'
         '<radialGradient id="varnish" cx=".55" cy=".35" r=".8"><stop offset="0" stop-color="#4a3420"/>'
         '<stop offset=".6" stop-color="#241810"/><stop offset="1" stop-color="#0e0906"/></radialGradient>'
         '<linearGradient id="kebaya" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a2a28"/>'
         '<stop offset=".45" stop-color="#1e5048"/><stop offset="1" stop-color="#0a2422"/></linearGradient>'
         '<radialGradient id="vign" cx=".5" cy=".45" r=".7"><stop offset=".6" stop-color="#000" stop-opacity="0"/>'
         '<stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>')
save("portrait-faceless.svg", 768, 1024, "".join(body), pdefs)


def lancet(x0, x1, y_bottom, y_spring, apex):
    """Pointed-arch outline from x0 to x1, springing at y_spring, apex y."""
    cx = (x0 + x1) / 2
    return (f"M{f(x0)},{f(y_bottom)} L{f(x0)},{f(y_spring)} "
            f"Q{f(x0)},{f(apex + (y_spring - apex) * 0.25)} {f(cx)},{f(apex)} "
            f"Q{f(x1)},{f(apex + (y_spring - apex) * 0.25)} {f(x1)},{f(y_spring)} L{f(x1)},{f(y_bottom)} Z")


def window_moon():
    """A tall gothic window seen from inside: stone surround, leaded diamond panes, some broken,
    the moon and a dead branch outside, a sill with dust and a small web."""
    R = rng(8303)
    W, H = 1024, 1536
    g = []
    outer = lancet(110, 914, 1380, 520, 70)
    inner = lancet(200, 824, 1330, 560, 170)
    # the night outside, clipped to the opening
    g.append(f'<clipPath id="opening"><path d="{inner}"/></clipPath>')
    g.append('<g clip-path="url(#opening)">')
    g.append(f'<rect x="200" y="160" width="624" height="1180" fill="url(#nightW)"/>')
    g.append('<circle cx="600" cy="520" r="420" fill="url(#moonGlowW)"/>')
    g.append('<circle cx="600" cy="520" r="150" fill="url(#moonFaceW)"/>')
    for _ in range(6):
        x, y, r = 600 + R.uniform(-90, 90), 520 + R.uniform(-90, 90), R.uniform(16, 40)
        g.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="#b9c2d6" opacity=".25" filter="url(#blur6)"/>')
    g.append('<ellipse cx="520" cy="640" rx="330" ry="22" fill="#1a2436" opacity=".7" filter="url(#blur14)"/>')
    # a dead branch crossing outside
    br = [(140, 900), (330, 820), (470, 700), (560, 610), (650, 560)]
    g.append(f'<path d="{tube(br, [26, 20, 14, 9, 4])}" fill="#03050a"/>')
    for (bx, by), (ex, ey), w in (((330, 820), (300, 700), 9), ((470, 700), (520, 620), 7), ((470, 700), (420, 600), 6), ((560, 610), (640, 640), 4)):
        g.append(f'<path d="M{bx},{by} Q{(bx + ex) / 2 + 12},{(by + ey) / 2} {ex},{ey}" stroke="#03050a" stroke-width="{w}" fill="none" stroke-linecap="round"/>')
    for _ in range(40):
        x, y = R.uniform(210, 814), R.uniform(180, 1000)
        if math.hypot(x - 600, y - 520) > 230:
            g.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(R.uniform(.7, 1.8))}" fill="#dfe8ff" opacity="{f(R.uniform(.3, .8))}"/>')
    # treetops at the bottom of the view
    g.append('<path d="M200,1340 L200,1120 Q300,1060 380,1110 Q450,1040 540,1100 Q640,1030 720,1090 Q790,1060 824,1080 L824,1340 Z" fill="#04060c"/>')
    g.append('</g>')
    return g, inner, outer, R


def window_glass(inner, R):
    """Leaded diamond panes over the opening; a few panes broken out, cracks in others,
    and a pale sheen where the moon lights the glass."""
    g = ['<g clip-path="url(#opening)">']
    g.append('<rect x="200" y="160" width="624" height="1180" fill="#9fb6d6" opacity=".09"/>')
    # elongated diamond quarries, taller than wide, like real leaded glass
    qw, qh = 84, 128
    hx, hy = qw / 2, qh / 2
    panes = []
    for row in range(-2, int(1200 / hy) + 3):
        for col in range(-2, 10):
            panes.append((200 + col * qw + (row % 2) * hx, 160 + row * hy))
    broken = set(R.sample(range(len(panes)), 7))
    for i, (cx, cy) in enumerate(panes):
        d = f"M{f(cx)},{f(cy - hy)} L{f(cx + hx)},{f(cy)} L{f(cx)},{f(cy + hy)} L{f(cx - hx)},{f(cy)} Z"
        if i in broken and 320 < cy < 1250:
            # broken pane: the glass is gone except jagged shards stuck in the lead
            g.append(f'<path d="{d}" fill="#000" opacity=".22"/>')
            shard = (f"M{f(cx - hx)},{f(cy)} L{f(cx)},{f(cy - hy)} L{f(cx + hx * 0.4)},{f(cy - hy * 0.6)} "
                     f"L{f(cx - hx * 0.1)},{f(cy - hy * 0.15)} L{f(cx - hx * 0.35)},{f(cy + hy * 0.3)} Z")
            g.append(f'<path d="{shard}" fill="#cfe0f2" opacity=".2" stroke="#eef4fc" stroke-width="1.4" stroke-opacity=".75"/>')
            g.append(f'<path d="M{f(cx + hx)},{f(cy)} L{f(cx + hx * 0.4)},{f(cy + hy * 0.25)} L{f(cx + hx * 0.55)},{f(cy + hy * 0.5)} Z" fill="#cfe0f2" opacity=".2" stroke="#eef4fc" stroke-width="1.2" stroke-opacity=".6"/>')
        elif R.random() < 0.05:
            g.append(f'<path d="M{f(cx - hx * 0.8)},{f(cy - hy * 0.1)} L{f(cx + hx * 0.1)},{f(cy + hy * 0.08)} L{f(cx + hx * 0.7)},{f(cy - hy * 0.3)}" stroke="#e6eef8" stroke-width="1" opacity=".45" fill="none"/>')
        elif R.random() < 0.18:
            # old glass is uneven: a few quarries slightly lighter or darker
            tone = "#c9d6ea" if R.random() < 0.6 else "#000"
            g.append(f'<path d="{d}" fill="{tone}" opacity="{f(R.uniform(.03, .07))}"/>')
    # lead cames: two families of parallel lines through the quarry corners
    cames = []
    s = qh / qw
    for k in range(-16, 26):
        x0, y0 = 200 + k * qw, 160 - hy
        cames.append(f"M{f(x0)},{f(y0)} L{f(x0 + 1400 / s)},{f(y0 + 1400)} "
                     f"M{f(x0)},{f(y0)} L{f(x0 - 1400 / s)},{f(y0 + 1400)}")
    g.append(f'<path d="{" ".join(cames)}" stroke="#0a0c10" stroke-width="2.6" opacity=".78" fill="none"/>')
    # a faint highlight on the cames on the moon side
    g.append(f'<path d="{" ".join(cames)}" stroke="#8a9ab6" stroke-width=".8" opacity=".14" fill="none" transform="translate(-1.5,-1)"/>')
    # moon sheen and grime toward the bottom
    g.append('<ellipse cx="600" cy="520" rx="260" ry="300" fill="#e8efff" opacity=".07" filter="url(#blur30)"/>')
    g.append('<rect x="200" y="1000" width="624" height="340" fill="url(#grime)"/>')
    g.append('</g>')
    # mullion and transom: a central stone bar and a cusped tracery head
    # two sub-arches meeting on the mullion, an oculus in the head above them
    def sub_arch(x0, x1):
        cx = (x0 + x1) / 2
        return (f"M{x0},600 L{x0},560 Q{x0},{560 - 180 * 0.75} {cx},380 "
                f"Q{x1},{560 - 180 * 0.75} {x1},560 L{x1},600")
    tr = sub_arch(200, 512) + " " + sub_arch(512, 824)
    g.append('<g clip-path="url(#opening)">')
    g.append(f'<path d="{tr}" fill="none" stroke="#141b28" stroke-width="20" stroke-linejoin="round"/>')
    g.append(f'<path d="{tr}" fill="none" stroke="#4a5a78" stroke-width="2" opacity=".5" transform="translate(-3,-3)"/>')
    g.append('<circle cx="512" cy="282" r="76" fill="none" stroke="#141b28" stroke-width="18"/>')
    g.append('<circle cx="512" cy="282" r="76" fill="none" stroke="#4a5a78" stroke-width="2" opacity=".5" transform="translate(-3,-3)"/>')
    # quatrefoil cusps inside the oculus
    for ang in (0, 90, 180, 270):
        a = math.radians(ang)
        g.append(f'<circle cx="{f(512 + 38 * math.cos(a))}" cy="{f(282 + 38 * math.sin(a))}" r="30" fill="none" stroke="#141b28" stroke-width="7"/>')
    g.append('</g>')
    g.append('<rect x="501" y="380" width="22" height="960" fill="url(#stoneW)" stroke="#0e131e" stroke-width="2"/>')
    g.append('<rect x="501" y="380" width="3" height="960" fill="#5a6a88" opacity=".45"/>')
    g.append('<rect x="200" y="900" width="624" height="18" fill="url(#stoneW)" stroke="#0e131e" stroke-width="2"/>')
    g.append('<rect x="200" y="900" width="624" height="2" fill="#5a6a88" opacity=".45"/>')
    return g


def qpt(p0, p1, p2, t):
    u = 1 - t
    return (u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1])


def arch_pts(x0, x1, ys, apex, t):
    """Point at parameter t on the left curve of lancet(x0, x1, _, ys, apex)."""
    return qpt((x0, ys), (x0, apex + (ys - apex) * 0.25), ((x0 + x1) / 2, apex), t)


def window_stone(inner, outer, R):
    """Stone surround with moulded edges, a deep sill, moonlight on the inner reveal."""
    g = []
    g.append(f'<path fill-rule="evenodd" d="{outer} {inner}" fill="url(#stoneW)" stroke="#05070c" stroke-width="4" filter="url(#stoneT)"/>')
    # inner reveal edge lit by the moon
    g.append(f'<path d="{inner}" fill="none" stroke="#5a6a88" stroke-width="5" opacity=".55"/>')
    g.append(f'<path d="{lancet(150, 874, 1360, 540, 120)}" fill="none" stroke="#0a0e16" stroke-width="6" opacity=".8"/>')
    # stone joints
    for y in range(600, 1340, 110):
        g.append(f'<path d="M110,{y} L200,{y + 6} M824,{y + 6} L914,{y}" stroke="#05070c" stroke-width="3" opacity=".7"/>')
    # voussoir joints: radial lines from the outer curve to the inner curve, both sides
    for a in range(1, 7):
        t = a / 7
        ox, oy = arch_pts(110, 914, 520, 70, t)
        ix, iy = arch_pts(200, 824, 560, 170, t)
        for sx in (1, -1):
            g.append(f'<path d="M{f(512 + sx * (ox - 512))},{f(oy)} L{f(512 + sx * (ix - 512))},{f(iy)}" stroke="#05070c" stroke-width="3" opacity=".7"/>')
    # sill: deep ledge with dust, a candle stub and a small web
    g.append('<path d="M70,1380 L954,1380 L1000,1440 L24,1440 Z" fill="url(#sillW)" stroke="#05070c" stroke-width="3"/>')
    g.append('<rect x="24" y="1440" width="976" height="44" fill="#0c111b" stroke="#05070c" stroke-width="3"/>')
    for _ in range(80):
        x, y = R.uniform(90, 940), R.uniform(1386, 1436)
        g.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(R.uniform(.8, 2.4))}" fill="#8a98b0" opacity="{f(R.uniform(.15, .4))}"/>')
    g.append('<rect x="730" y="1330" width="30" height="62" rx="4" fill="#d9c9a2"/>')
    g.append('<path d="M730,1340 q8,14 4,34 M752,1338 q-4,20 4,40" stroke="#b8a47a" stroke-width="3" fill="none"/>')
    g.append('<path d="M745,1330 l0,-12" stroke="#1a1208" stroke-width="2.4"/>')
    # a small, low flame: the only warm light in the picture
    g.append('<circle cx="745" cy="1306" r="90" fill="url(#candleGlow)"/>')
    g.append('<path d="M745,1284 C752,1298 754,1310 745,1318 C736,1310 738,1298 745,1284 Z" fill="#ffcf6a"/>')
    g.append('<path d="M745,1296 C748,1304 748,1311 745,1315 C742,1311 742,1304 745,1296 Z" fill="#fff4d0"/>')
    g.append('<path d="M730,1331 L760,1331" stroke="#fff0c0" stroke-width="2" opacity=".6"/>')
    g.append('<g stroke="#dfe6f2" fill="none" opacity=".4"><path d="M200,1330 L320,1330 M200,1330 L300,1260 M200,1330 L240,1220"/>'
             '<path d="M240,1330 Q232,1300 222,1290 M280,1330 Q262,1288 246,1270 M300,1330 Q280,1276 262,1240" stroke-width="1.2"/></g>')
    return g


wg, winner, wouter, WR = window_moon()
body = wg + window_glass(winner, WR) + window_stone(winner, wouter, WR)
wdefs = ('<linearGradient id="nightW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050912"/>'
         '<stop offset=".6" stop-color="#0e1a2e"/><stop offset="1" stop-color="#18253c"/></linearGradient>'
         '<radialGradient id="moonGlowW"><stop offset="0" stop-color="#d6e4ff" stop-opacity=".55"/>'
         '<stop offset=".5" stop-color="#d6e4ff" stop-opacity=".12"/><stop offset="1" stop-color="#d6e4ff" stop-opacity="0"/></radialGradient>'
         '<radialGradient id="moonFaceW" cx=".42" cy=".4" r=".75"><stop offset="0" stop-color="#fbfcff"/>'
         '<stop offset=".8" stop-color="#e6ecf8"/><stop offset="1" stop-color="#c4cee2"/></radialGradient>'
         '<linearGradient id="stoneW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3446"/>'
         '<stop offset=".5" stop-color="#1a2232"/><stop offset="1" stop-color="#0e131e"/></linearGradient>'
         '<linearGradient id="sillW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4660"/>'
         '<stop offset="1" stop-color="#151c2a"/></linearGradient>'
         '<linearGradient id="grime" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a1e" stop-opacity="0"/>'
         '<stop offset="1" stop-color="#2a2a1e" stop-opacity=".45"/></linearGradient>'
         '<radialGradient id="candleGlow"><stop offset="0" stop-color="#ffb84a" stop-opacity=".45"/>'
         '<stop offset=".4" stop-color="#ff9a30" stop-opacity=".12"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient>'
         '<filter id="stoneT" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">'
         '<feTurbulence type="fractalNoise" baseFrequency="0.8 0.2" numOctaves="3" seed="4" result="t"/>'
         '<feColorMatrix in="t" type="matrix" values="0 0 0 0 .12  0 0 0 0 .15  0 0 0 0 .2  .55 0 0 0 -.28" result="ta"/>'
         '<feComposite in="ta" in2="SourceGraphic" operator="in" result="tt"/>'
         '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="tt"/></feMerge></filter>')
save("window-moon.svg", 1024, 1536, "".join(body), wdefs)
