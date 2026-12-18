from PIL import Image, ImageDraw
import numpy as np, cv2
from scipy import ndimage as nd
w=Image.open('w_cut.png').convert('RGBA'); P=np.array(w).astype(np.float32)
A=P[...,3]
A[0:67,480:552]=0          # clock
A[104:206,212:246]=0; A[80:104,224:246]=0       # flagpole
A[203:280,0:216]=0; A[274:334,126:194]=0         # old caption area left of body (hidden under name plate)
A[A<90]=0
_R,_G,_B=P[...,0],P[...,1],P[...,2]; _l=(_R+_G+_B)/3
haze=~((_R>_G+22)|(_l>165))
sub=(slice(168,206),slice(146,268)); A[sub]=np.where(haze[sub],0,A[sub])                  # drop faint haze fringe
lab,n=nd.label(A>0); sizes=nd.sum(np.ones_like(A),lab,range(1,n+1))
keep=np.isin(lab,1+np.where(sizes>3000)[0]); A*=keep
A=np.maximum(A,nd.grey_closing(A,size=(7,7)));A[203:280,0:216]=0; A[274:334,126:194]=0
print('components kept',(sizes>3000).sum(),'of',n)
# inpaint caption letters lying over the body (x 215-300)
rgb=P[...,:3].astype(np.uint8); R,G,B=[rgb[...,i].astype(int) for i in range(3)]
txt=np.zeros(A.shape,bool); box=(slice(212,280),slice(205,300))
t=((R>150)&(G>120)&(B<140)&(R-B>50))|((R>190)&(G>190)&(B>190))
txt[box]=t[box]; txt=nd.binary_dilation(txt,iterations=2)
rgb=cv2.inpaint(rgb,(txt*255).astype(np.uint8),5,cv2.INPAINT_TELEA)
out=np.dstack([rgb,A.clip(0,255).astype(np.uint8)]); Image.fromarray(out).save('w_fixed.png')
bg=Image.new('RGBA',w.size,(0,160,0,255)); bg.alpha_composite(Image.fromarray(out)); bg.convert('RGB').save('z3.png')
