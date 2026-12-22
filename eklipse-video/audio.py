"""Original score + soft SFX (numpy), narration placed on cue, music ducked under it. Writes mix.wav."""
import numpy as np, subprocess, wave
SR=44100; D=49.0; N=int(SR*D); rng=np.random.default_rng(4)
CUE={1:.8,2:6.0,3:11.2,4:20.6,5:30.5,6:37.2,7:42.0}
f=lambda m:440*2**((m-69)/12)
mus=np.zeros((N,2)); wet=np.zeros((N,2)); sfx=np.zeros((N,2))
def add(b,s,t,pan=0,g=1):
    i=int(t*SR); n=min(len(s),N-i)
    if n>0: b[i:i+n,0]+=s[:n]*g*np.cos((pan+1)*np.pi/4); b[i:i+n,1]+=s[:n]*g*np.sin((pan+1)*np.pi/4)
def piano(m,L=3.2):
    t=np.arange(int(L*SR))/SR; s=sum(a*np.sin(2*np.pi*f(m)*k*(1+.0004*k*k)*t)*np.exp(-t*(1.1+.9*k)) for k,a in [(1,1),(2,.42),(3,.16),(4,.07)])
    return s*np.minimum(1,t/.006)*np.minimum(1,(L-t)/.2)
def pad(m,L):
    t=np.arange(int(L*SR))/SR; s=sum(np.sin(2*np.pi*f(m)*d*t+p)+.25*np.sin(4*np.pi*f(m)*d*t+p) for d,p in [(.9975,0),(1,1.3),(1.0025,2.6)])
    return s*np.clip(t/1.1,0,1)*np.clip((L-t)/1.3,0,1)
bar=2.4; ch=[(50,[62,66,69,73]),(47,[62,66,69,74]),(43,[62,67,71,74]),(45,[61,64,69,71])]
bars=int(np.ceil(D/bar))
for b in range(bars):
    r,c=ch[(b//1)%4]; t=b*bar
    if t>46.5: r,c=ch[0]
    for m in c: add(mus,pad(m-12,bar+1.2),t,(m%5-2)/4,.030)
    add(mus,pad(r-12,bar+.8),t,0,.075)
    if t>46.5: [add(mus,piano(m,2.5),t,0,.05) for m in c]; continue
    pat=[0,2,1,3,2,1,3,2] if 6<=t<41 else [0,None,2,None,1,None,3,None]
    for i,p in enumerate(pat):
        if p is not None: add(mus,piano(c[p]+(12 if i%4==3 else 0)),t+i*bar/8,(-.35,.35)[i%2],.085*(1 if i%4==0 else .72))
    if 11<=t<40.5:
        for i in range(4):   # soft pulse
            x=np.arange(int(.28*SR))/SR; add(mus,np.sin(2*np.pi*(52*x+9*(1-np.exp(-x*30))/10))*np.exp(-x*13),t+i*bar/4,0,.17)
def whoosh(L,lo,hi):
    n=int(L*SR); F=np.fft.rfft(rng.standard_normal(n)); q=np.fft.rfftfreq(n,1/SR); s=np.fft.irfft(F*np.exp(-((np.log(q+1)-np.log((lo*hi)**.5))/.75)**2),n); return s/abs(s).max()*np.sin(np.linspace(0,np.pi,n))**2
for t,L,g in [(5.2,1.9,.13),(19.8,1.6,.08),(29.5,1.4,.10),(36.1,1.3,.09),(40.8,1.8,.13)]: add(sfx,whoosh(L,250,1400),t,0,g)
def tick(m): x=np.arange(int(.5*SR))/SR; return np.sin(2*np.pi*f(m)*x)*np.exp(-x*16)*np.minimum(1,x/.003)
for i,t in enumerate([11.2,12.72,14.22,15.82,17.8,20.75,22.1,22.9,23.85,24.85,31.35,32.25,33.22,34.45,37.25,38.05,38.85]): add(sfx,tick([86,90,93][i%3]),t,0,.035)
add(sfx,tick(38)*1.0,40.75,0,.25)
ir=rng.standard_normal((int(2.4*SR),2))*np.exp(-np.arange(int(2.4*SR))/SR*2.6)[:,None]; ir/=np.sqrt((ir**2).sum(0))
M=2**int(np.ceil(np.log2(N+len(ir)))); dry=mus+sfx
wet=np.fft.irfft(np.fft.rfft(dry,M,axis=0)*np.fft.rfft(ir,M,axis=0),M,axis=0)[:N]
vo=np.zeros(N)
for k,t in CUE.items():
    s=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'voice/{k}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32)
    i=int(t*SR); vo[i:i+len(s)]+=s/np.sqrt((s[abs(s)>.02]**2).mean())*.13
w=int(.35*SR); env=np.convolve((abs(vo)>.01).astype(float),np.hanning(w)/np.hanning(w).sum(),'same') if False else None
C=np.cumsum(np.r_[np.zeros(w),(abs(vo)>.01),np.zeros(w)]); act=np.clip((C[2*w:]-C[:-2*w])/(w*.5),0,1); act=act[:N]
sm=int(.25*SR); C=np.cumsum(np.r_[np.full(sm,act[0]),act,np.full(sm,act[-1])]); act=((C[2*sm:]-C[:-2*sm])/(2*sm))[:N]
bed=(mus+sfx+wet*.35)*(1-.52*act)[:,None]*.9
x=bed+vo[:,None]; T=np.arange(N)/SR; x*=(np.clip(T/.4,0,1)*np.clip((D-T)/1.6,0,1))[:,None]
print('peak',abs(x).max(),'vo rms/bed rms dB',20*np.log10(np.sqrt((vo[abs(vo)>.02]**2).mean())/np.sqrt((bed[act>.9]**2).mean())))
x=x/max(1,abs(x).max()/.95); w=wave.open('mix.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
