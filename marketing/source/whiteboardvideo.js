// "Some personal news": the site cabin whiteboard announces its retirement, LinkedIn-style. 1080x1350, 30fps, ~49s.
// usage: node whiteboardvideo.js [stills t1 t2 ...]   (stills only) | node whiteboardvideo.js (full render)
const { chromium } = require('playwright');
const fs = require('fs'); const { execSync } = require('child_process');
const K = require('./kit');
const W = 1080, H = 1350, FPS = 30, DUR = 49.2;
const SC = process.env.SCRATCH || '/tmp/claude-0/s/626930076758/scratchpad';
const OUT = K.ROOT + '/video/site-queue-whiteboard-linkedin.mp4';
const f64 = f => fs.readFileSync(`${__dirname}/fonts/${f}`).toString('base64');

// ---- Voice: slices of the two Fish Audio takes [take, from, to, placed at] ----
const VO = [['a', 0, 1.3, .35], ['a', 2.0, 5.55, 2.05], ['a', 6.38, 8.6, 6.5], ['a', 9.2, 13.15, 9.4], ['a', 13.6, 16.35, 13.95], ['a', 16.95, 19.5, 17.3], ['a', 19.82, 21.02, 20.35],
  ['b', 0, 1.9, 22.7], ['b', 2.95, 9.12, 25.2], ['b', 9.8, 11.5, 32.0], ['b', 12.2, 13.6, 34.5], ['b', 13.78, 15.75, 36.15], ['b', 17.1, 17.6, 39.1], ['b', 17.85, 18.85, 39.95], ['b', 19.4, 20.7, 41.6]];
const words = {
  a: `Some 0 personal .24 news. .72|After 2.08 thirty-one 2.32 years 3.12 in 3.36 construction, 3.52 I'm 4.48 stepping 4.64 down. 5.12|I'm 6.4 the 6.64 whiteboard. 6.72 From 7.52 the 7.68 site 7.76 cabin. 8.08|I've 9.28 been 9.44 the 9.6 forklift 9.68 queue. 10.32|The 10.8 delivery 10.88 list. 11.44 The 11.95 whole 12 programme. 12.4|And 13.68 every 13.92 single 14.24 day, 14.64|someone 15.12 leant 15.6 on 15.84 me. 16|Plots 16.96 twelve 17.28 to 17.68 eighteen? 17.76|Gone. 19.04|Dave's 19.84 sleeve. 20.16`,
  b: `My 0 replacement .08 fits .8 in 1.12 your 1.2 pocket. 1.28|Everyone 2.96 sees 3.44 the 3.76 forklift 3.84 queue. 4.4|The 5.2 right 5.28 drawing. 5.52|Who's 6.4 been 6.64 inducted, 6.72|and 7.6 what's 7.68 turning 7.92 up 8.24 at 8.4 the 8.48 gate. 8.56|And 9.84 Dave 10 can't 10.4 lean 10.72 on 11.04 it. 11.12|It's 12.24 called 12.4 Site 12.64 Queue. 13.12|One 13.84 app, 14.08 for 14.56 the 14.72 whole 14.8 site. 15.12|Me? 17.12|They're 17.92 keeping 18 me 18.32 on. 18.48|For 19.44 the 19.52 tea 19.6 rota. 19.92`,
};
const at = (take, t) => { const s = VO.find(v => v[0] === take && t >= v[1] - .05 && t <= v[2]); return s[3] + t - s[1]; };
const caps = []; for (const tk of ['a', 'b']) for (const line of words[tk].split('|')) { const p = line.split(' '), ws = []; for (let i = 0; i < p.length; i += 2) ws.push([p[i], +at(tk, +p[i + 1]).toFixed(2)]); caps.push(ws); }
const HIDE = [0, 1, caps.length - 5, caps.length - 4]; // lines already written large on screen
const capData = caps.map((ws, i) => ({ ws, a: ws[0][1] - .08, b: Math.min(ws[ws.length - 1][1] + .75, (caps[i + 1] || [[0, 99]])[0][1] - .1), hide: HIDE.includes(i) }));

// ---- Board handwriting: [page, text, x, y, size, colour, start, duration, pen?, font, rot] ----
const BK = '#23272C', BL = '#1D4E9E', RD = '#C6302A', GR = '#1E8447';
const ink = [];
const w = (pg, txt, x, y, s, c, t, d, o = {}) => ink.push({ pg, txt, x, y, s, c, t, d, ...o });
// page 1: the announcement
w(1, 'Some', 70, 90, 170, BK, .15, .4, { pen: 1, r: -2 }); w(1, 'personal', 70, 270, 170, BK, .55, .45, { pen: 1, r: -2 }); w(1, 'news.', 70, 450, 170, BK, 1.02, .45, { pen: 1, r: -2 });
w(1, '31 years in construction.', 78, 720, 60, BL, 2.4, 1.7, { pen: 1, r: -1.5 }); w(1, "I'm stepping down.", 78, 815, 76, RD, 4.45, 1.1, { pen: 1, r: -1.5 });
w(1, '- the whiteboard', 440, 985, 58, BK, 6.6, 1.0, { pen: 1, r: -3 });
// page 2: everything it has been
w(2, 'FORKLIFT', 46, 40, 74, BL, 9.75, .7, { pen: 1 });
['1. Blocks > P16', '2. Trusses > P9', '3. Panels > P3 ??', '4. ask Simon'].forEach((x, i) => w(2, x, 52, 150 + i * 72, 45, BK, 10.3 + i * .16, .35, { k: 1 }));
w(2, 'DELIVERIES', 520, 40, 74, RD, 10.95, .75, { pen: 1 });
['Bricks 08:15', 'Roof ties, Thurs?', 'Skip: RING THEM!', 'Sand (where??)'].forEach((x, i) => w(2, x, 528, 150 + i * 72, 45, BK, 11.55 + i * .13, .35, { k: 1, r: i === 2 ? -3 : 0 }));
w(2, 'PROGRAMME', 46, 500, 74, GR, 12.15, .8, { pen: 1 });
const stat = ['done', 'done', 'roof', 'roof', '2nd fix', 'plast', 'done', 'brick', '1st fix', 'brick', 'slab', 'roof', 'slab', '1st fix', 'brick', 'slab', 'dig', 'dig'];
for (let i = 0; i < 18; i++) { const c = i % 9, r = Math.floor(i / 9), x = 48 + c * 101, y = 640 + r * 220; const pg = i >= 11 ? '2x' : 2;
  w(pg, String(i + 1), x + 12, y + 8, 50, BK, 12.7 + i * .025, .15); w(pg, stat[i], x + 9, y + 88, 27, [GR, BL, RD][i % 3], 12.85 + i * .03, .2, { k: 1, r: -8 }); }
// page 3: the replacement
w(3, 'My replacement', 60, 40, 92, BK, 22.55, .95, { pen: 1, r: -1.5 });
[['Forklift', 'queue', 26.05], ['Right', 'drawing', 27.45], ['Who’s', 'inducted', 28.65], ['Deliveries', '', 30.05]].forEach(([a, b, t], i) => { const y = 270 + i * 205; w(3, a, 140, y, 58, BK, t, .3, { pen: 1 }); if (b) w(3, b, 140, y + 66, 58, BK, t + .3, .3, { pen: 1 }); });
// page 4: tea rota
w(4, 'TEA ROTA', 150, 70, 150, RD, 42.0, .65, { pen: 1, r: -2 });
['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((d, i) => { w(4, d, 150, 330 + i * 150, 96, BK, 42.7 + i * .08, .16); w(4, 'Dave', 520, 326 + i * 150, 104, BL, 43.05 + i * .24, .22, { pen: 1, r: [-3, 2, -1, 3, -4][i] }); });

const tick = (id, x, y, s = 74, c = GR) => `<svg class="tk" id="${id}" style="left:${x}px;top:${y}px" width="${s}" height="${s}" viewBox="0 0 74 74"><path d="M8 40 L28 62 L68 10" pathLength="1" stroke-dasharray="1" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const arm = id => `<svg class="arm" id="${id}" width="1500" height="330" viewBox="0 0 1500 330">
  <defs><linearGradient id="${id}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A35"/><stop offset=".55" stop-color="#F26A12"/><stop offset="1" stop-color="#B94A05"/></linearGradient>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F6F4"/><stop offset=".5" stop-color="#C9CECB"/><stop offset="1" stop-color="#8D9490"/></linearGradient>
  <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C5257"/><stop offset="1" stop-color="#23272A"/></linearGradient></defs>
  <path d="M150 92 C95 78 48 92 30 122 C8 140 6 176 22 196 C28 228 70 244 112 240 L170 236 Z" fill="url(#${id}g)"/>
  <path d="M34 128 C60 120 84 122 104 130 M22 160 C52 150 82 152 104 160 M28 194 C56 184 84 186 106 192" stroke="#15181A" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M120 84 C140 62 176 66 190 92 L176 132 C152 126 130 112 120 84Z" fill="#3A3F43"/>
  <path d="M150 84 L210 74 L210 252 L150 240 Q142 162 150 84Z" fill="#6B2C06"/>
  <path d="M196 70 C420 46 700 38 1500 10 L1500 330 C900 326 520 290 196 258 Q186 164 196 70Z" fill="url(#${id}o)"/>
  <path d="M330 57 L432 49 L436 282 L334 272Z M640 40 L760 35 L764 308 L644 300Z" fill="url(#${id}s)"/>
  <path d="M322 58 L330 57 L334 272 L326 271Z M432 49 L441 48 L445 283 L436 282Z M631 41 L640 40 L644 300 L635 299Z M760 35 L769 34 L773 309 L764 308Z" fill="#E9F23A"/>
  <path d="M230 230 C420 262 720 290 1500 300 M250 110 C300 130 310 170 290 220 M520 80 C560 130 556 200 530 250" stroke="#9A3D03" stroke-opacity=".45" stroke-width="6" fill="none"/>
  <g class="smg" opacity="0" style="mix-blend-mode:multiply"><path d="M212 244 L318 250 M452 272 L618 286 M660 292 L740 298" stroke="${BL}" stroke-width="20" stroke-linecap="round" fill="none" opacity=".6"/><path d="M218 222 L282 226 M470 250 L560 257" stroke="${RD}" stroke-width="13" stroke-linecap="round" fill="none" opacity=".6"/><path d="M340 262 L426 268 M560 238 L622 243" stroke="${GR}" stroke-width="15" stroke-linecap="round" fill="none" opacity=".6"/></g>
  <g transform="translate(462 92) rotate(-2)"><rect width="150" height="66" rx="7" fill="#1D2022"/><rect x="5" y="5" width="140" height="56" rx="4" fill="none" stroke="#F4F6F4" stroke-opacity=".5" stroke-width="2"/><text x="75" y="50" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="50" fill="#fff" letter-spacing="2">DAVE</text></g></svg>`;
const pen = `<svg id="pen" width="90" height="330" viewBox="0 0 90 330"><g><path d="M38 0 L52 0 L56 26 L34 26Z" fill="currentColor"/><path d="M30 26 h30 l6 34 h-42z" fill="#E9EBE8"/><rect x="22" y="60" width="46" height="196" rx="6" fill="#F7F8F6"/><rect x="22" y="60" width="14" height="196" fill="#fff"/><rect x="56" y="60" width="12" height="196" fill="#C9CDC8"/><rect x="22" y="120" width="46" height="74" fill="currentColor"/><rect x="20" y="250" width="50" height="72" rx="8" fill="currentColor"/></g></svg>`;
const eraser = `<div class="eras"><i></i></div>`;
const deliveries = `<div class="notch"></div><div class="sb"><span>07:44</span><span>5G</span></div><div class="apphead"><small>Haywood Heights</small><b>Deliveries today</b></div><div class="q">
 ${[['Bricks, artic', 'Gate 2 · ETA 08:15', 'On time', 'p'], ['Plasterboard, 2 pallets', 'Gate 1 · ETA 09:30', 'On time', 'p'], ['Roof ties', 'Gate 2 · ETA 10:40', '10 min late', 'w'], ['Fence panels', 'Gate 1 · slot 11:30', 'Booked', 'p'], ['Ready mix, 6m³', 'Gate 2 · slot 13:00', 'Booked', 'p']].map(([a, b, c, k]) => `<div class="job"><div class="t"><b>${a}</b><span>${b}</span></div><span class="st ${k}">${c}</span></div>`).join('')}</div><div class="cta">Book a delivery slot</div>`;
const screens = [K.phoneHome(), K.phoneQueue(), K.phoneDrawings(), K.phoneInduction(), deliveries];

const CSS = `${K.CSS}
@font-face{font-family:Marker;src:url(data:font/woff2;base64,${f64('permanent-marker-latin-400-normal.woff2')}) format('woff2')}
@font-face{font-family:Kalam;font-weight:700;src:url(data:font/woff2;base64,${f64('kalam-latin-700-normal.woff2')}) format('woff2')}
body{width:${W}px;height:${H}px;background:#1F1F1F}
#cam{position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0}
#wall{position:absolute;left:-1300px;top:-1100px;width:3600px;height:3500px;background:
 repeating-linear-gradient(90deg,transparent 0 596px,rgba(0,0,0,.16) 596px 598px,#D7D3C6 598px 618px,rgba(0,0,0,.18) 618px 621px),
 radial-gradient(1500px 1300px at 1800px 1250px,#E9E5D9,#CFCABB 60%,#A9A496)}
#desk{position:absolute;left:-1300px;top:1475px;width:3600px;height:900px;background:linear-gradient(180deg,#8A6A47 0 26px,#5B4329 27px,#6E5236 60px,#4B3723)}
.prop{position:absolute}
#board{position:absolute;left:0;top:0;width:1000px;height:1180px;transform-origin:50px -20px}
#frame{position:absolute;inset:-26px;border-radius:14px;background:linear-gradient(135deg,#E6E8E8,#A9AEB0 30%,#D9DCDC 55%,#8E9496);box-shadow:0 34px 60px rgba(40,30,10,.38),0 6px 14px rgba(40,30,10,.3)}
#face{position:absolute;inset:0;background:linear-gradient(158deg,#FFFFFF,#F5F7F7 45%,#E9EDEE);box-shadow:inset 0 0 26px rgba(30,40,50,.22);overflow:hidden}
#glare{position:absolute;inset:0;background:linear-gradient(112deg,transparent 30%,rgba(255,255,255,.75) 41%,rgba(255,255,255,.1) 47%,transparent 50%);opacity:.32}
.cap4{position:absolute;width:52px;height:52px;background:#33383B;border-radius:10px}
.gh{position:absolute;font-family:Marker;color:#4b5a68;opacity:.045;filter:blur(2.4px);white-space:nowrap}
#tray{position:absolute;left:90px;top:1200px;width:820px;height:34px;background:linear-gradient(#DCDFDF,#878D8F);border-radius:0 0 10px 10px;box-shadow:0 14px 18px rgba(40,30,10,.28)}
.page{position:absolute;inset:0}
.ink{position:absolute;white-space:nowrap;font-family:Marker;line-height:1.12;padding:0 .12em;transform-origin:0 50%}
.ink.k{font-family:Kalam;font-weight:700}
.tk{position:absolute;overflow:visible}
#grid{position:absolute;left:0;top:0}
#pen{position:absolute;left:-45px;top:0;transform-origin:45px 0;filter:drop-shadow(14px 18px 10px rgba(20,25,30,.28))}
.arm{position:absolute;left:0;top:0;transform-origin:1100px 165px;filter:drop-shadow(10px 28px 18px rgba(20,20,20,.34))}
.eras{position:absolute;left:0;top:0;width:130px;height:270px;border-radius:16px;background:linear-gradient(90deg,#2B3034,#4A5157 50%,#23272A);box-shadow:12px 18px 22px rgba(20,25,30,.35)}
.eras i{position:absolute;left:28px;top:44px;width:74px;height:182px;border-radius:8px;background:#80D83B}
#ph{position:absolute;left:0;top:0}
#ph .phone{left:0!important;top:0!important}
.scrn{position:absolute;inset:0;background:#F4F5F1}
#capt{position:absolute;left:60px;right:60px;bottom:64px;text-align:center}
#capt span.b{display:inline-block;background:rgba(24,26,24,.92);border-radius:18px;padding:16px 30px 19px;font-weight:700;font-size:50px;line-height:1.15;color:#fff}
#capt i{font-style:normal;color:#8E948C}#capt i.on{color:#fff}
.full{position:absolute;inset:0}
#vig{position:absolute;inset:0;background:radial-gradient(1000px 1100px at 50% 44%,transparent 62%,rgba(30,22,8,.34))}
#lime .d,#end .d{position:absolute}
`;
const gridSvg = (() => { let s = ''; const L = (d, i) => `<path class="gl" data-i="${i}" d="${d}" pathLength="1" stroke-dasharray="1" stroke="${BK}" stroke-width="4" fill="none" stroke-linecap="round"/>`; let n = 0;
  for (const y of [640, 780, 860, 1000]) s += L(`M44 ${y} Q500 ${y + 5} 958 ${y - 3}`, n++); for (let c = 0; c <= 9; c++) for (const y of [640, 860]) s += L(`M${48 + c * 101} ${y - 2} l2 143`, n++);
  return `<svg id="grid" width="1000" height="1180">${s}</svg>`; })();
const smear = `<div id="smear" style="position:absolute;left:0;top:0;width:1000px;height:1180px">${[[RD, 668, 60, .5], [GR, 712, 46, .42], [BL, 694, 30, .5], [BK, 742, 26, .35]].map(([c, y, h, o], i) => `<div style="position:absolute;left:${250 + i * 14}px;top:${y + 216}px;width:${720 - i * 26}px;height:${h}px;border-radius:50px;background:linear-gradient(90deg,${c},${c}88 25%,${c}33 70%,transparent);opacity:${o};filter:blur(9px);transform:rotate(${[-1, 1.4, -.6, .8][i]}deg)"></div>`).join('')}
 ${Array.from({ length: 9 }, (_, i) => `<div style="position:absolute;left:${256 + i * 9}px;top:${872 + i * 14}px;width:${700 - i * 20}px;height:3px;background:linear-gradient(90deg,${[BK, RD, BL, GR][i % 4]},transparent);opacity:.35"></div>`).join('')}</div>`;
const inkHtml = pg => ink.map((k, i) => String(k.pg) === String(pg) ? `<div class="ink ${k.k ? 'k' : ''}" id="k${i}" style="left:${k.x}px;top:${k.y}px;font-size:${k.s}px;color:${k.c};transform:rotate(${k.r || 0}deg)">${k.txt}</div>` : '').join('');

const mug = (x, c, t = '') => `<svg class="prop" style="left:${x}px;top:1360px" width="150" height="130" viewBox="0 0 150 130"><path d="M104 34 h16 a24 26 0 0 1 0 54 h-16" fill="none" stroke="${c}" stroke-width="13"/><path d="M10 12 h98 v88 q0 20 -20 20 h-58 q-20 0 -20 -20z" fill="${c}"/><path d="M10 12 h26 v108 h-6 q-20 0 -20 -20z" fill="#fff" opacity=".18"/><ellipse cx="59" cy="13" rx="49" ry="8" fill="#5a3a1e"/><text x="60" y="78" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="34" fill="#fff">${t}</text></svg>`;
const kettle = `<svg class="prop" style="left:780px;top:1200px" width="300" height="290" viewBox="0 0 300 290"><defs><linearGradient id="kt" x1="0" x2="1"><stop offset="0" stop-color="#70777B"/><stop offset=".3" stop-color="#F0F3F3"/><stop offset=".7" stop-color="#A5ACAF"/><stop offset="1" stop-color="#5E6569"/></linearGradient></defs><path d="M212 70 C292 66 288 214 224 226" fill="none" stroke="#22272A" stroke-width="24" stroke-linecap="round"/><path d="M62 84 L18 66 L30 116 L58 142Z" fill="#8A9195"/><path d="M66 60 h150 l22 196 q0 14 -14 14 h-166 q-14 0 -14 -14z" fill="url(#kt)"/><path d="M72 60 q70 -40 138 0z" fill="#2A2F32"/><circle cx="141" cy="30" r="12" fill="#2A2F32"/><rect x="36" y="268" width="210" height="18" rx="8" fill="#22272A"/></svg>`;
const hat = `<svg class="prop" style="left:-330px;top:60px" width="270" height="620" viewBox="0 0 270 620"><rect x="112" y="0" width="46" height="26" rx="6" fill="#5c5f5b"/><path d="M44 104 C44 22 226 22 226 104Z" fill="#80D83B"/><path d="M116 38 q18 -10 38 0 v66 h-38z" fill="#6CBF2C"/><path d="M22 100 h226 q10 0 6 14 q-120 22 -238 0 q-4 -14 6 -14z" fill="#5FAF24"/>
 <path d="M84 170 L48 214 L40 600 H230 L222 214 L186 170 C168 230 104 230 84 170Z" fill="#F07A1C"/><path d="M42 372 H228 l1 48 H41z M41 486 H229 l1 48 H40z" fill="#D5D9D6"/><path d="M135 214 V600" stroke="#A94C05" stroke-width="4"/><path d="M78 190 L70 372 M192 190 L200 372" stroke="#D5D9D6" stroke-width="26"/></svg>`;
const poster = `<div class="prop" style="left:1085px;top:90px;width:262px;height:372px;background:#fff;border-radius:4px;box-shadow:0 6px 14px rgba(40,30,10,.28);transform:rotate(1.6deg);overflow:hidden;text-align:center"><div style="background:#1558A8;color:#fff;font:800 40px/1 'Barlow Condensed';padding:18px 0">NOTICE</div><div style="font:800 58px/.96 'Barlow Condensed';color:#1F1F1F;padding:30px 12px 0">NO MUDDY BOOTS IN THE CABIN</div><div style="font:700 26px/1.1 Kalam;color:#C6302A;margin-top:26px;transform:rotate(-5deg)">(this means you, Dave)</div></div>`;
const clock = `<svg class="prop" style="left:380px;top:-390px" width="240" height="240" viewBox="0 0 240 240"><circle cx="120" cy="124" r="112" fill="rgba(40,30,10,.2)"/><circle cx="120" cy="118" r="110" fill="#22272A"/><circle cx="120" cy="118" r="96" fill="#FAFAF7"/>${Array.from({ length: 12 }, (_, i) => `<rect x="116" y="30" width="8" height="18" fill="#22272A" transform="rotate(${i * 30} 120 118)"/>`).join('')}<path d="M120 118 L82 92" stroke="#22272A" stroke-width="10" stroke-linecap="round"/><path d="M120 118 L120 46" stroke="#22272A" stroke-width="6" stroke-linecap="round"/><path id="sec" d="M120 134 L120 42" stroke="#C6302A" stroke-width="3"/></svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>
<div id="cam"><div id="wall"></div>${clock}${hat}${poster}<div id="desk"></div>${kettle}<svg class="prop" id="steam" style="left:760px;top:1010px" width="120" height="260"></svg>${mug(130, '#2F6FB5')}${mug(320, '#C6302A', 'DAVE')}${mug(560, '#3E4A40')}
 <div id="board"><div id="frame"></div><div class="cap4" style="left:-30px;top:-30px"></div><div class="cap4" style="right:-30px;top:-30px"></div><div class="cap4" style="left:-30px;bottom:-30px"></div><div class="cap4" style="right:-30px;bottom:-30px"></div>
  <div id="face"><div class="gh" style="left:520px;top:80px;font-size:80px;transform:rotate(-4deg)">SKIP TUES</div><div class="gh" style="left:90px;top:620px;font-size:110px">PLOT 7 ??</div><div class="gh" style="left:560px;top:860px;font-size:64px;transform:rotate(3deg)">ring Gary</div>
   <div class="page" id="p1">${inkHtml(1)}<svg style="position:absolute;left:78px;top:905px" width="720" height="40"><path id="ul" d="M4 20 Q300 2 650 16" pathLength="1" stroke-dasharray="1" stroke="${RD}" stroke-width="9" fill="none" stroke-linecap="round"/></svg></div>
   <div class="page" id="p2"><div id="smearw" class="page">${smear}</div>${gridSvg}${inkHtml(2)}<div class="page" id="p2x">${inkHtml('2x')}</div></div>
   <div class="page" id="p3">${inkHtml(3)}${[0, 1, 2, 3].map(i => tick('tk' + i, 48, 276 + i * 205)).join('')}</div>
   <div class="page" id="p4">${inkHtml(4)}</div><div id="glare"></div></div>
  <div id="tray"></div>
  <svg class="prop" style="left:140px;top:1172px" width="420" height="34"><g>${[[0, BL], [140, GR], [280, RD]].map(([x, c]) => `<rect x="${x}" y="6" width="120" height="24" rx="6" fill="#F4F6F4"/><rect x="${x}" y="6" width="34" height="24" rx="6" fill="${c}"/><rect x="${x + 60}" y="6" width="26" height="24" fill="${c}"/>`).join('')}</g></svg>
  <div id="er" class="page" style="pointer-events:none">${eraser}</div>
  <div id="penw" style="position:absolute;left:0;top:0;color:${BK}">${pen}</div></div>
 <div id="ph">${K.phone(0, 0, 440, screens.map((s, i) => `<div class="scrn" id="sc${i}">${s}</div>`).join(''))}</div>
 ${arm('arm')}
</div><div id="vig"></div>
<div id="lime" class="full" style="background:#80D83B"><img id="l1" class="tile" src="${K.LOGO}" style="position:absolute;left:415px;top:250px;width:250px"><div id="l2" class="d" style="left:0;width:1080px;text-align:center;top:560px;font-size:210px;color:#1F1F1F">Site Queue</div><div id="l3" class="d" style="left:0;width:1080px;text-align:center;top:800px;font-size:96px;font-weight:700;color:#24470F">One app.</div><div id="l4" class="d" style="left:0;width:1080px;text-align:center;top:900px;font-size:96px;font-weight:700;color:#24470F">The whole site.</div></div>
<div id="lera" style="position:absolute;left:0;top:0;width:190px;height:1430px;background:linear-gradient(90deg,#2B3034,#4A5157 50%,#23272A);box-shadow:20px 0 40px rgba(0,0,0,.35)"><div style="position:absolute;left:44px;top:60px;bottom:60px;width:100px;border-radius:14px;background:#80D83B"></div></div>
<div id="end" class="full on-char"><div id="e1" style="position:absolute;left:84px;top:150px;display:flex;align-items:center;gap:28px"><img class="tile" src="${K.LOGO}" style="width:150px;box-shadow:none;outline:1.5px solid rgba(255,255,255,.16)"><span style="font:800 104px/1 'Barlow Condensed'">Site Queue</span></div>
 <div id="e2" class="d" style="left:84px;top:440px;font-size:168px;width:920px">Early access<br>is open.</div><div id="e3" style="position:absolute;left:88px;top:800px;font-size:50px;line-height:1.3;font-weight:600;color:#B7BCB4;width:860px">25% off your first 6 months when you<br>sign up before we launch in 2027.</div>
 <div id="e4" style="position:absolute;left:84px;top:1000px;background:#80D83B;color:#1F1F1F;border-radius:22px;padding:20px 40px 24px;font:800 84px/1 'Barlow Condensed'">sitequeue.uk</div><div id="e5" style="position:absolute;left:88px;top:1185px;font-size:32px;font-weight:500;color:#8E948C">Web and Android. iPhone coming soon.</div></div>
<div id="capt"></div>
<script>
const INK=${JSON.stringify(ink)},CAP=${JSON.stringify(capData)};
const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),pr=(t,a,d)=>cl((t-a)/d);
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,out=x=>1-Math.pow(1-x,3),mix=(a,b,k)=>a+(b-a)*k;
const spring=(t,a,f=2.2,d=5)=>t<a?0:1-Math.exp(-d*(t-a))*Math.cos(2*Math.PI*f*(t-a)); // 0 -> 1 with overshoot
const ring=(t,a,f=4,d=5)=>t<a?0:Math.exp(-d*(t-a))*Math.sin(2*Math.PI*f*(t-a));
window.init=()=>INK.forEach((k,i)=>{k.el=$('k'+i);k.w=k.el.offsetWidth;k.h=k.el.offsetHeight});
// camera keys: [t, cx, cy, zoom, rot]; eased between
const CAM=[[0,455,430,1.18,-1.2],[2.1,470,470,1.12,-.8],[5.7,470,640,1.08,-.3],[6.35,480,700,1.04,0],[7.7,500,590,.6,0],[8.9,500,590,.61,0],[9.5,500,600,.98,0],[13.6,500,620,1.0,0],[14.6,500,620,.97,.2],[16.6,500,620,.96,.2],[17.4,640,850,1.42,-1],[19.6,620,860,1.5,-1],[20.3,700,800,1.18,.6],[21.5,720,795,1.22,.6],[22.3,500,600,.99,0],[31.6,505,612,1.03,0],[33.9,505,606,1.0,0],[38.3,500,720,.60,0],[38.31,500,700,.60,0],[41.4,500,640,.68,0],[42.2,500,585,.97,0],[45.2,500,585,1.02,0],[60,500,585,1.02,0]];
function cam(t){let i=0;while(i<CAM.length-2&&t>=CAM[i+1][0])i++;const a=CAM[i],b=CAM[i+1],k=io(pr(t,a[0],b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],k));}
// eraser sweeps: [page, start]; three bands
const WIPES=[['p1',8.85],['p2',21.55]],WD=.62;
function wipeClip(t,a){const k=pr(t,a,WD)*3,s=[];for(let b=0;b<3;b++){const p=io(cl(k-b)),y=b*394,L=b%2?0:p*1130-65,R=b%2?1000-(p*1130-65):1000;if(R>L)s.push('M'+Math.max(0,L)+' '+y+'H'+Math.min(1000,R)+'V'+(y+394)+'H'+Math.max(0,L)+'Z');}return 'path("'+(s.join('')||'M0 0H0V0Z')+'")';}
function armPose(t){ // x,y = hand tip position in world, r = rotation, sm = smudges
  // lean on the board: 15.75 thump
  if(t>15.3&&t<17.0){const k=out(pr(t,15.35,.5)),o=io(pr(t,16.55,.45));return[mix(1500,560,k)+o*1000,150+ring(t,15.85,3,6)*18,-7,0];}
  // sweep the programme
  if(t>18.1&&t<21.7){const k=io(pr(t,18.45,.95)),b=io(pr(t,19.75,.6)),o=io(pr(t,21.3,.35));return[mix(1500,205,k)+mix(0,235,b)+o*1000,800-b*215,mix(3,-4,b),t>18.9?1:0];}
  // tries to lean on the phone, misses
  if(t>31.9&&t<34.4){const k=io(pr(t,32.15,.75)),f=pr(t,32.95,.95);return[mix(1500,330,k)-f*120,620+f*f*1500,-3-f*f*38,1];}
  return null;}
window.render=t=>{
  let[cx,cy,z,r]=cam(t);const sh=ring(t,15.85,7,7)*14+ring(t,33.55,8,8)*7;cy+=sh;cx+=ring(t,15.85,5,7)*8+Math.sin(t*.9)*3;cy+=Math.sin(t*1.3)*2.5;
  $('cam').style.transform='translate(540px,'+(${H}/2-30)+'px) scale('+z+') rotate('+r+'deg) translate('+-cx+'px,'+-cy+'px)';
  $('board').style.transform='rotate('+(ring(t,15.85,2.6,2.6)*2.4+(t>15.85?.5*spring(t,15.85)*(1-io(pr(t,21.6,.6))):0))+'deg)';
  $('sec').setAttribute('transform','rotate('+(Math.floor(t)*6)+' 120 118)');
  $('p1').style.display=t<9.5?'':'none';$('p2').style.display=t>9.2&&t<22.3?'':'none';$('p3').style.display=t>22.3&&t<38?'':'none';$('p4').style.display=t>38?'':'none';
  $('p1').style.clipPath=t>8.85?wipeClip(t,8.85):'none';$('p2').style.clipPath=t>21.55?wipeClip(t,21.55):'none';
  let act=null;INK.forEach(k=>{const f=pr(t,k.t,k.d);k.el.style.clipPath='inset(-20% '+(100-f*100)+'% -20% -5%)';if(k.pen&&f>0&&f<1)act=[k,f];});
  // pen: follows the writing edge, hovers briefly after
  let px=null;const near=INK.filter(k=>k.pen&&t>=k.t-.22&&t<=k.t+k.d+.22);
  if(act){const[k,f]=act,a=(k.r||0)*Math.PI/180,x=f*k.w;px=[k.x+x*Math.cos(a),k.y+k.h*.52+x*Math.sin(a)+Math.sin(t*46)*k.s*.24,k.c];}
  else if(near.length){const n=near[0],m=near[near.length-1],pt=(k,e)=>{const a=(k.r||0)*Math.PI/180,x=e*k.w;return[k.x+x*Math.cos(a),k.y+k.h*.52+x*Math.sin(a)]};
    if(n!==m){const A=pt(n,1),B=pt(m,0),k=io(pr(t,n.t+n.d,Math.max(.01,m.t-n.t-n.d)));px=[mix(A[0],B[0],k),mix(A[1],B[1],k)-20,m.c];}
    else if(t<n.t){const B=pt(n,0),k=1-pr(t,n.t-.22,.22);px=[B[0]+k*260,B[1]+k*420,n.c];}
    else{const A=pt(n,1),k=pr(t,n.t+n.d,.22);px=[A[0]+k*260,A[1]+k*420,n.c];}}
  $('penw').style.display=px?'':'none';if(px){$('penw').style.color=px[2];$('penw').style.transform='translate('+px[0]+'px,'+px[1]+'px) rotate('+(-34+Math.sin(t*23)*3)+'deg)';}
  $('ul').style.strokeDashoffset=1-pr(t,5.55,.3);
  document.querySelectorAll('.gl').forEach(e=>{e.style.strokeDashoffset=1-pr(t,12.35+e.dataset.i*.012,.25);});
  // Dave's sleeve
  const ap=armPose(t),A=$('arm');A.style.display=ap?'':'none';
  if(ap){A.style.transform='translate('+ap[0]+'px,'+ap[1]+'px) rotate('+ap[2]+'deg)';A.querySelector('.smg').style.opacity=ap[3]?cl((t-18.9)*3):0;}
  const front=t<18.45?1100:mix(1500,205,io(pr(t,18.45,.95)))+42;
  $('p2x').style.clipPath='inset(0 '+cl(1000-front,0,1000)+'px 0 0)';$('smearw').style.clipPath='inset(0 0 0 '+cl(front,0,1000)+'px)';
  // eraser
  const E=$('er').firstElementChild,wp=WIPES.find(w=>t>w[1]-.05&&t<w[1]+WD+.08);E.style.display=wp?'':'none';
  if(wp){const k=cl(pr(t,wp[1],WD)*3,0,2.999),b=Math.floor(k),p=io(k-b),x=b%2?1000-(p*1130-65):p*1130-65;E.style.transform='translate('+(x-65)+'px,'+(b*394+62+Math.sin(t*40)*50)+'px) rotate('+(b%2?-8:8)+'deg)';}
  // phone
  const P=$('ph');P.style.display=t>22.4&&t<38?'':'none';const up=spring(t,22.95,1.5,5.5);
  const hop=t>32.45?(io(pr(t,32.45,.3))-(t>33.3?spring(t,33.3,1.9,6):0)):0;
  P.style.transform='translate('+(520)+'px,'+(mix(1500,235,up)-hop*540+ring(t,33.6,4,9)*10)+'px) rotate('+(mix(14,2.5,up)-hop*9+Math.sin(t*1.4)*.5)+'deg)';
  const ST=[0,25.75,27.3,28.5,29.75];for(let i=0;i<5;i++){const k=i?out(pr(t,ST[i],.32)):1;$('sc'+i).style.transform='translateX('+(1-k)*102+'%)';$('sc'+i).style.display=k>0?'':'none';}
  [26.6,28.0,29.25,30.45].forEach((a,i)=>$('tk'+i).firstChild.style.strokeDashoffset=1-pr(t,a,.22));
  // steam from the kettle
  let s='';for(let i=0;i<7;i++){const p=((t*.35+i/7)%1);s+='<circle cx="'+(56+Math.sin(p*7+i)*16)+'" cy="'+(250-p*230)+'" r="'+(12+p*30)+'" fill="#fff" opacity="'+(.38*Math.sin(p*Math.PI))+'"/>';}$('steam').innerHTML='<g style="filter:blur(9px)">'+s+'</g>';
  // lime wipe in and out
  const a=io(pr(t,33.95,.55)),b=io(pr(t,38.05,.5)),lx=a*1300-110,rx=b*1300-110;$('lime').style.display=t>33.95&&t<38.6?'':'none';
  $('lime').style.clipPath='inset(0 '+cl(1080-lx,0,1080)+'px 0 '+cl(rx,0,1080)+'px)';
  const lv=t>33.95&&t<34.5?lx:(t>38.05&&t<38.55?rx:null);$('lera').style.display=lv===null?'none':'';if(lv!==null)$('lera').style.transform='translate('+(lv-95)+'px,-40px) rotate(2deg)';
  const pop=(id,a,f=2)=>{const k=spring(t,a,f,8);$(id).style.opacity=pr(t,a,.1);$(id).style.transform='translateY('+(1-k)*70+'px) scale('+mix(.86,1,k)+')';};
  pop('l1',34.45);pop('l2',34.9);pop('l3',36.15);pop('l4',36.85);
  // end card
  const e=out(pr(t,45.35,.4));$('end').style.display=e>0?'':'none';$('end').style.transform='translateY('+(1-e)*1350+'px)';
  [['e1',45.6],['e2',45.85],['e3',46.25],['e4',46.6],['e5',46.9]].forEach(([i,a])=>{const k=out(pr(t,a,.45));$(i).style.opacity=k;$(i).style.transform='translateY('+(1-k)*40+'px)';});
  const c=CAP.find(c=>!c.hide&&t>=c.a&&t<c.b);$('capt').innerHTML=c?'<span class="b">'+c.ws.map(w=>'<i class="'+(t>=w[1]-.05?'on':'')+'">'+w[0]+'</i>').join(' ')+'</span>':'';
};
</script></body></html>`;

(async () => {
  const stills = process.argv[2] === 'stills' ? process.argv.slice(3).map(Number) : null;
  const FR = SC + '/frames-wb'; if (!stills) { fs.rmSync(FR, { recursive: true, force: true }); } fs.mkdirSync(FR, { recursive: true });
  fs.writeFileSync(SC + '/vo.json', JSON.stringify({ VO, DUR, dir: K.ROOT + '/video/vo', ink: ink.filter(k => k.pen).map(k => [k.t, k.d]) }));
  const b = await chromium.launch(); const N = Math.ceil(DUR * FPS), P = 4;
  const open = async () => { const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage(); p.on('pageerror', e => { console.error('PAGE', e.message); process.exit(1); }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300); await p.evaluate(() => window.init()); return p; };
  if (stills) { const p = await open(); for (const t of stills) { await p.evaluate(t => window.render(t), t); await p.screenshot({ path: `${SC}/wb-${t.toFixed(2).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 }); } await b.close(); return; }
  await Promise.all(Array.from({ length: P }, async (_, j) => { const p = await open(); for (let f = j; f < N; f += P) { await p.evaluate(t => window.render(t), f / FPS); await p.screenshot({ path: `${FR}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 }); } }));
  await b.close();
  execSync(`python3 ${__dirname}/whiteboard_audio.py ${SC}/vo.json ${SC}/wb.wav`, { stdio: 'inherit' });
  execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i ${FR}/%05d.jpg -i ${SC}/wb.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -color_range tv -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart ${OUT}`);
  console.log('wrote', OUT, fs.statSync(OUT).size);
})();
