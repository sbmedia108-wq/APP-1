"""Writes the five format HTML files and prints the scene.py calls (layer placement)."""
K = '/tmp/claude-0/s/014316874707/scratchpad/kwe/'
NAMES = 'Bruiser Jacobs<i>◆</i>Jack Lumber<i>◆</i>Archie Cole<i>◆</i>Kelly Sixx<i>◆</i>Karl Atlas'
HEAD = '<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="common.css"><style>.c{width:%dpx;height:%dpx}</style></head><body><div class="c">\n'
def title(top, size, left=None):
    pos = f'left:{left}px;' if left is not None else ''
    cls = 'abs title' if left is not None else 'abs center title'
    return (f'<div class="{cls}" style="{pos}top:{top}px;font-size:{size}px"><span class="w"><span class="cap"></span><span class="t">Winter</span></span><br>'
            f'<span class="w"><span class="t">Wonderslam</span></span></div>\n')
def layers(n, mid=''):
    return f'<img class="L" src="{n}_bg.png">\n{mid}<img class="L" src="{n}_fg.png">\n'
F = {}
# ---------- feed 1080x1350
F['feed'] = ((1080, 1350, 1), (-110, 262, 1340), HEAD % (1080, 1350) + layers('feed',
 '<div class="abs center kicker" style="top:84px;font-size:19px">The return of <b>Knockout Wrestling Entertainment</b></div>\n') +
 '<img class="abs logo" src="kwe-logo-winter.svg" style="left:50%;top:110px;width:230px;margin-left:-115px">\n<img class="L" src="feed_front.png">\n' +
 title(680, 150) +
 f'<div class="abs center names" style="top:952px;font-size:25px">{NAMES}</div>\n'
 '<div class="abs center" style="top:998px;font-size:42px"><span class="chip">Sun 20 Dec</span>&nbsp;&nbsp;<span class="chip ice">Starts 4pm</span></div>\n'
 '<div class="abs center extras" style="top:1074px;font-size:25px">Christmas raffle<i>✦</i>Meet Santa<i>✦</i>Refreshments</div>\n'
 '<div class="abs" style="left:56px;right:240px;top:1126px"><div class="rule"></div></div>\n'
 '<div class="abs venue" style="left:56px;top:1148px;font-size:28px">Swanmore Village Hall<small>New Road · Southampton · SO32 2PF</small></div>\n'
 '<div class="abs cta" style="left:56px;top:1222px;font-size:36px">Tickets from <span class="p">£10</span></div>\n'
 '<div class="abs url" style="left:56px;top:1270px;font-size:24px">kweuk.bigcartel.com</div>\n'
 '<div class="abs qr" style="right:52px;top:1138px;width:160px"><img src="qr.png"></div>\n</div></body></html>')
# ---------- poster A4 1240x1754 css (rendered at 2x)
F['poster'] = ((1240, 1754, 2), (-240, 680, 3040), HEAD % (1240, 1754) + layers('poster',
 '<div class="abs center kicker" style="top:102px;font-size:23px">The return of <b>Knockout Wrestling Entertainment</b></div>\n') +
 '<img class="abs logo" src="kwe-logo-winter.svg" style="left:50%;top:136px;width:300px;margin-left:-150px">\n<img class="L" src="poster_front.png">\n' +
 title(812, 196) +
 f'<div class="abs center names" style="top:1166px;font-size:29px">{NAMES}</div>\n'
 '<div class="abs center" style="top:1222px;font-size:54px"><span class="chip">Sunday 20 December</span>&nbsp;&nbsp;<span class="chip ice">Starts 4pm</span></div>\n'
 '<div class="abs center extras" style="top:1318px;font-size:32px">Christmas raffle<i>✦</i>Meet Santa<i>✦</i>Refreshments</div>\n'
 '<div class="abs" style="left:64px;right:330px;top:1380px"><div class="rule"></div></div>\n'
 '<div class="abs venue" style="left:64px;top:1406px;font-size:36px">Swanmore Village Hall<small>New Road · Southampton · SO32 2PF</small></div>\n'
 '<div class="abs cta" style="left:64px;top:1498px;font-size:50px">Tickets from <span class="p">£10</span></div>\n'
 '<div class="abs url" style="left:64px;top:1566px;font-size:29px">kweuk.bigcartel.com <span style="color:#bdb3d9;letter-spacing:.14em;font-size:.8em">&nbsp;or scan the QR code</span></div>\n'
 '<div class="abs qr" style="right:64px;top:1396px;width:240px"><img src="qr.png"></div>\n'
 '<div class="abs kicker" style="right:64px;top:1650px;width:240px;font-size:17px;text-align:center;letter-spacing:.24em;text-indent:.24em">Scan to book</div>\n</div></body></html>')
# ---------- story 1080x1920
F['story'] = ((1080, 1920, 1), (-120, 470, 1380), HEAD % (1080, 1920) + layers('story',
 '<div class="abs center kicker" style="top:214px;font-size:20px">The return of <b>Knockout Wrestling Entertainment</b></div>\n') +
 '<img class="abs logo" src="kwe-logo-winter.svg" style="left:50%;top:244px;width:250px;margin-left:-125px">\n<img class="L" src="story_front.png">\n' +
 title(900, 168) +
 f'<div class="abs center names" style="top:1206px;font-size:25px">{NAMES}</div>\n'
 '<div class="abs center" style="top:1256px;font-size:50px"><span class="chip">Sun 20 Dec</span>&nbsp;&nbsp;<span class="chip ice">Starts 4pm</span></div>\n'
 '<div class="abs center extras" style="top:1346px;font-size:29px">Christmas raffle<i>✦</i>Meet Santa<i>✦</i>Refreshments</div>\n'
 '<div class="abs" style="left:120px;right:120px;top:1406px"><div class="rule"></div></div>\n'
 '<div class="abs center venue" style="top:1430px;font-size:32px">Swanmore Village Hall<small>New Road · Southampton · SO32 2PF</small></div>\n'
 '<div class="abs center cta" style="top:1526px;font-size:54px">Tickets from <span class="p">£10</span></div>\n'
 '<div class="abs center url" style="top:1600px;font-size:31px">kweuk.bigcartel.com</div>\n</div></body></html>')
# ---------- facebook cover 1920x1005
F['cover'] = ((1920, 1005, 1), (730, 180, 1450), HEAD % (1920, 1005) + layers('cover') +
 '<img class="L" src="cover_front.png">\n'
 '<div class="abs" style="left:0;top:0;bottom:0;width:900px;background:linear-gradient(90deg,rgba(8,6,20,.7),rgba(8,6,20,.45) 70%,rgba(8,6,20,0));-webkit-mask:linear-gradient(180deg,transparent 0,#000 150px,#000 590px,transparent 640px)"></div>\n'
 '<div class="abs kicker" style="left:110px;top:112px;font-size:21px;text-indent:0">The return of <b>Knockout Wrestling Entertainment</b></div>\n'
 '<img class="abs logo" src="kwe-logo-winter.svg" style="left:110px;top:150px;width:200px">\n' +
 title(300, 118, left=110) +
 '<div class="abs" style="left:110px;top:522px;font-size:40px"><span class="chip">Sun 20 Dec</span>&nbsp;&nbsp;<span class="chip ice">Starts 4pm</span></div>\n'
 '<div class="abs venue" style="left:110px;top:690px;font-size:28px">Swanmore Village Hall<small>New Road · Southampton · SO32 2PF</small></div>\n'
 '<div class="abs cta" style="left:110px;top:772px;font-size:38px">Tickets from <span class="p">£10</span> <span class="url" style="font-size:25px;margin-left:14px">kweuk.bigcartel.com</span></div>\n'
 '<div class="abs extras" style="left:110px;top:840px;font-size:24px">Christmas raffle<i>✦</i>Meet Santa<i>✦</i>Refreshments</div>\n'
 f'<div class="abs names" style="left:930px;right:40px;top:900px;font-size:24px;text-align:center">{NAMES}</div>\n</div></body></html>')
# ---------- square 1080x1080
F['square'] = ((1080, 1080, 1), (-130, 200, 1360), HEAD % (1080, 1080) + layers('square') +
 '<img class="L" src="square_front.png">\n'
 '<img class="abs logo" src="kwe-logo-winter.svg" style="left:34px;top:84px;width:170px">\n'
 '<div class="abs" style="right:40px;top:88px;text-align:right"><div class="chip" style="font-size:52px">This Sunday</div><br>'
 '<div class="chip ice" style="font-size:34px;margin-top:12px">4pm · Swanmore</div></div>\n' +
 title(624, 112) +
 f'<div class="abs center names" style="top:826px;font-size:21px">{NAMES}</div>\n'
 '<div class="abs center extras" style="top:868px;font-size:22px">Christmas raffle<i>✦</i>Meet Santa<i>✦</i>Refreshments</div>\n'
 '<div class="abs center cta" style="top:912px;font-size:36px">Tickets from <span class="p">£10</span> <span class="url" style="font-size:24px;margin-left:12px">kweuk.bigcartel.com</span></div>\n'
 '<div class="abs center venue" style="top:972px;font-size:19px">Swanmore Village Hall · New Road · Southampton · SO32 2PF</div>\n</div></body></html>')
import sys
for n, ((w, h, s), (gx, gy, gw), html) in F.items():
    open(K + n + '.html', 'w').write(html)
    k = 2 if n == 'poster' else 1
    print(f'{n} {w * k} {h * k} {gx} {gy} {gw} {w} {h} {s}')
