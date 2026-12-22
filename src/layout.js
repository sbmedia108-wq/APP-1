// Level data for the loaded house + navigation. No rendering in here, so it can be tested alone.
import { HOUSES, SIZE, HIDES } from './houses.js';
export const DOOR_W = 1.8;
export let H, YARD, DOORWAYS, ENTRIES, WALLS, FURNITURE, YARD_THINGS, SOLIDS;
export const LOOT_NAMES = { console: 'games console', trophy: 'trophy', clock: "grandad's clock", telly: 'telly', teapot: 'silver teapot', piggy: 'piggy bank' };
const ENTRY_LABEL = { front: 'front door', back: 'back door', side: 'side door' };

export function loadHouse(i) {
  H = HOUSES[i];
  const [x0, x1, z0, z1] = H.box; YARD = { x0: H.yard[0], x1: H.yard[1], z0: H.yard[2], z1: H.yard[3] };
  // axis 'x' = the wall runs along x (you walk through it in z)
  DOORWAYS = H.doors.map(([axis, x, z], n) => ({ id: 'd' + n, axis, x, z }));
  for (const [id, [axis, x, z]] of Object.entries(H.entries)) {
    const sx = axis === 'z' ? Math.sign(x) : 0, sz = axis === 'x' ? Math.sign(z) : 0;
    DOORWAYS.push({ id, axis, x, z, entry: true, label: ENTRY_LABEL[id], out: [x + sx * 1.4, z + sz * 1.4], dir: [sx, sz],
      spawn: [sx ? (sx > 0 ? YARD.x1 : YARD.x0) - sx : x, sz ? (sz > 0 ? YARD.z1 : YARD.z0) - sz : z] });
  }
  ENTRIES = DOORWAYS.filter((d) => d.entry);
  WALLS = [];
  const run = (axis, fixed, from, to, h, ext) => {
    const gaps = DOORWAYS.filter((d) => d.axis === axis && (axis === 'x' ? d.z : d.x) === fixed)
      .map((d) => (axis === 'x' ? d.x : d.z)).filter((g) => g > from && g < to).sort((a, b) => a - b);
    let s = from;
    for (const g of [...gaps, null]) {
      const e = g === null ? to : g - DOOR_W / 2, mid = (s + e) / 2, len = e - s;
      if (len > 0.01) WALLS.push(axis === 'x' ? { x: mid, z: fixed, w: len, d: 0.25, h, ext, axis } : { x: fixed, z: mid, w: 0.25, d: len, h, ext, axis });
      if (g !== null) s = g + DOOR_W / 2;
    }
  };
  run('x', z0, x0, x1, 2.5, 'back'); run('x', z1, x0, x1, 0.95, 'front'); run('z', x0, z0, z1, 1.25, 'side'); run('z', x1, z0, z1, 1.25, 'side');
  for (const [axis, fixed, from, to] of H.walls) run(axis, fixed, from, to, 1.25, '');
  const thing = ([kind, x, z, loot]) => ({ kind, x, z, w: SIZE[kind][0], d: SIZE[kind][1], loot, hide: kind in HIDES, label: HIDES[kind] || kind, gadget: kind === 'bookcase' ? 'topple' : kind === 'radio' ? 'radio' : null });
  FURNITURE = H.furniture.map(thing); YARD_THINGS = H.garden.map(thing);
  SOLIDS = [...WALLS, ...FURNITURE, ...YARD_THINGS];
  buildGrid();
}

// Circle vs boxes. Slides along whatever it touches.
export function collide(p, r) {
  for (let pass = 0; pass < 2; pass++) for (const s of SOLIDS) {
    const cx = Math.max(s.x - s.w / 2, Math.min(p.x, s.x + s.w / 2));
    const cz = Math.max(s.z - s.d / 2, Math.min(p.z, s.z + s.d / 2));
    const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r; }
    else {
      const px = s.w / 2 + r - Math.abs(p.x - s.x), pz = s.d / 2 + r - Math.abs(p.z - s.z);
      if (px < pz) p.x += p.x < s.x ? -px : px; else p.z += p.z < s.z ? -pz : pz;
    }
  }
  p.x = Math.max(YARD.x0 + r, Math.min(YARD.x1 - r, p.x));
  p.z = Math.max(YARD.z0 + r, Math.min(YARD.z1 - r, p.z));
}

const C = 0.5; let NX, NZ, grid;
const cx = (i) => YARD.x0 + ((i % NX) + 0.5) * C, cz = (i) => YARD.z0 + (Math.floor(i / NX) + 0.5) * C;
function buildGrid() {
  NX = (YARD.x1 - YARD.x0) / C; NZ = (YARD.z1 - YARD.z0) / C; grid = new Uint8Array(NX * NZ);
  for (let i = 0; i < grid.length; i++) {
  const x = cx(i), z = cz(i), pad = 0.3;
  grid[i] = SOLIDS.some((s) => Math.abs(x - s.x) < s.w / 2 + pad && Math.abs(z - s.z) < s.d / 2 + pad) ? 1 : 0;
  }
}
export const freeAt = (x, z) => {
  const a = Math.floor((x - YARD.x0) / C), b = Math.floor((z - YARD.z0) / C);
  return a >= 0 && b >= 0 && a < NX && b < NZ && !grid[b * NX + a];
};
function nearestFree(x, z) {
  let best = 0, bd = 1e9;
  for (let i = 0; i < grid.length; i++) if (!grid[i]) {
    const d = (cx(i) - x) ** 2 + (cz(i) - z) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
export function standBy(x, z) { const i = nearestFree(x, z); return { x: cx(i), z: cz(i) }; }

// A* on the grid. `shut` is a list of doorways that count as closed.
export function findPath(from, to, shut = []) {
  const S = nearestFree(from.x, from.z), G = nearestFree(to.x, to.z);
  const isShut = (i) => shut.some((d) => Math.abs(cx(i) - d.x) < (d.axis === 'x' ? 1 : 0.3) && Math.abs(cz(i) - d.z) < (d.axis === 'x' ? 0.3 : 1));
  const g = new Float32Array(grid.length).fill(1e9), came = new Int32Array(grid.length).fill(-1);
  const h = (i) => Math.hypot(cx(i) - cx(G), cz(i) - cz(G)) / C;
  const open = [[h(S), S]]; g[S] = 0;
  const done = new Uint8Array(grid.length);
  while (open.length) {
    let k = 0; for (let j = 1; j < open.length; j++) if (open[j][0] < open[k][0]) k = j;
    const i = open.splice(k, 1)[0][1];
    if (done[i]) continue; done[i] = 1;
    if (i === G) break;
    const a = i % NX, b = Math.floor(i / NX);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      if (!dx && !dz) continue;
      const x = a + dx, z = b + dz;
      if (x < 0 || z < 0 || x >= NX || z >= NZ) continue;
      const n = z * NX + x;
      if (grid[n] || done[n] || (dx && dz && (grid[b * NX + x] || grid[z * NX + a]))) continue;
      if (shut.length && isShut(n)) continue;
      const c = g[i] + Math.hypot(dx, dz);
      if (c < g[n]) { g[n] = c; came[n] = i; open.push([c + h(n), n]); }
    }
  }
  if (S !== G && came[G] < 0) return null;
  const path = [];
  for (let i = G; i !== S && i >= 0; i = came[i]) path.push({ x: cx(i), z: cz(i) });
  return path.reverse();
}

// Walls block sight, furniture doesn't.
export function canSee(a, b) {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.15);
  for (let i = 1; i < n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n, z = a.z + ((b.z - a.z) * i) / n;
    for (const w of WALLS) if (Math.abs(x - w.x) < w.w / 2 && Math.abs(z - w.z) < w.d / 2) return false;
  }
  return true;
}
export const roomOf = (p) => H.rooms.find((r) => p.x >= r[1] && p.x <= r[2] && p.z >= r[3] && p.z <= r[4])?.[0] || 'garden';
export const inHouse = (p) => p.x > H.box[0] && p.x < H.box[1] && p.z > H.box[2] && p.z < H.box[3];
