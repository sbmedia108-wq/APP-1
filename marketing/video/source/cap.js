const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+__dirname+'/v.html');await p.evaluate(()=>window.ready);
const shot=t=>p.evaluate(t=>{draw(t);return c.toDataURL('image/jpeg',.95)},t).then(u=>Buffer.from(u.split(',')[1],'base64'));
if(process.argv[2]=='stills'){for(const t of process.argv[3].split(','))fs.writeFileSync(`s_${(+t).toFixed(2).padStart(5,'0')}.jpg`,await shot(+t))}
else{const fps=30,n=Math.round(20.4*fps);const f=spawn('ffmpeg',`-y -v error -f image2pipe -c:v mjpeg -framerate ${fps} -i - -i mixn.wav -vf scale=in_range=pc:out_range=tv,format=yuv420p -c:v libx264 -preset medium -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4`.split(' '),{stdio:['pipe','inherit','inherit']});
for(let i=0;i<n;i++){if(!f.stdin.write(await shot(i/fps)))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r))}
await b.close()})();
