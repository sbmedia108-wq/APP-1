import numpy as np, math, os
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
S=2; W,H=1200*S,1000*S; f32=np.float32; rng=np.random.default_rng(9)
yy,xx=np.mgrid[0:H,0:W].astype(f32)
def C(*c): return np.array(c,f32)/255
def screen(a,b): return 1-(1-a)*(1-b)
def noise(scale,oct=4):
    o=np.zeros((H,W),f32);amp=1;tot=0
    for _ in range(oct):
        s=max(2,int(scale)); n=rng.random((H//s+2,W//s+2)).astype(f32)
        o+=np.asarray(Image.fromarray(n).resize((W+s,H+s),Image.BICUBIC),f32)[:H,:W]*amp; tot+=amp; amp*=.5; scale/=2
    return o/tot
TH={'clash':dict(A=(18,170,80),Ad=(2,40,18),B=(255,120,20),Bd=(80,22,0)),
    'redblue':dict(A=(235,30,40),Ad=(60,2,6),B=(30,110,255),Bd=(3,14,60)),
    'neon':dict(A=(255,40,170),Ad=(55,0,38),B=(0,200,255),Bd=(0,26,56)),
    'gold':dict(A=(225,165,35),Ad=(44,26,0),B=(190,196,210),Bd=(26,28,36))}[os.environ.get('THEME','clash')]
T={k:C(*v) for k,v in TH.items()}; P=os.environ.get('OUT','c')
# diagonal seam: x = sx(y)
def sx(y): return W*.585-(y/H)*W*.17
seam=sx(yy); side=np.clip((xx-seam)/(3*S)+.5,0,1)[...,None]   # 0 left, 1 right
# base colour worlds: radial bright cores behind each wrestler, dark edges
def world(col,dk,cx,cy):
    d=np.sqrt(((xx-cx)/(620*S))**2+((yy-cy)/(560*S))**2)[...,None]
    return dk+(col-dk)*np.clip(1-d,0,1)**1.4
bg=world(T['A'],T['Ad'],330*S,360*S)*(1-side)+world(T['B'],T['Bd'],870*S,360*S)*side
# speed lines parallel to the seam
ang=math.atan2(W*.17,H); u=(xx*math.cos(ang)+yy*math.sin(ang))
lines=(np.sin(u/(9*S))>.93).astype(f32)*np.clip(noise(30*S,2)*2-.6,0,1)
bg=screen(bg,C(255,255,255)*(lines*.10)[...,None])
# halftone dots, denser toward the outer edges
dist_edge=np.minimum(xx,W-xx)/(W*.5)
cell=14*S; cxg=(xx%cell)-cell/2; cyg=(yy%cell)-cell/2
rad=cell*.5*np.clip(1-dist_edge*1.6,0,1)
dots=(np.hypot(cxg,cyg)<rad).astype(f32)
bg=bg*(1-dots[...,None]*.55)
# shamrock-ish clover pattern faint on Raymond's side
cl=Image.new('L',(W,H),0); cd=ImageDraw.Draw(cl)
for _ in range(26):
    x,y=rng.uniform(0,W*.5),rng.uniform(0,H*.75); r=rng.uniform(16,34)*S
    for a in (90,210,330):
        ax,ay=x+r*.62*math.cos(math.radians(a)),y-r*.62*math.sin(math.radians(a)); cd.ellipse([ax-r*.55,ay-r*.55,ax+r*.55,ay+r*.55],fill=255)
    cd.line([(x,y),(x+r*.3,y+r*1.1)],fill=255,width=int(r*.18))
cl=np.asarray(cl.filter(ImageFilter.GaussianBlur(1)),f32)/255*(1-side[...,0])
bg=screen(bg,C(200,255,210)*(cl*.07)[...,None])
# grunge
gr=noise(6*S,2); g2=noise(80*S,3)
bg=bg*(1-(np.clip((gr-.62)*6,0,1)*np.clip((g2-.45)*3,0,1)*.6)[...,None])
# the slash: white blade with dark borders + glow
d=np.abs(xx-seam)
bg=bg*(1-np.exp(-((d-10*S)/(5*S))**2)[...,None]*.8)
blade=np.exp(-(d/(4.5*S))**2); glow=np.exp(-(d/(40*S))**2)
bg=screen(bg,C(255,255,255)*blade[...,None]); bg=screen(bg,C(255,240,220)*(glow*.35)[...,None])
# top/bottom darken + vignette
v=((xx-W/2)/(W*.7))**2+((yy-H*.4)/(H*.8))**2; bg*=np.clip(1.12-v*.7,.3,1)[...,None]
Image.fromarray((np.clip(bg,0,1)*255).astype(np.uint8)).save(P+'_bg.png')
# ---- wrestlers
figs=[('ray_cut.png',(646,158,332),335,212,138,-1),('charlie_cut.png',(723,110,359),880,196,138,1)]
fg=np.zeros((H,W,4),f32)
for fn,(fx,fy,fs),cx,ft,F,sd in figs:
    cx,ft,F=cx*S,ft*S,F*S
    im=Image.open(fn); s=F/fs; im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    G=np.asarray(im,f32)/255; gh,gw=G.shape[:2]; X0=round(cx-(fx+fs/2)*s); Y0=round(ft-fy*s)
    rgb,A=G[...,:3].copy(),G[...,3].copy()
    col=T['A'] if sd<0 else T['B']; dk=T['Ad'] if sd<0 else T['Bd']
    lum=rgb.mean(2,keepdims=True); rgb=np.clip((rgb-.5)*1.18+.5,0,1)
    rgb=lum+(rgb-lum)*.9; rgb=rgb*(1-.22*(1-lum)**2)+dk*1.5*.22*(1-lum)**2
    Ab=nd.gaussian_filter(A,5*S/2); rim=nd.gaussian_filter(np.clip(A*(1-Ab)*3,0,1),1.2)
    gx=nd.sobel(Ab,1); outer=np.clip(-sd*gx*8,0,1); inner=np.clip(sd*gx*8,0,1)
    vf=np.clip(1.1-1.0*(np.arange(gh,dtype=f32)/gh)[:,None],.2,1)
    rgb=screen(rgb,(col*.7+.3)*(rim*np.clip(outer*1.5+.2,0,1)*vf)[...,None])
    rgb=screen(rgb,C(255,250,240)*(rim*inner*vf*.75)[...,None])
    ya,yb,xa,xb=max(0,Y0),min(H,Y0+gh),max(0,X0),min(W,X0+gw); sl=(slice(ya-Y0,yb-Y0),slice(xa-X0,xb-X0))
    a_=A[sl]; pr=fg[ya:yb,xa:xb]; na=a_+pr[...,3]*(1-a_)
    pr[...,:3]=(rgb[sl]*a_[...,None]+pr[...,:3]*pr[...,3:4]*(1-a_[...,None]))/np.maximum(na[...,None],1e-4); pr[...,3]=na
# drop shadow / dark outline behind figures for punch
Af=fg[...,3]; sh=nd.gaussian_filter(Af,8*S)
out=np.zeros((H,W,4),f32); out[...,3]=np.clip(sh*.75,0,1)
a=Af[...,None]; out[...,:3]=fg[...,:3]*a/np.maximum(a+out[...,3:4]*(1-a),1e-4); out[...,3]=Af+out[...,3]*(1-Af)
Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).save(P+'_fg.png'); print('ok')
