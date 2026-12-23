import * as THREE from 'three';
import * as L from './layout.js';
import { HOUSES, LOOT_Y } from './houses.js';
import { buildWorld, disposeWorld, lootModel, trapModel, makeCharacter, animate, mesh, rbox, fuse } from './models.js';
import { TRAPS, COMBO, SHOE, TOPPLE, RADIO, KID, XP, LOOT_LIMIT, FEATS, NAMES, LINES, nightRules } from './rules.js';
import { save, store, skill, myTraps, addXp, starsAt } from './save.js';
import { sfx, music } from './audio.js';

export const G = { phase: 'menu', house: -1, night: 0, inv: {}, sel: 'marbles', burglars: [], traps: [], junk: [], loot: [], time: 0, move: { x: 0, z: 0 } };
export const ui = { toast() {}, say() {}, xp() {}, end() {}, phase() {}, hurt() {} }; // filled in by main.js

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export let scene, camera, moon, hemi, key; let world, dyn, parts, weather, gore, shoe, ring;
const ARROW = new THREE.ShapeGeometry(new THREE.Shape([[0, 0.5], [0.75, -0.1], [0.75, -0.45], [0, 0.1], [-0.75, -0.45], [-0.75, -0.1]].map((q) => new THREE.Vector2(...q))));
const tmp = new THREE.Object3D(), col = new THREE.Color();

export function initScene(aspect) {
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(38, aspect, 0.5, 90);
  hemi = new THREE.HemisphereLight('#ffffff', '#c9b8d8', 1.7); scene.add(hemi);
  moon = new THREE.DirectionalLight('#9db8ff', 1.5); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.03;
  Object.assign(moon.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 45 }); scene.add(moon, moon.target);
  key = new THREE.DirectionalLight('#ffe2bd', 0); scene.add(key, key.target); // lights faces in the menus only
  scene.fog = new THREE.Fog('#18264f', 24, 58);
  dyn = new THREE.Group(); scene.add(dyn);
  const pm = new THREE.InstancedMesh(rbox(0.12, 0.12, 0.12, 0.03), new THREE.MeshBasicMaterial(), 180);
  pm.frustumCulled = false; pm.setColorAt(0, col.set('#fff')); scene.add(pm); parts = { m: pm, a: Array.from({ length: 180 }, () => ({ life: 0 })), i: 0 };
  const wm = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.055), new THREE.MeshBasicMaterial(), 420); wm.frustumCulled = false; scene.add(wm);
  weather = { m: wm, a: Array.from({ length: 420 }, () => ({ x: 0, y: 0, z: 0, s: Math.random() * 6 })) };
  const gm = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 11), new THREE.MeshBasicMaterial({ color: '#b0121b', polygonOffset: true, polygonOffsetFactor: -2 }), 160);
  gm.frustumCulled = false; gm.count = 0; gm.receiveShadow = true; scene.add(gm); gore = { m: gm, i: 0 };
  ring = new THREE.Group(); scene.add(ring);
}

export function burst(x, y, z, colors, n, speed = 3, up = 3, g = 9) {
  for (let i = 0; i < n; i++) { const p = parts.a[(parts.i = (parts.i + 1) % parts.a.length)], a = Math.random() * 6.28, s = speed * (0.3 + Math.random()); Object.assign(p, { x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: up * (0.4 + Math.random()), life: 0.6 + Math.random() * 0.6, g, c: pick(colors), s: 0.6 + Math.random() }); }
}
function splat(x, z, amount) {
  if (!save.gore) { burst(x, 0.8, z, ['#ffffff', '#ffd84a'], Math.min(14, amount), 3, 3); return; }
  burst(x, 0.9, z, ['#c4161f', '#8f0d16', '#e0323a'], amount, 3.2, 4);
  for (let i = 0; i < Math.ceil(amount / 3); i++) {
    const a = Math.random() * 6.28, r = Math.random() * amount * 0.045, s = 0.07 + Math.random() * 0.2;
    tmp.position.set(x + Math.cos(a) * r, 0.05 + (gore.i % 20) * 0.0006, z + Math.sin(a) * r); tmp.rotation.set(-Math.PI / 2, 0, a); tmp.scale.set(s, s * (0.6 + Math.random() * 0.5), 1); tmp.updateMatrix();
    gore.m.setMatrixAt(gore.i % 160, tmp.matrix); gore.i++; gore.m.count = Math.min(160, gore.i);
  }
  gore.m.instanceMatrix.needsUpdate = true;
}

export function showHouse(i, dark = false) {
  if (G.house !== i) { if (world) disposeWorld(world); L.loadHouse(i); world = buildWorld(scene); G.house = i; world.root.traverse((o) => { if (o.isPointLight) o.userData.base = o.intensity; }); }
  const h = HOUSES[i]; G.dark = dark;
  scene.background = new THREE.Color(dark ? '#0b0a16' : h.sky); scene.fog.color.copy(scene.background); scene.fog.near = dark ? 15 : 24; scene.fog.far = dark ? 36 : 58;
  moon.color.set(dark ? '#7f8fd8' : h.moon); moon.intensity = dark ? 0.7 : 1.35; hemi.intensity = dark ? 0.6 : 1.7;
  weather.m.material.color.set({ snow: '#ffffff', petals: '#f9b6cf', fireflies: '#ffe98a' }[h.weather]);
  for (const p of weather.a) { p.x = L.YARD.x0 - 5 + Math.random() * (L.YARD.x1 - L.YARD.x0 + 10); p.z = L.YARD.z0 - 5 + Math.random() * (L.YARD.z1 - L.YARD.z0 + 10); p.y = Math.random() * 9; }
  world.duck.visible = !save.ducks[h.id];
}
const free = (o) => { o.removeFromParent(); o.traverse((q) => { if (q.geometry && q.geometry !== ARROW) q.geometry.dispose(); }); }; // hand GPU memory back
function clearRun() { for (const o of [...dyn.children]) free(o); G.traps = []; G.junk = []; G.loot = []; G.burglars = []; shoe = null; gore.m.count = gore.i = 0; ring.clear(); for (const d of Object.values(world.doors)) { d.open = 0; d.broken = false; } world.book.rotation.x = 0; world.book.position.y = 0; G.toppled = false; G.radioCd = 0; G.radioOn = 0; }

export const newKid = () => makeCharacter('kid', save.look);
export function menuPose() {
  G.phase = 'menu'; clearRun(); music(true);
  const e = L.ENTRIES[0], [dx, dz] = e.dir;
  const k = newKid(); k.root.position.set(e.x - 1.9, 0, e.z - 1.25); dyn.add(k.root);
  const s = makeCharacter('spindle'), c = makeCharacter('crumb'); s.root.position.set(e.out[0] - 0.55, 0, e.out[1] + 0.7); c.root.position.set(e.out[0] + 1.05, 0, e.out[1] + 1); s.root.rotation.y = 0.75; c.root.rotation.y = -0.7; dyn.add(s.root, c.root);
  if (G.dark) { s.eyes.visible = c.eyes.visible = true; }
  G.menu = { k, s, c, prank: 0, home: k.root.position.clone(), stage: new THREE.Vector3(e.x, 0, e.out[1] + 0.9) };
  G.kid = { x: k.root.position.x, z: k.root.position.z, c: k };
}
export function refreshKid() { if (!G.menu) return; const old = G.menu.k, k = newKid(); k.root.position.copy(old.root.position); k.root.rotation.copy(old.root.rotation); free(old.root); dyn.add(k.root); G.menu.k = k; G.kid.c = k; if (save.big) k.head.scale.setScalar(1.8); }

export function startNight(house, night) {
  const R = nightRules(house, night); G.R = R; G.night = night; showHouse(house, R.dark); clearRun(); G.menu = null;
  G.phase = 'prep'; G.refill = R.refill; G.over = 0;
  G.stats = { hits: 0, combos: 0, kos: 0, drops: 0, caught: 0, lost: 0, xp: 0, bestHit: 0 };
  const c = newKid(); dyn.add(c.root); if (save.big) c.head.scale.setScalar(1.8);
  const mid = L.H.entries.front, start = L.standBy(mid[1], mid[2] - 2);
  G.kid = { ...start, c, rot: 0, hearts: KID.hearts + skill('heart'), inv: 0, hide: null, shoeCd: 0, idle: 0, sp: 0 }; G.maxHearts = G.kid.hearts;
  G.inv = {}; const mine = myTraps(); for (const t of mine) G.inv[t] = 0;
  G.inv.marbles = 1; G.inv.paint = 1; for (let i = 0; i < skill('pockets'); i++) G.inv[pick(mine)]++;
  if (!mine.includes(G.sel)) G.sel = 'marbles';
  for (let i = 0; i < R.junk; i++) spawnJunk(i < mine.length ? mine[mine.length - 1 - i] : pick(mine));
  for (const f of L.FURNITURE.filter((q) => q.loot)) { const m = lootModel(f.loot); m.position.set(f.x, LOOT_Y[f.kind], f.z); dyn.add(m); G.loot.push({ id: f.loot, m, home: { x: f.x, z: f.z, y: LOOT_Y[f.kind] }, x: f.x, z: f.z, state: 'home' }); }
  ['spindle', 'crumb'].forEach((kind, i) => {
    const d = L.ENTRIES.find((e) => e.id === R.doors[i]), ch = makeCharacter(kind); ch.root.position.set(d.spawn[0], 0, d.spawn[1]); ch.eyes.visible = R.dark; dyn.add(ch.root);
    G.burglars.push({ kind, name: NAMES[kind], ch, x: d.spawn[0], z: d.spawn[1], rot: Math.atan2(-d.dir[0], -d.dir[1]), door: d, hp: R.hp, max: R.hp, state: 'wait', timer: 1 + i * 4, stun: 0, path: [], re: 0, vx: 0, vz: 0, speedK: kind === 'crumb' ? 0.94 : 1.04, steps: 0 });
  });
  for (const id of R.doors) { // arrows on the floor, pointing the way they'll come in
    const d = L.ENTRIES.find((e) => e.id === id), a = new THREE.Group(); a.position.set(d.x, 0.07, d.z); a.rotation.y = Math.atan2(-d.dir[0], -d.dir[1]); ring.add(a);
    for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(ARROW, new THREE.MeshBasicMaterial({ color: '#ff3b2a', transparent: true })); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI; m.position.z = i * 0.75 - 0.7; a.add(m); } }
  ui.phase('prep'); music(true);
}
function spawnJunk(id = pick(myTraps())) {
  for (let n = 0; n < 60; n++) {
    const [x0, x1, z0, z1] = L.H.box, x = x0 + 0.8 + Math.random() * (x1 - x0 - 1.6), z = z0 + 0.8 + Math.random() * (z1 - z0 - 1.6);
    if (!L.freeAt(x, z) || G.junk.some((j) => dist(j, { x, z }) < 1.8) || L.DOORWAYS.some((d) => dist(d, { x, z }) < 1.1)) continue;
    const g = new THREE.Group(); mesh(rbox(0.52, 0.42, 0.52, 0.06), '#c98f56', 0, 0.3, 0, g); mesh(rbox(0.54, 0.1, 0.14, 0.02), '#f2d06b', 0, 0.46, 0, g); fuse(g);
    const icon = trapModel(id); icon.scale.setScalar(0.42); if (icon.userData.swing) icon.userData.swing.position.y = 1.2; icon.position.y = 0.55; g.add(icon); g.position.set(x, 0, z); dyn.add(g);
    G.junk.push({ id, x, z, g }); return;
  }
}
export function startBreakIn() { if (G.phase !== 'prep') return; G.phase = 'night'; ring.clear(); ui.phase('night'); music(true, true); sfx.creak(); }

function gain(n, x, z, label) { G.stats.xp += n; ui.xp(n, x, z, label); }
function speak(b, key, chance = 1) { if (Math.random() < chance) ui.say(b, pick(LINES[key])); }

// ---- traps
export function placeSpot(id = G.sel) {
  const k = G.kid, T = TRAPS[id];
  if (T.doorway) { let best = null, bd = 2.1; for (const d of L.DOORWAYS) { const q = dist(d, k); if (q < bd && !G.traps.some((t) => t.door === d && t.T.doorway)) { bd = q; best = d; } } return best && { x: best.x, z: best.z, door: best, rot: best.axis === 'x' ? 0 : Math.PI / 2 }; }
  for (const f of [0.95, 0.5, 0]) { const x = k.x + Math.sin(k.rot) * f, z = k.z + Math.cos(k.rot) * f; if (L.freeAt(x, z) && L.canSee(k, { x, z }) && !G.traps.some((t) => !t.T.doorway && dist(t, { x, z }) < 0.95)) return { x, z, rot: k.rot }; }
  return null;
}
export function place() {
  if (!['prep', 'night'].includes(G.phase) || G.kid.hide) return; const id = G.sel;
  if (!G.inv[id]) return ui.toast(`No ${TRAPS[id].name.toLowerCase()} left. Grab some boxes.`);
  const s = placeSpot(); if (!s) return ui.toast(TRAPS[id].doorway ? 'That one needs a doorway.' : 'No room here.');
  const g = trapModel(id); g.position.set(s.x, 0, s.z); g.rotation.y = s.rot; dyn.add(g); G.inv[id]--;
  G.traps.push({ id, T: TRAPS[id], x: s.x, z: s.z, door: s.door, g, uses: TRAPS[id].uses || 1, cool: 0, gone: 0 }); sfx.place(); burst(s.x, 0.2, s.z, ['#fff3d0'], 6, 1.6, 1.5);
  if (!G.inv[id]) { const n = Object.keys(G.inv).find((q) => G.inv[q] > 0); if (n) G.sel = n; }
}
function damage(b, dmg, stun, opt = {}) {
  if (b.state === 'ko') return; const combo = b.stun > 0;
  dmg = Math.round(dmg * (1 + skill('nasty') * 0.08) * (combo ? COMBO : 1)); b.hp -= dmg; G.stats.hits++; G.stats.bestHit = Math.max(G.stats.bestHit, dmg);
  b.stun = Math.max(b.stun, stun); b.fall = !!opt.fall; b.vx = opt.vx || 0; b.vz = opt.vz || 0; b.path = [];
  gain(combo ? XP.hit + XP.combo : XP.hit, b.x, b.z, combo ? 'Combo!' : ''); if (combo) { G.stats.combos++; checkFeat('combo', G.stats.combos >= 3); }
  if (b.carry) { const l = b.carry; b.carry = null; l.state = 'dropped'; const p = L.standBy(b.x, b.z); l.x = p.x; l.z = p.z; l.m.position.set(p.x, 0.05, p.z); l.m.scale.setScalar(1); l.m.visible = true; b.ch.sack.visible = false; G.stats.drops++; ui.toast(`${b.name} dropped the ${L.LOOT_NAMES[l.id]}. Grab it!`); checkFeat('butterfingers', G.stats.drops >= 3); }
  if (opt.gore) splat(b.x, b.z, G.dark ? opt.gore * 1.5 : opt.gore);
  G.shake = Math.min(0.35, dmg / 160);
  if (b.hp <= 0) { b.hp = 0; b.state = 'ko'; b.stun = 0; b.ch.stars.visible = true; G.stats.kos++; gain(XP.ko, b.x, b.z, 'Out cold!'); sfx.ko(); speak(b, 'ko'); burst(b.x, 1.4, b.z, ['#ffd84a', '#ffffff'], 18, 3, 4); if (opt.gore > 9) splat(b.x, b.z, 24); if (G.burglars.every((q) => q.state === 'ko')) finish(true); }
  else speak(b, opt.gore > 5 && save.gore ? 'gore' : 'hit', 0.8);
}
function spring(t, b) {
  const T = t.T, a = Math.atan2(b.x - t.x, b.z - t.z), dir = T.id === 'confetti' ? a : b.rot; t.uses--; t.cool = 2.5; sfx[T.sound]();
  const colors = { paint: ['#e34f9a', '#ff8cc2'], glue: ['#e9f3a0'], ice: ['#dff6ff'], marbles: ['#e8443a', '#4e8fe0', '#f6c445'], confetti: ['#e34f9a', '#ffd84a', '#49b3ad', '#4e8fe0', '#ffffff'], zapper: ['#fff27a', '#8fdcff'], chilli: ['#ff7a2b', '#ff3a1f'], banana: ['#ffd84a'] }[t.id] || ['#fff3d0'];
  burst(t.x, 0.6, t.z, colors, t.id === 'confetti' ? 60 : 16, t.id === 'confetti' ? 6 : 3, t.id === 'confetti' ? 7 : 3.4);
  const hit = (q) => damage(q, T.dmg, T.stun, { fall: T.fall, gore: T.gore, vx: T.slide ? Math.sin(dir) * T.slide : 0, vz: T.slide ? Math.cos(dir) * T.slide : 0 });
  hit(b); if (t.id === 'confetti') for (const q of G.burglars) if (q !== b && dist(q, t) < 2.6) hit(q);
  if (t.id === 'zapper') b.zap = 1.1; if (t.id === 'paint') b.paint = 6;
  if (T.hot && b.state !== 'ko') { b.state = 'hot'; b.timer = T.hot; b.re = 0; speak(b, 'hot'); }
  if (t.g.userData.jaws) t.g.userData.jaws.forEach((j, i) => { j.rotation.x = (i ? 1 : -1) * -0.25; });
  if (t.uses <= 0) t.gone = t.id === 'glue' || t.id === 'bear' ? T.stun : 1.1;
}
export function throwShoe() {
  const k = G.kid; if (!['prep', 'night'].includes(G.phase) || k.shoeCd > 0 || k.hide || shoe) return;
  let a = k.rot, best = SHOE.range; for (const b of G.burglars) if (b.state !== 'ko' && b.state !== 'away') { const d = dist(b, k); if (d < best && L.canSee(k, b)) { best = d; a = Math.atan2(b.x - k.x, b.z - k.z); } }
  k.rot = a; k.shoeCd = SHOE.cooldown - skill('arm') * 0.7; const g = new THREE.Group(); mesh(rbox(0.16, 0.12, 0.36, 0.05), '#d9402f', 0, 0, 0, g); mesh(rbox(0.17, 0.05, 0.38, 0.02), '#ffffff', 0, -0.07, 0, g); fuse(g); dyn.add(g);
  shoe = { x: k.x, z: k.z, y: 0.95, dx: Math.sin(a), dz: Math.cos(a), d: 0, g }; sfx.throw();
}

// ---- what the big button does right now
export function action() {
  const k = G.kid; if (!['prep', 'night'].includes(G.phase)) return null; if (k.hide) return { label: 'Get out', do: () => { const p = L.standBy(k.hide.x, k.hide.z); k.x = p.x; k.z = p.z; k.hide = null; sfx.hide(); } };
  const near = (f, r = 0.75) => Math.max(0, Math.abs(k.x - f.x) - f.w / 2) + Math.max(0, Math.abs(k.z - f.z) - f.d / 2) < r;
  if (world.duck.visible && dist(k, { x: H().duck[0], z: H().duck[1] }) < 1.1) return { label: 'Golden duck?!', do: findDuck };
  for (const f of L.FURNITURE) if (near(f)) {
    if (f.hide) return { label: `Hide in ${f.label}`, do: () => hideIn(f) };
    if (f.gadget === 'topple' && !G.toppled) return { label: 'Push bookcase', do: () => topple(f) };
    if (f.gadget === 'radio' && G.radioCd <= 0) return { label: 'Blast radio', do: () => blast(f) };
  }
  for (const f of [...L.FURNITURE, ...L.YARD_THINGS]) if (EGGS[f.kind] && near(f)) return { label: EGGS[f.kind].label, egg: true, do: () => { const e = EGGS[f.kind]; ui.toast(pick(e.say)); sfx[e.sound || 'pickup'](); burst(f.x, 1.3, f.z, e.c || ['#ffd84a'], 10, 2, 3); if (f.kind === 'gnome') gnome(f); } };
  return null;
}
const H = () => L.H;
const EGGS = {
  fridge: { label: 'Raid fridge', say: ['One slice of cheese. It has a name tag: "NOT YOURS".', 'A pizza from 2019. It blinked.', 'You drink milk from the carton. Power move.'] },
  snowman: { label: 'Talk to snowman', say: ['The snowman saw nothing. The snowman wants no trouble.', '"I have seen what you did to that man\'s face," says the snowman.'], c: ['#ffffff'] },
  gnome: { label: 'Poke gnome', say: ['The gnome was not there yesterday.', 'You feel judged by a gnome.', 'The gnome whispers: "check the corners for ducks".'], sound: 'creak', c: ['#d9402f'] },
  flamingo: { label: 'Honk flamingo', say: ['HONK. Nobody knows why it honks.', 'The flamingo is 40% air and 60% attitude.'], sound: 'quack', c: ['#f27aa5'] },
  barbie: { label: 'Turn sausages', say: ['Perfectly done. At one in the morning.', 'You name the burnt one Crumb.'], c: ['#ff7a2b', '#555555'] },
  piano: { label: 'Play piano', say: ['Dun dun DUNNN.', 'You play the only four notes you know. Menacingly.'], sound: 'win' },
  fountain: { label: 'Make a wish', say: ['You wish for more marbles.', 'Someone threw in 37 pesos and a tooth.'], c: ['#8fdcf0'] },
  bonsai: { label: 'Trim bonsai', say: ['Snip. That was 80 years of work.', 'It looks like a smaller bonsai now.'], c: ['#4fa066'] },
  sofa: { label: 'Stroke cat', say: ['The cat has seen everything. The cat will not testify.', 'Purr. It does not care that you are being robbed.', 'It bites you. Gently. You earned that.'], sound: 'creak', c: ['#f08a3c', '#ffffff'] },
  tree: { label: 'Water plant', say: ['The plant is plastic. You have watered it for six years.'], c: ['#8fdcf0'] },
};
function gnome(f) { G.gnome = (G.gnome || 0) + 1; if (G.gnome === 5) { G.inv.marbles += 5; ui.toast('The gnome respects you. Five marbles.'); sfx.level(); burst(f.x, 1, f.z, ['#e8443a', '#4e8fe0', '#f6c445'], 40, 4, 6); } }
function findDuck() { save.ducks[H().id] = 1; store(); world.duck.visible = false; sfx.quack(); burst(H().duck[0], 0.4, H().duck[1], ['#ffd23d'], 30, 3, 5); const n = Object.keys(save.ducks).length; gain(XP.duck, G.kid.x, G.kid.z, 'Quack!'); ui.toast(n >= 4 ? 'All four golden ducks! The duck hat is yours.' : `Golden duck ${n} of 4. Something is happening.`); }
function hideIn(f) { const k = G.kid; if (G.burglars.some((b) => b.state === 'chase' && b.stun <= 0 && dist(b, k) < 3.2 && L.canSee(b, k))) { ui.toast('They\'re watching you! Break line of sight first.'); return; } k.hide = f; sfx.hide(); }
function topple(f) { G.toppled = true; G.topT = 0; sfx.crash(); burst(f.x, 0.6, f.z + 1.3, ['#d9402f', '#f2b632', '#2f8f86', '#fff3d0'], 30, 4, 4); G.shake = 0.3; for (const b of G.burglars) if (Math.abs(b.x - f.x) < 1.6 && b.z > f.z && b.z < f.z + 3) damage(b, TOPPLE.dmg, TOPPLE.stun, { fall: true, gore: 6 }); }
function blast(f) { G.radioCd = RADIO.cooldown; G.radioOn = RADIO.lure; sfx.win(); let n = 0; for (const b of G.burglars) if (['seek', 'chase', 'bag'].includes(b.state) && !b.carry && b.broke) { b.state = 'lured'; b.timer = RADIO.lure; b.re = 0; b.path = []; b.spot = L.standBy(f.x, f.z); n++; } ui.toast(n ? 'They love this song.' : 'Tune! Nobody inside to hear it yet.'); }

function checkFeat(id, ok) { if (!ok || save.feats[id]) return; save.feats[id] = 1; store(); const T = TRAPS[FEATS[id].trap]; sfx.level(); G.newTraps = [...(G.newTraps || []), FEATS[id].trap]; ui.toast(`${FEATS[id].name}! New trap unlocked: ${T.name}.`, true); }

function finish(win) {
  if (G.phase !== 'night') return; G.phase = 'done'; G.win = win; G.over = 2.6; music(false); (win ? sfx.win : sfx.lose)(); ui.phase('done');
  const s = G.stats; s.lost = G.loot.filter((l) => l.state === 'gone').length;
  if (win) { s.xp += XP.win + (6 - s.lost) * XP.kept + (s.caught ? 0 : XP.ghost) + (s.lost ? 0 : XP.spotless); checkFeat('spotless', !s.lost); checkFeat('ghost', !s.caught);
    s.stars = 1 + (s.lost <= 1 ? 1 : 0) + (!s.lost && !s.caught ? 1 : 0); s.first = !starsAt(G.house, G.night); const key = G.house + '-' + G.night; save.stars[key] = Math.max(starsAt(G.house, G.night), s.stars);
    for (let i = 0; i < 3; i++) burst(G.kid.x + i - 1, 2, G.kid.z, ['#e34f9a', '#ffd84a', '#49b3ad', '#ffffff'], 25, 4, 6); }
  const before = save.level; s.ups = addXp(s.xp); s.from = before; if (s.ups.length) for (const id in TRAPS) if (TRAPS[id].level > before && TRAPS[id].level <= save.level) G.newTraps = [...(G.newTraps || []), id];
}

// ---- burglar brain
const shutFor = (b) => L.ENTRIES.filter((d) => !world.doors[d.id].broken && d !== b.door);
function goTo(b, p) { b.path = L.findPath(b, p, shutFor(b)) || []; }
function walk(b, speed, dt) {
  const p = b.path[0]; if (!p) return true; const d = dist(p, b);
  if (d < 0.22) { b.path.shift(); return !b.path.length; }
  const a = Math.atan2(p.x - b.x, p.z - b.z); b.rot += Math.atan2(Math.sin(a - b.rot), Math.cos(a - b.rot)) * Math.min(1, dt * 10);
  const s = Math.min(d, speed * b.speedK * dt); b.x += ((p.x - b.x) / d) * s; b.z += ((p.z - b.z) / d) * s; return false;
}
function sees(b) {
  const k = G.kid; if (k.hide || k.inv > 0) return false; const d = dist(b, k); if (d > (G.dark ? 6 : 7.5)) return false;
  const a = Math.atan2(k.x - b.x, k.z - b.z), f = Math.cos(a - b.rot); return (f > 0.25 || d < 1.7) && L.canSee(b, k);
}
function think(b, dt) {
  const R = G.R, k = G.kid; let mode = 'idle', rate = 1;
  b.zap = Math.max(0, (b.zap || 0) - dt); b.paint = Math.max(0, (b.paint || 0) - dt);
  if (b.state === 'ko') return animate(b.ch, 'ko', dt);
  if (b.stun > 0) {
    b.stun -= dt; b.ch.stars.visible = b.stun > 0;
    if (Math.hypot(b.vx, b.vz) > 0.3) { b.x += b.vx * dt; b.z += b.vz * dt; const q = { x: b.x, z: b.z }; L.collide(q, 0.35); if (dist(q, b) > 0.02) { b.vx *= 0.4; b.vz *= 0.4; } b.x = q.x; b.z = q.z; const f = Math.exp(-dt * 2.4); b.vx *= f; b.vz *= f; }
    if (b.stun <= 0 && b.state !== 'hot' && b.broke) { b.state = 'seek'; b.goal = null; }
    animate(b.ch, b.fall ? 'fall' : 'stuck', dt); checkTraps(b); return;
  }
  b.re -= dt;
  switch (b.state) {
    case 'wait': b.timer -= dt; if (b.timer <= 0) { b.state = 'approach'; goTo(b, { x: b.door.out[0], z: b.door.out[1] }); speak(b, 'arrive'); } break;
    case 'approach': mode = 'walk'; if (walk(b, R.walk, dt)) { b.state = 'pick'; b.timer = R.pick; ui.toast(`${b.name} is picking the ${b.door.label}!`); } break;
    case 'pick': mode = 'work'; b.rot = Math.atan2(-b.door.dir[0], -b.door.dir[1]); b.timer -= dt; b.steps += dt; if (b.steps > 0.35) { b.steps = 0; sfx.pick(); }
      if (b.timer <= 0) { world.doors[b.door.id].broken = true; b.broke = true; b.state = 'seek'; b.goal = null; sfx.door(); ui.toast(`${b.name} is in!`, true); G.shake = 0.15; } break;
    case 'seek': {
      if (sees(b)) { b.state = 'chase'; b.lost = 0; b.re = 0; sfx.spotted(); speak(b, 'chase'); break; }
      if (!b.goal || !['home', 'dropped'].includes(b.goal.state)) {
        const taken = G.burglars.map((q) => q !== b && q.goal), free = G.loot.filter((l) => ['home', 'dropped'].includes(l.state) && !taken.includes(l)); b.goal = free.sort((p, q) => dist(p, b) + (p.r ||= Math.random() * 6) - dist(q, b) - (q.r ||= Math.random() * 6))[0];
        if (!b.goal) { if (!b.path.length) goTo(b, L.standBy(k.x, k.z)); } else goTo(b, b.goal); speak(b, 'seek', 0.5);
      }
      mode = 'walk'; if (walk(b, R.walk, dt) && b.goal) { b.state = 'bag'; b.timer = 2; } break; }
    case 'bag': mode = 'work'; if (b.goal) b.rot = Math.atan2(b.goal.x - b.x, b.goal.z - b.z); if (!b.goal || !['home', 'dropped'].includes(b.goal.state)) { b.state = 'seek'; b.goal = null; break; }
      b.timer -= dt; if (b.timer <= 0) { const l = b.goal; l.state = 'carried'; l.m.visible = false; b.carry = l; b.goal = null; b.ch.sack.visible = true; b.state = 'flee'; sfx.steal(); speak(b, 'bag'); ui.toast(`${b.name} has the ${L.LOOT_NAMES[l.id]}. Stop them!`, true); b.exit = L.ENTRIES.filter((d) => world.doors[d.id].broken).sort((p, q) => dist(p, b) - dist(q, b))[0]; goTo(b, { x: b.exit.spawn[0], z: b.exit.spawn[1] }); } break;
    case 'flee': mode = 'walk'; rate = 1.25; if (walk(b, R.walk * 1.18, dt)) { b.carry.state = 'gone'; b.carry = null; b.ch.sack.visible = false; b.state = 'away'; b.timer = 6; b.ch.root.visible = false; G.stats.lost++; sfx.caught(); ui.hurt(); const left = LOOT_LIMIT - G.stats.lost; if (left <= 0) { G.why = 'They cleaned the place out.'; finish(false); } else ui.toast(`Gone! ${left} more and it's over.`, true); } break;
    case 'away': b.timer -= dt; if (b.timer <= 0) { b.ch.root.visible = true; b.state = 'seek'; b.goal = null; b.path = []; } break;
    case 'chase': {
      mode = 'run'; const see = sees(b); b.lost = see ? 0 : b.lost + dt; if (see) { b.lx = k.x; b.lz = k.z; }
      if (b.lost > 2.6) { b.state = 'seek'; b.goal = null; speak(b, 'lost'); break; }
      if (b.re <= 0) { b.re = 0.3; goTo(b, { x: b.lx ?? k.x, z: b.lz ?? k.z }); }
      const d = dist(b, k); if (see && d < 1.6) { const s = R.run * b.speedK * dt; b.rot = Math.atan2(k.x - b.x, k.z - b.z); b.x += ((k.x - b.x) / (d || 1)) * Math.min(s, d); b.z += ((k.z - b.z) / (d || 1)) * Math.min(s, d); const q = { x: b.x, z: b.z }; L.collide(q, 0.3); b.x = q.x; b.z = q.z; } else walk(b, R.run, dt);
      break; }
    case 'lured': b.timer -= dt; if (b.re <= 0 && !b.path.length && dist(b, b.spot) > 0.8) { b.re = 1; goTo(b, b.spot); } if (walk(b, R.walk * 1.15, dt)) { mode = 'stuck'; rate = 0.6; if (!b.danced) { b.danced = true; speak(b, 'lure'); } } else mode = 'walk'; if (b.timer <= 0) { b.state = 'seek'; b.goal = null; b.danced = false; } break;
    case 'hot': b.timer -= dt; mode = 'run'; rate = 1.5; if (b.re <= 0 && !b.path.length) { b.re = 0.8; const s = b.door.spawn; goTo(b, { x: s[0] * 0.92 + (Math.random() - 0.5) * 4, z: s[1] * 0.92 + (Math.random() - 0.5) * 4 }); } walk(b, 5, dt); if (Math.random() < dt * 14) burst(b.x, 1.6, b.z, ['#ff7a2b', '#ffc23d'], 2, 0.6, 2, -2); if (b.timer <= 0) { b.state = b.broke ? 'seek' : 'approach'; b.goal = null; b.path = []; if (!b.broke) goTo(b, { x: b.door.out[0], z: b.door.out[1] }); } break;
  }
  // grab the kid
  if (['chase', 'seek'].includes(b.state) && !k.hide && k.inv <= 0 && dist(b, k) < 0.72 && L.canSee(b, k)) {
    k.hearts--; k.inv = 3; G.stats.caught++; sfx.caught(); ui.hurt(); G.shake = 0.3; b.stun = 1.3; b.fall = false; burst(k.x, 1.2, k.z, ['#ff5a6a', '#ffffff'], 14); ui.say(b, 'Gotcha! OW. You BIT me!');
    if (k.hearts <= 0) { G.why = 'They shut you in the cupboard and ate your crisps.'; finish(false); } else ui.toast('You wriggled free. Run!', true);
  }
  checkTraps(b); animate(b.ch, mode, dt, rate);
}
function checkTraps(b) {
  if (b.state === 'away' || b.state === 'ko') return;
  for (const t of G.traps) if (t.uses > 0 && t.cool <= 0 && dist(t, b) < t.T.r * 0.8 && (!t.last || t.last !== b || t.cool <= 0)) { t.last = b; spring(t, b); if (b.state === 'ko') return; }
}

// ---- one tick of the world
export function step(dt) {
  G.time += dt; const k = G.kid, playing = G.phase === 'prep' || G.phase === 'night';
  if (G.phase === 'menu') { menuTick(dt); fx(dt); return; }
  if (playing) {
    const m = Math.hypot(G.move.x, G.move.z);
    if (k.hide) { if (m > 0.6) { k.wig = (k.wig || 0) + dt; if (k.wig > 0.35) { action().do(); k.wig = 0; } } else k.wig = 0; }
    else if (m > 0.12) { const s = KID.speed * (1 + skill('feet') * 0.04) * (k.inv > 1.2 ? 1.25 : 1) * Math.min(1, m); k.rot = Math.atan2(G.move.x, G.move.z); k.x += (G.move.x / m) * s * dt; k.z += (G.move.z / m) * s * dt; L.collide(k, KID.r); k.idle = 0; k.sp = Math.min(1, m); }
    else { k.sp = 0; k.idle += dt; }
    k.inv = Math.max(0, k.inv - dt); k.shoeCd = Math.max(0, k.shoeCd - dt); G.radioCd -= dt; G.radioOn -= dt;
    for (let i = G.junk.length - 1; i >= 0; i--) { const j = G.junk[i]; if (!k.hide && dist(j, k) < 0.75) { G.inv[j.id] = (G.inv[j.id] || 0) + 1; if (!G.inv[G.sel]) G.sel = j.id; free(j.g); G.junk.splice(i, 1); sfx.pickup(); burst(j.x, 0.6, j.z, ['#ffd84a', '#ffffff'], 8, 2, 3); ui.xp(0, j.x, j.z, TRAPS[j.id].name); } }
    for (const l of G.loot) if (l.state === 'dropped' && !k.hide && dist(l, k) < 0.8) { l.state = 'home'; l.x = l.home.x; l.z = l.home.z; l.m.position.set(l.home.x, l.home.y, l.home.z); sfx.pickup(); gain(15, k.x, k.z, 'Rescued!'); }
    if (G.phase === 'night') { // no clock while setting up: they come when the player says so
      G.refill -= dt; if (G.refill <= 0) { G.refill = G.R.refill; if (G.junk.length < 8) spawnJunk(); } for (const b of G.burglars) { think(b, dt); if (G.phase !== 'night') break; } }
  } else if (G.phase === 'done') { G.over -= dt; for (const b of G.burglars) animate(b.ch, b.state === 'ko' ? 'ko' : 'stuck', dt, b.state === 'ko' ? 1 : 0.6); if (G.over <= 0) { G.phase = 'end'; ui.end(); } }
  // shoe
  if (shoe) { const s = shoe, v = SHOE.speed * dt; s.x += s.dx * v; s.z += s.dz * v; s.d += v; s.g.position.set(s.x, s.y + Math.sin((s.d / SHOE.range) * 3.14) * 0.4, s.z); s.g.rotation.x += dt * 18; s.g.rotation.y = Math.atan2(s.dx, s.dz);
    const b = G.burglars.find((q) => q.state !== 'ko' && q.state !== 'away' && dist(q, s) < 0.65), wall = L.WALLS.some((w) => Math.abs(s.x - w.x) < w.w / 2 && Math.abs(s.z - w.z) < w.d / 2);
    if (b && G.phase === 'night') { sfx.bonk(); burst(s.x, 1.3, s.z, ['#ffffff', '#ffd84a'], 10); const st = b.stun, f = b.fall; damage(b, SHOE.dmg + skill('arm') * 3, Math.max(st, SHOE.stun), { fall: st > 0 && f }); }
    if (b || wall || s.d > SHOE.range) { free(s.g); shoe = null; } }
  // traps on show
  for (let i = G.traps.length - 1; i >= 0; i--) { const t = G.traps[i], u = t.g.userData; t.cool = Math.max(0, t.cool - dt);
    if (u.swing) u.swing.rotation.x = t.cool > 0 || t.gone ? Math.sin(G.time * 9) * 1.2 : Math.sin(G.time * 2 + t.x) * 0.1; if (u.blade) u.blade.rotation.z += dt * 9; if (u.flip) u.flip.rotation.x += ((t.gone ? -1.5 : 0) - u.flip.rotation.x) * Math.min(1, dt * 20); if (u.spark) { u.spark.visible = Math.sin(G.time * 23) > 0.2; }
    if (t.gone) { t.gone -= dt; if (t.gone <= 0) { free(t.g); G.traps.splice(i, 1); } else if (t.gone < 0.3) t.g.scale.setScalar(t.gone / 0.3); } }
  for (const j of G.junk) { j.g.position.y = Math.abs(Math.sin(G.time * 2.4 + j.x)) * 0.1; j.g.rotation.y += dt * 0.9; }
  for (const l of G.loot) if (l.state === 'dropped') l.m.rotation.y += dt * 3; else l.m.rotation.y = 0;
  k.c.root.visible = !k.hide && (k.inv <= 0 || Math.sin(G.time * 30) > -0.3); k.c.root.position.set(k.x, 0, k.z);
  const kr = k.c.root.rotation; kr.y += Math.atan2(Math.sin(k.rot - kr.y), Math.cos(k.rot - kr.y)) * Math.min(1, dt * 14);
  if (G.phase === 'done' && G.win) { animate(k.c, 'stuck', dt, 1.2); } else if (k.idle > 12 && playing) { kr.y += dt * 6; animate(k.c, 'stuck', dt, 0.8); } else animate(k.c, k.sp ? 'run' : 'idle', dt, 0.6 + k.sp * 0.4);
  for (const b of G.burglars) { b.ch.root.position.set(b.x, 0, b.z); b.ch.root.rotation.y = b.rot; b.ch.tilt.position.x = b.zap ? (Math.random() - 0.5) * 0.12 : 0; b.ch.tilt.visible = true; if (b.zap) { const f = Math.sin(G.time * 45) > 0; b.ch.eyes.visible = f; if (f && Math.random() < 0.4) burst(b.x, 1.2, b.z, ['#fff27a', '#8fdcff'], 2, 3, 2, 0); } else b.ch.eyes.visible = G.dark; if (b.paint && Math.random() < dt * 5) burst(b.x, 1.4, b.z, ['#e34f9a'], 1, 0.4, 0.2); }
  if (G.toppled) { const a = world.book; G.topT = Math.min(1, G.topT + dt * 2.6); a.rotation.x = (G.topT * G.topT) * 1.45; a.position.y = G.topT * 0.12; }
  fx(dt);
}
function menuTick(dt) {
  const { k, s, c } = G.menu; G.menu.prank = Math.max(0, G.menu.prank - dt); animate(k, G.menu.wave > 0 ? 'stuck' : 'idle', dt); G.menu.wave = Math.max(0, (G.menu.wave || 0) - dt);
  const dr = !!G.menu.dress; k.root.position.copy(dr ? G.menu.stage : G.menu.home); s.root.visible = c.root.visible = !dr; if (dr) k.root.rotation.y = 0.25 + Math.sin(G.time * 0.8) * 0.45;
  if (!dr) k.root.rotation.y = Math.sin(G.time * 0.7) * 0.2; for (const b of [s, c]) { animate(b, G.menu.prank ? 'fall' : 'idle', dt); b.stars.visible = G.menu.prank > 0; }
}
export function prank() { if (!G.menu || G.menu.prank) return; G.menu.prank = 2.6; sfx.slip(); const p = G.menu.s.root.position; burst(p.x + 0.8, 0.3, p.z, ['#e8443a', '#4e8fe0', '#f6c445'], 40, 4, 5); G.pranks = (G.pranks || 0) + 1; }

function fx(dt) {
  let n = 0; for (const p of parts.a) { if (p.life > 0) { p.life -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.04) { p.y = 0.04; p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; } tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(p.life * 9, p.life * 7, 0); tmp.scale.setScalar(p.s * Math.min(1, p.life * 3)); tmp.updateMatrix(); parts.m.setMatrixAt(n, tmp.matrix); parts.m.setColorAt(n, col.set(p.c)); n++; } }
  parts.m.count = n; parts.m.instanceMatrix.needsUpdate = true; if (parts.m.instanceColor) parts.m.instanceColor.needsUpdate = true;
  const w = L.H.weather; n = 0; for (const p of weather.a) { p.s += dt; if (w === 'fireflies') { if (n >= 70) break; p.x += Math.sin(p.s * 0.7) * dt * 0.6; p.z += Math.cos(p.s * 0.9) * dt * 0.6; tmp.position.set(p.x, 0.6 + (p.y % 2) + Math.sin(p.s) * 0.3, p.z); tmp.scale.setScalar(Math.max(0, Math.sin(p.s * 2)) * 0.9); } else { p.y -= dt * (w === 'snow' ? 1.3 : 0.8); p.x += Math.sin(p.s) * dt * (w === 'petals' ? 0.9 : 0.35); if (p.y < 0) p.y = 9; tmp.position.set(p.x, p.y, p.z); tmp.rotation.set(p.s, p.s, 0); tmp.scale.setScalar(L.inHouse(p) ? 0 : 1); } tmp.updateMatrix(); weather.m.setMatrixAt(n++, tmp.matrix); }
  weather.m.count = n; weather.m.instanceMatrix.needsUpdate = true;
  for (const d of Object.values(world.doors)) { const near = d.broken || (['prep', 'night'].includes(G.phase) && dist(d.def, G.kid) < 1.5); d.open += ((near ? 1 : 0) - d.open) * Math.min(1, dt * 9); d.pivot.rotation.y = d.open * 1.9; }
  if (world.flame) world.flame.scale.y = 1 + Math.sin(G.time * 11) * 0.15 + Math.sin(G.time * 17) * 0.1; world.radio.rotation.z = G.radioOn > 0 ? Math.sin(G.time * 24) * 0.12 : 0; world.duck.rotation.y += dt; for (const a of ring.children) a.children.forEach((m, i) => { m.material.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(G.time * 5 - i * 1.1)); });
  let i = 0; for (const o of world.root.children) if (o.isPointLight) { i++; const f = G.dark ? (Math.sin(G.time * (7 + i)) + Math.sin(G.time * 13.7 + i * 3) > 1.25 ? 0.12 : 0.62) : 1; o.intensity = o.userData.base * f; o.color.set(G.dark && G.phase === 'night' ? '#ff7a52' : '#ffc27a'); }
}

const cp = new THREE.Vector3(), ct = new THREE.Vector3(), wantP = new THREE.Vector3(), wantT = new THREE.Vector3(); let camInit = false;
export function moveCamera(dt, snap = false) {
  const k = G.kid, asp = camera.aspect, far = asp < 1 ? 1.55 : asp < 1.5 ? 1.15 : 1;
  if (G.phase === 'menu') {
    if (G.menu.dress) { const p = G.menu.k.root.position; wantT.set(p.x + (asp > 1 ? 1.05 : 0), asp > 1 ? 0.8 : 0.15, p.z); wantP.set(p.x + (asp > 1 ? 1.05 : 0), 1.5, p.z + 4.6 * (asp < 1 ? 1.25 : 1)); }
    else { const t = G.time * 0.12, e = L.ENTRIES[0]; wantT.set(e.x + (asp > 1 ? -2.5 : 0), asp > 1 ? 0.7 : 3.2, e.z - 1.4); wantP.set(e.x - (asp > 1 ? 1.7 : 0) + Math.sin(t) * 1.4, 5.4 * (asp < 1 ? 1.2 : 1), e.z + 9.5 * (asp < 1 ? 1.3 : 1)); }
  } else { wantT.set(k.x, 0.6, k.z - 0.5); wantP.set(k.x, 12.6 * far, k.z + 9.6 * far); }
  const f = snap || !camInit ? 1 : 1 - Math.exp(-dt * 5); cp.lerp(wantP, f); ct.lerp(wantT, f); camInit = true; G.shake = Math.max(0, (G.shake || 0) - dt * 0.8); const s = G.shake;
  camera.position.set(cp.x + (Math.random() - 0.5) * s, cp.y + (Math.random() - 0.5) * s, cp.z); camera.lookAt(ct);
  key.intensity = G.phase === 'menu' ? (G.menu.dress ? 2.2 : 1.1) : 0; key.position.set(cp.x + 2, cp.y + 2, cp.z); key.target.position.copy(ct);
  moon.target.position.set(ct.x, 0, ct.z); moon.position.set(ct.x - 9, 17, ct.z + 9);
}
