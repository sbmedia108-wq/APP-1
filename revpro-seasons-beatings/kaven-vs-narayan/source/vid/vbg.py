import numpy as np,cv2
from scipy import ndimage as nd
from PIL import Image
F=np.float32;Q=1.5;W,H=2880,1620;r=np.random.default_rng(31);yy,xx=np.mgrid[0:H,0:W].astype(F);X,Y=xx/Q,yy/Q
def G(x,s):
    x=x.astype(F)
    if s<10:return cv2.GaussianBlur(x,(0,0),s)
    k=max(2,int(s/5));q=cv2.resize(x,(W//k,H//k),interpolation=cv2.INTER_AREA);return cv2.resize(cv2.GaussianBlur(q,(0,0),s/k),(W,H),interpolation=1)
g=lambda a,c:a[...,None]*F(c)
def fbm(sx,sy,o=6,p=.52,rid=False):
    z=np.zeros((H,W),F);a=1.;t=0
    for k in range(o):
        n=cv2.resize(r.standard_normal((int(sy*2**k)+3,int(sx*2**k)+3)).astype(F),(W,H),interpolation=2)
        z+=a*(np.exp(-np.abs(n)*1.6) if rid else n);t+=a;a*=p
    lo,hi=np.percentile(z[::8,::8],[.5,99.5]);return np.clip((z-lo)/(hi-lo),0,1).astype(F)
w1,w2=fbm(5,4),fbm(5,4);warp=lambda a,ax,ay:cv2.remap(a,xx+(w1-.5)*ax,yy+(w2-.5)*ay,1,borderMode=cv2.BORDER_REFLECT)
cx,cy=960,345;dx,dy=X-cx,Y-cy;d=np.hypot(dx,dy);side=1/(1+np.exp((X-cx-(w1-.5)*160)/38))   # 1 = fire side
R,B=F([1.,.20,.03]),F([.10,.46,1.])
smk=warp(fbm(4,3),420,300)**1.5
I=g(.008+.15*smk*side,[.75,.075,.03])+g((.008+.17*smk)*(1-side),[.03,.15,.52])
# skyline
p=np.asarray(Image.open('../skyline.jpg').convert('RGB'),F)/255;L=p@F([.3,.59,.11]);cl=nd.binary_closing(L<.30,structure=np.ones((9,5)));lab,_=nd.label(cl);WL=432;k=np.unique(lab[WL-6,:]);m=nd.binary_fill_holes(np.isin(lab,k[k>0]));m[WL:]=True;m[:,:6]=m[:,6:7];m[:,-6:]=m[:,-7:-6]
x2=np.asarray(Image.open('../skyline_x2.png').convert('RGB'),F)/255;L2=x2@F([.3,.59,.11]);SC=1.7;OX=960-710*SC-262;OY=140-58*SC+40
def place(a,srcw):
    s=SC*Q*1200/srcw;T=F([[s,0,OX*Q],[0,s,OY*Q]]);return cv2.warpAffine(a.astype(F),T,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
sk=place(m,m.shape[1]);sk[:max(0,int((OY+4)*Q))]=0;m2=cv2.resize(m.astype(F),L2.shape[::-1]);lit=place(np.clip((L2-.22)*2.4,0,1)*m2,L2.shape[1])*sk*(Y<690)
# fire (left) and frost plasma (right)
def flames(sx,sy,base,pw):
    n=warp(fbm(sx,sy,6,.55,True),260,520);n2=warp(fbm(sx*.5,sy*.7,4),300,400);return np.clip(n*.75+n2*.75+base-1.05,0,1.2)**pw
hf=np.clip((Y-90)/600,0,1)*1.02+np.clip(1-X/330,0,1)*.42;fl=flames(13,4,hf,1.15)*side
hi=np.clip((Y-240)/640,0,1)*.72+np.clip((X-1600)/320,0,1)*.42;ic=flames(11,4,hi,1.3)*(1-side)
fire=lambda t:np.stack([np.clip(t*2.1,0,3),np.clip(t*1.1-.22,0,3)**1.7*.62,np.clip(t-.62,0,3)**2*.5],-1).astype(F)
ice=lambda t:np.stack([np.clip(t-.45,0,3)**1.8*.8,np.clip(t*1.1-.16,0,3)**1.6*.8,np.clip(t*1.9,0,3)**1.1],-1).astype(F)
fl=fl**1.7;ic=ic**1.8;
I=I*(1-.93*sk[...,None])+(g(side,[.030,.006,.004])+g(1-side,[.003,.010,.028]))*sk[...,None]
edge=np.clip(sk-np.roll(sk,5,0),0,1);I+=g(G(edge,1.2)*side,R)*1.6+g(G(edge,1.2)*(1-side),B)*1.6
KEEP=1-.86*sk*np.clip((770-Y)/120,0,1);f2=flames(17,5,np.clip((Y-430)/330,0,1)*1.05,1.2);f2=f2**2.1*np.clip(1-(Y-700)/330,.12,1);BASE=I.copy();I=I*0
# collision
an=np.arctan2(dy,dx);ry=np.zeros(4096,F)
for _ in range(150):
    c=r.integers(0,4096);q=np.abs((np.arange(4096)-c+2048)%4096-2048);ry+=r.uniform(.2,1)*np.exp(-(q/r.uniform(2,16))**2)
ray=np.interp(an,np.linspace(-np.pi,np.pi,4096),np.clip(ry,0,2)).astype(F);cmix=g(side,[1.,.26,.06])+g(1-side,[.30,.66,1.])
I+=(ray*np.exp(-d/250)*(.25+smk))[...,None]*cmix*.85*KEEP[...,None]
ring=np.exp(-((np.hypot(dx,dy*1.25)-300-26*(w2-.5)*2)/9)**2)*(.35+w1)+np.exp(-((np.hypot(dx,dy*1.25)-292)/42)**2)*.25;I+=ring[...,None]*cmix*.22*KEEP[...,None]
I+=np.exp(-(d/78)**2)[...,None]*(cmix*.6+F([1,.92,.85])*.75)*1.6+np.exp(-d/210)[...,None]*cmix*.55*KEEP[...,None]
seam=.6*np.exp(-((X-cx-(w1-.5)*160)/7)**2)*np.clip((Y-60)/60,0,1);I+=g(seam,[1,.95,.9])*.8+G(seam,16)[...,None]*cmix*1.6
E1,E2=G(edge,1.1),G(edge,9);BASE+=g(E1*side,[1.,.38,.10])*1.5+g(E1*(1-side),[.3,.7,1.])*1.5+g(E2*side,R)*1.1+g(E2*(1-side),B)*1.1+g(lit,[1.,.66,.28])*1.5+g(G(lit,6),[1.,.45,.12])*.9
BURST=I.copy();SKY=E1
BL=np.zeros((H,W),F)
def path(a,b,j,n=7):
    P=[np.array(a,float),np.array(b,float)]
    for _ in range(n):
        N=[P[0]]
        for c,e in zip(P[:-1],P[1:]):t=e-c;N+=[(c+e)/2+np.array([-t[1],t[0]])*r.normal(0,j),e]
        P=N
    return P
def ln(z,w,s):
    q=np.int32(np.array(z)*Q*16)
    for i in range(len(q)-1):cv2.line(BL,tuple(map(int,q[i])),tuple(map(int,q[i+1])),float(s),max(1,int(round(w*Q*(1-.6*i/len(q))))),cv2.LINE_AA,4)
def bolt(a,b,w,s,br=6):
    z=path(a,b,.12);ln(z,w,s);l=np.hypot(b[0]-a[0],b[1]-a[1])
    for _ in range(br):i=int(r.uniform(.1,.8)*len(z));t=np.arctan2(b[1]-a[1],b[0]-a[0])+r.uniform(.3,.9)*r.choice([-1,1]);e=l*r.uniform(.12,.35);ln(path(z[i],z[i]+e*np.array([np.cos(t),np.sin(t)]),.14,6),max(1,w*.4),s*.6)

v=((X-920)/1150)**2+((Y-430)/800)**2;V=np.clip(1.18-v*.75,.15,1.1)[...,None]
tm=lambda I:np.clip(I/(1+I*.20),0,1)**(1/2.2)
def sv(n,I,con=0):o=tm(np.clip(I*V,0,None));o=o*(1-con)+(3*o**2-2*o**3)*con;cv2.imwrite(n,cv2.resize(o[...,::-1]*255,(1920,1080),interpolation=3).clip(0,255).astype(np.uint8),[1,95])
sv('base.jpg',BASE*np.clip(1.05-(Y-640)/420,.22,1)[...,None],.38);sv('burst.jpg',BURST)
sets=[(((1880,80),(1640,640),4.5,1.),((1500,84),(1130,300),3.5,.8)),(((1930,300),(1720,760),3.5,.9),((1020,345),(1330,560),4,.8),((1210,84),(1040,250),3,.7)),(((1760,60),(1840,700),4.5,1.),((1330,70),(1180,520),4,.9)),(((1450,60),(1290,620),5,1.),((1900,200),(1560,420),3,.7))]
for q,ST in enumerate(sets):
    BL[:]=0
    for a,b,w,s in ST:bolt(a,b,w,s)
    sv(f'bolt{q}.jpg',g(BL,[.85,.95,1.])*1.8+g(G(BL,6),B)*1.8+g(G(BL,30),B)*2.6)
np.savez('m.npz',sk=cv2.resize(sk,(960,540),interpolation=3),side=cv2.resize(side,(960,540),interpolation=3))
