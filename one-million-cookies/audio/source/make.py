"""Composes the game's music and effects from scratch. Run from the project folder: python3 audio/source/make.py"""
import subprocess, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(3)
midi = lambda n: 440 * 2 ** ((n - 69) / 12)
T = lambda s: np.arange(int(s * SR)) / SR


def mallet(n, s=0.9, bright=1.0):
    t, f = T(s), midi(n)
    k = min(1, 500 / f) ** 0.4
    x = np.sin(2*np.pi*f*t)*np.exp(-t*5/k) + 0.35*bright*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*16) + 0.12*bright*np.sin(2*np.pi*9.2*f*t)*np.exp(-t*45)
    return x * np.minimum(1, t / 0.002)


def bell(n, s=1.6):
    t, f = T(s), midi(n)
    return (np.sin(2*np.pi*f*t)*np.exp(-t*3.2) + 0.3*np.sin(2*np.pi*2.76*f*t)*np.exp(-t*7) + 0.12*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*14)) * np.minimum(1, t/0.002)


def pluck(n, s=0.7, damp=0.992):
    p = int(SR / midi(n)); buf = np.convolve(rng.uniform(-1, 1, p + 4), np.ones(5)/5, 'valid')
    out = np.empty(int(s*SR)); out[:p] = buf[:p]
    for i in range(p, len(out), p):  # one string period at a time
        prev = out[i-p:i]; nxt = damp * 0.5 * (prev + np.roll(prev, 1)); out[i:i+p] = nxt[:len(out)-i]
    return out * np.exp(-T(s)*4) * 1.6


def bass(n, s=0.5):
    t, f = T(s), midi(n)
    return (np.sin(2*np.pi*f*t) + 0.3*np.sin(4*np.pi*f*t)) * np.exp(-t*4) * np.minimum(1, t/0.006) * np.minimum(1, (s-t)/0.03)


def noise(s, lo, hi, decay, attack=0.002):
    n = int(s*SR); f = np.fft.rfftfreq(n, 1/SR)
    band = 1/(1+(lo/np.maximum(f, 1))**4) / (1+(f/hi)**4)
    x = np.fft.irfft(np.fft.rfft(rng.normal(size=n))*band, n); x /= np.abs(x).max()
    t = T(s); return x*np.exp(-t*decay)*np.minimum(1, t/attack)


def mix(length, *layers):
    out = np.zeros(int(length*SR))
    for at, gain, x in layers:
        i = int(at*SR); x = x[:len(out)-i]; out[i:i+len(x)] += gain*x
    return out


def save(name, x, peak_db, fade=True):
    x = np.atleast_2d(x.T).T.astype(float)
    x *= 10**(peak_db/20)/np.abs(x).max()
    if fade:
        k = int(0.02*SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    path = f'/tmp/_{name}.wav'
    with wave.open(path, 'wb') as w:
        w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', path, '-c:a', 'libvorbis', '-q:a', '6', f'audio/{name}.ogg'], check=True)


# ---------------------------------------------------------------- effects
def crunch(s, grains, lo, hi):
    return mix(s, *[(rng.uniform(0, s*0.45), rng.uniform(0.3, 1), noise(0.05, lo, hi, 120, 0.0005)) for _ in range(grains)])

t = T(0.12)
pop = np.sin(2*np.pi*np.cumsum(520 + 700*t/0.12)/SR)*np.exp(-t*32)*np.minimum(1, t/0.002)
save('scoop', mix(0.2, (0, 1, pop), (0.005, 0.35, crunch(0.12, 6, 1800, 7000))), -6)
save('step', mix(0.18, (0, 0.8, noise(0.12, 90, 420, 45)), (0.01, 0.4, crunch(0.12, 7, 1500, 5000))), -8)
t = T(0.26)
save('jump', mix(0.3, (0, 1, np.sin(2*np.pi*np.cumsum(260+520*(t/0.26)**0.7)/SR)*np.exp(-t*11)*np.minimum(1, t/0.008)), (0, 0.18, noise(0.25, 600, 3000, 14, 0.04))), -8)
save('land', mix(0.28, (0, 1, noise(0.25, 60, 260, 24)), (0.005, 0.35, crunch(0.2, 12, 1200, 4500))), -7)
save('click', mix(0.15, (0, 1, mallet(84, 0.12, 0.6)), (0, 0.2, noise(0.03, 1500, 5000, 150))), -9)
save('full', mix(0.9, (0, 1, mallet(76)), (0.16, 1, mallet(71))), -7)
save('buy', mix(1.7, *[(i*0.085, 0.8, bell(n)) for i, n in enumerate((72, 76, 79, 84))], (0.26, 0.05, noise(0.8, 6000, 14000, 5, 0.05))), -6)
save('sell', mix(1.5, *[(i*0.055+rng.uniform(0, 0.02), rng.uniform(0.35, 0.7), bell(rng.choice([88, 91, 93, 96, 98, 100]), 0.35)) for i in range(11)], (0.62, 0.8, bell(84, 0.85)), (0.62, 0.6, bell(88, 0.85))), -7)
save('unlock', mix(3.0, *[(a, g, bell(n)) for a, n, g in ((0, 67, .8), (.13, 72, .8), (.26, 76, .8), (.39, 79, .9), (.65, 76, .7), (.78, 84, 1), (.78, 79, .6), (.78, 76, .6))], *[(a, 0.8, bass(n, .6)) for a, n in ((0, 48), (.39, 43), (.78, 48))], *[(0.9+i*0.05, 0.16, bell(96+[0, 4, 7, 12][i % 4], .6)) for i in range(16)]), -5)
save('rebirth', mix(4.2, *[(i*0.055, 0.35+i*0.015, pluck(n, 1.2, .998)) for i, n in enumerate([48+12*o+s for o in range(4) for s in (0, 2, 4, 7, 9)])], *[(1.15, 0.7, bell(n, 2.8)) for n in (72, 76, 79, 84)], (1.15, 1, bass(36, 1.5)), (1.15, 0.8, bass(48, 1.5)), *[(1.3+i*0.07, 0.2*(1-i/30), bell(96+[0, 4, 7, 12, 16][i % 5], .6)) for i in range(28)]), -5)
save('freeze', mix(1.3, *[(i*0.03, 0.5, bell(n, 1.0)) for i, n in enumerate((95, 92, 89, 86))], (0.13, 0.9, pluck(45, 1.0)), (0.13, 0.6, pluck(51, 1.0))), -7)

# ---------------------------------------------------------------- music: 32 bars that loop without a gap
BEAT = 60/108
total = 32*4*BEAT
L, R = np.zeros(int(total*SR)), np.zeros(int(total*SR))

def put(beat, x, gain, pan=0.0):
    i = (int(beat*BEAT*SR) + np.arange(len(x))) % len(L)  # tails wrap round to the start
    np.add.at(L, i, x*gain*np.sqrt((1-pan)/2)); np.add.at(R, i, x*gain*np.sqrt((1+pan)/2))

C, Am, F, G, Em, Dm = (48, (60, 64, 67)), (45, (60, 64, 69)), (41, (60, 65, 69)), (43, (59, 62, 67)), (40, (59, 64, 67)), (50, (62, 65, 69))
A = [C, Am, F, G, C, Am, F, G]
B = [F, G, Em, Am, Dm, G, C, G]
chords = A + A + B + A
tuneA = [[(0, 76), (1, 79), (1.5, 76), (2.5, 74), (3, 72)], [(0, 69), (1, 72), (2, 76), (3, 74)], [(0, 72), (.5, 74), (1, 77), (2, 76), (3, 72)], [(0, 74), (1.5, 71), (2, 74)],
         [(0, 76), (1, 79), (1.5, 84), (2.5, 79), (3, 76)], [(0, 72), (1, 76), (2, 81), (3, 79)], [(0, 77), (.5, 76), (1, 74), (2, 72), (3, 74)], [(0, 71), (1, 74), (2, 79)]]
tuneB = [[(0, 81), (1.5, 77), (2, 81)], [(0, 83), (1.5, 79), (2, 83)], [(0, 79), (1, 76), (2, 79), (3, 83)], [(0, 84), (2, 81)],
         [(0, 77), (1, 81), (2, 86), (3, 84)], [(0, 83), (1, 79), (2, 74)], [(0, 76), (.5, 79), (1, 84), (2.5, 79)], [(0, 74), (1, 79), (2, 71)]]
for bar, (root, notes) in enumerate(chords):
    b, section = bar*4, bar//8
    put(b, bass(root, .8), .55); put(b+1.5, bass(root, .4), .3); put(b+2, bass(root+7 if root < 47 else root-5, .7), .45)
    for k in range(8):  # rolling marimba
        put(b+k*.5, mallet(notes[[0, 1, 2, 1, 0, 2, 1, 2][k]], .6, .5), .17*(1 if k % 2 == 0 else .75), -.35)
    for off in (1, 3):  # ukulele-ish strum
        for j, n in enumerate(notes): put(b+off+j*.025, pluck(n+12, .4), .11, .4)
    tune = (tuneB if section == 2 else tuneA)[bar % 8]
    for at, n in tune:
        if section == 1: put(b+at, pluck(n, .8, .996), .3, .15); put(b+at, bell(n+12, .8), .05, .3)
        elif section == 2: put(b+at, bell(n, 1.3), .15, .1); put(b+at, mallet(n-12, .7), .12, -.1)
        else: put(b+at, mallet(n, .9), .24, .1); put(b+at, bell(n+12, .7), .035 + .03*(section == 3), .3)
    for k in range(8): put(b+k*.5, noise(.06, 6000, 13000, 70), .022 if k % 2 else .035, .25)
    if section: 
        for off in (1, 3): put(b+off, noise(.12, 900, 3500, 40), .05, -.15)
t = T(0.4)
save('bounce', np.sin(2*np.pi*np.cumsum(180+420*(t/0.4)**0.6+40*np.sin(2*np.pi*16*t)*np.exp(-t*8))/SR)*np.exp(-t*8)*np.minimum(1, t/0.004), -8)
save('oops', mix(0.6, (0, 1, mallet(67, .5)), (0.12, 1, mallet(62, .45))), -8)
save('checkpoint', mix(1.1, (0, .8, bell(79, 1)), (0.09, 1, bell(86, 1))), -7)

music = np.stack([L, R], 1)
save('music', music, -5, fade=False)
print('music seconds', round(total, 1))
