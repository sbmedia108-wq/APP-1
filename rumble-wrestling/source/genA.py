import sys; sys.path.insert(0,'.'); from lib import *
random.seed(7); W,H=1440,1080
# ---------- option 1: main event ----------
beams=''.join(f'<div class="a" style="left:{x}px;top:-80px;width:{w}px;height:1300px;transform-origin:50% 0;transform:rotate({r}deg);background:linear-gradient(180deg,rgba(255,{g},{g},.32),transparent 75%);filter:blur(8px)"></div>' for x,w,r,g in [(180,140,-28,230),(700,160,10,200),(1220,140,26,230),(960,110,-8,120)])
dates=[('20','FEBRUARY'),('08','MAY'),('23','OCTOBER')]
cards=''
for i,(d,m) in enumerate(dates):
    y=150+i*215
    cards+=(f'<div class="a card" style="top:{y}px"><div class="day"><span class="sat">SAT</span><span class="num">{d}</span></div>'
            f'<div class="mon">{m}<div class="sub">2027 &nbsp;·&nbsp; 6PM</div></div></div>')
br=[(1300,40,90,-20,.95),(1360,150,54,35,.9),(40,300,46,-30,.7),(640,40,60,18,.85),(560,120,34,-40,.7),(1390,600,70,60,.8),(20,880,64,25,.8),(700,880,40,-15,.6),(1230,880,48,40,.7)]
css1=f"""
.bg{{inset:0;background:radial-gradient(ellipse at 70% 30%,#3a0508,#0b0405 60%,#000)}}
.ven{{right:0;top:0;width:900px;height:960px;object-fit:cover;filter:grayscale(1) contrast(1.2) brightness(.55);opacity:.55;mix-blend-mode:screen;
 -webkit-mask:linear-gradient(90deg,transparent,#000 45%),linear-gradient(0deg,transparent,#000 30%);-webkit-mask-composite:source-in}}
.tint{{inset:0;background:linear-gradient(90deg,rgba(0,0,0,.6),rgba(200,10,20,.25));mix-blend-mode:multiply}}
.lg{{left:50px;top:30px;width:420px;filter:drop-shadow(0 8px 16px rgba(0,0,0,.7))}}
.kick{{left:62px;top:392px;background:#e3141d;color:#fff;font:900 34px BC;letter-spacing:.14em;padding:6px 18px 4px;transform:skewX(-10deg)}}
.t1{{left:58px;top:446px;color:#fff;font:900 70px/1 BC;letter-spacing:.01em;transform:skewX(-8deg)}}
.t2{{left:50px;top:520px;font:158px/1 AN;color:#fff;transform:skewX(-8deg);letter-spacing:.005em;text-shadow:0 0 40px rgba(227,20,29,.55),6px 8px 0 #e3141d,7px 9px 0 #000}}
.t3{{left:64px;top:722px;background:#fff;color:#0b0405;font:900 64px/1 BC;padding:8px 22px 4px;letter-spacing:.06em;transform:skewX(-10deg);box-shadow:8px 8px 0 #e3141d}}
.card{{left:850px;width:550px;height:185px;display:flex;transform:skewX(-8deg);box-shadow:0 14px 30px rgba(0,0,0,.6)}}
.day{{width:190px;background:linear-gradient(160deg,#ff2a33,#b00a12);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff}}
.sat{{font:900 34px/1 BC;letter-spacing:.2em;margin-bottom:-4px}}
.num{{font:130px/1 AN}}
.mon{{flex:1;background:rgba(10,4,5,.88);border:3px solid #e3141d;border-left:0;color:#fff;font:88px/1 AN;padding:28px 0 0 28px;letter-spacing:.02em}}
.sub{{white-space:nowrap;font:600 30px BC;letter-spacing:.16em;color:#ff5a60;margin-top:8px}}
.bar{{left:0;right:0;bottom:0;height:120px;background:#fff;display:flex;align-items:center;justify-content:center;gap:34px;padding-right:110px;color:#0b0405;font:900 52px/1 BC;letter-spacing:.05em}}
.bar b{{background:#e3141d;color:#fff;padding:10px 20px 6px;transform:skewX(-10deg);display:inline-block;font-weight:900}}
.redl{{left:0;right:0;bottom:120px;height:8px;background:#e3141d}}
.sb{{right:26px;bottom:26px;width:108px;filter:invert(1)}}
"""
body1=('<div class="a bg"></div><img class="a ven" src="venue_c_x4.png"><div class="a tint"></div>'+beams+bricks(br)+noise(W,H,.12,'overlay')+
 '<img class="a lg" src="logo.png"><div class="a kick">DATES FOR YOUR DIARY</div><div class="a t1">RUMBLE WRESTLING AT</div><div class="a t2">ADDLESTONE</div><div class="a t3">THE CENTRE</div>'+cards+
 '<div class="a redl"></div><div class="a bar"><span>ALL SHOWS 6PM</span><b>TICKETS: RUMBLEWRESTLING.COM</b></div><img class="a sb" src="sb-media-white.png">')
page('a1.html',W,H,css1,body1)
# ---------- option 2: punk zine ----------
random.seed(12)
PK,K,Wh,R,Y='#e6198a','#111','#fbf8f0','#e3141d','#ffd400'
pal=[(K,Wh),(PK,'#fff'),(Wh,K),(R,'#fff'),(Y,K)]
pages=''
for i,(d,m) in enumerate(dates):
    x=570+i*285; rot=[-4,3,-2][i]; y=[350,380,345][i]
    pages+=(f'<div class="a pg" style="left:{x}px;top:{y}px;transform:rotate({rot}deg);clip-path:{torn(260,330,8,40)}">'
            f'<div class="ph" style="background:{[R,PK,K][i]}">{m}</div><div class="pn">{int(d)}</div><div class="pd">SATURDAY</div><div class="pt">6PM</div></div>'
            f'<div class="a tape" style="left:{x+70}px;top:{y-20}px;transform:rotate({random.uniform(-12,12):.0f}deg)"></div>')
circ=sk([(560+290*0+30,640),(560+290*2+250,640)],K,0)  # unused
arrow=sk([(470,250),(520,270),(560,300)],K,5)+sk([(540,280),(562,302),(534,306)],K,5)
dood=star(1380,90,26,K,Y)+star(470,720,22,K,PK)+star(500,880,30,K,Y)+sk([(570,770),(1420,760)],K,6)+sk([(590,782),(1390,776)],K,4,passes=1)+sk([(80,795),(420,788)],PK,7)+sk([(100,808),(400,803)],PK,4,passes=1)
css2=f""".bg{{inset:0;background:#ebe3cf}}
.blk{{left:-30px;top:-40px;width:560px;height:330px;background:{K};transform:rotate(-4deg)}}
.lg{{left:40px;top:14px;width:400px;transform:rotate(-4deg);filter:drop-shadow(3px 6px 6px rgba(0,0,0,.4))}}
.pol{{left:1070px;top:26px;width:345px;background:#fff;padding:14px 14px 56px;transform:rotate(5deg);box-shadow:4px 8px 14px rgba(0,0,0,.35)}}
.pol img{{width:100%;display:block;filter:contrast(1.1) saturate(.8) sepia(.15)}}
.cap{{position:absolute;left:0;right:0;bottom:10px;text-align:center;font:30px MK;color:{K}}}
.tape{{width:130px;height:38px;background:rgba(240,230,190,.8);box-shadow:0 2px 4px rgba(0,0,0,.15)}}
.pg{{width:260px;height:330px;background:#fff;box-shadow:4px 8px 12px rgba(0,0,0,.3);text-align:center}}
.ph{{color:#fff;font:900 40px/1 BC;letter-spacing:.06em;padding:16px 0 10px}}
.pn{{font:170px/1 AN;color:{K};margin-top:8px}}
.pd{{font:900 34px/1 BC;letter-spacing:.14em;color:{K};margin-top:6px}}
.pt{{font:34px MK;color:{R};margin-top:2px}}
.rn{{display:inline-block;margin:0 3px;padding:4px 12px 0;line-height:1;vertical-align:middle;box-shadow:3px 4px 0 rgba(0,0,0,.25)}}
.hand{{font:46px MK;color:{K};white-space:nowrap}}
.lbl{{background:{K};color:#f5f1e6;font:900 40px BC;letter-spacing:.1em;padding:8px 20px 4px}}
.foot{{left:-20px;top:930px;width:1480px;height:170px;background:{K};transform:rotate(-1deg)}}
.sb{{right:34px;top:992px;width:112px}}
"""
body2=('<div class="a bg"></div>'+noise(W,H,.45)+f'<div class="a blk" style="clip-path:{torn(560,330,14,50)}"></div><img class="a lg" src="logo.png">'
 '<div class="a tape" style="left:20px;top:250px;transform:rotate(-20deg)"></div>'
 '<div class="a pol"><img src="venue_c_x4.png"><div class="cap">The Centre, Addlestone</div></div><div class="a tape" style="left:1150px;top:8px;transform:rotate(8deg)"></div>'
 '<div class="a hand" style="left:575px;top:70px;transform:rotate(-3deg);font-size:36px">2027 dates for the diary!</div>'
 '<div class="a lbl" style="left:585px;top:150px;transform:rotate(-2deg);font-size:46px">RUMBLE WRESTLING AT</div>'
 '<div class="a" style="left:30px;top:340px;width:540px;line-height:1.2">'+ransom('ADDLE',[112,120,126],6,pal)+'<br>'+ransom('STONE',[112,120,126],6,pal[2:]+pal[:2])+'</div>'
 '<div class="a lbl" style="left:70px;top:690px;transform:rotate(2deg);background:'+R+';font-size:54px">THE CENTRE</div>'
 +pages+f'<svg class="a" width="{W}" height="{H}" style="left:0;top:0">{dood}</svg>'
 '<div class="a hand" style="left:610px;top:805px;transform:rotate(-1deg);font-size:52px">All shows start at <span style="color:'+R+'">6PM</span> sharp!</div>'
 f'<div class="a foot" style="clip-path:{torn(1480,170,14,80)}"></div>'
 '<div class="a" style="left:0;right:0;top:975px;text-align:center;font:900 64px/1 BC;color:#fff;letter-spacing:.04em;transform:rotate(-1deg)">TICKETS: <span style="background:'+PK+';padding:4px 16px 0">RUMBLEWRESTLING.COM</span></div>'
 '<img class="a sb" src="sb-media-white.png">')
page('a2.html',W,H,css2,body2)
