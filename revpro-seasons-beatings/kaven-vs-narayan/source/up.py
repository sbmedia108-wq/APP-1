import re
def ed(fn,L,out=None):
    s=open(fn).read()
    for a,b in L:
        assert s.count(a)==1,(fn,a[:70],s.count(a));s=s.replace(a,b)
    open(out or fn,'w').write(s)
face="""    if n=='e':
        fm=np.exp(-((X-1525)/78)**2-((Y-285)/72)**2);ll=np.clip(p@F([.3,.59,.11]),0,1);p=np.clip(p*(1+1.25*fm*(1-np.clip(ll*1.6,0,1))**1.5)[...,None],0,1)
"""
for f in('co.py','colay.py'):ed(f,[("    p=np.clip(p,0,1);l=np.clip(p@",face+"    p=np.clip(p,0,1);l=np.clip(p@")])
ed('co.py',[("range(190)","range(85)"),("range(620)","range(270)")])
ed('colay.py',[("(1920,1080)","(W,H)")])
h=open('x.html').read()
for a,b in(('.title{top:636px','.title{top:600px'),('.yr{top:592px','.yr{top:550px'),('</style>','.vw{transform:scale(.86);transform-origin:287px 195px}\n</style>')):
    assert h.count(a)==1,a;h=h.replace(a,b)
open('x.html','w').write(h)
v=open('vid/anim.html').read()
for a,b in(('.title{top:636px','.title{top:600px'),('.yr{top:592px','.yr{top:550px')):
    assert v.count(a)==1,a;v=v.replace(a,b)
open('vid/anim.html','w').write(v)
# ---- motion, shared by both shapes
p='vid/anim.js';s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:80],s.count(a));s=s.replace(a,b)
r("// cue sheet","const V=!!window.VERT,WW=V?1080:1920,HH=V?1920:1080,VX=V?540:960,VY=V?1215:345,VS=V?.62:.86;")
r("const C={card1:bt(0),card2:bt(2),","const C={o1:bt(0),o2:bt(1),card1:bt(2),card2:bt(3),");r("const HIT=[","const HIT=[[C.o1,18],[C.o2,18],")
r("'fire/'","(V?'vfire/':'fire/')")
r("const c=$('card');","const open=t<C.card1;const c=$('card');")
r("const city=t>=C.city;","const city=t>=C.city||open;")
r("t<C.city+.5?","open?1.15:t<C.city+.5?")
r("const second=t>=C.card2,","const second=t>=C.card2;c.style.textAlign='center';c.style.lineHeight=V?.95:'';const ")
r("c.textContent=second?'For a beating':\"'Tis the season\"","c.innerHTML=second?(V?'For a<br>beating':'For a beating'):(V?\"'Tis the<br>season\":\"'Tis the season\")")
r("c.style.fontSize='262px'","c.style.fontSize=V?'186px':'262px'");r("translateY(-40px) scale","translateY(${V?-560:-40}px) scale")
r("panX=solo?","panX=open?(t<C.o2?1:-1)*(V?200:400):solo?");r("*(400+(t-","*((V?200:400)+(t-")
r("const z=solo?1.62:","const z=open?1.62:solo?(V?1.25:1.62):")
r("(solo?.12:0)","(open?.1:solo?.12:0)")
r("solo?.75:t<C.jj?.85","open?0:solo?.75:t<C.jj?.85")
i=s.index("  const fig=(id");j=s.index("  fig('kv'")
s=s[:i]+"""  const at=(e,px,py,tx,ty,S)=>{e.transformOrigin='0 0';e.transform=`translate(${tx-px*S}px,${ty-py*S}px) scale(${S})`};
  const fig=(id,dir,a,cx)=>{const e=$(id).style,k=id==='kv';let u=t-a;
    if(open){const me=k?t<C.o2:t>=C.o2;if(!me){e.opacity=0;return}const q=t-(k?C.o1:C.o2);e.opacity=1;e.filter='none';
      at(e,k?368:1528,300,VX+dir*-14*q,V?830:520,(V?3.3:2.45)*(1+.22*Math.exp(-Math.max(q,0)*13)+.07*q));return}
    if(t<C.face){const on=u>=0&&t<a+SOLO;if(!on){e.opacity=0;return}
      const p=out(P(t,a,.42)),ex=inn(P(t,a+SOLO-.18,.18)),x=dir*1500*(1-p)+dir*(30-u*26)-dir*1700*ex,b=60*(1-p)+70*ex;blur=b;
      e.opacity=1;at(e,cx,420,VX+x,V?(k?810:790):512,(V?(k?1.95:1.6):1.34)+u*.035);e.filter=b>1?'url(#mb)':'none'}
    else{const p=P(t,C.face,.3),q=out(p),b=50*(1-q);blur=Math.max(blur,b);const jolt=t>C.vs+.16?dir*14*Math.exp(-(t-C.vs-.16)*6):0;
      const S=1+.006*Math.sin((t-C.face)*1.9+dir)+.012*P(t,C.vs,6);e.opacity=1;at(e,cx,760,(V?(k?228:846):cx)+dir*1100*(1-q)+jolt,V?1092:760,S*(V?1.12:1));e.filter=b>1?'url(#mb)':'none'}};
"""+s[j:]
r("N.style.opacity=u>.18?1:0;","N.style.opacity=u>.18?1:0;N.style.fontSize=V?(s2?'158px':'204px'):'240px';")
i=s.index("  $('vs').style.transformOrigin");j=s.index("  $('title').style.transformOrigin")
s=s[:i]+"""  $('vs').style.transformOrigin='287px 195px';slam('vs',t,C.vs,.16,8,0,`scale(${VS})`);if(t>C.vs+.3){const k=1+.045*Math.pow(Math.max(0,Math.sin((t-C.vs)*3.6)),6);$('vs').style.transform=`scale(${VS*k})`}
"""+s[j:]
r("$('title').style.transformOrigin='970px 60px'","$('title').style.transformOrigin=V?'540px 60px':'970px 60px'")
r("cb.clearRect(0,0,1920,1080);cf.clearRect(0,0,1920,1080);","for(const g of[cb,cf]){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1920,1920)}const wr=(y,...a)=>{cb.save();if(V)cb.translate(-420,0);wire(cb,y,...a);cb.restore()};")
r("wire(cb,250,40,out(P(t,0,.3))","wr(V?560:250,40,out(P(t,C.card1-.05,.3))");r("wire(cb,800,-40,out(P(t,.05,.35))","wr(V?1330:800,-40,out(P(t,C.card1,.35))");r("else if(!solo)wire(cb,118,62","else if(!solo&&!open)wr(V?(t<C.face?150:400):118,62")
r("y=(H(i+seed+.7)*1180+t*sp)%1180-50","y=(H(i+seed+.7)*(HH+100)+t*sp)%(HH+100)-50");r("yy=1100-((H(k+71)*1200+t*v)%1200),xx=H(k+72)*1920","yy=HH+20-((H(k+71)*(HH+120)+t*v)%(HH+120)),xx=H(k+72)*WW");r("xx<960","xx<WW/2")
r("C.jj+.2,960,900","C.jj+.2,VX,V?1330:900");r("C.sha+.2,960,900","C.sha+.2,VX,V?1330:900");r("C.title+.14,960,700","C.title+.14,VX,V?270:700");r("C.card2,960,540","C.card2,VX,HH/2")
r("C.bars+.12,60,980","C.bars+.12,60,V?1700:980");r("C.bars+.12,1860,980","C.bars+.12,WW-60,V?1700:980")
s=s.replace("960,345,150","VX,VY,150");r("C.vs+.16,960,345)","C.vs+.16,VX,VY)");r("createLinearGradient(760,0,1160,0)","createLinearGradient(VX-200,0,VX+200,0)")
r("for(const [a,m] of [[C.city,.7]","for(const [a,m] of [[C.o2,.3],[C.card1,.15],[C.city,.7]")
r("Math.max(1-P(t,0,.1),P(t,13,.35))","P(t,13,.35)")
open(p,'w').write(s)
# ---- vertical page
v=open('vid/anim.html').read()
def q(a,b,n=1):
    global v
    assert v.count(a)==n,(a[:70],v.count(a));v=v.replace(a,b)
v=re.sub(r'src="(base|burst|bolt\d)\.jpg"',r'src="v\1.jpg"',v);q('<script src="anim.js">','<script>window.VERT=1</script><script src="anim.js">');v=v.replace('width="1920" height="1080"','width="1080" height="1920"')
i=v.index('<div class="a info"');v=v[:i]+'''<div class="a info" id="info"><b>Monday 28th December</b><b>1865, Southampton</b><span>revolutionprowrestling.com</span></div>
<div class="a bar" id="bar"><div class="row"><small>STREAMING LIVE ON</small><img src="revpro_logo.png"><b>ON DEMAND</b></div><div class="row u">www.revproondemand.com</div><div class="row p">iPhone<i></i>Apple TV<i></i>Android<i></i>Android TV<i></i>Roku<i></i>Fire TV</div></div>
'''+v[v.index('</div><canvas class="L" id="cf"'):]
q('</style>','''.c{width:1080px;height:1920px}#bg img{left:-900px;top:0;width:2880px;height:1620px}#kv,#ev{width:1920px;height:1080px}
#shade{top:1010px!important;height:1000px!important;background:linear-gradient(180deg,rgba(5,2,6,0),rgba(5,2,6,.82) 18%,rgba(4,1,4,.95) 60%)!important}
.card{height:1920px;font-size:250px}.solo{left:-700px;width:2480px;top:430px}.solo2{width:1080px;top:1225px}
.top{top:64px;height:104px;gap:20px}.top img{height:50px}.top span{font-size:43px;letter-spacing:.04em}.sb{top:188px;right:42px;height:34px}
.title{top:206px;left:-12px}.title .s{font-size:136px}.yr{top:374px}
.nm{width:1080px}.nm.f{left:540px!important;top:1010px;font-size:158px}.nm.i{left:540px!important;top:1290px;font-size:146px}
.vw{left:253px;top:1020px}.rule{left:120px;right:120px;top:1450px}
.info{top:1466px;font-size:62px;line-height:1.12;letter-spacing:.035em}.info b{display:block}.info span{font-size:46px;color:#ffd9c8}
.bar{top:1672px;bottom:auto;height:178px;flex-direction:column;justify-content:center;gap:7px;padding:0;border-bottom:2px solid #ff2a2a}.row{display:flex;align-items:center;gap:14px;line-height:1}.row img{height:34px}.row b{font-size:32px;font-weight:900}.row small{font-size:22px;letter-spacing:.14em;color:#ccc;font-weight:600}.row.u{font-size:38px;font-weight:900}.row.p{font-size:27px;font-weight:600;gap:16px;color:#e8e8e8}.row i{width:2px;height:24px;background:#555}
</style>''')
open('vid/vert.html','w').write(v)
# ---- vertical backgrounds
ed('vid/vbg.py',[("-262","-8"),("sv('base.jpg'","sv('vbase.jpg'"),("sv('burst.jpg'","sv('vburst.jpg'"),("f'bolt{q}.jpg'","f'vbolt{q}.jpg'"),("'m.npz'","'vm.npz'")],'vid/vbgv.py')
s=open('vid/vbgv.py').read();i=s.index('sets=[');j=s.index('\n',i)
s=s[:i]+"sets=[(((1300,20),(1180,560),4,1.),),(((1110,20),(1250,420),3.5,.9),((1320,300),(1210,700),3,.8)),(((1200,10),(1080,480),4,1.),),(((1310,120),(1130,520),3.5,1.),)]"+s[j:];open('vid/vbgv.py','w').write(s)
ed('vid/fire.py',[("'m.npz'","'vm.npz'"),("f'fire/","f'vfire/"),("np.clip(1-X/330,0,1)*.42","np.clip(1-(X-590)/260,0,1)*.40"),("np.clip((X-1600)/320,0,1)*.42","np.clip((X-1060)/260,0,1)*.42")],'vid/firev.py')
ed('vid/audio.py',[("H=dict(card1=bt(0),card2=bt(2),","H=dict(o1=bt(0),o2=bt(1),card1=bt(2),card2=bt(3),"),("dict(card1=.5,card2=.6,","dict(o1=.65,o2=.65,card1=.5,card2=.6,")])
s=open('vid/render.js').read()
s=s.replace("const [,,fps,o,ts]=process.argv","const [,,fps,o,pg,ts]=process.argv,VV=pg==='vert.html'").replace("{width:1920,height:1080}","VV?{width:1080,height:1920}:{width:1920,height:1080}").replace("'anim.html'","pg");open('vid/render.js','w').write(s)
