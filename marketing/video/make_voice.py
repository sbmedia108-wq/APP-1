"""Narration: Fish Audio (s3-pro), voice "Andy – British Male Storyteller & Narrator" 5221ebea09ab4d4a82b3030a345c65a8.
Cuts the two recordings into lines, sets the gaps between them, and writes timeline.json (with word timings)."""
import pathlib, json, subprocess, numpy as np
from scipy.io import wavfile
here = pathlib.Path(__file__).parent; out = here/"assets/vo"; out.mkdir(exist_ok=True); SR = 44100
def load(n): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",str(here/f"assets/fish/{n}.mp3"),"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout, np.float32)
S, E = load("story"), load("ending")
# id, words on screen, gap before, recording, start of each word, end of line (seconds in the recording)
L = [("c1","’Twas the night before Christmas,",.15,S,[0,.16,.32,.56,.88],1.62),
 ("c6","and the fence gave a crack…",.2,S,[1.84,1.92,2.0,2.48,2.64,2.72],3.40),
 ("c7","And next door’s blow-up snowman?",1.3,S,[4.4,4.56,4.8,5.04,5.36],6.05),
 ("c8","He’s not coming back.",.3,S,[6.56,6.8,7.04,7.28],7.85),
 ("c9","Now the whole street can see, and they can’t help but stare,",.35,S,[8.56,8.8,8.88,9.2,9.6,9.76,10.4,10.48,10.56,10.96,11.28,11.44],12.12),
 ("c10","at your dad’s extra-large Christmas underwear.",.12,S,[12.32,12.48,12.64,13.28,14.16,14.72],15.58),
 ("c12","So call the Boundary Boys, and we’ll soon put it right.",.45,S,[16.32,16.48,16.8,16.88,17.28,17.84,17.92,18.08,18.48,18.64,18.72],19.20),
 ("c13","Now your dad’s Christmas pants are kept well out of sight.",.45,S,[19.92,20.08,20.24,20.64,21.12,21.76,21.84,22.16,22.48,22.64,22.72],23.40),
 ("c14","Merry Christmas from the Boundary Boys!",.35,E,[0,.4,.88,1.12,1.14,1.6],2.42),
 ("c15","Oh! He’s back!",.7,E,[3.44,4.24,4.48],5.25)]
t, tl = 0, []
for n, txt, gap, src, w, end in L:
    assert len(w) == len(txt.split()), n; pre = min(.07, w[0]); a = src[int((w[0]-pre)*SR):int((end+.12)*SR)].copy(); f = int(.05*SR); a[-f:] *= np.linspace(1, 0, f); a[:200] *= np.linspace(0, 1, 200)
    t += gap; wavfile.write(out/f"{n}.wav", SR, (a/np.abs(a).max()*.9*32767).astype("int16")); d = end-w[0]+pre
    tl.append(dict(id=n, text=txt, a=round(t, 3), b=round(t+d, 3), w=[round(t+x-w[0]+pre, 3) for x in w])); t += d
json.dump(dict(lines=tl, dur=round(t+1.7, 2)), open(here/"timeline.json", "w"), indent=0, ensure_ascii=False); print("length", round(t+1.7, 2))
