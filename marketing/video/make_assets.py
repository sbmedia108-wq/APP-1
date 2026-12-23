"""Fence panels (old and new) built board by board from the real timber photo, plus cleaned cut-outs."""
import random, pathlib, numpy as np
from PIL import Image, ImageEnhance, ImageFilter, ImageDraw, ImageChops
here = pathlib.Path(__file__).parent; src = here.parent / "graphics/assets"; out = here / "assets"
T = Image.open(src / "real-fence.jpg").convert("RGB")
BOARDS = [(49,122),(128,204),(208,284),(290,366),(402,480),(500,560),(566,640),(648,720),(896,972),(976,1050),(1058,1134)]
CLEAN = [1,2,3,4,5,6,8,9,10]

def board(i, w, h, rng):
    a, b = BOARDS[i]
    im = T.crop((a, 78, b, 548))
    if rng.random() < .5: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if rng.random() < .5: im = im.transpose(Image.FLIP_TOP_BOTTOM)
    im = im.resize((w, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 90, 2))
    # rounded edges: light left, dark right
    x = np.linspace(0, 1, w)[None, :, None]
    sh = 1 + .10 * np.exp(-((x - .12) / .10) ** 2) - .50 * np.exp(-((1 - x) / .045) ** 2) - .28 * np.exp(-(x / .03) ** 2)
    return Image.fromarray(np.clip(np.asarray(im) * sh, 0, 255).astype("uint8"))

def panel(W, H, old, seed, missing=()):
    rng = random.Random(seed); n = 6; bw = W / n
    P = Image.new("RGBA", (W, H), (0,0,0,0))
    def rail(y, h):
        r = T.crop((130, 566, 690, 616)).resize((W, h), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 80, 2))
        yy = np.linspace(0, 1, h)[:, None, None]
        r = np.clip(np.asarray(r) * (1.08 - .5 * yy ** 3), 0, 255).astype("uint8")
        s = Image.new("RGBA", (W, h + 26), (0,0,0,0)); ImageDraw.Draw(s).rectangle((0, 12, W, h + 8), fill=(20,8,0,150))
        s = s.filter(ImageFilter.GaussianBlur(7)); s.paste(Image.fromarray(r), (0, 0)); P.alpha_composite(s, (0, min(y, H - h - 26)))
    for k in range(n):
        if k in missing: continue
        w = int(bw) - (6 if old else 1); b = board(rng.choice(CLEAN), w, H, rng).convert("RGBA")
        m = Image.new("L", (w, H), 0); d = ImageDraw.Draw(m)
        if old:
            t = rng.choice([0, 8, 16, 60, 110]); pts = [(0, t + rng.randint(0, 40))]
            for q in range(1, 6): pts.append((w * q / 5, t + rng.randint(0, 46 if t > 20 else 8)))
            d.polygon(pts + [(w, H - rng.randint(0, 22)), (0, H - rng.randint(0, 22))], fill=255)
        else: d.rectangle((0, 14, w, H), fill=255)
        b.putalpha(m)
        if old: b = b.rotate(rng.uniform(-1.6, 1.6), Image.BICUBIC)
        P.alpha_composite(b, (int(k * bw) + (3 if old else 0), 0))
    rh = int(H * .085)
    for f in ((.14, .74) if H < 1000 else (.10, .48, .84)): rail(int(H * f), rh)
    if not old: rail(0, int(H * .045))
    rgb, al = P.convert("RGB"), P.split()[3]
    if old:
        rgb = ImageEnhance.Color(rgb).enhance(.30); rgb = ImageEnhance.Brightness(rgb).enhance(.62)
        a = np.asarray(rgb).astype(float); yy = np.linspace(0, 1, H)[:, None]
        nz = np.asarray(Image.fromarray((np.random.default_rng(seed).random((H // 24 + 1, W // 24 + 1)) * 255).astype("uint8")).resize((W, H), Image.BICUBIC)) / 255.
        moss = np.clip((yy - .55) * 1.6 + (nz - .5) * .9, 0, .75)[..., None]
        a = a * (1 - moss) + np.array([62, 84, 44]) * (.55 + a.mean(2, keepdims=True) / 230) * moss
        rgb = Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
    else:
        rgb = ImageEnhance.Color(rgb).enhance(1.12)
    rgb.putalpha(al); return rgb

for s, miss in ((1, ()), (2, ()), (3, ())): panel(720, 900, True, s, miss).save(out / f"old{s}.png")
panel(720, 900, True, 2, (1,)).save(out / "old2gap.png")
b = panel(720, 900, True, 2); b.crop((120, 0, 240, 900)).save(out / "plank.png")
for s in (4, 5, 6): panel(720, 900, False, s).save(out / f"new{s-3}.png")
for s in (4, 5, 6): panel(720, 1300, False, s).save(out / f"tall{s-3}.png")

# cut-outs: harden soft fringe, wipe leftover wall behind the neck
def clean(n, boxes):
    im = Image.open(src / f"me-{n}.png").convert("RGBA"); a = np.asarray(im).copy()
    al = a[..., 3].astype(float)
    for x0, y0, x1, y1 in boxes: al[y0:y1, x0:x1] = 0
    al = np.clip((al - 70) / 150, 0, 1) * 255
    m = Image.fromarray(al.astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    im.putalpha(m); im.save(out / f"me-{n}.png")
clean("nailgun", [(652,168,700,206),(672,60,700,170)])
clean("level", [(556,160,600,200),(572,60,600,170)])
Image.open(src / "sb-media.png").save(out / "sb-media.png")
print("ok")
