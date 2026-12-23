// Vertical film (1080x1920): one building, one day. Night > dawn > day > gold > eclipse > night. Loops.
// Text stays clear of TikTok's own buttons: x 80-960, y 170-660.
const DUR=25,X=80,CX=540;
const lerpT=(a,b,k)=>{const o={};for(const q in a)o[q]=typeof a[q]=='number'?mix(a[q],b[q],k):a[q][0]=='#'?lerpC(a[q],b[q],k):(k<.5?a[q]:b[q]);return o};
const DAY={...L,b0:'#c9dfec',b1:'#f2f5f7'};
const DAWN={...L,b0:'#f6d7a6',b1:'#f5f0e8',top:'#fff9ef',sy:'#ecdfcd',sx:'#c8c3c0'};
const GOLD={...L,b0:'#f2b25e',b1:'#fbecd3',top:'#fff2d9',sy:'#f0d09a',sx:'#b7a797',gy:'#6d6256',gx:'#3b4248',shadow:'rgba(70,40,10,.20)',sub:'#5e5346'};
const DUSK={...GOLD,b0:'#a9794a',b1:'#d8bd9b',top:'#cdb799',sy:'#a98f70',sx:'#6f665f',gy:'#41423f',gx:'#262e34'};
const NIGHT={...D,b0:'#070c11',b1:'#111d25'};
const sky=t=>{const K=[[0,DAWN],[4.6,DAWN],[7.8,DAY],[12.6,DAY],[15.6,GOLD],[16.5,GOLD],[17.8,DUSK]];for(let i=1;i<K.length;i++)if(t<K[i][0])return lerpT(K[i-1][1],K[i][1],cl((t-K[i-1][0])/(K[i][0]-K[i-1][0])));return DUSK};
const backdrop=()=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,T.b0);g.addColorStop(.62,T.b1);g.addColorStop(1,T.b1);c.fillStyle=g;c.fillRect(0,0,W,H)};
// camera: plan view, tilt to isometric, slow orbit. The last frame matches the first.
const YR=.021,yaw=t=>.60+Math.max(0,t-6)*YR,settle=t=>IO(t,19.2,1.5);
function dayCam(t){const k=IO(t,4.35,2),z=settle(t);setCam(CX,mix(mix(930,1290,k),1385,z),mix(mix(118,100,k),86,z),mix(0,yaw(t),k),mix(Math.PI/2,.5,k))}
const nightCam=t=>t<4?setCam(CX,1385,86,yaw(DUR)+t*YR,.5):dayCam(t);
const ring=t=>{const z=t<4?1:settle(t);return[CX,mix(800,955,z),mix(330,292,z)]};
function moon(x,y,r,o,col){c.fillStyle=col;c.beginPath();c.arc(x+r*(.018+2.35*o),y-r*(.012+.45*o),r*.992,0,7);c.fill()}
function cloud(x,y,s,a){A(a,()=>{c.fillStyle='#fff';c.beginPath();c.roundRect(x-110*s,y-26*s,220*s,52*s,26*s);c.fill();c.beginPath();c.arc(x-30*s,y-24*s,46*s,0,7);c.arc(x+38*s,y-18*s,34*s,0,7);c.fill()})}
function sun(t){const p=cl((t-2.2)/15),u=1-p,x=u*u*60+2*u*p*230+p*p*CX,y=u*u*1120+2*u*p*330+p*p*800,g=IO(t,14.6,2.7),r=mix(58,330,g);
 const G=c.createRadialGradient(x,y,r*.6,x,y,r*3.2);G.addColorStop(0,'rgba(255,214,130,.75)');G.addColorStop(.35,'rgba(255,205,120,.28)');G.addColorStop(1,'rgba(255,205,120,0)');c.fillStyle=G;c.fillRect(0,0,W,H);
 const B=c.createLinearGradient(x,y-r,x,y+r);B.addColorStop(0,'#fff8e4');B.addColorStop(1,'#ffcf73');c.fillStyle=B;c.beginPath();c.arc(x,y,r,0,7);c.fill();
 const o=1-IO(t,15.7,2.1);if(t>15.6)A(cl((t-15.6)*2),()=>moon(x,y,r,o,'#1b2730'));
 // shadows swing round and stretch as the sun moves
 const sx=mix(1.0,-.05,cl(p*1.15)),sy=mix(.05,.62,p),len=mix(.75,.42,Math.sin(Math.PI*cl(p*1.1)))*mix(1,1.15,g);SUN=[(sx*cam.c+sy*cam.n)*len,(-sx*cam.n+sy*cam.c)*len]}
const TREES_B=[[-2.7,-.9],[-2.7,.6],[-2.7,2]],TREES_F=[[-1.7,3.35],[-.1,3.35],[1.5,3.35],[3.0,3.35],[3.75,1.7],[3.75,.2]];
const S3=[['Quantity surveying','Plan','the costs.',8.2],['Project management','Run','the project.',9.83],['Contract administration','Handle','the contracts.',11.48],['Facilities management','Look after','the building.',13.43]];
function day(t){T=sky(t);backdrop();dayCam(t);sun(t);
 const ca=cl((t-5)/2)*(1-cl((t-13)/2))*.8;[[0,640,1,34],[520,560,.75,46],[900,760,1.15,28],[1250,690,.6,40]].forEach(([x,y,s,v])=>cloud(((x+t*v*2.2)%1500)-200,y,s,ca));
 const tilt=IO(t,4.35,2);A(tilt,()=>grid(1));
 const pk=P(t,2.2,2.6,k=>k);A(1-IO(t,5.4,1.4),()=>plan(pk));
 const lot=P(t,13.4,1.4);if(lot>0){const q=[[-3.1,-2.4],[4.15,-2.4],[4.15,3.75],[-3.1,3.75],[-3.1,-2.4]].map(p=>pr(...p,0));A(lot*.55,()=>poly(q,T.sy));trace(q,lot,V,3)}
 TREES_B.forEach((p,i)=>tree(...p,P(t,13.55+i*.1,1),1.1));
 const b=3*IO(t,8.4,1.5)+6*IO(t,9.75,2.1),ck=IO(t,8.0,1.3)*(1-IO(t,13.0,1));
 craneBack(-1.2,-2.05,7,ck);
 const ext=IO(t,4.9,1.7),wa=1-IO(t,11.5,.9);
 A(wa*(1-cl(b/2)),()=>wire(pk*1.05,ext,T.line,3));
 const sweep=(t-13.7)*7;
 tower(b,{hold:.45,lit:i=>.85*Math.exp(-((i-sweep)**2)/1.4)});
 A(wa*cl(b)*ext,()=>{const m=MASS[0].f,z=9*FH,h=Math.min(b,9)*FH;[[m[2],m[1]],[m[2],m[3]],[m[0],m[3]]].forEach(p=>seg(pr(...p,h+.1),pr(...p,z),T.line,2.6));for(let i=Math.ceil(b)+1;i<=9;i++)poly([pr(m[0],m[3],i*FH),pr(m[2],m[3],i*FH),pr(m[2],m[1],i*FH),pr(m[0],m[1],i*FH)],null,T.line,i==9?2.6:1.2)});
 craneTop(-1.2,-2.05,7,cl(ck*2-1),mix(-.25,2.53,IO(t,9.6,2.4)),mix(.8,1.2,IO(t,9.5,1.5)));
 TREES_F.forEach((p,i)=>tree(...p,P(t,13.65+i*.09,1),1.1));
 const q=P(t,8.2,1.2)*(1-IO(t,9.75,.6));A(cl(q*2),()=>{trace([pr(-2.1,3.15,0),pr(3.1,3.15,0)],q,V,3.4);[-2.1,3.1].forEach(x=>seg(pr(x,2.85,0),pr(x,3.4,0),V,3.4));trace([pr(3.55,2.7,0),pr(3.55,-1.6,0)],q,V,3.4);[2.7,-1.6].forEach(y=>seg(pr(3.3,y,0),pr(3.8,y,0),V,3.4));
  const lx=pr(-2.1,2.7,0)[0]-34,ty=i=>pr(-2.1,1.5,i*FH)[1];trace([[lx,ty(0)],[lx,ty(9)]],q,V,3.4);for(let i=0;i<=9;i++)A(cl(q*3-i*.18),()=>{seg([lx-12,ty(i)],[lx+12,ty(i)],V,3.4);if(i<9)txt('L'+(i+1),lx-24,ty(i+.5)+9,IN(26,600),T.sub,'right')})});
 ['JCT','NEC','Bespoke'].forEach((s,i)=>{const k=P(t,11.6+i*.22,.9)*(1-IO(t,13.05,.5));A(k,()=>{const x=725,y=[640,736,832][i]+(1-k)*30;c.save();c.shadowColor='rgba(20,40,55,.22)';c.shadowBlur=30;c.shadowOffsetY=10;c.fillStyle='#fff';c.beginPath();c.roundRect(x,y-38,235,76,12);c.fill();c.restore();c.fillStyle=V;c.beginPath();c.arc(x+42,y,18,0,7);c.fill();trace([[x+34,y+1],[x+40,y+7],[x+51,y-6]],P(t,11.95+i*.22,.5),'#fff',4);txt(s,x+76,y+12,SG(35),L.ink)})});
 // words
 rise('someone has to',X,300,100,t,2.3,4.5);rise('work out what',X,408,100,t,2.42,4.54);rise('it costs.',X,516,100,t,3.2,4.58,{col:'#a55f00'});
 logo(LG,X-12,215,880,t,4.95,7.75);rise('Cost and project consultants',X,560,46,t,6.2,7.8,{font:IN(46,500),col:T.sub,ls:-.6});
 S3.forEach((s,i)=>{const e=i<3?S3[i+1][3]-.42:15.6;rise(s[0],X,225,42,t,s[3],e,{font:IN(42,600),col:'#8a5000',ls:-.4});rise(s[1],X,350,122,t,s[3]+.03,e+.03);rise(s[2],X,472,122,t,s[3]+.1,e+.06)});
 rise('From day one',X,350,122,t,16.1,17.45)}
function night(t){T=NIGHT;backdrop();nightCam(t);SUN=[.25,.1];
 for(let i=0;i<80;i++){const y=hash(i,2)*1250;A((.25+.55*hash(i,3))*(.7+.3*Math.sin(t*2+i))*cl(1.2-y/1250),()=>{c.fillStyle='#fff';c.beginPath();c.arc(hash(i,1)*W,y,1+1.6*hash(i,4),0,7);c.fill()})}
 const[x,y,r]=ring(t),fl=t<4?0:Math.exp(-(((t-18.15)/.5)**2)),br=1+.03*Math.sin(t*1.7);
 const G=c.createRadialGradient(x,y,r*.85,x,y,r*(2.5+fl)*br);G.addColorStop(0,`rgba(255,186,80,${.62+.3*fl})`);G.addColorStop(.28,`rgba(226,140,20,${.24+.2*fl})`);G.addColorStop(1,'rgba(226,140,20,0)');c.fillStyle=G;c.fillRect(0,0,W,H);
 const B=c.createLinearGradient(x-r,y+r,x+r,y-r);B.addColorStop(0,'#fff');B.addColorStop(.5,'#ffe0a6');B.addColorStop(1,'#eb9a1d');c.fillStyle=B;c.beginPath();c.arc(x,y,r+3,0,7);c.fill();moon(x,y,r,t<4?0:1-IO(t,15.7,2.1),'#0a1117');
 grid(1);TREES_B.forEach(p=>tree(...p,1,1.1));tower(9,{lit:i=>t<4?1.1:cl((t-18.05)*1.7-i*.2)*1.1});TREES_F.forEach(p=>tree(...p,1,1.1));
 if(t<4){rise('Before anyone',X,300,112,t,-3,1.62);rise('picks up a brick,',X,420,112,t,-3,1.66)}
 rise('to lights on.',X,350,122,t,17.78,19.45,{col:VD});
 logo(LR,X-10,170,640,t,19.75,0);rise('Planning a project?',X,455,82,t,19.95,0);rise('02380 987773',X,562,88,t,21.2,0,{col:VD});rise('eklipseconstructiongroup.com',X,628,42,t,21.4,0,{font:IN(42,500),ls:-.4})}
function render(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 const a=IO(t,1.65,1.45),b=IO(t,17.45,1.6);
 if(a<1||b>0&&b>=1)night(t);
 if(a>0&&b<1){const[x,y]=t<4?[CX,955]:[0,0];if(a<1)iris(a,x,y,()=>day(t));else day(t)}
 if(b>0&&b<1)iris(b,CX,800,()=>night(t))}
window.ready=Promise.all([loadLogo(),...['600 40px SG','700 40px SG','400 40px IN','500 40px IN','600 40px IN'].map(f=>document.fonts.load(f))]).then(()=>{if(!navigator.webdriver){const s=performance.now();(function f(){render(((performance.now()-s)/1000)%DUR);requestAnimationFrame(f)})()}});
