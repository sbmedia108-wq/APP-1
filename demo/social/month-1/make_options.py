import os, sys
OUT = sys.argv[1]
KEYS = {'red':0,'green':1,'yellow':2,'blue':3}
def page(name, field, key, sub, css, body):
    k = ''.join('<i class="on"></i>' if i == KEYS[key] else '<i></i>' for i in range(4))
    html = f'''<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><link rel="stylesheet" href="common.css">
<style>
{css}
</style></head><body>
<section id="post" class="{field}">
{body}
  <div class="sig"><div class="mark"><div class="tile"></div><div><b>Ask Mavis</b><span>{sub}</span></div></div><div class="keys">{k}</div></div>
</section></body></html>
'''
    open(os.path.join(OUT, name + '.html'), 'w').write(html)

SUB = 'Free tech help, coming soon to Android'
def say(top, text, size=31):
    return f'  <div class="say chk" style="left:var(--m); top:{top}px; width:920px"><div class="tile"></div><div class="bub" style="flex:1; font-size:{size}px">{text}</div></div>'

GLOBE = '<svg viewBox="0 0 24 24" fill="none" stroke="#5b6b88" stroke-width="2"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19"/></svg>'
BAR_CSS = '''.bar { position:absolute; left:var(--m); right:var(--m); display:flex; align-items:center; gap:26px; padding:0 44px; background:#fff; border-radius:999px; color:var(--ink);
  box-shadow: inset 0 0 0 3px rgba(16,42,86,.08), 0 10px 0 rgba(16,42,86,.14), 0 26px 44px rgba(0,0,0,.28); }
.bar svg { width:56px; height:56px; flex:none; }'''

# 1. Read the address twice (yellow)
page('opt-01-read-the-address', 'f-yellow', 'yellow', SUB, BAR_CSS + '''
.bar { top:420px; height:200px; }
.url { font-size:68px; font-weight:600; letter-spacing:-1px; white-space:nowrap; }
.bad { position:relative; color:var(--red); font-weight:800; }
.bad { background:rgba(200,16,46,.14); border-radius:12px; padding:0 8px; margin:0 2px; box-shadow: inset 0 -7px 0 var(--red); }
.note { position:absolute; left:var(--m); top:680px; display:inline-flex; align-items:center; gap:16px; background:var(--red); color:#fff; font-weight:800; font-size:32px; padding:16px 30px 16px 18px; border-radius:999px; box-shadow:0 7px 0 #8a0a1f, 0 16px 26px rgba(0,0,0,.25); }
.note i { font-style:normal; width:46px; height:46px; border-radius:50%; background:#fff; color:var(--red); display:grid; place-items:center; font-size:30px; }''',
'''  <h1>Shopping online? Read the address&nbsp;twice.</h1>
  <div class="bar chk">''' + GLOBE + '''<span class="url">cosykn<span class="bad">1</span>ts-sale.co</span></div>
  <div class="note chk"><i>!</i>A number 1 where the i should&nbsp;be</div>
''' + say(900, 'Not sure about a shop? <b>Ask me</b> and we&rsquo;ll check it&nbsp;together.'))

# 2. Four steps (blue)
page('opt-02-four-steps', 'f-blue', 'blue', SUB, '''
.row { position:absolute; left:var(--m); right:var(--m); top:470px; display:flex; justify-content:space-between; }
.st { width:200px; display:flex; flex-direction:column; align-items:center; gap:30px; }
.st .btn { width:190px; height:190px; display:grid; place-items:center; color:#fff; font-weight:800; font-size:96px; text-shadow:0 3px 6px rgba(0,0,0,.25); }
.st span { font-size:36px; font-weight:800; }''',
'''  <h1>Your first online shop? It&rsquo;s four&nbsp;steps.</h1>
  <div class="row chk">
    <div class="st"><div class="btn" style="background:#E0233F">1</div><span>Search</span></div>
    <div class="st"><div class="btn" style="background:#19A35A">2</div><span>Basket</span></div>
    <div class="st"><div class="btn" style="background:#FFC72C; color:var(--ink); text-shadow:none">3</div><span>Checkout</span></div>
    <div class="st"><div class="btn" style="background:#3B7BE0">4</div><span>Pay</span></div>
  </div>
''' + say(900, 'Say <b>&ldquo;help me buy something online&rdquo;</b> and I&rsquo;ll take you through each step, out&nbsp;loud.'))

# 3. The stat, typographic (ink)
page('opt-03-sixteen-to-sixty-five', 'f-ink', 'blue', SUB, '''
.kicker { color:#FFC72C; } .kicker i { background:#FFC72C; }
.nums { position:absolute; left:var(--m); right:var(--m); top:200px; display:flex; align-items:flex-end; gap:34px; }
.from { font-size:130px; font-weight:800; letter-spacing:-5px; line-height:.8; color:rgba(255,255,255,.5); margin-bottom:12px; }
.nums svg { width:96px; height:70px; margin-bottom:34px; flex:none; }
.to { font-size:224px; font-weight:800; letter-spacing:-10px; line-height:.8; color:#FFC72C; }
.lead { top:500px; right:var(--m); font-size:40px; line-height:1.28; }
.src { position:absolute; left:var(--m); right:var(--m); top:680px; font-size:23px; color:#b8c6e0; line-height:1.35; }''',
'''  <div class="kicker"><i></i>The size of it</div>
  <div class="nums chk"><span class="from">16%</span><svg viewBox="0 0 110 80" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 40h92M70 12l28 28-28 28"/></svg><span class="to">65%</span></div>
  <div class="lead chk">People aged 65 and over in Great Britain who shopped online in the past year. <b>16% in 2008. 65% in&nbsp;2020.</b></div>
  <div class="src chk">Source: ONS, Internet access: households and individuals, Great Britain,&nbsp;2020.</div>
''' + say(880, 'New to it? <b>Ask me</b> and I&rsquo;ll take you through it, one step at a&nbsp;time.'))

# 4. Bank transfer (red)
page('opt-04-no-bank-transfer', 'f-red', 'red', 'Scam Watch, every Tuesday', '''
.card { position:absolute; left:var(--m); right:var(--m); top:420px; background:#fff; color:var(--ink); border-radius:34px; padding:30px 44px 20px; box-shadow:0 12px 0 #8a0a1f, 0 30px 50px rgba(0,0,0,.3); }
.card h2 { font-size:28px; font-weight:800; letter-spacing:1.5px; text-transform:uppercase; color:#5b6b88; margin-bottom:6px; }
.r { display:flex; align-items:center; gap:24px; height:96px; font-size:46px; font-weight:800; border-top:3px solid #eef1f6; }
.r:first-of-type { border-top:0; }
.r i { font-style:normal; flex:none; width:60px; height:60px; border-radius:50%; display:grid; place-items:center; color:#fff; font-size:34px; }
.ok i { background:var(--green); }
.no { color:var(--red); } .no i { background:var(--red); } .no s { text-decoration-thickness:5px; }''',
'''  <h1>A shop wants a bank transfer? Don&rsquo;t&nbsp;pay.</h1>
  <div class="card chk"><h2>How would you like to pay?</h2>
    <div class="r ok"><i>&#10003;</i>Card</div>
    <div class="r ok"><i>&#10003;</i>PayPal</div>
    <div class="r no"><i>&#10005;</i><s>Bank transfer</s></div>
  </div>
''' + say(920, 'Card or PayPal protects you better. <b>Never pay a shop by bank&nbsp;transfer.</b>'))

# 5. Where's my parcel (green)
page('opt-05-wheres-my-parcel', 'f-green', 'green', SUB, '''
.card { position:absolute; left:var(--m); right:var(--m); top:420px; background:#fff; color:var(--ink); border-radius:34px; padding:26px 44px; box-shadow:0 12px 0 #064a25, 0 30px 50px rgba(0,0,0,.3); }
.r { position:relative; display:flex; align-items:center; gap:28px; height:96px; font-size:38px; font-weight:600; }
.r::before { content:""; position:absolute; left:28px; top:62px; height:68px; width:5px; background:#0B7A3E; }
.r:last-child::before { display:none; }
.r.todo::before, .r.now::before { background:#d5dbe5; }
.r i { font-style:normal; flex:none; width:60px; height:60px; border-radius:50%; display:grid; place-items:center; color:#fff; font-size:32px; background:#0B7A3E; position:relative; z-index:1; }
.r.now i { background:#FFC72C; box-shadow:0 0 0 10px rgba(255,199,44,.3); }
.r.now { font-weight:800; font-size:42px; }
.r.now small { display:block; font-size:26px; font-weight:600; color:#5b6b88; }
.r.todo { color:#9aa5b8; } .r.todo i { background:#fff; box-shadow: inset 0 0 0 5px #d5dbe5; }''',
'''  <h1>Where&rsquo;s my parcel? Check the shop&rsquo;s own&nbsp;app.</h1>
  <div class="card chk">
    <div class="r"><i>&#10003;</i>Ordered</div>
    <div class="r"><i>&#10003;</i>Sent</div>
    <div class="r now"><i></i><div>Out for delivery<small>Arriving today</small></div></div>
    <div class="r todo"><i></i>Delivered</div>
  </div>
''' + say(940, 'A text asking for a <b>delivery fee</b> is usually a scam. Check in the shop&rsquo;s app&nbsp;instead.'))

# 6. Who taught you (ink, feel-good, festive gift tag)
page('opt-06-who-taught-you', 'f-ink', 'yellow', SUB, '''
.tagc { position:absolute; left:150px; top:470px; width:700px; height:330px; transform:rotate(-5deg); }
.gt { position:absolute; inset:0; background:linear-gradient(160deg, #fffaf0, #f3e6cc); color:var(--ink); clip-path: polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%);
  padding:56px 56px 0 150px; filter: drop-shadow(0 20px 30px rgba(0,0,0,.4)); }
.gt .to { font-size:30px; font-weight:800; letter-spacing:2px; text-transform:uppercase; color:#8a6d3b; }
.gt .who { font-size:52px; font-weight:800; line-height:1.08; letter-spacing:-1px; margin-top:12px; }
.gt .ty { font-size:32px; margin-top:20px; }
.hole { position:absolute; left:52px; top:145px; width:40px; height:40px; border-radius:50%; background:#102A56; box-shadow: inset 0 3px 5px rgba(0,0,0,.5), 0 0 0 6px #e8d3a8; }
.str { position:absolute; left:-120px; top:-200px; width:220px; height:400px; overflow:visible; }''',
'''  <h1>Who taught you to shop&nbsp;online?</h1>
  <div class="tagc chk">
    <div class="gt"><div class="to">To</div><div class="who">The person who showed me&nbsp;how</div><div class="ty">Thank you for being so patient.&nbsp;x</div></div>
    <svg class="str" viewBox="0 0 220 400" fill="none"><path d="M192 365 C 140 330, 50 300, 70 190 S 170 60, 130 10" stroke="#C8102E" stroke-width="9" stroke-linecap="round"/></svg>
    <div class="hole"></div>
  </div>
''' + say(930, '<b>Tag them below.</b> They&rsquo;ve earned a mince&nbsp;pie.'))

# 7. Too good to be true (yellow)
page('opt-07-too-good-to-be-true', 'f-yellow', 'yellow', SUB, '''
.price { position:absolute; left:var(--m); top:440px; }
.was { font-size:64px; font-weight:600; color:#7a6a3a; text-decoration:line-through; text-decoration-thickness:6px; text-decoration-color:var(--red); }
.now { font-size:210px; font-weight:800; color:var(--red); letter-spacing:-8px; line-height:.95; margin-top:6px; }
.burst { position:absolute; right:var(--m); top:410px; width:250px; height:250px; display:grid; place-items:center; text-align:center; color:#fff; font-weight:800; transform:rotate(12deg);
  background:var(--ink); clip-path: polygon(50% 0, 61% 12%, 77% 6%, 80% 22%, 96% 27%, 89% 42%, 100% 55%, 87% 64%, 90% 81%, 73% 82%, 64% 97%, 50% 88%, 36% 97%, 27% 82%, 10% 81%, 13% 64%, 0 55%, 11% 42%, 4% 27%, 20% 22%, 23% 6%, 39% 12%); }
.burst div { font-size:62px; line-height:.9; letter-spacing:-2px; }
.burst span { display:block; font-size:24px; letter-spacing:1px; margin-top:6px; }''',
'''  <h1>A &pound;250 coat for &pound;19.99? Check the shop&nbsp;first.</h1>
  <div class="price chk"><div class="was">&pound;250.00</div><div class="now">&pound;19.99</div></div>
  <div class="burst chk"><div>92% OFF<span>TODAY ONLY</span></div></div>
''' + say(860, 'Search the shop&rsquo;s name plus <b>&ldquo;reviews&rdquo;</b> before you buy. Unsure? <b>Ask&nbsp;me.</b>'))

# 8. Just ask (blue, chat)
page('opt-08-just-ask', 'f-blue', 'blue', SUB, '''
.you { position:absolute; right:var(--m); top:450px; max-width:640px; background:#dbe7fb; color:var(--ink); border-radius:34px 34px 8px 34px; padding:26px 34px; font-size:38px; font-weight:600; line-height:1.25;
  box-shadow:0 14px 30px rgba(0,0,0,.25); }
.you small { display:block; font-size:22px; font-weight:800; letter-spacing:1.5px; text-transform:uppercase; color:#1F5FBF; margin-bottom:6px; }
.pill { position:absolute; left:206px; top:950px; background:#FFC72C; color:var(--ink); font-weight:800; font-size:28px; padding:14px 28px; border-radius:999px; box-shadow:0 6px 0 #c99515, 0 14px 24px rgba(0,0,0,.25); }''',
'''  <h1>Never shopped online? Just&nbsp;ask.</h1>
  <div class="you chk"><small>You say</small>&ldquo;How do I buy something online?&rdquo;</div>
''' + say(700, '<small>Mavis</small>Let&rsquo;s do it together. First, open the shop&rsquo;s app or website and search for what you&nbsp;want.', 34) + '''
  <div class="pill chk">Step 1 of 4, read out loud</div>''')

# 9. Free checker (blue)
page('opt-09-free-website-checker', 'f-blue', 'blue', SUB, BAR_CSS + '''
.bar { top:440px; height:170px; padding-right:20px; }
.url { flex:1; font-size:42px; font-weight:600; white-space:nowrap; }
.go { flex:none; background:var(--green); color:#fff; font-weight:800; font-size:32px; padding:28px 36px; border-radius:999px; box-shadow:0 6px 0 #064a25; }
.lead { top:670px; right:var(--m); font-size:34px; line-height:1.3; }''',
'''  <h1>Not sure about a shop? There&rsquo;s a free&nbsp;checker.</h1>
  <div class="bar chk">''' + GLOBE + '''<span class="url">getsafeonline.org/checkawebsite</span></div>
  <div class="lead chk">Type in the shop&rsquo;s address and it tells you what it&nbsp;finds.</div>
''' + say(900, 'Or <b>ask me.</b> I&rsquo;ll go through the other checks with you, step by&nbsp;step.'))

# 10. Add to basket (green)
page('opt-10-add-to-basket', 'f-green', 'green', SUB, '''
.big { position:absolute; left:var(--m); top:460px; display:inline-flex; align-items:center; gap:30px; background:linear-gradient(#ffd34f, #FFC72C 55%, #e9a90c); color:var(--ink); font-weight:800; font-size:66px; letter-spacing:-1px;
  padding:44px 64px 44px 52px; border-radius:999px; box-shadow: inset 0 -10px 16px rgba(150,90,0,.3), inset 0 8px 10px rgba(255,255,255,.55), 0 14px 0 #b07f08, 0 34px 50px rgba(0,0,0,.35); }
.big svg { width:90px; height:90px; }
.lead { top:720px; right:var(--m); font-size:38px; line-height:1.28; }''',
'''  <h1>&ldquo;Add to basket&rdquo; doesn&rsquo;t buy it. Not&nbsp;yet.</h1>
  <div class="big chk"><svg viewBox="0 0 24 24" fill="none" stroke="#102A56" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2.5l2.2 11h10.6L20.5 7H7"/><circle cx="9.5" cy="19.5" r="1.6" fill="#102A56"/><circle cx="17" cy="19.5" r="1.6" fill="#102A56"/></svg>Add to basket</div>
  <div class="lead chk">You only pay when you touch <b>&ldquo;Place order&rdquo;</b> or&nbsp;<b>&ldquo;Pay&rdquo;</b>.</div>
''' + say(920, 'So have a look around. Nothing&rsquo;s spent until you say&nbsp;so.'))
print('ok')
