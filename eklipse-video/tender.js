// Vertical film for Eklipse Tenders & Estimates (1080x1920). Drawings in, priced tender out, 72 hours.
// The moon crosses the sun once per day, then the eclipse shrinks into the company's own logo mark.
const DUR=25,X=80,CX=540,AM='#f9ae0b',AT='#ac6500',BK='#1a1a1a';
const BC=(s,w=700)=>`${w} ${s}px BC`;
const PAPER={...L,b0:'#e9e6df',b1:'#f7f5f1',ink:BK,sub:'#5c5852',top:'#ffffff',sy:'#e2dfd9',sx:'#c4c0b8',gy:'#4b4a48',gx:'#333231',line:'#c47a00',shadow:'rgba(30,25,15,.16)',grid:'rgba(80,70,50,.11)'};
const DARK={...D,b0:BK,b1:BK,ink:'#ffffff',sub:'#b5b1aa',top:'#55524d',sy:'#3a3835',sx:'#2a2826',gy:'#22211f',gx:'#181716',line:AM,shadow:'rgba(0,0,0,.4)',grid:'rgba(255,220,150,.06)'};
MASS[0].n=5;MASS[1].n=3;MASS[2].n=1;
const backdrop=()=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,T.b0);g.addColorStop(.6,T.b1);c.fillStyle=g;c.fillRect(0,0,W,H)};
const disc=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fill()};
const glow=(x,y,r,a)=>{if(a<=0)return;const g=c.createRadialGradient(x,y,r*.85,x,y,r*2.5);g.addColorStop(0,`rgba(249,174,11,${a})`);g.addColorStop(.3,`rgba(249,174,11,${a*.35})`);g.addColorStop(1,'rgba(249,174,11,0)');c.fillStyle=g;c.fillRect(0,0,W,H)};
const big=(s,x,y,z,t,a,b,o={})=>rise(s,x,y,z,t,a,b,{font:BC(z),ls:-z*.012,...o});
// ---- 1. deadline closing in
const R1=[CX,1160,305];
function s1(t){T=DARK;backdrop();const[x,y,r]=R1,k=IO(t,-1.2,4.4);glow(x,y,r,.5);
 for(let i=0;i<60;i++){const a=-Math.PI/2+i*Math.PI/30,on=i/60>t/2.4*.8+.12,q=i%5?26:46;c.strokeStyle=on?AM:'#4a463f';c.lineWidth=i%5?4:7;c.beginPath();c.moveTo(x+Math.cos(a)*(r+34),y+Math.sin(a)*(r+34));c.lineTo(x+Math.cos(a)*(r+34+q),y+Math.sin(a)*(r+34+q));c.stroke()}
 disc(x,y,r,AM);c.save();c.beginPath();c.arc(x,y,r+1,0,7);c.clip();const o=mix(1.15,.04,k);disc(x+r*o,y-r*o*.35,r*.985,BK);c.restore();
 big('Tender',X,330,190,t,-3,2.0);big('deadline',X,500,190,t,-3,2.03);big('coming up?',X,670,190,t,-3,2.06,{col:AM})}
// ---- building taken apart by trade
const LAYER=[['Groundworks',6.0],['Frame',6.45],['Envelope',6.9],['Roof',7.35]];
const join=t=>IO(t,7.95,.75),lift=(t,i)=>[0,.9,4.7,5.7][i]*(1-join(t))+(1-P(t,LAYER[i][1]-.1,1.05))*3.2;
function groundworks(z,a){A(a,()=>{shadow(-2.4,-1.9,3.4,3,.3);box(-2.4,-1.9,z-.02,3.4,3,z+.2,'#cfcac1','#a9a49b','#8c877f')})}
function frame(z,a){A(a,()=>MASS.forEach(m=>{const[x0,y0,x1,y1]=m.f,w=.09,gx=[x0,(x0+x1)/2-w/2,x1-w],gy=[y0,(y0+y1)/2-w/2,y1-w];for(let i=0;i<m.n;i++){const q=z+.2+i*FH;box(x0,y0,q,x1,y1,q+.1,'#e6e2da','#c9c4ba','#aba69c');for(const u of gx)for(const v of gy)box(u,v,q+.1,u+w,v+w,q+FH,'#d9a545','#d08f1c','#a56d0c')}const q=z+.2+m.n*FH;box(x0,y0,q,x1,y1,q+.1,'#efece5','#c9c4ba','#aba69c')}))}
function envelope(z,a,lit){A(a,()=>MASS.forEach((m,j)=>{for(let i=0;i<m.n;i++)floor(m.f,i,z+.2+i*FH,lit(i),j)}))}
const roofs=(z,a,j)=>A(a,()=>MASS.forEach(m=>cap(m.f,z+.2+mix(5,m.n,j)*FH))); // one level while apart, then each to its own height
function whole(lit){groundworks(0,1);MASS.forEach(m=>shadow(...m.f,m.n*FH));MASS.forEach((m,j)=>{for(let i=0;i<m.n;i++)floor(m.f,i,.2+i*FH,lit(i),j);cap(m.f,.2+m.n*FH)})}
const TF=[[-1.9,3.6],[-.3,3.6],[1.3,3.6],[2.9,3.6],[4.0,1.9],[4.0,.4]];
// ---- 3 days: hour runs 0-72 from 8.5s to 11.5s, one eclipse a second, on the beat
const hour=t=>72*cl((t-8.5)/3),moonAt=t=>{const h=hour(t);const u=(12-(h%24))/12;return h>=72?-2.72:Math.sign(u)*Math.abs(u)**1.6*2.72},dark=t=>t<8.5||t>11.5?0:Math.exp(-((moonAt(t)/.62)**2));
const ROWS=[['Groundworks',.52],['Frame',.86],['Envelope',.74],['Roof',.40],['Services',.63],['Preliminaries',.33]];
function light(t){const n=dark(t);T=lerpT(PAPER,DARK,n);backdrop();
 const inn=P(t,2.35,1.3),tilt=IO(t,4.55,1.6),ex=IO(t,5.6,1.2)*(1-join(t)),j=join(t),away=IO(t,12.35,1.2);
 setCam(mix(CX,385,ex),mix(mix(1090,mix(1330,1400,ex),tilt),1340,j)+away*500+(1-inn)*1100,mix(mix(118,102,tilt),mix(72,108,j),Math.max(ex,j)),mix(-.06*(1-inn),.62+(t-6)*.02,tilt),mix(Math.PI/2,.5,tilt));
 A(1-away,()=>{
 if(j>0){const x=CX,y=880,r=330*out(cl((t-8.0)/.8));glow(x,y,r,.35*j+.35*n);disc(x,y,r,n>.02?lerpC('#ffcb52','#ffd98a',n):'#ffcb52');if(t>8.5&&t<11.5){c.save();c.beginPath();c.arc(x,y,r*3,0,7);c.clip();const o=moonAt(t);disc(x+r*o,y-r*o*.22,r*.975,lerpC('#3b3833','#141414',n));c.restore()}}
 // the drawing sheet
 const sh=1-IO(t,7.8,.7);A(sh,()=>{const s=[[-3.1,-2.7],[4.3,-2.7],[4.3,4.7],[-3.1,4.7]],q=s.map(p=>pr(...p,0));c.save();c.shadowColor='rgba(40,30,10,.22)';c.shadowBlur=50;c.shadowOffsetY=22;poly(q,'#fffefb');c.restore();poly([[-2.9,-2.5],[4.1,-2.5],[4.1,4.5],[-2.9,4.5]].map(p=>pr(...p,0)),null,'#cfc9bd',2);
  poly([[1.7,3.7],[4.1,3.7],[4.1,4.5],[1.7,4.5]].map(p=>pr(...p,0)),null,'#cfc9bd',2);[[1.9,3.93,3.5],[1.9,4.2,2.9]].forEach(([a,b,d])=>seg(pr(a,b,0),pr(d,b,0),'#cfc9bd',7));});
 A(1-IO(t,5.7,.6),()=>{plan(P(t,2.9,1.7,k=>k));wire(P(t,2.9,1.2,k=>k),IO(t,4.75,1.2),T.line,3);
  // measured points
  if(tilt>0)MASS.forEach((m,a)=>[[0,1],[2,1],[2,3],[0,3]].forEach(([u,v],b)=>{const k=P(t,4.95+a*.12+b*.05,.5),p=pr(m.f[u],m.f[v],m.n*FH*IO(t,4.75,1.2));disc(...p,9*k,AM)}))});
 if(t>5.8&&j<1){const al=i=>cl((t-LAYER[i][1]+.1)*3);groundworks(lift(t,0),al(0));frame(lift(t,1),al(1)*(1-cl(j*1.5-.5)));envelope(lift(t,2),al(2),()=>0);roofs(lift(t,3),al(3),join(t));
  LAYER.forEach(([s,a],i)=>{const k=P(t,a+.1,.8)*(1-IO(t,7.75,.4)),h=[0.1,2.4,2.4,3.3][i],p=pr(3.15,.2,lift(t,i)+h*(i==1||i==2?.55:1)),y=p[1]+(i==0?-6:0);A(k,()=>{trace([[p[0]+14,y],[700,y]],k,T.line,3);disc(p[0]+14,y,7,AM);txt(s,716,y+17,BC(54,600),T.ink,'left',-.3)})})}
 if(j>=1){whole(i=>cl(n*1.8-i*.1)*1.1);TF.forEach((p,i)=>tree(...p,P(t,8.55+i*.05,.7),1.05))}
 });
 big('Send us',X,330,180,t,2.5,3.95);big('your drawings.',X,490,180,t,2.62,4.0);
 big('Measure',X,330,180,t,4.2,5.65);big('every item.',X,490,180,t,4.3,5.7,{col:AT});
 big('Price it,',X,300,150,t,5.92,7.62);big('trade by trade.',X,440,150,t,6.6,7.68,{col:AT});
 // clock
 const ck=P(t,8.3,.8)*(1-IO(t,12.3,.45));A(ck,()=>{const col=T.ink;txt('Most estimates back within',X,225,BC(66,600),col,'left',-.3);const s=String(Math.floor(hour(t)+1e-6)).padStart(2,'0'),z=1+.05*Math.sin(Math.PI*cl((t-11.4)/.4));c.save();c.translate(X-6,500);c.scale(z,z);[...s].forEach((ch,i)=>txt(ch,i*138+69,0,BC(320),lerpC(AT,AM,n),'center'));txt('hours',300,0,BC(150),col,'left',-1.5);c.restore()});
 // the priced bill
 const up=P(t,12.55,1.15);if(up>0){big('Know your margin',X,300,136,t,12.9,16.3);big('before you submit.',X,432,136,t,14.55,16.3,{col:AT});
  const x=X,y=530+(1-up)*1450,w=880,h=985;c.save();c.shadowColor='rgba(40,30,10,.2)';c.shadowBlur=60;c.shadowOffsetY=24;c.fillStyle='#fffefb';c.beginPath();c.roundRect(x,y,w,h,10);c.fill();c.restore();c.fillStyle=BK;c.beginPath();c.roundRect(x,y,w,112,[10,10,0,0]);c.fill();txt('Priced bill of quantities',x+40,y+76,BC(60,600),'#fff','left',-.3);
  ROWS.forEach(([s,v],i)=>{const yy=y+192+i*98,k=P(t,13.05+i*.13,.9);txt(s,x+40,yy+17,BC(52,600),BK,'left',-.2);c.fillStyle='#ebe7df';c.fillRect(x+400,yy-18,440,34);c.fillStyle='#3a3937';c.fillRect(x+400,yy-18,440*v*k,34);if(i<5)seg([x+40,yy+49],[x+w-40,yy+49],'#e6e1d7',2)});
  const m=P(t,14.35,.8),my=y+h-193;A(cl(m*2),()=>{c.fillStyle=AM;c.fillRect(x+30,my,(w-60)*m,150);c.save();c.beginPath();c.rect(x+30,my,(w-60)*m,150);c.clip();txt('Your margin',x+64,my+104,BC(88),BK,'left',-1);c.restore();const z=P(t,14.85,.6);disc(x+w-112,my+75,46*z,BK);trace([[x+w-134,my+76],[x+w-117,my+94],[x+w-90,my+58]],P(t,15.0,.45),AM,10)})}}
// ---- close: eclipse becomes the logo mark
const LS=860/1279,LX=X,LY=190,OC=[LX+182.7*LS,LY+183.3*LS,181.7*LS],IC=[LX+208.1*LS,LY+225.7*LS,148.5*LS];
function end(t){T=DARK;backdrop();const g=IO(t,16.95,1.35),r0=330,x=mix(CX,OC[0],g),y=mix(880,OC[1],g),r=mix(r0,OC[2],g);
 const gl=1-IO(t,17.0,1.0);glow(x,y,r,.6*gl);
 // night site under the logo
 const bk=IO(t,17.5,1.6);setCam(CX,1430+(1-bk)*700,84,.62+(t-6)*.02,.5);glow(CX,1130,250,.20*bk);A(bk,()=>{grid(1);whole(i=>cl((t-18.5)*1.5-i*.28)*1.1);TF.forEach(p=>tree(...p,1,1.05))});
 const set=IO(t,18.15,.35);A(1-set,()=>{disc(x,y,r,AM);const k=IO(t,15.6,1.2),ox=mix(mix(r0*1.2,r0*.05,k),IC[0]-OC[0],g),oy=mix(mix(-r0*.3,-r0*.02,k),IC[1]-OC[1],g);disc(x+ox,y+oy,mix(r0*.975,IC[2],g),BK);
  const tr=P(t,17.85,.45);if(tr>0){const p=(u,v)=>[LX+u*LS,LY+v*LS];A(tr,()=>poly([p(364,368),p(364,mix(368,148,tr)),p(mix(364,153,tr),368)],AM))}});
 A(set,()=>{c.save();c.beginPath();c.rect(LX-4,LY-4,372*LS+6,372*LS);c.clip();c.drawImage(LG,LX,LY,860,860*LG.height/LG.width);c.restore()});
 const w=P(t,18.0,1.1);if(w>0){c.save();c.beginPath();c.rect(LX+400*LS,LY-4,(1279-400)*LS*w,380*LS);c.clip();c.drawImage(LG,LX,LY,860,860*LG.height/LG.width);c.restore()}
 big('Accurate estimates.',X,585,128,t,19.15,0);big('Winning tenders.',X,712,128,t,20.8,0,{col:AM});
 rise('02380 987773',X,822,76,t,21.9,0,{font:BC(76,600),ls:0});rise('eklipsetenders.com',X,888,56,t,22.05,0,{font:BC(56,600),col:T.sub,ls:0})}
function render(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;const a=IO(t,1.95,1.35),b=IO(t,15.85,1.3);
 if(a<1)s1(t);if(a>0&&b<1)iris(a>=1?2:a,R1[0],R1[1],()=>light(t));if(b>0)iris(b>=1?2:b,mix(848,CX,b),mix(1397,880,b),()=>end(t));
 const f=cl((t-DUR+.3)/.3);A(f,()=>{c.fillStyle=BK;c.fillRect(0,0,W,H)})}
window.ready=Promise.all([loadLogo(),...['700 40px BC','600 40px BC','600 40px IN'].map(f=>document.fonts.load(f))]).then(()=>{if(!navigator.webdriver){const s=performance.now();(function f(){render(((performance.now()-s)/1000)%DUR);requestAnimationFrame(f)})()}});
