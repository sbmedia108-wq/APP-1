"""Sculpts the giant and writes model/CookieGiant.glb plus src/server/GiantParts.luau.
Needs: pip install numpy scipy scikit-image trimesh fast-simplification. Run from the project folder."""
import numpy as np, trimesh, fast_simplification
from skimage.measure import marching_cubes

V = lambda *a: np.array(a, float)
length = lambda p: np.sqrt((p*p).sum(-1))

# ---------------------------------------------------------------- shape toolkit (distance fields)
def ball(p, c, r): return length(p-V(*c))-r
def egg(p, c, r):
    q = (p-V(*c))/V(*r); k = length(q); return (k-1)*min(r)*np.clip(k, .5, 1.5)**0
def limb(p, a, b, ra, rb):
    a, b = V(*a), V(*b); t = np.clip(((p-a)@(b-a))/((b-a)@(b-a)), 0, 1)
    return length(p-(a+t[..., None]*(b-a)))-(ra+(rb-ra)*t)
def blend(a, b, k):
    h = np.clip(.5+.5*(b-a)/k, 0, 1); return b+(a-b)*h-k*h*(1-h)
def carve(a, b, k): return -blend(-a, b, k)
def both(f): return lambda p: np.minimum(f(p, -1), f(p, 1))

def sculpt(f, lo, hi, step, faces):
    axes = [np.arange(l, h+step, step) for l, h in zip(lo, hi)]
    grid = np.stack(np.meshgrid(*axes, indexing='ij'), -1)
    d = np.concatenate([f(grid[i:i+8]) for i in range(0, len(axes[0]), 8)])
    v, t, _, _ = marching_cubes(d, 0, spacing=(step,)*3); v = v+V(*[a[0] for a in axes])
    if len(t) > faces: v, t = fast_simplification.simplify(v.astype('f4'), t.astype('i4'), target_count=faces)
    e = .4; v = v.astype(float)
    n = np.stack([f(v+V(*o))-f(v-V(*o)) for o in np.eye(3)*e], -1); n /= length(n)[:, None]+1e-9
    m = trimesh.Trimesh(v, t, process=False)
    if (m.face_normals*n[m.faces[:, 0]]).sum() < 0: m.faces = m.faces[:, ::-1]
    return trimesh.Trimesh(m.vertices, m.faces, vertex_normals=n, process=False)

# ---------------------------------------------------------------- the face
EYE, R = (22, 146, 40), 18
def smile(p):  # half-moon opening
    x, y = p[..., 0], p[..., 1]
    return np.maximum(np.hypot(x, y-111)-24, 27-np.hypot(x, y-131))
def head_solid(p):
    d = egg(p, (0, 137, 0), (57, 58, 54))
    for s in (-1, 1):
        d = blend(d, ball(p, (s*29, 112, 22), 27), 20)             # chubby cheeks
        d = blend(d, limb(p, (s*10, 169, 40), (s*36, 167, 32), 7, 5), 9)  # brow
        ear = carve(egg(p, (s*61, 134, -4), (10, 19, 14)), egg(p, (s*69, 135, 5), (8, 12, 9)), 4)
        d = blend(d, ear, 6)
        d = carve(d, ball(p, (s*22, 146, 58), 15), 8)              # eye sockets
    d = blend(d, ball(p, (0, 88, 24), 17), 16)                      # chin
    d = blend(d, egg(p, (0, 128, 59), (13, 11.5, 13.5)), 6)             # nose
    for s in (-1, 1): d = blend(d, ball(p, (s*10.5, 124, 56), 6), 5)
    return d
def head(p):
    d = head_solid(p)
    for s in (-1, 1):  # upper eyelids that stay when his eyes are open
        c = (s*EYE[0], EYE[1], EYE[2])
        rim = np.maximum(ball(p, c, R+2), EYE[1]+14.5-(p[..., 0]-s*EYE[0])**2*.012-p[..., 1])
        d = blend(d, rim, 3)
    for s in (-1, 1): d = blend(d, ball(p, (s*25, 113, 45), 4), 7)   # dimples at the ends of the smile
    return carve(d, np.maximum(np.maximum(smile(p), 28-p[..., 2]), -(d+16)), 2.5)
mouth = lambda p: np.maximum(np.maximum(head_solid(p)+10, smile(p)-2), 22-p[..., 2])
teeth = lambda p: np.maximum(np.maximum(np.abs(head_solid(p)+6)-3, smile(p)-1.5), 98+(p[..., 0]**2)*.012-p[..., 1])
tongue = lambda p: np.maximum(egg(p, (0, 86, 34), (14, 8, 15)), np.maximum(smile(p)-1, head_solid(p)+3))
cheek = both(lambda p, s: np.maximum(head_solid(p)-.7, ball(p, (s*40, 119, 38), 14)))
eye = lambda r: both(lambda p, s: ball(p, (s*EYE[0], EYE[1], EYE[2]), r))
def on_eye(r, angle, side, tilt=(0, 0)):
    def f(p, s=side):
        q = p-V(s*EYE[0], EYE[1], EYE[2]); aim = V(tilt[0]-s*.06, tilt[1], 1); aim /= np.linalg.norm(aim)
        return np.maximum(np.abs(length(q)-r)-.9, (np.cos(angle)-(q@aim)/(length(q)+1e-9))*r)
    return f
def lid(p, s): return np.maximum(ball(p, (s*EYE[0], EYE[1], EYE[2]), R+2.6), EYE[2]-4-p[..., 2])
def lash(p, s):
    q = p-V(s*EYE[0], EYE[1], EYE[2]); drop = -7-np.cos(q[..., 0]/11)*3
    return np.maximum(np.hypot(length(q)-(R+2.8), (q[..., 1]-drop)*.9)-1.5, 2-q[..., 2])
def brow(p, s): return blend(limb(p, (s*11, 172.5, 53.5), (s*25, 173.5, 50.5), 3.2, 4), limb(p, (s*25, 173.5, 50.5), (s*41, 165.5, 41), 4, 1.8), 3)

# ---------------------------------------------------------------- hair and hat
rng = np.random.default_rng(5)
locks = []
for a in np.linspace(0, 2*np.pi, 26, endpoint=False):
    front = np.sin(a) > .55  # his forehead stays clear so you can see his eyebrows
    if front: continue
    drop, r0, r1 = rng.uniform(24, 36), 51, 60
    b = a+rng.uniform(-.14, .14)
    locks.append(((np.cos(a)*r0, 172, np.sin(a)*r0*.93-3), (np.cos(b)*r1, 172-drop, np.sin(b)*r1*.93-3)))
def hair(p):
    d = np.full(p.shape[:-1], 1e3)
    for a, b in locks: d = blend(d, limb(p, a, b, 10, 2.6), 4)
    return d
def brim(p):
    a = np.arctan2(p[..., 2]+3, p[..., 0]); q = np.hypot(np.hypot(p[..., 0], (p[..., 2]+3)/.94)-47, (p[..., 1]-183-3*np.sin(a)))
    return q-10.5-1.3*np.sin(a*17)*np.cos(p[..., 1]*.45)-.8*np.sin(a*29+p[..., 1]*.6)
def fluff(p):
    q = p-V(83, 196, 4); n = q/(length(q)[..., None]+1e-9)
    return length(q)-15-1.5*np.sin(n[..., 0]*11+1)*np.sin(n[..., 1]*11)*np.sin(n[..., 2]*11+2)

def cap(stripes):  # a floppy tube along a curve, cut into stripes
    keys = np.array([[0, 179, -3, 50], [1, 200, -4, 48], [6, 216, -5, 42], [18, 231, -5, 34], [38, 243, -4, 24], [60, 240, -1, 16], [76, 224, 2, 10], [83, 204, 4, 6]], float)
    from scipy.interpolate import CubicSpline
    curve = CubicSpline(np.linspace(0, 1, len(keys)), keys); out = [[], []]
    for k in range(stripes):
        u = np.linspace(k/stripes, (k+1)/stripes, 9); w = np.linspace(0, 2*np.pi, 57)
        c = curve(u); tan = curve(u, 1)[:, :3]; tan /= length(tan)[:, None]
        side = np.cross(tan, V(0, 0, 1)); side /= length(side)[:, None]; up = np.cross(side, tan)
        swell = c[:, 3]*(1+.035*np.sin(np.linspace(0, np.pi, 9)))            # each stripe puffs out a little
        r = swell[:, None]*(1+.03*np.sin(5*w+u[:, None]*9)*(u[:, None]*2).clip(0, 1))
        v = c[:, None, :3]+r[..., None]*(np.cos(w)[None, :, None]*side[:, None]+np.sin(w)[None, :, None]*up[:, None])
        i = np.arange(8)[:, None]*57+np.arange(56)
        t = np.concatenate([np.stack([i, i+1, i+57], -1).reshape(-1, 3), np.stack([i+1, i+58, i+57], -1).reshape(-1, 3)])
        m = trimesh.Trimesh(v.reshape(-1, 3), t, process=False)
        mid = c[4, :3]
        if ((m.triangles_center-mid)*m.face_normals).sum() < 0: m.faces = m.faces[:, ::-1]
        out[k % 2].append(m)
    return [trimesh.util.concatenate(x) for x in out]

# ---------------------------------------------------------------- body, arms and hands
def body(p):
    d = egg(p, (0, -14, -30), (98, 96, 84))
    for s in (-1, 1): d = blend(d, ball(p, (s*68, 34, -28), 40), 34)
    d = blend(d, limb(p, (0, 50, -14), (0, 82, -6), 44, 30), 18)
    return d+.9*np.sin(p[..., 0]*.09+np.sin(p[..., 1]*.05)*2)*np.sin(p[..., 1]*.12)
def collar(p):
    a = np.arctan2(p[..., 2]+8, p[..., 0]); rad = np.hypot(p[..., 0], p[..., 2]+8)
    return (np.hypot((rad-46)*.55, p[..., 1]-73-4*np.sin(a*15)*((rad-30)/22).clip(0, 1.3))-7.5)*.75
def front(y):
    z = np.linspace(20, 90, 1400); q = np.stack([0*z, 0*z+y, z], -1); return z[np.argmin(np.abs(body(q)))]
spots = [(y, front(y)) for y in (18, 44)]
def button(p):
    d = np.full(p.shape[:-1], 1e3)
    for y, z in spots:
        q = p-V(0, y, z); rim = np.hypot(np.hypot(q[..., 0], q[..., 1])-6.5, q[..., 2]-1)-2.2
        d = np.minimum(d, blend(np.maximum(np.hypot(q[..., 0], q[..., 1])-7, np.abs(q[..., 2])-1.8), rim, 1.5))
    return d
def arm(p, s): return limb(p, (s*132, 26, -46), (s*78, 24, 46), 27, 20)+.9*np.sin(p[..., 2]*.35+p[..., 1]*.1)
def cuff(p, s):
    d, c = V(-54*s, -2, 92), V(s*76, 23.6, 50); d /= np.linalg.norm(d); q = p-c; h = q@d
    return np.hypot(length(q-h[..., None]*d)-19, h)-6
def hand(p, s):
    d = egg(p, (s*62, 17, 68), (21, 13, 20))
    d = blend(d, limb(p, (s*74, 22, 52), (s*64, 18, 66), 14, 14), 8)
    for i, (x, l) in enumerate(((44, 24), (55, 30), (66.5, 30), (77, 24))):
        knuckle, mid, tip = (s*x, 18, 82), (s*(x-1), 15, 82+l*.55), (s*(x-1.5), 7.5, 82+l)
        d = blend(d, np.minimum(limb(p, knuckle, mid, 7.8, 7.4), limb(p, mid, tip, 7.4, 6.6)), 3)
    return blend(d, blend(limb(p, (s*48, 16, 62), (s*33, 12, 74), 8.5, 7.8), limb(p, (s*33, 12, 74), (s*32, 9, 86), 7.8, 6.6), 3), 6)
def nail(p, s):
    d = np.full(p.shape[:-1], 1e3)
    for x, l in ((44, 24), (55, 30), (66.5, 30), (77, 24)): d = np.minimum(d, egg(p, (s*(x-1.4), 12.6, 82+l*.93), (4.2, 2.4, 4.6)))
    return d

HEAD_BOX = ((-76, 66, -62), (76, 200, 82))
SKIN, SHIRT, PINK, WHITE, BROWN = 'FFC79A', '4C8DFF', 'FF4F9A', 'FFFFFF', '8A4B24'
parts = {
    'Head': (sculpt(head, *HEAD_BOX, 1.1, 14000), SKIN, 'SmoothPlastic'),
    'Mouth': (sculpt(mouth, (-34, 78, 15), (34, 120, 70), .9, 1500), '7A1F2B', 'SmoothPlastic'),
    'Teeth': (sculpt(teeth, (-34, 90, 20), (34, 120, 75), .7, 1500), WHITE, 'SmoothPlastic'),
    'Tongue': (sculpt(tongue, (-20, 76, 20), (20, 100, 60), .8, 900), 'FF7F93', 'SmoothPlastic'),
    'Cheek': (sculpt(cheek, (-60, 98, 15), (60, 138, 60), .8, 2500), 'FF9C9C', 'SmoothPlastic'),
    'EyeWhite': (sculpt(eye(R), (-44, 124, 18), (44, 168, 62), 1.2, 3000), WHITE, 'SmoothPlastic'),
    'Lid': (sculpt(both(lid), (-46, 122, 30), (46, 170, 66), 1, 3500), 'F7BB8E', 'SmoothPlastic'),
    'Lash': (sculpt(both(lash), (-48, 128, 38), (48, 146, 68), .6, 2500), '7A4320', 'SmoothPlastic'),
    'Brow': (sculpt(both(brow), (-50, 162, 28), (50, 188, 62), .8, 2000), BROWN, 'Fabric'),
    'Hair': (sculpt(hair, (-76, 126, -76), (76, 188, 72), 1.3, 9000), BROWN, 'Fabric'),
    'Brim': (sculpt(brim, (-68, 166, -68), (68, 216, 62), 1.1, 8000), WHITE, 'Fabric'),
    'Bobble': (sculpt(fluff, (62, 176, -18), (104, 218, 26), 1, 3500), WHITE, 'Fabric'),
    'Body': (sculpt(body, (-125, -115, -125), (125, 100, 70), 3, 8000), SHIRT, 'Fabric'),
    'Collar': (sculpt(collar, (-66, 56, -74), (66, 90, 58), 1.2, 9000), WHITE, 'Fabric'),
    'Button': (sculpt(button, (-12, 6, 20), (12, 56, 85), .8, 1800), 'FFD93B', 'SmoothPlastic'),
    'Arm': (sculpt(both(arm), (-165, -8, -80), (165, 60, 75), 2, 5000), SHIRT, 'Fabric'),
    'Cuff': (sculpt(both(cuff), (-108, -8, 20), (108, 56, 80), 1.3, 5000), WHITE, 'Fabric'),
    'Hand': (sculpt(both(hand), (-98, -4, 34), (98, 42, 124), 1.1, 12000), SKIN, 'SmoothPlastic'),
    'Nail': (sculpt(both(nail), (-86, 8, 96), (86, 17, 118), .6, 1800), 'FFE3CC', 'SmoothPlastic'),
}
for name, s in (('Left', -1), ('Right', 1)):
    lo, hi = (min(0, s*44), 124, 30), (max(0, s*44), 168, 66)
    parts['Iris'+name] = (sculpt(on_eye(R+.1, .62, s), lo, hi, .5, 1300), '4FA03A', 'SmoothPlastic')
    parts['Pupil'+name] = (sculpt(on_eye(R+.6, .4, s), lo, hi, .4, 900), '1E120C', 'SmoothPlastic')
    parts['Glint'+name] = (sculpt(on_eye(R+1.2, .15, s, (.2, .24)), lo, hi, .3, 400), WHITE, 'Neon')
pink, white = cap(8)
parts['CapPink'], parts['CapWhite'] = (pink, PINK, 'Fabric'), (white, WHITE, 'Fabric')

# ---------------------------------------------------------------- write the files
SMALL = .1  # keeps the import a sensible size; the game scales him back up
scene, rows, total = trimesh.Scene(), [], 0
for name, (m, color, material) in parts.items():
    assert len(m.faces) < 20000, name
    total += len(m.faces); lo, hi = m.bounds; c = (lo+hi)/2
    rows.append(f'\t{name} = {{ Center = Vector3.new({c[0]:.3f}, {c[1]:.3f}, {c[2]:.3f}), Height = {hi[1]-lo[1]:.3f}, Color = "{color}", Material = Enum.Material.{material} }},')
    rgb = [round((int(color[i:i+2], 16)/255)**2.2*255) for i in (0, 2, 4)]  # glTF stores linear colour
    n = m.vertex_normals.copy()
    small = trimesh.Trimesh(m.vertices*SMALL, m.faces, vertex_normals=n, process=False)
    small.visual = trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(name=name, baseColorFactor=rgb+[255], roughnessFactor=.7, metallicFactor=0))
    scene.add_geometry(small, node_name=name, geom_name=name)
scene.export('model/CookieGiant.glb')
open('src/server/GiantParts.luau', 'w').write('--!strict\n-- Written by model/giant.py: where each piece of the 3D giant belongs, so the game can line him up after an import.\nreturn {\n'+'\n'.join(rows)+'\n}\n')
print(len(parts), 'pieces,', total, 'triangles')
