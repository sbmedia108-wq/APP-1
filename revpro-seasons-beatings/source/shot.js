// usage: node shot.js in.html out.png W H scale [transparent]
const {chromium}=require('playwright');(async()=>{const [,,i,o,W,H,S,T]=process.argv;const b=await chromium.launch();
const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:+S});
await p.goto('file://'+require('path').resolve(i));await p.waitForTimeout(1500);
await p.screenshot({path:o,omitBackground:!!T});await b.close()})();
