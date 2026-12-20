import math, random
random.seed(31)
src=open('../opw/v/gen7.py').read()
helpers=src[src.index('def torn('):src.index('dood=(')].replace('W=1920','W=1080')
exec(helpers)
src_r=src[src.index('def ransom('):src.index('palA=')]
exec(src_r)
FONTS=''.join(f"@font-face{{font-family:{n};src:url(fonts/{f})}}" for n,f in [('AN','Anton.woff2'),('KS','Kaushan.woff2'),('BG','Bangers.woff2'),('MK','Marker.woff2'),('RM','RubikMono.woff2')])
FONTS+="@font-face{font-family:BC;font-weight:900;src:url(fonts/BC900.ttf)}"
P,G,K,Wh,Y,R=('#6a1fc4','#5fd61c','#111','#fbf8f0','#ffcc00','#d4141d')
palA=[(P,'#fff'),(K,Wh),(G,K),(Wh,P),(R,'#fff')]
palB=[(K,G),(P,'#fff'),(G,K),(Wh,P),(R,'#fff')]
spl=''
for cx,cy,Rr in [(90,640,48),(1000,620,52)]:
    for _ in range(30):
        a=random.uniform(0,6.28); d=random.uniform(0,Rr)*random.uniform(.3,1); r=random.uniform(3,13)*(1-d/Rr*.7)
        spl+=f'<circle cx="{cx+d*math.cos(a):.0f}" cy="{cy+d*math.sin(a):.0f}" r="{r:.1f}" fill="{G}" opacity=".85"/>'
    spl+=f'<circle cx="{cx}" cy="{cy}" r="{Rr*.4:.0f}" fill="{G}" opacity=".85"/>'
dood=flake(60,250,28)+flake(1020,300,26,P)+star(120,360,20,'#111',Y)+star(960,400,18,'#111',G)+star(250,230,16,'#111',Y)
css=f""".bg{{inset:0;background:#ece6d6}}
.tex{{inset:0;opacity:.5;mix-blend-mode:multiply}}
.wrap{{left:-20px;top:212px;width:1120px;height:560px;transform:rotate(-2deg);
 background:radial-gradient(circle at 25% 25%,rgba(150,255,80,.9) 0 5px,transparent 6px),radial-gradient(circle at 75% 75%,rgba(255,255,255,.7) 0 3px,transparent 4px),#5b1aa6;background-size:64px 64px,64px 64px;box-shadow:0 8px 18px rgba(0,0,0,.3)}}
.strip{{left:-30px;top:330px;width:1140px;height:120px;transform:rotate(3deg);background:repeating-linear-gradient(45deg,#3fae14 0 26px,#f4efe2 26px 34px,#6a1fc4 34px 50px,#f4efe2 50px 58px);opacity:.95}}
.grp{{left:-35px;top:262px;width:1150px;filter:drop-shadow(4px 8px 6px rgba(0,0,0,.35))}}
.tape{{width:150px;height:42px;background:rgba(240,230,190,.78);box-shadow:0 2px 4px rgba(0,0,0,.15)}}
.band{{left:-20px;top:712px;width:1120px;height:400px;background:{Wh};transform:rotate(-1.2deg);box-shadow:0 -6px 16px rgba(0,0,0,.25)}}
.rn{{display:inline-block;margin:0 3px;padding:4px 12px 0;line-height:1;vertical-align:middle;box-shadow:3px 4px 0 rgba(0,0,0,.25)}}
.lbl{{background:#111;color:#f5f1e6;font-family:BC;font-weight:900;padding:6px 18px 4px;font-size:30px;letter-spacing:.12em}}
.lg{{left:300px;top:40px;width:480px;transform:rotate(-3deg);filter:drop-shadow(3px 6px 6px rgba(0,0,0,.35))}}
.lgbg{{left:290px;top:44px;width:500px;height:230px;background:#111;transform:rotate(-3deg)}}
.sb{{right:24px;bottom:16px;width:100px;filter:invert(1)}}
"""
body=('<div class="a bg"></div>'
 '<svg class="a tex" width="1080" height="1080"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1080" filter="url(#n)"/></svg>'
 f'<div class="a wrap" style="clip-path:{torn(1120,560,16)}"></div>'
 f'<svg class="a" width="1080" height="1080" style="left:0;top:0">{spl}{dood}</svg>'
 '<img class="a grp" src="grp_stk.png">'
 f'<div class="a lgbg" style="clip-path:{torn(500,230,12,40)}"></div><img class="a lg" src="venom_logo.png">'
 '<div class="a tape" style="left:270px;top:40px;transform:rotate(-30deg)"></div><div class="a tape" style="left:690px;top:30px;transform:rotate(24deg)"></div>'
 f'<svg class="a" width="1080" height="1080" style="left:0;top:0">{lights}</svg>'
 f'<div class="a band" style="clip-path:{torn(1120,400,18,60)}"></div>'
 '<div class="a tape" style="left:20px;top:700px;transform:rotate(-14deg)"></div><div class="a tape" style="left:910px;top:690px;transform:rotate(12deg)"></div>'
 '<div class="a" style="left:0;right:0;top:762px;text-align:center;white-space:nowrap">'+ransom('CHRISTMAS',[66,72,76],4,palA)+'</div>'
 '<div class="a" style="left:0;right:0;top:850px;text-align:center;white-space:nowrap">'+ransom('CHAOS',[140,150,158],8,palB)+'</div>'
 '<div class="a lbl" style="left:0;right:0;margin:auto;width:640px;top:1012px;transform:rotate(-.8deg);font-size:36px;background:#6a1fc4;text-align:center;padding:4px 16px 2px">SATURDAY 19TH DECEMBER 2026</div>'
 f'<svg class="a" width="1080" height="1080" style="left:0;top:0">{star(110,900,24,"#111",Y)+holly(960,900,.9,10)+flake(200,1010,22,P)}</svg>'
 '<img class="a sb" src="sb-media-white.png">')
HEAD='<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+FONTS+'*{margin:0;padding:0;box-sizing:border-box}body{background:#000;overflow:hidden}.c{position:relative;width:1080px;height:1080px;overflow:hidden}.a{position:absolute}'
open('vb.html','w').write(HEAD+css+'</style></head><body><div class="c">'+body+'</div></body></html>'); print('ok')
