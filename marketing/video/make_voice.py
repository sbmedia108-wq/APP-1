"""Story narration (Kokoro TTS, Apache-2.0). KOKORO=folder with k.onnx + v.bin.
Writes assets/vo/cN.wav and timeline.json, which drives both the picture and the music."""
import os, pathlib, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
here = pathlib.Path(__file__).parent; m = pathlib.Path(os.environ["KOKORO"]); k = Kokoro(str(m/"k.onnx"), str(m/"v.bin"))
out = here/"assets/vo"; out.mkdir(exist_ok=True, parents=True)
# id, words on screen, pause before (s), speed, how it is said (if spelt differently)
L = [("c1","’Twas the night before Christmas,",.15,1.04,"Twas the night before Christmas,"),
 ("c6","and the fence gave a crack…",.12,.98,"and the fence gave a crack."),
 ("c7","And next door’s blow-up snowman?",1.35,1.02,"And next door's blow-up snowman?"),
 ("c8","He’s not coming back.",.2,.98,"He's not coming back."),
 ("c9","Now the whole street can see, and they can’t help but stare,",.35,1.08,"Now the whole street can see, and they can't help but stare,"),
 ("c10","at your dad’s extra-large Christmas underwear.",.1,1.04,"at your dad's extra large Christmas underwear."),
 ("c12","So call the Boundary Boys, and we’ll soon put it right.",.45,1.05,"So call the Boundary Boys, and we'll soon put it right."),
 ("c13","Now your dad’s Christmas pants are kept well out of sight.",.45,1.06,"Now your dad's Christmas pants are kept well out of sight."),
 ("c14","Merry Christmas from the Boundary Boys!",.4,1.05,None),
 ("c15","Oh! He’s back!",.75,1.0,"Oh! He's back!")]
import pyworld
def excited(a, sr):                      # bigger pitch swings, higher and brighter: properly pleased to see him
    x = a.astype(np.float64); f, tt = pyworld.harvest(x, sr, f0_floor=70, f0_ceil=420); sp = pyworld.cheaptrick(x, f, tt, sr); ap = pyworld.d4c(x, f, tt, sr)
    v = f > 0; m = np.exp(np.log(f[v]).mean()); f[v] = 1.30*m*(f[v]/m)**1.75; return pyworld.synthesize(np.clip(f, 0, 400), sp, ap, sr).astype(np.float32)
only = os.environ.get('ONLY', '').split(',') if os.environ.get('ONLY') else None      # re-record single lines, keep the timing
if only: L = [l for l in L if l[0] in only]
t, tl = 0, []
for n, txt, gap, sp, say in L:
    ph = k.tokenizer.phonemize(say or txt, "en-gb").replace("snˈəʊmən", "snˈəʊmˌan").replace("eə", "ɛː")      # say snow-MAN, not snow-mun; long vowel in stare/underwear
    a, sr = k.create(ph, voice="bm_george", speed=sp*1.13, is_phonemes=True)
    if n == "c15": a = excited(a, sr)
    i = np.where(np.convolve(np.abs(a), np.ones(240)/240, 'same') > .012)[0]; a = a[max(0, i[0]-240):i[-1]+1500]
    sf.write(out/f"{n}.wav", a/np.abs(a).max()*.9, sr); t += gap; d = len(a)/sr; tl.append(dict(id=n, text=txt, a=round(t, 3), b=round(t+d, 3))); t += d
if not only: json.dump(dict(lines=tl, dur=round(t+1.7, 2)), open(here/"timeline.json", "w"), indent=0, ensure_ascii=False)
for l in tl: print(l["id"], l["a"], l["b"], l["text"])
print("dur", t+1.7)
