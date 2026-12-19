import re
K='/tmp/claude-0/s/014316874707/scratchpad/kwe/'
FX=[('Bruiser','Jacobs',.159),('Jack','Lumber',.310),('Archie','Cole',.466),('Kelly','Sixx',.624),('Karl','Atlas',.779)]
CSS=""".nm{position:absolute;transform:translateX(-50%);text-align:center;text-transform:uppercase;line-height:.9;white-space:nowrap}
.nm b,.nm u{display:block;text-decoration:none;font-weight:900;letter-spacing:.02em;
 background:linear-gradient(180deg,#fff 0%,#eaf6ff 45%,#9fd3ff 75%,#e8f5ff 100%);-webkit-background-clip:text;color:transparent;
 filter:drop-shadow(0 .05em 0 #2b1560) drop-shadow(0 .08em .12em rgba(5,2,15,.95)) drop-shadow(0 0 .2em rgba(140,90,255,.7))}"""
for n,gx,gw,TY,fs,W,pad in [('feed',-190,1460,808,38,1080,96),('poster',-180,1700,1028,44,1240,112)]:
    h=open(K+f'v_head_{n}.html').read()
    h=re.sub(r'<div class="plate".*?</div>\n','',h); h=re.sub(r'\.plate\{.*?(?=</style>)','',h,flags=re.S)
    h=h.replace('</style>',CSS+'</style>',1)
    nm=''.join(f'<div class="nm" style="left:{min(max(gx+gw*f,pad),W-pad):.0f}px;top:{TY}px;font-size:{fs}px"><b>{a}</b><u>{b}</u></div>\n' for a,b,f in FX)
    h=h.replace(f'<img class="L" src="v_head_{n}_front.png">\n',f'<img class="L" src="v_head_{n}_front.png">\n'+nm)
    open(K+f'f_head_{n}.html','w').write(h)
