import cv2, numpy as np
from PIL import Image
src=Image.open('grp_cut.png'); im=np.asarray(src.convert('RGB')); A=np.asarray(src.getchannel('A'))
lab=cv2.cvtColor(im,cv2.COLOR_RGB2LAB).astype(np.float32)
H,W=lab.shape[:2]
F=[(26,179,93),(241,52,123),(439,84,124),(626,46,124),(796,108,125)]
T50,TS,Ta,Tb=155.,100.,148.,148.
corr=[]; ws=[]
xs=np.arange(W,dtype=np.float32)
for x,y,s in F:
    X,Y,S=x*4,y*4,s*4; c=lab[Y+int(S*.15):Y+int(S*.9), X+int(S*.15):X+int(S*.85)].reshape(-1,3)
    sk=c[(c[:,1]>138)&(c[:,2]>136)&(c[:,0]>70)]
    p10,p50,p90=np.percentile(sk[:,0],[10,50,90]); k=float(np.clip(TS/(p90-p10),.85,1.5))
    corr.append((p50,k,(Ta-sk[:,1].mean())*.6,(Tb-sk[:,2].mean())*.6))
    cx=X+S/2; ws.append(np.exp(-((xs-cx)/(S*1.15))**2/2))
    print('k %.2f shift %.1f'%(k,T50-p50))
ws=np.array(ws); ws/=ws.sum(0,keepdims=True)+1e-6
L=lab[...,0]; out=lab.copy(); Lc=np.zeros_like(L); ac=np.zeros_like(L); bc=np.zeros_like(L)
for (p50,k,da,db),w in zip(corr,ws):
    Lc+=w[None,:]*(T50+(L-p50)*k); ac+=w[None,:]*da; bc+=w[None,:]*db
out[...,0]=np.clip(Lc,0,255); out[...,1]=np.clip(lab[...,1]+ac,0,255); out[...,2]=np.clip(lab[...,2]+bc,0,255)
# unified finish: local contrast, gentle S-curve, sharpen
L8=out[...,0].astype(np.uint8)
cl=cv2.createCLAHE(clipLimit=1.6,tileGridSize=(16,8)).apply(L8).astype(np.float32)
Lf=out[...,0]*.55+cl*.45
x=Lf/255; Lf=255*(x+0.10*np.sin(2*np.pi*(x-0.5))*-0.5*0+0.12*(x-x**2)*(2*x-1)*-1)  # mild S
out[...,0]=np.clip(Lf,0,255)
rgb=cv2.cvtColor(out.astype(np.uint8),cv2.COLOR_LAB2RGB).astype(np.float32)
bl=cv2.GaussianBlur(rgb,(0,0),3); rgb=np.clip(rgb+(rgb-bl)*.55,0,255)
hsv=cv2.cvtColor(rgb.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32); hsv[...,1]=np.clip(hsv[...,1]*1.06,0,255)
rgb=cv2.cvtColor(hsv.astype(np.uint8),cv2.COLOR_HSV2RGB)
Image.fromarray(np.dstack([rgb,A])).save('grp_eq.png')
# before/after preview
b=Image.new('RGBA',(W,H*2),(40,20,70,255)); b.alpha_composite(src,(0,0)); b.alpha_composite(Image.open('grp_eq.png'),(0,H))
b.convert('RGB').resize((W//4,H//2)).save('chk_eq.png'); print('ok')
