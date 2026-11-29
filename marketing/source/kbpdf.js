const { chromium } = require('playwright'); const fs=require('fs'); const K=require('./kit');
const F='/tmp/claude-0/-home-user-APP-1/60ebac03-fad6-5156-a5c9-2f31bd489645/scratchpad/kb.html';
(async()=>{const b=await chromium.launch(); const p=await b.newPage();
 fs.writeFileSync(F, fs.readFileSync(F,'utf8').replace('FONTS', K.CSS.split('\n*{')[0]));
 await p.goto('file://'+F,{waitUntil:'load'}); await p.evaluate(()=>document.fonts.ready);
 const broken=await p.evaluate(()=>[...document.images].filter(i=>!i.complete||!i.naturalWidth).length); console.log('images',await p.evaluate(()=>document.images.length),'broken',broken);
 await p.pdf({path:'/home/user/APP-1/marketing/knowledge/site-queue-knowledge-base.pdf',format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="font-size:8px;color:#9A9F98;width:100%;text-align:center">Site Queue knowledge base · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',margin:{top:'16mm',bottom:'16mm',left:'15mm',right:'15mm'}});
 await b.close(); console.log('pdf ok');})();
