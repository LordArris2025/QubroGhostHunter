"""Generates the six gadget icons (original art), 256x256, transparent backgrounds:
  public/art/icon-phone.svg   phone with the torch on (the light verb)
  public/art/icon-bottle.svg  old glass bottle with cork and string (capture)
  public/art/icon-nail.svg    forged iron nail (pontianak)
  public/art/icon-sweets.svg  twist-wrapped sweets (toyol)
  public/art/icon-thorn.svg   thorny lime branch (penanggal)
  public/art/icon-mirror.svg  small carved hand mirror
Bold silhouettes with a dark rim so they read at 48-64 px. Run from the project root."""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
from common import f, rng

DEFS = """
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="drop" x="-20%" y="-20%" width="140%" height="140%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="3"/><feOffset dy="3" result="s"/>
    <feComponentTransfer in="s" result="s2"><feFuncA type="linear" slope=".7"/></feComponentTransfer>
    <feMerge><feMergeNode in="s2"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="rust" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="11" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .45  0 0 0 0 .2  0 0 0 0 .08  1.6 0 0 0 -.75" result="r"/>
    <feComposite in="r" in2="SourceGraphic" operator="in" result="ri"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="ri"/></feMerge>
  </filter>
"""


def save(name, body, defs=""):
    common.W, common.H = 256, 256
    common.write(name, f'<g filter="url(#drop)">{body}</g>', raw_defs=f"<defs>{DEFS}{defs}</defs>")


def phone():
    """A worn phone held upright, torch beam spilling from the top edge."""
    b = []
    b.append('<g transform="translate(13,26) scale(.9) rotate(-8 128 140)">')
    b.append('<path d="M114,50 L40,-24 L216,-24 L142,50 Z" fill="url(#beam)" filter="url(#soft)"/>')
    b.append('<rect x="80" y="48" width="96" height="184" rx="16" fill="#0a0d14" stroke="#02030a" stroke-width="6"/>')
    b.append('<rect x="80" y="48" width="96" height="184" rx="16" fill="none" stroke="#5a6680" stroke-width="2.5"/>')
    b.append('<rect x="88" y="66" width="80" height="148" rx="6" fill="url(#screen)"/>')
    # torch glyph on the screen
    b.append('<path d="M120,104 h16 v10 l-4,8 v34 h-8 v-34 l-4,-8 Z" fill="#cfe4ff" opacity=".85"/>')
    b.append('<path d="M128,90 v-8 M114,94 l-5,-6 M142,94 l5,-6" stroke="#cfe4ff" stroke-width="3" stroke-linecap="round" opacity=".7"/>')
    # battery bar, a hint that light runs out
    b.append('<rect x="100" y="182" width="56" height="12" rx="3" fill="none" stroke="#8fa6c8" stroke-width="2"/>')
    b.append('<rect x="103" y="185" width="22" height="6" fill="#e0b040"/>')
    # a crack across the glass
    b.append('<path d="M168,128 L150,140 L156,152 L134,170 M150,140 L138,134" stroke="#e8f0ff" stroke-width="1.6" fill="none" opacity=".7"/>')
    b.append('<path d="M92,70 L118,70 L92,120 Z" fill="#fff" opacity=".08"/>')
    b.append('<rect x="116" y="54" width="24" height="4" rx="2" fill="#1c2230"/>')
    b.append('<circle cx="128" cy="50" r="5" fill="#fff8d8"/>')
    b.append('</g>')
    d = ('<linearGradient id="beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6d0" stop-opacity=".75"/>'
         '<stop offset=".85" stop-color="#fff6d0" stop-opacity="0"/></linearGradient>'
         '<linearGradient id="screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a3050"/>'
         '<stop offset="1" stop-color="#0a1424"/></linearGradient>')
    save("icon-phone.svg", "".join(b), d)


def bottle():
    """An old apothecary bottle: thick greenish glass, cork, string tied at the neck, a cold glint."""
    b = []
    body = ("M108,62 L148,62 L148,92 C186,108 200,134 200,168 L200,214 Q200,240 174,240 "
            "L82,240 Q56,240 56,214 L56,168 C56,134 70,108 108,92 Z")
    b.append(f'<path d="{body}" fill="#0c1a1c" stroke="#02060a" stroke-width="6"/>')
    b.append(f'<path d="{body}" fill="url(#glassB)"/>')
    # faint mist inside: empty, waiting
    b.append('<ellipse cx="128" cy="196" rx="52" ry="26" fill="#bfe8e0" opacity=".24" filter="url(#soft)"/>')
    b.append('<path d="M80,200 Q110,178 128,196 Q148,214 176,190" stroke="#d8f4ee" stroke-width="3" fill="none" opacity=".25"/>')
    # rim of the base and highlights
    b.append('<path d="M62,226 Q128,244 194,226" stroke="#9fd0c8" stroke-width="2" fill="none" opacity=".5"/>')
    b.append('<path d="M72,150 C76,126 90,110 110,100" stroke="#eafffa" stroke-width="7" fill="none" opacity=".55" stroke-linecap="round"/>')
    b.append('<path d="M70,170 L70,212" stroke="#eafffa" stroke-width="5" opacity=".35" stroke-linecap="round"/>')
    b.append(f'<path d="{body}" fill="none" stroke="#b8e6de" stroke-width="3" opacity=".8"/>')
    # neck lip, cork, string
    b.append('<rect x="102" y="56" width="52" height="12" rx="5" fill="#2a4a48" stroke="#02060a" stroke-width="3"/>')
    b.append('<path d="M110,20 L146,20 L150,58 L106,58 Z" fill="#7a5530" stroke="#2a1a0c" stroke-width="4"/>')
    b.append('<path d="M112,30 h30 M110,42 h34" stroke="#4e3418" stroke-width="2" opacity=".7"/>')
    b.append('<circle cx="124" cy="36" r="2" fill="#4e3418"/><circle cx="136" cy="48" r="1.6" fill="#4e3418"/>')
    b.append('<path d="M104,78 Q128,90 152,78" stroke="#c8b48a" stroke-width="4" fill="none"/>')
    b.append('<path d="M150,80 Q164,96 158,118 M150,80 Q172,90 176,110" stroke="#c8b48a" stroke-width="3" fill="none" stroke-linecap="round"/>')
    d = ('<linearGradient id="glassB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a8a80" stop-opacity=".55"/>'
         '<stop offset=".35" stop-color="#9ad8cc" stop-opacity=".35"/><stop offset=".7" stop-color="#2a5a56" stop-opacity=".4"/>'
         '<stop offset="1" stop-color="#123030" stop-opacity=".7"/></linearGradient>')
    save("icon-bottle.svg", "".join(b), d)


def nail():
    """A hand-forged square iron nail, lying diagonally, rust blooming on it."""
    b = ['<g transform="rotate(40 128 132)">']
    shaft = "M114,46 L142,46 L139,196 L128,240 L117,196 Z"
    b.append(f'<path d="{shaft}" fill="#3a3c44" stroke="#05060a" stroke-width="6" stroke-linejoin="round"/>')
    b.append(f'<path d="{shaft}" fill="#4a4c56" filter="url(#rust)"/>')
    b.append('<path d="M128,52 L128,200 L128,236" stroke="#8a8e9c" stroke-width="2" opacity=".6"/>')
    b.append('<path d="M117,56 L119,194" stroke="#1a1b20" stroke-width="3" opacity=".6"/>')
    # hammer marks along the shaft
    for y in (78, 104, 132, 160):
        b.append(f'<path d="M116,{y} l24,-2" stroke="#202228" stroke-width="2" opacity=".55"/>')
    # rose head, hammered into facets
    b.append('<path d="M90,48 Q90,26 128,24 Q166,26 166,48 Q128,58 90,48 Z" fill="#45474f" stroke="#05060a" stroke-width="6" stroke-linejoin="round"/>')
    b.append('<path d="M90,48 Q90,26 128,24 Q166,26 166,48 Q128,58 90,48 Z" fill="#555761" filter="url(#rust)"/>')
    b.append('<path d="M104,34 L128,42 L152,34 M128,42 L128,28" stroke="#9a9eac" stroke-width="2" fill="none" opacity=".55"/>')
    b.append('</g>')
    save("icon-nail.svg", "".join(b))


def sweet(cx, cy, ang, rx, ry, base, light, stripe):
    """One twist-wrapped sweet: a body and two pleated paper twists."""
    g = [f'<g transform="rotate({ang} {cx} {cy})">']
    for s in (-1, 1):
        x0 = cx + s * (rx - 4)
        tip = cx + s * (rx + 34)
        g.append(f'<path d="M{f(x0)},{f(cy - 8)} L{f(tip)},{f(cy - 24)} Q{f(tip + s * 6)},{f(cy)} {f(tip)},{f(cy + 24)} L{f(x0)},{f(cy + 8)} Z" '
                 f'fill="{light}" stroke="#05060a" stroke-width="5" stroke-linejoin="round"/>')
        for k in (0.35, 0.65):
            px = x0 + (tip - x0) * k
            g.append(f'<path d="M{f(x0)},{f(cy)} L{f(px)},{f(cy - 9 - 14 * k)} M{f(x0)},{f(cy)} L{f(px)},{f(cy + 9 + 14 * k)}" stroke="#000" stroke-width="1.6" opacity=".3"/>')
    g.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{base}" stroke="#05060a" stroke-width="5"/>')
    g.append(f'<clipPath id="c{cx}"><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"/></clipPath>')
    g.append(f'<g clip-path="url(#c{cx})" stroke="{stripe}" stroke-width="7" opacity=".8">')
    for k in range(-3, 4):
        g.append(f'<path d="M{cx + k * 16 - 20},{cy + ry} L{cx + k * 16 + 20},{cy - ry}"/>')
    g.append('</g>')
    g.append(f'<ellipse cx="{f(cx - rx * 0.3)}" cy="{f(cy - ry * 0.45)}" rx="{f(rx * 0.4)}" ry="{f(ry * 0.18)}" fill="#fff" opacity=".45"/>')
    g.append('</g>')
    return "".join(g)


def sweets():
    """Three old-fashioned kedai runcit sweets in twisted wrappers, a little faded."""
    b = [sweet(78, 186, -22, 38, 27, "#2f7a62", "#b8d8c4", "#e8f2e0"),
         sweet(182, 196, 16, 36, 25, "#c0902a", "#ecd8a0", "#fff2c8"),
         sweet(128, 98, 6, 46, 32, "#b23a5a", "#f0c4d0", "#ffe6ee")]
    save("icon-sweets.svg", "".join(b))


def thorn():
    """A cut branch of limau purut: dark bark, long paired thorns, a few hard leaves, one knobbly lime."""
    R = rng(4417)
    b = []
    path = [(26, 228), (78, 186), (124, 150), (170, 104), (214, 52), (236, 26)]
    b.append(f'<path d="{common.tube(path, [16, 13, 11, 8, 5, 2])}" fill="#2a1c12" stroke="#05060a" stroke-width="5" stroke-linejoin="round"/>')
    b.append(f'<path d="{common.tube(path, [16, 13, 11, 8, 5, 2])}" fill="#3e2a1a"/>')
    b.append('<path d="M34,220 C80,182 140,136 222,42" stroke="#6a4a30" stroke-width="2" fill="none" opacity=".7"/>')
    # thorns: long, straight, paired at the nodes
    for t, (x, y) in enumerate([(62, 199), (100, 168), (146, 128), (190, 80)]):
        ln = 44 - t * 4
        for s in (1, -1):
            # perpendicular to the branch, leaning a little toward the tip
            ex = x + ln * (s * 0.67 + 0.35 * 0.74)
            ey = y + ln * (s * 0.74 - 0.35 * 0.67)
            b.append(f'<path d="M{f(x - 6)},{f(y)} L{f(ex)},{f(ey)} L{f(x + 6)},{f(y + 3)} Z" fill="#a08a68" stroke="#05060a" stroke-width="3" stroke-linejoin="round"/>')
    # leaves: limau purut has the double "hourglass" leaf
    for (x, y, rot) in ((120, 150, -120), (176, 96, 30), (82, 184, 40)):
        b.append(f'<g transform="translate({x},{y}) rotate({rot})">'
                 '<path d="M0,0 C10,-10 26,-10 34,0 C26,10 10,10 0,0 Z M34,0 C46,-16 72,-16 84,0 C72,16 46,16 34,0 Z" '
                 'fill="#3e6a30" stroke="#05060a" stroke-width="3"/>'
                 '<path d="M2,0 L82,0" stroke="#6a8a4a" stroke-width="1.6"/></g>')
    # the lime, bumpy skin
    b.append('<circle cx="196" cy="160" r="30" fill="#4a7a2a" stroke="#05060a" stroke-width="5"/>')
    for _ in range(22):
        x, y = 196 + R.uniform(-22, 22), 160 + R.uniform(-22, 22)
        if math.hypot(x - 196, y - 160) < 24:
            b.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(R.uniform(2, 4))}" fill="#355a1c" opacity=".7"/>')
    b.append('<ellipse cx="186" cy="148" rx="10" ry="6" fill="#c8e0a0" opacity=".4"/>')
    b.append('<path d="M196,130 L192,118" stroke="#2a1c12" stroke-width="4" stroke-linecap="round"/>')
    save("icon-thorn.svg", "".join(b))


def mirror():
    """A small hand mirror: carved dark wood, tarnished glass with moonlight in it, one crack."""
    b = ['<g transform="translate(14,12) scale(.9) rotate(-20 128 128)">']
    b.append('<path d="M116,176 L140,176 L144,244 Q128,254 112,244 Z" fill="#4a2e16" stroke="#05060a" stroke-width="5" stroke-linejoin="round"/>')
    for y in (196, 214, 232):
        b.append(f'<path d="M116,{y} Q128,{y + 5} 142,{y}" stroke="#2a1a0c" stroke-width="3" fill="none"/>')
    b.append('<ellipse cx="128" cy="100" rx="70" ry="86" fill="#5a3818" stroke="#05060a" stroke-width="6"/>')
    # carved beads around the frame
    for k in range(20):
        a = 2 * math.pi * k / 20
        b.append(f'<circle cx="{f(128 + 63 * math.cos(a))}" cy="{f(100 + 79 * math.sin(a))}" r="4" fill="#7a5028" stroke="#2a1a0c" stroke-width="1.5"/>')
    b.append('<path d="M108,14 Q128,-2 148,14 Q128,22 108,14 Z" fill="#6a4420" stroke="#05060a" stroke-width="4"/>')
    b.append('<ellipse cx="128" cy="100" rx="52" ry="66" fill="url(#mglass)" stroke="#1a0e06" stroke-width="4"/>')
    b.append('<clipPath id="mclip"><ellipse cx="128" cy="100" rx="52" ry="66"/></clipPath>')
    b.append('<g clip-path="url(#mclip)">')
    b.append('<circle cx="146" cy="74" r="16" fill="#eef4ff" opacity=".85"/>')
    b.append('<circle cx="146" cy="74" r="34" fill="#cfe0ff" opacity=".25" filter="url(#soft)"/>')
    b.append('<path d="M70,150 Q100,120 128,140 Q156,160 190,128 L190,180 L70,180 Z" fill="#060a12" opacity=".8"/>')
    # tarnish creeping from the rim
    b.append('<ellipse cx="128" cy="100" rx="52" ry="66" fill="none" stroke="#3a3420" stroke-width="14" opacity=".45" filter="url(#soft)"/>')
    b.append('<path d="M86,46 L116,96 L108,118 L130,160 M116,96 L140,104" stroke="#f0f6ff" stroke-width="1.6" fill="none" opacity=".75"/>')
    b.append('<path d="M92,60 Q100,44 114,38" stroke="#fff" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/>')
    b.append('</g></g>')
    d = ('<linearGradient id="mglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8aa0c0"/>'
         '<stop offset=".5" stop-color="#3a4a66"/><stop offset="1" stop-color="#141c2c"/></linearGradient>')
    save("icon-mirror.svg", "".join(b), d)


phone()
bottle()
nail()
sweets()
thorn()
mirror()
