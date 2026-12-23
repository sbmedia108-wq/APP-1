import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { addClutter } from './clutter.js';
import { H, WALLS, FURNITURE, YARD_THINGS, DOORWAYS, YARD, DOOR_W } from './layout.js';

// ---- the inked look: two-tone shading plus black outlines ------------
const grad = new THREE.DataTexture(new Uint8Array([140, 140, 255, 255]), 4, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
export const toon = (o) => new THREE.MeshToonMaterial({ gradientMap: grad, ...o });
const FLAT = toon({ vertexColors: true });
// Outlines are the same shape, turned inside out and pushed outwards. The sine makes the line wobble like a pen.
const pen = (w) => { const m = new THREE.MeshBasicMaterial({ color: '#160d14', side: THREE.BackSide }); m.onBeforeCompile = (h) => { h.vertexShader = h.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * (${w.toFixed(4)} * (1.0 + 0.4 * sin(position.x * 7.0 + position.y * 9.0 + position.z * 8.0)));`); }; m.customProgramCacheKey = () => 'pen' + w; return m; };
const PEN = { fine: pen(0.02), thick: pen(0.034) };
function outline(geo, w) {
  const p = geo.attributes.position, n = geo.attributes.normal, sum = new Map(), key = (i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`, keys = [];
  for (let i = 0; i < p.count; i++) { const k = keys[i] = key(i), v = sum.get(k) || sum.set(k, [0, 0, 0]).get(k); v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); }
  const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const v = sum.get(keys[i]), l = Math.hypot(...v) || 1; a[i * 3] = v[0] / l; a[i * 3 + 1] = v[1] / l; a[i * 3 + 2] = v[2] / l; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', p); g.setAttribute('normal', new THREE.BufferAttribute(a, 3)); return new THREE.Mesh(g, PEN[w]);
}
// Melts every plain part of a model into one mesh per moving group, then inks it. Far fewer things to draw.
export function fuse(root, w = 'fine') {
  const groups = []; root.traverse((o) => { if (!o.isMesh) groups.push(o); });
  for (const g of groups) {
    const parts = g.children.filter((c) => c.isMesh && c.material.isMeshToonMaterial && !c.material.transparent && !c.children.length); if (!parts.length) continue;
    const all = new Baker(), inked = new Baker();
    for (const m of parts) { m.updateMatrix(); const col = '#' + m.material.color.getHexString(); all.raw(m.geometry, col, m.matrix); if (!m.userData.noInk) inked.raw(m.geometry, col, m.matrix); m.geometry.dispose(); g.remove(m); }
    const body = new THREE.Mesh(all.merged(), FLAT); body.castShadow = body.receiveShadow = true; g.add(body);
    if (inked.parts.length) g.add(outline(inked.merged(), w));
  }
  return root;
}
const mats = new Map();
export const mat = (c, glow = 0) => {
  const k = c + '|' + glow;
  if (!mats.has(k)) mats.set(k, toon({ color: c, emissive: glow ? c : 0, emissiveIntensity: glow }));
  return mats.get(k);
};
export const rbox = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, r <= 0.04 ? 1 : 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const ball = (r, s = 12) => new THREE.SphereGeometry(r, s, Math.ceil(s * 0.7));
export const cyl = (a, b, h, s = 14) => new THREE.CylinderGeometry(a, b, h, s);
export function mesh(geo, color, x = 0, y = 0, z = 0, parent, glow = 0) {
  const m = new THREE.Mesh(geo, typeof color === 'object' ? color : mat(color, glow));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent?.add(m); return m;
}

// Collects coloured shapes and bakes them into one mesh = one draw call.
class Baker {
  constructor() { this.parts = []; }
  add(geo, color, x, y, z, ry = 0, rz = 0, rx = 0) {
    return this.raw(geo, color, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
  }
  raw(geo, color, matrix) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv'); g.deleteAttribute('uv1');
    g.applyMatrix4(matrix);
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.parts.push(g); return this;
  }
  box(w, h, d, c, x, y, z, r = 0.06, ry = 0) { return this.add(new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), c, x, y, z, ry); }
  merged() { return mergeGeometries(this.parts); }
  bake(cast = true, w = 'thick') { // coloured mesh with its outline attached
    const g = this.merged(), m = new THREE.Mesh(g, FLAT); m.castShadow = cast; m.receiveShadow = true; if (w) m.add(outline(g, w)); return m;
  }
}

const WOOD = '#8a4f2b', DARK = '#5b3220', CREAM = '#f1dcb4';
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

const build = {
  bed(b, x, z) {
    b.box(2.3, 0.35, 1.7, DARK, x, 0.25, z).box(2.15, 0.3, 1.55, '#f4ead7', x, 0.5, z, 0.12);
    b.box(1.5, 0.2, 1.62, '#2f8f86', x + 0.38, 0.6, z, 0.09).box(0.5, 0.2, 1.1, '#fff8ea', x - 0.78, 0.72, z, 0.1).box(0.16, 1.1, 1.75, WOOD, x - 1.12, 0.55, z);
    for (let i = 0; i < 3; i++) b.box(0.22, 0.03, 1.63, '#f2b632', x + i * 0.5, 0.7, z, 0.01);
  },
  wardrobe(b, x, z) {
    b.box(1.6, 2.1, 0.9, WOOD, x, 1.05, z, 0.08).box(0.7, 1.75, 0.06, '#a9653a', x - 0.38, 1.08, z + 0.45, 0.03).box(0.7, 1.75, 0.06, '#a9653a', x + 0.38, 1.08, z + 0.45, 0.03);
    b.add(ball(0.05, 8), '#f2c14e', x - 0.08, 1.05, z + 0.51).add(ball(0.05, 8), '#f2c14e', x + 0.08, 1.05, z + 0.51).box(1.75, 0.14, 1, DARK, x, 2.13, z);
  },
  desk(b, x, z) { b.box(1.4, 0.1, 0.8, WOOD, x, 0.8, z, 0.04).box(0.4, 0.75, 0.7, DARK, x - 0.45, 0.38, z).box(0.1, 0.75, 0.7, DARK, x + 0.62, 0.38, z); },
  plinth(b, x, z) { b.box(0.7, 0.12, 0.7, CREAM, x, 0.06, z).box(0.5, 0.75, 0.5, '#d9bd8b', x, 0.45, z).box(0.66, 0.1, 0.66, CREAM, x, 0.86, z); },
  armchair(b, x, z) { const c = '#b5452f'; b.box(1.1, 0.45, 1.1, c, x, 0.3, z, 0.14).box(1.1, 1.05, 0.3, c, x, 0.65, z + 0.42, 0.14).box(0.25, 0.7, 1, '#9c3726', x - 0.45, 0.42, z, 0.11).box(0.25, 0.7, 1, '#9c3726', x + 0.45, 0.42, z, 0.11); },
  washer(b, x, z) { b.box(0.95, 1, 0.95, '#e9eef0', x, 0.5, z, 0.08).add(cyl(0.3, 0.3, 0.08, 18), '#8fa4ad', x, 0.46, z + 0.48, 0, 0, Math.PI / 2).add(cyl(0.22, 0.22, 0.1, 18), '#33505e', x, 0.46, z + 0.49, 0, 0, Math.PI / 2).box(0.7, 0.1, 0.05, '#5fb4c4', x, 0.87, z + 0.47, 0.02); },
  clockshelf(b, x, z) { b.box(1, 0.9, 0.6, WOOD, x, 0.45, z).box(1.1, 0.08, 0.7, DARK, x, 0.93, z, 0.03); },
  freezer(b, x, z) { b.box(1.8, 0.95, 1, '#dbe9ee', x, 0.48, z, 0.1).box(1.84, 0.14, 1.04, '#ffffff', x, 0.98, z, 0.06).box(0.4, 0.07, 0.06, '#5fb4c4', x, 0.86, z + 0.52, 0.02); },
  basket(b, x, z) {
    b.add(cyl(0.55, 0.45, 0.85, 14), '#d9a860', x, 0.43, z).add(new THREE.TorusGeometry(0.55, 0.07, 6, 16), '#b88443', x, 0.85, z, 0, 0, Math.PI / 2);
    b.add(ball(0.32), '#e06a4e', x - 0.15, 0.85, z).add(ball(0.28), '#f7f1e1', x + 0.2, 0.86, z + 0.1).add(ball(0.24), '#4e8fc0', x + 0.05, 0.9, z - 0.22);
  },
  sofa(b, x, z) {
    const c = '#2f7a55', e = '#276647';
    b.box(1, 0.5, 2.6, c, x, 0.32, z, 0.15).box(0.32, 1, 2.6, c, x + 0.36, 0.62, z, 0.14).box(1, 0.72, 0.32, e, x, 0.45, z - 1.16, 0.14).box(1, 0.72, 0.32, e, x, 0.45, z + 1.16, 0.14);
    b.box(0.2, 0.45, 0.5, '#f2b632', x + 0.05, 0.75, z - 0.65, 0.09).box(0.2, 0.45, 0.5, '#d95b43', x + 0.05, 0.75, z + 0.65, 0.09);
  },
  tvstand(b, x, z) { b.box(0.7, 0.5, 2, WOOD, x, 0.27, z).box(0.05, 0.3, 0.8, DARK, x + 0.34, 0.27, z - 0.45, 0.02).box(0.05, 0.3, 0.8, DARK, x + 0.34, 0.27, z + 0.45, 0.02); },
  fireplace(b, x, z) {
    b.box(1.7, 1.35, 0.6, '#a2503a', x, 0.68, z, 0.04).box(0.9, 0.8, 0.1, '#241512', x, 0.45, z + 0.28, 0.03).box(1.95, 0.14, 0.8, DARK, x, 1.4, z).box(1.8, 0.1, 0.9, '#6f6259', x, 0.05, z + 0.1);
    b.box(0.3, 0.36, 0.08, '#f2c14e', x - 0.5, 1.66, z, 0.03).box(0.22, 0.28, 0.09, '#3f8d95', x - 0.5, 1.66, z, 0.02).add(cyl(0.09, 0.07, 0.24, 9), '#4e8fc0', x + 0.5, 1.6, z).add(ball(0.13, 8), '#e0608f', x + 0.5, 1.8, z);
    b.add(cyl(0.08, 0.08, 0.6, 8), DARK, x, 0.16, z + 0.33, 0, Math.PI / 2);
  },
  tree(b, x, z) { // a very large houseplant
    b.add(cyl(0.38, 0.28, 0.55, 12), '#d9774a', x, 0.28, z).add(cyl(0.34, 0.34, 0.04, 12), '#4a2f22', x, 0.55, z).add(cyl(0.05, 0.07, 0.8, 7), WOOD, x, 0.9, z);
    for (let i = 0; i < 11; i++) { const a = i * 2.4, t = i / 11; b.add(ball(0.26, 8).scale(1, 0.25, 0.55).translate(0.3, 0, 0), i % 2 ? '#2f8450' : '#46a066', x, 0.85 + t * 0.85, z, a, 0.35 + t * 0.5); }
  },
  counter(b, x, z) { b.box(2.1, 0.85, 0.75, '#4f9aa3', x, 0.43, z).box(2.2, 0.1, 0.85, CREAM, x, 0.9, z, 0.03).box(0.6, 0.06, 0.45, '#9fb4bb', x - 0.4, 0.95, z, 0.02).box(0.8, 0.5, 0.05, '#3f828b', x - 0.5, 0.45, z + 0.38, 0.03).box(0.8, 0.5, 0.05, '#3f828b', x + 0.5, 0.45, z + 0.38, 0.03).add(cyl(0.2, 0.16, 0.25, 12), '#d9402f', x + 0.6, 1.07, z); },
  fridge(b, x, z) { b.box(1, 1.9, 0.85, '#f2d06b', x, 0.97, z, 0.16).box(0.9, 0.04, 0.03, '#c9a23e', x, 1.3, z + 0.42, 0.01).box(0.07, 0.4, 0.08, '#f7f1e1', x - 0.34, 1.02, z + 0.45, 0.03).box(0.2, 0.24, 0.02, '#ffffff', x + 0.12, 1.55, z + 0.44, 0.01); },
  table(b, x, z) { b.box(2, 0.12, 1.3, '#a9653a', x, 0.8, z, 0.05); for (const i of [-1, 1]) for (const j of [-1, 1]) b.box(0.13, 0.75, 0.13, DARK, x + i * 0.82, 0.38, z + j * 0.48, 0.03); b.box(0.5, 0.02, 1.32, '#d9402f', x, 0.87, z, 0.01).add(cyl(0.2, 0.2, 0.04, 14), '#fff8ea', x + 0.62, 0.88, z + 0.2); },
  pantry(b, x, z) { b.box(1, 2, 1.2, '#4f9aa3', x, 1, z, 0.07).box(0.05, 1.7, 1, '#3f828b', x - 0.5, 1.02, z, 0.02).add(ball(0.06, 8), '#f2c14e', x - 0.55, 1.05, z + 0.35).box(1.1, 0.12, 1.3, CREAM, x, 2.03, z); },
  coats(b, x, z) { b.add(cyl(0.05, 0.05, 1.9, 8), DARK, x, 0.95, z).add(cyl(0.3, 0.32, 0.08, 12), DARK, x, 0.04, z).box(0.42, 0.8, 0.28, '#3c5f9b', x - 0.1, 1.2, z + 0.1, 0.12).box(0.3, 0.7, 0.26, '#d9402f', x + 0.2, 1.25, z, 0.12); },
  bench(b, x, z) { b.box(0.8, 0.12, 1, WOOD, x, 0.6, z, 0.04).box(0.7, 0.55, 0.12, DARK, x, 0.29, z - 0.4).box(0.7, 0.55, 0.12, DARK, x, 0.29, z + 0.4); },
  lowtable(b, x, z) { b.box(2.1, 0.14, 1.7, '#b5485a', x, 0.16, z, 0.06).box(1.6, 0.1, 1.2, DARK, x, 0.38, z, 0.04); for (const s of [-1, 1]) b.box(0.6, 0.1, 0.6, '#33415f', x, 0.07, z + s * 1.15, 0.05); },
  lantern(b, x, z) { const c = '#a9adb8'; b.box(0.55, 0.15, 0.55, c, x, 0.08, z).add(cyl(0.12, 0.16, 0.7, 8), c, x, 0.5, z).box(0.42, 0.32, 0.42, '#ffd27a', x, 1, z, 0.04).add(new THREE.ConeGeometry(0.5, 0.32, 6), c, x, 1.32, z).add(ball(0.08, 7), c, x, 1.52, z); },
  bonsai(b, x, z) { b.box(0.8, 0.5, 0.6, DARK, x, 0.25, z).box(0.5, 0.14, 0.34, '#33415f', x, 0.57, z).add(cyl(0.05, 0.08, 0.4, 7), WOOD, x, 0.8, z, 0, 0.3).add(ball(0.24, 9), '#3f8a56', x - 0.12, 1.08, z).add(ball(0.17, 9), '#4fa066', x + 0.2, 0.95, z); },
  blossom(b, x, z) { b.add(cyl(0.14, 0.24, 1.7, 8), '#5b3a35', x, 0.85, z); [[0, 2.3, 0, 0.95], [0.75, 2, 0.2, 0.65], [-0.7, 2.05, 0.1, 0.7], [0.1, 2.05, 0.7, 0.62], [0.1, 2.9, -0.1, 0.62]].forEach(([a, y, c, r], i) => b.add(ball(r, 9), ['#f6a9c4', '#f9c2d6', '#ee8fb2'][i % 3], x + a, y, z + c)); },
  cactus(b, x, z) { const g = '#3f8a56'; b.add(new THREE.CapsuleGeometry(0.27, 1.4, 4, 10), g, x, 0.95, z); for (const s of [-1, 1]) b.add(new THREE.CapsuleGeometry(0.13, 0.35, 3, 8), g, x + s * 0.36, 0.85 + s * 0.18, z, 0, Math.PI / 2).add(new THREE.CapsuleGeometry(0.13, 0.45, 3, 8), g, x + s * 0.55, 1.1 + s * 0.18, z); b.add(ball(0.14, 8), '#e0608f', x, 1.95, z); },
  palm(b, x, z) { for (let i = 0; i < 6; i++) b.add(cyl(0.13, 0.17, 0.55, 8), i % 2 ? '#a8794a' : '#94683d', x + i * i * 0.02, 0.27 + i * 0.5, z); for (let i = 0; i < 7; i++) { const a = i * 0.9; b.add(new THREE.ConeGeometry(0.28, 1.7, 5).scale(1, 1, 0.25).rotateX(Math.PI / 2 + 0.35).translate(0, 0, 0.85), i % 2 ? '#3f9a5a' : '#2f8450', x + 0.5, 3.15, z, a); } b.add(ball(0.16, 8), DARK, x + 0.6, 2.95, z + 0.15).add(ball(0.16, 8), DARK, x + 0.38, 2.95, z + 0.12); },
  piano(b, x, z) { b.box(1.7, 1.15, 0.6, '#2c2630', x, 0.58, z - 0.1).box(1.6, 0.1, 0.4, '#2c2630', x, 0.72, z + 0.3).box(1.45, 0.05, 0.26, '#fff8ea', x, 0.78, z + 0.32, 0.01); for (let i = 0; i < 9; i++) b.box(0.07, 0.05, 0.15, '#111111', x - 0.62 + i * 0.155, 0.81, z + 0.27, 0.01); },
  pots(b, x, z) { b.add(ball(0.3, 10), '#c8562f', x - 0.12, 0.28, z).add(cyl(0.2, 0.15, 0.14, 10), '#c8562f', x - 0.12, 0.6, z).add(ball(0.19, 9), '#1f7f86', x + 0.28, 0.18, z + 0.15).add(ball(0.24, 8), '#4fa066', x - 0.12, 0.82, z).add(ball(0.08, 7), '#e0608f', x, 1, z + 0.1); },
  fountain(b, x, z) { b.add(cyl(1, 1.05, 0.5, 18), '#fff0cf', x, 0.25, z).add(cyl(0.85, 0.85, 0.06, 18), '#49b3d5', x, 0.5, z).add(cyl(0.14, 0.2, 0.9, 10), '#fff0cf', x, 0.8, z).add(cyl(0.5, 0.2, 0.2, 14), '#e07a3a', x, 1.25, z).add(cyl(0.42, 0.42, 0.04, 14), '#8fdcf0', x, 1.35, z); },
  surf(b, x, z) { ['#ee6a4a', '#f0c24a', '#3f9aa8'].forEach((c, i) => b.add(new THREE.CapsuleGeometry(0.2, 1.5, 4, 12).scale(1, 1, 0.25), c, x - 0.32 + i * 0.33, 0.98, z - 0.1 + i * 0.06, 0, 0, -0.12)); },
  flamingo(b, x, z) { const c = '#f27aa5'; b.add(new THREE.TorusGeometry(0.42, 0.18, 8, 18), c, x, 0.2, z, 0, 0, Math.PI / 2).add(cyl(0.07, 0.1, 0.8, 8), c, x, 0.7, z + 0.42).add(ball(0.17, 9), c, x, 1.15, z + 0.48).add(new THREE.ConeGeometry(0.07, 0.24, 7), '#2a1a1a', x, 1.1, z + 0.7, 0, 0, 2); },
  barbie(b, x, z) { b.box(1.4, 0.5, 0.7, '#33303d', x, 0.85, z, 0.1).box(1.3, 0.06, 0.6, '#8b8f98', x, 1.13, z, 0.02); for (const s of [-1, 1]) b.box(0.1, 0.65, 0.5, '#5b5f68', x + s * 0.55, 0.32, z); for (let i = 0; i < 4; i++) b.add(new THREE.CapsuleGeometry(0.05, 0.22, 3, 7), '#a2503a', x - 0.4 + i * 0.25, 1.2, z, 0, 0, Math.PI / 2); },
  gnome(b, x, z) { b.add(ball(0.24, 10), '#2f6fa8', x, 0.24, z).add(ball(0.16, 9), '#eeb491', x, 0.53, z).add(new THREE.ConeGeometry(0.17, 0.42, 9), '#d9402f', x, 0.82, z).add(new THREE.ConeGeometry(0.15, 0.3, 8), '#ffffff', x, 0.4, z + 0.12, 0, 0, Math.PI).add(ball(0.04, 6), '#e08a6c', x, 0.54, z + 0.16); },
  pine(b, x, z) { const s = 0.9 + rnd() * 0.4; b.add(cyl(0.2, 0.25, 0.7, 8), DARK, x, 0.35, z); [[1.25, 1.5, 1.2], [1, 1.3, 2.1], [0.68, 1.1, 2.9]].forEach(([r, h, y]) => b.add(new THREE.ConeGeometry(r * s, h, 9), '#2b5f63', x, y * s, z).add(new THREE.ConeGeometry(r * s * 0.7, h * 0.55, 9), '#eaf4fb', x, (y + h * 0.27) * s, z)); },
  snowman(b, x, z) { b.add(ball(0.55), '#f4faff', x, 0.45, z).add(ball(0.4), '#f4faff', x, 1.15, z).add(ball(0.28), '#f4faff', x, 1.7, z).add(new THREE.ConeGeometry(0.06, 0.35, 6), '#ee7d2b', x, 1.7, z + 0.38, 0, 0, Math.PI / 2).add(ball(0.04, 6), '#222', x - 0.1, 1.8, z + 0.25).add(ball(0.04, 6), '#222', x + 0.1, 1.8, z + 0.25).add(cyl(0.3, 0.34, 0.14, 12), '#d9402f', x, 1.45, z).add(cyl(0.2, 0.2, 0.3, 12), '#2c3350', x, 2.05, z).add(cyl(0.34, 0.34, 0.05, 12), '#2c3350', x, 1.92, z); },
  shed(b, x, z) { b.box(2.4, 1.6, 2, '#7c4a35', x, 0.8, z).box(0.8, 1.2, 0.08, DARK, x, 0.65, z + 1).box(2.8, 0.25, 2.5, '#eaf4fb', x, 1.75, z, 0.12); },
};

const INK = '#2a1820';
function wobble(g, x0, y0, x1, y1, w = 3) { g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i <= 12; i++) { const t = i / 12, e = i === 12 ? 0 : 1; g.lineTo(x0 + (x1 - x0) * t + Math.sin(i * 2.3 + y0) * 1.3 * e, y0 + (y1 - y0) * t + Math.sin(i * 1.7 + x0) * 1.3 * e); } g.stroke(); }
const canvasTex = (n, draw) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const plankTexture = (cols = ['#d99a5e', '#cf8d50', '#e0a56b', '#c98648']) => canvasTex(512, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = cols[(i * 3) % 4]; g.fillRect(0, i * 64, 512, 64); }
  for (let i = 0; i < 8; i++) { const y = i * 64 + 2, x = (i * 197) % 512; wobble(g, 0, y, 512, y, 4); wobble(g, x, y, x, y + 62, 4); wobble(g, (x + 90) % 440, y + 24, (x + 90) % 440 + 60, y + 24, 2); wobble(g, (x + 260) % 440, y + 42, (x + 260) % 440 + 34, y + 42, 2); }
});
const tileTexture = (a, bb, w = 4) => canvasTex(256, (g) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = bb; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
  for (const q of [2, 130]) { wobble(g, 0, q, 256, q, w); wobble(g, q, 0, q, 256, w); } wobble(g, 40, 60, 62, 48, w / 2); wobble(g, 180, 200, 204, 190, w / 2);
});

const FLOORS = {
  wood: [plankTexture, 3.2], pale: [() => plankTexture(['#ecd9b0', '#e4cfa2', '#f0dfba', '#dcc597']), 3.2], tileclay: [() => tileTexture('#f3e4c3', '#d97f57'), 1.4],
  tileblue: [() => tileTexture('#d5e4e6', '#8fb7bd'), 1.4], cobble: [() => tileTexture('#c9a27a', '#b98f66'), 1], tatami: [() => tileTexture('#d8cf98', '#cbc189', 1.5), 4],
};
const texCache = {};
export function disposeWorld(w) { w.root.removeFromParent(); w.root.traverse((o) => { o.geometry?.dispose(); if (o.material?.userData?.own) o.material.dispose(); }); }

export function buildWorld(parent) {
  const scene = new THREE.Group(); parent.add(scene);
  const own = (m) => { m.userData.own = true; return m; };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), own(toon({ color: H.ground })));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.04; ground.receiveShadow = true; scene.add(ground);
  for (const [, x0, x1, z0, z1, kind] of H.rooms) {
    const t = (texCache[kind] ||= FLOORS[kind][0]()).clone(), rep = FLOORS[kind][1]; t.repeat.set((x1 - x0) / rep, (z1 - z0) / rep); t.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), own(toon({ map: t })));
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m);
  }
  const b = new Baker();
  for (const [x, z, w, d, c, c2] of H.rugs) b.box(w, 0.03, d, c, x, 0.02, z, 0.01).box(w - 0.35, 0.035, d - 0.35, c2, x, 0.022, z, 0.01);
  const backZ = H.box[2];
  for (const w of WALLS) {
    if (w.ext === 'back') { // tall wall: each room gets its own paint
      for (const [, rx0, rx1, rz0, , , paint] of H.rooms) {
        const a = Math.max(rx0, w.x - w.w / 2), e = Math.min(rx1, w.x + w.w / 2);
        if (rz0 === backZ && e > a) b.box(e - a, w.h, w.d, paint || H.inner, (a + e) / 2, w.h / 2, w.z, 0.02);
      }
      b.box(w.w, 0.2, 0.06, H.trim, w.x, 0.1, w.z + 0.15, 0.02);
    } else b.box(w.w, w.h, w.d, w.ext ? H.wall : H.inner, w.x, w.h / 2, w.z, 0.03);
    b.box(w.w + 0.08, 0.1, w.d + 0.1, w.ext ? H.cap : H.trim, w.x, w.h + 0.03, w.z, 0.04);
  }
  for (const d of DOORWAYS) {
    const ax = d.axis === 'x', o = DOOR_W / 2, c = d.entry ? H.frame : WOOD, ry = ax ? 0 : Math.PI / 2;
    for (const s of [-1, 1]) b.box(0.2, 2.3, 0.32, c, d.x + (ax ? s * o : 0), 1.15, d.z + (ax ? 0 : s * o), 0.05, ry);
    b.box(DOOR_W + 0.3, 0.2, 0.34, c, d.x, 2.35, d.z, 0.06, ry);
    if (d.entry) b.box(DOOR_W + 0.5, 0.12, 0.5, H.cap, d.x, 2.5, d.z, 0.05, ry).box(ax ? 1.8 : 1.6, 0.06, ax ? 1.6 : 1.8, H.path, d.x + d.dir[0] * 0.95, 0, d.z + d.dir[1] * 0.95, 0.02);
  }
  // windows wherever the back wall has room for one
  const windows = [];
  for (const [, x0, x1, z0] of H.rooms) if (z0 === backZ) {
    const tall = (x) => FURNITURE.some((f) => ['wardrobe', 'bookcase', 'pantry', 'fridge', 'surf'].includes(f.kind) && Math.abs(f.x - x) < f.w / 2 + 0.85 && f.z < backZ + 1.4) || DOORWAYS.some((d) => d.z === backZ && Math.abs(d.x - x) < 1.9);
    for (let x = x0 + 1.4; x < x1 - 1; x += 3.4) if (!tall(x) && windows.push(x)) b.box(1.5, 1.1, 0.08, H.trim, x, 1.65, backZ + 0.14, 0.03).box(1.3, 0.9, 0.09, '#2d4a86', x, 1.65, backZ + 0.15, 0.02).box(0.06, 0.9, 0.1, H.trim, x, 1.65, backZ + 0.16, 0.01).box(1.3, 0.06, 0.1, H.trim, x, 1.65, backZ + 0.16, 0.01);
  }
  for (const f of [...FURNITURE, ...YARD_THINGS]) build[f.kind]?.(b, f.x, f.z);
  const marks = new Baker(); addClutter(b, scene, windows, marks); scene.add(marks.bake(false, null));
  const post = (x, z, ry) => b.box(0.9, 0.12, 0.06, '#8d5a3e', x, 0.55, z, 0.02, ry).box(0.9, 0.12, 0.06, '#8d5a3e', x, 0.28, z, 0.02, ry).box(0.13, 0.8, 0.13, '#75462f', x, 0.4, z, 0.03).box(0.17, 0.08, 0.17, H.cap, x, 0.83, z, 0.03);
  const gate = (x, z) => DOORWAYS.some((d) => d.entry && Math.hypot(d.spawn[0] - x, d.spawn[1] - z) < 1.6);
  for (let x = YARD.x0; x <= YARD.x1; x++) for (const z of [YARD.z0, YARD.z1]) if (!gate(x, z)) post(x, z, 0);
  for (let z = YARD.z0 + 1; z < YARD.z1; z++) for (const x of [YARD.x0, YARD.x1]) if (!gate(x, z)) post(x, z, Math.PI / 2);
  for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = 25 + rnd() * 14; build[H.far](b, Math.cos(a) * r, Math.sin(a) * r - 4); }
  scene.add(b.bake());

  // doors that really swing
  const doors = {};
  for (const d of DOORWAYS.filter((q) => q.entry)) {
    const p = new THREE.Group(), ax = d.axis === 'x'; p.position.set(d.x - (ax ? 0.8 : 0), 0, d.z + (ax ? 0 : 0.8)); p.rotation.y = ax ? 0 : Math.PI / 2;
    const inner = new THREE.Group(); p.add(inner); scene.add(p);
    mesh(rbox(1.58, 2.15, 0.1, 0.04), '#c43d33', 0.8, 1.08, 0, inner); mesh(rbox(0.9, 0.6, 0.12, 0.04), '#f7d98a', 0.8, 1.6, 0, inner, 0.5); mesh(ball(0.07, 8), '#f2c14e', 1.42, 1, 0.09, inner);
    doors[d.id] = { pivot: inner, open: 0, def: d };
  }
  // gadgets that move
  const book = new THREE.Group(); { const f = FURNITURE.find((q) => q.kind === 'bookcase'); book.position.set(f.x, 0, f.z + 0.25); }; scene.add(book);
  fuse(book.add(mesh(rbox(2.4, 2.2, 0.5, 0.05), DARK, 0, 1.1, -0.25)));
  const cs = ['#d9402f', '#f2b632', '#2f8f86', '#4e8fc0', '#f3e4c3', '#96506d'];
const bb = new Baker(); for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) bb.box(0.16, 0.3 + ((i * 7 + r) % 4) * 0.03, 0.2, cs[(i * 5 + r * 2) % 6], -1 + i * 0.2, 0.36 + r * 0.52, -0.02, 0.02);
  book.add(bb.bake(false, 'fine'));
  const radio = new THREE.Group(); { const f = FURNITURE.find((q) => q.kind === 'radio'); radio.position.set(f.x, 0, f.z); }; scene.add(radio);
  mesh(rbox(0.9, 0.7, 0.6), WOOD, 0, 0.36, 0, radio); const set = new THREE.Group(); set.position.y = 0.72; radio.add(set);
  mesh(rbox(0.7, 0.45, 0.35, 0.1), '#d9402f', 0, 0.23, 0, set); mesh(cyl(0.14, 0.14, 0.05, 16), '#f3e4c3', -0.17, 0.23, 0.18, set).rotation.x = Math.PI / 2; mesh(cyl(0.07, 0.07, 0.06, 12), '#f2b632', 0.18, 0.26, 0.18, set).rotation.x = Math.PI / 2; mesh(cyl(0.015, 0.015, 0.5, 5), '#ccc', 0.28, 0.65, 0, set).rotation.z = -0.4;

  // one warm lamp per room
  for (const [, x0, x1, z0, z1] of H.rooms) { const l = new THREE.PointLight('#ffd39a', 3, 10, 1.1); l.position.set((x0 + x1) / 2, 2.6, (z0 + z1) / 2); scene.add(l); }
  let flame = null; const fp = FURNITURE.find((q) => q.kind === 'fireplace');
  if (fp) { flame = new THREE.Group(); flame.position.set(fp.x, 0.2, fp.z + 0.4); scene.add(flame);
    [['#ff7a2b', 0.2, 0], ['#ffc23d', 0.13, 0.08], ['#ff7a2b', 0.14, -0.2], ['#ff7a2b', 0.14, 0.22]].forEach(([c, r, x]) => mesh(new THREE.ConeGeometry(r, r * 2.6, 7), c, x, r * 1.2, 0, flame, 1).castShadow = false); }
  const duck = new THREE.Group(); duck.position.set(H.duck[0], 0, H.duck[1]); scene.add(duck);
  mesh(ball(0.13, 9), '#ffd23d', 0, 0.12, 0, duck, 0.4).scale.set(1, 0.8, 1.25); mesh(ball(0.085, 9), '#ffd23d', 0, 0.27, 0.08, duck, 0.4); mesh(new THREE.ConeGeometry(0.04, 0.09, 6), '#ee7d2b', 0, 0.26, 0.18, duck).rotation.x = Math.PI / 2;
  for (const d of Object.values(doors)) fuse(d.pivot); fuse(radio); fuse(duck);
  return { root: scene, doors, book, radio: set, flame, duck };
}

export function lootModel(id) {
  const g = new THREE.Group(), gold = '#f2c14e', silver = '#cfdce4';
  if (id === 'console') { mesh(rbox(0.5, 0.14, 0.34, 0.05), '#f7f1e1', 0, 0.08, 0, g); mesh(rbox(0.3, 0.05, 0.12, 0.02), '#d9402f', 0, 0.16, 0, g); mesh(rbox(0.24, 0.08, 0.14, 0.04), '#4e6fb0', 0.35, 0.05, 0.14, g); }
  if (id === 'trophy') { mesh(cyl(0.2, 0.09, 0.3), gold, 0, 0.42, 0, g, 0.25); mesh(cyl(0.05, 0.05, 0.2), gold, 0, 0.2, 0, g, 0.25); mesh(cyl(0.16, 0.18, 0.1), '#5b3220', 0, 0.05, 0, g); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12), gold, s * 0.2, 0.44, 0, g, 0.25); }
  if (id === 'clock') { mesh(rbox(0.45, 0.55, 0.22, 0.09), '#a9653a', 0, 0.28, 0, g); mesh(cyl(0.16, 0.16, 0.04, 18), '#fff8ea', 0, 0.33, 0.11, g).rotation.x = Math.PI / 2; mesh(rbox(0.02, 0.13, 0.02, 0.005), '#222', 0, 0.37, 0.14, g); mesh(rbox(0.09, 0.02, 0.02, 0.005), '#222', 0.04, 0.33, 0.14, g); }
  if (id === 'telly') { mesh(rbox(0.4, 0.85, 1.15, 0.12), '#7a4a34', 0, 0.45, 0, g); mesh(rbox(0.06, 0.6, 0.75, 0.08), '#8fd6e8', 0.19, 0.47, -0.1, g, 0.6); mesh(ball(0.05, 7), gold, 0.21, 0.6, 0.44, g); mesh(ball(0.05, 7), gold, 0.21, 0.4, 0.44, g); }
  if (id === 'teapot') { mesh(ball(0.2), silver, 0, 0.2, 0, g, 0.15); mesh(ball(0.05, 7), silver, 0, 0.42, 0, g); const s = mesh(cyl(0.03, 0.06, 0.26), silver, 0.24, 0.25, 0, g); s.rotation.z = -0.8; mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12), silver, -0.22, 0.22, 0, g); }
  if (id === 'piggy') { mesh(ball(0.22), '#f39aa8', 0, 0.25, 0, g).scale.set(1, 0.9, 1.2); mesh(cyl(0.08, 0.08, 0.08), '#e87f90', 0, 0.26, 0.27, g).rotation.x = Math.PI / 2; for (const x of [-0.1, 0.1]) { for (const z of [-0.12, 0.12]) mesh(cyl(0.05, 0.05, 0.12), '#e87f90', x, 0.05, z, g); mesh(ball(0.025, 6), '#2a1a1a', x * 0.9, 0.33, 0.22, g); } }
  return fuse(g);
}

export function trapModel(id) {
  const g = new THREE.Group();
  if (id === 'marbles') { const c = ['#e8443a', '#4e8fe0', '#f6c445', '#46b06a', '#a35fd0']; for (let i = 0; i < 16; i++) { const r = 0.12 + ((i * 37) % 10) / 16; mesh(ball(0.085, 9), c[i % 5], Math.cos(i * 2.4) * r, 0.08, Math.sin(i * 2.4) * r, g, 0.25); } }
  if (id === 'paint') { const s = new THREE.Group(); s.position.y = 2.25; g.add(s); mesh(cyl(0.02, 0.02, 0.75, 5), '#e6d3a8', 0, -0.38, 0, s); mesh(cyl(0.2, 0.18, 0.36, 16), '#c9d4da', 0, -0.92, 0, s); mesh(cyl(0.205, 0.205, 0.14, 16), '#e34f9a', 0, -0.92, 0, s); mesh(cyl(0.18, 0.18, 0.03, 16), '#e34f9a', 0, -0.73, 0, s, 0.3); g.userData.swing = s; }
  if (id === 'glue') { mesh(rbox(1.15, 0.04, 0.8, 0.02), '#a9743f', 0, 0.03, 0, g); const m = mesh(ball(0.42, 14), '#e9f3a0', 0, 0.05, 0, g, 0.3); m.scale.set(1.1, 0.08, 0.75); mesh(ball(0.16, 9), '#e9f3a0', 0.35, 0.05, 0.2, g, 0.3).scale.y = 0.2; }
  if (id === 'ice') { const m = new THREE.Mesh(cyl(0.9, 0.95, 0.04, 9), toon({ color: '#bfeaff', emissive: '#58b7d6', emissiveIntensity: 0.35 })); m.position.y = 0.03; g.add(m); mesh(rbox(0.5, 0.02, 0.06, 0.01), '#ffffff', 0.15, 0.06, -0.2, g, 0.5).rotation.y = 0.5; mesh(rbox(0.3, 0.02, 0.05, 0.01), '#ffffff', -0.2, 0.06, 0.25, g, 0.5).rotation.y = 0.5; }
  if (id === 'string') { mesh(cyl(0.025, 0.025, 1.7, 6), '#ff5a48', 0, 0.28, 0, g, 0.5).rotation.z = Math.PI / 2; for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(0.06, 0.18, 6), '#f2c14e', s * 0.5, 0.17, 0, g, 0.3).rotation.x = Math.PI; }
  if (id === 'rake') { const s = new THREE.Group(); g.add(s); mesh(cyl(0.03, 0.03, 1.4, 6), '#b98448', 0, 0.05, 0.1, s).rotation.x = Math.PI / 2; mesh(rbox(0.6, 0.06, 0.07, 0.02), '#7d8790', 0, 0.06, 0.8, s); for (let i = 0; i < 6; i++) mesh(cyl(0.015, 0.015, 0.16, 5), '#7d8790', -0.25 + i * 0.1, 0.14, 0.8, s); s.position.z = -0.4; g.userData.flip = s; }
  if (id === 'banana') { for (let i = 0; i < 4; i++) { const p = mesh(new THREE.CapsuleGeometry(0.055, 0.3, 3, 7), '#ffd84a', Math.cos(i * 1.57) * 0.17, 0.07, Math.sin(i * 1.57) * 0.17, g, 0.25); p.rotation.set(Math.PI / 2, 0, i * 1.57 + 1.57); } mesh(cyl(0.05, 0.07, 0.16, 7), '#ffe98a', 0, 0.14, 0, g, 0.2); }
  if (id === 'confetti') { const t = mesh(cyl(0.24, 0.16, 0.6, 12), '#e34f9a', 0, 0.36, 0, g); t.rotation.x = 0.5; mesh(cyl(0.25, 0.25, 0.08, 12), '#ffd84a', 0, 0.6, 0.14, g).rotation.x = 0.5; mesh(rbox(0.5, 0.14, 0.5), '#2f8f86', 0, 0.07, 0, g); }
  if (id === 'nails') { mesh(rbox(1.1, 0.07, 0.6, 0.02), '#a9743f', 0, 0.04, 0, g); for (let i = 0; i < 15; i++) mesh(new THREE.ConeGeometry(0.025, 0.2, 5), '#c4ced6', -0.44 + (i % 5) * 0.22, 0.17, -0.2 + Math.floor(i / 5) * 0.2, g); }
  if (id === 'bear') { mesh(cyl(0.12, 0.14, 0.07, 10), '#5b626b', 0, 0.05, 0, g); for (const s of [-1, 1]) { const j = new THREE.Group(); g.add(j); mesh(new THREE.TorusGeometry(0.45, 0.045, 6, 14, Math.PI), '#7d8790', 0, 0, 0, j); for (let i = 1; i < 8; i++) { const a = i * Math.PI / 8; mesh(new THREE.ConeGeometry(0.045, 0.15, 5), '#d5dde3', Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.07, j).rotation.x = Math.PI / 2; } j.rotation.x = s * (Math.PI / 2 - 0.12); if (s < 0) j.scale.z = -1; j.position.y = 0.07; (g.userData.jaws ||= []).push(j); } }
  if (id === 'zapper') { const w = mesh(cyl(0.85, 0.9, 0.03, 12), '#5fb8e8', 0, 0.02, 0, g, 0.3); w.scale.z = 0.8; mesh(rbox(0.42, 0.28, 0.26, 0.08), '#cfd8dd', 0, 0.17, 0, g); for (const z of [-0.05, 0.06]) mesh(rbox(0.28, 0.12, 0.04, 0.02), '#a9652f', 0, 0.33, z, g); g.userData.spark = mesh(new THREE.OctahedronGeometry(0.08), '#fff27a', 0.25, 0.4, 0, g, 1); }
  if (id === 'saw') { const s = new THREE.Group(); s.position.y = 2.25; g.add(s); mesh(cyl(0.02, 0.02, 0.9, 5), '#8b8f98', 0, -0.45, 0, s); const d = new THREE.Group(); d.position.y = -1.1; s.add(d); mesh(cyl(0.36, 0.36, 0.03, 22), '#cfd8dd', 0, 0, 0, d).rotation.x = Math.PI / 2; for (let i = 0; i < 14; i++) { const a = i * 0.449, t = mesh(new THREE.ConeGeometry(0.06, 0.13, 4), '#aeb8bf', Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0, d); t.rotation.z = a - Math.PI / 2 - 0.4; } mesh(cyl(0.09, 0.09, 0.06, 10), '#d9402f', 0, 0, 0, d).rotation.x = Math.PI / 2; g.userData.swing = s; g.userData.blade = d; }
  if (id === 'chilli') { mesh(cyl(0.3, 0.22, 0.05, 14), '#ffffff', 0, 0.03, 0, g); mesh(new THREE.TorusGeometry(0.15, 0.08, 8, 14), '#d9402f', 0, 0.13, 0, g, 0.3).rotation.x = Math.PI / 2; const c = mesh(new THREE.ConeGeometry(0.04, 0.2, 6), '#ff3a1f', 0.05, 0.27, 0, g, 0.4); c.rotation.z = 2.4; }
  fuse(g); g.traverse((o) => { o.castShadow = false; });
  return g;
}

// ---- characters -------------------------------------------------------
function limb(parent, x, y, z, len, r, c, endGeo, endC, ez = 0) {
  const p = new THREE.Group(); p.position.set(x, y, z); parent.add(p);
  mesh(new THREE.CapsuleGeometry(r, Math.max(0.01, len - r), 3, 8), c, 0, -len / 2, 0, p); mesh(endGeo, endC, 0, -len, ez, p); return p;
}
function dressHead(head, body, look, hair, skin) {
  const style = look.hair || 'curly', hat = look.hat || 'none', extra = look.extra || 'none', covered = !['none', 'party', 'duck'].includes(hat);
  mesh(new THREE.SphereGeometry(0.285, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), hair, 0, 0.02, -0.035, head);
  if (style === 'curly') for (let i = 0; i < 20; i++) { const a = i * 2.4, t = i / 20, r = 0.27 * Math.sqrt(Math.max(0, 1 - (1 - t * 0.95) ** 2)), y = 0.27 - t * 0.15; if (!covered || y < 0.17) mesh(ball(0.095, 7), hair, Math.cos(a) * r, y, Math.sin(a) * r * 0.85 - 0.06, head); }
  if (style === 'spiky' && !covered) for (let i = 0; i < 9; i++) { const a = i * 0.7, s = mesh(new THREE.ConeGeometry(0.08, 0.24, 6), hair, i ? Math.cos(a) * 0.16 : 0, 0.31, (i ? Math.sin(a) * 0.15 : 0) - 0.04, head); if (i) s.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }
  if (style === 'bunches') for (const s of [-1, 1]) { mesh(ball(0.12, 9), hair, s * 0.33, 0.1, -0.08, head); mesh(ball(0.085, 8), hair, s * 0.37, -0.04, -0.08, head); mesh(ball(0.05, 7), '#e34f9a', s * 0.27, 0.14, -0.07, head); }
  if (style === 'long') { mesh(rbox(0.5, 0.52, 0.16, 0.08), hair, 0, -0.08, -0.2, head); for (const s of [-1, 1]) mesh(rbox(0.09, 0.4, 0.2, 0.04), hair, s * 0.26, -0.05, -0.04, head); }
  if (hat === 'beanie') { mesh(new THREE.SphereGeometry(0.31, 16, 9, 0, Math.PI * 2, 0, Math.PI / 2), '#d9402f', 0, 0.09, -0.02, head); mesh(cyl(0.315, 0.315, 0.09, 16), '#f7f1e1', 0, 0.1, -0.02, head); mesh(ball(0.09, 8), '#f7f1e1', 0, 0.44, -0.02, head); }
  if (hat === 'party') { mesh(new THREE.ConeGeometry(0.16, 0.42, 12), '#4e8fe0', 0, 0.48, -0.02, head); mesh(ball(0.06, 7), '#ffd84a', 0, 0.7, -0.02, head); }
  if (hat === 'pan') { mesh(cyl(0.31, 0.31, 0.24, 16), '#9aa7b0', 0, 0.23, -0.02, head); const h = mesh(cyl(0.03, 0.03, 0.4, 7), '#33303d', 0.48, 0.28, -0.02, head); h.rotation.z = Math.PI / 2; }
  if (hat === 'crown') { mesh(cyl(0.27, 0.25, 0.12, 14), '#f2c14e', 0, 0.24, -0.02, head, 0.3); for (let i = 0; i < 6; i++) mesh(new THREE.ConeGeometry(0.06, 0.15, 5), '#f2c14e', Math.cos(i * 1.047) * 0.23, 0.36, Math.sin(i * 1.047) * 0.23 - 0.02, head, 0.3); }
  if (hat === 'duck') { mesh(ball(0.19, 10), '#ffd23d', 0, 0.42, -0.03, head, 0.3).scale.set(1, 0.75, 1.2); mesh(ball(0.12, 9), '#ffd23d', 0, 0.62, 0.09, head, 0.3); mesh(new THREE.ConeGeometry(0.05, 0.13, 6), '#ee7d2b', 0, 0.61, 0.24, head).rotation.x = Math.PI / 2; for (const s of [-1, 1]) mesh(ball(0.02, 6), '#222', s * 0.06, 0.66, 0.18, head); }
  if (extra === 'glasses') { for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.085, 0.018, 6, 14), '#2a2a38', s * 0.1, 0.035, 0.285, head); mesh(rbox(0.05, 0.02, 0.02, 0.005), '#2a2a38', 0, 0.045, 0.29, head); }
  if (extra === 'scarf') { mesh(new THREE.TorusGeometry(0.18, 0.07, 7, 14), '#d9402f', 0, 0.94, 0.01, body).rotation.x = Math.PI / 2; mesh(rbox(0.13, 0.35, 0.06, 0.03), '#d9402f', 0.12, 0.77, 0.2, body); }
  if (extra === 'cape') { const c = mesh(rbox(0.56, 0.72, 0.04, 0.02), '#c8322f', 0, 0.6, -0.25, body); c.rotation.x = 0.16; }
}
export function makeCharacter(kind, look = {}) {
  const root = new THREE.Group(), tilt = new THREE.Group(), body = new THREE.Group(); root.add(tilt); tilt.add(body);
  const head = new THREE.Group(); let S;
  const plain = (m) => { m.userData.noInk = 1; return m; }, shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  const face = (r, brow, skin) => {
    const kid = kind === 'kid';
    for (const s of [-1, 1]) {
      const x = s * r * 0.4, y = r * 0.16, R = r * (kid ? 0.33 : 0.36);
      mesh(ball(R * 1.13, 10), INK, x, y, r * 0.72, head).userData.noInk = 1; plain(mesh(ball(R, 12), '#fffdf2', x, y, r * 0.8, head)); // inked eyeball
      plain(mesh(ball(R * 0.27, 7), '#160d14', x - s * R * 0.12, y - R * 0.02, r * 0.8 + R * 0.9, head));
      const lid = mesh(new THREE.SphereGeometry(R * 1.1, 12, 6, 0, Math.PI * 2, 0, Math.PI * (kid ? (s > 0 ? 0.24 : 0.4) : 0.43)), shade(skin, 0.86), x, y, r * 0.8, head); lid.rotation.x = 0.28; plain(lid);
      if (!kid) { const bag = mesh(new THREE.TorusGeometry(R * 0.95, r * 0.05, 5, 9, Math.PI * 0.7), shade(skin, 0.68), x, y - r * 0.08, r * 0.88, head); bag.rotation.z = Math.PI * 1.15; plain(bag); }
      const b = plain(mesh(rbox(r * 0.55, r * 0.14, r * 0.14, 0.03), brow, x, y + R * (kid ? (s > 0 ? 1.5 : 1.12) : 1.25), r * 0.95, head)); b.rotation.z = s * (kid ? (s > 0 ? 0.25 : 0.3) : -0.22);
      mesh(ball(r * 0.22, 7), skin, s * r * 1.0, 0, 0, head);
    }
  };
  if (kind === 'kid') {
    const skin = look.skin || '#d99a6c', hair = look.hairCol || '#33201a', top = look.top || '#f0ad2b', leg = look.legs || '#3f8a56', trim = new THREE.Color(top).multiplyScalar(0.72).getStyle();
    S = { hip: 0.42, h: 1.25 };
    mesh(rbox(0.46, 0.5, 0.36, 0.16), top, 0, 0.68, 0, body); mesh(cyl(0.25, 0.25, 0.09, 14), trim, 0, 0.46, 0, body); mesh(cyl(0.14, 0.17, 0.09, 12), trim, 0, 0.93, 0, body);
    head.position.y = 1.16; body.add(head); mesh(ball(0.27, 16), skin, 0, 0, 0, head); face(0.27, hair, skin); plain(mesh(ball(0.058, 9), INK, 0, -0.05, 0.268, head)); plain(mesh(ball(0.052, 9), shade(skin, 0.9), 0, -0.045, 0.285, head)); { const g = mesh(new THREE.TorusGeometry(0.075, 0.016, 5, 10, Math.PI * 0.8), '#7a2e2a', 0.015, -0.085, 0.245, head); g.rotation.z = Math.PI * 1.13; plain(g); plain(mesh(rbox(0.05, 0.035, 0.02, 0.008), '#ffffff', 0.03, -0.14, 0.25, head)); }
dressHead(head, body, look, hair, skin);
    S.la = limb(body, -0.27, 0.85, 0, 0.36, 0.085, top, ball(0.085, 8), skin); S.ra = limb(body, 0.27, 0.85, 0, 0.36, 0.085, top, ball(0.085, 8), skin);
    S.ll = limb(body, -0.12, 0.45, 0, 0.36, 0.1, leg, rbox(0.17, 0.13, 0.27, 0.06), '#d9402f', 0.05); S.rl = limb(body, 0.12, 0.45, 0, 0.36, 0.1, leg, rbox(0.17, 0.13, 0.27, 0.06), '#4e8fe0', 0.05);
  } else if (kind === 'spindle') {
    const skin = '#e9b08d', coat = '#7550a8', leg = '#ece7dc', shoe = '#33303d';
    S = { hip: 0.95, h: 2.2 };
    for (let i = 0; i < 4; i++) mesh(rbox(0.58 - (i % 2) * 0.03, 0.24, 0.44, 0.11), i % 2 ? '#6a4699' : coat, 0, 1.0 + i * 0.19, 0, body);
    head.position.y = 1.92; body.add(head); mesh(ball(0.23, 14), skin, 0, 0, 0, head).scale.set(0.9, 1.25, 0.95); face(0.23, '#4a2f22', skin);
    const n = mesh(new THREE.ConeGeometry(0.075, 0.5, 9), '#e58d6a', 0, -0.05, 0.42, head); n.rotation.x = Math.PI / 2 + 0.22; mesh(ball(0.05, 8), '#d9604a', 0, -0.105, 0.64, head); mesh(rbox(0.3, 0.16, 0.2, 0.07), '#b99a86', 0, -0.23, 0.08, head); plain(mesh(rbox(0.17, 0.035, 0.03, 0.01), '#4a1a1c', 0, -0.2, 0.2, head)); plain(mesh(rbox(0.045, 0.05, 0.03, 0.01), '#fff6d0', 0.03, -0.225, 0.205, head));
    mesh(ball(0.24, 14), '#1fa39a', 0, 0.22, -0.03, head).scale.set(1, 0.95, 1); mesh(cyl(0.235, 0.245, 0.1, 14), '#f3e4c3', 0, 0.21, -0.03, head).rotation.x = -0.12; mesh(ball(0.1, 8), '#f3e4c3', 0, 0.5, -0.03, head);
    S.la = limb(body, -0.36, 1.6, 0, 0.72, 0.095, coat, ball(0.1, 8), '#2c2c38'); S.ra = limb(body, 0.36, 1.6, 0, 0.72, 0.095, coat, ball(0.1, 8), '#2c2c38');
    mesh(cyl(0.03, 0.03, 0.7, 6), '#d9402f', 0, -0.75, 0.2, S.ra).rotation.x = Math.PI / 2;
    S.ll = limb(body, -0.15, 0.95, 0, 0.85, 0.1, leg, rbox(0.2, 0.15, 0.42, 0.06), shoe, 0.1); S.rl = limb(body, 0.15, 0.95, 0, 0.85, 0.1, leg, rbox(0.2, 0.15, 0.42, 0.06), shoe, 0.1);
    for (const L of [S.ll, S.rl]) for (let i = 0; i < 3; i++) mesh(cyl(0.108, 0.108, 0.07, 10), '#33303d', 0, -0.15 - i * 0.2, 0, L);
  } else {
    const skin = '#eeb491', dung = '#7a5236', shirt = '#d8c9a4', tache = '#d8692a';
    S = { hip: 0.42, h: 1.6 };
    mesh(ball(0.5, 16), dung, 0, 0.74, 0, body).scale.set(1, 0.95, 0.92); mesh(ball(0.47, 14), shirt, 0, 0.94, -0.01, body).scale.set(1, 0.75, 0.92);
    for (const s of [-1, 1]) mesh(rbox(0.1, 0.42, 0.06, 0.03), dung, s * 0.2, 1.05, 0.39, body).rotation.x = -0.42;
    mesh(rbox(0.2, 0.2, 0.05, 0.02), '#4e6fb0', 0.18, 0.66, 0.46, body).rotation.z = 0.2;
    head.position.y = 1.4; body.add(head); mesh(ball(0.27, 14), skin, 0, 0, 0, head).scale.set(1.08, 0.95, 1); face(0.27, tache, skin); mesh(ball(0.095, 10), '#e0553f', 0, -0.055, 0.34, head);
    for (const s of [-1, 1]) { mesh(ball(0.13, 9), tache, s * 0.11, -0.13, 0.27, head).scale.set(1.2, 0.6, 0.6); mesh(ball(0.07, 7), tache, s * 0.25, -0.1, 0.24, head); mesh(rbox(0.1, 0.32, 0.22, 0.05), '#f3e4c3', s * 0.3, -0.03, -0.02, head); }
    mesh(ball(0.29, 14), '#ee7d2b', 0, 0.2, -0.03, head).scale.set(1.08, 0.75, 1); mesh(rbox(0.46, 0.14, 0.1, 0.05), '#f3e4c3', 0, 0.255, 0.24, head);
    S.la = limb(body, -0.5, 1.02, 0, 0.42, 0.11, shirt, ball(0.115, 8), '#4a3a30'); S.ra = limb(body, 0.5, 1.02, 0, 0.42, 0.11, shirt, ball(0.115, 8), '#4a3a30');
    S.ll = limb(body, -0.2, 0.42, 0, 0.32, 0.14, dung, rbox(0.25, 0.17, 0.38, 0.07), '#33261f', 0.07); S.rl = limb(body, 0.2, 0.42, 0, 0.32, 0.14, dung, rbox(0.25, 0.17, 0.38, 0.07), '#33261f', 0.07);
  }
  let eyes = null;
  if (kind !== 'kid') { eyes = new THREE.Group(); eyes.visible = false; head.add(eyes); for (const s of [-1, 1]) mesh(ball(0.05, 8), '#ff2a1a', s * 0.1, 0.03, 0.31, eyes, 1).castShadow = false; }
  let sack = null;
  if (kind !== 'kid') { sack = new THREE.Group(); sack.position.set(0, S.h * 0.55, -0.5); mesh(ball(0.36, 12), '#b99463', 0, 0, 0, sack).scale.y = 1.1; mesh(cyl(0.16, 0.08, 0.18, 9), '#a07d4f', 0, 0.42, 0, sack); sack.visible = false; body.add(sack); }
  const stars = new THREE.Group(); stars.position.y = S.h + 0.25; root.add(stars); stars.visible = false;
  for (let i = 0; i < 4; i++) mesh(new THREE.OctahedronGeometry(0.1), '#ffd84a', Math.cos(i * 1.57) * 0.4, 0, Math.sin(i * 1.57) * 0.4, stars, 0.9).castShadow = false;
  fuse(root);
  return { root, tilt, body, head, sack, stars, eyes, S, t: Math.random() * 9 };
}

const ease = (a, b, k) => a + (b - a) * k;
// mode: idle walk run sneak work fall stuck ko
export function animate(c, mode, dt, rate = 1) {
  c.t += dt * rate; const { S } = c, k = Math.min(1, dt * 14), t = c.t;
  let la = 0, ra = 0, ll = 0, rl = 0, lz = -0.12, rz = 0.12, tx = 0, y = 0, tz = 0, hy = Math.sin(t * 1.3) * 0.25;
  if (mode === 'walk' || mode === 'run') { const f = mode === 'run' ? 13 : 8.5, a = mode === 'run' ? 1 : 0.6, s = Math.sin(t * f); ll = s * a; rl = -s * a; la = -s * a; ra = s * a; y = Math.abs(s) * 0.06; tx = mode === 'run' ? 0.18 : 0.05; hy = 0; tz = s * 0.05; if (mode === 'run' && c.sack) { la = ra = -1.5; la += s * 0.2; ra -= s * 0.2; } }
  if (mode === 'work') { la = -1.3 + Math.sin(t * 16) * 0.2; ra = -1.3 - Math.sin(t * 16) * 0.2; tx = 0.2; hy = 0; }
  if (mode === 'stuck') { la = Math.sin(t * 14) * 1.2 - 1; ra = -Math.sin(t * 14) * 1.2 - 1; lz = -0.6; rz = 0.6; tx = Math.sin(t * 7) * 0.22; tz = Math.sin(t * 5) * 0.15; }
  if (mode === 'fall') { la = -2.6 + Math.sin(t * 18) * 0.3; ra = -2.6 - Math.sin(t * 18) * 0.3; ll = -0.9 + Math.sin(t * 9) * 0.25; rl = -0.7 - Math.sin(t * 9) * 0.25; tx = -1.45; y = 0.28; lz = -0.7; rz = 0.7; }
  if (mode === 'ko') { ll = rl = -1.45; tx = -0.12; y = -S.hip + 0.16; la = ra = 0.1; hy = Math.sin(t * 2) * 0.4; tz = Math.sin(t * 2) * 0.06; }
  S.la.rotation.x = ease(S.la.rotation.x, la, k); S.ra.rotation.x = ease(S.ra.rotation.x, ra, k); S.ll.rotation.x = ease(S.ll.rotation.x, ll, k); S.rl.rotation.x = ease(S.rl.rotation.x, rl, k);
  S.la.rotation.z = ease(S.la.rotation.z, lz, k); S.ra.rotation.z = ease(S.ra.rotation.z, rz, k);
  c.tilt.rotation.x = ease(c.tilt.rotation.x, tx, k); c.tilt.rotation.z = ease(c.tilt.rotation.z, tz, k); c.tilt.position.y = ease(c.tilt.position.y, y, k); c.head.rotation.y = ease(c.head.rotation.y, hy, k * 0.4);
  if (c.stars.visible) { c.stars.rotation.y += dt * 4; c.stars.position.y = ease(c.stars.position.y, mode === 'fall' ? 0.95 : mode === 'ko' ? S.h - S.hip + 0.45 : S.h + 0.25, k); }
}
