"""Generates public/art/backdrop-moon.svg (original art, 1920x1080).
Prologue scene 2: a huge full moon. A faceless long-haired figure drifts across it.
Thin clouds, banana leaves in the foreground, an owl on a dead branch. Run from the project root."""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common_scene import (W, H, f, smooth, tube, rng, write, SCENE_FILTERS, sky, stars, moon, moon_defs,
                          fog_band, cloud, banana_leaf, eye_pair)
R = rng(7101)
CX, CY, MR = 960, 430, 265  # moon centre and radius


def figure():
    """The drifting pontianak: dark silhouette rimmed by the moon behind her."""
    g = ['<g transform="translate(960,430) rotate(-7) scale(1.06)">']
    # rim of moonlight along her edges
    g.append('<path d="M-40,-104 C-72,-44 -84,66 -108,168 C-70,142 -40,190 -8,152 C16,192 48,146 82,168 C60,64 50,-36 40,-104 C22,-124 -22,-124 -40,-104Z" fill="none" stroke="#dfe8fa" stroke-width="7" opacity=".5" filter="url(#blur6)"/>')
    # gown, flaring and torn at the hem
    g.append('<path d="M-38,-102 C-70,-42 -82,68 -106,166 C-68,142 -38,188 -8,150 C16,190 46,144 80,166 C58,62 48,-34 38,-102 C20,-122 -20,-122 -38,-102Z" fill="#04050a"/>')
    g.append('<path d="M-106,166 L-88,138 L-70,162 L-52,134 L-34,170 L-16,142 L2,168 L20,138 L38,164 L56,136 L80,166 C46,144 16,190 -8,150 C-38,188 -68,142 -106,166Z" fill="#04050a"/>')
    # inner folds
    for k in range(6):
        x0 = -60 + k * 22 + R.uniform(-6, 6)
        g.append(f'<path d="M{f(x0)},{f(-60 + R.uniform(-8, 8))} C{f(x0 - 14)},40 {f(x0 + 10)},100 {f(x0 - 6)},{f(150 + R.uniform(-14, 14))}" stroke="#101623" stroke-width="{f(R.uniform(3, 7))}" fill="none" opacity=".8" filter="url(#blur2)"/>')
    g.append('<path d="M38,-100 C48,-34 58,60 78,160" fill="none" stroke="#2a3850" stroke-width="4" opacity=".55" filter="url(#blur2)"/>')
    # head and hair: clear head, then wide tapering ribbons streaming with the wind
    g.append('<ellipse cx="0" cy="-118" rx="30" ry="38" fill="#04050a"/>')
    g.append('<path d="M-26,-138 C-56,-104 -60,-30 -44,44 C-30,-18 -24,-84 -8,-120Z" fill="#04050a"/>')
    g.append('<path d="M26,-138 C48,-108 50,-40 40,30 C28,-24 24,-84 10,-120Z" fill="#04050a"/>')
    ribbons = [
        ([(-6, -152), (-95, -146), (-165, -96), (-205, -16)], [26, 21, 13, 4]),
        ([(4, -155), (-75, -126), (-145, -46), (-192, 58)], [24, 18, 10, 3]),
        ([(12, -146), (-55, -96), (-115, 4), (-152, 104)], [20, 14, 8, 2.5]),
        ([(18, -140), (62, -116), (94, -58)], [15, 10, 3]),
        ([(-14, -140), (-120, -110), (-190, -30)], [16, 11, 4]),
    ]
    for centre, widths in ribbons:
        g.append(f'<path d="{tube(centre, widths)}" fill="#04050a"/>')
    # faint moonlit edges on the hair
    g.append(f'<path d="{smooth([(-6, -164), (-95, -158), (-165, -108)])}" fill="none" stroke="#aebfd8" stroke-width="1.8" opacity=".4" stroke-linecap="round"/>')
    g.append(f'<path d="{smooth([(4, -167), (-75, -138), (-145, -58)])}" fill="none" stroke="#aebfd8" stroke-width="1.5" opacity=".3" stroke-linecap="round"/>')
    g.append('<path d="M0,-156 C14,-156 25,-143 27,-124" fill="none" stroke="#dfe8fa" stroke-width="3" opacity=".45" filter="url(#blur2)"/>')
    # arms held slightly out, long fingers
    for sgn in (-1, 1):
        g.append(f'<path d="{smooth([(30 * sgn, -80), (64 * sgn, -40), (88 * sgn, 6)])}" fill="none" stroke="#04050a" stroke-width="13" stroke-linecap="round"/>')
        for k in range(4):
            g.append(f'<path d="M{f(88 * sgn)},6 l{f(sgn * (10 + k * 4))},{f(16 + k * 6)}" stroke="#04050a" stroke-width="3.4" stroke-linecap="round"/>')
    # eyes
    g.append(eye_pair(0, -122, 7, color="#ff1e1e", hot="#ff7a5a"))
    g.append("</g>")
    return "".join(g)


def owl(x, y):
    """A small owl silhouette on a branch, amber eyes."""
    g = [f'<g transform="translate({f(x)},{f(y)})">']
    g.append('<path d="M-90,26 C-30,40 40,18 110,30 L110,42 C40,28 -30,52 -90,40Z" fill="#030409"/>')
    g.append('<ellipse cx="0" cy="0" rx="34" ry="44" fill="#030409"/>')
    g.append('<polygon points="-22,-30 -12,-52 -2,-32" fill="#030409"/><polygon points="2,-32 12,-52 22,-30" fill="#030409"/>')
    g.append('<path d="M-30,-6 q30,14 60,0 l-4,44 q-26,10 -52,0Z" fill="#060a12" opacity=".8"/>')
    g.append('<circle cx="-13" cy="-10" r="9" fill="#ffb400" filter="url(#blur6)"/><circle cx="13" cy="-10" r="9" fill="#ffb400" filter="url(#blur6)"/>')
    g.append('<circle cx="-13" cy="-10" r="4.6" fill="#ffd45a"/><circle cx="13" cy="-10" r="4.6" fill="#ffd45a"/>')
    g.append('<circle cx="-13" cy="-10" r="1.8" fill="#1a1000"/><circle cx="13" cy="-10" r="1.8" fill="#1a1000"/>')
    g.append("</g>")
    return "".join(g)


body = [f'<rect width="{W}" height="{H}" fill="url(#skyG)"/>']
body.append(stars(R, 150, y_max=620))
body.append(cloud(330, 250, 320, 30, op=0.55))
body.append(cloud(1650, 330, 380, 34, op=0.5))
body.append(moon(CX, CY, MR, R))
body.append(figure())
# a wisp of cloud crossing the moon's lower edge
body.append(cloud(1010, 640, 420, 26, op=0.45))
# owl on a bare branch against the sky, right of the moon
body.append('<path d="M1420,780 C1520,720 1620,700 1740,690 C1660,716 1560,742 1440,800Z" fill="#030409"/>')
body.append('<path d="M1620,706 C1650,670 1670,650 1700,634" stroke="#030409" stroke-width="9" fill="none" stroke-linecap="round"/>')
body.append('<g transform="translate(1560,672) scale(1.35)">' + owl(0, 0)[29:-4] + '</g>')
# banana leaves arching in from the bottom corners
for sgn in (-1, 1):
    bx = 40 if sgn < 0 else W - 40
    body.append(banana_leaf(bx, H + 60, bx - sgn * 330, 620, 130, arch=sgn * 0.22, rim="#1c2a44"))
    body.append(banana_leaf(bx + sgn * 10, H + 80, bx - sgn * 540, 780, 110, arch=sgn * 0.3, rim="#16223a"))
    body.append(banana_leaf(bx, H + 100, bx - sgn * 160, 820, 90, arch=sgn * 0.18))
body.append(fog_band(960, 1050, 1050, 60, 0.2))
defs = sky() + moon_defs()
write("backdrop-moon.svg", "".join(body), defs_inner=defs, raw_defs=f"<defs>{SCENE_FILTERS}{defs}</defs>")
