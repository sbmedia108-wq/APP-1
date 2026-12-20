import math, random
exec(open('gen.py').read().split('# ================= 1 COMIC')[0])
random.seed(11)
W=1920
def gy(x): return 40+150*math.sin(math.pi*x/W)**1.4   # garland sag
# pine needles
pine=''
for i in range(1400):
    x=random.uniform(-40,W+40); y=gy(x)+random.gauss(0,18)
    a=random.uniform(0,2*math.pi); L=random.uniform(16,34)
    c=random.choice(['#0d3b1f','#14532b','#1d6b37','#0a2e18','#2a7a42'])
    pine+=f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x+L*math.cos(a):.0f}" y2="{y+L*math.sin(a):.0f}" stroke="{c}" stroke-width="{random.uniform(2,3.5):.1f}" stroke-linecap="round"/>'
# snow dusting on pine
for i in range(260):
    x=random.uniform(0,W); y=gy(x)-random.uniform(4,22)
    pine+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{random.uniform(1.5,4):.1f}" fill="#fff" opacity="{random.uniform(.6,.95):.2f}"/>'
# string lights
lights=''
pts=[(x,gy(x)+12+10*math.sin(x/60)) for x in range(0,W+1,8)]
lights+='<polyline points="'+' '.join(f'{x},{y:.0f}' for x,y in pts)+'" fill="none" stroke="#2a1a0a" stroke-width="2"/>'
cols=['#ffd36b','#ff5a4f','#7fd1ff','#a6ff8a','#ffb347']
for i,x in enumerate(range(30,W,64)):
    y=gy(x)+12+10*math.sin(x/60); c=cols[i%5]
    lights+=f'<circle cx="{x}" cy="{y+9:.0f}" r="26" fill="{c}" opacity=".28" filter="url(#bl)"/><ellipse cx="{x}" cy="{y+10:.0f}" rx="6" ry="9" fill="{c}"/><circle cx="{x-2}" cy="{y+7:.0f}" r="2.2" fill="#fff" opacity=".8"/>'
# baubles
baub=''
for x,c,r,dl in [(150,'#c8102e',30,40),(760,'#d9a93c',22,40),(1180,'#c8102e',22,36),(1800,'#c8102e',30,42),(1290,'#d9a93c',18,26)]:
    y=gy(x)+dl
    baub+=(f'<line x1="{x}" y1="{gy(x):.0f}" x2="{x}" y2="{y-r:.0f}" stroke="#d9b35b" stroke-width="2"/>'
      f'<rect x="{x-7}" y="{y-r-8:.0f}" width="14" height="10" rx="2" fill="#d9b35b"/>'
      f'<circle cx="{x}" cy="{y:.0f}" r="{r}" fill="url(#g{c[1:]})"/>'
      f'<ellipse cx="{x-r*.35:.0f}" cy="{y-r*.4:.0f}" rx="{r*.25:.0f}" ry="{r*.15:.0f}" fill="#fff" opacity=".6"/>')
defs=('<defs><filter id="bl"><feGaussianBlur stdDeviation="8"/></filter>'
 '<radialGradient id="gc8102e" cx=".35" cy=".35"><stop offset="0" stop-color="#ff6a6a"/><stop offset=".6" stop-color="#c8102e"/><stop offset="1" stop-color="#5a0612"/></radialGradient>'
 '<radialGradient id="gd9a93c" cx=".35" cy=".35"><stop offset="0" stop-color="#fff2b8"/><stop offset=".6" stop-color="#d9a93c"/><stop offset="1" stop-color="#6e4a12"/></radialGradient></defs>')
bokeh=''.join(f'<circle cx="{random.uniform(0,W):.0f}" cy="{random.uniform(150,800):.0f}" r="{random.uniform(14,46):.0f}" fill="{random.choice(["#ffd36b","#ffb347","#fff1c4","#ff8a6a"])}" opacity="{random.uniform(.08,.22):.2f}" filter="url(#bl)"/>' for _ in range(46))
snow_b=''.join(f'<circle cx="{random.uniform(0,W):.0f}" cy="{random.uniform(0,1080):.0f}" r="{random.choice([1,1.5,2,2.5]):.1f}" fill="#fff" opacity="{random.uniform(.3,.8):.2f}"/>' for _ in range(260))
def _ok(x,y): return not (500<x<1420 and 500<y<1050) and not ((90<x<550 or 1370<x<1830) and 860<y<1000)
_pts=[(random.uniform(0,W),random.uniform(120,1080),random.uniform(2.5,5),random.uniform(.55,.95)) for _ in range(160)]
snow_f=''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#fff" opacity="{o:.2f}"/>' for x,y,r,o in _pts if _ok(x,y))
_pts=[(random.uniform(0,W),random.uniform(150,1000),random.uniform(8,14),random.uniform(.15,.3)) for _ in range(20)]
snow_f+=''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.0f}" fill="#fff" opacity="{o:.2f}" filter="url(#bl2)"/>' for x,y,r,o in _pts if _ok(x,y))
# snowdrift along the bottom
dp=[(x, 1080-16-10*math.sin(x/170)-8*math.sin(x/63+1)-75*(lambda t:t*t*(3-2*t))(min(1,max(0,(abs(x-960)-560)/300)))) for x in range(0,W+1,20)]
drift=('<path d="M0,1080 '+' '.join(f'L{x},{y:.0f}' for x,y in dp)+f' L{W},1080 Z" fill="url(#sd)"/>')
css=""".bg{inset:0;background:radial-gradient(ellipse at 50% 40%,#c0141f 0%,#7a0812 48%,#2a0206 100%)}
.tex{inset:0;opacity:.32;mix-blend-mode:overlay}
.glow{left:360px;top:120px;width:1200px;height:760px;background:radial-gradient(ellipse,rgba(255,200,110,.28),transparent 65%)}
.b1{inset:22px;border:3px solid #e6b04a}.b2{inset:34px;border:1px solid #e6b04a}
.fig{filter:drop-shadow(0 0 2px rgba(255,220,150,.9)) drop-shadow(0 0 22px rgba(255,190,90,.35)) drop-shadow(0 14px 24px rgba(0,0,0,.6))}
.dk{left:0;top:500px;width:1920px;height:580px;background:linear-gradient(180deg,transparent,rgba(30,2,6,.85) 38%,rgba(22,1,4,.96))}
.mid{left:0;right:0;text-align:center;color:#f4e6c4}
.lg{left:880px;top:196px;width:160px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.7))}
.rb{left:956px;top:120px;width:8px;height:84px;background:linear-gradient(90deg,#8c0f1f,#c8102e,#8c0f1f)}
.bow{left:924px;top:166px}
.pre{top:528px;font-family:BC;font-weight:900;font-size:28px;letter-spacing:.3em;text-indent:.3em;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.8)}
.xm{top:552px;font-family:KS;font-size:132px;line-height:1;background:linear-gradient(180deg,#fff3cf,#e6c06a 55%,#a7781e);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #0a2416) drop-shadow(0 0 24px rgba(255,200,100,.35))}
.cg{top:672px;font-family:AN;font-size:190px;line-height:1;letter-spacing:.04em;text-indent:.04em;color:#fff;text-shadow:0 7px 0 #1b5e33,0 12px 26px rgba(0,0,0,.8)}
.rule{top:880px;display:none;left:700px;width:520px;height:2px;background:linear-gradient(90deg,transparent,#d9b35b,transparent)}
.ch{top:874px;left:560px;right:560px;font-family:BC;font-weight:900;font-size:34px;letter-spacing:.16em;text-indent:.16em;color:#1a1004;background:linear-gradient(180deg,#fff1c4,#e6b04a 60%,#b07a1c);padding:6px 0 3px}
.dt{top:926px;white-space:nowrap;font-family:BC;font-weight:900;font-size:50px;letter-spacing:.08em;color:#fff;text-shadow:0 3px 10px rgba(0,0,0,.8)}
.vn{top:986px;font-family:BC;font-weight:900;font-size:30px;letter-spacing:.14em;text-indent:.14em;color:#ffd36b;text-shadow:0 2px 8px rgba(0,0,0,.8)}
.plq{width:420px;text-align:center;padding:12px 0 8px;background:linear-gradient(180deg,#f2dc9a,#c99a3c 60%,#8a6418);color:#2a1a06;font-family:BC;font-weight:900;font-size:50px;letter-spacing:.06em;box-shadow:0 6px 14px rgba(0,0,0,.6);clip-path:polygon(18px 0,calc(100% - 18px) 0,100% 50%,calc(100% - 18px) 100%,18px 100%,0 50%)}
.plq small{display:block;font-size:22px;letter-spacing:.3em;margin-top:0}
.q1{left:110px;top:880px}.q2{right:110px;top:880px}
.sb{right:64px;top:150px;width:120px;opacity:.9;filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))}
"""
body=('<div class="a bg"></div>'
 '<svg class="a tex" width="1920" height="1080"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1920" height="1080" filter="url(#n)"/></svg>'
 '<div class="a glow"></div>'
 f'<svg class="a" width="1920" height="1080" style="left:0;top:0">{defs}{bokeh}{snow_b}</svg>'
 +fig('corey','f',380,470,150,'').replace('class="a"','class="a fig"')
 +fig('knox','f',285,1545,205,'').replace('class="a"','class="a fig"')+
 '<div class="a dk"></div>'
 f'<svg class="a" width="1920" height="1080" style="left:0;top:0"><defs><linearGradient id="sd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9dbe8"/></linearGradient><filter id="bl2"><feGaussianBlur stdDeviation="3"/></filter></defs>{drift}</svg>'
 '<img class="a lg" src="opw_logo.png">'
 f'<svg class="a" width="1920" height="1080" style="left:0;top:0">{defs}{pine}{lights}{baub}</svg>'
 '<svg class="a bow" width="72" height="44" viewBox="0 0 72 44"><path d="M36,22 C20,0 0,4 6,22 C0,40 20,44 36,22 Z" fill="#c8102e" stroke="#7a0a18" stroke-width="2"/><path d="M36,22 C52,0 72,4 66,22 C72,40 52,44 36,22 Z" fill="#c8102e" stroke="#7a0a18" stroke-width="2"/><circle cx="36" cy="22" r="7" fill="#e0263e"/></svg>'
 '<div class="a mid pre">OUTCAST PRO WRESTLING PRESENTS</div>'
 '<div class="a mid xm">Christmas</div><div class="a mid cg">CARNAGE</div>'
 '<div class="a rule"></div><div class="a mid ch">OPW HEAVYWEIGHT CHAMPIONSHIP</div>'
 '<div class="a mid dt">SATURDAY 19TH DECEMBER 2026</div><div class="a mid vn">RYDE ACADEMY &middot; OUTCASTPROWRESTLING.COM</div>'
 '<div class="a plq q1">COREY ACE<small>CHAMPION</small></div><div class="a plq q2">JACOB KNOX<small>CHALLENGER</small></div>'
 f'<svg class="a" width="1920" height="1080" style="left:0;top:0"><defs><filter id="bl2"><feGaussianBlur stdDeviation="3"/></filter></defs>{snow_f}</svg>'
 '<div class="a b1"></div><div class="a b2"></div><img class="a sb" src="sb-media-white.png">')
page(css,body,'v8_classic.html')
print('ok')
