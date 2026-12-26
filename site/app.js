{
const $ = id => document.getElementById(id);
const EMAIL = 'doodle_daze@outlook.com';
const money = n => '£' + n.toFixed(2);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const PRODUCTS = Object.fromEntries(COLLECTIONS.flatMap(c => c.items).map(p => [p.id, p]));
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-');

/* ---------- shop ---------- */
$('shop').innerHTML = COLLECTIONS.map(c => `<section class="col n${c.items.length}" aria-labelledby="${slug(c.name)}">
  <h2 id="${slug(c.name)}">${esc(c.name)}</h2>
  <div class="grid">${c.items.map(p => `<article>
    <img src="img/${p.id}.jpg" width="600" height="600" loading="lazy" alt="${esc(p.name)}">
    <h3>${esc(p.name)}</h3><p>${esc(p.about)}</p>
    <div class="buy"><span class="price">${money(p.price)}</span><button type="button" data-add="${p.id}" aria-label="Add ${esc(p.name)} to my list">Add to list</button></div>
  </article>`).join('')}</div></section>`).join('');

/* ---------- saved state (this device only) ---------- */
const FIELDS = ['name', 'line', 'idea', 'who', 'how', 'own'];
let saved = {};
try { saved = JSON.parse(localStorage.getItem('doodledaze')) || {}; } catch {}
// Drop anything that is no longer sold, so an old list can't break the page.
let list = (Array.isArray(saved.list) ? saved.list : []).filter(r => r && r.qty > 0 && (PRODUCTS[r.id] || r.title));
let pick = saved.pick || 'paw';
let tartan = saved.tartan || 'red', slogan = saved.slogan || 'Beware of dog kisses';
let strokes = Array.isArray(saved.strokes) ? saved.strokes : [];
FIELDS.forEach(f => { if (typeof saved[f] === 'string') $(f).value = saved[f]; });
if ($('how').selectedIndex < 0) $('how').selectedIndex = 0;
const save = () => {
  const s = { list, pick, tartan, slogan, strokes };
  FIELDS.forEach(f => s[f] = $(f).value);
  try { localStorage.setItem('doodledaze', JSON.stringify(s)); } catch {}
};

/* ---------- doodles that pop out when something is added ---------- */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const DOODLES = {
  paw: 'M-22 16C-22 0-10-6 0-6S22 0 22 16C22 30 8 24 0 24S-22 30-22 16ZM-32-8a6 8 0 1 0 .1 0ZM-12-28a6 9 0 1 0 .1 0ZM12-28a6 9 0 1 0 .1 0ZM32-8a6 8 0 1 0 .1 0Z',
  heart: 'M0 28C-46-2-30-32-12-28-4-26 0-18 0-14 0-18 5-27 14-28 34-30 42 0 0 28Z',
  star: 'M0-32 9-9 33-8 14 7 21 31 0 17-20 31-14 7-33-8-9-9Z',
  tree: 'M0-34-16-12H-7L-24 8H-9L-30 26H30L9 8H24L7-12H16ZM0 26V38',
};
function burst(el, only) {
  if (calm || !el || el === document.body) return;
  const r = el.getBoundingClientRect(), keys = only ? [only] : Object.keys(DOODLES);
  // Inside an open dialog, pop out there so the doodles sit on top of it.
  const home = $('list').open ? $('list') : document.body;
  for (let i = 0; i < 9; i++) {
    const d = document.createElement('div');
    d.className = 'pop'; d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + r.height / 2 + 'px';
    d.innerHTML = `<svg viewBox="-42 -42 84 84"><path d="${DOODLES[keys[i % keys.length]]}"/></svg>`;
    home.append(d);
    const a = Math.PI * (1.08 + .84 * i / 8), far = 90 + Math.random() * 70;
    d.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * far}px),calc(-50% + ${Math.sin(a) * far}px)) rotate(${Math.random() * 80 - 40}deg)`, opacity: 1, offset: .6 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * far * 1.15}px),calc(-50% + ${Math.sin(a) * far + 50}px)) rotate(${Math.random() * 160 - 80}deg)`, opacity: 0 }],
      { duration: 950, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => d.remove();
  }
}

/* ---------- order list ---------- */
const title = r => r.title || PRODUCTS[r.id].name;
const quoted = () => list.some(r => r.title);
const sum = () => list.reduce((t, r) => t + (r.title ? 0 : PRODUCTS[r.id].price * r.qty), 0);

function message() {
  const lines = list.map(r => `${r.qty} x ${title(r)}${r.title ? ' (please quote)' : ' at ' + money(PRODUCTS[r.id].price)}${r.note ? '\n   ' + r.note : ''}`);
  return `Hello Doodle Daze,\n\nI'd like to order:\n\n${lines.join('\n')}\n\nTotal before postage: ${money(sum())}${quoted() ? ' plus anything to be quoted' : ''}\n${$('how').value}\n\nThank you,\n${$('who').value.trim()}`;
}
function refresh() {
  $('count').textContent = list.reduce((t, r) => t + r.qty, 0);
  $('total').textContent = money(sum());
  $('totall').textContent = quoted() ? 'Total before postage and quotes' : 'Total before postage';
  $('empty').hidden = list.length > 0;
  $('full').hidden = !list.length;
  $('email').href = `mailto:${EMAIL}?subject=${encodeURIComponent('An order from the website')}&body=${encodeURIComponent(message())}`;
  save();
}
function draw() {
  $('rows').innerHTML = list.map((r, i) => `<li>
    <div><b>${esc(title(r))}</b><span>${r.title ? 'We’ll quote' : money(PRODUCTS[r.id].price * r.qty)}</span></div>
    <input id="note-${i}" data-note="${i}" maxlength="500" value="${esc(r.note || '')}" aria-label="Note for ${esc(title(r))}" placeholder="${esc((PRODUCTS[r.id] || {}).ask || 'Anything we should know?')}">
    <div class="qty"><button type="button" data-step="-1" data-i="${i}" aria-label="One fewer ${esc(title(r))}">−</button><span>${r.qty}</span><button type="button" data-step="1" data-i="${i}" aria-label="One more ${esc(title(r))}">+</button><button type="button" class="rm" data-rm="${i}" aria-label="Remove ${esc(title(r))}">Remove</button></div>
  </li>`).join('');
  refresh();
}
let timer;
function toast(t) {
  $('toast').textContent = t; $('toast').className = 'on';
  clearTimeout(timer); timer = setTimeout(() => $('toast').className = '', 2200);
}
function add(row) {
  const same = !row.title && list.find(r => r.id === row.id && (row.made ? r.note === row.note : !r.made));
  burst(document.activeElement);
  $('count').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }, { transform: 'scale(1)' }], calm ? 0 : 350);
  if (same) same.qty++; else list.push({ qty: 1, note: '', ...row });
  draw(); toast(title(row) + ' is on your list');
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.add) add({ id: d.add });
  if ('openList' in d) $('list').showModal();
  if (d.step) {
    const i = +d.i; list[i].qty = Math.min(99, list[i].qty + +d.step);
    const gone = list[i].qty < 1; if (gone) list.splice(i, 1);
    draw();
    (gone ? $('close') : $('rows').querySelector(`[data-i="${i}"][data-step="${d.step}"]`)).focus();
  }
  if (d.rm) { list.splice(+d.rm, 1); draw(); $('close').focus(); }
});
$('rows').addEventListener('input', e => { list[+e.target.dataset.note].note = e.target.value; refresh(); });
$('close').onclick = () => $('list').close();
$('list').addEventListener('click', e => { if (e.target === $('list')) $('list').close(); });
FIELDS.forEach(f => $(f).addEventListener('input', refresh));
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(message()); $('said').textContent = `Copied. Paste it into an email to ${EMAIL} or a Facebook message to Doodle Daze.`; }
  catch { $('said').textContent = `Your browser wouldn’t let us copy. Try “Email my list”, or write to ${EMAIL}.`; }
};
$('addidea').onclick = () => {
  const v = $('idea').value.trim();
  if (!v) { $('idea').focus(); return toast('Tell us your idea first'); }
  $('idea').value = ''; add({ title: 'Custom order', note: v });
};

/* ---------- wood slice ---------- */
if (!DOODLES[pick] && pick !== 'own') pick = 'paw';
const PENCIL = 'M-26 28-20 8 14-26 26-14-8 20ZM-20 8-8 20';
$('picks').innerHTML = [...Object.keys(DOODLES), 'own'].map(k => `<label><input type="radio" name="doodle" id="d-${k}" value="${k}"${k === pick ? ' checked' : ''}><svg viewBox="-42 -42 84 84" aria-hidden="true"><path d="${DOODLES[k] || PENCIL}"/></svg><span>${k === 'own' ? 'Draw it' : k[0].toUpperCase() + k.slice(1)}</span></label>`).join('');
function fit(el, text, max, width) {
  el.textContent = text; el.style.fontSize = max + 'px';
  const w = el.getComputedTextLength();
  if (w > width) el.style.fontSize = max * width / w + 'px';
}
function engrave() {
  fit($('t1'), $('name').value.trim() || 'Your name', 74, 300);
  fit($('t2'), $('line').value.trim(), 27, 250);
  const own = pick === 'own';
  $('doodle').innerHTML = own ? '' : `<path d="${DOODLES[pick]}"/>`;
  $('ink').setAttribute('d', own ? strokes.map(s => 'M' + s.join('L')).join('') : '');
  $('drawing').hidden = !own;
  $('slice').classList.toggle('draw', own);
}
/* draw your own */
let live = null;
const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('slice').getScreenCTM().inverse()); return [Math.round(p.x), Math.round(p.y)]; };
const onWood = p => Math.hypot(p[0] - 201, p[1] - 199) < 168;
$('slice').addEventListener('pointerdown', e => {
  if (pick !== 'own') return;
  const p = at(e); if (!onWood(p)) return;
  live = [p, [p[0] + .1, p[1]]]; strokes.push(live); $('slice').setPointerCapture(e.pointerId); engrave();
});
$('slice').addEventListener('pointermove', e => { if (!live) return; const p = at(e); if (onWood(p)) { live.push(p); engrave(); } });
['pointerup', 'pointercancel'].forEach(t => $('slice').addEventListener(t, () => { if (live) { live = null; save(); } }));
$('wipe').onclick = () => { strokes = []; engrave(); save(); };
/* the laser: burns the design in, one band at a time */
let firing = 0;
$('fire').onclick = () => {
  if (calm) return;
  const rects = [...document.querySelectorAll('#burn rect')], mid = [112, 205, 268], start = performance.now(), run = ++firing;
  if ($('slice').getBoundingClientRect().top < 60 || $('slice').getBoundingClientRect().bottom > innerHeight) $('slice').scrollIntoView({ block: 'center' });
  const step = now => {
    if (run !== firing) return;
    const t = Math.max(0, now - start) / 1100, band = Math.floor(t);
    rects.forEach((r, i) => r.setAttribute('width', i < band ? 400 : i > band ? 0 : 40 + 320 * (t - band)));
    if (band > 2) { $('laser').innerHTML = ''; return burst($('slice'), 'star'); }
    const x = 40 + 320 * (t - band), y = mid[band] + Math.sin(now / 18) * 26;
    $('laser').innerHTML = `<circle cx="${x}" cy="${y}" r="15" fill="#F3C969" opacity=".45"/><circle cx="${x}" cy="${y}" r="5" fill="#fff"/>` +
      Array.from({ length: 7 }, () => `<circle cx="${x - Math.random() * 34}" cy="${y + Math.random() * 44 - 22}" r="${1 + Math.random() * 2.4}" fill="#A8312A"/>`).join('');
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
$('maker').addEventListener('input', e => { if (e.target.name === 'doodle') pick = e.target.value; engrave(); save(); });
$('maker').addEventListener('submit', e => {
  e.preventDefault();
  const n = $('name').value.trim(), l = $('line').value.trim();
  if (!n) { $('name').focus(); return toast('Pop a name in first'); }
  add({ title: 'Personalised Wood Slice', note: `“${n}”${l ? `, “${l}”` : ''}, ${pick === 'own' ? 'with my own drawing (picture to follow)' : pick + ' doodle'}` });
});

/* ---------- fairy lights ---------- */
let lit = 0;
function hang() {
  const w = $('lights').clientWidth, n = Math.max(5, Math.round(w / 165)), gap = w / (n - 1);
  if (hang.w === w) return; hang.w = w;
  // The string peaks in the middle, as it does in the logo.
  const pts = Array.from({ length: n }, (_, i) => [i === 0 ? 24 : i === n - 1 ? w - 24 : i * gap, 10 + 34 * Math.abs(i / (n - 1) - .5) * 2]);
  let d = `M-10 48L${pts[0].join(' ')}`;
  pts.slice(1).forEach(([x, y], i) => d += `Q${(x + pts[i][0]) / 2} ${(y + pts[i][1]) / 2 + 14} ${x} ${y}`);
  d += `L${w + 10} 48`; lit = n;
  $('lights').innerHTML = `<svg width="${w}" height="150"><defs>
    <radialGradient id="lg"><stop offset="0" stop-color="#FFE39A"/><stop offset=".45" stop-color="#FFD583" stop-opacity=".5"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient>
    <radialGradient id="lb"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#FFF3CC"/><stop offset="1" stop-color="#FFDC8A"/></radialGradient>
    <linearGradient id="lc"><stop offset="0" stop-color="#A9671A"/><stop offset=".4" stop-color="#F0B95A"/><stop offset="1" stop-color="#9A5A14"/></linearGradient></defs>
    <path d="${d}" fill="none" stroke="#C98A2E" stroke-width="3"/>` + pts.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="sway" style="animation-delay:-${i * 1.3}s"><g class="bulb">
    <circle class="glow" cy="50" r="52" fill="url(#lg)"/><path class="glass" d="M-8 27C-9 34-21 38-21 52a21 21 0 0 0 42 0C21 38 9 34 8 27Z" fill="url(#lb)" stroke="#F2C871"/><path d="M-4 0h8v5h-8zM-9 5h18l-1 22c-5 3-11 3-16 0Z" fill="url(#lc)"/></g></g></g>`).join('') + '</svg>';
}
$('lights').addEventListener('click', e => {
  const b = e.target.closest('.bulb'); if (!b) return;
  lit += b.classList.toggle('off') ? -1 : 1;
  if (lit) return;
  toast('Oi, who turned the lights off?');
  document.querySelectorAll('.bulb').forEach((x, i) => setTimeout(() => { if (x.classList.contains('off')) { x.classList.remove('off'); lit++; } }, 900 + i * 130));
});
hang(); addEventListener('resize', hang);

/* ---------- rummage on the stall ---------- */
// Positions are % across and down the stall photo.
const SPOTS = [['ornament', 78, 28], ['adopt-a-dog', 30, 45], ['breed-ornament', 48.5, 47], ['mug', 68, 55], ['jar', 89, 64], ['bauble-set', 47, 68], ['candle', 60, 84], ['magic-key', 21.5, 81]];
$('stall').insertAdjacentHTML('beforeend', SPOTS.map(([id, x, y]) => `<button type="button" class="spot" data-spot="${id}" style="left:${x}%;top:${y}%" aria-expanded="false" aria-label="${esc(PRODUCTS[id].name)}, ${money(PRODUCTS[id].price)}"></button>`).join('') + '<div id="tag" hidden></div>');
const shut = () => { $('tag').hidden = true; document.querySelectorAll('.spot').forEach(s => s.setAttribute('aria-expanded', false)); };
document.addEventListener('click', e => {
  const s = e.target.closest('.spot');
  if (!s) { if (!e.target.closest('#tag')) shut(); return; }
  const again = s.getAttribute('aria-expanded') === 'true'; shut(); if (again) return;
  const p = PRODUCTS[s.dataset.spot], [, x, y] = SPOTS.find(q => q[0] === p.id), low = y > 50;
  s.setAttribute('aria-expanded', true); s.after($('tag'));
  $('tag').innerHTML = `<b>${esc(p.name)}</b><span>${money(p.price)}</span><button type="button" data-add="${p.id}">Add to list</button>`;
  $('tag').hidden = false;
  $('tag').style.left = `clamp(92px, ${x}%, calc(100% - 92px))`;
  $('tag').style.top = low ? 'auto' : `calc(${y}% + 22px)`; $('tag').style.bottom = low ? `calc(${100 - y}% + 22px)` : 'auto';
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });

/* ---------- dress the dog ---------- */
const TARTANS = { red: ['#B8322B', '#1F4F3A', '#F3C969'], green: ['#3F7A50', '#FFFDF8', '#F3C969'], purple: ['#7A4E9A', '#D9C4EA', '#3A2350'], pink: ['#C8446A', '#FFE3EA', '#6E1C36'] };
const SLOGANS = ['Beware of dog kisses', 'Fur baby'];
if (!TARTANS[tartan]) tartan = 'red';
if (!SLOGANS.includes(slogan)) slogan = SLOGANS[0];
const weave = k => { const [a, b, c] = TARTANS[k]; return `<rect width="44" height="44" fill="${a}"/><path d="M0 11H44M11 0V44" stroke="${b}" stroke-width="12" opacity=".6"/><path d="M0 32H44M32 0V44" stroke="${c}" stroke-width="3"/>`; };
$('plaid').innerHTML = Object.keys(TARTANS).map(k => `<pattern id="p-${k}" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">${weave(k)}</pattern>`).join('');
$('tartans').innerHTML = Object.keys(TARTANS).map(k => `<label><input type="radio" name="tartan" id="k-${k}" value="${k}"${k === tartan ? ' checked' : ''}><svg viewBox="0 0 88 88" aria-hidden="true"><rect width="88" height="88" fill="url(#p-${k})"/></svg><span>${k[0].toUpperCase() + k.slice(1)}</span></label>`).join('');
$('slogans').innerHTML = SLOGANS.map((s, i) => `<label><input type="radio" name="slogan" id="s-${i}" value="${s}"${s === slogan ? ' checked' : ''}><span>${s}</span></label>`).join('');
const words = () => $('own').value.trim() || slogan;
function dress() {
  $('cloth').setAttribute('fill', `url(#p-${tartan})`);
  // The cloth narrows as it goes down, so split the words over up to three lines.
  const w = words().split(/\s+/), n = Math.min(3, w.length), lines = Array.from({ length: n }, () => []);
  const each = w.join(' ').length / n; let i = 0;
  w.forEach((x, j) => { lines[i].push(x); if (i < n - 1 && (lines[i].join(' ').length >= each * .8 || w.length - j - 1 <= n - 1 - i)) i++; });
  const top = n === 1 ? 350 : n === 2 ? 340 : 334;
  $('says').innerHTML = lines.map((_, k) => `<text x="220" y="${top + k * 30}"></text>`).join('');
  [...$('says').children].forEach((t, k) => fit(t, lines[k].join(' '), 29, 150 - k * 42 - (n === 1 ? 20 : 0)));
}
$('tailor').addEventListener('input', e => {
  if (e.target.name === 'tartan') tartan = e.target.value;
  if (e.target.name === 'slogan') { slogan = e.target.value; $('own').value = ''; }
  dress(); save(); move($('head'), 'rotate(0)', 'rotate(-7deg)', 'rotate(5deg)', 'rotate(0)');
});
$('tailor').addEventListener('submit', e => {
  e.preventDefault();
  add({ id: 'bandana', made: true, note: `${tartan[0].toUpperCase() + tartan.slice(1)} tartan, “${words()}”` });
  move($('tail'), ...WAG);
});
const WAG = ['rotate(0)', 'rotate(16deg)', 'rotate(-8deg)', 'rotate(16deg)', 'rotate(-8deg)', 'rotate(16deg)', 'rotate(0)'];
const move = (el, ...f) => calm || el.animate(f.map(transform => ({ transform })), { duration: f.length * 130, easing: 'ease-in-out' });
let boops = 0;
const boop = () => {
  boops++;
  move($('head'), 'scale(1)', 'scale(1.05,.94)', 'scale(.98,1.04)', 'scale(1)'); move($('tail'), ...WAG);
  $('dog').classList.add('happy'); burst($('nose'), 'heart');
  toast(boops < 5 ? 'Boop!' : boops === 5 ? 'Five boops. You’re best friends now' : `${boops} boops`);
};
$('nose').addEventListener('click', boop);
$('nose').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); boop(); } });
if (!calm) addEventListener('pointermove', e => {
  const r = $('head').getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(5, d / 30);
  document.querySelectorAll('.pupil').forEach(p => p.style.transform = `translate(${x / d * k}px,${y / d * k}px)`);
}, { passive: true });

engrave(); dress();
document.fonts?.ready.then(() => { engrave(); dress(); });
draw();
}
