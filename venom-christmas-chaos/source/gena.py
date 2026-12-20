import math, random
random.seed(7)
FONTS=''.join(f"@font-face{{font-family:{n};src:url(fonts/{f})}}" for n,f in [('AN','Anton.woff2'),('KS','Kaushan.woff2'),('BG','Bangers.woff2'),('MK','Marker.woff2')])
FONTS+="@font-face{font-family:BC;font-weight:900;src:url(fonts/BC900.ttf)}@font-face{font-family:BC;font-weight:600;src:url(fonts/BC600.ttf)}"
S=1080
# slime drips along the top
pts=[(0,0)]; x=0
d='M0,0 '
while x<S:
    w=random.uniform(30,70); L=random.choice([20,26,34,48,70,110,150]) if random.random()<.55 else random.uniform(14,26)
    x2=min(S,x+w); xm=(x+x2)/2; r=min(w*.28,14)
    d+=f'L{x:.0f},{random.uniform(16,26):.0f} '
    if L>40: d+=f'C{xm-r:.0f},{20:.0f} {xm-r:.0f},{L-r:.0f} {xm:.0f},{L:.0f} C{xm+r:.0f},{L-r:.0f} {xm+r:.0f},{20:.0f} {x2:.0f},{random.uniform(16,26):.0f} '
    else: d+=f'Q{xm:.0f},{L:.0f} {x2:.0f},{random.uniform(16,26):.0f} '
    x=x2
d+=f'L{S},0 Z'
drips=(f'<path d="{d}" fill="url(#sl)"/><path d="{d}" fill="none" stroke="#0b3d0e" stroke-width="3"/>'
       f'<path d="{d}" fill="none" stroke="#d9ff9a" stroke-width="3" opacity=".55" transform="translate(-2,-3)"/>')
def bauble(x,y,r,c1,c2,c3,str_):
    return (f'<line x1="{x}" y1="0" x2="{x}" y2="{y-r}" stroke="#cfd6e0" stroke-width="2"/>'
      f'<rect x="{x-r*.28:.0f}" y="{y-r-r*.3:.0f}" width="{r*.56:.0f}" height="{r*.34:.0f}" rx="2" fill="#d9c27a"/>'
      f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#{str_})"/>'
      f'<ellipse cx="{x-r*.35:.0f}" cy="{y-r*.4:.0f}" rx="{r*.25:.0f}" ry="{r*.15:.0f}" fill="#fff" opacity=".65"/>')
defs=('<defs><linearGradient id="sl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9dff3a"/><stop offset=".6" stop-color="#4fd61c"/><stop offset="1" stop-color="#1f8a0c"/></linearGradient>'
 '<radialGradient id="bp" cx=".35" cy=".35"><stop offset="0" stop-color="#e2b8ff"/><stop offset=".55" stop-color="#8a2be2"/><stop offset="1" stop-color="#2e0a52"/></radialGradient>'
 '<radialGradient id="bg2" cx=".35" cy=".35"><stop offset="0" stop-color="#e6ffb0"/><stop offset=".55" stop-color="#5fd61c"/><stop offset="1" stop-color="#14520a"/></radialGradient>'
 '<filter id="bl"><feGaussianBlur stdDeviation="6"/></filter><filter id="bl2"><feGaussianBlur stdDeviation="3"/></filter></defs>')
baubs=bauble(70,175,34,0,0,0,'bp')+bauble(170,120,24,0,0,0,'bg2')+bauble(910,125,24,0,0,0,'bp')+bauble(1010,180,34,0,0,0,'bg2')
def _ok(x,y): return (x<70 or x>1010 or y<250) and not (300<x<780 and y<250)
snow=''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#fff" opacity="{o:.2f}"/>' for x,y,r,o in [(random.uniform(0,S),random.uniform(0,S),random.choice([1,1.5,2,2.5]),random.uniform(.3,.8)) for _ in range(200)])
snowf=''.join(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" fill="#fff" opacity="{o:.2f}"/>' for x,y,r,o in [(random.uniform(0,S),random.uniform(120,S),random.uniform(2.5,4.5),random.uniform(.5,.9)) for _ in range(90)] if _ok(x,y))
# small drips under CHAOS
cd=''
for x in [250,330,430,520,600,700,790,850]:
    L=random.uniform(18,46); w=random.uniform(10,16)
    cd+=f'<path d="M{x-w},0 C{x-w},{L*.6:.0f} {x-w*.6},{L:.0f} {x},{L:.0f} C{x+w*.6},{L:.0f} {x+w},{L*.6:.0f} {x+w},0 Z" fill="#4fd61c"/>'
html=f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>{FONTS}
*{{margin:0;padding:0;box-sizing:border-box}}body{{background:#000;overflow:hidden}}.c{{position:relative;width:1080px;height:1080px;overflow:hidden}}.a{{position:absolute}}
.bg{{inset:0;background:radial-gradient(ellipse at 50% 48%,#3b1466 0%,#1d0838 45%,#08020f 100%)}}
.tx{{inset:0;background:repeating-conic-gradient(from 0deg at 50% 46%,rgba(140,255,60,.07) 0 4deg,transparent 4deg 11deg)}}
.glow{{left:90px;top:230px;width:900px;height:560px;background:radial-gradient(ellipse,rgba(110,255,40,.42),rgba(110,255,40,.08) 55%,transparent 70%)}}
.grp{{left:-35px;top:262px;width:1150px;filter:drop-shadow(0 0 3px rgba(190,255,120,.9)) drop-shadow(0 0 18px rgba(120,255,40,.45)) drop-shadow(0 12px 20px rgba(0,0,0,.6))}}
.dk{{left:0;top:600px;width:1080px;height:480px;background:linear-gradient(180deg,transparent,rgba(12,3,24,.88) 38%,#0b0216)}}
.lg{{left:310px;top:44px;width:460px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.8))}}
.sb{{right:30px;top:204px;width:110px;opacity:.9;filter:drop-shadow(0 2px 6px rgba(0,0,0,.8))}}
.xm{{left:0;right:0;top:694px;text-align:center;font-family:KS;font-size:104px;line-height:1;color:#fff;transform:rotate(-4deg);
 text-shadow:0 4px 0 #5b1aa6,0 0 22px rgba(170,90,255,.9),0 8px 18px rgba(0,0,0,.8)}}
.ch{{left:0;right:0;top:790px;text-align:center;font-family:AN;font-size:200px;line-height:.9;letter-spacing:.04em;
 background:linear-gradient(180deg,#f2ffd6 0%,#9dff3a 38%,#4fd61c 70%,#1f8a0c 100%);-webkit-background-clip:text;color:transparent;
 filter:drop-shadow(0 6px 0 #4a1590) drop-shadow(0 10px 0 #1d0838) drop-shadow(0 0 28px rgba(120,255,40,.5))}}
.dr{{left:0;top:965px}}
.bar{{left:0;right:0;top:996px;height:84px;background:linear-gradient(90deg,#4a1590,#7d2ee0 50%,#4a1590);display:flex;align-items:center;justify-content:center;
 font-family:BC;font-weight:900;font-size:50px;letter-spacing:.1em;color:#fff;text-shadow:0 3px 0 #1d0838;border-top:5px solid #7dff2a}}
.bar b{{color:#a8ff4a;font-weight:900;margin:0 .3em}}
</style></head><body><div class="c">
<div class="a bg"></div><div class="a tx"></div><div class="a glow"></div>
<svg class="a" width="1080" height="1080" style="left:0;top:0">{defs}{snow}</svg>
<img class="a grp" src="grp.png">
<div class="a dk"></div>
<svg class="a" width="1080" height="1080" style="left:0;top:0">{defs}{baubs}{drips}</svg>
<img class="a lg" src="venom_logo.png"><img class="a sb" src="sb-media-white.png">
<div class="a xm">Christmas</div><div class="a ch">CHAOS</div>
<svg class="a" width="1080" height="1080" style="left:0;top:0">{snowf}</svg>
<div class="a bar">SATURDAY<b>19TH DECEMBER</b>2026</div>
</div></body></html>'''
open('va.html','w').write(html); print('ok')
