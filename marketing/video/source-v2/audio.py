import numpy as np,subprocess
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
SR=44100;B=60/92;D=16.8;N=int(SR*D);rng=np.random.default_rng(4)
vo=np.frombuffer(subprocess.run('ffmpeg -v error -i george1.mp3 -f f32le -ac 1 -ar 44100 -'.split(),capture_output=True).stdout,np.float32)
V=np.zeros(N);i=int(.25*SR);V[i:i+len(vo)]=vo
F=lambda x,f,k:sosfilt(butter(2,f,k,fs=SR,output='sos'),x);T=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12)
M=np.zeros(N)
def put(x,t,g):
    i=int(t*SR);n=min(len(x),N-i)
    if n>0:M[i:i+n]+=x[:n]*g
def ep(m,d):
    t=T(d);f=hz(m);return np.sin(2*np.pi*f*t+1.1*np.exp(-5*t)*np.sin(4*np.pi*f*t))*np.exp(-1.5*t)*np.minimum(1,t/.008)*np.minimum(1,(d-t)/.08)
t=T(.3);K=np.sin(2*np.pi*(46*t+3*(1-np.exp(-30*t))))*np.exp(-11*t)
t=T(.2);S=F(rng.normal(size=len(t)),[1200,5500],'band')*np.exp(-24*t)
t=T(.06);H=F(rng.normal(size=len(t)),7500,'high')*np.exp(-70*t)
P=[(41,[60,64,67,69]),(43,[59,62,65,69]),(45,[60,64,67,71]),(48,[59,62,64,67])]
for b in range(24):
    r,c=P[(b//4)%4];s=b*B
    if b%4==0:
        for k,m in enumerate(c):put(ep(m,B*2.4),s+k*.012,.17)
    if b%4==2:
        for m in c:put(ep(m,B*1.4),s+B*.5,.11)
    if b<23:
        if b%4 in(0,2):put(K,s,.8)
        if b%4==2:put(K,s+B*.5,.5)
        if b%2:put(S,s,.32)
        for q in(0,.56):put(H,s+q*B,.12)
    if b%4 in(0,2,3):put(np.tanh(1.5*np.sin(2*np.pi*hz(r)*T(B*.85)))*np.exp(-1.8*T(B*.85)),s,.32)
    for q,m in((.5,c[(b*3)%4]+12),):
        if b%4 in(1,3):put(ep(m,.6),s+q*B,.09)
env=np.convolve(np.abs(V),np.ones(8820)/8820,'same');duck=1-.4*np.minimum(1,env/.03);duck=np.convolve(duck,np.ones(6000)/6000,'same')
M/=np.abs(M).max();V=F(V,80,'high');V/=np.abs(V).max()
x=V+M*.42*duck;f=int(1.0*SR);x[-f:]*=np.linspace(1,0,f)**1.3;x=np.tanh(x*1.1);x/=np.abs(x).max()/.93
wavfile.write('m.wav',SR,(x*32767).astype(np.int16))
