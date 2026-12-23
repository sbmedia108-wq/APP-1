// Plays every night of every house with a simple bot and reports what happened.
// usage: npm run build && npm test [-- runs]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const RUNS = +(process.argv[2] || 3), url = new URL('../dist/index.html', import.meta.url).href;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
const rows = await Promise.all([0, 1, 2, 3].map(async (h) => {
  const p = await b.newPage({ viewport: { width: 640, height: 400 } }); p.on('pageerror', (e) => errors.push(h + ': ' + e.message + e.stack?.slice(0, 200)));
  await p.addInitScript(() => { window.__manual = true; window.__bot = true; }); await p.goto(url); await p.waitForTimeout(300);
  return p.evaluate(({ h, RUNS }) => {
    const n = window.__nt, { G, L, save } = n, out = [], D = (a, c) => Math.hypot(a.x - c.x, a.z - c.z);
    const near = (list, to) => list.slice().sort((a, c) => D(a, to) - D(c, to))[0];
    for (let night = 0; night < 4; night++) {
      const res = { house: h, night, win: 0, time: 0, lost: 0, caught: 0, xp: 0, stuck: 0, endless: 0 };
      for (let r = 0; r < RUNS; r++) {
        const level = 1 + Math.round((h * 4 + night) * 0.9); // roughly where a player would be
        Object.assign(save, { level, xp: 0, points: 0, feats: h ? { butterfingers: 1, spotless: 1 } : {}, skills: { nasty: Math.min(6, level >> 1), heart: +(level > 4), feet: Math.min(4, level >> 2) } });
        n.begin(h, night); let path = [], goal = null, think = 0, t = 0; const still = new Map();
        const go = (to) => { path = L.findPath(G.kid, to) || []; };
        while (G.phase !== 'end' && t < 420) {
          if (G.phase === 'prep' && t > 55) n.startBreakIn(); // the game itself waits forever
          const k = G.kid, dt = 1 / 30; t += dt; think -= dt;
          const live = G.burglars.filter((q) => q.state !== 'ko' && q.state !== 'away'), foe = near(live, k), hunted = live.find((q) => q.state === 'chase' && q.stun <= 0);
          if (think <= 0 && ['prep', 'night'].includes(G.phase)) {
            think = 0.35 + Math.random() * 0.25; // human-ish reactions
            const inv = Object.keys(G.inv).filter((i) => G.inv[i]);
            if (hunted) { if (D(hunted, k) < 3.5 && inv.length) { G.sel = inv[(Math.random() * inv.length) | 0]; k.rot = Math.atan2(hunted.x - k.x, hunted.z - k.z); n.place(); } n.throwShoe();
              const spots = L.H.rooms.map((q) => L.standBy((q[1] + q[2]) / 2, (q[3] + q[4]) / 2)); go(spots.sort((a, c) => D(c, hunted) - D(c, k) * 0.6 - D(a, hunted) + D(a, k) * 0.6)[0]); }
            else { const drop = G.loot.find((l) => l.state === 'dropped'), thief = live.find((q) => q.carry);
              if (foe && G.phase === 'night' && D(foe, k) < 6) n.throwShoe();
              if (inv.length >= 3 || (G.phase === 'night' && inv.length)) { // lay traps by their doors, then by the loot
                G.sel = inv[(Math.random() * inv.length) | 0]; const doors = G.R.doors.map((d) => L.ENTRIES.find((e) => e.id === d)); if (!goal) { const d = doors[(Math.random() * 2) | 0]; goal = { x: d.x - d.dir[0] * (0.9 + Math.random() * 2), z: d.z - d.dir[1] * (0.9 + Math.random() * 2) }; }
                if (D(k, L.standBy(goal.x, goal.z)) < 0.7) { n.place(); goal = null; } else go(goal);
              } else if (drop) go(drop); else if (thief) go({ x: thief.x, z: thief.z }); else { const j = near(G.junk, k); if (j) go(j); } }
          }
          while (path[0] && D(path[0], k) < 0.3) path.shift();
          const q = path[0]; G.move = q ? { x: (q.x - k.x) / D(q, k), z: (q.z - k.z) / D(q, k) } : { x: 0, z: 0 };
          n.step(dt);
          for (const f of G.burglars) { if (!Number.isFinite(f.x + f.z)) throw new Error('burglar position is not a number');
            const s = still.get(f) || { x: f.x, z: f.z, t: 0 }; if (D(s, f) > 0.4 || f.stun > 0 || !['approach', 'seek', 'flee', 'chase'].includes(f.state) || G.phase !== 'night') still.set(f, { x: f.x, z: f.z, t: 0 }); else { s.t += dt; still.set(f, s); if (s.t > 6) { res.stuck++; res.where = `${f.kind} ${f.state} at ${f.x.toFixed(1)},${f.z.toFixed(1)}`; s.t = 0; } } }
        }
        if (G.phase !== 'end') { res.endless++; res.where = G.burglars.map((q) => q.state + ' ' + Math.round(q.hp)).join(); } res.win += +!!G.win; res.time += t / RUNS; res.lost += G.stats.lost / RUNS; res.caught += G.stats.caught / RUNS; res.xp += G.stats.xp / RUNS;
      }
      for (const k of ['time', 'lost', 'caught', 'xp']) res[k] = +res[k].toFixed(1); res.win = `${res.win}/${RUNS}`; out.push(res);
    }
    return out;
  }, { h, RUNS });
}));
await b.close(); console.table(rows.flat());
if (errors.length) console.log('ERRORS', errors);
const bad = errors.length || rows.flat().some((r) => r.stuck || r.endless); console.log(bad ? 'FAIL' : 'OK'); process.exit(bad ? 1 : 0);
