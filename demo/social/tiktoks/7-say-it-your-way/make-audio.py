"""Mixes audio.wav: the voiceover, the app's own sounds, small pops, and a quiet plucked tune written here (no licence needed).
python3 make-audio.py   (needs numpy and ffmpeg)"""
import numpy as np, subprocess, os
H=os.path.dirname(os.path.abspath(__file__)); SR=44100; DUR=30.9; OFF=.15; N=int(SR*DUR); t=np.arange(N)/SR
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout,np.float32).copy()
def put(b,x,at,g=1):
    i=int(at*SR); x=x[:max(0,N-i)]; b[i:i+len(x)]+=x*g
v=load(H+"/voiceover-maeve.mp3"); v*=.8/np.abs(v).max(); voice=np.zeros(N); put(voice,v,OFF)
def pluck(f,d=.9):
    x=np.arange(int(SR*d))/SR; return (np.sin(2*np.pi*f*x)*np.exp(-5*x)+.35*np.sin(4*np.pi*f*x)*np.exp(-9*x)+.12*np.sin(8*np.pi*f*x)*np.exp(-16*x))*np.minimum(1,x/.004)
m=lambda n:440*2**((n-69)/12)
music=np.zeros(N); beat=60/104; ch=[[48,60,64,67],[45,57,60,64],[41,57,60,65],[43,59,62,67]]
for b in range(int(DUR/beat*2)):
    c=ch[(b//8)%4]; at=b*beat/2
    if b%8==0: put(music,pluck(m(c[0]),1.8),at,.9)
    if b%8 in(0,3,4,6): put(music,pluck(m(c[1+(b*2%3)]+12)),at,.45)
env=np.convolve(np.abs(voice),np.ones(6000)/6000,"same"); music*=(.10-.055*np.clip(env/.06,0,1))      # dips under the voice
music*=np.clip((DUR-t)/1.6,0,1)
fx=np.zeros(N); rng=np.random.default_rng(1)
def pop(f=420):
    x=np.arange(int(SR*.12))/SR; return np.sin(2*np.pi*(f*x+f*2.2*x*x))*np.exp(-34*x)
def whoosh(d=.42):
    n=int(SR*d); r=np.convolve(rng.standard_normal(n),np.ones(24)/24,"same"); return r*np.sin(np.pi*np.arange(n)/n)**2
for a in(4.3,6.86,8.62,10.72,12.86,21.72,24.72): put(fx,whoosh(),a+OFF,.28)
for a in(1.68,11.02,24.98): put(fx,pop(300),a+OFF,.3)
for a in(12.2,12.32,12.44): put(fx,pop(520+900*(a-12.2)),a+OFF,.22)
for a in(3.62,3.8): put(fx,pop(150),a+OFF,.4)
A=H+"/../../../../app/assets/sounds/"; st=load(A+"step.wav"); wd=load(A+"well_done.wav")
for a in(13.28,14.88,15.62,17.5,19.18): put(fx,st/np.abs(st).max(),a+OFF,.16)
put(fx,wd/np.abs(wd).max(),23.75+OFF,.2)
mix=voice+music+fx; pk=np.abs(mix).max()
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","-","-af","loudnorm=I=-14:TP=-1.5:LRA=11","-ar","44100","-ac","2",H+"/audio.wav"],input=mix.astype(np.float32).tobytes(),check=True)
w=(t>5)&(t<10); print("peak",round(pk,2),"voice/music dB",round(20*np.log10(np.sqrt((voice[w]**2).mean())/np.sqrt((music[w]**2).mean())),1),"voice/fx",round(20*np.log10(np.sqrt((voice**2).mean())/np.sqrt((fx**2).mean())),1))
