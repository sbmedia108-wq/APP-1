import sys, numpy as np, cv2, onnxruntime as ort
from PIL import Image
sess=ort.InferenceSession('../models/lama.onnx')
def lama(img,mask):
    h,w=mask.shape
    x=cv2.resize(img,(512,512),interpolation=cv2.INTER_AREA).astype('float32')/255
    m=(cv2.resize(mask,(512,512))>127).astype('float32')
    o=sess.run(None,{'image':x.transpose(2,0,1)[None],'mask':m[None,None]})[0][0].transpose(1,2,0)
    if o.max()<=1.5: o=o*255
    return cv2.resize(np.clip(o,0,255).astype('uint8'),(w,h),interpolation=cv2.INTER_CUBIC)
def heads(i,P,extra,ryk):
    im=np.array(Image.open(f'n{i}_x4.png').convert('RGB')); al=np.array(Image.open(f'n{i}_cut.png'))[...,3]
    H,W=al.shape
    yc=next(y for y in range(H) if (al[y]>128).sum()>20)
    row=al[yc+6]>128
    runs=[];x=0
    while x<W:
        if row[x]:
            s=x
            while x<W and row[x]: x+=1
            if x-s>60: runs.append((s,x))
        x+=1
    print(i,'cut row',yc,'runs',runs)
    ext=np.zeros((H+P,W,3),'uint8'); ext[P:]=im; ext[:P+yc]=0
    mask=np.zeros((H+P,W),'uint8')
    for (s,e),k in zip(runs,ryk):
        cx=(s+e)/2; rx=(e-s)/2*1.04; ry=rx*k
        cv2.ellipse(mask,(int(cx),int(P+yc+rx*.15)),(int(rx),int(ry)),0,180,360,255,-1)
    mask[P+yc+int(0):P+yc+int(0)]=0
    mask[P:P+yc+8]=np.maximum(mask[P:P+yc+8], (np.array(row)[None,:]*255).astype('uint8').repeat(yc+8,0)) if yc+8>0 else 0
    out=ext.copy()
    for (s,e) in runs:
        cx=int((s+e)/2); x0=max(0,min(W-512,cx-256)); y0=max(0,P+yc-300)
        win=out[y0:y0+512,x0:x0+512]; mw=mask[y0:y0+512,x0:x0+512]
        f=lama(win,mw); win[mw>0]=f[mw>0]
    Image.fromarray(out).save(f'n{i}_ext.png'); Image.fromarray(mask).save(f'n{i}_mask.png')
args=eval(sys.argv[1]); heads(*args)
