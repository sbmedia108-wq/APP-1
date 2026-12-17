// Site Queue drawings post, creative version: a coffee-stained paper drawing stamped SUPERSEDED, with the phone showing Rev C. 1080x1350 at 2x.
const { chromium } = require('playwright');
const K = require('./kit');
const OUT = K.ROOT + '/social/launch-series';
const W = 1080, H = 1350;

// Floor plan linework for the paper sheet (viewBox 0 0 860 600)
const plan = `<svg viewBox="0 0 860 600" width="860" height="600" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0">
  <defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#2B4A6B" stroke-opacity=".07"/></pattern></defs>
  <rect x="18" y="18" width="824" height="564" fill="url(#g)" stroke="#2B4A6B" stroke-width="2"/>
  <g fill="none" stroke="#24384F" stroke-linecap="square">
    <rect x="70" y="80" width="470" height="360" stroke-width="9"/>
    <path d="M300 80V250M70 250H200M240 250H420M420 250V440M300 250V300M300 340V440" stroke-width="5"/>
    <path d="M200 250A40 40 0 0 1 240 250M300 300A40 40 0 0 0 300 340" stroke-width="1.5"/>
    <path d="M200 250L232 226M300 300L326 330" stroke-width="2"/>
    <path d="M130 80V68M190 80V68M360 80V68M460 80V68" stroke-width="3"/>
    <path d="M110 440h70M330 440h60" stroke-width="12" stroke="#F3EEDF"/><path d="M110 436h70M110 444h70M330 436h60M330 444h60" stroke-width="1.5"/>
    <path d="M70 490H540M70 482v16M540 482v16" stroke-width="1.5"/>
    <path d="M590 80V440M582 80h16M582 440h16" stroke-width="1.5"/>
    <path d="M90 270l40 40M90 310l40-40M440 270h80v60h-80z" stroke-width="1.5" stroke-opacity=".7"/>
  </g>
  <g font-family="Barlow" font-weight="600" fill="#24384F" font-size="15">
    <text x="130" y="170">LOUNGE</text><text x="355" y="170">KITCHEN / DINING</text><text x="96" y="360">HALL</text><text x="340" y="400">W/C</text><text x="440" y="360">UTILITY</text>
    <text x="278" y="512" font-size="13">9,450</text><text x="602" y="266" font-size="13" transform="rotate(90 602 266)">7,200</text>
  </g>
  <g transform="translate(600 34)" font-family="Barlow" fill="#24384F">
    <rect width="226" height="114" fill="#F7F3E6" stroke="#2B4A6B" stroke-width="2"/>
    <path d="M0 40H226M0 78H226M120 78V114" stroke="#2B4A6B" stroke-width="1.5"/>
    <text x="12" y="27" font-size="17" font-weight="700">A-102 GROUND FLOOR</text>
    <text x="12" y="64" font-size="13" font-weight="500">Plots 21-30 · Scale 1:50</text>
    <text x="12" y="102" font-size="13" font-weight="500">Dwg A-102</text>
    <text x="132" y="102" font-size="22" font-weight="700">REV A</text>
  </g>
</svg>`;

const CSS = `${K.CSS}
body{width:${W}px;height:${H}px;background:#1C1E1B;color:#F4F5F1;overflow:hidden}
.bg{position:absolute;inset:0;background:radial-gradient(900px 700px at 30% 62%,rgba(128,216,59,.10),transparent 70%),radial-gradient(700px 600px at 85% 95%,rgba(128,216,59,.16),transparent 70%)}
.h{position:absolute;left:72px;top:84px;font-family:'Barlow Condensed';font-weight:800;font-size:128px;line-height:.9;letter-spacing:-.5px}
.h .old{color:#E5484D;position:relative;white-space:nowrap}
.s{position:absolute;left:76px;top:330px;width:620px;font-size:31px;line-height:1.36;font-weight:500;color:#AEB3AB}
.s b{color:#F4F5F1;font-weight:600}
.sheet{position:absolute;left:-40px;top:470px;width:860px;height:600px;background:#F3EEDF;border-radius:3px;transform:rotate(-6deg);
  box-shadow:0 40px 80px rgba(0,0,0,.55),0 8px 20px rgba(0,0,0,.35);overflow:hidden}
.sheet:after{content:"";position:absolute;inset:0;background:
  linear-gradient(90deg,transparent 49.6%,rgba(0,0,0,.07) 50%,rgba(255,255,255,.35) 50.4%,transparent 51%),
  linear-gradient(0deg,transparent 49.4%,rgba(0,0,0,.06) 50%,rgba(255,255,255,.3) 50.6%,transparent 51.2%),
  radial-gradient(120% 90% at 50% 40%,transparent 60%,rgba(120,90,40,.18))}
.ring{position:absolute;border-radius:50%;border:9px solid rgba(132,88,40,.22);filter:blur(.6px)}
.stamp{position:absolute;left:150px;top:205px;transform:rotate(-14deg);border:9px solid #D6343A;color:#D6343A;border-radius:14px;
  padding:6px 30px 2px;font-family:'Barlow Condensed';font-weight:800;font-size:112px;letter-spacing:5px;opacity:.86;mix-blend-mode:multiply;
  -webkit-mask-image:radial-gradient(circle at 30% 40%,#000 55%,rgba(0,0,0,.65) 75%,#000 90%)}
.stamp small{display:block;font-size:26px;letter-spacing:3px;text-align:center;margin-top:-10px;padding-bottom:8px}
.lock{position:absolute;left:72px;bottom:62px;display:flex;align-items:center;gap:16px}
.lock .tile{width:74px;box-shadow:none;outline:1.5px solid rgba(255,255,255,.16)}
.lock .url{font-size:26px;font-weight:600;color:#AEB3AB}
.tag{position:absolute;right:64px;top:612px;background:#80D83B;color:#1F1F1F;font-weight:700;font-size:26px;padding:12px 22px;border-radius:999px;
  transform:rotate(5deg);box-shadow:0 10px 30px rgba(0,0,0,.4)}
`;

const html = `<body><div class="bg"></div>
  <div class="h">Still building<br>off <span class="old">Rev A?</span></div>
  <div class="s">With Site Queue, <b>the new revision is on every phone on site</b> the second it's issued.</div>
  <div class="sheet">${plan}
    <div class="ring" style="left:40px;top:430px;width:170px;height:170px"></div>
    <div class="ring" style="left:78px;top:455px;width:150px;height:150px;border-width:4px;opacity:.7"></div>
    <div class="stamp">SUPERSEDED<small>DO NOT BUILD FROM</small></div>
  </div>
  ${K.phone(640, 700, 400, K.phoneDrawings(), 'rotate(7deg)')}
  <div class="tag">Rev C · issued 07:58</div>
  <div class="lock"><img class="tile" src="${K.LOGO}" alt="Site Queue logo"><div><div class="d" style="font-size:40px;line-height:1">Site Queue</div><div class="url">sitequeue.uk</div></div></div>
</body>`;

(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  await p.setContent(`<!doctype html><html><head><style>${CSS}</style></head>${html}</html>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  await p.screenshot({ path: process.argv[2] || `${OUT}/site-queue-06-drawings-v2.png` });
  await b.close();
})();
