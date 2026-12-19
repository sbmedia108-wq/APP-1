import re
K='/tmp/claude-0/s/014316874707/scratchpad/kwe/'
base=open(K+'v_head_feed.html').read()
base=re.sub(r'<div class="plate".*?</div>\n','',base)
base=re.sub(r'\.plate\{.*?(?=</style>)','',base,flags=re.S)
FX=[('Bruiser','Jacobs',.159),('Jack','Lumber',.310),('Archie','Cole',.466),('Kelly','Sixx',.624),('Karl','Atlas',.779)]
gx,gw,TY=-190,1460,808
X=[min(max(gx+gw*f,96),984) for _,_,f in FX]
C='.nm{position:absolute;transform:translateX(-50%);text-align:center;text-transform:uppercase;line-height:.9;white-space:nowrap}'
O={
'1-ice-block':(C+""".nm{background:linear-gradient(180deg,#fff,#cfe9ff);color:#1a0f3a;padding:.14em .4em .08em;border:2px solid #fff;
 box-shadow:0 .1em .45em rgba(10,4,30,.8),0 0 .5em rgba(160,110,255,.5);transform:translateX(-50%) skewX(-8deg)}
.nm b{display:block;font-weight:600;font-size:.5em;letter-spacing:.2em;color:#6a2bd6}.nm u{display:block;text-decoration:none;font-weight:900}""",34),
'2-fight-plate':(C+""".nm{background:linear-gradient(180deg,#221545,#0c0820);border-left:.16em solid #9b5cff;border-right:.16em solid #7fd6ff;color:#fff;
 padding:.16em .45em .1em;transform:translateX(-50%) skewX(-10deg);box-shadow:0 .12em .5em rgba(0,0,0,.7)}
.nm b{display:block;font-weight:900;font-size:.5em;letter-spacing:.2em;color:#b98bff}.nm u{display:block;text-decoration:none;font-weight:900}""",34),
'3-big-ice-type':(C+""".nm b,.nm u{display:block;text-decoration:none;font-weight:900;letter-spacing:.02em;
 background:linear-gradient(180deg,#fff 0%,#eaf6ff 45%,#9fd3ff 75%,#e8f5ff 100%);-webkit-background-clip:text;color:transparent;
 filter:drop-shadow(0 .05em 0 #2b1560) drop-shadow(0 .08em .12em rgba(5,2,15,.95)) drop-shadow(0 0 .2em rgba(140,90,255,.7))}""",38),
'4-lower-third-band':(C+""".nm b{display:block;font-weight:900;font-size:.52em;letter-spacing:.18em;color:#9fe0ff}
.nm u{display:block;text-decoration:none;font-weight:900;color:#fff}
.band{position:absolute;left:0;right:0;top:%dpx;height:84px;background:linear-gradient(180deg,rgba(40,18,90,.95),rgba(12,8,30,.95));
 border-top:3px solid #b98bff;border-bottom:1px solid rgba(127,214,255,.5);box-shadow:0 0 24px rgba(155,92,255,.6)}
.dv{position:absolute;top:%dpx;width:2px;height:56px;background:linear-gradient(180deg,transparent,#7fd6ff,transparent)}""" % (TY-4,TY+10),36),
'5-snowcap-tags':(C+""".nm{background:linear-gradient(180deg,#9b5cff,#5a1fc4);border:2px solid #fff;color:#fff;padding:.32em .45em .1em;
 box-shadow:0 .12em .5em rgba(10,4,30,.8)}
.nm:before{content:'';position:absolute;left:-8%;width:116%;top:-.22em;height:.75em;filter:drop-shadow(0 2px 2px rgba(20,10,50,.6));background:url(snowcap.svg) no-repeat;background-size:100% 100%}
.nm b{display:block;font-weight:600;font-size:.5em;letter-spacing:.2em;color:#e3d6ff}.nm u{display:block;text-decoration:none;font-weight:900}""",32),
}
for k,(css,fs) in O.items():
    h=base.replace('</style>',css+'</style>',1)
    extra=''
    if k.startswith('4'):
        extra='<div class="band"></div>\n'+''.join(f'<div class="dv" style="left:{(X[i]+X[i+1])/2:.0f}px"></div>\n' for i in range(4))
    ty=TY+(14 if k.startswith('5') else 6 if k.startswith('4') else 0)
    nm=''.join(f'<div class="nm" style="left:{x:.0f}px;top:{ty}px;font-size:{fs}px"><b>{a}</b><u>{b}</u></div>\n' for (a,b,_),x in zip(FX,X))
    h=h.replace('<img class="L" src="v_head_feed_front.png">\n','<img class="L" src="v_head_feed_front.png">\n'+extra+nm)
    open(K+f'n_{k}.html','w').write(h)
    print(k)
