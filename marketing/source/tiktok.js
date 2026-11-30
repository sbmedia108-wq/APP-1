// Site Queue TikTok (1080x1920, ~25s): caption-led, hook first, safe zones respected. Deterministic frame render + ffmpeg.
const { chromium } = require('playwright');
const fs = require('fs');
const { execSync } = require('child_process');
const K = require('./kit');

const W = 1080, H = 1920, FPS = 30;
const SC = '/tmp/claude-0/-home-user-APP-1/60ebac03-fad6-5156-a5c9-2f31bd489645/scratchpad';
const FR = SC + '/frames-tiktok';
const OUT = K.ROOT + '/video/site-queue-tiktok-1.mp4';
fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });

// Scene timings (seconds)
const T = { hook: 0, fam: 3.2, built: 9.6, queue: 11.8, ind: 15.6, aid: 19.0, whole: 22.2, end: 25.4 };
const DUR = 30.0;
// TikTok safe area: keep text inside x 60–960, y 220–1500 (right rail and bottom caption area stay clear)
const L = 72, TW = 860;

const olds = ['Radio calls', 'Six WhatsApp groups', 'Paper induction forms', 'Shouting across site'];
const html = `<!doctype html><html><head><style>${K.CSS}
body{width:${W}px;height:${H}px;background:#1F1F1F;overflow:hidden}
.sc{position:absolute;inset:0;opacity:0}
.it{position:absolute;opacity:0}
.big{font-family:'Barlow Condensed';font-weight:800;line-height:.92;letter-spacing:-.5px;text-wrap:balance}
.strike{position:absolute;left:-6px;right:auto;top:52%;height:11px;background:#80D83B;width:0;border-radius:4px}
.tag{display:inline-block;background:#80D83B;color:#1F1F1F;border-radius:16px;padding:10px 22px;font-weight:800;font-family:'Barlow Condensed';font-size:52px}
</style></head><body>
<!-- hook -->
<div class="sc on-char" id="s-hook">
  <div class="it big" id="hk1" style="left:${L}px;top:330px;width:${TW}px;font-size:118px">POV: you've been waiting for the forklift for…</div>
  <div class="it big" id="hk2" style="left:${L}px;top:900px;font-size:250px;color:#80D83B;font-variant-numeric:tabular-nums">00:00</div>
  <div class="it" id="hk3" style="left:${L + 6}px;top:1180px;font-size:44px;font-weight:600;color:#B7BCB4">and nobody knows where it is</div>
</div>
<!-- sound familiar -->
<div class="sc on-char" id="s-fam">
  <div class="it big" id="fm0" style="left:${L}px;top:330px;width:${TW}px;font-size:120px">Sound familiar?</div>
  ${olds.map((o, i) => `<div class="it" id="fm${i + 1}" style="left:${L}px;top:${620 + i * 200}px;font-size:88px;font-weight:700;color:#E4E6E1"><span style="position:relative;display:inline-block">${o}<span class="strike" id="st${i}"></span></span></div>`).join('')}
</div>
<!-- built -->
<div class="sc on-lime" id="s-built">
  <div class="it big" id="bl" style="left:${L}px;top:640px;width:${TW}px;font-size:190px">So we built an app for it.</div>
</div>
${[['queue', 'Book the forklift.', 'See your place in the queue.', K.phoneQueue(), 'on-con'],
   ['ind', 'Do your induction', 'before you even get to site.', K.phoneInduction(), 'on-char'],
   ['aid', 'First aid?', 'One tap. They know exactly where you are.', K.phoneAlert(), 'on-con'],
   ['whole', 'The whole site.', 'One app.', K.phoneHome(), 'on-lime']].map(([id, h, s, scr, cls]) => `
<div class="sc ${cls}" id="s-${id}">
  ${cls === 'on-con' ? K.sitePlan(W, H) : ''}
  <div class="it big" id="${id}h" style="left:${L}px;top:250px;width:${TW}px;font-size:124px">${h}</div>
  <div class="it" id="${id}s" style="left:${L + 4}px;top:${h.length > 14 ? 500 : 400}px;width:${TW}px;font-size:52px;line-height:1.2;font-weight:700;color:${cls === 'on-char' ? '#B7BCB4' : cls === 'on-lime' ? '#24470F' : '#545A52'};text-wrap:balance">${s}</div>
  <div class="it" id="${id}p" style="left:${(W - 620) / 2}px;top:700px">${K.phone(0, 0, 620, scr)}</div>
</div>`).join('')}
<!-- end card -->
<div class="sc on-char" id="s-end">
  <div class="it" id="e1" style="left:${L}px;top:330px;display:flex;align-items:center;gap:26px"><img class="tile" src="${K.LOGO}" style="width:150px"><span class="big" style="font-size:96px">Site Queue</span></div>
  <div class="it big" id="e2" style="left:${L}px;top:620px;width:${TW}px;font-size:132px">Free for the lads on site.</div>
  <div class="it" id="e3" style="left:${L}px;top:1010px"><span class="tag">Launching 2027</span></div>
  <div class="it big" id="e4" style="left:${L}px;top:1150px;font-size:110px;color:#80D83B">Follow for launch</div>
  <div class="it" id="e5" style="left:${L + 4}px;top:1300px;font-size:54px;font-weight:700;color:#E4E6E1">sitequeue.uk</div>
</div>
<script>
const $ = id => document.getElementById(id);
const e3 = x => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
function show(id, t, a, b, o = {}) { const el = $(id), f = o.f || .3; let op = 0, k = 0;
  if (t >= a && t <= b) { const i = e3((t - a) / f), u = e3((b - t) / .2); op = Math.min(i, u); k = i; }
  el.style.opacity = op; el.style.transform = 'translate(' + ((o.dx || 0) * (1 - k)) + 'px,' + ((o.dy ?? 50) * (1 - k)) + 'px) scale(' + (1 - (o.s || 0) * (1 - k)) + ')'; }
function scene(id, t, a, b) { $(id).style.opacity = (t >= a && t < b) ? 1 : 0; }
window.render = t => { const T = __T__;
  scene('s-hook', t, T.hook, T.fam); scene('s-fam', t, T.fam, T.built); scene('s-built', t, T.built, T.queue);
  scene('s-queue', t, T.queue, T.ind); scene('s-ind', t, T.ind, T.aid); scene('s-aid', t, T.aid, T.whole); scene('s-whole', t, T.whole, T.end); scene('s-end', t, T.end, 99);
  show('hk1', t, 0, T.fam, { f: .2 }); show('hk2', t, .5, T.fam, { s: .1 }); show('hk3', t, 1.6, T.fam);
  // timer races from 0 to ~47 minutes during the hook
  const secs = Math.floor(Math.min(1, Math.max(0, (t - .5) / 2.4)) ** 1.6 * 2830); $('hk2').textContent = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');
  show('fm0', t, T.fam, T.built, { f: .2 });
  // one line at a time: it lands, sits, gets struck, then the next arrives
  for (let i = 0; i < 4; i++) { const a = T.fam + .8 + i * 1.3; show('fm' + (i + 1), t, a, T.built, { dy: 40, f: .3 }); $('st' + i).style.width = (t < a + .75 ? 0 : 100 * e3((t - (a + .75)) / .4) + 2) + '%'; }
  show('bl', t, T.built, T.queue, { s: .08, dy: 0, f: .25 });
  for (const [id, a, b] of [['queue', T.queue, T.ind], ['ind', T.ind, T.aid], ['aid', T.aid, T.whole], ['whole', T.whole, T.end]]) {
    show(id + 'h', t, a, b, { f: .25 }); show(id + 's', t, a + .35, b, { f: .25 }); show(id + 'p', t, a + .15, b, { dy: 220, f: .45 }); }
  show('e1', t, T.end, 99, { s: .15 }); show('e2', t, T.end + .4, 99); show('e3', t, T.end + 1.1, 99); show('e4', t, T.end + 1.6, 99); show('e5', t, T.end + 2.1, 99);
};
render(0);
</script></body></html>`.replace('__T__', JSON.stringify(T));

(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
  await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const N = Math.ceil(FPS * DUR);
  for (let f = 0; f < N; f++) { await p.evaluate(t => window.render(t), f / FPS); await p.screenshot({ path: `${FR}/${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
  await b.close();
  const A = SC + '/audio-tiktok'; fs.mkdirSync(A, { recursive: true });
  execSync(`python3 ${__dirname}/music.py ${A}/music.wav ${DUR} ${T.built} ${T.built} ${T.queue} ${T.end} ${T.end}`);
  execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i ${FR}/%04d.jpg -i ${A}/music.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5 -shortest -movflags +faststart ${OUT}`);
  for (const t of [4.4, 5.4, 6.7, 8.0, 9.2, 10.5]) execSync(`ffmpeg -y -loglevel error -ss ${t} -i ${OUT} -frames:v 1 -vf scale=360:-1 ${SC}/shots/tt-${String(t).padStart(4, '0')}.jpg`);
  fs.rmSync(FR, { recursive: true, force: true });
  console.log('wrote', OUT, fs.statSync(OUT).size);
})();
