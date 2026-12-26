import numpy as np,cv2,os
F=np.float32;Q=1.5;W,H=2880,1620;r=np.random.default_rng(8);yy,xx=np.mgrid[0:H,0:W].astype(F);X,Y=xx/Q,yy/Q;cx,cy=960,345
def G(x,s):
    x=x.astype(F)
    if s<10:return cv2.GaussianBlur(x,(0,0),s)
    k=max(2,int(s/5));q=cv2.resize(x,(W//k,H//k),interpolation=cv2.INTER_AREA);return cv2.resize(cv2.GaussianBlur(q,(0,0),s/k),(W,H),interpolation=1)
g=lambda a,c:a[...,None]*F(c);I=np.load('bg.npy').astype(F);side=np.load('side.npy').astype(F);R,B,OR=F([1.,.16,.03]),F([.12,.48,1.]),F([1.,.42,.12])
def wire(y0,sag,sz,seed,x0=-20,x1=1940):
    global I
    q=np.random.default_rng(seed);M=np.zeros((H,W),F);S=np.zeros((H,W),F);C=np.zeros((H,W,3),F);x=np.arange(x0,x1,3.);yb=y0+sag*(1-((x-(x0+x1)/2)/((x1-x0)/2))**2)
    P=lambda a,b:(int(a*Q*16),int(b*Q*16))
    for ph in(0,np.pi):
        y=yb+sz*.45*np.sin(x/ (sz*3.2)+ph)
        for i in range(len(x)-1):cv2.line(M,P(x[i],y[i]),P(x[i+1],y[i+1]),1.,max(1,int(sz*.42*Q)),cv2.LINE_AA,4);cv2.line(S,P(x[i],y[i]-sz*.12),P(x[i+1],y[i+1]-sz*.12),float(.5+.5*np.cos(x[i]/(sz*3.2)+ph)),1,cv2.LINE_AA,4)
    for a in np.arange(x0+30,x1,sz*17):
        b=np.interp(a,x,yb)
        for t in(-1.1,-.35,2.0,2.8):
            t+=q.normal(0,.12);l=sz*2.3;cv2.line(M,P(a,b),P(a+l*np.cos(t),b+l*np.sin(t)),1.,max(1,int(sz*.34*Q)),cv2.LINE_AA,4);cv2.line(S,P(a,b),P(a+l*np.cos(t),b+l*np.sin(t)),.8,1,cv2.LINE_AA,4)
    cols=[(1,.06,.04),(.08,1,.22),(1,.62,.08),(.12,.42,1)]
    for j,a in enumerate(np.arange(x0+30+sz*8.5,x1,sz*17)):
        b=np.interp(a,x,yb)+sz*2.0;t=q.normal(0,14);c=cols[j%4];cv2.line(M,P(a,b-sz*2),P(a,b-sz*.8),1.,max(1,int(sz*.6*Q)),cv2.LINE_AA,4);z=np.zeros((H,W),F) if 0 else None
        cv2.ellipse(C,P(a,b+sz*.4),(int(sz*.72*Q*16),int(sz*1.3*Q*16)),t,0,360,c,-1,cv2.LINE_AA,4);cv2.ellipse(C,P(a-sz*.18,b+sz*.1),(int(sz*.2*Q*16),int(sz*.5*Q*16)),t,0,360,(1.5,1.4,1.3),-1,cv2.LINE_AA,4)
    I=I*(1-np.clip(G(M,5),0,1)*.6)[...,None];I=I*(1-M[...,None])+g(M,[.045,.045,.055]);I+=g(S*side,[.9,.42,.25])*.55+g(S*(1-side),[.35,.6,1.])*.55;m=np.clip(C.max(2)*1.5,0,1)[...,None];I=I*(1-m)+C*1.1*m;I+=np.dstack([G(C[...,k],9)*1.5+G(C[...,k],30)*1.3 for k in range(3)])
wire(98,34,6.5,1)
Aall=np.zeros((H,W),F)
def fig(n,sc,ox,oy,dark):   # ox,oy = poster position of the crop's corner
    global I,Aall
    o=cv2.imread(n+'.png');h,w=o.shape[:2];up=cv2.resize(o,(w*4,h*4),interpolation=cv2.INTER_LANCZOS4).astype(F);fn=n+'_x4.png'
    if os.path.exists(fn):up=cv2.imread(fn)[:,:,:3].astype(F)*.68+up*.32;print(n,'sharp')
    m=cv2.resize(cv2.imread(n+'_m.png',0),(w*4,h*4),interpolation=cv2.INTER_CUBIC).astype(F)/255;m=cv2.GaussianBlur(np.clip((m-.42)/.5,0,1),(0,0),1.6);c=(up[...,::-1]/255).astype(F)
    if n=='e':   # take the printed red streaks off the skin, green channel is the least affected
        gr=c[...,1];lum=gr;tr=np.clip(gr*1.02+.205*np.sqrt(np.clip(gr,0,1))*np.clip(1.3-gr,0,1),0,1);tb=np.clip(gr*.80,0,1);red=np.clip((c[...,0]-tr-.045)/.10,0,1);k=cv2.GaussianBlur(red,(0,0),7)[...,None];dk=1-.20*k;c=c*(1-k)+np.dstack([tr,gr,tb])*k*dk
    sk=np.clip(c,0,1);lu=sk@F([.3,.59,.11]);sk=lu[...,None]+(sk-lu[...,None])*(1.0 if n=='k' else 1.10);sk=sk*(F([1.03,1,.97]) if n=='k' else F([1.03,.99,.97]));T=F([[sc*Q/4,0,ox*Q],[0,sc*Q/4,oy*Q]])
    wa=lambda z:cv2.warpAffine(z,T,(W,H),flags=cv2.INTER_AREA);p=np.clip(wa(sk*m[...,None]),0,1);a=np.clip(wa(m),0,1);p=np.clip(p/np.maximum(a,1e-3)[...,None],0,1)**2.2*dark
    if n=='e':
        fm=np.exp(-((X-1525)/78)**2-((Y-285)/72)**2);ll=np.clip(p@F([.3,.59,.11]),0,1);p=np.clip(p*(1+1.25*fm*(1-np.clip(ll*1.6,0,1))**1.5)[...,None],0,1)
    p=np.clip(p,0,1);l=np.clip(p@F([.3,.59,.11]),0,1);sh=l**.55;e=G(a,6);ex,ey=cv2.Sobel(e,5,1,0),cv2.Sobel(e,5,0,1);D=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5);ri=np.exp(-(D/11)**1.4)+.22*np.exp(-D/34)
    u,q=cx*Q-xx,cy*Q-yy;nn=np.hypot(u,q)+1;s_=np.hypot(ex,ey)+1e-6;kc=np.clip(-(ex*u+ey*q)/nn/s_,0,1)*ri*a;ko=np.clip((ex if n=='k' else -ex)/s_,0,1)*ri*a
    kc,ko=G(kc,1.5),G(ko,1.5);p=p*(1-.35*np.clip(kc+ko,0,1))[...,None]
    p+=g(kc*(.03+sh)*np.clip(l*14,0,1),F([1.,.80,.62]))*.95+g(ko*(.06+sh)*np.clip(.3+l*10,0,1),R*1.3 if n=='k' else B*1.2)*1.0
    a=a*(1-np.clip((Y-742)/95,0,1)**1.2);hal=G(a,26);I=I*(1-np.clip(hal,0,1)*.42)[...,None]+g(G(a,60)*(1-a),R if n=='k' else B)*.55
    I=I*(1-a[...,None])+p*a[...,None];Aall=np.maximum(Aall,a)
fig('k',1.20,52,94,1.04);fig('e',1.20,1138,86,1.36)
# broken glass and sparks blown out of the middle
safe=G((Aall>.05).astype(F),4)
face=lambda x,y:(235<x<510 and 110<y<480)or(1400<x<1650 and 90<y<480)or(1200<x<1340 and 265<y<390)
for i in range(85):
    t=r.uniform(0,6.283);d=100+r.gamma(2.2,150);x,y=cx+d*np.cos(t)*1.35,cy+d*np.sin(t)*.95
    if not(0<x<1920 and 96<y<720):continue
    sz=r.uniform(3,9)+r.random()**4*34*(d/500+.3)
    if face(x,y):continue
    if safe[int(y*Q),int(x*Q)]>.02 and(sz>9 or r.random()<.75):continue
    n=r.integers(3,5);an=np.sort(r.uniform(0,6.283,n));pt=np.c_[x+sz*np.cos(an)*r.uniform(.5,1.6),y+sz*np.sin(an)];x0,y0=max(0,int((x-90)*Q)),max(0,int((y-90)*Q));x1,y1=min(W,int((x+90)*Q)),min(H,int((y+90)*Q));A=np.zeros((y1-y0,x1-x0),F);E=A.copy();ip=np.int32((pt*Q-[x0,y0])*16);cv2.fillPoly(A,[ip],1.,cv2.LINE_AA,4);cv2.polylines(E,[ip],True,1.,max(1,int(sz/11)),cv2.LINE_AA,4)
    bl=.5 if sz<14 else (sz-10)/9;A,E=cv2.GaussianBlur(A,(0,0),bl),cv2.GaussianBlur(E,(0,0),bl);sl=(slice(y0,y1),slice(x0,x1));s=float(side[min(H-1,int(y*Q)),min(W-1,int(x*Q))]);c=OR*s+B*(1-s);f=r.uniform(.05,.55);I[sl]=I[sl]*(1-.55*A[...,None])+A[...,None]*c*f+E[...,None]*(c*.5+.5)*r.uniform(.5,1.2)
sp=np.zeros((H,W),F)
for i in range(270):
    t=r.uniform(0,6.283);d=60+r.gamma(1.8,190);x,y=cx+d*np.cos(t)*1.35,cy+d*np.sin(t);l=r.uniform(2,26)*(d/420+.2);iy,ix=int(np.clip(y*Q,0,H-1)),int(np.clip(x*Q,0,W-1))
    if face(x,y) or(safe[iy,ix]>.3 and r.random()<.86):continue
    cv2.line(sp,(int(x*Q),int(y*Q)),(int((x+l*np.cos(t))*Q),int((y+l*np.sin(t))*Q)),float(r.uniform(.3,1)),int(r.integers(1,4)),cv2.LINE_AA)
col=g(side,OR)+g(1-side,[.45,.75,1.]);I+=(sp*1.5)[...,None]*(col*.7+.3)+(G(sp,5)*2.2)[...,None]*col
sn=np.zeros((H,W),F)
for i in range(330):
    x,y,s=r.uniform(0,1920),r.uniform(90,1000),1+3.6*r.random()**4;iy,ix=int(y*Q),int(x*Q)
    if face(x,y) and safe[iy,ix]>.02:continue
    if safe[iy,ix]>.3 and(r.random()<.8 or y<360):continue
    cv2.circle(sn,(int(x*Q*16),int(y*Q*16)),int(s*Q*16*.8),float(r.uniform(.2,.8)),-1,cv2.LINE_AA,4)
I+=g(G(sn,1.2),[.9,.95,1.])*.7
dk=np.clip((Y-615)/190,0,1)**1.2*.86;I=I*(1-dk[...,None])+g(dk*side,[.010,.0015,.001])+g(dk*(1-side),[.001,.003,.011])
wire(984,-8,4.2,3)
o=np.clip(I/(1+I*.20),0,1)**(1/2.2);o=o*.62+(3*o**2-2*o**3)*.38;o+=r.normal(0,.007,(H,W,1));cv2.imwrite('scene.jpg',(o[...,::-1]*255).clip(0,255).astype(np.uint8),[1,95])
