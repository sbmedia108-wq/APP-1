import numpy as np, math, os
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
S=2; W,H=1200*S,1000*S; f32=np.float32; rng=np.random.default_rng(5)
yy,xx=np.mgrid[0:H,0:W].astype(f32)
def C(*c): return np.array(c,f32)/255
def screen(a,b): return 1-(1-a)*(1-b)
def noise(scale,oct=4):
    o=np.zeros((H,W),f32);amp=1;tot=0
    for _ in range(oct):
        s=max(2,int(scale)); n=rng.random((H//s+2,W//s+2)).astype(f32)
        o+=np.asarray(Image.fromarray(n).resize((W+s,H+s),Image.BICUBIC),f32)[:H,:W]*amp; tot+=amp; amp*=.5; scale/=2
    return o/tot
TH={'rb':dict(L=(230,30,30),R=(30,110,255),top=(14,8,18),bot=(4,3,6)),
    'em':dict(L=(20,190,90),R=(255,170,30),top=(6,16,10),bot=(2,4,3)),
    'gold':dict(L=(175,120,35),R=(175,120,35),top=(10,8,4),bot=(2,2,1)),
    'pur':dict(L=(255,40,120),R=(120,60,255),top=(14,6,20),bot=(4,2,6))}[os.environ.get('THEME','rb')]
T={k:C(*v) for k,v in TH.items()}; P=os.environ.get('OUT','w')
# wrestlers: file, face(x,y,size), centre x, face top y, face px, side
figs=[('ray_cut.png',(646,158,332),280,262,120,-1),('charlie_cut.png',(723,110,359),930,250,120,1)]
FADE0,FADE1=690,800
fg=np.zeros((H,W,4),f32)
for fn,(fx,fy,fs),cx,ft,F,side in figs:
    cx,ft,F=cx*S,ft*S,F*S
    im=Image.open(fn); s=F/fs; im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    G=np.asarray(im,f32)/255; gh,gw=G.shape[:2]; X0=round(cx-(fx+fs/2)*s); Y0=round(ft-fy*s)
    rgb,A=G[...,:3].copy(),G[...,3].copy()
    lum=rgb.mean(2,keepdims=True); rgb=np.clip((rgb-.5)*1.1+.5,0,1)
    col=T['L'] if side<0 else T['R']
    Ab=nd.gaussian_filter(A,5*S/2); rim=nd.gaussian_filter(np.clip(A*(1-Ab)*3,0,1),1.2)
    gx=nd.sobel(Ab,1); outer=np.clip(side*gx*8,0,1); inner=np.clip(-side*gx*8,0,1)  # side=-1 (left fighter): coloured light from the left
    outer=np.clip(-side*gx*8,0,1) if side<0 else np.clip(gx*8,0,1)
    vf=np.clip(1.1-1.2*(np.arange(gh,dtype=f32)/gh)[:,None],.15,1)
    rgb=screen(rgb,col*(rim*np.clip(outer*1.4+.15,0,1)*vf)[...,None]*.95)
    rgb=screen(rgb,C(255,245,235)*(rim*np.clip(inner*1.2,0,1)*vf*.45)[...,None])
    ya,yb,xa,xb=max(0,Y0),min(H,Y0+gh),max(0,X0),min(W,X0+gw); sl=(slice(ya-Y0,yb-Y0),slice(xa-X0,xb-X0))
    a_=A[sl]; pr=fg[ya:yb,xa:xb]; na=a_+pr[...,3]*(1-a_)
    pr[...,:3]=(rgb[sl]*a_[...,None]+pr[...,:3]*pr[...,3:4]*(1-a_[...,None]))/np.maximum(na[...,None],1e-4); pr[...,3]=na
fg[...,3]*=1-np.clip((yy-FADE0*S)/((FADE1-FADE0)*S),0,1)**1.3
Image.fromarray((np.clip(fg,0,1)*255).astype(np.uint8)).save(P+'_fg.png')
Af=fg[...,3].copy(); halo=nd.gaussian_filter(Af**3,30*S)
gy=(yy/H)[...,None]; bg=T['top']*(1-gy)+T['bot']*gy
# split corner light: left colour vs right colour, meeting at a lightning seam
seam=W/2+(yy-H*.45)*.18+(noise(60*S,3)-.5)*60*S
for col,cx,sgn in [(T['L'],300*S,-1),(T['R'],905*S,1)]:
    d=((xx-cx)/(520*S))**2+((yy-430*S)/(520*S))**2
    side_m=np.clip(.5+sgn*(xx-seam)/(140*S),0,1)
    bg=screen(bg,col*(np.exp(-d*1.6)*.62*side_m)[...,None])
sm=noise(240*S,5); smoke=np.clip((sm-.42)*2.6,0,1)
for col,sgn in [(T['L'],-1),(T['R'],1)]:
    side_m=np.clip(.5+sgn*(xx-seam)/(260*S),0,1)
    bg=screen(bg,col*(smoke*side_m*.42)[...,None])
# lightning crack along the seam (the VS meets here)
crack=np.exp(-((xx-seam)/(2.2*S))**2)*np.clip(1-np.abs(yy-H*.5)/(H*.42),0,1)
glowc=nd.gaussian_filter(crack,10*S)
bg=screen(bg,C(255,240,220)*(crack*.8)[...,None]); bg=screen(bg,C(255,190,120)*(glowc*3.5)[...,None])
# rig truss + lamps
tr=Image.new('L',(W,H),0); td=ImageDraw.Draw(tr)
for y0 in (70*S,118*S):
    td.line([(0,y0),(W,y0)],fill=140,width=6*S)
for x in range(0,W,int(44*S)):
    td.line([(x,70*S),(x+44*S,118*S)],fill=110,width=3*S); td.line([(x+44*S,70*S),(x,118*S)],fill=110,width=3*S)
tr=np.asarray(tr.filter(ImageFilter.GaussianBlur(1.5*S)),f32)/255
bg=bg*(1-tr[...,None]*.8)+C(60,60,70)*(tr*.8)[...,None]
beams=np.zeros((H,W),f32)
for lx,tx,col in [(90,300,T['L']),(230,420,T['L']),(970,780,T['R']),(1110,905,T['R'])]:
    sx,sy=lx*S,130*S; ux,uy=(tx-lx)*S,700*S; L=math.hypot(ux,uy); ux/=L; uy/=L
    px,py=xx-sx,yy-sy; al=px*ux+py*uy; pe=np.abs(-px*uy+py*ux)
    b=np.exp(-(pe/(np.maximum(al,1)*.10))**2)*(al>0)*np.clip(1.1-al/(1100*S),0,1)*(.6+.6*noise(150*S,3))
    bg=screen(bg,col*(b*.38)[...,None])
    d=np.hypot(xx-sx,yy-sy); bg=screen(bg,(col*.5+.5)*(np.exp(-(d/(16*S))**2)+np.exp(-(d/(60*S))**2)*.45)[...,None])
bg=screen(bg,(T['L']*np.clip(1-xx/W*1.6,0,1)[...,None]+T['R']*np.clip(xx/W*1.6-.6,0,1)[...,None])*(halo*.55)[...,None])
v=((xx-W/2)/(W*.62))**2+((yy-H*.42)/(H*.75))**2; bg*=np.clip(1.15-v*.8,.25,1)[...,None]
bg*=(1-np.clip((yy-760*S)/(240*S),0,1)*.75)[...,None]
Image.fromarray((np.clip(bg,0,1)*255).astype(np.uint8)).save(P+'_bg.png')
# front: sparks
front=np.zeros((H,W,4),f32)
for _ in range(240):
    x,y=rng.uniform(0,W),rng.uniform(150*S,850*S); r=rng.uniform(1,2.6)*S
    if Af[int(y),int(min(W-1,x))]>.05: continue
    c=C(255,rng.uniform(150,230),rng.uniform(60,140)); R=int(r*4+2)
    xa,xb,ya,yb=int(max(0,x-R)),int(min(W,x+R)),int(max(0,y-R)),int(min(H,y+R))
    dd=np.hypot(xx[ya:yb,xa:xb]-x,yy[ya:yb,xa:xb]-y); v_=np.clip((r-dd)/max(1,r*.7),0,1)*rng.uniform(.5,1)
    m=v_>front[ya:yb,xa:xb,3]; front[ya:yb,xa:xb,:3][m]=c; front[ya:yb,xa:xb,3]=np.maximum(front[ya:yb,xa:xb,3],v_)
Image.fromarray((np.clip(front,0,1)*255).astype(np.uint8)).save(P+'_front.png'); print('ok')
