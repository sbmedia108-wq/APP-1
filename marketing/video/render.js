// node render.js            -> full film (frames piped to ffmpeg in 4 parallel parts, then joined with the soundtrack)
// node render.js 1.0 5.2 .. -> stills at those times, for checking
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http');
const FPS=30,DUR=require('./timeline.json').dur,TMP=process.env.TMPD||'/tmp/bbvideo';fs.mkdirSync(TMP,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':f.endsWith('.json')?'application/json':'image/png'});r.end(d)})});
(async()=>{await new Promise(r=>srv.listen(0,r));const url=`http://127.0.0.1:${srv.address().port}/film.html`,b=await chromium.launch();
 const open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(url);const f=await p.evaluate(()=>window.ready);if(f.fonts.includes(false))console.log('font missing',f.fonts);fs.writeFileSync(`${TMP}/ev.json`,JSON.stringify(f.ev));return p};
 const st=process.argv.slice(2).map(Number);
 if(st.length){const p=await open();for(const t of st)fs.writeFileSync(`${TMP}/s_${t.toFixed(2).padStart(5,'0')}.jpg`,Buffer.from(await p.evaluate(t=>grab(t),t),'base64'));}
 else{const N=Math.round(DUR*FPS),K=4;await Promise.all([...Array(K).keys()].map(async k=>{const p=await open(),a=Math.floor(N*k/K),z=Math.floor(N*(k+1)/K);
   const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',`${TMP}/p${k}.mp4`],{stdio:['pipe','inherit','inherit']});
   for(let i=a;i<z;i++){const d=Buffer.from(await p.evaluate(t=>grab(t),i/FPS),'base64');if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r))}));
  fs.writeFileSync(`${TMP}/l.txt`,[0,1,2,3].map(k=>`file 'p${k}.mp4'`).join('\n'));
  execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',`${TMP}/l.txt`,'-i',path.join(__dirname,'assets/soundtrack.wav'),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','medium','-crf','19','-maxrate','12M','-bufsize','24M','-af','volume=1dB,aresample=192000,alimiter=limit=0.79:attack=2:release=60:level=disabled','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',path.join(__dirname,'boundary-boys-christmas.mp4')],{stdio:'inherit'})}
 await b.close();srv.close()})();
