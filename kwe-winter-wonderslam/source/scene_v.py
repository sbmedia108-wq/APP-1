"""Winter arena scene: renders bg / lit-group / front (fog+snow) layers for any canvas size.
usage: python3 scene.py OUTPREFIX W H GX GY GW [seed]
GX,GY = top-left of the group, GW = group width (px)."""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
K = '/tmp/claude-0/s/014316874707/scratchpad/kwe/'
out, W, H, GX, GY, GW = sys.argv[1], *map(int, sys.argv[2:7])
seed = int(sys.argv[7]) if len(sys.argv) > 7 else 3
rng = np.random.default_rng(seed)
S = min(W, H) / 1080.0               # scale factor for sizes
f32 = np.float32
yy, xx = np.mgrid[0:H, 0:W].astype(f32)

def noise(scale, octaves=4):
    o = np.zeros((H, W), f32); amp = 1; tot = 0
    for _ in range(octaves):
        s = max(2, int(scale)); n = rng.random((H // s + 2, W // s + 2)).astype(f32)
        o += np.asarray(Image.fromarray(n).resize((W + s, H + s), Image.BICUBIC), f32)[:H, :W] * amp
        tot += amp; amp *= .5; scale /= 2
    return o / tot
def screen(a, b): return 1 - (1 - a) * (1 - b)
def C(*c): return np.array(c, f32) / 255
import os, json
TH = {
 'winter': dict(ice=(120,210,255), vio=(180,110,255), top=(26,12,52), bot=(6,5,16), glow=(120,50,220), au1=(110,220,255), au2=(190,110,255), beam=(225,230,255), crys=(200,225,255), d1=(206,222,255), d2=(122,112,205), d3=(44,32,92), d4=(11,9,24), mist=(205,200,250), frost=(205,225,255), aamp=1.0),
 'frost':  dict(ice=(140,235,255), vio=(80,160,255), top=(6,26,48), bot=(2,7,15), glow=(30,130,220), au1=(90,245,220), au2=(110,170,255), beam=(225,245,255), crys=(200,240,255), d1=(214,236,255), d2=(104,150,205), d3=(22,50,86), d4=(4,11,22), mist=(200,230,250), frost=(215,240,255), aamp=1.0),
 'fire':   dict(ice=(130,215,255), vio=(255,110,50), top=(44,8,16), bot=(8,3,6), glow=(210,40,40), au1=(110,215,255), au2=(255,95,55), beam=(255,236,225), crys=(255,225,215), d1=(232,226,240), d2=(150,92,128), d3=(64,18,32), d4=(13,4,8), mist=(240,210,220), frost=(225,232,255), aamp=.9),
 'gold':   dict(ice=(255,222,150), vio=(255,175,80), top=(26,20,10), bot=(4,4,4), glow=(170,115,30), au1=(255,215,130), au2=(230,165,70), beam=(255,240,210), crys=(255,236,200), d1=(240,236,226), d2=(160,140,110), d3=(48,38,24), d4=(8,7,5), mist=(236,228,210), frost=(245,236,215), aamp=.55),
}[os.environ.get('THEME', 'winter')]
T = {k: (C(*v) if isinstance(v, tuple) else v) for k, v in TH.items()}
ICE, VIO = T['ice'], T['vio']

# ---- group: load, place, light
g = Image.open(K + 'group_c.png')
g = g.resize((GW, round(g.height * GW / g.width)), Image.LANCZOS)
G = np.asarray(g, f32) / 255; gh = G.shape[0]
rgb, A = G[..., :3].copy(), G[..., 3].copy()
lx = np.arange(GW, dtype=f32)[None, :, None] / GW
t = np.clip((lx - .25) / .5, 0, 1)
side = ICE * (1 - t) + VIO * t
lum = rgb.mean(2, keepdims=True)
rgb *= (1.02 - .30 * (np.arange(gh, dtype=f32)[:, None, None] / gh) ** 1.5)
r = 6 * GW / 2400
Ab = nd.gaussian_filter(A, r)
rim = nd.gaussian_filter(np.clip(A * (1 - Ab) * 3.0, 0, 1), r * .25)[..., None]
vf = np.clip(1.0 - 1.1 * (np.arange(gh, dtype=f32)[:, None, None] / gh - .25), .15, 1)
rgb = np.clip(screen(rgb, side * rim * .7 * vf), 0, 1)
fg = np.zeros((H, W, 4), f32)
y0, y1 = max(0, GY), min(H, GY + gh); x0, x1 = max(0, GX), min(W, GX + GW)
fg[y0:y1, x0:x1, :3] = rgb[y0 - GY:y1 - GY, x0 - GX:x1 - GX]
fg[y0:y1, x0:x1, 3] = A[y0 - GY:y1 - GY, x0 - GX:x1 - GX]
Image.fromarray((fg * 255).astype(np.uint8)).save(out + '_fg.png')
Af = fg[..., 3].copy(); halo = nd.gaussian_filter(Af ** 4, 26 * S); del fg, G, rgb

# ---- background
gy = (yy / H)[..., None]
bg = T['top'] * (1 - gy) + T['bot'] * gy
cx, cy = GX + GW / 2, GY + gh * .42
d = ((xx - cx) / (W * .62)) ** 2 + ((yy - cy) / (H * .45)) ** 2
bg = screen(bg, T['glow'] * (np.exp(-d * 2.4) * .55)[..., None])
# aurora ribbons across the upper third
n1 = noise(380 * S)
for k, (col, amp, yc) in enumerate([(T['au1'], .30 * T['aamp'], .16), (T['au2'], .34 * T['aamp'], .26)]):
    wave = yc * H + np.sin(xx / W * 6.0 + k * 1.7) * H * .045 + (n1 - .5) * H * .10
    band = np.exp(-((yy - wave) / (H * .055)) ** 2) * np.clip(1 - np.abs(yy - wave) / (H * .25), 0, 1)
    streak = .55 + .9 * noise(90 * S, 3)
    bg = screen(bg, col * (band * streak * amp)[..., None])
# spotlight beams
beams = np.zeros((H, W), f32)
for fx, tx, wd, k in [(.12, .38, .09, .5), (.36, .47, .06, .4), (.5, .5, .08, .55), (.64, .53, .06, .4), (.88, .62, .09, .5)]:
    sx, sy, tx_, ty = fx * W, -.05 * H, tx * W, .75 * H
    vx, vy = tx_ - sx, ty - sy; L = np.hypot(vx, vy); vx /= L; vy /= L
    px, py = xx - sx, yy - sy; al = px * vx + py * vy; pe = np.abs(-px * vy + py * vx)
    beams += np.exp(-(pe / (np.maximum(al, 1) * wd)) ** 2) * (al > 0) * k * np.clip(1.1 - al / (H * 1.1), 0, 1)
beams *= .5 + .8 * noise(300 * S, 3)
bg = screen(bg, T['beam'] * (beams * .30)[..., None])
# halo behind the group
hx = np.clip((xx / W - .3) / .4, 0, 1)[..., None]
bg = screen(bg, (ICE * (1 - hx) + VIO * hx) * (halo * .42)[..., None])
# distant snow (small, sharp)
def flakes(n, rmin, rmax, alpha, blur_k, ymin=0.0, avoid=False):
    lay = np.zeros((H, W), f32)
    for _ in range(n):
        x, y = rng.uniform(0, W), rng.uniform(ymin * H, H); rr = rng.uniform(rmin, rmax) * S
        if avoid and Af[max(0, int(y) - int(rr * 6)):int(y) + int(rr * 6) + 1, max(0, int(x) - int(rr * 6)):int(x) + int(rr * 6) + 1].max() > .02: continue
        R = int(rr * 4 + 3); xa, xb, ya, yb = int(max(0, x - R)), int(min(W, x + R)), int(max(0, y - R)), int(min(H, y + R))
        if xa >= xb or ya >= yb: continue
        dd = np.sqrt((xx[ya:yb, xa:xb] - x) ** 2 + (yy[ya:yb, xa:xb] - y) ** 2)
        lay[ya:yb, xa:xb] = np.maximum(lay[ya:yb, xa:xb], np.clip((rr - dd) / max(1, rr * blur_k), 0, 1) * rng.uniform(.5, 1) * alpha)
    return lay
far = flakes(int(1000 * (W * H) / (1080 * 1350)), .8, 2.4, .85, .5)
bg = screen(bg, C(235, 242, 255) * far[..., None])
import math
from PIL import ImageDraw as _D
cf = Image.new('L', (W, H), 0); cd = _D.Draw(cf)
for _ in range(int(9 * (W * H) / (1080 * 1350)) + 3):
    cx_, cy_ = rng.uniform(0, W), rng.uniform(0, H * .85); R = rng.uniform(30, 120) * S; rot = rng.uniform(0, math.pi / 3)
    lw = max(1, int(R * .06)); val = int(rng.uniform(120, 230))
    for k in range(6):
        a = rot + k * math.pi / 3; ex, ey = cx_ + R * math.cos(a), cy_ + R * math.sin(a)
        cd.line([(cx_, cy_), (ex, ey)], fill=val, width=lw)
        for fr, bl in [(.45, .32), (.7, .22)]:
            bx, by = cx_ + R * fr * math.cos(a), cy_ + R * fr * math.sin(a)
            for sgn in (-1, 1):
                b = a + sgn * math.pi / 4
                cd.line([(bx, by), (bx + R * bl * math.cos(b), by + R * bl * math.sin(b))], fill=val, width=lw)
cf = np.asarray(cf.filter(ImageFilter.GaussianBlur(1.2 * S)), f32) / 255
bg = screen(bg, T['crys'] * (cf * .20)[..., None])
v = ((xx - W / 2) / (W * .8)) ** 2 + ((yy - H * .45) / (H * .75)) ** 2
bg *= np.clip(1.12 - v * .7, .3, 1)[..., None]
Image.fromarray((np.clip(bg, 0, 1) * 255).astype(np.uint8)).save(out + '_bg.png'); del bg, beams

# ---- front: snowdrift, mist, frost corners, near snow, icicles
from PIL import ImageDraw
front = np.zeros((H, W, 4), f32)
xs = np.arange(W, dtype=f32)
base = GY + gh * .80
yd = np.full(W, base, f32)
cxs = np.linspace(-.1, 1.1, 9) * W + rng.uniform(-.04, .04, 9) * W
for c_ in cxs:
    hgt = rng.uniform(.03, .075) * gh; wid = rng.uniform(.07, .14) * W
    yd = np.minimum(yd, base - hgt * np.exp(-((xs - c_) / wid) ** 2) + .035 * gh)
yd = nd.gaussian_filter1d(yd, 6 * S)
dpx = (yy - yd[None, :])
inside = np.clip(dpx / (1.5 * S), 0, 1)
stops = [(0, C(246, 251, 255)), (9 * S, T['d1']), (.055 * gh, T['d2']), (.15 * gh, T['d3']), (.34 * gh, T['d4'])]
col = np.zeros((H, W, 3), f32) + stops[-1][1]
for (p0, c0), (p1, c1) in reversed(list(zip(stops[:-1], stops[1:]))):
    t_ = np.clip((dpx - p0) / (p1 - p0), 0, 1)[..., None]
    m_ = (dpx < p1)[..., None]
    col = np.where(m_, c0 * (1 - t_) + c1 * t_, col)
tex = (noise(22 * S, 3) - .5)[..., None] * .08 * np.clip(1 - dpx / (.3 * gh), 0, 1)[..., None]
front[..., :3] = np.clip(col + tex, 0, 1)
front[..., 3] = inside
# soft mist just above the crest, hides the figures' fade line
mist = np.exp(-((dpx + gh * .025) / (gh * .045)) ** 2) * (dpx < 0) * (.5 + .4 * noise(140 * S, 3))
mc = T['mist']
a0 = front[..., 3:4]; ma = (mist * .55)[..., None]
front[..., :3] = (front[..., :3] * a0 * (1 - ma) + mc * ma) / np.maximum(a0 * (1 - ma) + ma, 1e-4)
front[..., 3:4] = a0 * (1 - ma) + ma
# glints along the drift crest
for _ in range(int(60 * W / 1080)):
    x = rng.uniform(0, W); y = yd[min(W - 1, int(x))] + rng.uniform(1, 10) * S; r = rng.uniform(1.5, 3.5) * S
    R = int(r * 5); xa, xb, ya, yb = int(max(0, x - R)), int(min(W, x + R)), int(max(0, y - R)), int(min(H, y + R))
    if xa >= xb or ya >= yb: continue
    gx, gyy = xx[ya:yb, xa:xb] - x, yy[ya:yb, xa:xb] - y
    star = np.exp(-(gx ** 2 + gyy ** 2) / (r * r)) + .5 * np.exp(-(gyy / (r * .25)) ** 2) * np.exp(-(gx / (r * 4)) ** 2) + .5 * np.exp(-(gx / (r * .25)) ** 2) * np.exp(-(gyy / (r * 4)) ** 2)
    front[ya:yb, xa:xb, :3] = np.maximum(front[ya:yb, xa:xb, :3], np.clip(star, 0, 1)[..., None])
    front[ya:yb, xa:xb, 3] = np.maximum(front[ya:yb, xa:xb, 3], np.clip(star, 0, 1))
# frosted corners: soft icy glow
dmin = np.minimum.reduce([np.hypot(xx, yy), np.hypot(W - xx, yy)])
cm = np.exp(-(dmin / (min(W, H) * .30)) ** 2) * .22
fc = T['frost']
a0 = front[..., 3:4]; fa3 = cm[..., None]
front[..., :3] = (front[..., :3] * a0 * (1 - fa3) + fc * fa3) / np.maximum(a0 * (1 - fa3) + fa3, 1e-4)
front[..., 3:4] = a0 * (1 - fa3) + fa3
# near, soft snow (kept off the wrestlers)
near = flakes(int(110 * (W * H) / (1080 * 1350)), 3, 7.5, .6, 1.0, avoid=True)
nr = near[..., None]
front[..., :3] = front[..., :3] * (1 - nr) + C(244, 248, 255) * nr
front[..., 3] = np.maximum(front[..., 3], near)
# icicles + snow cap along the top edge (drawn at 2x for clean edges)
SS = 2; ice = Image.new('RGBA', (W * SS, int(130 * S) * SS), (0, 0, 0, 0)); dr = ImageDraw.Draw(ice)
cap = int(15 * S * SS); x = -5.0
while x < W * SS:
    w_ = rng.uniform(9, 26) * S * SS; ln = (rng.uniform(32, 58) if rng.random() < .3 else rng.uniform(10, 30)) * S * SS
    tipx = x + w_ * rng.uniform(.35, .65)
    for k in range(8):  # layered for a soft gradient from root to tip
        f = k / 8; a = int(235 - 140 * f)
        yt = cap + ln * (1 - f * .02) ; ww = w_ * (1 - f * .9) / 2
        dr.polygon([(tipx - ww, cap - 2), (tipx + ww, cap - 2), (tipx, cap + ln * (1 - f * .05))], fill=(226, 240, 255, int(60 + 22 * k)))
    x += w_ * rng.uniform(.7, 1.15)
pts = [(0, 0)] + [(i * 30 * S * SS, cap + rng.uniform(-4, 4) * S * SS) for i in range(int(W / (30 * S)) + 2)] + [(W * SS, 0)]
dr.polygon(pts, fill=(246, 251, 255, 255))
ice = ice.resize((W, ice.height // SS), Image.LANCZOS)
I = np.asarray(ice, f32) / 255; ih = I.shape[0]
a0 = front[:ih, :, 3:4]; ia = I[..., 3:4]
front[:ih, :, :3] = (front[:ih, :, :3] * a0 * (1 - ia) + I[..., :3] * ia) / np.maximum(a0 * (1 - ia) + ia, 1e-4)
front[:ih, :, 3:4] = a0 * (1 - ia) + ia
Image.fromarray((np.clip(front, 0, 1) * 255).astype(np.uint8)).save(out + '_front.png')
print('scene ok', W, H, 'group h', gh, 'drift', int(GY + gh * .785))
