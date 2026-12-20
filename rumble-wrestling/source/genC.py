import sys; sys.path.insert(0,'.'); from lib import *
random.seed(5); W,H=1200,1312
cols=[[('DECEMBER',[('27','Dymchurch'),('29','Kemsley'),('30','Ditton')]),('JANUARY 2027',[('30','Selsdon')])],
      [('FEBRUARY',[('5','Ditton'),('12','Whitstable'),('13','Ashford'),('19','Sittingbourne'),('20','Addlestone'),('21','Birchington'),('27','Gillingham')])],
      [('MARCH',[('6','Laindon'),('13','Bromley'),('20','Hawkinge')])]]
def sched(cls):
    o=''
    for col in cols:
        o+='<div class="scol">'
        for m,rows in col:
            o+=f'<div class="mh {cls}">{m}</div>'+''.join(f'<div class="row"><b>{d}</b><span>{v}</span></div>' for d,v in rows)
        o+='</div>'
    return o
B='#1e6bff'; C='#27d3ff'
# ---------- option 1: cyber neon ----------
css1=f"""
.bg{{inset:0;background:radial-gradient(ellipse at 50% 35%,#0f2a6b,#060d24 55%,#02040c)}}
.grid{{left:-400px;right:-400px;top:560px;height:900px;transform:perspective(500px) rotateX(62deg);transform-origin:50% 0;
 background:linear-gradient(rgba(39,211,255,.35) 2px,transparent 2px),linear-gradient(90deg,rgba(39,211,255,.35) 2px,transparent 2px);background-size:70px 70px;
 -webkit-mask:linear-gradient(180deg,transparent,#000 25%,#000 60%,transparent)}}
.lg{{left:30px;top:24px;width:300px;filter:drop-shadow(0 0 20px rgba(30,107,255,.6))}}
.h1{{left:330px;right:20px;top:34px;text-align:center;font:136px/1 AN;color:#fff;letter-spacing:.02em;transform:skewX(-8deg);text-shadow:-5px 0 0 #ff2bd6,5px 0 0 {C},0 0 40px rgba(39,211,255,.7)}}
.h2{{left:330px;right:20px;top:176px;text-align:center;font:900 58px/1 BC;color:#fff;letter-spacing:.08em;transform:skewX(-8deg)}}
.h2 span{{background:{B};padding:6px 18px 2px;box-shadow:0 0 30px rgba(30,107,255,.7)}}
.price{{top:290px;width:520px;height:300px;border:4px solid {C};background:rgba(6,16,46,.82);box-shadow:0 0 30px rgba(39,211,255,.55),inset 0 0 30px rgba(39,211,255,.25);transform:skewX(-6deg);text-align:center;color:#fff}}
.pl{{font:900 46px/1 BC;letter-spacing:.14em;margin-top:30px;color:{C}}}
.pv{{font:200px/1 AN;margin-top:4px;text-shadow:0 0 30px rgba(39,211,255,.8)}}
.pv sup{{font-size:80px;color:{C}}}
.lim{{left:0;right:0;top:622px;text-align:center;font:900 58px/1 BC;color:#fff;letter-spacing:.03em}}
.then{{left:0;right:0;margin:auto;top:690px;width:900px;background:linear-gradient(90deg,#1450d8,{B},#1450d8);color:#fff;font:900 54px/1 BC;letter-spacing:.03em;text-align:center;padding:12px 0 8px;transform:skewX(-8deg);box-shadow:0 0 30px rgba(30,107,255,.7)}}
.then b{{color:#ffe14a}}
.ap{{left:0;right:0;top:784px;text-align:center;font:600 30px BC;letter-spacing:.3em;color:{C};padding-left:.3em}}
.sch{{left:60px;right:60px;top:830px;height:330px;display:flex;gap:26px;padding:24px 30px;background:rgba(4,10,30,.9);border:3px solid rgba(39,211,255,.7);box-shadow:0 0 24px rgba(39,211,255,.35)}}
.scol{{flex:1}}
.mh{{display:inline-block;background:{B};color:#fff;font:900 30px/1 BC;letter-spacing:.1em;padding:6px 12px 3px;margin:0 0 8px;transform:skewX(-8deg)}}
.scol .mh:not(:first-child){{margin-top:14px}}
.row{{display:flex;font:600 30px/1.2 BC;color:#fff;letter-spacing:.02em}}
.row b{{width:48px;color:{C};font-weight:900}}
.badge{{position:absolute;right:46px;bottom:26px;width:250px;text-align:center;font:900 26px/1.15 BC;letter-spacing:.08em;color:#06102e;background:{C};padding:12px 8px 8px;transform:rotate(-4deg)}}
.foot{{left:0;right:0;top:1186px;text-align:center;font:900 52px/1 BC;color:#fff;letter-spacing:.02em}}
.foot span{{color:{C}}}
.f2{{left:0;right:0;top:1240px;text-align:center;font:900 34px/1 BC;color:#ffe14a;letter-spacing:.06em}}
.fine{{left:0;right:0;top:1282px;text-align:center;font:600 20px/1 BC;color:#9fb3d9;letter-spacing:.12em}}
.sb{{right:18px;top:1272px;width:66px;opacity:.75}}
"""
body1=('<div class="a bg"></div><div class="a grid"></div>'+noise(W,H,.12,'overlay')+
 '<img class="a lg" src="logo_blue.png"><div class="a h1">CYBER MONDAY</div><div class="a h2"><span>BEST EVER TICKET DEAL</span></div>'
 '<div class="a price" style="left:60px"><div class="pl">CHILD TICKETS</div><div class="pv">£1<sup>*</sup></div></div>'
 '<div class="a price" style="left:620px"><div class="pl">ADULTS</div><div class="pv">£5<sup>*</sup></div></div>'
 '<div class="a lim">LIMITED TO 20 TICKETS PER SHOW</div><div class="a then">THEN TICKETS ONLY <b>£10*</b> PER PERSON</div>'
 '<div class="a ap">APPLIES TO THE FOLLOWING SHOWS</div><div class="a sch">'+sched('')+'<div class="badge">FAMILY FRIENDLY<br>LIVE ACTION SHOWS</div></div>'
 '<div class="a foot">TICKETS FROM <span>WWW.RUMBLEWRESTLING.COM</span></div><div class="a f2">AND BOOK THE BLACK FRIDAY TICKETS</div>'
 '<div class="a fine">*DOES NOT INCLUDE FRONT ROW SEATS · PLUS A BOOKING FEE</div><img class="a sb" src="sb-media-white.png">')
page('c1.html',W,H,css1,body1)
# ---------- option 2: punk zine ----------
random.seed(44)
K,Wh,Y,R='#111','#fbf8f0','#ffd400','#e3141d'
pal=[(K,Wh),(B,'#fff'),(Wh,K),(Y,K),(B,'#fff')]
dood=star(1120,120,34,K,Y)+star(1150,300,20,K,B)+star(40,600,22,K,B)
for cx,cy in [(318,540),(878,545)]:
    dood+=sk([(cx+150*math.cos(t),cy+92*math.sin(t)) for t in [k*0.25 for k in range(27)]],R,6,passes=1)
css2=f""".bg{{inset:0;background:#ebe3cf}}
.blk{{left:-30px;top:-30px;width:400px;height:290px;background:{K};transform:rotate(-4deg)}}
.lg{{left:20px;top:14px;width:320px;transform:rotate(-4deg)}}
.rn{{display:inline-block;margin:0 2px;padding:4px 10px 0;line-height:1;vertical-align:middle;box-shadow:3px 4px 0 rgba(0,0,0,.25)}}
.tape{{width:130px;height:38px;background:rgba(240,230,190,.8);box-shadow:0 2px 4px rgba(0,0,0,.15)}}
.lbl{{background:{K};color:#fff;font:900 52px/1 BC;letter-spacing:.06em;padding:10px 20px 6px;white-space:nowrap}}
.hand{{font:44px MK;color:{K};white-space:nowrap}}
.pc{{width:420px;height:270px;background:#fff;box-shadow:4px 8px 12px rgba(0,0,0,.3);text-align:center}}
.pl{{font:900 46px/1 BC;letter-spacing:.08em;color:#fff;background:{K};padding:12px 0 8px}}
.pv{{font:170px/1 AN;color:{B};margin-top:8px}}
.pv sup{{font:60px MK;color:{R}}}
.paper{{left:60px;top:852px;width:1080px;height:330px;background:#fff;background-image:repeating-linear-gradient(180deg,transparent 0 37px,#bcd3ff 37px 39px);box-shadow:4px 8px 14px rgba(0,0,0,.3);transform:rotate(-.8deg);display:flex;gap:20px;padding:20px 34px}}
.scol{{flex:1}}
.mh{{display:inline-block;font:900 32px/1 BC;letter-spacing:.08em;color:#fff;background:{B};padding:6px 12px 2px;margin-bottom:4px}}
.scol .mh:not(:first-child){{margin-top:10px}}
.row{{display:flex;font:30px/38px MK;color:{K}}}
.row b{{width:54px;color:{R};font-weight:400}}
.foot{{left:-20px;top:1196px;width:1240px;height:140px;background:{K};transform:rotate(-1deg)}}
.sb{{right:26px;top:1262px;width:80px}}
"""
body2=('<div class="a bg"></div>'+noise(W,H,.45)+f'<div class="a blk" style="clip-path:{torn(400,290,14,44)}"></div><img class="a lg" src="logo_blue.png">'
 '<div class="a tape" style="left:290px;top:12px;transform:rotate(30deg)"></div>'
 '<div class="a" style="left:380px;top:40px;white-space:nowrap">'+ransom('CYBER',[112,120],6,pal)+'</div>'
 '<div class="a" style="left:410px;top:160px;white-space:nowrap">'+ransom('MONDAY',[112,120],6,pal[2:]+pal[:2])+'</div>'
 '<div class="a lbl" style="left:60px;top:276px;transform:rotate(-1.5deg);background:'+B+'">BEST EVER TICKET DEAL</div>'
 f'<div class="a pc" style="left:115px;top:362px;transform:rotate(-3deg);clip-path:{torn(420,270,8,40)}"><div class="pl">CHILD TICKETS</div><div class="pv">£1<sup>*</sup></div></div>'
 f'<div class="a pc" style="left:660px;top:362px;transform:rotate(2.5deg);clip-path:{torn(420,270,8,40)}"><div class="pl">ADULTS</div><div class="pv">£5<sup>*</sup></div></div>'
 '<div class="a tape" style="left:260px;top:345px;transform:rotate(-8deg)"></div><div class="a tape" style="left:810px;top:348px;transform:rotate(6deg)"></div>'
 f'<svg class="a" width="{W}" height="{H}" style="left:0;top:0">{dood}</svg>'
 '<div class="a lbl" style="left:0;right:0;margin:auto;width:fit-content;top:660px;transform:rotate(1deg);font-size:50px">LIMITED TO 20 TICKETS PER SHOW</div>'
 '<div class="a hand" style="left:0;right:0;text-align:center;top:720px;font-size:50px;transform:rotate(-1deg)">then tickets only <span style="color:'+R+'">£10*</span> per person</div>'
 '<div class="a" style="left:70px;top:796px;font:900 34px BC;letter-spacing:.1em;color:'+K+'">APPLIES TO THE FOLLOWING SHOWS:</div>'
 '<div class="a paper">'+sched('')+'</div><div class="a tape" style="left:4px;top:846px;transform:rotate(-35deg)"></div><div class="a tape" style="left:1060px;top:860px;transform:rotate(30deg)"></div>'
 '<div class="a hand" style="left:880px;top:1080px;font-size:34px;color:'+B+';transform:rotate(-6deg)">family friendly!</div>'
 f'<div class="a foot" style="clip-path:{torn(1240,140,12,70)}"></div>'
 '<div class="a" style="left:0;right:0;top:1214px;text-align:center;font:900 46px/1 BC;color:#fff;letter-spacing:.03em">TICKETS FROM <span style="background:'+B+';padding:2px 12px 0">WWW.RUMBLEWRESTLING.COM</span></div>'
 '<div class="a" style="left:0;right:0;top:1266px;text-align:center;font:600 22px/1.3 BC;color:#ddd;letter-spacing:.1em">AND BOOK THE BLACK FRIDAY TICKETS · *EXCLUDES FRONT ROW · PLUS BOOKING FEE</div>'
 '<img class="a sb" src="sb-media-white.png">')
page('c2.html',W,H,css2,body2)
