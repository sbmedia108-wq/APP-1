import math, random
random.seed(4)
FONTS=''.join(f"@font-face{{font-family:{n};src:url(fonts/{f})}}" for n,f in [('AN','Anton.woff2'),('KS','Kaushan.woff2'),('BG','Bangers.woff2'),('PF','Playfair.woff2'),('CZ','Cinzel.woff2'),('MO','Monoton.woff2'),('SE','SpecialElite.woff2'),('PS','PS2P.woff2'),('RM','RubikMono.woff2'),('MK','Marker.woff2')])
FONTS+="@font-face{font-family:BC;font-weight:900;src:url(fonts/BC900.ttf)}@font-face{font-family:BC;font-weight:600;src:url(fonts/BC600.ttf)}"
HEAD='<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+FONTS+'*{margin:0;padding:0;box-sizing:border-box}body{background:#000;overflow:hidden}.c{position:relative;width:1920px;height:1080px;overflow:hidden}.a{position:absolute}'
def fig(who,style,hw,cx,ty,extra=''):
    if who=='corey': s=hw/600; w=1760*s; l=cx-925*s; t=ty-37*s
    else: s=hw/450; w=2180*s; l=cx-1050*s; t=ty-88*s
    return f'<img class="a" src="{who}_{style}.png" style="left:{l:.0f}px;top:{t:.0f}px;width:{w:.0f}px;{extra}">'
def page(css,body,fn): open(fn,'w').write(HEAD+css+'</style></head><body><div class="c">'+body+'</div></body></html>')

# ================= 1 COMIC
css=""".bg{inset:0;background:repeating-conic-gradient(from 0deg at 50% 55%,#ffd21a 0 6deg,#ffb000 6deg 12deg)}
.dots{inset:0;background-image:radial-gradient(#e83a1c 30%,transparent 32%);background-size:14px 14px;opacity:.25}
.pan{top:228px;height:722px;overflow:hidden;border:0}
.p1{left:0;width:1010px;clip-path:polygon(0 0,100% 0,88% 100%,0 100%);background:#e8231e}
.p2{left:890px;width:1030px;clip-path:polygon(12% 0,100% 0,100% 100%,0 100%);background:#1d6fe0}
.pan .ht{inset:0;background-image:radial-gradient(rgba(0,0,0,.35) 28%,transparent 30%);background-size:12px 12px}
.pan .ray{inset:0;background:repeating-conic-gradient(from 0deg at 40% 30%,rgba(255,255,255,.14) 0 5deg,transparent 5deg 10deg)}
.gut{left:0;top:216px;width:1920px;height:746px;background:#111}
.mast{left:0;top:0;width:1920px;height:216px;background:#fff;border-bottom:12px solid #111}
.pub{left:24px;top:18px;width:180px;height:180px;background:#111;border-radius:50%;padding:10px}
.pub img{width:100%}
.iss{left:214px;top:28px;font-family:BG;font-size:30px;letter-spacing:.06em;color:#111;line-height:1}
.ttl{left:210px;top:56px;font-family:BG;font-size:150px;line-height:1;color:#e8231e;letter-spacing:.02em;white-space:nowrap;
 -webkit-text-stroke:5px #111;text-shadow:7px 7px 0 #ffd21a,10px 10px 0 #111}
.ttl b{color:#1d6fe0;font-weight:400}
.bub{left:40px;top:252px;background:#fff;border:6px solid #111;border-radius:50%;padding:30px 40px;font-family:BG;font-size:46px;line-height:.95;color:#111;text-align:center;transform:rotate(-6deg)}
.bub:after{content:'';position:absolute;right:40px;bottom:-40px;width:0;height:0;border-left:26px solid transparent;border-right:16px solid transparent;border-top:46px solid #111}
.cap{background:#ffe95c;border:5px solid #111;padding:8px 18px 4px;font-family:BG;color:#111;box-shadow:7px 7px 0 #111;line-height:.92}
.cap small{display:block;font-size:30px;letter-spacing:.08em;color:#e8231e}.cap span{font-size:78px;letter-spacing:.03em}
.c1{left:36px;top:782px;transform:rotate(-2deg)}.c2{right:36px;top:782px;transform:rotate(2deg);text-align:right}.c2 small{color:#1d6fe0}
.vs{left:810px;top:420px;width:300px;height:300px}
.vs span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:BG;font-size:130px;color:#fff;-webkit-text-stroke:5px #111;text-shadow:6px 6px 0 #111;transform:rotate(-8deg)}
.foot{left:0;top:962px;width:1920px;height:118px;background:#111;display:flex;align-items:center;justify-content:space-between;padding:0 40px}
.foot .ch{font-family:BG;font-size:50px;color:#ffd21a;letter-spacing:.05em}
.foot .in{font-family:BG;font-size:36px;color:#fff;letter-spacing:.06em;text-align:right;line-height:1.05}
.foot .in b{color:#ffd21a;font-weight:400}
.sb{right:40px;top:26px;width:150px;filter:invert(1)}
"""
pts=[]
for i in range(32):
    r=150 if i%2==0 else 92; a=i/32*2*math.pi; pts.append(f'{150+r*math.cos(a):.0f},{150+r*math.sin(a):.0f}')
burst=f'<svg width="300" height="300" style="position:absolute;inset:0"><polygon points="{" ".join(pts)}" fill="#ffd21a" stroke="#111" stroke-width="8" stroke-linejoin="round"/></svg>'
body=('<div class="a bg"></div><div class="a dots"></div><div class="a gut"></div>'
 '<div class="a pan p1"><div class="a ray"></div><div class="a ht"></div>'+fig('corey','ink',372,520,235-228+0)+'</div>'
 '<div class="a pan p2"><div class="a ray"></div><div class="a ht"></div>'+fig('knox','ink',300,1400-890,250-228)+'</div>'
 '<div class="a mast"></div><div class="a pub"><img src="opw_logo.png"></div>'
 '<div class="a iss">OUTCAST PRO WRESTLING &middot; NO. 19 &middot; DECEMBER 2026</div>'
 '<div class="a ttl">CHRISTMAS <b>CARNAGE</b></div><img class="a sb" src="sb-media-white.png">'
 '<div class="a bub">NOT ON<br>MY LEVEL</div>'
 f'<div class="a vs">{burst}<span>VS</span></div>'
 '<div class="a cap c1"><small>THE CHAMPION</small><span>COREY ACE</span></div>'
 '<div class="a cap c2"><small>THE CHALLENGER</small><span>JACOB KNOX</span></div>'
 '<div class="a foot"><div class="ch">OPW HEAVYWEIGHT CHAMPIONSHIP</div><div class="in">SATURDAY <b>19TH DECEMBER 2026</b> &middot; RYDE ACADEMY<br>OUTCASTPROWRESTLING.COM</div></div>')
page(css,body,'v1_comic.html')

# ================= 2 VINTAGE CARD
leaf='M0,0 C10,-14 22,-10 30,-22 C34,-12 44,-12 50,-20 C52,-8 62,-4 70,-6 C62,4 64,14 72,20 C60,20 54,28 52,38 C44,30 34,32 28,40 C24,28 12,26 0,0 Z'
def holly(x,y,rot,sc=1):
    return (f'<g transform="translate({x},{y}) rotate({rot}) scale({sc})">'
      f'<path d="{leaf}" fill="#1f6b3a" stroke="#0b3a1e" stroke-width="2"/>'
      f'<path d="{leaf}" fill="#2a8048" stroke="#0b3a1e" stroke-width="2" transform="rotate(70) scale(.9)"/>'
      f'<path d="{leaf}" fill="#237541" stroke="#0b3a1e" stroke-width="2" transform="rotate(150) scale(.85)"/>'
      '<circle cx="2" cy="4" r="9" fill="#c8102e"/><circle cx="-10" cy="12" r="8" fill="#b00d26"/><circle cx="12" cy="14" r="8" fill="#d31533"/>'
      '<circle cx="0" cy="1" r="3" fill="#ff8a8a" opacity=".7"/></g>')
css=""".bg{inset:0;background:radial-gradient(ellipse at 50% 45%,#1d5a3e 0%,#0f3a28 55%,#06180f 100%)}
.tex{inset:0;opacity:.35;mix-blend-mode:overlay}
.b1{inset:26px;border:3px solid #d9b35b}.b2{inset:38px;border:1px solid #d9b35b}
.ov{width:470px;height:630px;border-radius:50%;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#3a2418,#140a06);
 box-shadow:0 0 0 12px #c99a3c,0 0 0 15px #6e4a12,0 0 0 20px #e9cc80,0 18px 40px rgba(0,0,0,.7),inset 0 0 60px rgba(0,0,0,.8)}
.o1{left:110px;top:220px}.o2{left:1340px;top:220px}
.plq{width:380px;text-align:center;padding:10px 0 6px;background:linear-gradient(180deg,#f2dc9a,#c99a3c 60%,#8a6418);color:#2a1a06;font-family:CZ;font-weight:900;font-size:36px;letter-spacing:.08em;box-shadow:0 6px 14px rgba(0,0,0,.6);clip-path:polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)}
.plq small{display:block;font-size:17px;letter-spacing:.3em;margin-top:2px}
.q1{left:155px;top:880px}.q2{left:1385px;top:880px}
.mid{left:600px;width:720px;text-align:center;color:#f4e6c4}
.lg{left:885px;top:70px;width:150px;filter:drop-shadow(0 6px 12px rgba(0,0,0,.7))}
.pre{top:238px;font-family:CZ;font-weight:700;font-size:20px;letter-spacing:.42em}
.xm{top:268px;font-family:PF;font-style:italic;font-size:138px;line-height:1;background:linear-gradient(180deg,#fff3cf,#e6c06a 55%,#a7781e);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #0a2416)}
.cg{top:400px;font-family:CZ;font-weight:900;font-size:124px;line-height:1;letter-spacing:.06em;color:#f6ecd4;text-shadow:0 5px 0 #8c0f1f,0 9px 18px rgba(0,0,0,.6)}
.rule{top:560px;left:690px;width:540px;height:2px;background:linear-gradient(90deg,transparent,#d9b35b,transparent)}
.ch{top:584px;font-family:CZ;font-weight:700;font-size:26px;letter-spacing:.28em;color:#e6c06a}
.mt{top:640px;font-family:PF;font-style:italic;font-size:54px;color:#fff}
.mt i{font-family:CZ;font-style:normal;font-weight:900;font-size:30px;color:#c8102e;letter-spacing:.2em;margin:0 18px;vertical-align:middle}
.dt{top:764px;white-space:nowrap;font-family:CZ;font-weight:900;font-size:34px;letter-spacing:.12em;color:#f6ecd4}
.vn{top:818px;font-family:CZ;font-weight:700;font-size:24px;letter-spacing:.3em;color:#e6c06a}
.url{top:930px;font-family:CZ;font-weight:700;font-size:22px;letter-spacing:.24em;color:#cfc0a0}
.sb{right:60px;bottom:56px;width:120px;opacity:.85}
.snow{inset:0}
"""
sn=''.join(f'<circle cx="{random.uniform(40,1880):.0f}" cy="{random.uniform(40,1040):.0f}" r="{random.choice([1,1.5,2,2.5]):.1f}" fill="#fff" opacity="{random.uniform(.25,.7):.2f}"/>' for _ in range(220))
hol=''.join([holly(250,205,-20,1.3),holly(450,200,200,1.2),holly(1480,205,-20,1.3),holly(1680,200,200,1.2),holly(70,70,45,1.1),holly(1850,70,135,1.1),holly(70,1010,-45,1.1),holly(1850,1010,225,1.1)])
body=('<div class="a bg"></div>'
 '<svg class="a tex" width="1920" height="1080"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1920" height="1080" filter="url(#n)"/></svg>'
 f'<svg class="a snow" width="1920" height="1080">{sn}</svg>'
 '<div class="a b1"></div><div class="a b2"></div>'
 '<div class="a ov o1">'+fig('corey','f',300,290,60)+'</div><div class="a ov o2">'+fig('knox','f',260,205,64)+'</div>'
 f'<svg class="a" width="1920" height="1080" style="left:0;top:0">{hol}</svg>'
 '<div class="a plq q1">COREY ACE<small>CHAMPION</small></div><div class="a plq q2">JACOB KNOX<small>CHALLENGER</small></div>'
 '<img class="a lg" src="opw_logo.png">'
 '<div class="a mid pre">OUTCAST PRO WRESTLING PRESENTS</div>'
 '<div class="a mid xm">Christmas</div><div class="a mid cg">CARNAGE</div>'
 '<div class="a rule"></div><div class="a mid ch">OPW HEAVYWEIGHT CHAMPIONSHIP</div>'
 '<div class="a mid mt">Corey Ace<i>VS</i>Jacob Knox</div>'
 '<div class="a mid dt">SATURDAY 19TH DECEMBER 2026</div><div class="a mid vn">RYDE ACADEMY</div>'
 '<div class="a mid url">OUTCASTPROWRESTLING.COM</div><img class="a sb" src="sb-media-white.png">')
page(css,body,'v2_vintage.html')

# ================= 3 NEON ARCADE
css=""".bg{inset:0;background:radial-gradient(ellipse at 50% 62%,#3a0a5c 0%,#14052a 45%,#05020c 100%)}
.sun{left:660px;top:300px;width:600px;height:600px;border-radius:50%;background:linear-gradient(180deg,#ffd23f,#ff3d8b 60%,#8a1fff);
 -webkit-mask:repeating-linear-gradient(180deg,#000 0 26px,transparent 26px 34px);opacity:.55;filter:blur(1px)}
.hz{left:0;top:640px;width:1920px;height:3px;background:#ff4fd8;box-shadow:0 0 18px #ff4fd8,0 0 40px #ff4fd8}
.grid{left:-480px;top:642px;width:2880px;height:600px;transform-origin:50% 0;transform:perspective(380px) rotateX(62deg);
 background-image:linear-gradient(#20e3ff 2px,transparent 2px),linear-gradient(90deg,#20e3ff 2px,transparent 2px);background-size:80px 80px;opacity:.55;
 -webkit-mask:linear-gradient(180deg,#000 0,rgba(0,0,0,.4) 60%,transparent)}
.wr1,.wr2{inset:0;-webkit-mask-image:linear-gradient(180deg,#000 52%,transparent 74%)}.wr1{-webkit-mask-image:linear-gradient(180deg,#000 52%,transparent 72%),linear-gradient(90deg,#000 40%,transparent 48%);-webkit-mask-composite:source-in}
.f1{filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 10px #ff3fb4) drop-shadow(0 0 26px #ff3fb4)}
.f2{filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 10px #18d4ff) drop-shadow(0 0 26px #18d4ff)}
.hud{top:34px;font-family:PS;color:#fff}
.bar{position:absolute;top:44px;width:640px;height:34px;border:4px solid #fff;background:#3a0016;box-shadow:0 0 12px #fff}
.bar i{position:absolute;inset:3px;background:linear-gradient(180deg,#fff27a,#ffcf1f 50%,#ff8a00)}
.b1{left:60px}.b2{right:60px}.b2 i{left:3px}
.pn{position:absolute;top:96px;font-family:PS;font-size:26px;color:#fff;text-shadow:3px 3px 0 #ff3fb4}
.n1{left:60px}.n2{right:60px;text-shadow:3px 3px 0 #18d4ff}
.pn small{font-size:16px;color:#ffd23f;margin-left:12px}
.tm{left:870px;top:26px;width:180px;height:120px;border:4px solid #fff;background:#12052a;text-align:center;box-shadow:0 0 16px #ff4fd8}
.tm b{display:block;font-family:PS;font-weight:400;font-size:56px;color:#ffd23f;margin-top:16px;text-shadow:4px 4px 0 #c2185b}
.tm small{display:block;font-family:PS;font-size:14px;color:#fff;margin-top:12px;letter-spacing:.1em}
.xm{left:0;right:0;top:548px;text-align:center;font-family:KS;font-size:108px;color:#ffe6f7;transform:rotate(-5deg);
 text-shadow:0 0 6px #fff,0 0 16px #ff3fb4,0 0 34px #ff3fb4,0 0 60px #ff3fb4}
.cg{left:0;right:0;top:672px;text-align:center;font-family:MO;font-size:170px;line-height:1;color:#dffaff;
 text-shadow:0 0 6px #fff,0 0 16px #18d4ff,0 0 36px #18d4ff,0 0 70px #18d4ff}
.ch{left:0;right:0;top:912px;text-align:center;font-family:PS;font-size:22px;color:#ffd23f;letter-spacing:.08em;text-shadow:3px 3px 0 #c2185b}
.inf{left:0;right:0;top:980px;text-align:center;font-family:PS;font-size:17px;color:#fff;letter-spacing:.06em}
.inf b{color:#18d4ff;font-weight:400}
.lg{left:40px;top:880px;width:150px;filter:drop-shadow(0 0 12px rgba(255,79,216,.7))}
.sb{right:44px;top:1010px;width:120px;opacity:.9}
.vs{left:0;right:0;top:172px;font-size:44px;text-align:center;font-family:PS;font-size:64px;color:#fff;text-shadow:5px 5px 0 #ff3fb4,-5px -5px 0 #18d4ff}
"""
st=''.join(f'<circle cx="{random.uniform(0,1920):.0f}" cy="{random.uniform(0,620):.0f}" r="{random.choice([1,1,1.5,2]):.1f}" fill="#fff" opacity="{random.uniform(.3,.9):.2f}"/>' for _ in range(260))
body=('<div class="a bg"></div>'f'<svg class="a" width="1920" height="1080" style="left:0;top:0">{st}</svg>'
 '<div class="a sun"></div><div class="a grid"></div><div class="a hz"></div>'
 +'<div class="a wr1">'+fig('corey','h',330,470,190,'').replace('class="a"','class="a f1"')+'</div>'
 +'<div class="a wr2">'+fig('knox','h',290,1420,180,'').replace('class="a"','class="a f2"')+'</div>'+
 '<div class="bar b1"><i></i></div><div class="bar b2"><i></i></div>'
 '<div class="pn n1">COREY ACE<small>(C)</small></div><div class="pn n2">JACOB KNOX</div>'
 '<div class="a tm"><b>19</b><small>DEC</small></div><div class="a vs">VS</div>'
 '<div class="a xm">Christmas</div><div class="a cg">CARNAGE</div>'
 '<div class="a ch">OPW HEAVYWEIGHT CHAMPIONSHIP</div>'
 '<div class="a inf">SAT 19 DEC 2026 <b>&#9670;</b> RYDE ACADEMY <b>&#9670;</b> OUTCASTPROWRESTLING.COM</div>'
 '<img class="a lg" src="opw_logo.png"><img class="a sb" src="sb-media-white.png">')
page(css,body,'v3_neon.html')

# ================= 4 PUNK ZINE
def torn(w,h,j=10,n=60):
    p=[]
    for i in range(n+1): p.append((i/n*w, random.uniform(0,j)))
    for i in range(1,n+1): p.append((w-random.uniform(0,j), i/n*h))
    for i in range(1,n+1): p.append((w-i/n*w, h-random.uniform(0,j)))
    for i in range(1,n): p.append((random.uniform(0,j), h-i/n*h))
    return 'polygon('+','.join(f'{x:.0f}px {y:.0f}px' for x,y in p)+')'
css=""".bg{inset:0;background:#ece6d6}
.tex{inset:0;opacity:.5;mix-blend-mode:multiply}
.card{background:#fbf8f0;overflow:hidden;box-shadow:0 10px 24px rgba(0,0,0,.35)}
.k1{left:50px;top:70px;width:760px;height:640px;transform:rotate(-4deg)}
.k2{left:1110px;top:50px;width:760px;height:660px;transform:rotate(3deg)}
.tape{width:170px;height:46px;background:rgba(240,230,190,.75);box-shadow:0 2px 4px rgba(0,0,0,.15)}
.lbl{background:#111;color:#f5f1e6;font-family:SE;padding:8px 18px 6px;font-size:30px;letter-spacing:.06em}
.mk{font-family:MK;color:#111;line-height:.9}
.rn{display:inline-block;margin:0 3px;padding:4px 12px 0;line-height:1;vertical-align:middle;box-shadow:3px 4px 0 rgba(0,0,0,.25)}
.vs{left:880px;top:300px;font-family:MK;font-size:150px;color:#d4141d;transform:rotate(-10deg)}
.ring{left:850px;top:300px;width:230px;height:200px;border:7px solid #d4141d;border-radius:50%;transform:rotate(-12deg);opacity:.9}
.sb{right:40px;bottom:24px;width:130px;filter:invert(1)}
.lg{left:40px;top:860px;width:150px;transform:rotate(-8deg);filter:grayscale(1) contrast(1.3)}
.splat{mix-blend-mode:multiply}
"""
def ransom(word,sizes,yoff):
    fonts=['AN','BG','PF','SE','RM','CZ','MK','BC']
    cols=[('#111','#fbf8f0'),('#d4141d','#fff'),('#fbf8f0','#111'),('#ffd400','#111'),('#fff','#d4141d'),('#111','#ffd400')]
    out=''
    for ch in word:
        f=random.choice(fonts); bg,fgc=random.choice(cols); sz=random.choice(sizes); r=random.uniform(-7,7)
        st=f'font-family:{f};font-size:{sz}px;background:{bg};color:{fgc};transform:rotate({r:.1f}deg) translateY({random.uniform(-yoff,yoff):.0f}px);'
        if f=='PF': st+='font-style:italic;'
        if f=='BC': st+='font-weight:900;'
        out+=f'<span class="rn" style="{st}">{ch}</span>'
    return out
spl=''
for cx,cy,R in [(940,700,120),(1700,900,70),(260,760,60)]:
    for _ in range(40):
        a=random.uniform(0,6.28); d=random.uniform(0,R)*random.uniform(.3,1); r=random.uniform(3,18)*(1-d/R*.7)
        spl+=f'<circle cx="{cx+d*math.cos(a):.0f}" cy="{cy+d*math.sin(a):.0f}" r="{r:.1f}" fill="#d4141d" opacity=".85"/>'
    spl+=f'<circle cx="{cx}" cy="{cy}" r="{R*.45:.0f}" fill="#d4141d" opacity=".85"/>'
body=('<div class="a bg"></div>'
 '<svg class="a tex" width="1920" height="1080"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1920" height="1080" filter="url(#n)"/></svg>'
 f'<svg class="a splat" width="1920" height="1080" style="left:0;top:0">{spl}</svg>'
 f'<div class="a card k1" style="clip-path:{torn(760,640)}">'+fig('corey','f',300,400,50)+'</div>'
 f'<div class="a card k2" style="clip-path:{torn(760,660)}">'+fig('knox','f',290,360,40)+'</div>'
 '<div class="a tape" style="left:90px;top:60px;transform:rotate(-30deg)"></div><div class="a tape" style="left:640px;top:40px;transform:rotate(20deg)"></div>'
 '<div class="a tape" style="left:1150px;top:40px;transform:rotate(-18deg)"></div><div class="a tape" style="left:1720px;top:60px;transform:rotate(28deg)"></div>'
 '<div class="a ring"></div><div class="a vs">VS</div>'
 '<div class="a mk" style="left:80px;top:610px;font-size:86px;transform:rotate(-4deg);background:#fbf8f0;padding:6px 18px">COREY ACE <span style="color:#d4141d">(C)</span></div>'
 '<div class="a mk" style="right:70px;top:620px;font-size:86px;transform:rotate(3deg);background:#fbf8f0;padding:6px 18px">JACOB KNOX</div>'
 '<div class="a" style="left:0;right:0;top:740px;text-align:center">'+ransom('CHRISTMAS',[56,62,68],4)+'</div>'
 '<div class="a" style="left:0;right:0;top:815px;text-align:center">'+ransom('CARNAGE',[112,124,136],8)+'</div>'
 '<div class="a lbl" style="left:640px;top:690px;transform:rotate(-1.5deg)">OPW HEAVYWEIGHT CHAMPIONSHIP</div>'
 '<div class="a lbl" style="left:330px;top:1000px;transform:rotate(1deg);font-size:26px;background:#d4141d">SAT 19TH DECEMBER 2026 / RYDE ACADEMY / OUTCASTPROWRESTLING.COM</div>'
 '<img class="a lg" src="opw_logo.png"><img class="a sb" src="sb-media-white.png">')
page(css,body,'v4_zine.html')

# ================= 5 PREMIUM PPV
css=""".bg{inset:0;background:radial-gradient(ellipse at 50% 35%,#2a2a2e 0%,#0c0c0e 55%,#000 100%)}
.tex{inset:0;opacity:.18;mix-blend-mode:screen}
.fade{left:0;top:470px;width:1920px;height:610px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.85) 45%,#000)}
.red{left:0;top:0;width:1920px;height:1080px;background:linear-gradient(115deg,transparent 49.7%,#c8102e 49.8% 50.1%,transparent 50.2%);opacity:.9;-webkit-mask-image:linear-gradient(180deg,#000 40%,transparent 60%)}
.pre{left:0;right:0;top:640px;text-align:center;font-family:BC;font-weight:600;font-size:20px;letter-spacing:.7em;color:#9a9a9f}
.t{left:0;right:0;top:676px;text-align:center;font-family:CZ;font-weight:900;font-size:110px;letter-spacing:.14em;line-height:1;color:#fff;text-indent:.14em}
.t span{color:#c8102e}
.sub{left:0;right:0;top:820px;text-align:center;font-family:BC;font-weight:900;font-size:26px;letter-spacing:.5em;text-indent:.5em;background:linear-gradient(180deg,#fff1c4,#e6b04a 55%,#9a6a18);-webkit-background-clip:text;color:transparent}
.ln{left:760px;top:866px;width:400px;height:1px;background:#c8102e}
.mt{left:0;right:0;top:886px;text-align:center;font-family:CZ;font-weight:700;font-size:40px;letter-spacing:.16em;color:#e8e8ea}
.mt i{font-style:normal;color:#c8102e;margin:0 26px;font-size:28px;vertical-align:middle}
.inf{left:0;right:0;top:980px;text-align:center;font-family:BC;font-weight:600;font-size:24px;letter-spacing:.42em;text-indent:.42em;color:#8d8d92}
.inf b{color:#fff;font-weight:900}
.lg{left:885px;top:40px;width:150px}
.sb{right:44px;top:40px;width:120px;opacity:.8}
"""
body=('<div class="a bg"></div>'
 '<svg class="a tex" width="1920" height="1080"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="4"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1920" height="1080" filter="url(#n)"/></svg>'
 '<div class="a red"></div>'
 +fig('corey','f',380,560,110)+fig('knox','f',330,1360,110)+
 '<div class="a fade"></div>'
 '<div class="a pre">OUTCAST PRO WRESTLING</div>'
 '<div class="a t">CHRISTMAS <span>CARNAGE</span></div>'
 '<div class="a sub">OPW HEAVYWEIGHT CHAMPIONSHIP</div><div class="a ln"></div>'
 '<div class="a mt">COREY ACE<i>&#9670;</i>JACOB KNOX</div>'
 '<div class="a inf">SATURDAY <b>19.12.26</b> &nbsp;&middot;&nbsp; RYDE ACADEMY &nbsp;&middot;&nbsp; OUTCASTPROWRESTLING.COM</div>'
 '<img class="a lg" src="opw_logo.png"><img class="a sb" src="sb-media-white.png">')
page(css,body,'v5_ppv.html')
print('ok')
