import numpy as np, math
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as nd
W,H=1920,1080; f32=np.float32; rng=np.random.default_rng(7)
yy,xx=np.mgrid[0:H,0:W].astype(f32)
def C(*c): return np.array(c,f32)/255
import os
TH={'red':dict(top=(52,4,8),bot=(10,2,4),glow=(220,25,25),core=(255,70,50),tier=(255,90,80),smoke=(240,60,45),beam=(255,225,215),halo=(255,60,45),rim=(255,40,30),ember=(255,140,70),floor=(200,40,40),truss=(70,60,62)),
 'ice':dict(top=(4,22,44),bot=(2,6,14),glow=(30,120,230),core=(90,200,255),tier=(120,200,255),smoke=(70,160,240),beam=(225,240,255),halo=(60,170,255),rim=(90,200,255),ember=(190,235,255),floor=(60,130,200),truss=(55,65,80)),
 'gold':dict(top=(16,12,8),bot=(3,3,2),glow=(140,95,30),core=(255,200,110),tier=(255,210,140),smoke=(150,110,50),beam=(255,240,210),halo=(255,185,80),rim=(255,200,110),ember=(255,210,120),floor=(110,80,35),truss=(80,70,55)),
 'xmas':dict(top=(4,30,16),bot=(2,8,5),glow=(20,150,70),core=(255,60,50),tier=(120,255,170),smoke=(30,170,90),beam=(240,255,240),halo=(255,70,60),rim=(255,60,50),ember=(255,215,120),floor=(30,120,60),truss=(55,70,60))}[os.environ.get('THEME','red')]
T={k:C(*v) for k,v in TH.items()}
def screen(a,b): return 1-(1-a)*(1-b)
def noise(scale,oct=4):
    o=np.zeros((H,W),f32);amp=1;tot=0
    for _ in range(oct):
        s=max(2,int(scale)); n=rng.random((H//s+2,W//s+2)).astype(f32)
        o+=np.asarray(Image.fromarray(n).resize((W+s,H+s),Image.BICUBIC),f32)[:H,:W]*amp; tot+=amp; amp*=.5; scale/=2
    return o/tot
FADE0,FADE1=600,770
fig={'jj':('jj_cut.png',(865,305,308),555,-1,150,140),'sha':('sha_cut.png',(705,83,316),1418,1,174,118)}
fg=np.zeros((H,W,4),f32)
for k,(fn,(fx,fy,fs),cx,side,F,FT) in fig.items():
    im=Image.open(fn)
    if k=='jj':
        a=im.getchannel('A').filter(ImageFilter.MinFilter(11)).filter(ImageFilter.GaussianBlur(2)); im.putalpha(a)
    s=F/fs
    im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    G=np.asarray(im,f32)/255; gh,gw=G.shape[:2]
    X0=round(cx-(fx+fs/2)*s); Y0=round(FT-fy*s)
    rgb,A=G[...,:3],G[...,3]
    # grade: contrast + red-tinted shadows
    lum=rgb.mean(2,keepdims=True)
    rgb=np.clip((rgb-.5)*1.12+.5,0,1); rgb=rgb*(1-.10*(1-lum))+T['bot']*1.6*.10*(1-lum); g_=rgb.mean(2,keepdims=True); rgb=g_+(rgb-g_)*.88
    # rim light: red on the outer side, warm white from top
    r=5; Ab=nd.gaussian_filter(A,r); edge=np.clip(A*(1-Ab)*3,0,1)
    gx=nd.sobel(Ab,1); gyv=nd.sobel(Ab,0)
    outer=np.clip(-side*gx*8,0,1); top=np.clip(gyv*8,0,1)   # edge facing outward / upward
    rim=nd.gaussian_filter(edge,1.2)
    yv=(np.arange(gh,dtype=f32)/gh)[:,None]
    vf=np.clip(1.1-1.3*yv,.1,1)
    rgb=screen(rgb,T['rim']*(rim*np.clip(outer*1.5+.25,0,1)*.95*vf)[...,None])
    rgb=screen(rgb,C(255,235,215)*(rim*top*.55*vf)[...,None])
    # paste
    ya,yb=max(0,Y0),min(H,Y0+gh); xa,xb=max(0,X0),min(W,X0+gw)
    sl=(slice(ya-Y0,yb-Y0),slice(xa-X0,xb-X0))
    a_=A[sl]; prev=fg[ya:yb,xa:xb]
    na=a_+prev[...,3]*(1-a_)
    prev[...,:3]=(rgb[sl]*a_[...,None]+prev[...,:3]*prev[...,3:4]*(1-a_[...,None]))/np.maximum(na[...,None],1e-4)
    prev[...,3]=na
# bottom fade of both figures
fy_=np.clip((yy-FADE0)/(FADE1-FADE0),0,1); fg[...,3]*=(1-fy_**1.4)
P=os.environ.get('OUT','L')
Image.fromarray((np.clip(fg,0,1)*255).astype(np.uint8)).save(P+'_fg.png')
Af=fg[...,3].copy(); halo=nd.gaussian_filter(Af**3,30)
# ---- background
gy=(yy/H)[...,None]
bg=T['top']*(1-gy)+T['bot']*gy
for cx in (560,1362):
    d=((xx-cx)/520)**2+((yy-430)/430)**2; bg=screen(bg,T['glow']*(np.exp(-d*2)*.42)[...,None])
d=((xx-960)/300)**2+((yy-380)/420)**2; bg=screen(bg,T['core']*(np.exp(-d*2.5)*.35)[...,None])
# arena hint: tiers of seats (dark horizontal bands with faint lights)
tiers=np.zeros((H,W),f32)
for i,yc in enumerate(range(300,720,46)):
    tiers+=np.exp(-((yy-yc-np.abs(xx-960)*.08)/5)**2)*.10
tiers*=np.clip(np.abs(xx-960)/700,0,1)*(noise(40,3)*.8+.4)
bg=screen(bg,T['tier']*(tiers*.4)[...,None])
# smoke at the sides and floor
sm=noise(260,5); sm2=noise(120,4)
smoke=np.clip((sm*0.7+sm2*.5-.40)*3.0,0,1)
smoke*=np.clip(np.abs(xx-960)/960*1.3+(yy/H)**2*.8,0,1.2)
bg=bg*(1-.35*(1-smoke[...,None]))
bg=screen(bg,T['smoke']*(smoke*.75)[...,None])
# ---- Southampton skyline silhouette (Civic Centre clock tower, Bargate, docks, cruise ship)
SS=2; sk=Image.new('L',(W*SS,H*SS),0); sd=ImageDraw.Draw(sk); wl=Image.new('L',(W*SS,H*SS),0); wd=ImageDraw.Draw(wl)
def Pg(pts,v=255): sd.polygon([(x*SS,y*SS) for x,y in pts],fill=v)
def Rr(x0,y0,x1,y1,v=255): sd.rectangle([x0*SS,y0*SS,x1*SS,y1*SS],fill=v)
def Ln(a,b,w): sd.line([(a[0]*SS,a[1]*SS),(b[0]*SS,b[1]*SS)],fill=255,width=int(w*SS))
def win(x0,y0,x1,y1,dx,dy,p=.45,sz=2.2):
    y=y0
    while y<y1:
        x=x0
        while x<x1:
            if rng.random()<p: wd.rectangle([x*SS,y*SS,(x+sz)*SS,(y+sz*1.3)*SS],fill=int(rng.uniform(140,255)))
            x+=dx
        y+=dy
HZ=650
# low city blocks across the whole width
x=-10
while x<W:
    w_=rng.uniform(40,110); h_=rng.uniform(30,95); Rr(x,HZ-h_,x+w_,HZ+40); win(x+5,HZ-h_+6,x+w_-5,HZ-4,9,12,.35); x+=w_+rng.uniform(-6,4)
# Civic Centre: long colonnaded block + clock tower (centre)
Rr(800,560,1120,HZ+40); Rr(830,545,1090,560)
for cx_ in range(812,1112,16): Rr(cx_,570,cx_+6,640,0)   # colonnade gaps
win(812,575,1110,640,16,22,.5,3)
Rr(928,250,992,560)                       # shaft
Rr(920,226,1000,300)                      # clock stage
Rr(932,198,988,226); Rr(940,176,980,198)  # belfry steps
Pg([(944,176),(976,176),(960,128)])        # spire
Ln((960,128),(960,104),3)
for yy_ in range(320,550,26): Rr(944,yy_,950,yy_+12,0); Rr(970,yy_,976,yy_+12,0)
cd_=ImageDraw.Draw(wl); cd_.ellipse([(946)*SS,(242)*SS,(974)*SS,(270)*SS],fill=255)    # lit clock face
# Bargate (right): gatehouse with drum towers, crenellations, arch
bx=1690
Rr(bx-95,500,bx+95,HZ+40)
for k in range(-95,95,22): Rr(bx+k,486,bx+k+12,500)
for tx in (bx-120,bx+120):
    sd.ellipse([(tx-34)*SS,(470)*SS,(tx+34)*SS,(520)*SS],fill=255); Rr(tx-34,495,tx+34,HZ+40)
    for k in range(-34,34,17): Rr(tx+k,458,tx+k+10,474)
sd.chord([(bx-34)*SS,(560)*SS,(bx+34)*SS,(628)*SS],180,360,fill=0); Rr(bx-34,594,bx+34,HZ+40,0)
win(bx-80,515,bx+80,555,26,20,.6,4)
# docks: cruise ship (centre, behind the tower), container stacks, two big ship-to-shore cranes framing the edges
Pg([(520,600),(1400,600),(1370,HZ),(560,HZ)])
Rr(560,560,1360,600); Rr(590,532,1320,560); Rr(630,506,1270,532); Rr(680,482,1200,506)
for fx_ in (860,1060): Pg([(fx_,482),(fx_+60,482),(fx_+68,438),(fx_-6,438)])
win(564,566,1356,596,8,9,.7,2.2); win(594,537,1316,556,8,8,.65,2.2); win(634,510,1266,528,8,8,.6,2.2); win(684,486,1196,502,9,8,.5,2.2)
for x0,x1 in [(0,520),(1400,1920)]:
    x=x0
    while x<x1:
        n=rng.integers(1,5); cw=rng.uniform(44,60)
        for j in range(n):
            Rr(x,HZ-22*(j+1),x+cw-3,HZ-22*j-2)
            if rng.random()<.5: wd.rectangle([(x+4)*SS,(HZ-22*(j+1)+9)*SS,(x+cw-8)*SS,(HZ-22*(j+1)+11)*SS],fill=90)
        x+=cw
def crane(x0,d):
    L0,L1=x0,x0+d*150
    Ln((L0,HZ),(L0,290),12); Ln((L1,HZ),(L1,290),12); Ln((L0,290),(L1,290),12); Ln((L0,420),(L1,420),8)
    Ln((L0,HZ),(L1,420),5); Ln((L1,HZ),(L0,420),5)
    Ln((x0-d*260,282),(x0+d*420,282),14)                      # boom
    ap=(x0+d*75,170); Ln((ap[0]-d*40,290),ap,10); Ln((ap[0]+d*40,290),ap,10)
    Ln(ap,(x0-d*260,282),4); Ln(ap,(x0+d*420,282),4); Ln(ap,(x0-d*130,282),3); Ln(ap,(x0+d*260,282),3)
    Rr(min(x0+d*60,x0+d*120),296,max(x0+d*60,x0+d*120),330)    # machinery house
    Ln((x0-d*200,290),(x0-d*200,360),2); Rr(x0-d*200-18,360,x0-d*200+18,380)   # hanging spreader
    cd_.ellipse([(ap[0]-5)*SS,(ap[1]-12)*SS,(ap[0]+5)*SS,(ap[1]-2)*SS],fill=255)  # warning light
crane(70,1); crane(1850,-1)
# real Southampton skyline (photo) as the silhouette, its lit windows as the lights
_p=np.asarray(Image.open('skyline.jpg').convert('RGB'),f32)/255; _L=_p@np.array([.3,.59,.11],f32)
_cl=nd.binary_closing(_L<0.30,structure=np.ones((9,5))); _lab,_=nd.label(_cl); WL=432
_k=np.unique(_lab[WL-6,:]); _m=nd.binary_fill_holes(np.isin(_lab,_k[_k>0])); _m[WL:]=True
_m[:,:6]=_m[:,6:7]; _m[:,-6:]=_m[:,-7:-6]   # closing leaves a gap at the photo edges, which showed as a vertical line
_x2=np.asarray(Image.open('skyline_x2.png').convert('RGB'),f32)/255; _L2=_x2@np.array([.3,.59,.11],f32)
SC=1.7; OX=960-710*SC; OY=140-58*SC
def place(arr,src_scale):
    im=Image.fromarray((np.clip(arr,0,1)*255).astype(np.uint8))
    im=im.resize((round(1200*SC),round(800*SC)),Image.LANCZOS); a_=np.asarray(im,f32)/255; ph,pw=a_.shape
    cols=np.arange(W)-round(OX); cols=np.clip(np.where(cols>=pw,2*pw-1-cols,cols),0,pw-1)
    rows=np.clip(np.arange(H)-round(OY),0,ph-1); out=a_[rows][:,cols]
    out[:max(0,round(OY))]=out[max(0,round(OY))]*0 if src_scale else out[:max(0,round(OY))]
    return out
sk=place(_m.astype(f32),1)
_M2=np.asarray(Image.fromarray((_m*255).astype(np.uint8)).resize(_L2.shape[::-1],Image.LANCZOS),f32)/255
_lw=np.clip((_L2-.22)*2.4,0,1)*_M2
_rows=np.arange(_L2.shape[0])[:,None]; _lw=_lw*np.where(_rows>WL*2,.35,1)
wl=place(_lw,1)
wl=np.asarray(Image.fromarray((wl*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)),f32)/255*sk
skc=T['bot']*1.4+T['glow']*.05
bg=bg*(1-sk[...,None]*.88)+skc*(sk[...,None]*.88)
top_edge=np.clip(sk-np.roll(sk,6,0),0,1)
bg=screen(bg,T['core']*(nd.gaussian_filter(top_edge,1.5)*.55)[...,None])
bg=screen(bg,T['ember']*(wl*.75)[...,None])
glow=nd.gaussian_filter(wl,6); bg=screen(bg,T['ember']*(glow*.6)[...,None])
bg=screen(bg,T['smoke']*(np.clip(smoke*np.clip((yy-560)/200,0,1),0,1)*.35)[...,None])
# spotlights in the top corners with beams
beams=np.zeros((H,W),f32); lamps=[(340,150,560,700),(1580,150,1362,700)]
for sx,sy,tx,ty in lamps:
    vx,vy=tx-sx,ty-sy;L=math.hypot(vx,vy);vx/=L;vy/=L
    for off in (-.18,0,.18):
        cs,sn=math.cos(off),math.sin(off); ux,uy=vx*cs-vy*sn,vx*sn+vy*cs
        px,py=xx-sx,yy-sy; al=px*ux+py*uy; pe=np.abs(-px*uy+py*ux)
        beams+=np.exp(-(pe/(np.maximum(al,1)*.11))**2)*(al>0)*np.clip(1.1-al/1100,0,1)*(.55 if off==0 else .3)
beams*=.6+.6*noise(200,3)
bg=screen(bg,T['beam']*(beams*.32)[...,None])
for sx,sy,_,_ in lamps:
    d=np.hypot(xx-sx,yy-sy)
    bg=screen(bg,C(255,250,245)*(np.exp(-(d/38)**2)*1.0+np.exp(-(d/150)**2)*.35)[...,None])
    flare=np.exp(-((yy-sy)/3)**2)*np.exp(-((xx-sx)/420)**2)*.5
    bg=screen(bg,C(255,200,190)*flare[...,None])
# halo behind figures
bg=screen(bg,T['halo']*(halo*.40)[...,None])
# vignette + floor darkness
v=((xx-960)/1150)**2+((yy-470)/760)**2
bg*=np.clip(1.15-v*.8,.25,1)[...,None]
bg*=(1-np.clip((yy-760)/260,0,1)*.55)[...,None]
Image.fromarray((np.clip(bg,0,1)*255).astype(np.uint8)).save(P+'_bg.png')
# ---- front: embers + snow + floor smoke
front=np.zeros((H,W,4),f32)
def dots(n,rmin,rmax,col,amin,amax,avoid=True,elong=1.0):
    lay=np.zeros((H,W),f32);cl=np.zeros((H,W,3),f32)
    for _ in range(n):
        x,y=rng.uniform(0,W),rng.uniform(0,H);r=rng.uniform(rmin,rmax)
        if avoid and Af[int(min(H-1,y)),int(min(W-1,x))]>.05: continue
        R=int(r*4*elong+3);xa,xb,ya,yb=int(max(0,x-R)),int(min(W,x+R)),int(max(0,y-R)),int(min(H,y+R))
        if xa>=xb or ya>=yb: continue
        dd=np.sqrt(((xx[ya:yb,xa:xb]-x)/elong)**2+(yy[ya:yb,xa:xb]-y)**2)
        v=np.clip((r-dd)/max(1,r*.8),0,1)*rng.uniform(amin,amax)
        m=v>lay[ya:yb,xa:xb]; lay[ya:yb,xa:xb]=np.where(m,v,lay[ya:yb,xa:xb]); cl[ya:yb,xa:xb][m]=col
    return lay,cl
e,ec=dots(260,1,2.6,T['ember'],.5,1)
s,sc=dots(220,1.5,4.5,C(255,250,250),.35,.85)
for lay,cl in [(e,ec),(s,sc)]:
    front[...,:3]=front[...,:3]*(1-lay[...,None])+cl*lay[...,None]; front[...,3]=np.maximum(front[...,3],lay)
fl=np.clip((noise(180,4)-.35)*2,0,1)*np.clip((yy-640)/260,0,1)*.45
a0=front[...,3:4];fa=fl[...,None]
front[...,:3]=(front[...,:3]*a0*(1-fa)+T['floor']*fa)/np.maximum(a0*(1-fa)+fa,1e-4); front[...,3:4]=a0*(1-fa)+fa
Image.fromarray((np.clip(front,0,1)*255).astype(np.uint8)).save(P+'_front.png')
print('ok')
