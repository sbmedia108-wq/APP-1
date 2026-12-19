"""Builds the remade KWE shield logo as pure-vector SVG (text converted to outlines)."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
K = '/tmp/claude-0/s/014316874707/scratchpad/kwe/'
F900 = TTFont(K + 'fonts/BC900.ttf'); F600 = TTFont(K + 'fonts/BC600.ttf')

def text_path(font, text, cx, baseline, size, width=None, track=0):
    gs = font.getGlyphSet(); cmap = font.getBestCmap(); upm = font['head'].unitsPerEm
    names = [cmap[ord(c)] for c in text]
    adv = [gs[n].width for n in names]
    s = size / upm
    nat = sum(adv) * s + track * (len(text) - 1)
    sx = (width / nat) if width else 1.0
    x = cx - nat * sx / 2
    pen = SVGPathPen(gs)
    for n, a in zip(names, adv):
        tp = TransformPen(pen, (s * sx, 0, 0, -s, x, baseline))
        gs[n].draw(tp)
        x += (a * s + track) * sx
    return pen.getCommands()

def mirror(pts):
    left = [(x, y) for x, y in pts]
    right = [(1000 - x, y) for x, y in reversed(pts)][1:-1]
    return left + right

# left half, from bottom-centre going up and round to top-centre
OUTER = mirror([(500, 52), (36, 46), (150, 116), (72, 196), (158, 238), (92, 322), (176, 356), (152, 414), (228, 450), (500, 600)])
INNER = mirror([(500, 84), (140, 84), (196, 126), (150, 196), (192, 240), (160, 314), (204, 352), (196, 410), (254, 440), (500, 552)])

def poly(pts): return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + ' Z'

def build(variant='core'):
    k = text_path(F900, 'KNOCKOUT', 500, 262, 170, width=560)
    w = text_path(F900, 'WRESTLING', 500, 405, 170, width=560)
    e = text_path(F600, 'ENTERTAINMENT', 500, 470, 44, width=330, track=10)
    if variant == 'core':
        defs = '''<linearGradient id="pur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b57bff"/><stop offset="1" stop-color="#7a35e0"/></linearGradient>
<linearGradient id="ink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1424"/><stop offset="1" stop-color="#07060b"/></linearGradient>
<linearGradient id="txt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6e1ee"/></linearGradient>'''
        extra = ''
    else:  # winter: icy text, frost cap with icicles
        defs = '''<linearGradient id="pur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79bff"/><stop offset="1" stop-color="#6a2bd6"/></linearGradient>
<linearGradient id="ink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1530"/><stop offset="1" stop-color="#080712"/></linearGradient>
<linearGradient id="txt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#dff1ff"/><stop offset="1" stop-color="#9fd3ff"/></linearGradient>'''
        ic = []
        import random; r = random.Random(4)
        x = 80
        while x < 900:
            wdt = r.uniform(18, 34); ln = r.uniform(18, 60) if 120 < x < 880 else r.uniform(10, 24)
            ic.append(f'M{x:.1f},60 L{x + wdt / 2:.1f},{60 + ln:.1f} L{x + wdt:.1f},60 Z'); x += wdt * r.uniform(.8, 1.3)
        cap = 'M44,56 C120,22 230,40 330,30 C430,18 560,36 660,26 C760,18 880,34 970,58 L970,70 L30,70 Z'
        extra = f'<g fill="#f4fbff" stroke="#ffffff" stroke-width="2"><path d="{cap}"/><path d="{" ".join(ic)}"/></g>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 640" width="1000" height="640">
<defs>{defs}</defs>
<path d="{poly(OUTER)}" fill="#ffffff" stroke="#ffffff" stroke-width="34" stroke-linejoin="round"/>
<path d="{poly(OUTER)}" fill="url(#pur)"/>
<path d="{poly(INNER)}" fill="url(#ink)"/>
<path d="M300,84 L700,84 L684,104 L316,104 Z" fill="url(#pur)"/>
<path d="M300,470 L500,532 L700,470" fill="none" stroke="url(#pur)" stroke-width="12" stroke-linejoin="miter"/>
<path d="{k}" fill="url(#txt)"/>
<path d="{w}" fill="url(#txt)"/>
<rect x="300" y="451" width="22" height="7" fill="#b57bff"/><rect x="678" y="451" width="22" height="7" fill="#b57bff"/>
<path d="{e}" fill="#ffffff"/>
{extra}
</svg>'''

for v in ['core', 'winter']:
    open(K + f'kwe-logo-{v}.svg', 'w').write(build(v))
print('ok')
