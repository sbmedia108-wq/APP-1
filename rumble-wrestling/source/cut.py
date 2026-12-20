import sys
from rembg import remove, new_session
from PIL import Image
s=new_session(sys.argv[1])
for f in sys.argv[2:]:
    im=Image.open(f+'_x4.png').convert('RGB'); W,H=im.size
    sm=im.resize((W//2,H//2),Image.LANCZOS)
    a=remove(sm,session=s,only_mask=True).resize((W,H),Image.LANCZOS)
    o=im.convert('RGBA'); o.putalpha(a); o.save(f+'_cut.png'); print(f,W,H)
