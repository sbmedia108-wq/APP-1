import './style.css';
import * as THREE from 'three';
import * as L from './layout.js';
import { HOUSES } from './houses.js';
import { G, ui, initScene, scene, camera, showHouse, menuPose, startNight, startBreakIn, place, placeSpot, throwShoe, action, step, moveCamera, refreshKid, prank } from './game.js';
import { TRAPS, TRAP_IDS, FEATS, SKILLS, NIGHTS, LOOKS, SHOE, LOOT_LIMIT, xpFor } from './rules.js';
import { save, load, store, reset, skill, hasTrap, starsAt, nightOpen, lookOpen } from './save.js';
import { sfx, unlock, setMuted, music, tickMusic, suspend } from './audio.js';
import { I, HOUSE_PIC } from './icons.js';
import comicArt from './title.jpg?inline';

const $ = (id) => document.getElementById(id), on = (el, f) => el.addEventListener('click', (e) => { unlock(); f(e); });
load(); setMuted(!save.sound);

const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping;
let ratio = Math.min(devicePixelRatio || 1, 1.75);
initScene(innerWidth / innerHeight);
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

// ---------- screens
const S = $('screen'); let paused = false;
const jolt = () => { const c = $('comic'); c.classList.remove('wob'); void c.offsetWidth; c.classList.add('wob'); };
$('comic').addEventListener('click', () => { unlock(); prank(); jolt(); });
$('comic').style.backgroundImage = `url(${comicArt})`;
function show(html) { $('comic').hidden = !/^<div class="title"/.test(html); S.innerHTML = html; S.classList.toggle('on', !!html); }
const lvl = () => `<div class="lv">Level ${save.level}${save.points ? `, ${save.points} skill point${save.points > 1 ? 's' : ''} to spend` : ''}<i><i style="width:${(save.xp / xpFor(save.level)) * 100}%"></i></i></div>`;
const head = (t, extra = '') => `<header><button class="round" data-go="title" aria-label="Back">${I.back}</button><h2>${t}</h2>${extra}</header>`;

function title() {
  $('hud').hidden = true; paused = false; const t = Math.max(0, HOUSES.findLastIndex((_, i) => nightOpen(i, 0)));
  showHouse(G.house < 0 ? t : G.house, false); menuPose();
  show(`<div class="title"><button class="title-tap" style="all:unset"><h1>Not<br>Tonight</h1></button><p class="sub">You're a kid. You're home alone. They picked the wrong house.</p>
    <button class="go" data-go="map">Play</button>
    <div class="row"><button data-go="kid">Your kid</button><button data-go="skills">Skills${save.points ? ` (${save.points})` : ''}</button><button data-go="book">Traps</button><button data-go="options">Options</button></div>${lvl()}</div>`);
  let taps = 0; on(S.querySelector('.title-tap'), () => { prank(); jolt(); if (++taps === 7) { save.big = !save.big; store(); refreshKid(); sfx.quack(); G.menu.wave = 2; } });
}
const BG = ['#27457f', '#4a3170', '#a8432c', '#17697c'];
function map() {
  show(`<div class="panel">${head('Where tonight?')}<div class="scroll"><div class="houses">${HOUSES.map((h, i) => { const open = nightOpen(i, 0); return `<section class="house ${open ? '' : 'locked'}" style="background:${BG[i]}">${HOUSE_PIC[i]}<div><span>${h.place}</span><h3>${h.name}</h3></div><p>${open ? h.blurb : `Beat the second night at ${HOUSES[i - 1].name} to open this.`}</p>
    <div class="nights">${NIGHTS.map((n, k) => `<button ${nightOpen(i, k) && open ? '' : 'disabled'} class="${k === 3 ? 'mid' : ''}" data-play="${i}-${k}" aria-label="${n}, ${starsAt(i, k)} of 3 stars">${k === 3 ? '12am' : k + 1}<small>${'★'.repeat(starsAt(i, k)) || '&nbsp;'}</small></button>`).join('')}</div></section>`; }).join('')}</div></div></div>`);
}
function kid() {
  G.menu.dress = true; const lk = save.look;
  show(`<div class="panel side">${head('Your kid')}<div class="scroll">${Object.entries(LOOKS).map(([k, f]) => `<fieldset><legend>${f.label}</legend><div class="row">${f.opts.map((o) => Array.isArray(o)
    ? `<button class="chip" ${lookOpen(o) ? '' : 'disabled'} aria-pressed="${lk[k] === o[0]}" data-look="${k}:${o[0]}">${o[1]}${lookOpen(o) ? '' : o[2] === 'ducks' ? ' (find 4 ducks)' : ` (level ${o[2]})`}</button>`
    : `<button class="sw" style="background:${o}" aria-pressed="${lk[k] === o}" aria-label="${f.label} colour ${f.opts.indexOf(o) + 1}" data-look="${k}:${o}"></button>`).join('')}</div></fieldset>`).join('')}</div></div>`);
}
function skills() {
  show(`<div class="panel">${head('Skills', `<b>${save.points} point${save.points === 1 ? '' : 's'}</b>`)}<div class="scroll"><div class="list">${Object.entries(SKILLS).map(([k, s]) => `<div class="item" style="grid-template-columns:1fr auto"><div><h3>${s.name}</h3><p>${s.text}</p><div class="dots">${Array.from({ length: s.max }, (_, i) => `<i class="${i < skill(k) ? 'on' : ''}"></i>`).join('')}</div></div><button data-skill="${k}" ${save.points && skill(k) < s.max ? '' : 'disabled'}>${skill(k) >= s.max ? 'Maxed' : 'Add'}</button></div>`).join('')}</div><p style="margin-top:16px">You get a point every level. XP comes from trap hits, combos, knockouts and keeping your stuff.</p></div></div>`);
}
function book() {
  show(`<div class="panel">${head('Trap book')}<div class="scroll"><div class="list">${TRAP_IDS.map((id) => { const t = TRAPS[id], ok = hasTrap(id), f = FEATS[t.feat]; return `<div class="item ${t.dark ? 'dark' : ''} ${ok ? '' : 'locked'}">${ok ? I[id] : I.lock}<div><h3>${t.name}</h3><p>${ok ? t.tip : f ? f.text : `Reach level ${t.level}`}</p></div></div>`; }).join('')}</div></div></div>`);
}
function options(back = 'title') {
  show(`<div class="card"><h2>${back === 'pause' ? 'Paused' : 'Options'}</h2><div class="row" style="justify-content:center"><button class="chip" aria-pressed="${save.sound}" data-opt="sound">Sound ${save.sound ? 'on' : 'off'}</button><button class="chip" aria-pressed="${save.gore}" data-opt="gore">Blood ${save.gore ? 'on' : 'off'}</button></div>
    ${back === 'pause' ? '<button class="go" data-go="resume">Keep going</button><div class="row"><button data-go="retry">Restart night</button><button data-go="title">Quit to menu</button></div>' : '<div class="row"><button data-go="title">Done</button><button data-go="wipe">Erase progress</button></div>'}</div>`);
  S.dataset.back = back;
}
function brief(h, n) {
  show(`<div class="card"><h2>${NIGHTS[n]}</h2><p>${HOUSES[h].name}, ${HOUSES[h].place}. ${n === 3 ? 'The lights are failing and they\'re angry this time.' : 'Red arrows show which doors they\'ll come through.'}</p>
    <div class="how"><div>${I.box}Grab boxes to get traps</div><div>${I.paint}Put traps where they'll walk</div><div>${I.door}Hide, run and stop them taking ${LOOT_LIMIT} things</div></div>
    <button class="go" data-go="start">Lock the doors</button><button data-go="map">Back</button></div>`);
  G.next = [h, n];
}
ui.end = () => {
  const s = G.stats, news = [...new Set(G.newTraps || [])]; G.newTraps = []; $('hud').hidden = true; const nextN = G.night < 3 ? [G.house, G.night + 1] : G.house < 3 ? [G.house + 1, 0] : null;
  show(`<div class="card ${G.win ? 'win' : ''} scroll"><h2>${G.win ? 'Not tonight!' : 'They got you'}</h2>${G.win ? `<div class="stars">${[1, 2, 3].map((i) => I.star.replace('<svg', `<svg class="${i <= s.stars ? '' : 'off'}"`)).join('')}</div>` : `<p>${G.why || ''}</p>`}
    <div class="nums"><div><b>${s.hits}</b><span>hits</span></div><div><b>${s.combos}</b><span>combos</span></div><div><b>${s.bestHit}</b><span>biggest hit</span></div><div><b>${6 - s.lost}/6</b><span>things kept</span></div><div><b>+${s.xp}</b><span>XP</span></div></div>
    <div class="bigbar"><i style="width:${(save.xp / xpFor(save.level)) * 100}%"></i></div><p>${s.ups?.length ? `Level up! You're now level ${save.level} with ${save.points} skill point${save.points === 1 ? '' : 's'}.` : `Level ${save.level}, ${xpFor(save.level) - save.xp} XP to the next.`}</p>
    ${news.map((id) => `<div class="unlock">${I[id]}<div><b>New trap: ${TRAPS[id].name}</b><br>${TRAPS[id].tip}</div></div>`).join('')}
    <div class="row" style="justify-content:center">${G.win && nextN && nightOpen(...nextN) ? '<button class="go" data-go="next">Next night</button>' : '<button class="go" data-go="retry">Try again</button>'}${save.points ? '<button data-go="skills2">Spend points</button>' : ''}<button data-go="title">Menu</button></div></div>`);
  G.after = nextN; if (s.ups?.length) sfx.level();
};
function begin(h, n) { show(''); $('hud').hidden = false; paused = false; startNight(h, n); tray(true); }
function pauseGame() { if (!['prep', 'night'].includes(G.phase) || paused) return; paused = true; music(false); options('pause'); }

let wipeArmed = false;
const GO = { title, map, kid, skills, book, options: () => options(), start: () => begin(...G.next), next: () => { showHouse(G.after[0], G.after[1] === 3); menuPose(); brief(...G.after); }, retry: () => begin(G.house, G.night), skills2: () => { showHouse(G.house, false); menuPose(); skills(); }, resume: () => { paused = false; show(''); music(true, G.phase === 'night'); },
  wipe: (b) => { if (wipeArmed) { reset(); wipeArmed = false; title(); } else { wipeArmed = true; b.textContent = 'Really? Tap again'; } } };
on(S, (e) => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (d.go || d.play || d.skill || d.look) sfx.tick(); if (d.go !== 'wipe') wipeArmed = false;
  if (d.go) { if (G.menu) G.menu.dress = false; GO[d.go](b); }
  if (d.play) { const [h, n] = d.play.split('-').map(Number); showHouse(h, n === 3); menuPose(); brief(h, n); }
  if (d.skill) { save.points--; save.skills[d.skill] = skill(d.skill) + 1; store(); sfx.level(); skills(); }
  if (d.look) { const [k, v] = d.look.split(':'), y = S.querySelector('.scroll').scrollTop; save.look[k] = v; store(); refreshKid(); G.menu.wave = 0.6; kid(); S.querySelector('.scroll').scrollTop = y; S.querySelector(`[data-look="${d.look}"]`)?.focus({ preventScroll: true }); }
  if (d.opt) { save[d.opt] = !save[d.opt]; store(); setMuted(!save.sound); options(S.dataset.back); }
});

// ---------- in-game display
$('pause').innerHTML = I.pause; $('shoe').innerHTML = I.shoe;
on($('pause'), pauseGame); on($('ready'), startBreakIn);
const press = (el, f) => el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); unlock(); if (!paused) f(); });
press($('place'), () => { place(); tray(); }); press($('shoe'), throwShoe); press($('act'), () => action()?.do());
for (const [id, f] of [['place', place], ['shoe', throwShoe], ['act', () => action()?.do()]]) $(id).addEventListener('keydown', (e) => { if (e.key === 'Enter' && !paused) { e.preventDefault(); f(); } });
let trayKey = '';
function tray(force) {
  const key = Object.entries(G.inv).map((e) => e.join()).join('|') + G.sel; if (key === trayKey && !force) return; trayKey = key;
  $('tray').innerHTML = Object.entries(G.inv).filter(([id, n]) => n || id === G.sel).map(([id, n]) => `<button data-t="${id}" class="${n ? '' : 'none'}" aria-pressed="${G.sel === id}" aria-label="${TRAPS[id].name}, ${n}">${I[id]}${n ? `<b>${n}</b>` : ''}</button>`).join('');
  $('place').innerHTML = I[G.sel];
}
$('tray').addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); if (!b || paused) return; e.preventDefault(); G.sel = b.dataset.t; sfx.tick(); if (G.inv[G.sel]) ui.toast(TRAPS[G.sel].name + (TRAPS[G.sel].doorway ? ', goes in a doorway' : '')); tray(); });
let toastT = 0, loudT = 0; ui.toast = (m, loud = false) => { if (!loud && loudT > 0) return; const t = $('toast'); t.textContent = m; t.className = 'on' + (loud ? ' loud' : ''); toastT = 2.6; loudT = loud ? 1.6 : 0; };
ui.hurt = () => { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); };
ui.phase = () => {};
const v3 = new THREE.Vector3(), proj = (x, y, z) => { v3.set(x, y, z).project(camera); return { x: (v3.x * 0.5 + 0.5) * innerWidth, y: (-v3.y * 0.5 + 0.5) * innerHeight }; };
const B = $('bubbles'), floats = new Map();
ui.xp = (n, x, z, label) => { const p = proj(x, 1.8, z), d = document.createElement('div'); d.className = 'pop'; d.textContent = [label, n ? '+' + n : ''].filter(Boolean).join(' '); d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; B.append(d); setTimeout(() => d.remove(), 1100); };
const says = []; ui.say = (b, text) => { const i = says.findIndex((s) => s.b === b); if (i >= 0) says.splice(i, 1)[0].el.remove(); const el = document.createElement('div'); el.className = 'say'; el.textContent = text; B.append(el); says.push({ b, el, t: 2.2 }); };
const el = (key, cls) => { if (!floats.has(key)) { const d = document.createElement('div'); d.className = cls; d.innerHTML = cls === 'bar' ? '<i></i>' : ''; B.append(d); floats.set(key, d); } return floats.get(key); };
const at = (d, p) => { d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; };
let lastHearts = '', lastLoot = '';
function hud(dt) {
  const play = ['prep', 'night', 'done'].includes(G.phase), used = new Set();
  toastT -= dt; loudT -= dt; if (toastT < 0) $('toast').className = '';
  if (play) {
    const k = G.kid, h = k.hearts + '/' + G.maxHearts; if (h !== lastHearts || !$('hearts').innerHTML) { lastHearts = h; $('hearts').innerHTML = Array.from({ length: G.maxHearts }, (_, i) => I.heart.replace('<svg', `<svg class="${i < k.hearts ? '' : 'off'}"`)).join(''); $('hearts').setAttribute('aria-label', `${k.hearts} hearts`); }
    const l = G.loot.map((q) => (q.state === 'gone' ? 'gone' : q.state === 'home' ? '' : 'taken')).sort().reverse().join(); if (l !== lastLoot || !$('lootLeft').innerHTML) { lastLoot = l; $('lootLeft').innerHTML = l.split(',').map((c) => `<i class="${c}"></i>`).join(''); }
    $('clockBig').textContent = G.phase === 'prep' ? 'Set your traps' : `${G.burglars.filter((b) => b.state === 'ko').length} of ${G.burglars.length} down`; $('clockSmall').textContent = G.phase === 'prep' ? 'Take as long as you like' : ''; $('ready').hidden = G.phase !== 'prep';
    const a = G.phase === 'done' ? null : action(); $('act').hidden = !a; if (a) { if ($('act').textContent !== a.label) $('act').textContent = a.label; $('act').className = 'act' + (a.egg ? ' egg' : ''); }
    $('shoe').style.setProperty('--cd', (k.shoeCd / SHOE.cooldown) * 100 + '%'); $('place').classList.toggle('no', !G.inv[G.sel] || !!k.hide); tray();
    if (G.phase === 'night') for (const b of G.burglars) {
      if (b.state === 'ko' || b.state === 'away') continue; const p = proj(b.x, b.ch.S.h + 0.75, b.z), inside = p.x > 30 && p.x < innerWidth - 30 && p.y > 40 && p.y < innerHeight - 20;
      if (inside) { const d = el('bar' + b.kind, 'bar'); at(d, p); d.firstChild.style.width = (b.hp / b.max) * 100 + '%'; used.add('bar' + b.kind); }
      else { const d = el('edge' + b.kind, 'edge'); d.classList.toggle('loot', !!b.carry); d.textContent = b.name + (b.carry ? ' has loot!' : ''); at(d, { x: Math.max(70, Math.min(innerWidth - 70, p.x)), y: Math.max(76, Math.min(innerHeight - 130, p.y)) }); used.add('edge' + b.kind); }
    }
  }
  for (const [k, d] of floats) if (!used.has(k)) { d.remove(); floats.delete(k); }
  for (let i = says.length - 1; i >= 0; i--) { const s = says[i]; s.t -= dt; if (s.t <= 0 || G.phase === 'menu' || s.b.state === 'away') { s.el.remove(); says.splice(i, 1); } else { const p = proj(s.b.x, s.b.ch.S.h + 1.15, s.b.z); s.el.hidden = p.x < 0 || p.x > innerWidth || p.y < 60 || p.y > innerHeight; at(s.el, { x: Math.max(90, Math.min(innerWidth - 90, p.x)), y: Math.max(50, p.y) }); } }
}

// ghost marker showing where the trap will land
const ghost = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.46, 24), new THREE.MeshBasicMaterial({ color: '#ffd84a', transparent: true, opacity: 0.85, depthTest: false })); ghost.rotation.x = -Math.PI / 2; ghost.renderOrder = 5; scene.add(ghost);

// ---------- controls
const keys = new Set(), stick = $('stick'), knob = stick.firstElementChild; let sid = null, sx = 0, sy = 0, touch = { x: 0, z: 0 };
const V = $('view');
V.addEventListener('pointerdown', (e) => { unlock(); if (G.phase === 'menu') { prank(); return; } if (paused || sid !== null || e.clientX > innerWidth * 0.55) return; sid = e.pointerId; try { V.setPointerCapture(sid); } catch { /* fine */ } const r = stick.offsetWidth / 2; sx = Math.max(r, e.clientX); sy = Math.min(innerHeight - r, e.clientY); stick.style.cssText = `left:${sx - r}px;top:${sy - r}px;bottom:auto`; });
V.addEventListener('pointermove', (e) => { if (e.pointerId !== sid) return; let x = (e.clientX - sx) / 52, y = (e.clientY - sy) / 52; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } touch = { x, z: y }; knob.style.transform = `translate(${x * 40}px,${y * 40}px)`; });
const endStick = (e) => { if (e.pointerId !== sid) return; sid = null; touch = { x: 0, z: 0 }; knob.style.transform = ''; stick.style.cssText = ''; };
V.addEventListener('pointerup', endStick); V.addEventListener('pointercancel', endStick);
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('keydown', (e) => {
  if (e.repeat && !e.key.startsWith('Arrow')) return; const k = e.key.toLowerCase(); if (!['prep', 'night'].includes(G.phase)) return;
  if (k === 'escape' || k === 'p') { paused ? GO.resume() : pauseGame(); return; } if (paused) return; keys.add(k); unlock();
  if (k === ' ') { e.preventDefault(); if (document.activeElement !== document.body) document.activeElement.blur(); place(); } if (k === 'e') action()?.do(); if (k === 'f') throwShoe();
  if (k.startsWith('arrow')) e.preventDefault(); const ids = Object.keys(G.inv).filter((i) => G.inv[i] || i === G.sel); if (/^[1-9]$/.test(k) && ids[k - 1]) G.sel = ids[k - 1]; if (k === 'q') { const own = ids.filter((i) => G.inv[i]); if (own.length) G.sel = own[(own.indexOf(G.sel) + 1) % own.length]; }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); keys.clear(); suspend(); } else unlock(); });
const dir = (a, b) => (keys.has(a) || keys.has(b) ? 1 : 0);

// ---------- loop
let last = performance.now(), slow = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; const dt = Math.min(0.05, raw);
  if (!window.__manual) tickFrame(dt);
  // drop resolution if the device can't keep up
  if (raw < 0.5 && ++frames > 30) { slow = slow * 0.96 + raw * 0.04; if (frames > 150 && slow > 0.026 && ratio > 0.8) { ratio = Math.max(0.8, ratio - 0.25); resize(); frames = 60; slow = 0.016; } }
}
function tickFrame(dt) {
  const kx = dir('d', 'arrowright') - dir('a', 'arrowleft'), kz = dir('s', 'arrowdown') - dir('w', 'arrowup'); if (!window.__bot) G.move = kx || kz ? { x: kx, z: kz } : touch;
  if (!paused) { step(dt); moveCamera(dt); }
  const s = ['prep', 'night'].includes(G.phase) && !paused && !G.kid.hide && G.inv[G.sel] ? placeSpot() : null; ghost.visible = !!s; if (s) { ghost.position.set(s.x, 0.09, s.z); ghost.scale.setScalar(TRAPS[G.sel].doorway ? 1.7 : 1.2); }
  if (!paused) hud(dt); tickMusic(); if ($('comic').hidden) renderer.render(scene, camera); // the title page hides the 3D
}
title(); moveCamera(0, true); requestAnimationFrame(frame);
window.__nt = { scene, camera, G, L, step, begin, place, action, throwShoe, startBreakIn, save, renderer, tickFrame, moveCamera, GO, store };
