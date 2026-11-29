const { chromium } = require('playwright'); const fs=require('fs'); const K=require('./kit');
(async()=>{const b=await chromium.launch(); const p=await b.newPage();
 let h=fs.readFileSync('/home/user/APP-1/marketing/knowledge/kb.html','utf8').replace('<style>','<style>'+K.CSS.split('\n*{')[0]);
 await p.setContent(h); await p.evaluate(()=>document.fonts.ready);
 await p.pdf({path:'/home/user/APP-1/marketing/knowledge/site-queue-knowledge-base.pdf',format:'A4',printBackground:true,displayHeaderFooter:true,headerTemplate:'<span></span>',footerTemplate:'<div style="font-size:8px;color:#9A9F98;width:100%;text-align:center">Site Queue knowledge base · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',margin:{top:'16mm',bottom:'16mm',left:'15mm',right:'15mm'}});
 await b.close(); console.log('pdf ok');})();
