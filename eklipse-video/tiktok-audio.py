"""Score for the vertical film. 120 bpm grid anchored so downbeats land on sunrise (1.75s) and the eclipse (17.75s)."""
import numpy as np, subprocess, wave
SR=44100; D=25.0; N=int(SR*D); rng=np.random.default_rng(7); A0=1.75
CUE={1:.35,2:4.75,3:8.25,4:16.2,5:19.9}
f=lambda m:440*2**((m-69)/12); X=lambda L:np.arange(int(L*SR))/SR
mus=np.zeros((N,2)); drm=np.zeros((N,2)); sfx=np.zeros((N,2))
def add(b,s,t,pan=0,g=1):
    i=int(t*SR); n=min(len(s),N-i)
    if n>0: b[i:i+n,0]+=s[:n]*g*np.cos((pan+1)*np.pi/4)*1.414; b[i:i+n,1]+=s[:n]*g*np.sin((pan+1)*np.pi/4)*1.414
def piano(m,L=2.4):
    t=X(L); return sum(a*np.sin(2*np.pi*f(m)*k*(1+.0004*k*k)*t)*np.exp(-t*(1.4+1.0*k)) for k,a in [(1,1),(2,.45),(3,.18),(4,.08)])*np.minimum(1,t/.005)*np.minimum(1,(L-t)/.2)
def pad(m,L,at=.5):
    t=X(L); return sum(np.sin(2*np.pi*f(m)*d*t+p)+.3*np.sin(4*np.pi*f(m)*d*t+p) for d,p in [(.997,0),(1,1.3),(1.003,2.6)])*np.clip(t/at,0,1)*np.clip((L-t)/.9,0,1)
def noise(L,lo,hi):
    n=int(L*SR); q=np.fft.rfftfreq(n,1/SR); s=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))*np.exp(-((np.log(q+1)-np.log((lo*hi)**.5))/.7)**2),n); return s/abs(s).max()
kick=lambda:(lambda t:np.sin(2*np.pi*(48*t+3.2*(1-np.exp(-t*28))))*np.exp(-t*9))(X(.4))
hat=noise(.07,6000,12000)*np.exp(-X(.07)*70)
ch=[(50,[62,66,69,73]),(47,[62,66,69,74]),(43,[62,67,71,74]),(45,[61,64,69,71])]
for m in [50,57,62,66]: add(mus,pad(m,2.6,.02),0,(m%3-1)/3,.035)
for b in range(12):
    t=A0+2*b; r,c=ch[b%4]
    if t>=D: break
    build=b==7; night=b>=8
    for m in c: add(mus,pad(m-12,2.8),t,(m%5-2)/4,.030)
    add(mus,pad(r-12,2.4,.05),t,0,.085)
    for i in range(8):
        p=[0,2,1,3,2,1,3,2][i]; add(mus,piano(c[p]+(12 if i in(3,6) else 0)),t+i*.25,(-.4,.4)[i%2],(.085 if i%4==0 else .06)*(.6 if build else 1))
    if b>=3 and not build:
        for i in range(4): add(drm,kick(),t+i*.5,0,.20)
        for i in range(8): add(drm,hat,t+i*.25+(0 if i%2 else .012),.25*(-1)**i,.035 if i%2 else .015)
def tick(m): x=X(.5); return np.sin(2*np.pi*f(m)*x)*np.exp(-x*16)*np.minimum(1,x/.003)
add(sfx,noise(1.7,250,1600)*np.sin(np.linspace(0,np.pi,int(1.7*SR)))**2,1.3,0,.12)
r=noise(2.0,500,5000)*np.linspace(0,1,2*SR)**2.5; add(sfx,r,15.75,0,.15)                       # riser into the eclipse
add(sfx,noise(1.9,150,900)*np.exp(-X(1.9)*2.4),17.75,0,.22); x=X(1.6); add(sfx,np.sin(2*np.pi*(40*x+2.5*(1-np.exp(-x*12))))*np.exp(-x*2.6),17.75,0,.34)
for i,t in enumerate([8.2,9.83,11.48,11.95,12.17,12.39,13.43]): add(sfx,tick([86,90,93][i%3]),t,0,.035)
for i in range(9): add(sfx,tick([74,78,81,86,90,93,98,102,105][i]),18.1+i*.118,(-.4,.4)[i%2],.028)  # floors lighting up
L=int(2*SR); ir=rng.standard_normal((L,2))*np.exp(-np.arange(L)/SR*3)[:,None]; ir/=np.sqrt((ir**2).sum(0)); dry=mus+sfx; M=2**21
wet=np.fft.irfft(np.fft.rfft(dry,M,axis=0)*np.fft.rfft(ir,M,axis=0),M,axis=0)[:N]
vo=np.zeros(N)
for k,t in CUE.items():
    s=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'voice-tiktok/{k}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32); i=int(t*SR); vo[i:i+len(s)]+=s
vo*=.14/np.sqrt((vo[abs(vo)>.02]**2).mean())
def smooth(v,s): w=int(s*SR); C=np.cumsum(np.r_[np.full(w,v[0]),v,np.full(w,v[-1])]); return ((C[2*w:]-C[:-2*w])/(2*w))[:N]
act=smooth(np.clip(smooth((abs(vo)>.01).astype(float),.15)*2,0,1),.1)
bed=(dry+drm+wet*.3)*(1-.5*act)[:,None]*.85; x=bed+vo[:,None]; T=np.arange(N)/SR; x*=(np.clip(T/.02,0,1)*np.clip((D-T)/.35,0,1))[:,None]
print('peak',abs(x).max(),'voice over bed dB',20*np.log10(np.sqrt((vo[abs(vo)>.02]**2).mean())/np.sqrt((bed[act>.9]**2).mean())))
x/=max(1,abs(x).max()/.95); w=wave.open('mix-tiktok.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
