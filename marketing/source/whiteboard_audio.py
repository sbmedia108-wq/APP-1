"""Soundtrack for the whiteboard film: Fish Audio voice, original plucked-guitar tune, and synthesised cabin sound effects.
usage: python3 whiteboard_audio.py vo.json out.wav"""
import sys, json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt, lfilter
from scipy.io import wavfile
SR = 48000; cfg = json.load(open(sys.argv[1])); DUR = cfg['DUR']; N = int(SR * DUR); rng = np.random.default_rng(4)
bus = lambda: np.zeros((N, 2)); mus, fx, vo = bus(), bus(), np.zeros(N)
def filt(x, f, k, o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x)
def put(b, s, t, g=1., pan=0.):
    i = int(t * SR)
    if i < 0 or i >= N: return
    s = s[:N - i]; b[i:i + len(s), 0] += s * g * np.sqrt((1 - pan) / 2) * 1.41; b[i:i + len(s), 1] += s * g * np.sqrt((1 + pan) / 2) * 1.41
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
# --- voice ---
src = {}
for k in 'ab':
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{cfg['dir']}/whiteboard-{k}.mp3", '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    src[k] = np.frombuffer(raw, np.float32).astype(float)
for k, a, b, at in cfg['VO']:
    s = src[k][int(a * SR):int(b * SR)].copy(); e = int(.012 * SR); s[:e] *= np.linspace(0, 1, e); s[-e:] *= np.linspace(1, 0, e)
    i = int(at * SR); vo[i:i + len(s)] += s
vo = filt(vo, 75, 'high'); vo = vo + .22 * filt(vo, [2500, 6500], 'band')
# small-room reflections, so he sounds like he is in the cabin rather than a booth
room = np.zeros_like(vo)
for d, g in ((.011, .10), (.019, .08), (.031, .055), (.047, .035)): n = int(d * SR); room[n:] += vo[:-n] * g
vo = vo + filt(room, 3800, 'low')
# --- music: nylon-style plucks (Karplus-Strong), upright bass, brushes ---
def pluck(m, d=1.6, bright=.5):
    f = hz(m); P = int(SR / f); x = np.zeros(int(d * SR)); n = filt(rng.uniform(-1, 1, P * 3), 1500 + 5000 * bright, 'low')[P:2 * P]; x[:P] = n - n.mean()
    y = lfilter([1], np.r_[1, np.zeros(P - 1), -.497, -.497], x); y[-2000:] *= np.linspace(1, 0, 2000); return y / (np.abs(y).max() + 1e-9)
def bass(m, d=.5): t = tt(d); return np.tanh(1.6 * np.sin(2 * np.pi * hz(m) * t) + .4 * np.sin(4 * np.pi * hz(m) * t)) * np.exp(-t * 4) * np.minimum(1, t * 200)
def brush(d=.16, f=3000): x = filt(rng.standard_normal(int(d * SR)), f, 'high'); return x * np.exp(-tt(d)[:len(x)] * 26)
def kick(): t = tt(.25); return np.sin(2 * np.pi * (48 + 60 * np.exp(-t * 35)) * t) * np.exp(-t * 13)
CH = [([48, 55, 60, 64, 67], 36), ([45, 52, 57, 60, 64], 33), ([41, 53, 57, 60, 65], 41), ([43, 50, 55, 59, 65], 43)]  # C Am F G7
B = 60 / 104; BAR = 4 * B
def tune(t0, t1, full, g):
    i = 0; t = t0
    while t < t1 - .05:
        ch, r = CH[i % 4]
        for j, (st, n) in enumerate([(0, 0), (1, 2), (1.66, 3), (2, 1), (2.66, 4), (3, 2), (3.66, 3)]):
            at = t + st * B
            if at < t1: put(mus, pluck(ch[n], 1.5, .55 if full else .3), at + rng.normal(0, .004), g * (.9 if j % 2 else 1), .22)
        if full:
            for st, m in ((0, r), (1.98, r + 7 if r < 40 else r - 5)):
                if t + st * B < t1: put(mus, bass(m, .55), t + st * B, g * 1.15)
            for b in range(4):
                if t + b * B < t1: put(mus, kick(), t + b * B, g * (.9 if b % 2 == 0 else 0)); put(mus, brush(), t + b * B, g * (.30 if b % 2 else .10), -.2); put(mus, brush(.07, 6000), t + (b + .66) * B, g * .10, .35)
        i += 1; t += BAR
tune(.1, 18.75, False, .15)                       # wistful, on his own
tune(22.95, 38.0, True, .19)                      # the replacement turns up
for k, m in enumerate([48, 55, 60, 64, 67, 72]): put(mus, pluck(m, 3.2, .5), 45.35 + k * .035, .2, .1)  # final chord under end card
t0 = 45.35 + 2 * B
for k, m in enumerate([67, 64, 60, 64, 67, 72]): put(mus, pluck(m, 1.6, .5), t0 + k * B * .66, .13, .2)
for k, m in enumerate([36, 48, 55, 60, 64, 72]): put(mus, pluck(m, 2.4, .4), 47.25 + k * .04, .15)
# --- effects ---
for a, d in cfg['ink']:                            # marker squeak on each written word
    n = max(2, int(d / .085)); t = a
    for k in range(n):
        L = d / n * .8; x = tt(L); f0 = rng.uniform(1500, 2500); sq = np.sin(2 * np.pi * (f0 * x + rng.uniform(300, 900) * x ** 2 / L)) * .28; ns = filt(rng.standard_normal(len(x)), [1200, 5200], 'band')
        put(fx, (sq * (rng.random() < .35) + ns) * np.sin(np.pi * x / L), t, .055, .1); t += d / n
def whoosh(d, lo, hi): x = filt(rng.standard_normal(int(d * SR)), [lo, hi], 'band'); return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 1.4
def thud(f=62, d=.45): t = tt(d); return np.sin(2 * np.pi * (f + 60 * np.exp(-t * 30)) * t) * np.exp(-t * 10) + .35 * filt(rng.standard_normal(len(t)), 900, 'low') * np.exp(-t * 28)
for a in (8.85, 21.55):
    for k in range(3): put(fx, whoosh(.22, 500, 3500), a + k * .205, .26, [-.3, .3, -.3][k])
put(fx, thud(), 15.84, .75); 
for k in range(5): put(fx, thud(150, .12), 15.95 + k * .095, .22 * .7 ** k, .3)      # board rattling on the wall
put(fx, whoosh(.95, 350, 2600), 18.45, .34, .2)                                      # sleeve drag
put(fx, whoosh(.4, 300, 1800), 22.85, .3); 
def pop(f): t = tt(.12); return np.sin(2 * np.pi * (f * t + 1800 * t ** 2)) * np.exp(-t * 34)
put(fx, pop(420), 23.2, .34)
for a in (25.75, 27.3, 28.5, 29.75): put(fx, pop(760), a + .06, .13, .3)
put(fx, whoosh(.3, 500, 3000), 32.4, .3); put(fx, whoosh(.7, 250, 1500), 32.75, .24)
put(fx, thud(80, .3), 33.52, .4)
for k in range(3): put(fx, thud(110 - k * 15, .3), 33.72 + k * .11, .34 - k * .05, .5)  # Dave, off camera
put(fx, whoosh(.55, 400, 4200), 33.95, .42); put(fx, whoosh(.5, 400, 4200), 38.05, .36)
t = tt(7.3); boil = filt(rng.standard_normal(len(t)), [300, 1400], 'band') * np.clip(t / 2, 0, 1) * np.clip((7.3 - t) / .5, 0, 1); put(fx, boil, 38.3, .035, .4)  # kettle
put(fx, pop(1500), 44.75, .14, .4)                                                   # kettle click
put(fx, whoosh(.4, 300, 2500), 45.3, .24)
hum = filt(rng.standard_normal(N), [90, 420], 'band') * .010                          # cabin room tone
gate = np.ones(N); gate[int(34.2 * SR):int(38.2 * SR)] = 0; gate[int(45.4 * SR):] = 0; hum *= np.convolve(gate, np.ones(4800) / 4800, 'same')
# duck music under the voice
env = np.convolve(np.abs(vo), np.ones(int(.18 * SR)) / int(.18 * SR), 'same'); duck = 1 - .5 * np.clip(env / .05, 0, 1); duck = np.convolve(duck, np.ones(4800) / 4800, 'same')
vo *= .78 / np.abs(vo).max()
mix = mus * 1.0 * duck[:, None] + fx * .8 + (vo + hum)[:, None]
f = int(.7 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
for nm, x in (('voice', vo), ('music', mus), ('fx', fx)): print(nm, 'rms dB', round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1))
wavfile.write('/tmp/_wb.wav', SR, (mix / max(1, np.abs(mix).max() / .95)).astype(np.float32))
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', '/tmp/_wb.wav', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '/tmp/_wb.wav', '-af', f"loudnorm=I=-15:TP=-1.5:LRA=11:linear=true:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}", '-ar', str(SR), sys.argv[2]], check=True)
