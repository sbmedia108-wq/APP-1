import numpy as np,cv2,sys
from multiprocessing import Pool
cv2.setNumThreads(1);F=np.float32;W,H=960,540;TT=4600;yy,xx=np.mgrid[0:H,0:W].astype(F);X,Y=xx*2,yy*2;z=np.load('vm.npz');sk,side=z['sk'].astype(F),z['side'].astype(F)
def tall(sx,sy,seed,o=5,p=.55,rid=False):
    r=np.random.default_rng(seed);t=np.zeros((TT,W),F);a=1.
    for k in range(o):
        n=cv2.resize(r.standard_normal((int(sy*TT/H*2**k)+3,int(sx*2**k)+3)).astype(F),(W,TT),interpolation=2);t+=a*(np.exp(-np.abs(n)*1.6) if rid else n);a*=p
    lo,hi=np.percentile(t[::8,::8],[.5,99.5]);return np.clip((t-lo)/(hi-lo),0,1).astype(F)
A,B2,C,D=tall(12,4,1,rid=True),tall(6,3,2,4),tall(5,3,3,3),tall(5,3,4,3)
fire=lambda t:np.stack([np.clip(t*2.1,0,3),np.clip(t*1.1-.22,0,3)**1.7*.62,np.clip(t-.62,0,3)**2*.5],-1)
ice=lambda t:np.stack([np.clip(t-.45,0,3)**1.8*.8,np.clip(t*1.1-.16,0,3)**1.6*.8,np.clip(t*1.9,0,3)**1.1],-1)
v=((X-920)/1150)**2+((Y-430)/800)**2;V=np.clip(1.18-v*.75,.15,1.1)[...,None]
sm=lambda T,off,dx=0,dy=0:cv2.remap(T,xx+dx,yy+off+dy,1,borderMode=cv2.BORDER_REFLECT)
def fr(i):
    t=i/30;w=sm(C,t*90)-.5;w2=sm(D,t*70)-.5
    def fl(b,pw,sp):n=sm(A,t*sp,w*65,w2*120);m=sm(B2,t*sp*.55,w2*70,w*90);return np.clip(n*.75+m*.75+b-1.05,0,1.2)**pw
    hf=np.clip((Y-90)/600,0,1)*1.02+np.clip(1-(X-590)/260,0,1)*.40;hi=np.clip((Y-240)/640,0,1)*.72+np.clip((X-1060)/260,0,1)*.42
    I=fire((fl(hf,1.15,290)*side)**1.7)*1.15+ice((fl(hi,1.3,130)*(1-side))**1.8)*.7;I*=(1-.93*sk)[...,None]
    f2=fl(np.clip((Y-430)/330,0,1)*1.05,1.2,330)**2.1*np.clip(1-(Y-700)/330,.12,1)*(1-.86*sk*np.clip((770-Y)/120,0,1));I+=fire(f2*side)+ice(f2*(1-side))*.45
    o=np.clip(I*V/(1+I*.2),0,1)**(1/2.2);cv2.imwrite(f'vfire/{i:04d}.jpg',(o[...,::-1]*255).astype(np.uint8),[1,88])
if __name__=='__main__':
    with Pool(4) as p:p.map(fr,range(405),chunksize=8)
