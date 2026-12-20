import sys; sys.path.insert(0,'.'); from lib import *
from PIL import Image
random.seed(3); W,H=1648,968
names=['TREW &amp; LACEY','LIONS PRIDE','LANDO &amp; BLACK','THE BRYANTS','SAMMY H &amp; RICHIE B']
sz=[Image.open(f'n{i}_f.png').size for i in range(5)]
GOLD='linear-gradient(180deg,#fff3b0,#f5c542 40%,#b8860b 75%,#ffe27a)'
# ---------- option 1: gold awards night ----------
slot=(W-40)/5; fig=''; plates=''; cols=''
hs=[470,470,470,470,470]
for i in range(5):
    cx=20+slot*(i+.5); w,h=sz[i]; hh=hs[i]; ww=w*hh/h
    cols+=f'<div class="a col" style="left:{cx-120:.0f}px"></div>'
    fig+=f'<img class="a f" src="n{i}_f.png" style="left:{cx-ww/2:.0f}px;top:{812-hh}px;height:{hh}px;z-index:{2+(i%2)}">'
    plates+=f'<div class="a plate" style="left:{cx-150:.0f}px;{"font-size:31px" if i==4 else ""}">{names[i]}</div>'
css1=f"""
.bg{{inset:0;background:radial-gradient(ellipse at 50% 10%,#3b2a08,#120c03 55%,#050302)}}
.floor{{left:0;right:0;top:760px;bottom:0;background:linear-gradient(180deg,#1b1306,#000);}}
.col{{top:250px;width:240px;height:600px;background:linear-gradient(180deg,rgba(255,215,110,.0),rgba(255,215,110,.18) 30%,rgba(255,215,110,.05));filter:blur(14px)}}
.num{{top:300px;width:300px;text-align:center;font:300px/1 AN;color:transparent;-webkit-text-stroke:2px rgba(245,197,66,.28)}}
.f{{filter:drop-shadow(0 12px 18px rgba(0,0,0,.8))}}
.plate{{top:806px;width:300px;height:58px;background:#0b0803;border:3px solid #f5c542;color:#fff;font:36px/56px AN;text-align:center;letter-spacing:.03em;white-space:nowrap;transform:skewX(-10deg);z-index:6;box-shadow:0 8px 16px rgba(0,0,0,.7)}}
.lg{{left:28px;top:16px;width:300px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.8))}}
.kick{{left:300px;right:0;top:34px;text-align:center;font:900 40px BC;letter-spacing:.4em;color:#f5c542;padding-left:.4em}}
.title{{left:300px;right:0;top:84px;text-align:center;font:120px/1 AN;letter-spacing:.01em;background:{GOLD};-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 6px 0 #4a3204) drop-shadow(0 12px 24px rgba(0,0,0,.8));transform:skewX(-6deg)}}
.rule{{left:620px;right:320px;top:228px;height:4px;background:linear-gradient(90deg,transparent,#f5c542,transparent)}}
.nom{{left:300px;right:0;top:240px;text-align:center;font:600 28px BC;letter-spacing:.5em;color:#fff;padding-left:.5em}}
.vote{{left:0;right:0;margin:auto;top:888px;width:470px;height:66px;background:{GOLD};color:#150d02;font:54px/68px AN;text-align:center;letter-spacing:.06em;transform:skewX(-10deg);box-shadow:0 0 40px rgba(245,197,66,.5),0 10px 20px rgba(0,0,0,.7);z-index:6}}
.chev{{top:892px;font:900 64px/58px BC;color:#f5c542;z-index:6}}
.sb{{right:24px;bottom:22px;width:110px}}
.lam{{top:40px;font-size:0}}
"""
laurel=lambda x,flip: f'<svg class="a" style="left:{x}px;top:60px;transform:scaleX({flip})" width="110" height="160" viewBox="0 0 110 160">'+''.join(f'<ellipse cx="{55+40*math.cos(a):.0f}" cy="{80+70*math.sin(a):.0f}" rx="9" ry="20" transform="rotate({math.degrees(a)+90:.0f} {55+40*math.cos(a):.0f} {80+70*math.sin(a):.0f})" fill="#f5c542"/>' for a in [math.pi*(0.6+k*0.11) for k in range(8)])+'</svg>'
body1=('<div class="a bg"></div><div class="a floor"></div>'+cols+
 ''.join(f'<div class="a" style="left:{x}px;top:-100px;width:160px;height:1100px;transform-origin:50% 0;transform:rotate({r}deg);background:linear-gradient(180deg,rgba(255,230,160,.22),transparent 70%);filter:blur(10px)"></div>' for x,r in [(300,-25),(740,0),(1180,25)])+
 noise(W,H,.1,'overlay')+fig+plates+
 '<img class="a lg" src="logo.png"><div class="a kick">RUMBLE WRESTLING AWARDS 2026</div><div class="a title">TAG TEAM OF THE YEAR</div><div class="a rule"></div><div class="a nom">THE NOMINEES</div>'+
 
 '<div class="a chev" style="left:470px">›››</div><div class="a vote">VOTE NOW</div><div class="a chev" style="left:1108px">‹‹‹</div><img class="a sb" src="sb-media-white.png">')
page('b1.html',W,H,css1,body1)
# ---------- option 2: punk zine ----------
random.seed(21)
PK,K,Wh,R,Y='#e6198a','#111','#fbf8f0','#e3141d','#ffd400'
pal=[(K,Wh),(PK,'#fff'),(Wh,K),(R,'#fff'),(Y,K)]
stk=[Image.open(f'n{i}_stk.png').size for i in range(5)]
figs=''; tapes=''
for i in range(5):
    cx=40+slot*(i+.5)-8; w,h=stk[i]; hh=455; ww=w*hh/h; rot=[-3,2,-2,3,-1][i]; top=[330,340,325,345,332][i]
    dx=[0,0,-6,0,22][i]; figs+=f'<img class="a stk" src="n{i}_stk.png" style="left:{cx-ww/2+dx:.0f}px;top:{top}px;height:{hh}px;transform:rotate({rot}deg);z-index:{[1,2,1,4,2][i]}">'
    tapes+=f'<div class="a nm" style="{"font-size:32px;" if i==4 else ""}left:{cx-150:.0f}px;top:{top+hh-40}px;transform:rotate({-rot*1.3:.1f}deg);background:{[K,PK,K,R,K][i]}">{names[i]}</div>'
dood=star(1590,60,28,K,Y)+star(40,880,24,K,PK)+star(1600,880,22,K,R)+sk([(720,290),(1150,284)],PK,6)
css2=f""".bg{{inset:0;background:#ebe3cf}}
.blk{{left:-30px;top:-40px;width:400px;height:290px;background:{K};transform:rotate(-4deg)}}
.lg{{left:24px;top:10px;width:300px;transform:rotate(-4deg)}}
.wrap{{left:-20px;top:400px;width:1700px;height:330px;transform:rotate(-1.5deg);background:repeating-linear-gradient(45deg,{PK} 0 26px,#f4efe2 26px 34px,{K} 34px 50px,#f4efe2 50px 58px);opacity:.9}}
.stk{{filter:drop-shadow(4px 8px 6px rgba(0,0,0,.35))}}
.nm{{width:300px;white-space:nowrap;color:#fff;font:900 38px/1 BC;letter-spacing:.06em;text-align:center;padding:10px 0 6px;box-shadow:3px 5px 0 rgba(0,0,0,.25);z-index:5}}
.rn{{display:inline-block;margin:0 2px;padding:4px 10px 0;line-height:1;vertical-align:middle;box-shadow:3px 4px 0 rgba(0,0,0,.25)}}
.tape{{width:130px;height:38px;background:rgba(240,230,190,.8);box-shadow:0 2px 4px rgba(0,0,0,.15)}}
.hand{{font:44px MK;color:{K};white-space:nowrap}}
.stamp{{left:0;right:0;margin:auto;top:866px;width:420px;text-align:center;font:66px/1 AN;color:{R};border:8px solid {R};padding:6px 0 0;transform:rotate(-3deg);letter-spacing:.06em;background:rgba(251,248,240,.85);z-index:6}}
.sb{{right:30px;bottom:24px;width:116px;filter:brightness(0)}}
"""
body2=('<div class="a bg"></div>'+noise(W,H,.45)+f'<div class="a blk" style="clip-path:{torn(400,290,14,44)}"></div><img class="a lg" src="logo.png">'
 '<div class="a tape" style="left:300px;top:20px;transform:rotate(30deg)"></div>'
 f'<div class="a wrap" style="clip-path:{torn(1700,330,14,90)}"></div>'
 '<div class="a hand" style="left:470px;top:28px;transform:rotate(-2deg)">The Rumble Wrestling Awards <span style="color:'+R+'">2026</span></div>'
 '<div class="a" style="left:400px;top:104px;white-space:nowrap">'+'<span style="display:inline-block;width:20px"></span>'.join(ransom(w,[64,70],5,pal[k:]+pal[:k]) for k,w in enumerate(['TAG','TEAM','OF','THE','YEAR']))+'</div>'
 '<div class="a" style="left:760px;top:212px;transform:rotate(-1.5deg);background:'+K+';color:#fff;font:900 50px BC;letter-spacing:.1em;padding:6px 22px 2px">THE NOMINEES</div>'
 +figs+tapes+f'<svg class="a" width="{W}" height="{H}" style="left:0;top:0">{dood}</svg>'
 '<div class="a stamp">VOTE NOW</div><img class="a sb" src="sb-media-white.png">')
page('b2.html',W,H,css2,body2)
