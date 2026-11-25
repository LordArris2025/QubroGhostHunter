"""Generates the toyol's layers in public/art/ (original art, v34).

The look is the one the owner approved for the hall portrait (v28 and v29, `src/render/portraits.ts`):
a gaunt, wiry goblin crouched on its heels, green and bald, pointed ears, yellow eyes, a mouth of
jagged teeth, ribs and knobbly joints, long thin arms with claws, a torn filthy rag at the waist and
over one shoulder. Deliberately not a baby's body. No gore.

v34: cut into jointed layers, so the game can move it like the v32 pontianak: from the shoulder,
the elbow and the wrist, and from the hip and the knee. Drawn together at rest, the layers give the
whole figure; the rags and the head are static.

  toyol.svg                        torso with ribs, floor shadow (drawn first)
  toyol-leg-{left,right}-upper     thigh, hip to knee
  toyol-leg-{left,right}-lower     knee knob, shin, foot and toe claws
  toyol-rag.svg                    the waist rag between the knees
  toyol-arm-{left,right}-upper     shoulder to elbow
  toyol-arm-{left,right}-lower     elbow to wrist (rounded elbow, so the bend has no seam)
  toyol-hand-{left,right}          the hand and its long claws
  toyol-front.svg                  the shawl over the shoulder, the ears, the head, face and teeth
  toyol-eyes.svg                   the yellow glow of the eyes, on its own
Draw order: main, leg upper, leg lower, rag, arm upper, arm lower, hand, front, eyes.
Run from the project root (bash tools/art/build.sh).
"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import f, write, rng

R = rng(2101)
S = 2.0                  # portrait units (512 x 680) to the sprite canvas (1024 x 1536)
CX = 256                 # the portrait's centre line
HEAD_Y = 215
SKIN = (104, 156, 78)


def P(x, y):
    return (512 + (x - CX) * S, y * S + 194)


def rgba(c, k=1.0, a=1.0):
    return f"rgba({round(min(255, c[0] * k))},{round(min(255, c[1] * k))},{round(min(255, c[2] * k))},{a})"


def shoulder(s): return P(CX + s * 88, 325)
def elbow(s): return P(CX + s * 175, 440)
def wrist(s): return P(CX + s * 70, 540)
def hip(s): return P(CX + s * 45, 490)
def knee(s): return P(CX + s * 150, 372)


EYES = [P(CX - 33, HEAD_Y - 10), P(CX + 33, HEAD_Y - 10)]
FEET = P(CX, 632)

DEFS = """
  <filter id="skinTex" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="21" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.1  0 0 0 0 0.03  0 0 0 1.1 -0.62" result="b"/>
    <feComposite in="b" in2="SourceGraphic" operator="in" result="bl"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="1" seed="4" result="p"/>
    <feColorMatrix in="p" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 -0.5" result="pa"/>
    <feComposite in="pa" in2="SourceGraphic" operator="in" result="po"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="bl"/><feMergeNode in="po"/></feMerge>
  </filter>
"""

_ids = [0]


def gid(prefix):
    _ids[0] += 1
    return f"{prefix}{_ids[0]}"


def skin(paths, centre, rad):
    """Skin as in the portrait: light from the upper left, dark on the right side, mottled with pores.
    One gradient per piece in canvas units, so its parts (limb and round joint) have no seam."""
    cx, cy = P(*centre)
    r = rad * S
    g, sd = gid("sk"), gid("sd")
    out = [f'<defs><radialGradient id="{g}" gradientUnits="userSpaceOnUse" cx="{f(cx)}" cy="{f(cy)}" r="{f(r * 1.25)}" '
           f'fx="{f(cx - r * 0.35)}" fy="{f(cy - r * 0.4)}">'
           f'<stop offset="0" stop-color="{rgba(SKIN, 1.12)}"/><stop offset=".55" stop-color="{rgba(SKIN, 0.85)}"/>'
           f'<stop offset="1" stop-color="{rgba(SKIN, 0.28)}"/></radialGradient>'
           f'<linearGradient id="{sd}" gradientUnits="userSpaceOnUse" x1="{f(cx - r)}" y1="0" x2="{f(cx + r)}" y2="0">'
           f'<stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".6" stop-color="#000" stop-opacity=".15"/>'
           f'<stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient></defs>',
           '<g filter="url(#skinTex)">']
    for d in paths:
        out.append(f'<path d="{d}" fill="url(#{g})"/><path d="{d}" fill="url(#{sd})"/>')
    out.append("</g>")
    for d in paths:
        out.append(f'<path d="{d}" fill="none" stroke="#c4e0a0" stroke-opacity=".2" stroke-width="3" filter="url(#blur2)"/>')
    return "".join(out)


def poly(points):
    pts = [P(x, y) for x, y in points]
    return "M" + " L".join(f"{f(x)},{f(y)}" for x, y in pts) + "Z"


def circle(x, y, r, sweep=1):
    cx, cy = P(x, y)
    rr = r * S
    return f"M{f(cx - rr)},{f(cy)} a{f(rr)},{f(rr)} 0 1,{sweep} {f(2 * rr)},0 a{f(rr)},{f(rr)} 0 1,{sweep} {f(-2 * rr)},0Z"


def limb(x0, y0, x1, y1, w0, w1, cap=None):
    """A limb from (x0, y0) to (x1, y1), w0 wide at the start and w1 at the end (as in the portrait).
    `cap` adds a round joint of that radius at the start, wound the same way so the fill has no hole."""
    a = math.atan2(y1 - y0, x1 - x0) + math.pi / 2
    c, s = math.cos(a), math.sin(a)
    pts = [(x0 + c * w0, y0 + s * w0), (x1 + c * w1, y1 + s * w1), (x1 - c * w1, y1 - s * w1), (x0 - c * w0, y0 - s * w0)]
    area = sum(pts[i][0] * pts[(i + 1) % 4][1] - pts[(i + 1) % 4][0] * pts[i][1] for i in range(4))
    d = poly(pts)
    return d + (circle(x0, y0, cap, 1 if area > 0 else 0) if cap else "")


def claws(x, y, direction, n, length):
    """Long curved claws, bone-yellow."""
    out = []
    for i in range(n):
        dx = (i - (n - 1) / 2) * 9
        a = P(x + dx, y)
        b = P(x + dx + direction * 6, y + length * 0.7)
        e = P(x + dx - direction * 4, y + length)
        out.append(f'<path d="M{f(a[0])},{f(a[1])} Q{f(b[0])},{f(b[1])} {f(e[0])},{f(e[1])}" stroke="#cfc49a" '
                   f'stroke-width="{f(3 * S)}" stroke-linecap="round" fill="none"/>')
    return "".join(out)


def rag(points, hem_y, x0, x1):
    """Torn, filthy cloth: a jagged hem, folds, stains, moth holes and loose threads."""
    shape = list(points)
    x = x1
    while x >= x0:
        shape.append((x, hem_y + R.random() * 46 - (30 if R.random() < 0.2 else 0)))
        x -= 9 + R.random() * 10
    d = poly(shape)
    top, bottom = P(0, points[0][1])[1], P(0, hem_y + 40)[1]
    cl, clip = gid("rg"), gid("rc")
    out = [f'<defs><linearGradient id="{cl}" gradientUnits="userSpaceOnUse" x1="0" y1="{f(top)}" x2="0" y2="{f(bottom)}">'
           f'<stop offset="0" stop-color="#4a4430"/><stop offset="1" stop-color="#1c1a12"/></linearGradient>'
           f'<clipPath id="{clip}"><path d="{d}"/></clipPath></defs>',
           f'<g filter="url(#cloth)"><path d="{d}" fill="url(#{cl})"/></g>', f'<g clip-path="url(#{clip})">']
    for _ in range(18):
        fx = x0 + R.random() * (x1 - x0)
        a = P(fx, points[0][1] + R.random() * 30)
        b = P(fx + (R.random() - 0.5) * 30, hem_y - 40)
        e = P(fx + (R.random() - 0.5) * 20, hem_y + 40)
        out.append(f'<path d="M{f(a[0])},{f(a[1])} Q{f(b[0])},{f(b[1])} {f(e[0])},{f(e[1])}" stroke="#000" '
                   f'stroke-opacity="{f(0.2 + R.random() * 0.3)}" stroke-width="{f((2 + R.random() * 5) * S)}" fill="none"/>')
    for _ in range(12):
        c = P(x0 + R.random() * (x1 - x0), points[0][1] + R.random() * (hem_y - points[0][1]))
        colour = "#46140a" if R.random() < 0.3 else "#0a0804"
        out.append(f'<ellipse cx="{f(c[0])}" cy="{f(c[1])}" rx="{f((10 + R.random() * 26) * S)}" ry="{f((8 + R.random() * 20) * S)}" '
                   f'fill="{colour}" opacity=".35" filter="url(#blur8)"/>')
    out.append("</g>")
    for _ in range(7):
        c = P(x0 + R.random() * (x1 - x0), points[0][1] + 20 + R.random() * (hem_y - points[0][1] - 20))
        out.append(f'<ellipse cx="{f(c[0])}" cy="{f(c[1])}" rx="{f((3 + R.random() * 8) * S)}" ry="{f((2 + R.random() * 6) * S)}" '
                   f'transform="rotate({f(R.random() * 170)} {f(c[0])} {f(c[1])})" fill="#060604" opacity=".9"/>')
    for _ in range(14):
        tx = x0 + R.random() * (x1 - x0)
        a, e = P(tx, hem_y + 10), P(tx + (R.random() - 0.5) * 8, hem_y + 40 + R.random() * 40)
        out.append(f'<path d="M{f(a[0])},{f(a[1])} L{f(e[0])},{f(e[1])}" stroke="#3c3626" stroke-width="{f(S)}" opacity=".8"/>')
    out.append(f'<path d="{d}" fill="none" stroke="#b8c8a0" stroke-opacity=".18" stroke-width="3" filter="url(#blur2)"/>')
    return "".join(out)


def main_layer():
    """The floor shadow, a faint sickly aura, the hunched torso with its ribs."""
    fx, fy = FEET
    out = [f'<ellipse cx="{f(fx)}" cy="{f(fy - 16)}" rx="{f(230 * S)}" ry="{f(30 * S)}" fill="#000" opacity=".6" filter="url(#blur30)"/>',
           f'<ellipse cx="512" cy="{f(P(0, 420)[1])}" rx="{f(230 * S)}" ry="{f(280 * S)}" fill="#5a7a2a" opacity=".05" filter="url(#blur30)"/>']
    q = lambda x, y: f"{f(P(x, y)[0])},{f(P(x, y)[1])}"  # noqa: E731
    torso = (f"M{q(CX - 92, 318)} Q{q(CX - 82, 440)} {q(CX - 50, 505)} L{q(CX + 50, 505)} "
             f"Q{q(CX + 82, 440)} {q(CX + 92, 318)} Q{q(CX, 280)} {q(CX - 92, 318)}Z")
    out.append(skin([torso], (CX - 20, 400), 120))
    for i in range(5):
        for s in (-1, 1):
            out.append(f'<path d="M{q(CX + s * 8, 360 + i * 22)} Q{q(CX + s * 50, 352 + i * 22)} {q(CX + s * (72 - i * 3), 372 + i * 24)}" '
                       f'stroke="#0f1e08" stroke-opacity=".55" stroke-width="{f(2.5 * S)}" fill="none" stroke-linecap="round"/>')
    return f'<g filter="url(#grain)">{"".join(out)}</g>'


def leg_layer(s, part):
    """'upper': the thigh, hip to knee, the knee up high beside the chest. 'lower': the knobbly knee,
    the shin, the flat foot with long toes and claws."""
    hx, hy, kx, ky, ax, ay = CX + s * 45, 490, CX + s * 150, 372, CX + s * 142, 600
    if part == "upper":
        body = skin([limb(hx, hy, kx, ky, 34, 24, cap=30)], (CX + s * 100, 430), 90)
    else:
        foot = poly([(CX + s * 125, 590), (CX + s * 162, 590), (CX + s * 182, 630), (CX + s * 108, 632)])
        body = skin([limb(kx, ky, ax, ay, 24, 15), foot], (CX + s * 146, 480), 110)
        k = P(kx, ky)
        body += f'<circle cx="{f(k[0])}" cy="{f(k[1])}" r="{f(25 * S)}" fill="{rgba(SKIN, 0.9)}" filter="url(#skinTex)"/>'
        body += f'<circle cx="{f(k[0] - 8 * S)}" cy="{f(k[1] - 8 * S)}" r="{f(9 * S)}" fill="{rgba(SKIN, 1.25)}" opacity=".35" filter="url(#blur8)"/>'
        body += claws(CX + s * 145, 628, s, 4, 20)
    return f'<g filter="url(#grain)">{body}</g>'


def rag_layer():
    return f'<g filter="url(#grain)">{rag([(CX - 70, 470), (CX + 70, 470)], 565, CX - 80, CX + 80)}</g>'


def arm_layer(s, part):
    """'upper': shoulder to elbow, out over the knee. 'lower': the elbow back in to the wrist."""
    sx, sy, ex, ey, wx, wy = CX + s * 88, 325, CX + s * 175, 440, CX + s * 70, 540
    if part == "upper":
        body = skin([limb(sx, sy, ex, ey, 20, 14, cap=19)], (CX + s * 130, 380), 80)
    else:
        body = skin([limb(ex, ey, wx, wy, 14, 10, cap=14)], (CX + s * 120, 490), 80)
    return f'<g filter="url(#grain)">{body}</g>'


def hand_layer(s):
    """The hand hanging between the knees, the claws dangling."""
    c = P(CX + s * 64, 548)
    body = (f'<ellipse cx="{f(c[0])}" cy="{f(c[1])}" rx="{f(17 * S)}" ry="{f(13 * S)}" fill="{rgba(SKIN, 0.7)}" filter="url(#skinTex)"/>'
            + claws(CX + s * 64, 556, -s, 4, 34))
    return f'<g filter="url(#grain)">{body}</g>'


def head_path(cx, cy, rx, ry, chin):
    q = lambda x, y: f"{f(P(x, y)[0])},{f(P(x, y)[1])}"  # noqa: E731
    return (f"M{q(cx, cy - ry)} C{q(cx + rx * 1.1, cy - ry)} {q(cx + rx * 1.05, cy + ry * 0.4)} {q(cx + rx * 0.45 * chin, cy + ry)} "
            f"Q{q(cx, cy + ry * 1.12)} {q(cx - rx * 0.45 * chin, cy + ry)} "
            f"C{q(cx - rx * 1.05, cy + ry * 0.4)} {q(cx - rx * 1.1, cy - ry)} {q(cx, cy - ry)}Z")


def eye(s, x, y, size):
    """A sunken socket, a bloodshot ball, a yellow iris, an angry brow (as in the portrait)."""
    c = P(x, y)
    z = size * S
    sock, ball, iris = gid("so"), gid("ba"), gid("ir")
    rot = lambda deg, px, py: f'transform="rotate({f(deg)} {f(px)} {f(py)})"'  # noqa: E731
    out = [f'<defs><radialGradient id="{sock}"><stop offset=".15" stop-color="#0a0404" stop-opacity=".95"/>'
           f'<stop offset=".5" stop-color="#190c0e" stop-opacity=".6"/><stop offset="1" stop-color="#190c0e" stop-opacity="0"/></radialGradient>'
           f'<radialGradient id="{ball}" cx=".35" cy=".4" r=".7"><stop offset="0" stop-color="#efe6c8"/><stop offset="1" stop-color="#a86a52"/></radialGradient>'
           f'<radialGradient id="{iris}"><stop offset="0" stop-color="#000"/><stop offset=".35" stop-color="#d0a818"/>'
           f'<stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient></defs>',
           f'<ellipse cx="{f(c[0])}" cy="{f(c[1])}" rx="{f(z * 2.1)}" ry="{f(z * 1.6)}" fill="url(#{sock})"/>',
           f'<ellipse cx="{f(c[0])}" cy="{f(c[1])}" rx="{f(z)}" ry="{f(z * 0.62)}" {rot(math.degrees(s * -0.25), c[0], c[1])} fill="url(#{ball})"/>']
    for _ in range(9):
        a = R.random() * math.tau
        p0 = (c[0] + math.cos(a) * z * 0.95, c[1] + math.sin(a) * z * 0.58)
        p1 = (c[0] + math.cos(a + 0.4) * z * 0.6, c[1] + math.sin(a + 0.4) * z * 0.38)
        p2 = (c[0] + math.cos(a) * z * 0.35, c[1] + math.sin(a) * z * 0.22)
        out.append(f'<path d="M{f(p0[0])},{f(p0[1])} Q{f(p1[0])},{f(p1[1])} {f(p2[0])},{f(p2[1])}" stroke="#aa1414" stroke-opacity=".75" stroke-width="1.6" fill="none"/>')
    out.append(f'<circle cx="{f(c[0] + s * z * 0.08)}" cy="{f(c[1])}" r="{f(z * 0.48)}" fill="url(#{iris})"/>')
    out.append(f'<circle cx="{f(c[0] - z * 0.25)}" cy="{f(c[1] - z * 0.18)}" r="{f(z * 0.09)}" fill="#fff" opacity=".85"/>')
    by = c[1] - z * 0.55
    out.append(f'<ellipse cx="{f(c[0])}" cy="{f(by)}" rx="{f(z * 1.15)}" ry="{f(z * 0.35)}" {rot(math.degrees(s * -0.35), c[0], by)} fill="#000" opacity=".5"/>')
    return "".join(out)


def nose(x, y, size):
    c = P(x, y)
    z = size * S
    out = [f'<ellipse cx="{f(c[0] + z * 0.35)}" cy="{f(c[1] - z * 0.2)}" rx="{f(z * 0.25)}" ry="{f(z * 0.9)}" fill="{rgba(SKIN, 0.45, 0.6)}"/>']
    for sd in (-1, 1):
        nx, ny = c[0] + sd * z * 0.32, c[1] + z * 0.55
        out.append(f'<ellipse cx="{f(nx)}" cy="{f(ny)}" rx="{f(z * 0.18)}" ry="{f(z * 0.11)}" '
                   f'transform="rotate({f(math.degrees(sd * 0.4))} {f(nx)} {f(ny)})" fill="#000" opacity=".85"/>')
    out.append(f'<ellipse cx="{f(c[0] - z * 0.1)}" cy="{f(c[1] - z * 0.3)}" rx="{f(z * 0.1)}" ry="{f(z * 0.5)}" fill="{rgba(SKIN, 1.2, 0.35)}"/>')
    return "".join(out)


def veins(x, y, n):
    out = []
    for _ in range(n):
        px, py = x + (R.random() - 0.5) * 40, y + (R.random() - 0.5) * 40
        a = R.random() * math.tau
        pts = [P(px, py)]
        for _ in range(9):
            a += (R.random() - 0.5) * 0.9
            px, py = px + math.cos(a) * 9, py + math.sin(a) * 9
            pts.append(P(px, py))
        d = "M" + " L".join(f"{f(p[0])},{f(p[1])}" for p in pts)
        out.append(f'<path d="{d}" stroke="#143214" stroke-opacity=".5" stroke-width="{f(1.2 * S)}" fill="none" stroke-linecap="round"/>')
    return "".join(out)


def mouth(x, y, w, h):
    """A snarling mouth of jagged teeth: every tooth a sharp shard, gums, spit strands (no blood)."""
    c = P(x, y)
    mw, mh = w * S, h * S
    inside, clip, tooth = gid("mi"), gid("mc"), gid("th")
    out = [f'<defs><radialGradient id="{inside}" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#3a0a0c"/></radialGradient>'
           f'<clipPath id="{clip}"><ellipse cx="{f(c[0])}" cy="{f(c[1])}" rx="{f(mw)}" ry="{f(mh)}"/></clipPath>'
           f'<linearGradient id="{tooth}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a7a5a"/>'
           f'<stop offset=".5" stop-color="#e2d8b8"/><stop offset="1" stop-color="#f4ecd4"/></linearGradient></defs>',
           f'<ellipse cx="{f(c[0])}" cy="{f(c[1])}" rx="{f(mw * 1.12)}" ry="{f(mh * 1.18)}" fill="rgba(40,60,20,0.95)"/>',
           f'<ellipse cx="{f(c[0])}" cy="{f(c[1])}" rx="{f(mw)}" ry="{f(mh)}" fill="url(#{inside})"/>',
           f'<g clip-path="url(#{clip})">',
           f'<rect x="{f(c[0] - mw)}" y="{f(c[1] - mh)}" width="{f(mw * 2)}" height="{f(mh * 0.32)}" fill="#7a2228"/>',
           f'<rect x="{f(c[0] - mw)}" y="{f(c[1] + mh * 0.68)}" width="{f(mw * 2)}" height="{f(mh * 0.32)}" fill="#7a2228"/>']
    n = 11
    for top in (True, False):
        for i in range(n):
            tx = c[0] - mw + ((i + 0.5) / n) * mw * 2
            edge = math.sqrt(max(0.0, 1 - ((tx - c[0]) / mw) ** 2))
            gy = c[1] - mh * edge * 0.75 if top else c[1] + mh * edge * 0.75
            ln = (0.35 + R.random() * 0.4) * mh
            tw = (mw * 2) / n * 0.5
            tip = (tx + (R.random() - 0.5) * tw * 0.6, gy + (ln if top else -ln))
            out.append(f'<path d="M{f(tx - tw)},{f(gy)} L{f(tip[0])},{f(tip[1])} L{f(tx + tw)},{f(gy)}Z" fill="url(#{tooth})"/>')
    out.append("</g>")
    for _ in range(3):
        sx = c[0] - mw * 0.6 + R.random() * mw * 1.2
        out.append(f'<path d="M{f(sx)},{f(c[1] - mh * 0.6)} Q{f(sx + 8)},{f(c[1])} {f(sx - 4)},{f(c[1] + mh * 0.6)}" stroke="#dcd2be" stroke-opacity=".35" stroke-width="2" fill="none"/>')
    return "".join(out)


def front_layer():
    """Over the arms: the rag over one shoulder like a torn shawl, the pointed ears, the bald head with
    its wrinkled scalp, the angry yellow eyes, the nose and the mouth of jagged teeth."""
    cy = HEAD_Y
    out = [rag([(CX - 105, 305), (CX - 20, 292), (CX + 50, 330)], 400, CX - 110, CX + 50)]
    for s in (-1, 1):
        out.append(skin([poly([(CX + s * 64, cy - 10), (CX + s * 160, cy - 90), (CX + s * 70, cy + 40)])], (CX + s * 100, cy - 30), 70))
        out.append(f'<path d="{poly([(CX + s * 78, cy - 4), (CX + s * 140, cy - 62), (CX + s * 80, cy + 22)])}" fill="#0e1a08" opacity=".45" filter="url(#blur3)"/>')
    out.append(skin([head_path(CX, cy, 82, 98, 0.85)], (CX, cy - 8), 105))
    for i in range(5):
        r0 = (26 + i * 4) * S
        c = P(CX - 10 + i * 5, cy - 56 - i * 3)
        a0, a1 = math.pi * 1.15, math.pi * 1.6
        p0 = (c[0] + math.cos(a0) * r0, c[1] + math.sin(a0) * r0)
        p1 = (c[0] + math.cos(a1) * r0, c[1] + math.sin(a1) * r0)
        out.append(f'<path d="M{f(p0[0])},{f(p0[1])} A{f(r0)},{f(r0)} 0 0,1 {f(p1[0])},{f(p1[1])}" stroke="#14280a" stroke-opacity=".45" stroke-width="{f(1.6 * S)}" fill="none"/>')
    out.append(veins(CX + 40, cy - 40, 4))
    out.append(eye(-1, CX - 33, cy - 10, 17))
    out.append(eye(1, CX + 33, cy - 10, 17))
    out.append(nose(CX, cy + 26, 13))
    out.append(mouth(CX, cy + 66, 42, 25))
    return f'<g filter="url(#grain)">{"".join(out)}</g>'


def eyes_layer():
    """The yellow glow in the dark, on its own so the game can flicker it."""
    out = []
    for x, y in EYES:
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="40" ry="24" fill="#ffc21a" opacity=".45" filter="url(#blur14)"/>')
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="17" ry="10" fill="#ffd23a" filter="url(#blur3)"/>')
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="7" ry="4" fill="#fff2b0"/>')
    defs = ('<defs><filter id="blur3"><feGaussianBlur stdDeviation="3"/></filter>'
            '<filter id="blur14" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="14"/></filter></defs>')
    return defs + "".join(out)


SIDES = ((-1, "left"), (1, "right"))

if __name__ == "__main__":
    # The order of the calls is fixed (the seeded random numbers are drawn in this order).
    write("toyol.svg", main_layer(), DEFS)
    for s, name in SIDES:
        for part in ("upper", "lower"):
            write(f"toyol-leg-{name}-{part}.svg", leg_layer(s, part), DEFS)
    write("toyol-rag.svg", rag_layer(), DEFS)
    for s, name in SIDES:
        for part in ("upper", "lower"):
            write(f"toyol-arm-{name}-{part}.svg", arm_layer(s, part), DEFS)
        write(f"toyol-hand-{name}.svg", hand_layer(s), DEFS)
    write("toyol-front.svg", front_layer(), DEFS)
    write("toyol-eyes.svg", eyes_layer(), raw_defs="")
    r = lambda p: [round(v) for v in p]  # noqa: E731
    mx, my = (EYES[0][0] + EYES[1][0]) / 2, (EYES[0][1] + EYES[1][1]) / 2
    print("eyes", [r(e) for e in EYES], "centre", r((mx, my)), "feet", r(FEET))
    for s, name in SIDES:
        print(name, "shoulder", r(shoulder(s)), "elbow", r(elbow(s)), "wrist", r(wrist(s)), "hip", r(hip(s)), "knee", r(knee(s)))
