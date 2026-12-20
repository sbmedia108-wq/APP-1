import math, random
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

FONTS=''.join(f"@font-face{{font-family:{n};src:url(fonts/{f})}}" for n,f in [('AN','Anton.woff2'),('BG','Bangers.woff2'),('MK','Marker.woff2'),('RM','RubikMono.woff2'),('SE','SpecialElite.woff2')])
FONTS+="@font-face{font-family:BC;font-weight:900;src:url(fonts/BC900.ttf)}@font-face{font-family:BC;font-weight:600;src:url(fonts/BC600.ttf)}"
def page(name,W,H,css,body):
    HEAD='<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+FONTS+'*{margin:0;padding:0;box-sizing:border-box}body{background:#000;overflow:hidden}'+f'.c{{position:relative;width:{W}px;height:{H}px;overflow:hidden}}.a{{position:absolute}}'
    open(name,'w').write(HEAD+css+'</style></head><body><div class="c">'+body+'</div></body></html>')
def noise(W,H,op=.5,blend='multiply',freq=.7):
    return f'<svg class="a" width="{W}" height="{H}" style="left:0;top:0;opacity:{op};mix-blend-mode:{blend}"><filter id="nz"><feTurbulence type="fractalNoise" baseFrequency="{freq}" numOctaves="3"/><feColorMatrix type="saturate" values="0"/></filter><rect width="{W}" height="{H}" filter="url(#nz)"/></svg>'
def bricks(spec,col='#e3141d',edge='#7a0008'):
    # spec: list of (x,y,w,rot,op)
    o=''
    for x,y,w,rot,op in spec:
        o+=f'<div class="a" style="left:{x}px;top:{y}px;width:{w}px;height:{w*.5:.0f}px;transform:rotate({rot}deg);opacity:{op};background:linear-gradient(160deg,#ff4d4d,{col} 45%,{edge});border-radius:3px;box-shadow:inset -4px -5px 0 rgba(0,0,0,.25),0 6px 14px rgba(0,0,0,.5)"></div>'
    return o
