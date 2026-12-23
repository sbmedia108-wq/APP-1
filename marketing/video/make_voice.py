"""Story narration (Kokoro TTS, Apache-2.0). KOKORO=folder with k.onnx + v.bin.
Writes assets/vo/cN.wav and timeline.json, which drives both the picture and the music."""
import os, pathlib, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
here = pathlib.Path(__file__).parent; m = pathlib.Path(os.environ["KOKORO"]); k = Kokoro(str(m/"k.onnx"), str(m/"v.bin"))
out = here/"assets/vo"; out.mkdir(exist_ok=True, parents=True)
# id, words on screen, pause before (s), speed, how it is said (if spelt differently)
L = [("c1","’Twas the night before Christmas, and all down the road,",.25,1.05,"Twas the night before Christmas, and all down the road,"),
 ("c2","every rooftop was sparkling, every front window glowed.",.12,1.05,None),
 ("c3","But behind number nine stood a sorrowful sight:",.3,1.02,None),
 ("c4","a fence that was praying to last through the night.",.12,1.02,None),
 ("c5","Then the wind gave a blow,",.5,.98,None),
 ("c6","and the fence gave a crack…",.2,.95,"and the fence gave a crack."),
 ("c7","And next door’s blow-up snowman?",1.75,1.0,"And next door's blow-up snowman?"),
 ("c8","He’s not coming back.",.25,.95,"He's not coming back."),
 ("c9","Now the whole street can see, and they can’t help but stare,",.5,1.05,"Now the whole street can see, and they can't help but stare,"),
 ("c10","at your dad’s extra-large Christmas underwear.",.15,1.0,"at your dad's extra large Christmas underwear."),
 ("c11","But a fence won’t fit down the chimney, you see.",.6,1.03,"But a fence won't fit down the chimney, you see."),
 ("c12","So call the Boundary Boys,",.35,1.0,None),
 ("c13","and leave it to me.",.12,.98,None),
 ("c14","Merry Christmas from the Boundary Boys!",1.0,1.02,None),
 ("c15","Oh. He’s back.",1.0,.92,"Oh. He's back.")]
t, tl = 0, []
for n, txt, gap, sp, say in L:
    a, sr = k.create(say or txt, voice="bm_george", speed=sp*1.13, lang="en-gb"); i = np.where(np.convolve(np.abs(a), np.ones(240)/240, 'same') > .012)[0]; a = a[max(0, i[0]-240):i[-1]+500]
    sf.write(out/f"{n}.wav", a/np.abs(a).max()*.9, sr); t += gap; d = len(a)/sr; tl.append(dict(id=n, text=txt, a=round(t, 3), b=round(t+d, 3))); t += d
json.dump(dict(lines=tl, dur=round(t+1.3, 2)), open(here/"timeline.json", "w"), indent=0, ensure_ascii=False)
for l in tl: print(l["id"], l["a"], l["b"], l["text"])
print("dur", t+1.3)
