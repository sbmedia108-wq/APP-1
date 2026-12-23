// PAGE=tiktok.html selects the vertical film
// node render.js stills OUTDIR t1,t2,...   |   node render.js chunk OUT.mp4 startFrame endFrame
const{chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path');
(async()=>{const[,,mode,out,a,b]=process.argv,FPS=60;const br=await chromium.launch({args:['--allow-file-access-from-files']});
const p=await br.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.error('PAGE',e.message);process.exitCode=1});
await p.goto('file://'+path.join(__dirname,process.env.PAGE||'index.html'));await p.evaluate(()=>window.ready);
const shot=async t=>Buffer.from(await p.evaluate(t=>{render(t);return document.getElementById('c').toDataURL('image/jpeg',.96).split(',')[1]},t),'base64');
if(mode=='stills')for(const t of a.split(','))require('fs').writeFileSync(`${out}/${(+t).toFixed(2).padStart(5,'0')}.jpg`,await shot(+t));
else{const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','1','-preset','fast','-crf','17','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],{stdio:['pipe','inherit','inherit']});
for(let i=+a;i<+b;i++)if(!ff.stdin.write(await shot(i/FPS)))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();await new Promise(r=>ff.on('close',r))}
await br.close()})()
