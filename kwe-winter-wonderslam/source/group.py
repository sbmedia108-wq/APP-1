import numpy as np, sys, json
from PIL import Image, ImageFilter
from scipy import ndimage as nd
K = '/tmp/claude-0/s/014316874707/scratchpad/kwe/'
U = 2  # group canvas = poster-crop units x2
CW, CH = 1300 * U, 960 * U

def load(n, alpha_src, alpha_from_cut):
    rgb = Image.open(K + n + '_x4.png').convert('RGB')
    a = Image.open(K + alpha_src)
    a = a.getchannel('A') if alpha_from_cut else a.convert('L')
    a = a.resize(rgb.size, Image.BICUBIC)
    im = rgb.copy(); im.putalpha(a); return im

# placement: (name, left, top, scale) in poster-crop units; scale relative to ORIGINAL source pixels
P = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
figs = [  # back to front
    ('jack', 'jack_a.png', False, P.get('jack', [0, 0, 1.0])),
    ('karl', 'karl_a.png', False, P.get('karl', [780, 0, 1.0])),
    ('archie', 'archie_cut.png', True, P.get('archie', [39, -71, 1.62])),
    ('kelly', 'kelly_cut.png', True, P.get('kelly', [840, 18, 1.5])),
    ('bruiser', 'bruiser_cut.png', True, P.get('bruiser', [300, -30, 2.0])),
]
figs = [f for f in figs if f[0] in P.get('use', [f[0] for f in figs])]
order = P.get('order')
if order: figs = sorted(figs, key=lambda f: order.index(f[0]))

ref = []
canvas = np.zeros((CH, CW, 4), np.float32)
layers = {}
for n, asrc, cut, (L, T, S) in figs:
    im = load(n, asrc, cut)
    s = S * U / 4  # x4 sources
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    F = np.array(im).astype(np.float32) / 255
    fd = P.get('fades', {}).get(n)
    if fd:
        ya = (np.arange(F.shape[0]) / U + T)[:, None]
        F[..., 3] *= np.clip((fd[1] - ya) / (fd[1] - fd[0]), 0, 1)
    layers[n] = (F, round(L * U), round(T * U))

# colour-match the two poster crops (purple cast) to the clean photos
def skinmean(F):
    m = F[..., 3] > .9; rgb = F[..., :3][m]
    lum = rgb.mean(1); sel = rgb[(lum > .35) & (lum < .85)]
    return sel.mean(0)
target = np.mean([skinmean(layers[n][0]) for n in ['archie', 'bruiser', 'kelly']], 0)
for n in [m for m in ['jack', 'karl'] if m in layers]:
    F = layers[n][0]; g = 1 + (target / skinmean(F) - 1) * 0.55
    F[..., :3] = np.clip(F[..., :3] * g, 0, 1)

for n, *_ in figs:
    F, x, y = layers[n]
    h, w = F.shape[:2]
    x0, y0 = max(0, x), max(0, y); x1, y1 = min(CW, x + w), min(CH, y + h)
    f = F[y0 - y:y1 - y, x0 - x:x1 - x]
    a = f[..., 3:4]
    canvas[y0:y1, x0:x1, :3] = f[..., :3] * a + canvas[y0:y1, x0:x1, :3] * (1 - a)
    canvas[y0:y1, x0:x1, 3:4] = a + canvas[y0:y1, x0:x1, 3:4] * (1 - a)

# unified winter grade: desaturate, cool split-tone
rgb = canvas[..., :3]; A = canvas[..., 3]
lum = (rgb * [.3, .59, .11]).sum(2, keepdims=True)
rgb = lum + (rgb - lum) * 0.72
sh = (1 - lum) ** 2
rgb = rgb * (1 - .25 * sh) + np.array([.42, .22, .75]) * .25 * sh     # purple shadows
hi = lum ** 3
rgb = rgb * (1 - .12 * hi) + np.array([.85, .93, 1.0]) * .12 * hi    # icy highlights
rgb = np.clip((rgb - .5) * 1.1 + .5, 0, 1)
# bottom fade
yy = np.arange(CH)[:, None]
fade = np.clip((P.get('fade_end', 820) * U - yy) / (P.get('fade_len', 240) * U), 0, 1)
A = A * fade
out = np.dstack([rgb, A])
Image.fromarray((out * 255).astype(np.uint8)).save(K + 'group.png')
bg = Image.new('RGBA', (CW, CH), (20, 120, 20, 255)); bg.alpha_composite(Image.open(K + 'group.png'))
bg.convert('RGB').resize((CW // 4, CH // 4)).save(K + 'chk_group.png')
