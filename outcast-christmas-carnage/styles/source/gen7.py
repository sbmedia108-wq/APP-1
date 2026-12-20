import math, random
exec(open('gen.py').read().split('# ================= 1 COMIC')[0])
random.seed(21)
def torn(w,h,j=12,n=70):
    p=[]
    for i in range(n+1): p.append((i/n*w, random.uniform(0,j)))
    for i in range(1,n+1): p.append((w-random.uniform(0,j), i/n*h))
    for i in range(1,n+1): p.append((w-i/n*w, h-random.uniform(0,j)))
    for i in range(1,n): p.append((random.uniform(0,j), h-i/n*h))
    return 'polygon('+','.join(f'{x:.0f}px {y:.0f}px' for x,y in p)+')'
def J(v,a=2.5): return v+random.uniform(-a,a)
def sk(pts,col='#111',w=4,closed=False,passes=2):
    o=''
    for _ in range(passes):
        q=[(J(x),J(y)) for x,y in pts]
        if closed: q.append(q[0])
        o+='<polyline points="'+' '.join(f'{x:.0f},{y:.0f}' for x,y in q)+f'" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>'
    return o
def flake(cx,cy,r,col='#111'):
    o=''
    for k in range(6):
        a=k*math.pi/3; ex,ey=cx+r*math.cos(a),cy+r*math.sin(a)
        o+=sk([(cx,cy),(ex,ey)],col,4)
        for t in (.55,):
            mx,my=cx+r*t*math.cos(a),cy+r*t*math.sin(a)
            for s in (-1,1):
                b=a+s*.7; o+=sk([(mx,my),(mx+r*.3*math.cos(b),my+r*.3*math.sin(b))],col,3,passes=1)
    return o
def star(cx,cy,r,col='#111',fill='none'):
    pts=[(cx+(r if i%2==0 else r*.45)*math.cos(-math.pi/2+i*math.pi/5),cy+(r if i%2==0 else r*.45)*math.sin(-math.pi/2+i*math.pi/5)) for i in range(10)]
    f=f'<polygon points="{" ".join(f"{x:.0f},{y:.0f}" for x,y in pts)}" fill="{fill}" opacity=".85"/>' if fill!='none' else ''
    return f+sk(pts,col,4,True)
def holly(cx,cy,s=1,rot=0):
    leaf='M0,0 C10,-14 22,-10 30,-22 C34,-12 44,-12 50,-20 C52,-8 62,-4 70,-6 C62,4 64,14 72,20 C60,20 54,28 52,38 C44,30 34,32 28,40 C24,28 12,26 0,0 Z'
    o=f'<g transform="translate({cx},{cy}) rotate({rot}) scale({s})">'
    for r,c in [(0,'#1f7a3a'),(150,'#25883f')]:
        o+=f'<path d="{leaf}" transform="rotate({r})" fill="{c}" stroke="#111" stroke-width="3.5" stroke-linejoin="round"/>'
    for bx,by in [(-6,-4),(8,-8),(2,8)]:
        o+=f'<circle cx="{bx}" cy="{by}" r="9" fill="#d4141d" stroke="#111" stroke-width="3"/>'
    return o+'</g>'
# marker fairy lights across the top
lights=''; W=1920
wire=[(x, 34+26*math.sin(x/160)+10*math.sin(x/47)) for x in range(-20,W+40,30)]
lights+=sk(wire,'#111',4)
bc=['#d4141d','#1f9a45','#ffcc00','#2f7bff','#ff7a00']
for i,x in enumerate(range(40,W,90)):
    y=34+26*math.sin(x/160)+10*math.sin(x/47); c=bc[i%5]; a=random.uniform(-25,25)
    lights+=(f'<g transform="translate({x},{y:.0f}) rotate({a:.0f})"><rect x="-7" y="0" width="14" height="10" fill="#555"/>'
      f'<ellipse cx="0" cy="26" rx="13" ry="19" fill="{c}"/>'+sk([(-13,26),(-10,12),(0,7),(10,12),(13,26),(8,40),(0,45),(-8,40)],'#111',3.5,True,1)+
      sk([(-18,10),(-26,4)],'#111',3,passes=1)+sk([(18,10),(26,4)],'#111',3,passes=1)+'</g>')
dood=(flake(90,170,34)+flake(1830,190,30,'#d4141d')+star(820,90+70,24,'#111','#ffcc00')+star(1110,180,18,'#111','#ffcc00')+star(60,560,20,'#111','#ffcc00')+star(1870,560,22,'#111','#ffcc00')
      +flake(1720,610,22))
# red splatters
spl=''
for cx,cy,R in [(880,360,80),(240,640,50),(1690,660,55)]:
    for _ in range(34):
        a=random.uniform(0,6.28); d=random.uniform(0,R)*random.uniform(.3,1); r=random.uniform(3,15)*(1-d/R*.7)
        spl+=f'<circle cx="{cx+d*math.cos(a):.0f}" cy="{cy+d*math.sin(a):.0f}" r="{r:.1f}" fill="#d4141d" opacity=".8"/>'
    spl+=f'<circle cx="{cx}" cy="{cy}" r="{R*.4:.0f}" fill="#d4141d" opacity=".8"/>'
def ransom(word,sizes,yoff,pal):
    fonts=['AN','BG','RM','BC']; out=''
    for i,ch in enumerate(word):
        f=random.choice(fonts); bg,fgc=pal[i%len(pal)]; sz=random.choice(sizes); r=random.uniform(-7,7)
        if ch in 'IS': f='AN'; sz=max(sizes)+4
        st=f'font-family:{f};font-size:{sz}px;background:{bg};color:{fgc};transform:rotate({r:.1f}deg) translateY({random.uniform(-yoff,yoff):.0f}px);'
        if f=='PF': st+='font-style:italic;'
        if f=='BC': st+='font-weight:900;'
        out+=f'<span class="rn" style="{st}">{ch}</span>'
    return out
palA=[('#d4141d','#fff'),('#111','#fbf8f0'),('#1f7a3a','#fff'),('#fbf8f0','#111'),('#ffcc00','#111')]
palB=[('#111','#fbf8f0'),('#d4141d','#fff'),('#fbf8f0','#d4141d'),('#1f7a3a','#ffcc00'),('#ffcc00','#d4141d'),('#fff','#111'),('#d4141d','#111')]
css=""".bg{inset:0;background:#ece6d6}
.tex{inset:0;opacity:.5;mix-blend-mode:multiply}
.wrap1{left:-30px;top:70px;width:940px;height:760px;transform:rotate(-3deg);
 background:radial-gradient(circle at 25% 25%,rgba(255,255,255,.95) 0 5px,transparent 6px),radial-gradient(circle at 75% 75%,rgba(255,255,255,.7) 0 3px,transparent 4px),#c8141d;background-size:70px 70px,70px 70px;box-shadow:0 8px 18px rgba(0,0,0,.3)}
.wrap2{left:1010px;top:90px;width:950px;height:740px;transform:rotate(2.5deg);
 background:repeating-linear-gradient(45deg,#1b6e36 0 34px,#f4efe2 34px 44px,#c8141d 44px 60px,#f4efe2 60px 70px);box-shadow:0 8px 18px rgba(0,0,0,.3)}
.fig{filter:drop-shadow(4px 8px 6px rgba(0,0,0,.35))}
.tape{width:180px;height:48px;background:rgba(240,230,190,.78);box-shadow:0 2px 4px rgba(0,0,0,.15)}
.band{left:-20px;top:806px;width:1960px;height:300px;background:#fbf8f0;transform:rotate(-1.2deg);box-shadow:0 -6px 16px rgba(0,0,0,.25)}
.rn{display:inline-block;margin:0 3px;padding:4px 12px 0;line-height:1;vertical-align:middle;box-shadow:3px 4px 0 rgba(0,0,0,.25)}
.lbl{background:#111;color:#f5f1e6;font-family:BC;font-weight:900;padding:6px 18px 4px;font-size:30px;letter-spacing:.12em}
.mk{font-family:MK;color:#111;line-height:.9}
.vs{left:770px;top:270px;font-family:MK;font-size:150px;color:#d4141d;transform:rotate(-10deg);text-shadow:3px 3px 0 #fbf8f0}
.ring{left:740px;top:265px;width:240px;height:210px;border:8px solid #111;border-radius:50%;transform:rotate(-12deg)}
.lg{left:870px;top:80px;width:180px;transform:rotate(-6deg);filter:drop-shadow(3px 6px 6px rgba(0,0,0,.35))}
.sb{right:40px;bottom:16px;width:110px;filter:invert(1)}
"""
body=('<div class="a bg"></div>'
 '<svg class="a tex" width="1920" height="1080"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1920" height="1080" filter="url(#n)"/></svg>'
 f'<div class="a wrap1" style="clip-path:{torn(940,760,16)}"></div><div class="a wrap2" style="clip-path:{torn(950,740,16)}"></div>'
 f'<div class="a" style="left:722px;top:262px;width:280px;height:230px;background:#fbf8f0;transform:rotate(5deg);box-shadow:0 6px 12px rgba(0,0,0,.3);clip-path:{torn(280,230,12,30)}"></div>'
 '<div class="a tape" style="left:860px;top:250px;transform:rotate(18deg);width:110px"></div>'
 f'<svg class="a" width="1920" height="1080" style="left:0;top:0">{spl}{dood}</svg>'
 '<div class="a ring"></div>'
 +fig('corey','stk',380,470,125,'').replace('class="a"','class="a fig"')
 +fig('knox','stk',290,1530,165,'').replace('class="a"','class="a fig"')+
 '<div class="a vs">VS</div>'
 '<img class="a lg" src="opw_logo.png"><div class="a tape" style="left:900px;top:70px;transform:rotate(-24deg);width:120px"></div>'
 f'<svg class="a" width="1920" height="1080" style="left:0;top:0">{lights}</svg>'
 f'<div class="a band" style="clip-path:{torn(1960,300,18,90)}"></div>'
 '<div class="a tape" style="left:40px;top:792px;transform:rotate(-14deg)"></div><div class="a tape" style="left:1700px;top:778px;transform:rotate(12deg)"></div>'
 '<div class="a mk" style="left:60px;top:858px;font-size:62px;transform:rotate(-3deg)">COREY<br>ACE <span style="color:#d4141d">(C)</span></div>'
 '<div class="a mk" style="right:60px;top:850px;font-size:62px;transform:rotate(2deg);text-align:right">JACOB<br>KNOX</div>'
 '<div class="a lbl" style="left:0;right:0;margin:auto;width:560px;top:826px;font-size:30px;transform:rotate(-1.5deg);text-align:center">OPW HEAVYWEIGHT CHAMPIONSHIP</div>'
 '<div class="a" style="left:0;right:0;top:888px;text-align:center;white-space:nowrap">'+ransom('CHRISTMAS',[52,56,60],4,palA)+'<span style="display:inline-block;width:22px"></span>'+ransom('CARNAGE',[84,90,96],6,palB)+'</div>'
 '<div class="a lbl" style="left:0;right:0;margin:auto;width:1100px;top:1016px;transform:rotate(-.8deg);font-size:30px;padding:4px 16px 2px;background:#d4141d;text-align:center">SAT 19TH DECEMBER 2026 / RYDE ACADEMY / OUTCASTPROWRESTLING.COM</div>'
 f'<svg class="a" width="1920" height="1080" style="left:0;top:0">{star(380,1000,22,"#111","#ffcc00")+holly(1560,1010,.8,10)+star(1460,860,18,"#111","#d4141d")}</svg>'
 '<img class="a sb" src="sb-media-white.png">')
page(css,body,'v7_zine.html')
print('ok')
