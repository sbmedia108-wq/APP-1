import cv2,numpy as np,base64,re
rng=np.random.default_rng(6);M=np.full((900,1200),255,np.uint8)
for i in range(13):
    t=rng.uniform(0,6.283);p=np.array([691+rng.normal(0,12),468.]);w=rng.integers(4,8)
    for j in range(22):
        n=p+rng.uniform(22,46)*np.array([np.cos(t),np.sin(t)]);cv2.line(M,tuple(p.astype(int)),tuple(n.astype(int)),0,max(1,int(w*(1-j/20))),cv2.LINE_AA);p=n;t+=rng.normal(0,.33)
cv2.imwrite('crack.png',np.dstack([np.full((900,1200,3),255,np.uint8),M]))
h=open('x.html').read();h=re.sub(r'data:image/png;base64,[A-Za-z0-9+/=]+','data:image/png;base64,'+base64.b64encode(open('crack.png','rb').read()).decode(),h,count=1)
h=h.replace('.vw{left:668px','.vw{left:672.5px').replace('.title{top:636px;left:0}','.title{top:636px;left:-21px}');open('x.html','w').write(h)
# ---------- video page
def r(a,b):
    global h
    assert h.count(a)==1,(a,h.count(a));h=h.replace(a,b)
r('<div class="c">\n' if '<div class="c">\n' in h else '<div class="c">','<svg width="0" height="0" style="position:absolute"><filter id="mb" x="-30%" width="160%"><feGaussianBlur id="mbg" stdDeviation="0 0"/></filter></svg><div class="c"><div class="L" id="cam">')
bolts=''.join(f'<img class="L sc" id="b{i}" src="bolt{i}.jpg">' for i in range(4))
r('<img class="L" src="scene.jpg">','<div class="L" id="bg" style="isolation:isolate"><img class="L" src="base.jpg"><img class="L sc" id="fire">'+bolts+'<img class="L sc" id="burst" src="burst.jpg"></div><div class="L" id="dim" style="background:#030208"></div><div class="a solo" id="soloN"></div><canvas class="L" id="cb" width="1920" height="1080"></canvas><img class="L" id="kv" src="k_l.png"><img class="L" id="ev" src="e_l.png"><div class="a" id="shade" style="left:-60px;right:-60px;top:600px;height:560px;background:linear-gradient(180deg,rgba(5,2,6,0),rgba(5,2,6,.84) 38%,rgba(4,1,4,.92))"></div><div class="a card" id="card"></div><div class="a solo2" id="soloT"></div>')
r('class="a top"','class="a top" id="top"');r('class="a sb"','class="a sb" id="sb"');r('class="a yr"','class="a yr" id="yr"');r('class="a title"','class="a title" id="title"');r('class="a vw"','class="a vw" id="vs"')
r('class="a nm f"','class="a nm f" id="n1"');r('class="a nm i"','class="a nm i" id="n2"');r('class="a rule"','class="a rule" id="rule"');r('class="a info"','class="a info" id="info"');r('class="a bar"','class="a bar" id="bar"')
r('</style>','''.sc{mix-blend-mode:screen}
.card{left:0;right:0;top:0;height:1080px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:250px;letter-spacing:-.01em;text-transform:uppercase;white-space:nowrap}
.solo{left:-300px;top:170px;width:2520px;text-align:center;font-weight:900;font-style:italic;line-height:1;white-space:nowrap;color:transparent;text-transform:uppercase}
.solo2{left:0;top:770px;width:1920px;text-align:center;font-weight:900;font-size:240px;line-height:1;white-space:nowrap;text-transform:uppercase}
</style>''')
i=h.rindex('</div></body>');h=h[:i]+'</div><canvas class="L" id="cf" width="1920" height="1080"></canvas><div class="L" id="flash" style="background:#fff;opacity:0"></div><div class="L" id="black" style="background:#000;opacity:0"></div></div><script src="anim.js"></script></body></html>'
open('vid/anim.html','w').write(h)
# ---------- motion
s=open('../rpw/anim.js').read();h=s
r("const cb=","const FIRE='rgba(255,90,20,',ICE='rgba(70,160,255,';\nconst cb=")
r("const COL=['#ff3b30','#ffd35a','#3fe07a','#fff4e0']","const COL=['#ff3b30','#3fe07a','#ffd35a','#3a8bff']")
r("'#e3141d','#ff5a4d','#ffc94a','#fff','#8a0008'","'#ff5a1c','#ffc27a','#3a9bff','#fff','#0a37b0'");r("['#ff","[...(x<x0?['#ff") if 0 else None
h=re.sub(r"g\.fillStyle=\[('#ff5a1c'.*?)\]\[i%5\]","g.fillStyle=(Math.cos(th)<0?['#ff5a1c','#ffc27a','#b80d00','#fff','#ff8a3c']:['#3a9bff','#bfe3ff','#0a37b0','#fff','#5ab4ff'])[i%5]",h)
r("function burst(g,t,a,x0,y0,n,sp,seed,glass){","function burst(g,t,a,x0,y0,n,sp,seed,glass,sc='#ffd9a0'){");r("g.strokeStyle='#ffd9a0'","g.strokeStyle=sc")
r("window.seek=t=>{","window.seek=async t=>{const fi=$('fire');fi.src='fire/'+String(Math.min(404,Math.floor(t*30+.01))).padStart(4,'0')+'.jpg';await fi.decode();")
# title cards: ice white, then fire red
r("c.style.textShadow=second?'0 8px 0 #4a0004,0 0 70px rgba(255,0,0,.9)':''","c.style.textShadow=second?'0 8px 0 #4a0004,0 0 70px rgba(255,40,0,.9)':'0 8px 0 #0a2a6a,0 0 70px rgba(40,130,255,.9)'")
r("if(t<C.card1||t>=C.city)c.style.opacity=0;else{","c.style.alignItems='center';c.style.fontSize='250px';if(t<C.card1||t>=C.jj)c.style.opacity=0;else if(t>=C.city){const u=t-C.city;c.textContent='Southampton';c.style.alignItems='flex-end';c.style.fontSize='262px';c.style.opacity=1;c.style.color='#fff';c.style.textShadow='0 8px 0 #1a0206,-14px 0 60px rgba(255,70,10,.8),14px 0 60px rgba(40,130,255,.8)';c.style.transform=`translateY(-40px) scale(${1+.7*Math.exp(-u*15)+u*.04})`}else{")
r("panX=solo?(s2?-1:1)*(40+(t-(s2?C.sha:C.jj))*22):0","panX=solo?(s2?-1:1)*(400+(t-(s2?C.sha:C.jj))*34):t<C.jj?(t-C.city)*-30:0")
r("const z=t<C.face?1.32-.06*P(t,C.city,4)","const z=solo?1.62:t<C.jj?1.16+.05*(t-C.city):t<C.face?1.32")
r("`translate(${panX}px,${solo?40:0}px) scale(${z})`","`translate(${panX}px,${solo?90:0}px) scale(${z})`");r("(solo?.32:0)","(solo?.12:0)")
r("(H(Math.floor(t*14))>.4?1.35:.55)","(H(Math.floor(t*14))>.4?1.5:.6)")
r("  // wrestlers\n","""  // lightning: strikes on the beat, flickers out; blast lights up behind the VS
  const beat=Math.floor(bk+1e-6),ub=(bk-beat)*BT;for(let i=0;i<4;i++){const live=city&&(t>=C.vs+.16||beat%2===0),pick=(beat*3+(beat>>1))%4;let o=0;if(live&&(i===pick||(t>=C.bars&&i===(pick+2)%4)))o=Math.exp(-ub*4.2)*(H(Math.floor(t*30)+i)>.28?1:.35);if(t>=C.bars+.1&&i<2)o=Math.max(o,.42+.4*H(Math.floor(t*12)+i*9));$('b'+i).style.opacity=o}
  const ux=t-C.vs-.16;$('burst').style.opacity=ux<0?0:Math.min(1,.72+1.2*Math.exp(-ux*3)+.16*pulse);$('burst').style.transformOrigin='960px 345px';$('burst').style.transform=ux<0?'':`scale(${1+.5*Math.exp(-ux*7)+.02*Math.sin(t*2.2)})`;
  // wrestlers\n""")
r("fig('jj',-1,C.jj,540);fig('sha',1,C.sha,1418)","fig('kv',-1,C.jj,372);fig('ev',1,C.sha,1510)")
r("s2?'Sha Samuels':'JJ Gale'","s2?'Elvin Narayan':'Will Kaven'");r("B.style.fontSize=s2?'400px':'620px'","B.style.fontSize=s2?'370px':'480px';B.style.webkitTextStroke=s2?'4px rgba(120,190,255,.6)':'4px rgba(255,130,60,.6)';N.style.color='#fff';N.style.textShadow=s2?'0 8px 0 #0a2a8a,0 0 55px rgba(40,130,255,.95)':'0 8px 0 #9a1500,0 0 55px rgba(255,70,10,.95)'")
r("(solo?.8:P(t,C.face,.4))","(solo?.75:t<C.jj?.85:P(t,C.face,.4))")
i=h.index("  slam('vs',t");j=h.index("  $('title').style.transformOrigin");h=h[:i]+"  $('vs').style.transformOrigin='287px 195px';slam('vs',t,C.vs,.16,8,0,'');if(t>C.vs+.3){const k=1+.045*Math.pow(Math.max(0,Math.sin((t-C.vs)*3.6)),6);$('vs').style.transform=`scale(${k})`}\n"+h[j:]
r("$('title').style.transformOrigin='960px 60px'","$('title').style.transformOrigin='970px 60px'")
r("`0 4px 0 #8a0008,0 0 ${g}px","`0 5px 0 #7a0006,0 0 3px #000,0 0 ${g}px")
r("burst(cf,t,C.jj+.2,900,880,50,1500,20);burst(cf,t,C.sha+.2,1000,880,50,1500,60)","burst(cf,t,C.jj+.2,960,900,90,1900,20,0,'#ffb060');burst(cf,t,C.sha+.2,960,900,90,1900,60,0,'#a8d8ff')")
h=h.replace("960,836","960,345").replace("960,345,110,2700,200,1","960,345,150,2900,200,1")
r("cf.strokeStyle='#ffb0a0'","const LG=cf.createLinearGradient(760,0,1160,0);LG.addColorStop(0,'#ff8a3c');LG.addColorStop(1,'#6ab8ff');cf.strokeStyle=LG")
r("cf.fillStyle='#ff8a3c'","cf.fillStyle=xx<960?'#ff8a3c':'#8accff'")
r("g.shadowColor='#f33'","g.shadowColor='#fff'")
r("[C.city,.75]","[C.city,.7]")
h=h.replace("seek(0);","")
open('vid/anim.js','w').write(h)
a=open('../rpw/audio.py').read();h=a
r("_,x=wavfile.read('intro.wav')","""def thunder(d=1.7):
    t=T(d);c=filt(nz(d),'high',900)*np.exp(-t*16)*(rng.random(len(t))>.2)*.9;return c+filt(nz(d),'low',240)*np.exp(-t*2.6)*2.6*(1+.6*np.sin(2*np.pi*7*t))
def roar(d=1.2):
    t=T(d);return filt(nz(d),'bandpass',[90,900])*np.minimum(1,t*9)*np.exp(-t*2.4)*(1+.5*filt(nz(d),'low',14)*20)
put(thunder(),H['city'],.42);put(roar(),H['jj']-.08,.75,-.3);put(thunder(),H['sha'],.5,.3);put(thunder(),H['vs'],.45);put(roar(),H['vs'],.4)
_,x=wavfile.read('../../rpw/intro.wav')""")
open('vid/audio.py','w').write(h);open('vid/render.js','w').write(open('../rpw/render.js').read().replace("quality:95","quality:94"))
