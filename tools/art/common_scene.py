"""Shared scenery helpers for the 1920x1080 prologue backdrops (rev4).
Imports f, smooth, tube and rng from common.py; overrides the canvas size.
Every generator is seeded and run from the project root."""
import math
import common
W, H = 1920, 1080
common.W, common.H = W, H
f, smooth, tube, rng = common.f, common.smooth, common.tube, common.rng
write = common.write

SCENE_FILTERS = """
  <filter id="blur2"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="blur6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="blur14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="blur30" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter>
  <filter id="blur60" x="-90%" y="-90%" width="280%" height="280%"><feGaussianBlur stdDeviation="60"/></filter>
  <filter id="mist" x="-30%" y="-60%" width="160%" height="220%">
    <feTurbulence type="fractalNoise" baseFrequency="0.006 0.02" numOctaves="3" seed="9" result="s"/>
    <feDisplacementMap in="SourceGraphic" in2="s" scale="70" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="10"/>
  </filter>
  <filter id="stone" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.9 0.12" numOctaves="3" seed="4" result="t"/>
    <feColorMatrix in="t" type="matrix" values="0 0 0 0 .13  0 0 0 0 .16  0 0 0 0 .22  .5 0 0 0 -.26" result="ta"/>
    <feComposite in="ta" in2="SourceGraphic" operator="in" result="tt"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="tt"/></feMerge>
  </filter>
  <filter id="rough" x="-6%" y="-6%" width="112%" height="112%">
    <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="3" seed="6" result="w"/>
    <feDisplacementMap in="SourceGraphic" in2="w" scale="12" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
"""


def sky(top="#020409", mid="#0a1220", low="#16223a"):
    """Night sky gradient with a brighter band near the horizon."""
    return (f'<linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">'
            f'<stop offset="0" stop-color="{top}"/><stop offset=".62" stop-color="{mid}"/>'
            f'<stop offset="1" stop-color="{low}"/></linearGradient>')


def stars(R, n, y_max=560, glow=True):
    out = []
    for _ in range(n):
        x, y = R.uniform(0, W), R.uniform(0, y_max)
        r = R.uniform(0.7, 1.9)
        out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="#dfe8fa" opacity="{f(R.uniform(0.25, 0.9))}"/>')
        if glow and r > 1.5:
            out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r * 3.2)}" fill="#aebfd8" opacity=".18" filter="url(#blur6)"/>')
    return "".join(out)


def moon(cx, cy, r, R, phase_shade=0.0):
    """Full moon with soft glow, maria patches and a rim. phase_shade 0 = full."""
    d = [f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * 3.1)}" fill="url(#moonGlow)"/>',
         f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * 1.65)}" fill="url(#moonHalo)"/>',
         f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="url(#moonFace)"/>']
    # soft maria: a few large patches, gently darker, all blurred
    d.append(f'<clipPath id="moonClip"><circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}"/></clipPath>')
    d.append(f'<g clip-path="url(#moonClip)" filter="url(#blur14)">')
    for _ in range(7):
        a, dist = R.uniform(0, 6.283), R.uniform(0, 0.72) * r
        x, y = cx + dist * math.cos(a), cy + dist * math.sin(a)
        cr = R.uniform(0.14, 0.3) * r
        d.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(cr)}" ry="{f(cr * R.uniform(0.6, 1))}" fill="#b9c2d6" opacity="{f(R.uniform(0.2, 0.34))}" transform="rotate({f(R.uniform(0, 180))} {f(x)} {f(y)})"/>')
    d.append(f'<ellipse cx="{f(cx + r * 0.3)}" cy="{f(cy + r * 0.42)}" rx="{f(r * 0.72)}" ry="{f(r * 0.6)}" fill="#aeb8ce" opacity=".22"/>')
    d.append('</g>')
    # terminator shading on the lower right edge for roundness
    d.append(f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="none" stroke="#f7f9ff" stroke-width="{f(r * 0.02)}" opacity=".8"/>')
    d.append(f'<path d="M{f(cx - r)},{f(cy)} A{f(r)},{f(r)} 0 0 0 {f(cx + r)},{f(cy)}" fill="none" stroke="#9aa6c0" stroke-width="{f(r * 0.05)}" opacity=".35" filter="url(#blur6)"/>')
    if phase_shade > 0:
        d.append(f'<ellipse cx="{f(cx + r * phase_shade)}" cy="{f(cy)}" rx="{f(r * phase_shade)}" ry="{f(r * 0.99)}" fill="#0a1220" opacity=".55" filter="url(#blur14)"/>')
    return "".join(d)


def moon_defs():
    return ('<radialGradient id="moonGlow"><stop offset="0" stop-color="#d6e4ff" stop-opacity=".5"/>'
            '<stop offset=".55" stop-color="#d6e4ff" stop-opacity=".12"/><stop offset="1" stop-color="#d6e4ff" stop-opacity="0"/></radialGradient>'
            '<radialGradient id="moonHalo"><stop offset="0" stop-color="#e8efff" stop-opacity=".5"/>'
            '<stop offset="1" stop-color="#e8efff" stop-opacity="0"/></radialGradient>'
            '<radialGradient id="moonFace" cx=".42" cy=".4" r=".75"><stop offset="0" stop-color="#fbfcff"/>'
            '<stop offset=".75" stop-color="#e9eef9"/><stop offset="1" stop-color="#ccd5e8"/></radialGradient>')


def fog_band(cx, cy, rx, ry, op, color="#aebfd8"):
    return f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}" fill="{color}" opacity="{f(op)}" filter="url(#mist)"/>'


def cloud(cx, cy, rx, ry, op=0.5, dark="#0e1626", lit="#3a4a66"):
    """A thin cloud, dark below and moonlit on top."""
    return (f'<ellipse cx="{f(cx)}" cy="{f(cy + ry * 0.2)}" rx="{f(rx)}" ry="{f(ry)}" fill="{dark}" opacity="{f(op)}" filter="url(#blur30)"/>'
            f'<ellipse cx="{f(cx)}" cy="{f(cy - ry * 0.35)}" rx="{f(rx * 0.92)}" ry="{f(ry * 0.5)}" fill="{lit}" opacity="{f(op * 0.5)}" filter="url(#blur30)"/>')


def banana_leaf(base_x, base_y, tip_x, tip_y, width, color="#02030a", veins=True, arch=0.35, rim=None):
    """A broad banana leaf: a tapered blade arching from base to a drooping pointed tip,
    with a midrib, cross veins and a couple of tears. 'arch' bends the blade sideways."""
    dx, dy = tip_x - base_x, tip_y - base_y
    n = math.hypot(dx, dy) or 1
    ux, uy = dx / n, dy / n
    px, py = -uy, ux  # perpendicular
    # centre line with arch and a drooping tip
    mid1 = (base_x + dx * 0.3 + px * n * arch * 0.5, base_y + dy * 0.3 + py * n * arch * 0.5)
    mid2 = (base_x + dx * 0.68 + px * n * arch, base_y + dy * 0.68 + py * n * arch)
    tip = (tip_x + ux * n * 0.06 + px * n * arch * 0.9, tip_y + uy * n * 0.06 + py * n * arch * 0.9)
    centre = [(base_x, base_y), mid1, mid2, tip]
    widths = [width * 0.22, width * 0.55, width * 0.42, 1.2]
    blade = tube(centre, widths)
    out = [f'<path d="{blade}" fill="{color}"/>']
    if rim:
        edge = smooth([centre[0], centre[1], centre[2], centre[3]])
        out.append(f'<path d="{edge}" fill="none" stroke="{rim}" stroke-width="{f(width * 0.05)}" opacity=".4" filter="url(#blur2)"/>')
    if veins:
        rib = smooth([centre[0], centre[1], centre[2], centre[3]])
        out.append(f'<path d="{rib}" fill="none" stroke="#0a1220" stroke-width="{f(width * 0.05)}" opacity=".9"/>')
        # cross veins from the midrib to the edges
        for t in (0.18, 0.34, 0.5, 0.66, 0.8):
            i = min(int(t * (len(centre) - 1)), len(centre) - 2)
            seg = t * (len(centre) - 1) - i
            vx = centre[i][0] + (centre[i + 1][0] - centre[i][0]) * seg
            vy = centre[i][1] + (centre[i + 1][1] - centre[i][1]) * seg
            wl = widths[i] + (widths[i + 1] - widths[i]) * seg
            for sgn in (-1, 1):
                out.append(f'<path d="M{f(vx)},{f(vy)} l{f(px * wl * 1.7 * sgn + ux * wl * 0.5)},{f(py * wl * 1.7 * sgn + uy * wl * 0.5)}" stroke="#0a1220" stroke-width="{f(width * 0.02)}" opacity=".6"/>')
        # two torn notches along one edge
        for t in (0.42, 0.6):
            i = min(int(t * (len(centre) - 1)), len(centre) - 2)
            vx = centre[i][0] + px * widths[i] * 0.9
            vy = centre[i][1] + py * widths[i] * 0.9
            out.append(f'<path d="M{f(vx)},{f(vy)} l{f(-px * widths[i] * 0.7 + ux * widths[i] * 0.9)},{f(-py * widths[i] * 0.7 + uy * widths[i] * 0.9)}" stroke="#05070d" stroke-width="{f(width * 0.09)}"/>')
    return "".join(out)


def frangipani_flower(cx, cy, r, rot=0, fallen=False):
    """A five-petal frangipani (kemboja): long overlapping petals, small yellow heart."""
    petals = []
    for i in range(5):
        a = math.radians(rot + i * 72)
        px, py = cx + r * 0.42 * math.cos(a), cy + r * 0.42 * math.sin(a)
        petals.append(f'<ellipse cx="{f(px)}" cy="{f(py)}" rx="{f(r * 0.66)}" ry="{f(r * 0.27)}" fill="url(#kemboja)" transform="rotate({f(rot + i * 72 + 78)} {f(px)} {f(py)})"/>')
    heart = f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * 0.12)}" fill="#e8b93a"/>'
    return f'<g opacity="{".85" if fallen else "1"}">{"".join(petals)}{heart}</g>'


def kemboja_def():
    return ('<radialGradient id="kemboja" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/>'
            '<stop offset=".7" stop-color="#eef0f6"/><stop offset="1" stop-color="#c9cede"/></radialGradient>')


def dead_tree(R, x, y, height, width, color="#030409", depth=3):
    """A leafless tree built from recursive tapered branches."""
    out = []
    def branch(bx, by, ang, length, w, d):
        ex = bx + length * math.cos(ang)
        ey = by + length * math.sin(ang)
        mx = (bx + ex) / 2 + R.uniform(-length * 0.14, length * 0.14)
        my = (by + ey) / 2 + R.uniform(-length * 0.14, length * 0.14)
        out.append(f'<path d="{smooth([(bx, by), (mx, my), (ex, ey)])}" fill="none" stroke="{color}" stroke-width="{f(w)}" stroke-linecap="round"/>')
        if d > 0:
            for k in range(R.randint(2, 3)):
                na = ang + R.uniform(-0.9, 0.9) + (k - 1) * 0.4
                branch(ex, ey, na, length * R.uniform(0.55, 0.75), w * 0.62, d - 1)
    branch(x, y, -math.pi / 2 + R.uniform(-0.12, 0.12), height * 0.45, width, depth)
    return "".join(out)


def batu_nisan(x, y, h, w, lean=0.0, color="#0a0e18", edge="#1a2536"):
    """A Malay gravestone (batu nisan): a pillar with a domed head and a small finial."""
    d = (f"M{f(x - w / 2)},{f(y)} "
         f"L{f(x - w * 0.56)},{f(y - h * 0.06)} L{f(x - w * 0.56)},{f(y - h * 0.14)} L{f(x - w / 2)},{f(y - h * 0.14)} "
         f"L{f(x - w / 2)},{f(y - h * 0.58)} "
         f"Q{f(x - w / 2)},{f(y - h * 0.8)} {f(x - w * 0.16)},{f(y - h * 0.84)} "
         f"L{f(x - w * 0.08)},{f(y - h)} L{f(x + w * 0.08)},{f(y - h)} L{f(x + w * 0.16)},{f(y - h * 0.84)} "
         f"Q{f(x + w / 2)},{f(y - h * 0.8)} {f(x + w / 2)},{f(y - h * 0.58)} "
         f"L{f(x + w / 2)},{f(y - h * 0.14)} L{f(x + w * 0.56)},{f(y - h * 0.14)} L{f(x + w * 0.56)},{f(y - h * 0.06)} "
         f"L{f(x + w / 2)},{f(y)} Z")
    g = [f'<g transform="rotate({f(lean)} {f(x)} {f(y)})">',
         f'<ellipse cx="{f(x)}" cy="{f(y + 2)}" rx="{f(w * 0.95)}" ry="{f(h * 0.07)}" fill="#03050a" opacity=".45"/>',
         f'<path d="{d}" fill="{color}" stroke="{edge}" stroke-width="1.6"/>',
         f'<path d="M{f(x - w * 0.3)},{f(y - h * 0.62)} Q{f(x - w * 0.3)},{f(y - h * 0.76)} {f(x - w * 0.12)},{f(y - h * 0.8)}" stroke="#263349" stroke-width="1.6" fill="none" opacity=".35"/>',
         "</g>"]
    return "".join(g)


def eye_pair(x, y, size, color="#ff2a2a", hot="#ff8a70", blur=True):
    """A pair of small glowing eyes in the dark."""
    gap = size * 2.4
    b = ' filter="url(#blur6)"' if blur else ""
    return (f'<ellipse cx="{f(x - gap / 2)}" cy="{f(y)}" rx="{f(size)}" ry="{f(size * 0.5)}" fill="{color}"{b} opacity=".85"/>'
            f'<ellipse cx="{f(x + gap / 2)}" cy="{f(y)}" rx="{f(size)}" ry="{f(size * 0.5)}" fill="{color}"{b} opacity=".85"/>'
            f'<ellipse cx="{f(x - gap / 2)}" cy="{f(y)}" rx="{f(size * 0.42)}" ry="{f(size * 0.2)}" fill="{hot}"/>'
            f'<ellipse cx="{f(x + gap / 2)}" cy="{f(y)}" rx="{f(size * 0.42)}" ry="{f(size * 0.2)}" fill="{hot}"/>')
