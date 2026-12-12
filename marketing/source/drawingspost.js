// Site Queue feature post: drawings and RAMS, 1080x1350 (4:5), rendered at 2x. Matches the launch series style.
const { chromium } = require('playwright');
const K = require('./kit');
const OUT = K.ROOT + '/social/launch-series';
const W = 1080, H = 1350;
const CSS = `${K.CSS}
body{width:${W}px;height:${H}px;background:#1F1F1F;color:#F4F5F1}
.top{position:absolute;left:0;right:0;top:70px;display:flex;flex-direction:column;align-items:center;text-align:center}
.top .tile{width:96px;box-shadow:none;outline:1.5px solid rgba(255,255,255,.16)}
.h{font-family:'Barlow Condensed';font-weight:800;font-size:108px;line-height:.93;letter-spacing:-.5px;margin-top:36px;text-wrap:balance}
.s{font-size:30px;line-height:1.38;font-weight:500;max-width:740px;margin-top:26px;color:#AEB3AB;text-wrap:balance}
.glow{position:absolute;left:50%;transform:translateX(-50%);border-radius:50%;filter:blur(60px);opacity:.5}
`;
const lock = `<div style="display:flex;align-items:center;gap:18px"><img class="tile" src="${K.LOGO}" alt="Site Queue logo"><span class="d" style="font-size:54px">Site Queue</span></div>`;
const w = 560, top = 640;
const html = `<body>
  <div class="top">${lock}
    <div class="h">Always the<br>latest drawing.</div>
    <div class="s">Upload a new revision and everyone on site has it in seconds. Drawings and RAMS, in one place, on every phone.</div></div>
  <div class="glow" style="top:${top + 120}px;width:${w * 1.3}px;height:${w * 1.3}px;background:rgba(128,216,59,.22)"></div>
  ${K.phone((W - w) / 2, top, w, K.phoneDrawings())}
  </body>`;
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  await p.setContent(`<!doctype html><html><head><style>${CSS}</style></head>${html}</html>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  const qa = await p.evaluate(() => { const t = document.querySelector('.top').getBoundingClientRect(), ph = document.querySelector('.phone').getBoundingClientRect(); return t.bottom > ph.top - 30 ? 'text-into-phone ' + Math.round(t.bottom) + '>' + Math.round(ph.top) : 'ok'; });
  await p.screenshot({ path: `${OUT}/site-queue-06-drawings.png` });
  console.log(qa); await b.close();
})();
