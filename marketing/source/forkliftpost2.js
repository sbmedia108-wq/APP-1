// Site Queue forklift post, creative version: a taped-up cardboard "back in 5 mins" sign, with the phone showing the live queue. 1080x1350 at 2x.
const { chromium } = require('playwright');
const fs = require('fs');
const K = require('./kit');
const OUT = K.ROOT + '/social/launch-series';
const W = 1080, H = 1350;
const MARKER = `@font-face{font-family:'Marker';src:url(data:font/woff2;base64,${fs.readFileSync(__dirname + '/fonts/permanent-marker-latin-400-normal.woff2').toString('base64')}) format('woff2')}`;
const CSS = `${MARKER}${K.CSS}
body{width:${W}px;height:${H}px;background:#1C1E1B;color:#F4F5F1;overflow:hidden}
.bg{position:absolute;inset:0;background:radial-gradient(900px 700px at 30% 62%,rgba(128,216,59,.10),transparent 70%),radial-gradient(700px 600px at 85% 95%,rgba(128,216,59,.16),transparent 70%)}
.h{position:absolute;left:72px;top:84px;font-family:'Barlow Condensed';font-weight:800;font-size:128px;line-height:.9;letter-spacing:-.5px}
.h .old{color:#E5484D;white-space:nowrap}
.s{position:absolute;left:76px;top:330px;width:640px;font-size:31px;line-height:1.36;font-weight:500;color:#AEB3AB}
.s b{color:#F4F5F1;font-weight:600}
.card{position:absolute;left:10px;top:520px;width:720px;height:500px;transform:rotate(-5deg);border-radius:4px 10px 6px 3px;
  background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(0,0,0,.08)),repeating-linear-gradient(90deg,rgba(0,0,0,.035) 0 2px,transparent 2px 9px),#C8A472;
  box-shadow:0 40px 80px rgba(0,0,0,.55),0 8px 20px rgba(0,0,0,.35);clip-path:polygon(0 2%,6% 0,40% 1.5%,72% 0,100% 1%,99% 40%,100% 97%,60% 100%,25% 98.5%,1% 100%,0 60%)}
.card:after{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 45%,transparent 55%,rgba(80,50,20,.25))}
.tape{position:absolute;width:190px;height:58px;background:linear-gradient(180deg,#C9CCC8,#A9ADA8);opacity:.93;box-shadow:0 3px 8px rgba(0,0,0,.3);
  clip-path:polygon(0 8%,4% 0,8% 10%,12% 0,100% 4%,97% 50%,100% 92%,94% 100%,90% 90%,86% 100%,0 96%,3% 50%)}
.m{position:absolute;font-family:'Marker';color:#1E1E1E;line-height:1.02}
.tag{position:absolute;right:64px;top:612px;background:#80D83B;color:#1F1F1F;font-weight:700;font-size:26px;padding:12px 22px;border-radius:999px;
  transform:rotate(5deg);box-shadow:0 10px 30px rgba(0,0,0,.4)}
.lock{position:absolute;left:72px;bottom:62px;display:flex;align-items:center;gap:16px}
.lock .tile{width:74px;box-shadow:none;outline:1.5px solid rgba(255,255,255,.16)}
.lock .url{font-size:26px;font-weight:600;color:#AEB3AB}
`;
const html = `<body><div class="bg"></div>
  <div class="h">Back in<br><span class="old">5 mins?</span></div>
  <div class="s">Book the forklift from your phone and <b>see exactly how long you'll wait.</b> Then crack on with something else.</div>
  <div class="card">
    <div class="m" style="left:60px;top:60px;font-size:104px;transform:rotate(-2deg)">FORKLIFT</div>
    <div class="m" style="left:66px;top:178px;font-size:80px;transform:rotate(-1deg)">BACK IN</div>
    <div class="m" style="left:74px;top:268px;font-size:80px;transform:rotate(-2deg)"><span style="position:relative">5<svg viewBox="0 0 120 120" style="position:absolute;left:-40px;top:-10px;width:128px;height:128px;overflow:visible"><ellipse cx="60" cy="62" rx="50" ry="44" fill="none" stroke="#1E1E1E" stroke-width="5" transform="rotate(-12 60 62)"/></svg></span> MINS</div>
    <div class="m" style="left:70px;top:400px;font-size:36px;color:#2B2B2B;white-space:nowrap;transform:rotate(-3deg)">(said that an hour ago)</div>
  </div>
  <div class="tape" style="left:-14px;top:512px;transform:rotate(-38deg)"></div>
  <div class="tape" style="left:560px;top:470px;transform:rotate(22deg)"></div>
  ${K.phone(640, 700, 400, K.phoneQueue(), 'rotate(7deg)')}
  <div class="tag">You're 3rd · about 25 min</div>
  <div class="lock"><img class="tile" src="${K.LOGO}" alt="Site Queue logo"><div><div class="d" style="font-size:40px;line-height:1">Site Queue</div><div class="url">sitequeue.uk</div></div></div>
</body>`;
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  await p.setContent(`<!doctype html><html><head><style>${CSS}</style></head>${html}</html>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  await p.screenshot({ path: process.argv[2] || `${OUT}/site-queue-02-queue-v2.png` });
  await b.close();
})();
