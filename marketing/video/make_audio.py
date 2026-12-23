"""Soundtrack: original arrangement of Jingle Bells (Pierpont, 1857, public domain) + synthesised effects."""
import pathlib, subprocess, numpy as np, mido
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
here = pathlib.Path(__file__).parent; tmp = pathlib.Path("/tmp/bbaudio"); tmp.mkdir(exist_ok=True)
SR, B, DUR = 44100, .4, 31.2
SF = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
rng = np.random.default_rng(3)

class Part:
    def __init__(s, name, prog, ch=0, gain=1., pan=64, rev=40): s.name, s.prog, s.ch, s.gain, s.pan, s.rev, s.n = name, prog, ch, gain, pan, rev, []
    def add(s, t, d, notes, v=90):
        for p in (notes if isinstance(notes, (list, tuple)) else [notes]): s.n.append((t, d, p, int(v)))
    def render(s):
        m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr)
        tr.append(mido.MetaMessage("set_tempo", tempo=500000)); k = 960          # 960 ticks per second
        for c, v in ((7, 110), (10, s.pan), (91, s.rev), (93, 0)): tr.append(mido.Message("control_change", channel=s.ch, control=c, value=v))
        tr.append(mido.Message("program_change", channel=s.ch, program=s.prog))
        ev = []
        for t, d, p, v in s.n: ev += [(t, 1, p, v), (t + d, 0, p, 0)]
        ev.sort(key=lambda e: (e[0], e[1])); last = 0
        for t, on, p, v in ev:
            tk = round(t * k); tr.append(mido.Message("note_on" if on else "note_off", channel=s.ch, note=p, velocity=min(v, 127), time=max(0, tk - last))); last = max(last, tk)
        m.save(tmp / f"{s.name}.mid")
        subprocess.run(["fluidsynth", "-ni", "-g", "0.7", "-r", str(SR), "-F", str(tmp / f"{s.name}.wav"), SF, str(tmp / f"{s.name}.mid")], check=True, capture_output=True)
        a = wavfile.read(tmp / f"{s.name}.wav")[1].astype(float) / 32768; o = np.zeros((int(SR * DUR), 2)); n = min(len(a), len(o)); o[:n] = a[:n]
        return o * s.gain

G3,A3,B3,C4,D4,E4,Fs4,G4,A4,B4,C5,D5,E5 = 55,57,59,60,62,64,66,67,69,71,72,74,76
# melody per bar: (beat, length, note)
CH1 = [[(0,1,B4),(1,1,B4),(2,2,B4)],[(0,1,B4),(1,1,B4),(2,2,B4)],[(0,1,B4),(1,1,D5),(2,1.5,G4),(3.5,.5,A4)],[(0,4,B4)],
       [(0,1,C5),(1,1,C5),(2,1.5,C5),(3.5,.5,C5)],[(0,1,C5),(1,1,B4),(2,1,B4),(3,.5,B4),(3.5,.5,B4)],[(0,1,B4),(1,1,A4),(2,1,A4),(3,1,B4)],[(0,2,A4),(2,2,D5)]]
END = [CH1[4], CH1[5], [(0,1,D5),(1,1,D5),(2,1,C5),(3,1,A4)], [(0,4,G4)]]
TRI = {"G":(43,[G3,B3,D4]), "C":(48,[G3,C4,E4]), "A":(45,[A3,61,E4]), "D":(50,[A3,D4,Fs4])}

pizz = Part("pizz",45,gain=1.25,pan=50); clar = Part("clar",71,gain=.8,pan=76); glock = Part("glock",9,gain=.7,pan=84)
tuba = Part("tuba",58,gain=1.5,pan=60); chops = Part("chops",45,gain=.75,pan=88); drums = Part("drums",0,ch=9,gain=.95)
trem = Part("trem",44,gain=1.2); timp = Part("timp",47,gain=1.5); gtr1 = Part("gtr1",30,gain=.55,pan=18); gtr2 = Part("gtr2",29,gain=.6,pan=110)
bass = Part("bass",34,gain=1.3); brass = Part("brass",61,gain=1.0,pan=70); lead = Part("lead",30,gain=.5,pan=58); tub = Part("tub",14,gain=.8); hit = Part("hit",55,gain=.9); choir = Part("choir",52,gain=.7)
box = Part("box",10,gain=1.1,rev=90)

# 0 - 12.8  comic oom-pah
for b, ch in enumerate(["G","G","G","G","C","G","A","D"]):
    t = b * 4 * B; root, tri = TRI[ch]
    for q in range(4):
        hum = rng.normal(0, .004)
        if q % 2 == 0: tuba.add(t + q*B + hum + .01, .26, root - (12 if root > 45 else 0) if q == 0 else root - 5 - (12 if root > 49 else 0), 92)
        else: chops.add(t + q*B + hum + .01, .2, tri, 70)
        drums.add(t + q*B, .1, 42, 40); drums.add(t + q*B + B/2, .1, 42, 26)
        if q in (1, 3): drums.add(t + q*B, .1, 37, 52)
    for q, l, n in CH1[b]:
        pizz.add(t + q*B, .3, n, 100); 
        if b >= 2: clar.add(t + q*B, l*B*.72, n, 78)
        if b >= 4: glock.add(t + q*B, .4, n + 12, 74)
# drunk little tuba slide before the wind
for i, n in enumerate((38, 37, 36, 35)): tuba.add(12.0 + i*.2, .18, n - 0, 90)
# 12.8 - 15.2 storm: rising tremolo, three falls
for i in range(4): trem.add(12.8 + i*.4, .46, [50+i, 56+i, 62+i, 68+i], 62 + i*16)
for i in range(8): timp.add(12.8 + i*.2, .2, 38, 40 + i*8)
for t, n in ((14.4, 45), (14.8, 42), (15.2, 36)): timp.add(t, .8, n, 127); drums.add(t, .3, [36, 41], 120)
# 15.4 - 17.4 awkward silence, wind-down music box gets the last note wrong
for t, n in ((16.0, B4), (16.4, B4), (16.95, B4 - 1)): box.add(t, .6, n + 12, 80)
for i in range(4): drums.add(17.2 + i*.1, .1, 38 if i < 2 else 45, 70 + i*15)
# 17.6 drop
def chug(t, bars, seq, v=112):
    for i in range(bars * 8):
        r = seq[(i // 4) % len(seq)] if isinstance(seq, list) else seq
        long = i % 8 in (0, 3, 6)
        for g in (gtr1, gtr2): g.add(t + i*B/2 + rng.normal(0, .003), B*.46 if long else B*.22, [r, r+7, r+12], v if long else v - 24)
        bass.add(t + i*B/2, B*.42, r - 12, 112)
def beat(t, bars, crash=True):
    if crash: drums.add(t, 1, 49, 118)
    for i in range(bars * 4):
        drums.add(t + i*B, .2, 36 if i % 2 == 0 else 38, 122)
        if i % 4 == 2: drums.add(t + i*B + B/2, .2, 36, 104)
        for h in (0, .5): drums.add(t + (i+h)*B, .1, 46 if h else 42, 78)
hit.add(17.6, 1, [55, 67], 120); chug(17.6, 1, [43, 43]); beat(17.6, 1)
for i, (q, n) in enumerate(((0, B4), (1, B4), (2, B4))): brass.add(17.6 + q*B, B*(.8 if q < 2 else 1.7), [n - 12, n], 118)
for t, r in ((19.2, 43), (20.0, 45), (20.8, 47)):                                       # HO. HO. HO.
    for g in (gtr1, gtr2): g.add(t, .52, [r, r+7, r+12], 124)
    bass.add(t, .5, r - 12, 124); brass.add(t, .4, [r+12, r+19, r+24], 124); drums.add(t, .6, [36, 49], 127); timp.add(t, .6, r - 5, 120); hit.add(t, .6, r + 12, 100)
for i in range(8): drums.add(21.6 + i*.1, .1, [38,38,48,48,45,45,41,41][i], 88 + i*5)
for g in (gtr1, gtr2): g.add(21.6, .75, [38, 45, 50], 118)
bass.add(21.6, .75, 38, 118)
# 22.4 - 28.8 full band
roots = {"C":36, "G":43, "D":38}
for b, ch in enumerate(["C","G","D","G"]):
    t = 22.4 + b*1.6
    if b < 3: chug(t, 1, roots[ch], 104); beat(t, 1, b in (0, 2))
    for q, l, n in END[b]:
        if b < 3 or True:
            brass.add(t + q*B, l*B*.86, [n - 12, n], 116); lead.add(t + q*B, l*B*.9, n, 96); glock.add(t + q*B, .4, n + 12, 90); tub.add(t + q*B, 1, n, 78 if l >= 1 else 50)
t = 27.2
for g in (gtr1, gtr2): g.add(t, 2.6, [43, 50, 55], 118)
bass.add(t, 2.6, 31, 118); drums.add(t, 2, [36, 49, 57], 127); choir.add(t, 2.6, [55, 59, 62, 67], 90); timp.add(t, 1.5, 43, 120)
for i, n in enumerate((67, 71, 74, 79, 83, 86, 91)): glock.add(28.0 + i*.1, .8, n + 0, 84)
tub.add(28.8, 2, [67, 79], 100); drums.add(28.8, 1, 36, 90)

mix = {p.name: p.render() for p in (pizz,clar,glock,tuba,chops,drums,trem,timp,gtr1,gtr2,bass,brass,lead,tub,hit,choir,box)}
music = sum(mix.values())

# ---- effects ----
N = int(SR*DUR); fx = np.zeros((N, 2))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo/(SR/2), min(hi, 20000)/(SR/2)], "band", output="sos"), x)
def put(t, x, g=1., pan=0.):
    i = int(t*SR); n = min(len(x), N - i); fx[i:i+n, 0] += x[:n]*g*min(1, 1-pan); fx[i:i+n, 1] += x[:n]*g*min(1, 1+pan)
def env(n, a, d): t = np.arange(n)/SR; return np.minimum(1, t/a)*np.exp(-t/d)
def ns(d): return rng.standard_normal(int(d*SR))
def sleigh(v=1):
    n = int(.28*SR); t = np.arange(n)/SR
    x = sum(np.sin(2*np.pi*f*t + rng.random()*6)*a for f, a in ((5230,.5),(6470,.7),(7310,.6),(8890,.5),(10340,.35)))
    return (x*.35 + bp(ns(.28), 5000, 13000)[:n]*.8)*env(n, .002, .06)*v
for i in range(32*2):
    put(i*B/2, sleigh(1 if i % 2 == 0 else .55), .075, .25)
for i in range(int((28.0-17.6)/(B/2))): put(17.6 + i*B/2, sleigh(1 if i % 2 == 0 else .6), .10, -.2)
for i in range(10): put(28.8 + i*.1, sleigh(1 - i*.08), .09)
def creak(d, f0, f1):
    n = int(d*SR); t = np.arange(n)/SR; f = np.linspace(f0, f1, n)*(1 + .06*np.sin(2*np.pi*7*t)); ph = np.cumsum(f)/SR
    x = np.exp(-((ph % 1)*9)); x = bp(x - x.mean(), 260, 2600)*np.sin(np.pi*np.minimum(1, t/d))**.6; return x/np.abs(x).max()
put(.5, creak(.9, 38, 62), .30, -.2); put(4.0, creak(.8, 52, 30), .34); put(7.2, creak(1.0, 34, 70), .38); put(12.4, creak(.9, 60, 24), .42)
def pop(f=900): n = int(.09*SR); t = np.arange(n)/SR; return np.sin(2*np.pi*(f*t + f*3*t*t))*env(n, .002, .022)
for t in (.12, 1.2, 3.2, 6.4, 9.6, 15.55, 23.2): put(t, pop(700 + rng.integers(0, 300)), .22)
# plank pops off, dog yaps
def knock(f=210, d=.05): n = int(.22*SR); t = np.arange(n)/SR; return (np.sin(2*np.pi*f*t)*np.exp(-t/d) + .6*np.sin(2*np.pi*f*2.7*t)*np.exp(-t/(d*.6)) + .5*bp(ns(.22), 600, 4000)[:n]*np.exp(-t/.018))
put(9.95, knock(260), .5, -.3); put(10.5, knock(180), .25, -.6)
def yap(f=620):
    n = int(.13*SR); t = np.arange(n)/SR; ff = f*(1 + .7*np.sin(np.pi*t/.13)); ph = np.cumsum(ff)/SR
    x = np.sign(np.sin(2*np.pi*ph))*.4 + np.sin(4*np.pi*ph)*.5 + .35*ns(.13)[:n]; return bp(x, 500, 3600)*np.sin(np.pi*t/.13)**.5
for t in (10.3, 10.48, 11.6): put(t, yap(), .30, -.2 + (t-10.3)*.5)
# wind
n = int(3.0*SR); tt = np.arange(n)/SR; w = np.zeros(n)
base = ns(3.0)
for f, ph in ((380, 0), (620, 1.3), (900, 2.2)):
    w += bp(base, f*.8, f*1.25)*(1 + .7*np.sin(2*np.pi*(.7 + f/2500)*tt + ph))
w += bp(base, 1500, 6000)*.25
genv = np.interp(tt, [0, .3, 1.5, 2.2, 3.0], [0, .5, 1, .8, 0]); w = w/np.abs(w).max()*genv
put(12.6, w, .85, -.15); put(12.62, np.roll(w, 900), .5, .5)
n = int(2.4*SR); put(15.2, bp(ns(2.4), 250, 700)*np.interp(np.arange(n)/SR, [0,.3,2.4], [.5,.25,.12]), .22)
def slam(big=1.):
    n = int(.9*SR); t = np.arange(n)/SR
    x = np.sin(2*np.pi*(62*t + 26*(1-np.exp(-t/.03))*.06))*np.exp(-t/.16)*1.2 + bp(ns(.9), 120, 1600)*np.exp(-t/.09)*1.3 + bp(ns(.9), 2000, 8000)*np.exp(-t/.03)*.6 + bp(ns(.9), 300, 5000)*np.exp(-t/.35)*.12
    return x*big
for t, p, g in ((14.4, -.5, .7), (14.8, .5, .75), (15.2, 0, 1.0)): put(t, slam(), .62*g, p)
for i in range(5): put(15.42 + i*.07 + i*i*.012, knock(300 + 60*i, .03), .16 - i*.025, .3)
# robin
def tweet(f, d): n = int(d*SR); t = np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(f + 700*np.sin(2*np.pi*21*t))/SR)*np.sin(np.pi*t/d)
for t, f in ((16.62, 4300), (16.74, 5100), (16.84, 4600)): put(t, tweet(f, .09), .13, .35)
# riser into the drop, nail gun shots, fence hits
n = int(.55*SR); put(17.05, bp(ns(.55), 800, 9000)*np.linspace(0, 1, n)**2.5, .5)
def nail():
    n = int(.35*SR); t = np.arange(n)/SR
    return bp(ns(.35), 900, 9000)*np.exp(-t/.012)*2.2 + np.sin(2*np.pi*150*t)*np.exp(-t/.03)*1.4 + bp(ns(.35), 3000, 12000)*np.interp(t, [0,.05,.09,.35], [0,0,.5,0])*.6
put(17.62, slam(), .4)
for t, p in ((19.2, -.45), (20.0, 0), (20.8, .45)): put(t - .02, nail(), .75, p); put(t, slam(), .55, p)
for i in range(12): put(22.4 + i*.05, tweet(2600 + i*180, .03), .045, -.6 + i*.1)
put(25.55, bp(ns(.4), 700, 8000)*np.sin(np.pi*np.linspace(0,1,int(.4*SR)))**2, .32)

# room for the effects
ir = rng.standard_normal((int(.9*SR), 2))*np.exp(-np.arange(int(.9*SR))/SR/.18)[:, None]; ir /= np.sqrt((ir**2).sum(0))
wet = np.stack([fftconvolve(fx[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
fx = fx + wet*.16

def rms(x, a, b): return np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())
g1, g2 = .11/rms(music, 0, 12.8), .20/rms(music, 17.6, 27)
tl = np.arange(N)/SR; music *= np.interp(tl, [0, 12.7, 12.9, 17.4, 17.6, 40], [g1, g1, .9*g1, .9*g1, g2, g2])[:, None]
# ---- voiceover: placed on the picture, music ducks underneath ----
vo = np.zeros((N, 2)); from scipy.signal import resample_poly
def voice(name, t, g=1., pitch=1., room=0., pan=0.):
    r, a = wavfile.read(here/f"assets/vo/{name}.wav"); a = a.astype(float)/32768
    a = np.interp(np.arange(0, len(a), r/SR*pitch), np.arange(len(a)), a); a = bp(a, 80, 11000); a = np.tanh(a*2.2)/1.0; a *= .16/np.sqrt((a[np.abs(a) > .02]**2).mean())
    if room: a = np.concatenate([a, np.zeros(SR//4)]); a = a + room*fftconvolve(a, ir[:, 0])[:len(a)]
    i = int(t*SR); n = min(len(a), N-i); vo[i:i+n, 0] += a[:n]*g*(1-max(0, pan)); vo[i:i+n, 1] += a[:n]*g*(1+min(0, pan)); return t, t+len(a)/SR
VT = {n: voice(n, *r) for n, r in dict(n1=(.1,), n2=(1.62,), dad1=(3.35, 1.05, 1., .5, -.12), nan1=(6.7, 1.05, 1., .5, .12), dog=(10.35, 1.),
      n3=(12.85, 1.15), dad2=(15.8, 1., 1., .5, -.12), n4=(17.62, 1.35), n5=(22.42, 1.35), dad3=(23.45, 1.2, 1., .5, -.12), n6=(26.15, 1.25), n7=(28.45, 1.2)).items()}
for i, t in enumerate((19.2, 20.0, 20.8)): voice(f"ho{i+1}", t, 1.7, .96, .25)
print({k: (round(a, 2), round(b, 2)) for k, (a, b) in VT.items()})
e = np.abs(vo).max(1); w = int(.05*SR); e = np.convolve(e, np.ones(w)/w, "same"); g = np.clip(e/.05, 0, 1); w = int(.16*SR); g = np.convolve(g, np.ones(w)/w, "same")
duck = np.interp(tl, [0, 17.4, 17.6, 40], [.36, .36, .52, .52]); music *= (1 - duck*g)[:, None]; fx *= (1 - .35*g)[:, None]
music *= np.interp(tl, [0, DUR-1.6, DUR-.05], [1, 1, 0])[:, None]; fx *= np.interp(tl, [0, DUR-1.2, DUR-.05], [1, 1, 0])[:, None]
y = music + fx*.8 + vo*1.12
y *= np.interp(tl, [0, .02, DUR-.15, DUR-.02], [0, 1, 1, 0])[:, None]
y = np.tanh(y*1.15)/1.05; y /= max(1, np.abs(y).max()/.97)
wavfile.write(here / "assets/soundtrack.wav", SR, (y*32767).astype("int16"))
for a, b in ((0,3.2),(3.2,12.8),(12.8,14.4),(14.4,15.6),(15.6,17.2),(17.6,19.2),(19.2,21.6),(22.4,27.2),(27.2,31)): print(f"{a:5}-{b:5}  rms {20*np.log10(rms(y,a,b)):6.1f} dB  music {20*np.log10(rms(music,a,b)+1e-9):6.1f}")
