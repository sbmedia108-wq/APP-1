"""Voiceover lines (Kokoro TTS, Apache-2.0). KOKORO=folder with k.onnx + v.bin. Writes assets/vo/*.wav"""
import os, pathlib, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
m = pathlib.Path(os.environ["KOKORO"]); k = Kokoro(str(m/"k.onnx"), str(m/"v.bin"))
out = pathlib.Path(__file__).parent/"assets/vo"; out.mkdir(exist_ok=True, parents=True)
N, D, G, F = "bm_george", "bm_lewis", "bf_isabella", "bm_fable"
L = [("n1",N,"Your fence, this Christmas.",1.2),("n2",N,"Structural wheelie bin.",1.25),
 ("dad1",D,"It'll see us through to New Year.",1.05),("nan1",G,"Is it meant to lean like that?",.95),("dog",F,"Don't mind me!",1.0),
 ("n3",N,"Then comes... Boxing Day.",1.12),("dad2",D,"It was like that already.",1.05),
 ("n4",N,"Now I have a nail gun!",1.15),("n5",N,"Sorted!",1.0),("dad3",D,"I loosened it for him.",1.0),
 ("n6",N,"Fence down? Send us a photo.",1.0),("n7",N,"Merry Christmas, from the Boundary Boys!",1.05)]
for n, v, t, s in L:
    a, sr = k.create(t, voice=v, speed=s, lang="en-gb"); i = np.where(np.abs(a) > .012)[0]; a = a[max(0, i[0]-300):i[-1]+1200]
    sf.write(out/f"{n}.wav", a/np.abs(a).max()*.9, sr); print(f"{n:5} {len(a)/sr:.2f}s  {t}")
# Santa's three hos, split so each lands on a fence panel
a, sr = k.create("Ho, ho, ho!", voice="am_santa", speed=.9, lang="en-gb")
for i, (b, e) in enumerate(((.05, .50), (.62, 1.01), (1.02, len(a)/sr))):
    c = a[int(b*sr):int(e*sr)].copy(); f = int(.03*sr); c[-f:] *= np.linspace(1, 0, f); sf.write(out/f"ho{i+1}.wav", c/np.abs(c).max()*.9, sr)
