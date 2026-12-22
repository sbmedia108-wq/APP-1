import numpy as np, json, subprocess
from scipy.signal import butter, sosfilt
SR=44100; B=60/128; DUR=20.4; N=int(SR*DUR); rng=np.random.default_rng(2)
raw=subprocess.run("ffmpeg -v error -i vo.mp3 -f f32le -ac 1 -ar 44100 -".split(),capture_output=True).stdout
vo=np.frombuffer(raw,np.float32)
# (source start, source end, beat)
P=[(0,1.16,0),(1.24,2.14,3),(2.17,3.62,5),(3.68,4.93,8),(5.0,5.66,12),(5.74,6.40,14),(6.46,7.13,16),
   (7.17,8.35,18),(8.40,9.15,20.5),(9.21,9.82,22),(9.86,12.05,24),(12.58,14.105,30),(14.105,16.11,34)]
V=np.zeros(N)
for s,e,b in P:
    x=vo[int(s*SR):int(e*SR)].copy(); f=int(.008*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f)
    i=int(b*B*SR); V[i:i+len(x)]+=x
def filt(x,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
def put(tr,x,t,g=1):
    i=int(t*SR); n=min(len(x),N-i)
    if n>0: tr[i:i+n]+=x[:n]*g
T=lambda d: np.arange(int(d*SR))/SR
def kick():
    t=T(.32); return np.sin(2*np.pi*(48*t+ (170-48)/28*(1-np.exp(-28*t))))*np.exp(-9*t)+.3*rng.normal(size=len(t))*np.exp(-300*t)
def clap():
    t=T(.25); n=filt(rng.normal(size=len(t)),[900,7000],'band'); return n*(np.exp(-22*t)+.6*np.exp(-150*np.abs(t-.012)))
def hat(d=.05): t=T(d*2); return filt(rng.normal(size=len(t)),8000,'high')*np.exp(-t/d*2.5)
def crash(): t=T(1.8); return filt(rng.normal(size=len(t)),5000,'high')*np.exp(-2.6*t)
hz=lambda m:440*2**((m-69)/12)
def saw(m,d,det=(-.12,-.05,0,.06,.13)):
    t=T(d); x=sum(2*((hz(m+q)*t+rng.random())%1)-1 for q in det)/len(det)
    return x*np.minimum(1,t/.005)*np.minimum(1,(d-t)/.02)
def sq(m,d): t=T(d); return np.sign(np.sin(2*np.pi*hz(m)*t)+.35)*np.exp(-t/d*3.2)*np.minimum(1,t/.002)
drums=np.zeros(N); syn=np.zeros(N); arp=np.zeros(N); bass=np.zeros(N); fx=np.zeros(N)
K,C=kick(),clap()
prog=[(53,[65,69,72,76]),(55,[67,71,74,79]),(57,[64,69,72,76]),(48,[64,67,72,79])]
side=np.ones(N)
def on(b): return b<10 or 12<=b<29 or 30<=b<40
for b in range(40):
    if on(b):
        put(drums,K,b*B,.95); i=int(b*B*SR); n=int(B*SR); side[i:i+n]=.25+.75*np.minimum(1,np.arange(n)/n*1.8)
        if b%2: put(drums,C,b*B,.55)
        put(drums,hat(),(b+.5)*B,.28)
        if b>=12:
            for q in (.25,.75): put(drums,hat(.025),(b+q)*B,.15)
for h in range(80):                      # 8th-note bass, off-beat chord stabs
    b=h/2
    if not on(b): continue
    r,ch=prog[int(b//4)%4]; big=b>=12
    m=r-12+(12 if h%4==3 else 0)
    x=filt(saw(m,B*.46,(0,.04)),700 if big else 380,'low')+.7*np.sin(2*np.pi*hz(m)*T(B*.46)); put(bass,x,b*B,.5)
    if big and (h%8 in (0,3,6)):
        for c in ch: put(syn,filt(saw(c,B*.7),5200,'low'),b*B,.2)
pat=[0,1,2,3,2,1,3,2]
for s in range(160):
    b=s/4
    if b>=10 and b<12 or 29<=b<30: continue
    _,ch=prog[int(b//4)%4]; put(arp,sq(ch[pat[s%8]]+12,B*.3),b*B,.13 if b<12 else .10)
for b0,b1 in ((10,12),(29,30)):          # risers and rolls
    d=(b1-b0)*B; t=T(d); n=rng.normal(size=len(t)); put(fx,filt(n,2500,'high')*(t/d)**2,b0*B,.35)
    ph=2*np.pi*np.cumsum(300*4**(t/d))/SR; put(fx,np.sign(np.sin(ph))*(t/d)*.12,b0*B)
    for k in range(int((b1-b0)*4)): put(drums,C,(b0+k/4)*B,.15+.3*k/((b1-b0)*4))
for b in (0,12,30): put(fx,crash(),b*B,.35)
for b in (3,5,8,14,16,18,20.5,22,24,34): # whoosh into each cut
    t=T(.24); put(fx,filt(rng.normal(size=len(t)),[700,5000],'band')*np.sin(np.pi*t/.24)**2,b*B-.17,.45)
for b in (12,18.5,30.5,36):              # sparkles
    for k,m in enumerate((84,88,91,96,100)): put(fx,np.sin(2*np.pi*hz(m)*T(.4))*np.exp(-9*T(.4)),b*B+k*.045,.13)
put(drums,K,40*B,1.1); put(fx,crash(),40*B,.35)
for m in (41,53,60,65,69,72): 
    x=filt(saw(m,.75),4500,'low'); put(syn,x*np.exp(-3*T(.75)),40*B,.24)
M=drums*.75+(syn+bass*.9+arp)*side+fx*.6
env=np.convolve(np.abs(V),np.ones(4410)/4410,'same'); duck=1-.5*np.minimum(1,env/.04)
duck=np.convolve(duck,np.ones(3000)/3000,'same')
V=filt(V,90,'high'); V/=np.abs(V).max(); M/=np.abs(M).max()
mix=np.tanh((V*1.0+M*.62*duck)*1.25); mix/=np.abs(mix).max()/.95
f=int(.25*SR); mix[-f:]*=np.linspace(1,0,f)
from scipy.io import wavfile; wavfile.write('mix.wav',SR,(mix*32767).astype(np.int16))
# word times in the new timeline
d=json.load(open('tts_out.json'))['alignment']; out=[]; w='';st=0
for c,s,e in list(zip(d['characters'],d['character_start_times_seconds'],d['character_end_times_seconds']))+[(' ',0,0)]:
    if c==' ':
        for a,z,b in P:
            if a-.03<=st<z: out.append([w,round(st-a+b*B,3)]);break
        w=''
    else:
        if not w: st=s
        w+=c
print(out)
