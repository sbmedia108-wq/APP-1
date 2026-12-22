s=open('rp_red.html').read()
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
r('<div class="c">','''<svg width="0" height="0" style="position:absolute"><filter id="mb" x="-30%" width="160%"><feGaussianBlur id="mbg" stdDeviation="0 0"/></filter></svg>
<div class="c"><div class="L" id="cam">''')
r('<img class="L" src="red_bg.png">','<img class="L" id="bg" src="red_bg.png"><div class="L" id="dim" style="background:#080002"></div><div class="a solo" id="soloN"></div><canvas class="L" id="cb" width="1920" height="1080"></canvas>')
r('<img class="L" src="red_fg.png">','<img class="L" id="jj" src="jj_l.png"><img class="L" id="sha" src="sha_l.png">')
r('<img class="L" src="red_front.png">','')
r('<div class="a" style="left:0;right:0;top:560px','<div class="a" id="shade" style="left:0;right:0;top:560px')
r('<div class="a top">','<div class="a card" id="card"></div><div class="a solo2" id="soloT"></div><div class="a top" id="top">')
r('class="a sb"','class="a sb" id="sb"'); r('class="a yr"','class="a yr" id="yr"'); r('class="a title"','class="a title" id="title"')
r('class="a nm" style="left:540px"','class="a nm" id="n1" style="left:540px"'); r('class="a nm" style="left:1420px"','class="a nm" id="n2" style="left:1420px"')
r('class="a vs"','class="a vs" id="vs"'); r('class="a vst"','class="a vst" id="vst"'); r('class="a rule"','class="a rule" id="rule"')
r('class="a info"','class="a info" id="info"'); r('class="a bar"','class="a bar" id="bar"')
r('</style>','''.card{left:0;right:0;top:0;height:1080px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:250px;letter-spacing:-.01em;text-transform:uppercase;white-space:nowrap;text-shadow:0 8px 0 #8a0008,0 0 60px rgba(255,30,30,.6)}
.solo{left:0;top:150px;width:1920px;text-align:center;font-weight:900;font-size:560px;line-height:1;white-space:nowrap;color:transparent;-webkit-text-stroke:4px rgba(255,90,80,.55);text-transform:uppercase}
.solo2{left:0;top:760px;width:1920px;text-align:center;font-weight:900;font-size:250px;line-height:1;white-space:nowrap;text-transform:uppercase;text-shadow:0 8px 0 #8a0008,0 0 50px rgba(255,20,20,.8)}
</style>''')
i=s.rindex('</div></body>')
s=s[:i]+'''</div><canvas class="L" id="cf" width="1920" height="1080"></canvas><div class="L" id="flash" style="background:#fff;opacity:0"></div><div class="L" id="black" style="background:#000;opacity:0"></div></div>
<script src="anim.js"></script></body></html>'''
s=s.replace('top:560px;height:440px','top:560px;height:560px')
open('anim.html','w').write(s)
