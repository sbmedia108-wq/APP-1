// Site Queue pricing announcement post for LinkedIn/Facebook, 1080x1350 (4:5), rendered at 2x.
const { chromium } = require('playwright');
const fs = require('fs');
const K = require('./kit');
const OUT = K.ROOT + '/social';
fs.mkdirSync(OUT, { recursive: true });
const W = 1080, H = 1350;

const CSS = `${K.CSS}
body{width:${W}px;height:${H}px;background:#ECEDE8;color:#1F1F1F}
.top{position:absolute;left:0;right:0;top:64px;display:flex;flex-direction:column;align-items:center;text-align:center}
.top .tile{width:88px;box-shadow:none}
.h{font-family:'Barlow Condensed';font-weight:800;font-size:100px;line-height:.93;letter-spacing:-.5px;margin-top:30px;text-wrap:balance}
.s{font-size:28px;line-height:1.38;font-weight:500;max-width:760px;margin-top:20px;color:#545A52;text-wrap:balance}
.rows{position:absolute;left:90px;right:90px;top:560px;display:flex;flex-direction:column;gap:12px}
.row{background:#FBFBF8;border-radius:22px;padding:20px 36px;display:flex;justify-content:space-between;align-items:center}
.row b{font-family:'Barlow Condensed';font-weight:800;font-size:44px;line-height:1}
.row small{display:block;font-size:21px;color:#62675F;font-weight:600;margin-top:4px}
.row .p{font-family:'Barlow Condensed';font-weight:800;font-size:66px;line-height:1}
.row .p span{font-family:Barlow;font-size:20px;font-weight:600;color:#62675F;margin-left:6px;letter-spacing:0}
.offer{position:absolute;left:0;right:0;bottom:0;height:262px;background:#80D83B;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px}
.offer .d{font-size:60px;line-height:1}
.offer div.t{font-size:25px;font-weight:600;color:#24470F}
`;
const lock = `<div style="display:flex;align-items:center;gap:16px"><img class="tile" src="${K.LOGO}" alt="Site Queue logo"><span class="d" style="font-size:50px">Site Queue</span></div>`;
const row = (name, plots, price, from = '') => `<div class="row"><div><b>${name}</b><small>${plots}</small></div><div class="p">${from}${price}<span>/ month</span></div></div>`;

const html = `<body>
  <div class="top">${lock}
    <div class="h">Priced by the size<br>of your site.</div>
    <div class="s">One price per site. Every feature. Unlimited users. Free for every worker on site.</div></div>
  <div class="rows">
    ${row('Minor', '1–9 plots', '£149')}
    ${row('Medium', '10–49 plots', '£249')}
    ${row('Major', '50–199 plots', '£399')}
    ${row('Large-scale', '200 plots and up', '£499', '<span style="font-family:Barlow;font-size:24px;font-weight:700;color:#62675F;margin:0 8px 0 0">from</span>')}
  </div>
  <div class="offer"><div class="d">Early access: 25% off for 6 months</div>
    <div class="t">Sign up before the end of May 2027 at sitequeue.uk</div></div>
  </body>`;

(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  await p.setContent(`<!doctype html><html><head><style>${CSS}</style></head>${html}</html>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
  const qa = await p.evaluate(() => {
    const out = []; const t = document.querySelector('.top').getBoundingClientRect();
    const r = document.querySelector('.rows').getBoundingClientRect(); const o = document.querySelector('.offer').getBoundingClientRect();
    if (t.bottom > r.top - 20) out.push('headline into rows ' + Math.round(t.bottom) + '>' + Math.round(r.top));
    if (r.bottom > o.top - 30) out.push('rows into offer ' + Math.round(r.bottom) + '>' + Math.round(o.top));
    return out; });
  await p.screenshot({ path: `${OUT}/site-queue-pricing.png` });
  console.log(qa.length ? qa.join(' | ') : 'ok');
  await b.close();
})();
