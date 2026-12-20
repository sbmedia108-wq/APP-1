"""Christmas Carnage scene: bg / fg (lit wrestlers) / front (snow+embers). 1920x1080, S=1."""
import numpy as np, math, os, json
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
W, H = 1920, 1080; f32 = np.float32; rng = np.random.default_rng(int(os.environ.get('SEED', 5)))
yy, xx = np.mgrid[0:H, 0:W].astype(f32)
def C(*c): return np.array(c, f32) / 255
def screen(a, b): return 1 - (1 - a) * (1 - b)
def noise(scale, oct=4):
    o = np.zeros((H, W), f32); amp = 1; tot = 0
    for _ in range(oct):
        s = max(2, int(scale)); n = rng.random((H // s + 2, W // s + 2)).astype(f32)
        o += np.asarray(Image.fromarray(n).resize((W + s, H + s), Image.BICUBIC), f32)[:H, :W] * amp; tot += amp; amp *= .5; scale /= 2
    return o / tot
TH = {
 'crimson': dict(core=(200, 14, 28), mid=(70, 4, 12), edge=(6, 2, 4), smoke=(255, 60, 50), rimL=(255, 190, 90), rimR=(255, 70, 60), spark=(255, 190, 80), snow=(255, 240, 235)),
 'frost':   dict(core=(30, 120, 210), mid=(8, 30, 70), edge=(2, 4, 12), smoke=(120, 200, 255), rimL=(200, 235, 255), rimR=(90, 180, 255), spark=(190, 230, 255), snow=(240, 250, 255)),
 'evergreen': dict(core=(18, 120, 60), mid=(4, 40, 22), edge=(2, 8, 5), smoke=(255, 70, 60), rimL=(255, 200, 100), rimR=(255, 80, 70), spark=(255, 200, 90), snow=(255, 250, 240)),
 'gold':    dict(core=(150, 100, 20), mid=(40, 26, 6), edge=(4, 3, 2), smoke=(255, 190, 90), rimL=(255, 220, 140), rimR=(255, 200, 110), spark=(255, 210, 120), snow=(255, 248, 230)),
}[os.environ.get('THEME', 'crimson')]
T = {k: C(*v) for k, v in TH.items()}; P = os.environ.get('OUT', 'cr')

# ---------- background
d = np.sqrt(((xx - W / 2) / (W * .62)) ** 2 + ((yy - H * .48) / (H * .75)) ** 2)[..., None]
bg = T['edge'] + (T['mid'] - T['edge']) * np.clip(1 - d * .9, 0, 1) ** 1.2
bg = screen(bg, T['core'] * (np.exp(-(d[..., 0] ** 2) * 3.2) * .85)[..., None])
# smoke
sm = noise(260, 5); sm2 = noise(120, 4)
smoke = np.clip((sm * .7 + sm2 * .5 - .45) * 2.2, 0, 1) * np.clip(1.1 - d[..., 0], 0, 1)
bg = screen(bg, T['smoke'] * (smoke * .30)[..., None])
# spotlight beams from top centre
beams = np.zeros((H, W), f32)
for fx, tx, wd, k in [(.30, .36, .07, .5), (.5, .5, .06, .45), (.70, .64, .07, .5), (.12, .30, .05, .3), (.88, .70, .05, .3)]:
    sx, sy, tx_, ty = fx * W, -.08 * H, tx * W, .9 * H
    vx, vy = tx_ - sx, ty - sy; L = math.hypot(vx, vy); vx /= L; vy /= L
    px, py = xx - sx, yy - sy; al = px * vx + py * vy; pe = np.abs(-px * vy + py * vx)
    beams += np.exp(-(pe / (np.maximum(al, 1) * wd)) ** 2) * (al > 0) * k * np.clip(1.1 - al / (H * 1.2), 0, 1)
beams *= .5 + .8 * noise(200, 3)
bg = screen(bg, C(255, 245, 235) * (beams * .22)[..., None])
# claw-mark tears behind the centre (carnage)
cl = Image.new('L', (W, H), 0); cd = ImageDraw.Draw(cl)
for i in range(3):
    x0, y0 = 760 + i * 120, 120; x1, y1 = 640 + i * 120, 700
    pts = []
    for t in np.linspace(0, 1, 40):
        w_ = math.sin(t * math.pi) ** .7 * 26
        pts.append((x0 + (x1 - x0) * t + math.sin(t * 9 + i) * 4, y0 + (y1 - y0) * t, w_))
    for (ax, ay, aw), (bx, by, bw) in zip(pts, pts[1:]):
        cd.polygon([(ax - aw / 2, ay), (ax + aw / 2, ay), (bx + bw / 2, by), (bx - bw / 2, by)], fill=255)
clw = np.asarray(cl.filter(ImageFilter.GaussianBlur(1.2)), f32) / 255
clg = nd.gaussian_filter(clw, 18)
bg = bg * (1 - clw[..., None] * .75)
bg = screen(bg, T['smoke'] * (np.clip(clg * 2.2 - clw, 0, 1) * .55)[..., None])
# fine grunge + vignette
gr = noise(5, 2); g2 = noise(90, 3)
bg = bg * (1 - (np.clip((gr - .6) * 6, 0, 1) * np.clip((g2 - .45) * 3, 0, 1) * .45)[..., None])
v = ((xx - W / 2) / (W * .7)) ** 2 + ((yy - H * .45) / (H * .9)) ** 2; bg *= np.clip(1.15 - v * .75, .25, 1)[..., None]
# bottom darkening for the title zone
bg *= (1 - .55 * np.clip((yy - H * .62) / (H * .38), 0, 1) ** 1.3)[..., None]
Image.fromarray((np.clip(bg, 0, 1) * 255).astype(np.uint8)).save(P + '_bg.png')

# ---------- wrestlers
cfg = json.load(open('figs.json'))
fg = np.zeros((H, W, 4), f32)
for f in cfg:
    im = Image.open(f['file']); fx, fy, fs = f['face']; s = f['F'] / fs
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    G = np.asarray(im, f32) / 255; gh, gw = G.shape[:2]
    X0 = round(f['cx'] - (fx + fs / 2) * s); Y0 = round(f['top'] - fy * s)
    rgb, A = G[..., :3].copy(), G[..., 3].copy()
    # bottom fade (cut line in source px -> canvas rows)
    rows = (np.arange(gh, dtype=f32) / s)[:, None]
    A *= np.clip((f['cut'] - rows) / f['fade'], 0, 1)
    lum = rgb.mean(2, keepdims=True); rgb = np.clip((rgb - .5) * 1.15 + .5, 0, 1)
    rgb = lum + (rgb - lum) * .9
    rgb = rgb * (1 - .25 * (1 - lum) ** 2) + T['mid'] * 1.4 * .25 * (1 - lum) ** 2
    sd = f['side']; col = T['rimL'] if sd < 0 else T['rimR']
    Ab = nd.gaussian_filter(A, 3); rim = nd.gaussian_filter(np.clip(A * (1 - Ab) * 3, 0, 1), .8)
    gx = nd.sobel(Ab, 1); outer = np.clip(-sd * gx * 8, 0, 1); inner = np.clip(sd * gx * 8, 0, 1)
    vf = np.clip(1.1 - 1.0 * (np.arange(gh, dtype=f32) / gh)[:, None], .2, 1)
    rgb = screen(rgb, col * (rim * np.clip(outer * 1.5 + .2, 0, 1) * vf)[..., None])
    rgb = screen(rgb, C(255, 230, 220) * (rim * inner * vf * .6)[..., None])
    ya, yb, xa, xb = max(0, Y0), min(H, Y0 + gh), max(0, X0), min(W, X0 + gw); sl = (slice(ya - Y0, yb - Y0), slice(xa - X0, xb - X0))
    a_ = A[sl]; pr = fg[ya:yb, xa:xb]; na = a_ + pr[..., 3] * (1 - a_)
    pr[..., :3] = (rgb[sl] * a_[..., None] + pr[..., :3] * pr[..., 3:4] * (1 - a_[..., None])) / np.maximum(na[..., None], 1e-4); pr[..., 3] = na
Af = fg[..., 3]; sh = nd.gaussian_filter(Af, 10)
out = np.zeros((H, W, 4), f32); out[..., 3] = np.clip(sh * .7, 0, 1)
a = Af[..., None]; out[..., :3] = fg[..., :3] * a / np.maximum(a + out[..., 3:4] * (1 - a), 1e-4); out[..., 3] = Af + out[..., 3] * (1 - Af)
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(P + '_fg.png')

# ---------- front: snow + embers
fr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(fr)
sc = tuple(int(c * 255) for c in T['snow']); sp = tuple(int(c * 255) for c in T['spark'])
for _ in range(420):
    x, y = rng.uniform(0, W), rng.uniform(0, H); r = rng.choice([1, 1.4, 2, 2.6, 3.4], p=[.35, .3, .2, .1, .05])
    dr.ellipse([x - r, y - r, x + r, y + r], fill=sc + (int(rng.uniform(90, 220)),))
for _ in range(70):
    x, y = rng.uniform(0, W), rng.uniform(H * .35, H); r = rng.uniform(1, 2.4)
    dr.ellipse([x - r, y - r, x + r, y + r], fill=sp + (int(rng.uniform(120, 240)),))
blur = fr.filter(ImageFilter.GaussianBlur(.7))
big = Image.new('RGBA', (W, H), (0, 0, 0, 0)); db = ImageDraw.Draw(big)
for _ in range(16):
    x, y = rng.uniform(0, W), rng.uniform(0, H); r = rng.uniform(7, 14)
    db.ellipse([x - r, y - r, x + r, y + r], fill=sc + (int(rng.uniform(50, 110)),))
big = big.filter(ImageFilter.GaussianBlur(5)); blur.alpha_composite(big)
blur.save(P + '_front.png'); print('ok')
