"""Soundtrack: original arrangement of We Wish You a Merry Christmas (traditional, public domain) + synthesised
effects, mixed so the narration always sits well above everything else. Timing from timeline.json + events.json."""
import pathlib, subprocess, json, numpy as np, mido
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve
here = pathlib.Path(__file__).parent; tmp = pathlib.Path("/tmp/bbaudio"); tmp.mkdir(exist_ok=True)
TJ = json.load(open(here/"timeline.json")); DUR = TJ["dur"]; L = {l["id"]: l for l in TJ["lines"]}; E = json.load(open(here/"events.json"))
SR = 44100; N = int(SR*DUR); SF = "/usr/share/sounds/sf2/FluidR3_GM.sf2"; rng = np.random.default_rng(3); tl = np.arange(N)/SR
class Part:
    def __init__(s, name, prog, ch=0, gain=1., pan=64, rev=50): s.name, s.prog, s.ch, s.gain, s.pan, s.rev, s.n = name, prog, ch, gain, pan, rev, []
    def add(s, t, d, notes, v=90):
        for p in (notes if isinstance(notes, (list, tuple)) else [notes]): s.n.append((max(0, t), d, p, int(v)))
    def render(s):
        m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage("set_tempo", tempo=500000))
        for c, v in ((7, 110), (10, s.pan), (91, s.rev), (93, 0)): tr.append(mido.Message("control_change", channel=s.ch, control=c, value=v))
        tr.append(mido.Message("program_change", channel=s.ch, program=s.prog)); ev = []
        for t, d, p, v in s.n: ev += [(t, 1, p, v), (t+d, 0, p, 0)]
        last = 0
        for t, on, p, v in sorted(ev, key=lambda e: (e[0], e[1])): k = round(t*960); tr.append(mido.Message("note_on" if on else "note_off", channel=s.ch, note=p, velocity=min(v, 127), time=max(0, k-last))); last = max(last, k)
        f = tmp/s.name; m.save(f"{f}.mid"); subprocess.run(["fluidsynth", "-ni", "-g", "0.7", "-r", str(SR), "-F", f"{f}.wav", SF, f"{f}.mid"], check=True, capture_output=True)
        a = wavfile.read(f"{f}.wav")[1].astype(float)/32768; o = np.zeros((N, 2)); n = min(len(a), N); o[:n] = a[:n]; return o*s.gain
Q = lambda n: [(0,1,n),(1,.5,n),(1.5,.5,n+2),(2,.5,n)]
WISH = [Q(67)+[(2.5,.5,66)], [(i,1,64) for i in range(3)], Q(69)+[(2.5,.5,67)], [(0,1,66),(1,1,62),(2,1,62)], [(0,1,71),(1,.5,71),(1.5,.5,72),(2,.5,71),(2.5,.5,69)], [(0,1,67),(1,1,64),(2,.5,62),(2.5,.5,62)], [(0,1,64),(1,1,69),(2,1,66)], [(0,3,67)]]
TID = [[(0,1,67),(1,1,67),(2,1,67)], [(0,2,66),(2,1,66)], [(0,1,67),(1,1,66),(2,1,64)], [(0,2,62),(2,1,69)], [(0,1,71),(1,1,69),(2,1,67)], [(0,1,74),(1,1,62),(2,.5,62),(2.5,.5,62)], [(0,1,64),(1,1,69),(2,1,66)], [(0,2,67)]]
CH = {"G":(43,[59,62,67]),"C":(48,[60,64,67]),"A":(45,[61,64,69]),"D":(50,[57,62,66]),"B":(47,[59,63,66]),"e":(40,[59,64,67])}
box = Part("box",10,gain=1.1,rev=90,pan=74); cel = Part("cel",8,gain=.9,rev=90,pan=50); harp = Part("harp",46,gain=.9,pan=44,rev=80); pad = Part("pad",49,gain=.45,rev=90)
bsn = Part("bsn",70,gain=1.3,pan=56); pz = Part("pz",45,gain=1.1,pan=80); trem = Part("trem",44,gain=1.); timp = Part("timp",47,gain=1.4); tuba = Part("tuba",58,gain=1.4); tbn = Part("tbn",57,gain=1.1)
brass = Part("brass",61,gain=1.,pan=70); strs = Part("strs",48,gain=.8,pan=44); tub = Part("tub",14,gain=.8); glk = Part("glk",9,gain=.9,pan=86); drums = Part("drums",0,ch=9,gain=.9); bass = Part("bass",32,gain=1.2); pno = Part("pno",0,gain=.7,pan=54)
# 1. storybook: music box and harp
w0 = L["c1"]["b"]-.25; bar = 1.2; b = bar/3
for i, c in enumerate("GCADBeDG"[:int(np.ceil(w0/bar))]):
    t = .05+i*bar; r, tri = CH[c]
    for q, l, n in WISH[i]:
        if t+q*b < w0+.1: box.add(t+q*b, l*b*1.6, n+12, 84); cel.add(t+q*b, l*b, n, 46)
    for q, n in enumerate([r]+tri[:2]): harp.add(t+q*b, bar, n, 62)
# 2. wind, creak, down it goes
hit = E["hit"]
for i in range(int((hit-w0)/.2)): trem.add(w0+i*.2, .24, [50+i//4, 56+i//4, 62+i//4], 44+i*3)
for j, d in enumerate((-.09, .0, .06)): timp.add(hit+d, 1., [36, 40, 33][j], 127); drums.add(hit+d, .3, [36, 41], 118)
# 3. not coming back: two sad trombone notes
t = L["c8"]["b"]+.02
for i, n in enumerate((58, 57, 56)): tbn.add(t+i*.17, .15 if i < 2 else .5, n, 92)
# 4. cheeky: bassoon and pizzicato under the pants and the chimney
t0 = L["c9"]["a"]-.1; t1 = L["c12"]["a"]-.1; bar = (t1-t0)/6; b = bar/3
for i, c in enumerate("GDeDGD"):
    t = t0+i*bar; r, tri = CH[c]
    for q, l, n in TID[i]: bsn.add(t+q*b, l*b*.6, n-12, 92)
    pz.add(t, .3, r-(12 if r > 45 else 0), 98); pz.add(t+b, .2, tri, 66); pz.add(t+2*b, .2, tri, 66)
# 5. panels land, then the full band
for i, T in enumerate(E["slam"]): timp.add(T, .6, [38, 40, 43][i], 92); drums.add(T, .4, [36, 41], 122); brass.add(T, .22, [[50,57,62],[52,59,64],[54,60,66]][i], 112)
T0 = E["pop"]; fin = L["c15"]["b"]+.22; bar = (fin-T0)/7; b = bar/3
for i in range(8): glk.add(T0-.4+i*.05, .3, [67,71,74,79,83,86,91,95][i], 80)
for i, c in enumerate("GCADBeDG"):
    t = T0+i*bar; r, tri = CH[c]; last = i == 7
    for q, l, n in WISH[i]:
        d = 1.0 if last else l*b*.85; brass.add(t+q*b, d, [n, n-12, n-5 if last else n-12], 112); glk.add(t+q*b, d, n+12, 88); strs.add(t+q*b, d, [n+12, n], 92); tub.add(t+q*b, 1.5, n, 84 if l >= 1 else 48)
    bass.add(t, b*.9, r-12 if r > 45 else r, 114); tuba.add(t, b*.7, r-12 if r > 45 else r, 100)
    if not last:
        for q in (1, 2): pno.add(t+q*b, b*.4, tri+[tri[0]+12], 92); drums.add(t+q*b, .1, 38, 74)
        drums.add(t, .2, 36, 118)
        for q in range(6): drums.add(t+q*b/2, .1, 54, 84 if q % 2 == 0 else 54)
        if i in (0, 4): drums.add(t, 1, 49, 104)
    else: drums.add(t, 1, [36, 49, 57], 120); timp.add(t, 1, 43, 120); bass.add(t, 1, 31, 110)
music = sum(p.render() for p in (box,cel,harp,pad,bsn,pz,trem,timp,tuba,tbn,brass,strs,tub,glk,drums,bass,pno))
def rms(x, a, b): return np.sqrt((x[int(a*SR):int(b*SR)]**2).mean())
marks = [(0, w0), (w0, L["c9"]["a"]-.2), (L["c9"]["a"]-.2, L["c12"]["a"]), (L["c12"]["a"], DUR)]
for (a, z), tgt in zip(marks, (.06, .09, .065, .13)): s = slice(int(a*SR), int(z*SR)); music[s] *= tgt/rms(music, a+.1, max(a+.6, z-.5))

fx = np.zeros((N, 2))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo/(SR/2), min(hi, 20000)/(SR/2)], "band", output="sos"), x)
def put(t, x, g=1., pan=0.):
    i = int(max(0, t)*SR); n = min(len(x), N-i)
    if n > 0: fx[i:i+n, 0] += x[:n]*g*min(1, 1-pan); fx[i:i+n, 1] += x[:n]*g*min(1, 1+pan)
def ns(d): return rng.standard_normal(int(d*SR))
def T(d): return np.arange(int(d*SR))/SR
def creak(d, f0, f1): t = T(d); f = np.linspace(f0, f1, len(t))*(1+.06*np.sin(44*t)); ph = np.cumsum(f)/SR; x = np.exp(-(ph % 1)*9); x = bp(x-x.mean(), 260, 2600)*np.sin(np.pi*t/d)**.6; return x/np.abs(x).max()
def slam(): t = T(.9); return np.sin(2*np.pi*(62*t+1.6*(1-np.exp(-t/.03))))*np.exp(-t/.16)*1.2 + bp(ns(.9), 120, 1600)*np.exp(-t/.09)*1.3 + bp(ns(.9), 2000, 8000)*np.exp(-t/.03)*.6 + bp(ns(.9), 300, 5000)*np.exp(-t/.35)*.12
def wood(f=190): t = T(.3); return np.sin(2*np.pi*f*t)*np.exp(-t/.05) + .6*np.sin(2*np.pi*f*2.7*t)*np.exp(-t/.03) + .5*bp(ns(.3), 500, 4000)*np.exp(-t/.02)
def clunk(): t = T(.4); return bp(ns(.4), 900, 5000)*np.exp(-t/.012)*1.6 + np.sin(2*np.pi*95*t)*np.exp(-t/.07)*1.2 + .16*np.sin(2*np.pi*118*t)*np.exp(-t/.2)
def pop(f=600): t = T(.14); return np.sin(2*np.pi*(f*t+f*2.6*t*t))*np.exp(-t/.035)
def whoosh(d=.45): return bp(ns(d), 500, 6000)*np.sin(np.pi*np.linspace(0, 1, int(d*SR)))**2
put(L["c6"]["a"]-.05, creak(1.2, 40, 90), .24)
d = hit-w0+1.4; t = T(d); base = ns(d); w = sum(bp(base, f*.8, f*1.25)*(1+.7*np.sin(6.28*(.6+f/2600)*t+p)) for f, p in ((360, 0), (600, 1.3), (880, 2.2))) + bp(base, 1500, 6000)*.2
w *= np.interp(t, [0, .5, d-1.6, d-1.0, d], [0, .5, 1, .5, 0]); put(w0-.3, w/np.abs(w).max(), .36, -.1); put(w0-.29, np.roll(w, 900)/np.abs(w).max(), .22, .4)
for q, p in ((-.07, -.5), (.0, .5), (.07, 0)): put(hit+q, slam(), .6, p)
for i in range(5): put(hit+.2+i*.06+i*i*.012, wood(300+50*i), .12, .3)
# let-go balloon: a long wet raspberry that wanders off
d = L["c7"]["a"]-hit+.1; t = T(d); f = (150+90*np.sin(5.1*t)+60*np.sin(11.7*t))*np.interp(t, [0, d], [1.15, .62]); ph = np.cumsum(f)/SR
x = np.tanh(3*np.sin(2*np.pi*ph)+1.6*np.sin(4*np.pi*ph))*(.55+.45*np.sin(2*np.pi*np.cumsum(27+9*np.sin(3*t))/SR)) + .35*ns(d); x = bp(x, 180, 3800)*np.interp(t, [0, .02, d*.6, d], [0, 1, .7, 0]); pn = .7*np.sin(4.2*t); put(hit+.05, pop(420), .5)
i = int((hit+.06)*SR); n = min(len(x), N-i); x /= np.abs(x).max(); fx[i:i+n, 0] += x[:n]*.42*np.minimum(1, 1-pn[:n]); fx[i:i+n, 1] += x[:n]*.42*np.minimum(1, 1+pn[:n])
for q, p in zip(E["spots"], (-.6, .6, 0)): put(q, clunk(), .3, p)
put(E["big"]-.02, slam(), .22); put(E["big"], pop(500), .2)
for q in (L["c12"]["a"]-.42,): put(q, whoosh(), .22)
for q, p in zip(E["slam"], (-.4, 0, .4)): put(q, slam(), .32, p); put(q, wood(150), .24, p)
put(E["pop"]-.05, whoosh(.3), .25); put(E["pop"], pop(380), .3); put(E["sign"], wood(230), .4)
t = T(.5); put(E["back"]-.5, np.sin(2*np.pi*np.cumsum(np.linspace(1500, 420, len(t)))/SR)*np.interp(t, [0, .1, .5], [0, .4, 1]), .10)
put(E["back"], slam(), .2); t = T(.22); put(E["back"]+.03, bp(np.sign(np.sin(2*np.pi*np.cumsum(np.linspace(900, 520, len(t)))/SR)), 500, 3500)*np.sin(np.pi*t/.22), .16)
ir = rng.standard_normal((int(.9*SR), 2))*np.exp(-np.arange(int(.9*SR))/SR/.18)[:, None]; ir /= np.sqrt((ir**2).sum(0)); fx += np.stack([fftconvolve(fx[:, c], ir[:, c])[:N] for c in (0, 1)], 1)*.14

# narration: cleaned, evened out, warm; everything else ducks under it
vo = np.zeros(N)
for l in TJ["lines"]:
    r, a = wavfile.read(here/f"assets/vo/{l['id']}.wav"); a = a.astype(float)/32768; a = np.interp(np.arange(0, len(a), r/SR), np.arange(len(a)), a); a = bp(a, 70, 16000)
    e = np.sqrt(np.convolve(a**2, np.ones(1500)/1500, "same"))+1e-4; a *= (np.maximum(e, .04)/.12)**-.30; a -= .12*bp(a, 180, 420); a += .28*bp(a, 2400, 7000); a *= .17/np.sqrt((a[e > .02]**2).mean()); a *= {'c6': 1.22, 'c12': 1.1, 'c15': 1.25}.get(l['id'], 1.05); a = np.tanh(a*1.15)/1.15
    i = int(l["a"]*SR); n = min(len(a), N-i); vo[i:i+n] += a[:n]
e = np.convolve(np.abs(vo), np.ones(int(.05*SR))/int(.05*SR), "same"); act = np.clip(e/.03, 0, 1); k = int(.22*SR); g = np.clip(np.convolve(act, np.ones(k)/k, "same")*1.15, 0, 1)
# hollow out the speech range of music and effects while he talks (clear, not muffled), and sit the music lower overall
def dip(x):
    mid = sosfilt(butter(2, [300/(SR/2), 5000/(SR/2)], "band", output="sos"), x, axis=0); return x - mid*(.60*g)[:, None]
music = dip(music)*.62; fx = dip(fx)
late = np.interp(tl, [L["c12"]["a"]-.01, L["c12"]["a"]], [0, 1]); music *= (1-g*(.56+.16*late))[:, None]; fx *= (1-.72*g)[:, None]
fade = np.interp(tl, [0, DUR-.9, DUR-.05], [1, 1, 0])[:, None]; bed = (music+fx*.8)*fade; y = bed+vo[:, None]
y = np.tanh(y*.9)/.9; y *= .95/max(.95, np.abs(y).max()); wavfile.write(here/"assets/soundtrack.wav", SR, (y*32767).astype("int16"))
print("voice above everything else, dB:", {l["id"]: round(20*np.log10(np.sqrt((vo[int(l['a']*SR):int(l['b']*SR)]**2).mean())/rms(bed, l["a"], l["b"])), 1) for l in TJ["lines"]})
