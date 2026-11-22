"""Generates the first-person hand that holds the phone (phase 1, v22):
  public/art/hand-phone.svg   right hand and sleeve from the lower right, phone with its torch on top

The player sees the screen side of the phone, the thumb across its lower left, the fingertips
wrapped round its right edge and a dark sleeve. The game shows it fixed at the lower right of the
screen and lights the beam itself (Three.js spot light). Seeded, plain Python 3. Run from the project root.
"""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from common import f, smooth, tube

W, H = 720, 960

DEFS = """
  <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#c58d68"/><stop offset=".55" stop-color="#a06f4f"/><stop offset="1" stop-color="#6e4731"/>
  </linearGradient>
  <linearGradient id="skinDark" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#7d5239"/><stop offset="1" stop-color="#43291b"/>
  </linearGradient>
  <linearGradient id="sleeve" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#2a2f3c"/><stop offset="1" stop-color="#0c0e15"/>
  </linearGradient>
  <linearGradient id="screen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#244a74"/><stop offset=".6" stop-color="#112742"/><stop offset="1" stop-color="#091426"/>
  </linearGradient>
  <linearGradient id="body" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#3a4254"/><stop offset=".5" stop-color="#151a26"/><stop offset="1" stop-color="#05070d"/>
  </linearGradient>
  <radialGradient id="flare" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#ffffff" stop-opacity="1"/><stop offset=".3" stop-color="#e8f4ff" stop-opacity=".7"/>
    <stop offset="1" stop-color="#bcd8ff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#7fb8ff" stop-opacity=".5"/><stop offset="1" stop-color="#7fb8ff" stop-opacity="0"/>
  </radialGradient>
  <filter id="shadowSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="skinGrain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .14  0 0 0 .22 0" result="g"/>
    <feComposite in="g" in2="SourceGraphic" operator="in" result="gi"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge>
  </filter>
"""


def finger(centre, widths, shade=False):
    fill = "url(#skinDark)" if shade else "url(#skin)"
    return f'<path d="{tube(centre, widths)}" fill="{fill}" stroke="#2a1810" stroke-width="2.5" filter="url(#skinGrain)"/>'


def build():
    b = []
    # Soft shadow of the whole hand on nothing: a dark vignette so the hand reads against bright shots.
    b.append('<ellipse cx="470" cy="760" rx="260" ry="230" fill="#000" opacity=".35" filter="url(#shadowSoft)"/>')

    # The sleeve and forearm come in from the lower right.
    b.append('<path d="M392,960 C420,870 470,790 560,730 L720,690 L720,960 Z" fill="url(#sleeve)" stroke="#05060a" stroke-width="3"/>')
    b.append('<path d="M470,880 C500,840 540,800 590,770" stroke="#3a4152" stroke-width="3" fill="none" opacity=".6"/>')
    b.append('<path d="M430,930 C470,880 520,830 590,800" stroke="#3a4152" stroke-width="2" fill="none" opacity=".4"/>')
    # Wrist and back of the hand, under the phone.
    b.append(f'<path d="{smooth([(540,742),(500,700),(470,640),(500,590),(570,610),(612,680),(600,740)], closed=True)}" '
             'fill="url(#skin)" stroke="#2a1810" stroke-width="2.5" filter="url(#skinGrain)"/>')

    # The phone, tilted a little, screen towards the player.
    b.append('<g transform="rotate(-9 360 400)">')
    b.append('<rect x="238" y="168" width="252" height="480" rx="34" fill="url(#body)" stroke="#010204" stroke-width="7"/>')
    b.append('<rect x="238" y="168" width="252" height="480" rx="34" fill="none" stroke="#6b7690" stroke-width="2.5" opacity=".8"/>')
    b.append('<rect x="252" y="204" width="224" height="404" rx="14" fill="url(#screen)"/>')
    # Torch glyph and a small battery bar on the screen: the phone is the light.
    b.append('<path d="M350,300 h28 v18 l-7,15 v62 h-14 v-62 l-7,-15 Z" fill="#cfe4ff" opacity=".9"/>')
    b.append('<path d="M364,270 v-14 M338,278 l-9,-11 M390,278 l9,-11" stroke="#cfe4ff" stroke-width="5" stroke-linecap="round" opacity=".75"/>')
    b.append('<rect x="318" y="520" width="92" height="20" rx="5" fill="none" stroke="#8fa6c8" stroke-width="3"/>')
    b.append('<rect x="323" y="525" width="78" height="10" rx="2" fill="#9fd4e8"/>')
    b.append('<path d="M262,214 L344,214 L262,376 Z" fill="#fff" opacity=".06"/>')
    # Speaker slot and the torch lens at the top edge.
    b.append('<rect x="340" y="182" width="48" height="7" rx="3.5" fill="#05070d"/>')
    b.append('<circle cx="446" cy="186" r="9" fill="#05070d" stroke="#2a3040" stroke-width="2"/>')
    b.append('<circle cx="446" cy="186" r="5.5" fill="#fff8d8"/>')
    b.append('<ellipse cx="364" cy="400" rx="230" ry="320" fill="url(#glow)" opacity=".35"/>')
    b.append('</g>')
    # Light flare at the torch lens (the lens sits at about (452,197) after the tilt).
    b.append('<circle cx="452" cy="198" r="64" fill="url(#flare)" opacity=".85"/>')

    # Fingers wrapped round the right edge of the phone: four rounded tips, the first shown on top.
    tips = [
        ([(560, 330), (516, 322), (472, 330)], [22, 21, 20]),
        ([(572, 400), (524, 396), (478, 402)], [24, 23, 22]),
        ([(574, 472), (526, 470), (480, 474)], [24, 23, 22]),
        ([(566, 540), (522, 540), (482, 544)], [21, 20, 19]),
    ]
    for i, (c, w) in enumerate(tips):
        b.append(finger(c, w, shade=(i % 2 == 1)))
        x, y = c[2]
        b.append(f'<ellipse cx="{f(x + 4)}" cy="{f(y - 7)}" rx="9" ry="5" fill="#d9b49a" opacity=".55" transform="rotate(-8 {f(x)} {f(y)})"/>')
    # Joint lines on the knuckles.
    for y in (338, 408, 480, 548):
        b.append(f'<path d="M548,{y} q10,6 20,0" stroke="#4a2c1c" stroke-width="2" fill="none" opacity=".6"/>')

    # The thumb across the lower left of the screen, with a nail.
    thumb = [(600, 700), (540, 660), (470, 632), (400, 612), (340, 604)]
    b.append(finger(thumb, [34, 32, 29, 26, 23]))
    b.append('<path d="M360,586 C340,578 322,584 318,602 C322,622 344,628 364,618 Z" fill="#e6c2a8" stroke="#6a4430" stroke-width="2"/>')
    b.append('<path d="M330,594 C340,590 352,592 358,598" stroke="#fff" stroke-width="2" fill="none" opacity=".45"/>')
    b.append('<path d="M560,700 C520,676 470,656 420,640" stroke="#2a1810" stroke-width="2" fill="none" opacity=".5"/>')
    return "".join(b)


def main():
    common.W, common.H = W, H
    common.write("hand-phone.svg", build(), raw_defs=f"<defs>{DEFS}</defs>")


main()
