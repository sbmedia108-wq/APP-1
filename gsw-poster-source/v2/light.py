import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
rng = np.random.default_rng(7)
W, H = 2160, 2700
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def noise(scale, octaves=5):
    out = np.zeros((H, W), np.float32); amp = 1; tot = 0
    for o in range(octaves):
        s = max(2, int(scale / 2**o))
        n = rng.random((H // s + 2, W // s + 2)).astype(np.float32)
        n = np.array(Image.fromarray(n).resize((W + s, H + s), Image.BICUBIC))[:H, :W]
        out += n * amp; tot += amp; amp *= 0.5
    return out / tot

def screen(a, b): return 1 - (1 - a) * (1 - b)
def col(c): return np.array(c, np.float32) / 255

# ---------- wrestlers layer ----------
WX, WY, WW = 10, 570, 2140            # placement at 2x
import cv2
w0 = np.array(Image.open('w_fixed.png').convert('RGBA'))
w0[..., :3] = cv2.fastNlMeansDenoisingColored(np.ascontiguousarray(w0[..., :3]), None, 5, 5, 5, 15)
w0[..., 3] = np.minimum(w0[..., 3], nd.grey_erosion(w0[..., 3], size=(3, 3)))
w = Image.fromarray(w0)
scale = WW / w.width
w = w.resize((WW, round(w.height * scale)), Image.LANCZOS)
w = w.filter(ImageFilter.UnsharpMask(radius=1.6, percent=40, threshold=3))
F = np.array(w).astype(np.float32) / 255
fh = F.shape[0]
rgb, A = F[..., :3], F[..., 3]
# bottom fade (feet are cut off in the source)
fade = np.clip((fh - np.arange(fh)) / 320, 0, 1)[:, None]
A = A * fade
# grade: gentle S-curve + saturation trim
lum = rgb.mean(2, keepdims=True)
rgb = lum + (rgb - lum) * 0.92
rgb = np.clip((rgb - 0.5) * 1.12 + 0.5, 0, 1)
rgb = rgb ** 1.08
# lateral split light: red key from left, electric blue from right
ly, lx = np.mgrid[0:fh, 0:WW].astype(np.float32)
t = np.clip((lx / WW - 0.30) / 0.40, 0, 1)[..., None]
tint = col((255, 70, 70)) * (1 - t) + col((70, 160, 255)) * t
shadow = (1 - lum) ** 2
rgb = rgb * (1 - 0.22 * shadow) + tint * 0.22 * shadow
# top-down falloff: lit from above, darker toward the floor
rgb *= (1.04 - 0.38 * np.clip(ly / fh, 0, 1) ** 1.6)[..., None]
# rim light from alpha edges
Ab = nd.gaussian_filter(A, 7)
rim = np.clip(A * (1 - Ab) * 3.2, 0, 1)
rim = nd.gaussian_filter(rim, 1.8)[..., None]
rimc = col((255, 90, 80)) * (1 - t) + col((110, 200, 255)) * t
rgb = screen(rgb, rimc * rim * 0.7)
rgb = np.clip(rgb, 0, 1)
fg = np.zeros((H, W, 4), np.float32)
fg[WY:WY + fh, WX:WX + WW, :3] = rgb
fg[WY:WY + fh, WX:WX + WW, 3] = A
Image.fromarray((fg * 255).astype(np.uint8)).save('L_fg.png')

# ---------- background ----------
bg = np.zeros((H, W, 3), np.float32)
g = (yy / H)[..., None]
bg += col((10, 6, 14)) * (1 - g) + col((4, 3, 6)) * g
haze = noise(420)
# central red stage glow
d = ((xx - W * .5) / 1150) ** 2 + ((yy - 1320) / 900) ** 2
bg = screen(bg, col((170, 14, 30)) * (np.exp(-d * 2.2) * 0.75)[..., None])
# side colour washes (red left, blue right)
dl = ((xx - 0) / 900) ** 2 + ((yy - 1200) / 1100) ** 2
dr = ((xx - W) / 900) ** 2 + ((yy - 1200) / 1100) ** 2
bg = screen(bg, col((200, 20, 40)) * (np.exp(-dl * 2) * 0.45)[..., None])
bg = screen(bg, col((20, 90, 220)) * (np.exp(-dr * 2) * 0.50)[..., None])
# spotlight beams from the rig
beams = np.zeros((H, W), np.float32)
for sx, tx, wdt, k in [(260, 760, .10, .55), (760, 980, .07, .45), (1080, 1080, .09, .65),
                       (1400, 1180, .07, .45), (1900, 1420, .10, .55)]:
    sy, ty = -150, 1500
    vx, vy = tx - sx, ty - sy; L = np.hypot(vx, vy); vx /= L; vy /= L
    px, py = xx - sx, yy - sy
    along = px * vx + py * vy
    perp = np.abs(-px * vy + py * vx)
    cone = np.exp(-(perp / (np.maximum(along, 1) * wdt)) ** 2) * (along > 0)
    beams += cone * k * np.clip(1.15 - along / 2600, 0, 1)
beams *= (0.55 + 0.9 * haze)
bg = screen(bg, col((235, 230, 255)) * (beams * 0.42)[..., None])
# atmospheric haze
smoke = np.clip((noise(600) - 0.42) * 2.2, 0, 1)
bg = screen(bg, col((120, 60, 90)) * (smoke * 0.16)[..., None])
# rig light sources (flares at top)
for sx in [260, 760, 1080, 1400, 1900]:
    d = ((xx - sx) ** 2 + (yy + 40) ** 2)
    bg = screen(bg, col((255, 245, 235)) * (np.exp(-d / 9000) * 0.9 + np.exp(-d / 90000) * 0.25)[..., None])
# backlight halo behind the group, from their silhouette
halo = np.zeros((H, W), np.float32); halo[WY:WY + fh, WX:WX + WW] = A
halo = nd.gaussian_filter(halo, 38)
hx = (xx / W)[..., None]
hc = col((255, 50, 60)) * (1 - np.clip((hx - .3) / .4, 0, 1)) + col((60, 140, 255)) * np.clip((hx - .3) / .4, 0, 1)
bg = screen(bg, hc * (halo * 0.5)[..., None])
# embers / sparks
emb = np.zeros((H, W, 3), np.float32)
for _ in range(420):
    x = rng.uniform(0, W); y = H * (0.25 + 0.75 * rng.random() ** 0.6)
    r = rng.choice([1.2, 1.8, 2.6, 4], p=[.45, .3, .17, .08])
    c = col((255, rng.uniform(110, 200), rng.uniform(30, 70)))
    x0, x1, y0, y1 = int(max(0, x - 30)), int(min(W, x + 30)), int(max(0, y - 30)), int(min(H, y + 30))
    dd = (xx[y0:y1, x0:x1] - x) ** 2 + (yy[y0:y1, x0:x1] - y) ** 2
    emb[y0:y1, x0:x1] += c * (np.exp(-dd / (r * r)) + 0.25 * np.exp(-dd / (r * r * 16)))[..., None] * rng.uniform(.4, 1)
for _ in range(26):  # soft bokeh
    x = rng.uniform(0, W); y = rng.uniform(H * .15, H * .9); r = rng.uniform(25, 70)
    dd = (xx - x) ** 2 + (yy - y) ** 2
    c = col((255, 120, 70)) if x < W / 2 else col((90, 160, 255))
    emb += c * (np.clip(1 - np.sqrt(dd) / r, 0, 1) ** 0.6 * 0.07)[..., None]
bg = screen(bg, np.clip(emb, 0, 1))
# vignette
v = ((xx - W / 2) / (W * .75)) ** 2 + ((yy - H * .45) / (H * .7)) ** 2
bg *= np.clip(1.15 - v * 0.75, 0.25, 1)[..., None]
Image.fromarray((np.clip(bg, 0, 1) * 255).astype(np.uint8)).save('L_bg.png')

# ---------- foreground fog + sparks over the lower bodies ----------
fog = np.zeros((H, W, 4), np.float32)
n = noise(380)
band = np.clip((yy - 1700) / 450, 0, 1) ** 1.3
fa = np.clip(band * (0.55 + 0.6 * n), 0, 1) * 0.92
fogc = col((14, 8, 14)) * (1 - band[..., None] * 0) + 0
fog[..., :3] = fogc
fog[..., 3] = fa
Image.fromarray((fog * 255).astype(np.uint8)).save('L_fog.png')
emb2 = np.clip(emb * 1.4, 0, 1); ea = emb2.max(2) * (yy > 1450) * (yy < 1930)
Image.fromarray((np.dstack([emb2, ea]) * 255).astype(np.uint8)).save('L_sparks.png')
print('done', fh)
