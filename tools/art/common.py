"""Shared helpers for the Qubro Ghost Hunter art generators (rev3).

Every generator is seeded, so each run gives the same files. Run from the project root.
"""
import math
import os
import random

W, H = 1024, 1536


def f(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def smooth(points, closed=False):
    """Catmull-Rom spline through points, as an SVG path."""
    p = list(points)
    p = ([p[-1]] + p + [p[0], p[1]]) if closed else ([p[0]] + p + [p[-1]])
    d = f"M{f(p[1][0])},{f(p[1][1])}"
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{f(c1[0])},{f(c1[1])} {f(c2[0])},{f(c2[1])} {f(p2[0])},{f(p2[1])}"
    return d + ("Z" if closed else "")


def rotate(point, centre, degrees):
    a = math.radians(degrees)
    x, y = point[0] - centre[0], point[1] - centre[1]
    return (centre[0] + x * math.cos(a) - y * math.sin(a), centre[1] + x * math.sin(a) + y * math.cos(a))


BASE_FILTERS = """
  <filter id="blur2"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="blur3"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="blur8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="blur14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="blur30" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .14" result="ga"/>
    <feComposite in="ga" in2="SourceGraphic" operator="in" result="gi"/>
    <feBlend in="gi" in2="SourceGraphic" mode="overlay"/>
  </filter>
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
  <filter id="mist" x="-30%" y="-40%" width="160%" height="180%">
    <feTurbulence type="fractalNoise" baseFrequency="0.01 0.028" numOctaves="3" seed="9" result="s"/>
    <feDisplacementMap in="SourceGraphic" in2="s" scale="55" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="d" stdDeviation="8"/>
  </filter>
"""


def eyes_svg(eyes, transform="", size=1.0):
    """The glowing eyes on their own, so the game can flicker them."""
    out = [f'<g transform="{transform}">' if transform else "<g>"]
    for x, y in eyes:
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(28 * size)}" ry="{f(15 * size)}" fill="#ff2a2a" opacity=".5" filter="url(#blur14)"/>')
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(13 * size)}" ry="{f(6.5 * size)}" fill="#ff2a2a" filter="url(#blur3)"/>')
        out.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(6 * size)}" ry="{f(2.8 * size)}" fill="#ffb3a0"/>')
    out.append("</g>")
    defs = ('<defs><filter id="blur3"><feGaussianBlur stdDeviation="3"/></filter>'
            '<filter id="blur14" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="14"/></filter></defs>')
    return defs + "".join(out)


def write(name, body, defs_inner="", raw_defs=None):
    """Writes public/art/<name>, returns its size in bytes."""
    os.makedirs("public/art", exist_ok=True)
    defs = raw_defs if raw_defs is not None else f"<defs>{BASE_FILTERS}{defs_inner}</defs>"
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{defs}{body}</svg>\n'
    with open(f"public/art/{name}", "w", encoding="utf-8") as fh:
        fh.write(svg)
    size = len(svg.encode("utf-8"))
    print(f"{name} {size} bytes")
    return size


def rng(seed):
    return random.Random(seed)


def tube(centre, widths):
    """A filled limb along a centre line, with a half-width at each point."""
    pts = list(centre)
    left, right = [], []
    for i, (x, y) in enumerate(pts):
        a = pts[max(i - 1, 0)]
        b = pts[min(i + 1, len(pts) - 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(dx, dy) or 1
        nx, ny = -dy / n, dx / n
        left.append((x + nx * widths[i], y + ny * widths[i]))
        right.append((x - nx * widths[i], y - ny * widths[i]))
    return smooth(left + right[::-1], closed=True)
