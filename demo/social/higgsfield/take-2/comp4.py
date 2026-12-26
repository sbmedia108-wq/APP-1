import numpy as np, os
from PIL import Image, ImageFilter, ImageDraw
P=sorted(os.listdir('pf'))
scr=Image.open('logoscreen.png').convert('RGB')
C=[];M=[]
for f in P:
    a=np.asarray(Image.open('pf/'+f).convert('RGB')).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(g>100)&(g>r+30)&(g>b+30); M.append(m)
    ys,xs=np.where(m)
    if len(xs)<500: C.append(C[-1]); continue
    s=xs+ys; d=xs-ys
    C.append([(xs[s.argmin()],ys[s.argmin()]),(xs[d.argmax()],ys[d.argmax()]),(xs[s.argmax()],ys[s.argmax()]),(xs[d.argmin()],ys[d.argmin()])])
C=np.array(C,float); k=7
Cs=np.array([C[max(0,i-k//2):i+k//2+1].mean(0) for i in range(len(C))])
def coeffs(dst,src):
    A=[];B=[]
    for (x,y),(u,v) in zip(dst,src):
        A+= [[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]; B+=[u,v]
    return np.linalg.solve(np.array(A,float),np.array(B,float))
SS=4
for i,f in enumerate(P):
    fr=Image.open('pf/'+f).convert('RGB'); W,H=fr.size
    q=Cs[i]; c=q.mean(0); q=c+(q-c)*1.05
    w,h=scr.size
    warped=scr.transform(fr.size,Image.PERSPECTIVE,tuple(coeffs(q,[(0,0),(w,0),(w,h),(0,h)])),Image.BICUBIC)
    # antialiased quad mask (supersampled)
    big=Image.new('L',(W*SS,H*SS),0); ImageDraw.Draw(big).polygon([tuple(p*SS) for p in q],fill=255)
    poly=big.resize((W,H),Image.LANCZOS)
    # green mask: dilate to fill screen, keep finger out, soften
    gm=Image.fromarray((M[i]*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2.2))
    alpha=Image.fromarray((np.asarray(poly,float)*np.asarray(gm,float)/255).astype('uint8'))
    # despill green fringe around phone
    a=np.asarray(fr).astype(int).copy()
    x0,y0=np.maximum(q.min(0).astype(int)-30,0); x1,y1=np.minimum(q.max(0).astype(int)+30,[W,H])
    reg=a[y0:y1,x0:x1]; mx=np.maximum(reg[...,0],reg[...,2]); sp=reg[...,1]>mx+8
    reg[...,1]=np.where(sp,mx+8,reg[...,1]); a[y0:y1,x0:x1]=reg
    fr2=Image.fromarray(a.astype('uint8'))
    Image.composite(warped,fr2,alpha).save('of/'+f)
print('ok')
