import numpy as np, math
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
W,H=1920,1005; f32=np.float32; rng=np.random.default_rng(11)
yy,xx=np.mgrid[0:H,0:W].astype(f32)
def C(*c): return np.array(c,f32)/255
def screen(a,b): return 1-(1-a)*(1-b)
def noise(scale,oct=4):
    o=np.zeros((H,W),f32);amp=1;tot=0
    for _ in range(oct):
        s=max(2,int(scale)); n=rng.random((H//s+2,W//s+2)).astype(f32)
        o+=np.asarray(Image.fromarray(n).resize((W+s,H+s),Image.BICUBIC),f32)[:H,:W]*amp; tot+=amp; amp*=.5; scale/=2
    return o/tot
GOLD,RED,GRN=C(255,200,90),C(230,40,40),C(40,200,110)
import os
TH={'green':dict(top=(10,44,28),bot=(3,12,8),cg=(40,150,90),warm=(255,200,120),side=(200,40,40),smoke=(60,160,110),rim=(255,200,90),tint=(10,40,25)),
 'red':dict(top=(62,6,10),bot=(14,2,4),cg=(175,30,30),warm=(255,205,130),side=(30,140,70),smoke=(170,50,50),rim=(255,200,90),tint=(40,5,8)),
 'frost':dict(top=(8,26,58),bot=(2,6,16),cg=(40,105,205),warm=(205,232,255),side=(70,120,230),smoke=(70,125,205),rim=(190,225,255),tint=(5,15,40)),
 'gold':dict(top=(22,17,10),bot=(3,3,2),cg=(125,92,30),warm=(255,205,115),side=(150,30,20),smoke=(110,85,40),rim=(255,200,90),tint=(15,10,3))}[os.environ.get('THEME','green')]
T={k:C(*v) for k,v in TH.items()}; P=os.environ.get('OUT','q')
# ---- figures: (file, x, y, height, fade start, fade end, rim side)
figs=[('group_cut.png',490,264,None,548,636,0,940),('rishi_cut.png',30,256,516,700,772,-1,None),('archie_cut.png',1530,300,470,712,782,1,None)]
fg=np.zeros((H,W,4),f32)
for fn,X0,Y0,ht,f0,f1,side,wd in figs:
    im=Image.open(fn)
    if wd: im=im.resize((wd,round(im.height*wd/im.width)),Image.LANCZOS)
    else: im=im.resize((round(im.width*ht/im.height),ht),Image.LANCZOS)
    G=np.asarray(im,f32)/255; gh,gw=G.shape[:2]; rgb,A=G[...,:3].copy(),G[...,3].copy()
    lum=rgb.mean(2,keepdims=True); rgb=np.clip((rgb-.5)*1.08+.5,0,1); rgb=rgb*(1-.10*(1-lum))+T['tint']*.10*(1-lum)
    Ab=nd.gaussian_filter(A,4); rim=nd.gaussian_filter(np.clip(A*(1-Ab)*3,0,1),1)
    gx=nd.sobel(Ab,1); gyv=nd.sobel(Ab,0); top=np.clip(gyv*8,0,1)
    outer=np.clip(-side*gx*8,0,1) if side else np.clip(np.abs(gx)*8,0,1)
    vf=np.clip(1.1-1.3*(np.arange(gh,dtype=f32)/gh)[:,None],.1,1)
    rgb=screen(rgb,T['rim']*(rim*np.clip(outer*1.3+.2,0,1)*.8*vf)[...,None]); rgb=screen(rgb,C(255,245,230)*(rim*top*.5*vf)[...,None])
    yv=np.arange(gh,dtype=f32)[:,None]+Y0; A=A*(1-np.clip((yv-f0)/(f1-f0),0,1)**1.3)
    ya,yb,xa,xb=max(0,Y0),min(H,Y0+gh),max(0,X0),min(W,X0+gw); sl=(slice(ya-Y0,yb-Y0),slice(xa-X0,xb-X0))
    a_=A[sl]; pr=fg[ya:yb,xa:xb]; na=a_+pr[...,3]*(1-a_)
    pr[...,:3]=(rgb[sl]*a_[...,None]+pr[...,:3]*pr[...,3:4]*(1-a_[...,None]))/np.maximum(na[...,None],1e-4); pr[...,3]=na
    print(fn,'at',X0,Y0,'size',gw,gh)
Image.fromarray((np.clip(fg,0,1)*255).astype(np.uint8)).save(P+'_fg.png')
Af=fg[...,3].copy(); halo=nd.gaussian_filter(Af**3,28)
# ---- background
gy=(yy/H)[...,None]
bg=T['top']*(1-gy)+T['bot']*gy
d=((xx-960)/700)**2+((yy-430)/420)**2; bg=screen(bg,T['cg']*(np.exp(-d*2)*.38)[...,None])
d=((xx-960)/260)**2+((yy-360)/300)**2; bg=screen(bg,T['warm']*(np.exp(-d*2)*.22)[...,None])
for cx in (235,1765):
    d=((xx-cx)/300)**2+((yy-520)/360)**2; bg=screen(bg,T['side']*(np.exp(-d*2)*.30)[...,None])
sm=noise(260,5); smoke=np.clip((sm-.45)*2.4,0,1)*np.clip(np.abs(xx-960)/960*1.2+.2,0,1)
bg=bg*(1-.25*(1-smoke[...,None])); bg=screen(bg,T['smoke']*(smoke*.35)[...,None])
# spotlight beams from above
beams=np.zeros((H,W),f32)
for sx,tx in [(420,700),(960,960),(1500,1220),(150,230),(1770,1690)]:
    sy,ty=-40,700; vx,vy=tx-sx,ty-sy;L=math.hypot(vx,vy);vx/=L;vy/=L
    px,py=xx-sx,yy-sy; al=px*vx+py*vy; pe=np.abs(-px*vy+py*vx)
    beams+=np.exp(-(pe/(np.maximum(al,1)*.07))**2)*(al>0)*np.clip(1.1-al/1000,0,1)
beams*=.5+.7*noise(200,3); bg=screen(bg,C(255,240,215)*(beams*.18)[...,None])
# bokeh fairy lights
bk=np.zeros((H,W,3),f32)
cols=[GOLD,RED,GRN,C(255,240,220)]
for _ in range(90):
    x,y=rng.uniform(0,W),rng.uniform(0,H*.8); r=rng.uniform(8,34); c=cols[rng.integers(0,4)]
    R=int(r+3);xa,xb,ya,yb=int(max(0,x-R)),int(min(W,x+R)),int(max(0,y-R)),int(min(H,y+R))
    if xa>=xb or ya>=yb: continue
    dd=np.hypot(xx[ya:yb,xa:xb]-x,yy[ya:yb,xa:xb]-y); v=np.clip((r-dd)/2,0,1)*(.6+.4*(dd/r))*rng.uniform(.08,.22)
    bk[ya:yb,xa:xb]=screen(bk[ya:yb,xa:xb],c*v[...,None])
bg=screen(bg,bk)
bg=screen(bg,T['rim']*(halo*.35)[...,None])
v=((xx-960)/1150)**2+((yy-460)/720)**2; bg*=np.clip(1.15-v*.8,.25,1)[...,None]
bg*=(1-np.clip((yy-640)/300,0,1)*.6)[...,None]
Image.fromarray((np.clip(bg,0,1)*255).astype(np.uint8)).save(P+'_bg.png')
# ---- front: fairy-light strings across the top + snow
front=np.zeros((H,W,4),f32)
SS=2; L=Image.new('RGBA',(W*SS,H*SS),(0,0,0,0)); ld=ImageDraw.Draw(L)
bulbs=[]
for (x0,x1,y0,sag) in [(-40,700,18,70),(600,1320,10,46),(1220,1960,18,70)]:
    pts=[]
    for i in range(61):
        t=i/60; x=x0+(x1-x0)*t; y=y0+sag*4*t*(1-t); pts.append((x*SS,y*SS))
        if i%4==2: bulbs.append((x,y+6))
    ld.line(pts,fill=(20,40,25,255),width=3*SS)
L=L.resize((W,H),Image.LANCZOS); Lw=np.asarray(L,f32)/255
front[...,:3]=Lw[...,:3]; front[...,3]=Lw[...,3]
glow=np.zeros((H,W,3),f32); core=np.zeros((H,W),f32); ccol=np.zeros((H,W,3),f32)
for i,(x,y) in enumerate(bulbs):
    c=[GOLD,RED,GRN,C(120,180,255)][i%4]
    R=40;xa,xb,ya,yb=int(max(0,x-R)),int(min(W,x+R)),int(max(0,y-R)),int(min(H,y+R))
    if xa>=xb or ya>=yb: continue
    gx_,gy_=xx[ya:yb,xa:xb]-x,yy[ya:yb,xa:xb]-y
    glow[ya:yb,xa:xb]=screen(glow[ya:yb,xa:xb],c*(np.exp(-(gx_**2+gy_**2)/(14**2))*.8)[...,None])
    b=np.clip((5.5-np.hypot(gx_/0.8,gy_))/1.2,0,1); m=b>core[ya:yb,xa:xb]
    core[ya:yb,xa:xb]=np.maximum(core[ya:yb,xa:xb],b); ccol[ya:yb,xa:xb][m]=(c*.4+.6)
ga=glow.max(2)
a0=front[...,3:4]; 
front[...,:3]=(front[...,:3]*a0*(1-ga[...,None])+glow/np.maximum(ga[...,None],1e-4)*ga[...,None])/np.maximum(a0*(1-ga[...,None])+ga[...,None],1e-4)
front[...,3]=np.maximum(front[...,3],ga)
front[...,:3]=front[...,:3]*(1-core[...,None])+ccol*core[...,None]; front[...,3]=np.maximum(front[...,3],core)
def flakes(n,rmin,rmax,amin,amax):
    lay=np.zeros((H,W),f32)
    for _ in range(n):
        x,y=rng.uniform(0,W),rng.uniform(0,H);r=rng.uniform(rmin,rmax)
        if Af[int(min(H-1,y)),int(min(W-1,x))]>.05: continue
        R=int(r*3+2);xa,xb,ya,yb=int(max(0,x-R)),int(min(W,x+R)),int(max(0,y-R)),int(min(H,y+R))
        if xa>=xb or ya>=yb: continue
        dd=np.hypot(xx[ya:yb,xa:xb]-x,yy[ya:yb,xa:xb]-y); lay[ya:yb,xa:xb]=np.maximum(lay[ya:yb,xa:xb],np.clip((r-dd)/max(1,r*.8),0,1)*rng.uniform(amin,amax))
    return lay
s=flakes(320,1.2,4.2,.35,.9)
front[...,:3]=front[...,:3]*(1-s[...,None])+s[...,None]; front[...,3]=np.maximum(front[...,3],s)
Image.fromarray((np.clip(front,0,1)*255).astype(np.uint8)).save(P+'_front.png'); print('ok')
