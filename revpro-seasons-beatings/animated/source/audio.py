# Original synth score: "Carol of the Bells" motif (Leontovych, public domain) over heavy bass, plus impact FX
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=48000;D=12;n=sr*D;rng=np.random.default_rng(3);mix=np.zeros((n,2));B=.66
def put(x,t,g=1,pan=0):
    i=int(t*sr); x=x[:max(0,n-i)]; mix[i:i+len(x),0]+=x*g*(1-max(0,pan)); mix[i:i+len(x),1]+=x*g*(1+min(0,pan))
T=lambda d:np.arange(int(sr*d))/sr
def filt(x,k,f): return sosfilt(butter(2,f,k,fs=sr,output='sos'),x)
nz=lambda d:rng.standard_normal(int(sr*d))
def bell(f,d=1.1):
    t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*k) for m,a,k in[(1,.6,3),(2,.35,5),(2.76,.22,8),(5.4,.12,14)])
def boom(d=1.3,f=46):
    t=T(d);return np.tanh(2.2*np.sin(2*np.pi*(f*t+7*(1-np.exp(-t*22))))*np.exp(-t*3.6))+.55*filt(nz(d),'low',2200)*np.exp(-t*24)
def snare(): t=T(.3);return filt(nz(.3),'high',1300)*np.exp(-t*17)*.5+np.sin(2*np.pi*190*t)*np.exp(-t*24)*.5
def kick(): t=T(.35);return np.tanh(2*np.sin(2*np.pi*(48*t+5*(1-np.exp(-t*38))))*np.exp(-t*9))
def gtr(f,d):
    t=T(d);x=sum(((f*m*q*t)%1-.5) for m in(1,1.4983,2) for q in(1,1.004));return filt(filt(np.tanh(x*3.2),'low',3400),'high',70)*np.minimum(1,(d-t)*40).clip(0)*np.minimum(1,t*300)
def whoosh(d=.45):
    t=T(d)/d;return filt(nz(d),'bandpass',[350,3800])*t**3
def glass():
    d=1.3;t=T(d);x=filt(nz(d),'high',3500)*np.exp(-t*11)*.6
    for _ in range(34):
        a=int(rng.uniform(0,.55)*sr);tt=T(.35);x[a:a+len(tt)]+=(np.sin(2*np.pi*rng.uniform(2600,8800)*tt)*np.exp(-tt*rng.uniform(14,40))*.13)[:len(x)-a]
    return x
def sleigh(): t=T(.16);return sum(np.sin(2*np.pi*f*t) for f in(5210,6130,7420,8350))*.08*np.exp(-t*26)+filt(nz(.16),'high',6000)*np.exp(-t*32)*.16
Bb,A,G=932.33,880.,783.99
for b in range(17):                                   # ostinato, 3/4 bar = .66s
    t0=.33+b*B
    if t0>11.2:break
    for o,f in[(0,Bb),(B/3,A),(B/2,Bb),(B*2/3,G)]:
        put(bell(f),t0+o,.17,.25*(-1)**b); put(bell(f/2),t0+o,.08)
    for k in range(6):put(sleigh(),t0+k*B/6,.55 if k%2==0 else .3,-.3)
root=[98.0,87.31,77.78,73.42]
for b in range(14):
    t0=1.98+b*B
    if t0>10.6:break
    r=root[b%4]/1; put(gtr(r/1,B*.47),t0,.11); put(gtr(r,B*.16),t0+B/2,.1); put(gtr(r,B*.3),t0+B*2/3,.1)
    put(kick(),t0,.55); put(kick(),t0+B/2,.35); put(snare(),t0+B*2/3,.42)
put(gtr(98,1.5)*np.exp(-T(1.5)*1.6),11.22-.0,.13);put(bell(G,.7),11.22,.2)
C=dict(card1=.33,card2=1.155,city=1.98,jj=2.64,sha=3.96,face=5.28,vs=5.94,title=6.6)
for k,g in dict(card1=.6,card2=.75,city=.7,jj=.8,sha=.8,face=.6,vs=1.1,title=.85).items():
    put(boom(),C[k],g*.75)
    if k in('jj','sha','face','vs','title'):put(whoosh(),C[k]-.45,.4,{'jj':-.6,'sha':.6}.get(k,0))
put(glass(),C['vs'],.75);put(glass(),C['card2'],.35);put(whoosh(.35),7.25,.18)
mix[int(5.72*sr):int(5.93*sr)]*=.25                      # breath before the VS smash
e=np.ones(n);k=int(.5*sr);e[-k:]=np.linspace(1,0,k);mix*=e[:,None]
mix=np.tanh(mix*1.15);mix*=.89/np.abs(mix).max()
wavfile.write('score.wav',sr,(mix*32767).astype(np.int16))
print('rms per s',[round(float(20*np.log10(np.sqrt((mix[i*sr:(i+1)*sr]**2).mean()))),1) for i in range(D)])
