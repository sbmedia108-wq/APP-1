"""Five-man group: every wrestler placed by measured face box -> same face size, same chest cut line."""
import numpy as np, json, sys
from PIL import Image
K = '/tmp/claude-0/s/014316874707/scratchpad/kwe/'
U = 2
# name: rgb file, alpha file, rgb pixel multiplier vs original, face box (x, y, size) in ORIGINAL px
SRC = {
    'archie':  ('archie_x4.png', 'archie_cut.png', 4, (186, 79, 78)),
    'bruiser': ('bruiser_x4.png', 'bruiser_cut.png', 4, (127, 40, 95)),
    'kelly':   ('kelly_x4.png', 'kelly_cut.png', 4, (188, 64, 97)),
    'jack':    ('jack2.jpg', 'jack2_cut.png', 1, (398, 168, 279)),
    'karl':    ('karl2.jpg', 'karl2_cut.png', 1, (495, 118, 238)),
}
P = json.loads(open(K + 'place2.json').read() if len(sys.argv) < 2 else sys.argv[1])
CW, CH = P['cw'] * U, P['ch'] * U
canvas = np.zeros((CH, CW, 4), np.float32)
for n in P['order']:
    rgbf, af, mul, (fx, fy, fs) = SRC[n]
    cx, top, F = P['fig'][n]                       # target face centre x, face top y, face size (units)
    s_orig = F / fs                                # units per original px
    rgb = Image.open(K + rgbf).convert('RGB'); a = Image.open(K + af).getchannel('A').resize(rgb.size, Image.BICUBIC)
    im = rgb.copy(); im.putalpha(a)
    s_px = s_orig * U / mul
    im = im.resize((round(im.width * s_px), round(im.height * s_px)), Image.LANCZOS)
    L = round((cx - (fx + fs / 2) * s_orig) * U); T = round((top - fy * s_orig) * U)
    f = np.asarray(im, np.float32) / 255
    h, w = f.shape[:2]
    x0, y0 = max(0, L), max(0, T); x1, y1 = min(CW, L + w), min(CH, T + h)
    f = f[y0 - T:y1 - T, x0 - L:x1 - L]; al = f[..., 3:4]
    canvas[y0:y1, x0:x1, :3] = f[..., :3] * al + canvas[y0:y1, x0:x1, :3] * (1 - al)
    canvas[y0:y1, x0:x1, 3:4] = al + canvas[y0:y1, x0:x1, 3:4] * (1 - al)
    print(n, 'L,T,w,h (units)', L / U, T / U, w / U, h / U)
# unified winter grade
rgb = canvas[..., :3]; A = canvas[..., 3]
lum = (rgb * [.3, .59, .11]).sum(2, keepdims=True)
rgb = lum + (rgb - lum) * 0.72
sh = (1 - lum) ** 2
rgb = rgb * (1 - .25 * sh) + np.array([.42, .22, .75]) * .25 * sh
hi = lum ** 3
rgb = rgb * (1 - .12 * hi) + np.array([.85, .93, 1.0]) * .12 * hi
rgb = np.clip((rgb - .5) * 1.1 + .5, 0, 1)
yy = np.arange(CH)[:, None] / U
A = A * np.clip((P['fade_end'] - yy) / P['fade_len'], 0, 1)
Image.fromarray((np.dstack([rgb, A]) * 255).astype(np.uint8)).save(K + 'group5.png')
bg = Image.new('RGBA', (CW, CH), (20, 20, 30, 255)); bg.alpha_composite(Image.open(K + 'group5.png'))
bg = bg.convert('RGB'); bg.resize((CW // 4, CH // 4)).save(K + 'chk_group5.png')
