"""Variants: colourways of feed+poster, plus a headline layout with per-wrestler name plates."""
import re
K = '/tmp/claude-0/s/014316874707/scratchpad/kwe/'
exec(open(K + 'gen.py').read().split('import sys')[0])          # reuse F templates
LOGO = open(K + 'kwe-logo-winter.svg').read()
TH = {
 'frost': dict(logo={'#c79bff': '#a8ecff', '#6a2bd6': '#1c78d0', '#b57bff': '#6fd2ff'}, css="""
.kicker{color:#cdeeff}.kicker b{color:#7ff0e6}
.title .t{background:linear-gradient(180deg,#fff 0%,#eefbff 40%,#8fe3ff 62%,#e6fbff 78%,#a8e6ff 100%);-webkit-background-clip:text;
 filter:drop-shadow(0 .035em 0 #0b3a66) drop-shadow(0 .06em 0 #041a33) drop-shadow(0 0 .18em rgba(80,200,255,.75))}
.names i{color:#6fd2ff}.chip{background:linear-gradient(180deg,#3fb6ff,#1466c2);box-shadow:0 .12em .5em rgba(30,140,240,.55)}
.chip.ice{color:#06203d}.extras{color:#a9e4ff}.extras i{color:#7ff0e6}.venue small{color:#a9c4d9}
.qr{box-shadow:0 0 0 3px #3fb6ff,0 8px 24px rgba(0,0,0,.5)}.cta .p{color:#7ff0e6}
.rule{background:linear-gradient(90deg,transparent,#3fb6ff 20%,#bff4ff 50%,#3fb6ff 80%,transparent)}"""),
 'fire': dict(logo={'#c79bff': '#ff9a66', '#6a2bd6': '#c4161c', '#b57bff': '#ff6a3d'}, css="""
.kicker{color:#ffd9cc}.kicker b{color:#9fe0ff}
.title .t{filter:drop-shadow(0 .035em 0 #6a0f14) drop-shadow(0 .06em 0 #2a0508) drop-shadow(0 0 .18em rgba(255,80,40,.7))}
.names i{color:#ff6a3d}.chip{background:linear-gradient(180deg,#ff4a2e,#b3101a);box-shadow:0 .12em .5em rgba(230,40,30,.55)}
.chip.ice{color:#3a0a0e}.extras{color:#ffb59a}.extras i{color:#9fe0ff}.venue small{color:#d9b8b3}
.qr{box-shadow:0 0 0 3px #ff4a2e,0 8px 24px rgba(0,0,0,.5)}.cta .p{color:#ff8a5c}
.rule{background:linear-gradient(90deg,transparent,#ff4a2e 20%,#9fe0ff 50%,#ff4a2e 80%,transparent)}"""),
 'gold': dict(logo={'#c79bff': '#ffe6a3', '#6a2bd6': '#a8721a', '#b57bff': '#f0c060', '#dff1ff': '#fff1cf', '#9fd3ff': '#f2cf7e'}, css="""
.kicker{color:#efe2c4}.kicker b{color:#f3cc6e}
.title .t{background:linear-gradient(180deg,#fffaf0 0%,#fff1cf 38%,#e9b955 60%,#fff0c8 78%,#d9a441 100%);-webkit-background-clip:text;
 filter:drop-shadow(0 .035em 0 #5a3c0c) drop-shadow(0 .06em 0 #1e1404) drop-shadow(0 0 .18em rgba(255,190,80,.55))}
.names i{color:#f0c060}.chip{background:linear-gradient(180deg,#f6d27a,#b8862a);color:#1a1206;border-color:#fff3d0;box-shadow:0 .12em .5em rgba(220,160,50,.45)}
.chip.ice{background:linear-gradient(180deg,#fff,#efe9dc);color:#1a1206}.extras{color:#e8d2a0}.extras i{color:#f0c060}.venue small{color:#c9bca3}
.qr{box-shadow:0 0 0 3px #e0b04e,0 8px 24px rgba(0,0,0,.5)}.cta .p{color:#f3cc6e}
.rule{background:linear-gradient(90deg,transparent,#b8862a 20%,#fff1cf 50%,#b8862a 80%,transparent)}"""),
}
jobs = []
for t, d in TH.items():
    svg = LOGO
    for a, b in d['logo'].items(): assert a in svg, a; svg = svg.replace(a, b)
    open(K + f'logo_{t}.svg', 'w').write(svg)
    for n in ('feed', 'poster'):
        (w, h, s), (gx, gy, gw), html = F[n]
        v = f'v_{t}_{n}'
        html = html.replace(f'{n}_bg.png', f'{v}_bg.png').replace(f'{n}_fg.png', f'{v}_fg.png').replace(f'{n}_front.png', f'{v}_front.png')
        html = html.replace('kwe-logo-winter.svg', f'logo_{t}.svg').replace('</style>', d['css'] + '</style>', 1)
        open(K + v + '.html', 'w').write(html)
        k = 2 if n == 'poster' else 1
        jobs.append(f'{v} {t} {w*k} {h*k} {gx} {gy} {gw} {w} {h} {s}')
# ---------- headline layout (winter colours): title up top, plates under each wrestler
FX = [('Bruiser', 'Jacobs', .159), ('Jack', 'Lumber', .310), ('Archie', 'Cole', .466), ('Kelly', 'Sixx', .624), ('Karl', 'Atlas', .779)]
PLATE = """.plate{position:absolute;transform:translateX(-50%);text-align:center;text-transform:uppercase;line-height:.92}
.plate .f{display:inline-block;font-weight:900;letter-spacing:.14em;padding:.14em .45em .06em .59em;color:#fff;font-size:.5em;margin-bottom:.12em;background:linear-gradient(180deg,#9b5cff,#5a1fc4);border:1.5px solid rgba(255,255,255,.9);box-shadow:0 .1em .4em rgba(20,8,50,.7)}
.plate .l{display:block;text-shadow:0 .05em 0 #2b1560,0 .08em .25em rgba(10,5,30,.95),0 0 .3em rgba(120,60,230,.8);font-weight:900;letter-spacing:.03em;color:#fff}
.plate:after{content:'';display:block;height:.09em;margin:.12em auto 0;width:70%;background:linear-gradient(90deg,transparent,#9b5cff,#7fd6ff,#9b5cff,transparent)}"""
def headline(n, W, H, L):
    gx, gy, gw = L['g']; gh = gw / 2.65; ty = gy + gh * .80 + L['pl'] * .55
    pw = L['pl'] * 2.2
    pl = ''.join(f'<div class="plate" style="left:{min(max(gx + gw * fx, pw), W - pw):.0f}px;top:{ty:.0f}px;font-size:{L["pl"]}px"><span class="f">{a}</span><span class="l">{b}</span></div>\n' for a, b, fx in FX)
    return (HEAD % (W, H)).replace('</style>', PLATE + '</style>') + \
     f'<img class="L" src="{n}_bg.png">\n' + \
     f'<div class="abs center kicker" style="top:{L["k"][0]}px;font-size:{L["k"][1]}px">Knockout Wrestling Entertainment presents</div>\n' + \
     title(*L['t']) + \
     f'<img class="L" src="{n}_fg.png">\n<img class="L" src="{n}_front.png">\n' + pl + \
     f'<div class="abs center" style="top:{L["d"][0]}px;font-size:{L["d"][1]}px"><span class="chip">Sunday 20 December</span>&nbsp;&nbsp;<span class="chip ice">Starts 4pm</span></div>\n' + \
     f'<div class="abs center extras" style="top:{L["e"][0]}px;font-size:{L["e"][1]}px">Christmas raffle<i>✦</i>Meet Santa<i>✦</i>Refreshments</div>\n' + \
     f'<div class="abs" style="left:{L["m"]}px;right:{L["m"]}px;top:{L["r"]}px"><div class="rule"></div></div>\n' + \
     f'<img class="abs logo" src="kwe-logo-winter.svg" style="left:{L["m"]}px;top:{L["b"]}px;width:{L["lw"]}px">\n' + \
     f'<div class="abs center venue" style="top:{L["b"] + 10}px;font-size:{L["v"]}px">Swanmore Village Hall<small>New Road · Southampton · SO32 2PF</small></div>\n' + \
     f'<div class="abs center cta" style="top:{L["c"][0]}px;font-size:{L["c"][1]}px">Tickets from <span class="p">£10</span></div>\n' + \
     f'<div class="abs center url" style="top:{L["u"][0]}px;font-size:{L["u"][1]}px">kweuk.bigcartel.com</div>\n' + \
     f'<div class="abs qr" style="right:{L["m"]}px;top:{L["b"]}px;width:{L["q"]}px"><img src="qr.png"></div>\n' + \
     (f'<div class="abs kicker" style="right:{L["m"]}px;top:{L["b"] + L["q"] + 30}px;width:{L["q"]}px;font-size:16px;text-align:center;letter-spacing:.2em;text-indent:.2em">Scan to book</div>\n' if L.get('scan') else '') + \
     '</div></body></html>'
LAY = {
 'feed': (1080, 1350, 1, dict(k=(80, 18), t=(114, 128), g=(-190, 350, 1460), pl=40, d=(926, 46), e=(1010, 25), r=1058, m=52, b=1084, lw=210, v=27, c=(1172, 40), u=(1226, 22), q=170)),
 'poster': (1240, 1754, 2, dict(k=(98, 22), t=(140, 192), g=(-180, 494, 1700), pl=48, d=(1166, 58), e=(1272, 32), r=1336, m=64, b=1370, lw=280, v=36, c=(1484, 54), u=(1562, 28), q=250, scan=1)),
}
for n, (W, H, s, L) in LAY.items():
    v = f'v_head_{n}'
    open(K + v + '.html', 'w').write(headline(v, W, H, L))
    gx, gy, gw = L['g']
    jobs.append(f'{v} winter {W*s} {H*s} {gx*s} {gy*s} {gw*s} {W} {H} {s}')
open(K + 'vjobs.txt', 'w').write('\n'.join(jobs) + '\n'); print('\n'.join(jobs))
