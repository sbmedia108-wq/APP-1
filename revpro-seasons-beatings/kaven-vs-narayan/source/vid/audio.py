# Original synth score: "Carol of the Bells" motif (Leontovych, public domain) over heavy bass, plus impact FX
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
sr=48000;D=13.4;n=int(sr*D);rng=np.random.default_rng(3);mix=np.zeros((n,2));B=.66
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
# Impact FX laid under Rev Pro's own intro music
BT=60/99;bt=lambda k:.12+k*BT
H=dict(o1=bt(0),o2=bt(1),card1=bt(2),card2=bt(3),city=bt(4),jj=bt(6),sha=bt(8),face=bt(10),vs=bt(12),title=bt(14),bars=bt(15))
for k,g in dict(o1=.65,o2=.65,card1=.5,card2=.6,city=.6,jj=.7,sha=.7,face=.55,vs=1.1,title=.6,bars=1.).items():
    put(boom(),H[k],g)
    if k in('jj','sha','face','vs'):put(whoosh(),H[k]-.45,.5,{'jj':-.6,'sha':.6}.get(k,0))
put(glass(),H['vs'],.8);put(glass(),H['card2'],.4);put(glass(),H['bars'],.25)
def thunder(d=1.7):
    t=T(d);c=filt(nz(d),'high',900)*np.exp(-t*16)*(rng.random(len(t))>.2)*.9;return c+filt(nz(d),'low',240)*np.exp(-t*2.6)*2.6*(1+.6*np.sin(2*np.pi*7*t))
def roar(d=1.2):
    t=T(d);return filt(nz(d),'bandpass',[90,900])*np.minimum(1,t*9)*np.exp(-t*2.4)*(1+.5*filt(nz(d),'low',14)*20)
put(thunder(),H['city'],.42);put(roar(),H['jj']-.08,.75,-.3);put(thunder(),H['sha'],.5,.3);put(thunder(),H['vs'],.45);put(roar(),H['vs'],.4)
_,x=wavfile.read('../../rpw/intro.wav');s0=int((87.443-.12)*sr);mu=x[s0:s0+n]/32768.
k=int(.03*sr);mu[:k]*=np.linspace(0,1,k)[:,None]
mu/=np.abs(mu).max();fx=mix/np.abs(mix).max()
db=lambda v:20*np.log10(np.sqrt((v**2).mean()))
print('music rms %.1f fx rms %.1f'%(db(mu),db(fx*.42)))
o=mu*.8+fx*.42;e=np.ones(n);k=int(.4*sr);e[-k:]=np.linspace(1,0,k)
o=np.tanh(o*e[:,None]*1.05)*.93;wavfile.write('score.wav',sr,(o*32767).astype(np.int16))
