// Pure decoration: none of this blocks anybody or counts as a trap.
import * as THREE from 'three';
import { H, FURNITURE, DOORWAYS, WALLS, freeAt } from './layout.js';
const ball = (r, s = 8) => new THREE.SphereGeometry(r, s, Math.ceil(s * 0.7)), cyl = (a, b, h, s = 10) => new THREE.CylinderGeometry(a, b, h, s);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 7);
const C = ['#e2412f', '#ffc53d', '#1f8f88', '#4e8fe0', '#e34f9a', '#8a4fb0', '#fff3d6'];

// things left lying on the floor: (baker, x, z, turn, colour, second colour)
const FLOOR = [
  (b, x, z, r, c, d) => { b.box(0.24, 0.07, 0.11, c, x, 0.05, z, 0.03, r).box(0.12, 0.07, 0.11, c, x + 0.1 * Math.cos(r + 1), 0.05, z - 0.1 * Math.sin(r + 1), 0.03, r + 1.4); }, // sock
  (b, x, z, r) => { b.box(0.62, 0.05, 0.62, '#e8d2a2', x, 0.04, z, 0.02, r).add(cyl(0.25, 0.25, 0.03, 12), '#f2b13d', x, 0.08, z); for (let i = 0; i < 4; i++) b.add(cyl(0.05, 0.05, 0.02, 7), '#c8322f', x + Math.cos(i * 1.7) * 0.14, 0.1, z + Math.sin(i * 1.7) * 0.14); }, // pizza
  (b, x, z, r, c, d) => { b.box(0.3, 0.06, 0.4, c, x, 0.04, z, 0.02, r).box(0.28, 0.06, 0.38, d, x + 0.04, 0.1, z, 0.02, r + 0.4); }, // comics
  (b, x, z) => { for (let i = 0; i < 3; i++) b.add(new THREE.IcosahedronGeometry(0.08 + i * 0.012), '#fffaf0', x + Math.cos(i * 2.1) * 0.17, 0.08, z + Math.sin(i * 2.1) * 0.17); }, // screwed up paper
  (b, x, z, r) => { b.box(0.2, 0.2, 0.2, C[0], x, 0.1, z, 0.03, r).box(0.2, 0.2, 0.2, C[1], x + 0.24, 0.1, z + 0.06, 0.03, r + 0.5).box(0.2, 0.2, 0.2, C[3], x + 0.1, 0.3, z + 0.03, 0.03, r + 1); }, // blocks
  (b, x, z, r, c) => { for (const s of [-0.12, 0.12]) b.box(0.15, 0.08, 0.34, c, x + s * Math.cos(r), 0.05, z - s * Math.sin(r), 0.05, r + s).box(0.15, 0.08, 0.15, '#fff3d6', x + s * Math.cos(r) + 0.07 * Math.sin(r), 0.09, z - s * Math.sin(r) + 0.07 * Math.cos(r), 0.05, r + s); }, // slippers
  (b, x, z, r, c) => { b.box(0.44, 0.13, 0.22, c, x, 0.12, z, 0.05, r).box(0.2, 0.12, 0.18, '#bfeaff', x, 0.22, z, 0.05, r); for (const i of [-1, 1]) for (const j of [-1, 1]) b.add(cyl(0.06, 0.06, 0.05, 8), '#2a1820', x + i * 0.13 * Math.cos(r) + j * 0.11 * Math.sin(r), 0.06, z - i * 0.13 * Math.sin(r) + j * 0.11 * Math.cos(r), r, 0, Math.PI / 2); }, // toy car
  (b, x, z, r, c) => { b.add(cyl(0.09, 0.08, 0.2), c, x, 0.09, z, r, 1.45).add(cyl(0.2, 0.2, 0.015, 9), '#8a5a35', x + 0.2, 0.015, z + 0.05); }, // spilt mug
  (b, x, z, r) => { b.add(ball(0.15, 10), '#f6efe0', x, 0.15, z).box(0.13, 0.02, 0.13, '#2a1820', x, 0.29, z, 0.01, r); }, // football
];
const mug = (b, x, y, z, c) => b.add(cyl(0.07, 0.06, 0.14), c, x, y + 0.07, z).add(new THREE.TorusGeometry(0.045, 0.014, 5, 8), c, x + 0.08, y + 0.07, z);
const books = (b, x, y, z, n = 3) => { for (let i = 0; i < n; i++) b.box(0.3 - i * 0.03, 0.06, 0.22, C[(i * 3 + n) % 6], x, y + 0.03 + i * 0.06, z, 0.01, i * 0.35); };
const TOP = {
  counter: (b, x, z) => { for (let i = 0; i < 4; i++) b.add(cyl(0.16, 0.13, 0.025, 11), i % 2 ? '#bfe3ea' : '#ffffff', x + 0.05, 0.97 + i * 0.03, z + 0.12); mug(b, x + 0.28, 0.95, z + 0.2, C[0]); b.add(cyl(0.05, 0.06, 0.28, 8), '#3f8a56', x + 0.9, 1.09, z - 0.1).add(ball(0.045, 6), C[1], x + 0.9, 1.25, z - 0.1); },
  table: (b, x, z) => { mug(b, x - 0.6, 0.86, z + 0.3, C[3]); b.add(ball(0.09), C[0], x - 0.65, 0.95, z - 0.3).add(ball(0.09), '#7fb83d', x - 0.5, 0.95, z - 0.38).box(0.34, 0.02, 0.44, '#fffaf0', x - 0.3, 0.88, z - 0.2, 0.01, 0.4); },
  washer: (b, x, z) => b.box(0.22, 0.32, 0.14, C[4], x - 0.2, 1.17, z - 0.1, 0.04).box(0.4, 0.12, 0.3, C[3], x + 0.18, 1.06, z, 0.05, 0.3).box(0.34, 0.1, 0.28, C[1], x + 0.18, 1.16, z, 0.05, -0.2),
  freezer: (b, x, z) => { b.add(ball(0.2, 12), '#bfeaff', x - 0.4, 1.23, z).add(cyl(0.13, 0.13, 0.03, 10), '#fffdf2', x - 0.4, 1.4, z).add(new THREE.ConeGeometry(0.06, 0.16, 5), '#ff7a2b', x - 0.36, 1.24, z + 0.17, 0, 1.57); books(b, x + 0.4, 1.05, z, 4); },
  fridge: (b, x, z) => b.box(0.55, 0.26, 0.36, '#d9a45e', x, 2.05, z, 0.03, 0.2).box(0.13, 0.16, 0.02, C[0], x + 0.3, 1.5, z + 0.45, 0.01).box(0.15, 0.12, 0.02, C[3], x - 0.05, 1.1, z + 0.45, 0.01),
  fireplace: (b, x, z) => { b.box(0.26, 0.4, 0.2, '#6a4a34', x, 1.66, z, 0.05).add(cyl(0.09, 0.09, 0.03, 12), '#fffaf0', x, 1.72, z + 0.11, 0, 0, Math.PI / 2); mug(b, x + 0.72, 1.46, z, C[2]); },
  wardrobe: (b, x, z) => b.box(0.7, 0.32, 0.5, '#8a5a35', x - 0.3, 2.35, z, 0.06, 0.08).box(0.72, 0.05, 0.52, '#ffc53d', x - 0.3, 2.35, z, 0.01, 0.08).box(0.5, 0.26, 0.4, '#d9a45e', x + 0.42, 2.32, z, 0.02, -0.2),
  bookcase: () => {}, desk: (b, x, z) => { mug(b, x + 0.55, 0.85, z, C[4]); b.box(0.36, 0.02, 0.26, '#fffaf0', x - 0.45, 0.86, z + 0.1, 0.01, 0.3).add(cyl(0.02, 0.02, 0.36, 6), '#33303d', x - 0.5, 1.03, z - 0.2).add(new THREE.ConeGeometry(0.12, 0.16, 9), C[0], x - 0.46, 1.22, z - 0.18); },
  radio: (b, x, z) => books(b, x - 0.05, 0.05, z + 0.5, 4), armchair: (b, x, z) => b.box(0.45, 0.16, 0.4, C[1], x, 0.58, z - 0.05, 0.08, 0.4), bed: (b, x, z) => { b.add(ball(0.17), '#a8713f', x - 0.25, 0.86, z + 0.35).add(ball(0.12), '#a8713f', x - 0.25, 1.08, z + 0.36); for (const s of [-1, 1]) b.add(ball(0.05), '#a8713f', x - 0.25 + s * 0.1, 1.18, z + 0.36); },
  pantry: (b, x, z) => { for (let i = 0; i < 3; i++) b.add(cyl(0.11, 0.11, 0.24), ['#e2412f', '#fff3d6', '#7fb83d'][i], x - 0.05, 2.2, z - 0.35 + i * 0.32); },
  lowtable: (b, x, z) => { mug(b, x - 0.5, 0.43, z + 0.3, C[2]); mug(b, x + 0.5, 0.43, z - 0.25, C[0]); },
  sofa: (b, x, z) => { // the cat. It has seen everything and helped with nothing.
    const c = '#f08a3c', y = 0.62; b.add(ball(0.27, 11).scale(1, 0.62, 1.25), c, x - 0.12, y + 0.12, z).add(ball(0.16, 9), c, x - 0.22, y + 0.2, z + 0.3).add(cap(0.05, 0.4), c, x - 0.34, y + 0.04, z - 0.02, 0, 0, 1.4);
    for (const s of [-1, 1]) b.add(new THREE.ConeGeometry(0.055, 0.12, 5), c, x - 0.22 + s * 0.09, y + 0.36, z + 0.29); for (let i = 0; i < 3; i++) b.box(0.4, 0.03, 0.05, '#c8602a', x - 0.12, y + 0.285 - Math.abs(i - 1) * 0.03, z - 0.13 + i * 0.13, 0.01); },
};

const POSTERS = [ // drawn on a 100x130 card
  (g) => { g.fillStyle = '#ffc53d'; g.fillRect(0, 0, 100, 130); g.fillStyle = '#e2412f'; g.beginPath(); g.arc(50, 60, 32, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(39, 55, 9, 0, 7); g.arc(61, 55, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#160d14'; g.beginPath(); g.arc(41, 57, 2.5, 0, 7); g.arc(59, 57, 2.5, 0, 7); g.fill(); g.beginPath(); g.arc(50, 70, 12, 0.2, 2.9); g.stroke(); g.fillRect(18, 104, 64, 9); },
  (g) => { g.fillStyle = '#1f8f88'; g.fillRect(0, 0, 100, 130); g.fillStyle = '#fff3d6'; g.beginPath(); g.moveTo(50, 14); g.lineTo(66, 60); g.lineTo(66, 88); g.lineTo(34, 88); g.lineTo(34, 60); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffc53d'; g.beginPath(); g.moveTo(36, 90); g.lineTo(50, 120); g.lineTo(64, 90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#4e8fe0'; g.beginPath(); g.arc(50, 56, 9, 0, 7); g.fill(); g.stroke(); },
  (g) => { g.fillStyle = '#e34f9a'; g.fillRect(0, 0, 100, 130); g.fillStyle = '#ffd23d'; g.beginPath(); g.ellipse(48, 78, 30, 20, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(64, 48, 17, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ee7d2b'; g.beginPath(); g.moveTo(79, 46); g.lineTo(95, 50); g.lineTo(79, 55); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#160d14'; g.beginPath(); g.arc(67, 43, 3, 0, 7); g.fill(); }, // hint, hint
  (g) => { g.fillStyle = '#fff3d6'; g.fillRect(0, 0, 100, 130); g.fillStyle = '#4e8fe0'; g.fillRect(10, 10, 80, 50); g.strokeRect(10, 10, 80, 50); g.fillStyle = '#3f8a56'; g.beginPath(); g.moveTo(10, 60); g.lineTo(38, 26); g.lineTo(58, 48); g.lineTo(70, 36); g.lineTo(90, 60); g.closePath(); g.fill(); g.stroke(); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) g.strokeRect(12 + c * 13, 70 + r * 13, 9, 8); g.strokeStyle = '#e2412f'; g.beginPath(); g.moveTo(50, 95); g.lineTo(62, 107); g.moveTo(62, 95); g.lineTo(50, 107); g.stroke(); },
];
const cards = [];
const card = (i) => cards[i] ||= (() => { const c = document.createElement('canvas'); c.width = 200; c.height = 260; const g = c.getContext('2d'); g.scale(2, 2); g.strokeStyle = '#160d14'; g.lineWidth = 3.5; g.lineJoin = 'round'; POSTERS[i](g); g.lineWidth = 6; g.strokeRect(0, 0, 100, 130); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return new THREE.MeshBasicMaterial({ map: t }); })();

export function addClutter(b, scene, windows, marks) {
  let seed = H.name.length * 7919 + 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const f of FURNITURE) TOP[f.kind]?.(b, f.x, f.z);
  // floor mess hugs walls and furniture, so the middle stays clear for traps and boxes
  const spots = [];
  for (const [name, x0, x1, z0, z1] of H.rooms) {
    let want = Math.round(((x1 - x0) * (z1 - z0)) / 8);
    for (let n = 0; n < 200 && want > 0; n++) {
      const x = x0 + 0.5 + rnd() * (x1 - x0 - 1), z = z0 + 0.5 + rnd() * (z1 - z0 - 1);
      const edge = Math.min(x - x0, x1 - x, z - z0, z1 - z, ...FURNITURE.map((f) => Math.max(Math.abs(f.x - x) - f.w / 2, Math.abs(f.z - z) - f.d / 2)));
      if (!freeAt(x, z) || edge > 0.8 || DOORWAYS.some((d) => Math.hypot(d.x - x, d.z - z) < 1.6) || spots.some((s) => Math.hypot(s.x - x, s.z - z) < 1.1)) continue;
      spots.push({ x, z }); want--; FLOOR[Math.floor(rnd() * FLOOR.length)](b, x, z, rnd() * 6.28, C[Math.floor(rnd() * 6)], C[Math.floor(rnd() * 6)]);
    }
  }
  // posters in the gaps between windows on the tall wall
  const bz = H.box[2]; let k = 0; const tall = FURNITURE.filter((f) => ['wardrobe', 'bookcase', 'pantry', 'fridge', 'surf'].includes(f.kind) && f.z < bz + 1.4);
  for (let x = H.box[0] + 0.7; x < H.box[1] - 0.5; x += 0.35) {
    if (windows.some((w) => Math.abs(w - x) < 1.25) || tall.some((f) => Math.abs(f.x - x) < f.w / 2 + 0.5) || DOORWAYS.some((d) => d.z === bz && Math.abs(d.x - x) < 1.6) || WALLS.some((w) => w.axis === 'z' && Math.abs(w.x - x) < 0.5)) continue;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.8), card(k++ % 4)); m.position.set(x, 1.62 + rnd() * 0.12, bz + 0.15); m.rotation.z = (rnd() - 0.5) * 0.2; scene.add(m); x += 1.5;
  }
  // pen marks on the ground outside
  for (let i = 0; i < 70; i++) { const x = H.yard[0] + rnd() * (H.yard[1] - H.yard[0]), z = H.yard[2] + rnd() * (H.yard[3] - H.yard[2]); if (x > H.box[0] - 1 && x < H.box[1] + 1 && z > bz - 1 && z < H.box[3] + 1) continue; for (let j = 0; j < 3; j++) marks.box(0.34 - j * 0.08, 0.012, 0.028, '#2a1820', x + j * 0.05, -0.03, z + j * 0.12, 0.004, 0.25); }
}
