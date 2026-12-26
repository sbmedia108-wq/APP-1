// node render.js fps outdir [t1,t2,...]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');(async()=>{const [,,fps,o,pg,ts]=process.argv,VV=pg==='vert.html';fs.mkdirSync(o,{recursive:true});
const N=Math.max(2,Math.min(6,require('os').cpus().length)),DUR=13.4,list=ts?ts.split(',').map(Number):[...Array(Math.round(DUR*fps)).keys()].map(i=>i/fps);
const b=await chromium.launch();await Promise.all([...Array(ts?1:N).keys()].map(async w=>{const p=await b.newPage({viewport:VV?{width:1080,height:1920}:{width:1920,height:1080}});p.on('pageerror',e=>console.log(e.message));
await p.goto('file://'+path.resolve(pg));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1000);
for(let i=w;i<list.length;i+=ts?1:N){await p.evaluate(t=>seek(t),list[i]);await p.screenshot({path:`${o}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:94})}}));await b.close()})();
