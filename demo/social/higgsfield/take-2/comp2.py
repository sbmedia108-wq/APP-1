import numpy as np, os
from PIL import Image, ImageFilter
P=sorted(os.listdir('pf')); SF=sorted(os.listdir('sf'))
C=[];M=[]
for f in P:
    a=np.asarray(Image.open('pf/'+f).convert('RGB')).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=(g>110)&(g>r+35)&(g>b+35); M.append(m)
    ys,xs=np.where(m)
    if len(xs)<500: C.append(C[-1]); continue
    s=xs+ys; d=xs-ys
    tl=(xs[s.argmin()],ys[s.argmin()]); br=(xs[s.argmax()],ys[s.argmax()])
    tr=(xs[d.argmax()],ys[d.argmax()]); bl=(xs[d.argmin()],ys[d.argmin()])
    C.append([tl,tr,br,bl])
C=np.array(C,float)
k=5; Cs=np.array([C[max(0,i-k//2):i+k//2+1].mean(0) for i in range(len(C))])
def coeffs(dst,src):
    A=[];B=[]
    for (x,y),(u,v) in zip(dst,src):
        A.append([x,y,1,0,0,0,-u*x,-u*y]);B.append(u)
        A.append([0,0,0,x,y,1,-v*x,-v*y]);B.append(v)
    return np.linalg.solve(np.array(A),np.array(B))
for i,f in enumerate(P):
    fr=Image.open('pf/'+f).convert('RGB')
    sc=Image.open('sf/'+SF[min(i,len(SF)-1)]).convert('RGB')
    sc=Image.blend(sc,Image.new('RGB',sc.size,(235,240,250)),0.06)
    w,h=sc.size
    q=Cs[i].copy(); c=q.mean(0); q=c+(q-c)*1.04   # grow slightly to cover rounded edges
    co=coeffs(q,[(0,0),(w,0),(w,h),(0,h)])
    warped=sc.transform(fr.size,Image.PERSPECTIVE,tuple(co),Image.BICUBIC)
    m=Image.fromarray((M[i]*255).astype('uint8')).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.5))
    Image.composite(warped,fr,m).save('of/'+f)
print('ok')
