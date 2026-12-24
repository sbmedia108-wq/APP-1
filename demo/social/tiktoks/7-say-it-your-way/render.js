// Draws the video frame by frame with 4 browsers at once, then joins it to audio.wav.
// node render.js           -> ../ask-mavis-tiktok-7-say-it-your-way.mp4
// node render.js 0.2 5 12  -> check-<time>.png stills in the folder named by OUT
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os'), { execFileSync, spawn } = require('child_process');
const FPS = 30, stills = process.argv.slice(2).map(Number);
const open = async b => { const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.error(e); process.exit(1); });
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.evaluate(async () => { await document.fonts.load('800 40px "Atkinson Hyperlegible Next"'); await document.fonts.load('600 40px "Atkinson Hyperlegible Next"'); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); });
  if (!await p.evaluate(() => document.fonts.check('800 40px "Atkinson Hyperlegible Next"'))) throw 'font not loaded'; return p; };
(async () => {
  if (stills.length) { const b = await chromium.launch(), p = await open(b); for (const t of stills) { await p.evaluate(t => render(t), t); await p.screenshot({ path: path.join(process.env.OUT || '.', `check-${t.toFixed(2).padStart(5, '0')}.png`) }); } return b.close(); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tt7-')), N = 4; let total;
  await Promise.all(Array.from({ length: N }, async (_, k) => { const b = await chromium.launch(), p = await open(b); total = Math.round(await p.evaluate(() => DUR) * FPS); const a = Math.floor(total * k / N), z = Math.floor(total * (k + 1) / N);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', '-threads', '1', path.join(tmp, k + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }); const done = new Promise(r => ff.on('close', r));
    for (let f = a; f < z; f++) { await p.evaluate(t => render(t), f / FPS); if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 94 }))) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); if (await done) throw 'ffmpeg failed'; await b.close(); }));
  fs.writeFileSync(path.join(tmp, 'l.txt'), Array.from({ length: N }, (_, k) => `file '${k}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-i', path.join(tmp, 'l.txt'), '-i', path.join(__dirname, 'audio.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', path.join(__dirname, '..', 'ask-mavis-tiktok-7-say-it-your-way.mp4')]);
  console.log('done', total, 'frames');
})();
