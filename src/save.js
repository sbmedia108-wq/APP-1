import { FEATS, TRAPS, TRAP_IDS, xpFor } from './rules.js';
const KEY = 'not-tonight-v1';
const fresh = () => ({ xp: 0, level: 1, points: 0, skills: {}, feats: {}, stars: {}, ducks: {}, look: { skin: '#d99a6c', hairCol: '#33201a', top: '#f0ad2b', legs: '#3f8a56', hair: 'curly', hat: 'none', extra: 'none' }, gore: true, sound: true, big: false, seen: {} });
export let save = fresh();
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') { const f = fresh(); save = { ...f, ...s, look: { ...f.look, ...s.look } }; } } catch { /* private mode: play on without saving */ } }
export function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* same */ } }
export function reset() { save = fresh(); store(); }
export const skill = (k) => save.skills[k] || 0;
export const hasTrap = (id) => (TRAPS[id].feat ? !!save.feats[TRAPS[id].feat] : save.level >= TRAPS[id].level);
export const myTraps = () => TRAP_IDS.filter(hasTrap);
export function addXp(n) {
  const ups = []; save.xp += n;
  while (save.xp >= xpFor(save.level)) { save.xp -= xpFor(save.level); save.level++; save.points++; ups.push(save.level); }
  store(); return ups;
}
export const starsAt = (h, n) => save.stars[h + '-' + n] || 0;
export const nightOpen = (h, n) => (n > 0 ? starsAt(h, n - 1) > 0 : h === 0 || starsAt(h - 1, 1) > 0);
export const allDucks = () => Object.keys(save.ducks).length >= 4;
export const featFor = (id) => FEATS[TRAPS[id].feat];
export const lookOpen = (o) => !Array.isArray(o) || !o[2] || (o[2] === 'ducks' ? allDucks() : save.level >= o[2]);
