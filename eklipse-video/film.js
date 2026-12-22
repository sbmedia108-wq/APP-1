// Deterministic film: render(t) draws the frame at t seconds.
const W=1920,H=1080,DUR=49,c=document.getElementById('c').getContext('2d');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const io=k=>k<.5?8*k**4:1-(-2*k+2)**4/2, out=k=>1-(1-k)**4;
const P=(t,s,d,e=out)=>e(cl((t-s)/d));                 // eased progress
const IO=(t,s,d)=>P(t,s,d,io);
const hash=(a,b,d=0)=>{const x=Math.sin(a*127.1+b*311.7+d*74.7)*43758.5453;return x-Math.floor(x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lerpC=(a,b,k)=>{a=hex(a);b=hex(b);return'#'+a.map((v,i)=>Math.round(mix(v,b[i],k)).toString(16).padStart(2,'0')).join('')};
const V='#df9012',VT='#b56a00',VD='#f5b041',WARM='#ffc566';
const L={bg:'#f4f5f6',ink:'#17232b',sub:'#53626c',top:'#ffffff',sy:'#dfe4e7',sx:'#c2cbd0',gy:'#435a68',gx:'#2c3f4b',line:'#c97f0c',shadow:'rgba(20,38,50,.14)',lit:0,grid:'rgba(50,80,100,.11)',plot:'#e6eaec'};
const D={bg:'#0a1015',ink:'#ffffff',sub:'#aebac2',top:'#465762',sy:'#2f3d47',sx:'#202c35',gy:'#17222a',gx:'#101920',line:'#f5b041',shadow:'rgba(0,0,0,.35)',lit:1,grid:'rgba(160,195,215,.07)',plot:'#121b21'};
let T=L,cam={};
const setCam=(x,y,s,yaw,pitch)=>cam={x,y,s,c:Math.cos(yaw),n:Math.sin(yaw),sp:Math.sin(pitch),cp:Math.cos(pitch)};
const pr=(x,y,z)=>[cam.x+cam.s*(x*cam.c-y*cam.n),cam.y+cam.s*((x*cam.n+y*cam.c)*cam.sp-z*cam.cp)];
function poly(pts,fill,stroke,lw=1){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
const seg=(a,b,col,lw=1)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
const A=(a,f)=>{if(a<=.002)return;c.save();c.globalAlpha*=a;f();c.restore()};
function box(x0,y0,z0,x1,y1,z1,ct=T.top,cy=T.sy,cx=T.sx){
 poly([pr(x0,y1,z0),pr(x1,y1,z0),pr(x1,y1,z1),pr(x0,y1,z1)],cy,cy,.7);
 poly([pr(x1,y0,z0),pr(x1,y1,z0),pr(x1,y1,z1),pr(x1,y0,z1)],cx,cx,.7);
 poly([pr(x0,y0,z1),pr(x1,y0,z1),pr(x1,y1,z1),pr(x0,y1,z1)],ct,ct,.7)}
// polyline drawn on by k in [0,1]
function trace(pts,k,col,lw=2,dash){if(k<=0)return;let d=[],tot=0;for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);d.push(l);tot+=l}
 let r=tot*cl(k);c.save();if(dash)c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(...pts[0]);for(let i=0;i<d.length&&r>0;i++){const q=Math.min(1,r/(d[i]||1));c.lineTo(mix(pts[i][0],pts[i+1][0],q),mix(pts[i][1],pts[i+1][1],q));r-=d[i]}c.stroke();c.restore()}
function hull(p){p=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=q=>{const r=[];for(const x of q){while(r.length>1&&cr(r[r.length-2],r[r.length-1],x)<=0)r.pop();r.push(x)}r.pop();return r};return h(p).concat(h(p.reverse()))}
function shadow(x0,y0,x1,y1,h){const k=.42,b=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];poly(hull([...b.map(p=>pr(p[0],p[1],0)),...b.map(p=>pr(p[0]+h*k,p[1]-h*k*.55,0))]),T.shadow)}
const FH=.62;
function floor(m,i,z,lit,seed){const[x0,y0,x1,y1]=m,g=.09,zs=z+.13,zt=z+FH;
 box(x0,y0,z,x1,y1,zs);
 const a=[x0+g,y0+g,x1-g,y1-g];box(a[0],a[1],zs,a[2],a[3],zt,T.top,T.gy,T.gx);
 const pane=(p,q,n,f)=>{for(let j=0;j<n;j++){const u=j/n+.012,v=(j+1)/n-.012,h=hash(j+f*31,i,seed);const pts=[pr(mix(p[0],q[0],u),mix(p[1],q[1],u),zs),pr(mix(p[0],q[0],v),mix(p[1],q[1],v),zs),pr(mix(p[0],q[0],v),mix(p[1],q[1],v),zt),pr(mix(p[0],q[0],u),mix(p[1],q[1],u),zt)];
  c.fillStyle='#fff';A(.05+.13*h*(T.lit?.5:1),()=>poly(pts,'#c4dbe8'));
  const on=cl((lit-h*.75)*4);if(on>0&&h<.72)A(on*(f?.78:.95),()=>poly(pts,WARM))}};
 pane([a[0],a[3]],[a[2],a[3]],Math.round((x1-x0)*2.4),0);pane([a[2],a[3]],[a[2],a[1]],Math.round((y1-y0)*2.4),1)}
function cap(m,z){const[x0,y0,x1,y1]=m;box(x0,y0,z,x1,y1,z+.16);const g=.13;poly([pr(x0+g,y0+g,z+.16),pr(x1-g,y0+g,z+.16),pr(x1-g,y1-g,z+.16),pr(x0+g,y1-g,z+.16)],T.sy)}
const MASS=[{f:[-2.1,-1.6,1,1.5],n:9},{f:[1.06,-1.6,3.1,1.5],n:5},{f:[-2.1,1.56,3.1,2.7],n:2}];
// b: floors built (float); off(i): vertical lift of floor i; lit(i)
function tower(b,{off=()=>0,lit=()=>T.lit*.9,capped=1,sh=1}={}){
 if(sh)MASS.forEach(m=>{const n=Math.min(b,m.n);if(n>0)A(cl(n),()=>shadow(...m.f,n*FH))});
 MASS.forEach((m,q)=>{for(let i=0;i<m.n;i++){const p=cl(b-i);if(p<=0)break;const e=out(p);A(cl(p*2.5),()=>{const z=i*FH+(1-e)*1.5+off(i);floor(m.f,i,z,lit(i),q);if(i==m.n-1)cap(m.f,z+FH);else if(p<1||i+1>=b||off(i+1)-off(i)>.01)cap(m.f,z+FH-.03)})}})}
function wire(k,h,col=T.line,lw=2){if(k<=0)return;MASS.forEach((m,j)=>{const[x0,y0,x1,y1]=m.f,z=m.n*FH*h,kk=cl(k*1.4-j*.2);
 const r=z=>[pr(x0,y0,z),pr(x1,y0,z),pr(x1,y1,z),pr(x0,y1,z),pr(x0,y0,z)];trace(r(0),kk,col,lw);
 if(h>.01){trace(r(z),kk,col,lw);[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].forEach(p=>trace([pr(...p,0),pr(...p,z)],kk,col,lw));}})}
function floorLines(k,h){if(k<=0)return;MASS.forEach(m=>{const[x0,y0,x1,y1]=m.f;for(let i=1;i<m.n;i++)trace([pr(x0,y1,i*FH*h),pr(x1,y1,i*FH*h),pr(x1,y0,i*FH*h)],cl(k*2-i*.1),T.line,1)})}
function plan(k){if(k<=0)return;const col=T.line,w=(a,s,l=2)=>trace(a.map(p=>pr(...p,0)),cl(k*2.2-s),col,l);
 w([[-2.1,-.2],[-.9,-.2]],.5);w([[-.3,-.2],[1,-.2]],.6);w([[-.3,-1.6],[-.3,-.75]],.7);w([[-.9,1.5],[-.9,.45]],.7);w([[1.06,.1],[2.2,.1]],.8);w([[2.2,-1.6],[2.2,-.5]],.9);w([[.3,1.56],[.3,2.7]],.9);w([[-1,1.56],[-1,2.2]],1);w([[1.9,1.56],[1.9,2.2]],1);
 for(let i=0;i<6;i++)w([[-.2+i*.16,-1.6],[-.2+i*.16,-.95]],1+i*.03,1);
 [[-2.1,3.15,3.1,3.15,0],[3.55,-1.6,3.55,2.7,1]].forEach(([a,b,d,e,v])=>{w([[a,b],[d,e]],.7,1.5);(v?[-1.6,1.53,2.7]:[-2.1,1.03,3.1]).forEach(q=>v?w([[a-.12,q-.12],[a+.12,q+.12]],1,2):w([[q-.12,b+.12],[q+.12,b-.12]],1,2))})}
function grid(a){A(a,()=>{for(let i=-9;i<=9;i++){const f=1-Math.abs(i)/10;A(f,()=>{const g=(p,q)=>{const G=c.createLinearGradient(...p,...q);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(.5,T.grid);G.addColorStop(1,'rgba(0,0,0,0)');seg(p,q,G,1.5)};g(pr(i,-9,0),pr(i,9.01,0));g(pr(-9,i,0),pr(9.01,i,0))})}})}
function tree(x,y,k,s=1){if(k<=0)return;const e=out(cl(k)),r=.34*s*e,p=pr(x,y,0),q=pr(x,y,.62*s*e),R=r*cam.s;
 A(.8,()=>{c.fillStyle=T.shadow;c.beginPath();c.ellipse(p[0]+R*.5,p[1]-R*.05,R*1.1,R*.5,0,0,7);c.fill()});seg(p,q,T.lit?'#33424d':'#7d8c95',Math.max(1.5,cam.s*.05));
 const G=c.createRadialGradient(q[0]-R*.35,q[1]-R*.4,R*.1,q[0],q[1],R);G.addColorStop(0,T.lit?'#4d6270':'#c3d0d6');G.addColorStop(1,T.lit?'#22303a':'#849aa5');c.fillStyle=G;c.beginPath();c.arc(...q,R,0,7);c.fill()}
function craneBack(x,y,h,k){if(k<=0)return;const z=h*k,col=T.lit?VD:V,w=.09;for(const[a,b]of[[-w,-w],[w,-w],[w,w],[-w,w]])seg(pr(x+a,y+b,0),pr(x+a,y+b,z),col,1.8);for(let q=0;q<z-.25;q+=.25){seg(pr(x-w,y+w,q),pr(x+w,y+w,q+.25),col,1.1);seg(pr(x+w,y+w,q),pr(x+w,y-w,q+.25),col,1.1)}}
function craneTop(x,y,h,k,ang,drop){if(k<=0)return;const z=h,col=T.lit?VD:V,at=(d,zz)=>pr(x+Math.cos(ang)*d,y+Math.sin(ang)*d,zz);A(k,()=>{const J=4.3*k,B=-1.3*k;seg(at(B,z),at(J,z),col,2.6);seg(at(.2,z+.24),at(J*.97,z+.05),col,1.5);for(let d=.2;d<J-.2;d+=.35)seg(at(d,z),at(d+.17,z+.22*(1-d/J)+.03),col,1.1);seg(at(0,z),at(0,z+.75),col,2.4);seg(at(0,z+.75),at(J*.7,z+.08),col,1.2);seg(at(0,z+.75),at(B,z),col,1.2);
 const b=at(B*.85,z-.1);c.fillStyle=T.ink;c.fillRect(b[0]-cam.s*.13,b[1]-cam.s*.1,cam.s*.26,cam.s*.3);const u=at(J*.62,z),v=at(J*.62,z-drop);seg(u,v,T.sub,1.4);c.fillStyle=col;c.fillRect(v[0]-cam.s*.32,v[1],cam.s*.64,cam.s*.09)})}
// ---- type
const SG=(s,w=600)=>`${w} ${s}px SG`,IN=(s,w=400)=>`${w} ${s}px IN`;
function txt(s,x,y,font,col,al='left',ls=0){c.font=font;c.letterSpacing=ls+'px';c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y);c.letterSpacing='0px'}
// line rises from behind a mask; exits upward
function rise(s,x,y,size,t,a,b,{font=SG(size),col=T.ink,al='left',ls=-size*.025,d=.95}={}){const i=P(t,a,d),o=b?IO(t,b,.6):0;if(i<=0||o>=1)return;c.save();c.beginPath();c.rect(0,y-size*1.02,W,size*1.32);c.clip();c.globalAlpha*=cl(i*1.6)*(1-o);txt(s,x,y+(1-i)*size*1.2-o*size*.7,font,col,al,ls);c.restore()}
const X=130;
// ---- eclipse
function eclipse(x,y,r,k,cover){A(k,()=>{const g=c.createRadialGradient(x,y,r*.9,x,y,r*2.3);g.addColorStop(0,'rgba(255,176,60,.50)');g.addColorStop(.25,'rgba(226,140,20,.18)');g.addColorStop(1,'rgba(226,140,20,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
 const dx=mix(-r*.55,-r*.018,cover),dy=mix(r*.30,r*.012,cover);const s=c.createLinearGradient(x+r,y-r,x-r,y+r);s.addColorStop(0,'#fff');s.addColorStop(.45,'#ffd58a');s.addColorStop(1,'#e08a0c');c.fillStyle=s;c.beginPath();c.arc(x,y,r,0,7);c.fill();
 c.save();c.beginPath();c.arc(x,y,r+1.5,0,7);c.clip();c.fillStyle='#0b1218';c.beginPath();c.arc(x+dx,y+dy,r*.992,0,7);c.fill();c.restore()})}
const BX=1335;
// ---- hero building shared by scenes 1–3
function hero(t){const tilt=IO(t,5.5,2.1);
 const back=IO(t,14.1,1.6)*(1-IO(t,17.4,1.6));
 setCam(BX,mix(520,mix(815,790,back),tilt),mix(94,mix(92,76,back),tilt),mix(0,.62,tilt)+Math.max(0,t-7)*.013,mix(Math.PI/2,.5,tilt));
 const ctx=1-IO(t,19.05,.93);A(tilt*ctx,()=>grid(1));
 const pk=P(t,.9,3.6,k=>k),nb=P(t,14.2,1.6);
 // development context: plot, neighbours behind
 if(nb>0)A(ctx,()=>{const q=[[-4.2,-3.6],[5,-3.6],[5,4.4],[-4.2,4.4],[-4.2,-3.6]].map(p=>pr(...p,0));A(nb*.8,()=>poly(q,T.plot));trace(q,nb,V,2.5,[14,10]);
  [[-3.9,-3.3,-2.6,-1.9,1.5],[3.7,-3.2,4.8,-1.9,1.9],[.2,-3.4,2.4,-2.4,1.2]].forEach((n,i)=>{const k=P(t,14.4+i*.16,1.2);if(k>0){shadow(n[0],n[1],n[2],n[3],n[4]*k);box(n[0],n[1],0,n[2],n[3],n[4]*k,'#fcfdfd','#dbe1e5','#c4ced4')}});[[-3.5,-.8],[-3.5,.6],[-3.5,2]].forEach((p,i)=>tree(...p,P(t,14.7+i*.12,1)))});
 const ck=IO(t,8.6,1.4)*(1-IO(t,17.3,1.1));craneBack(-1.2,-2.05,7.0,ck);
 const b=6*P(t,6.5,3,io)+3*P(t,12.7,1.7,io);
 const lk=t-17.7;
 A(1-IO(t,6.6,1.8),()=>plan(pk));
 const ext=IO(t,5.7,1.6);A(1-IO(t,13.4,1),()=>{A(tilt>0?1:1,()=>wire(pk*1.05,ext,T.line,2.4))});
 tower(b,{lit:i=>cl(lk*1.15-i*.13)*1.0});
 if(b<8.9)A(ext*(1-IO(t,13.4,1))*.75,()=>{const m=MASS[0],[x0,y0,x1,y1]=m.f,z=9*FH,h=Math.min(b,9)*FH;if(b>.5){[[x1,y0],[x1,y1],[x0,y1]].forEach(p=>seg(pr(...p,h+.1),pr(...p,z),T.line,2.2));for(let i=Math.ceil(b)+1;i<=9;i++)poly([pr(x0,y1,i*FH),pr(x1,y1,i*FH),pr(x1,y0,i*FH),pr(x0,y0,i*FH)],null,T.line,i==9?2.2:1)}});
 craneTop(-1.2,-2.05,7.0,cl(ck*2-1),mix(.25,-.3,IO(t,9.6,3.6))-.2*IO(t,13.6,3),mix(.8,1.15,IO(t,10.5,2)));
 if(nb>0)A(ctx,()=>[[-1.6,3.55],[0,3.55],[1.6,3.55],[3.2,3.55],[4.15,1.8],[4.15,.4]].forEach((p,i)=>tree(...p,P(t,14.8+i*.1,1))));
 // QS dimensions
 const q=P(t,11.2,1.3)*(1-IO(t,12.9,.7));A(cl(q*2),()=>{const a=pr(-2.1,3.15,0),b2=pr(3.1,3.15,0);trace([a,b2],q,V,2.4);[-2.1,3.1].forEach(x=>seg(pr(x,2.85,0),pr(x,3.35,0),V,2.4));const e=pr(3.55,2.7,0),f=pr(3.55,-1.6,0);trace([e,f],q,V,2.4);[2.7,-1.6].forEach(y=>seg(pr(3.3,y,0),pr(3.75,y,0),V,2.4));
  const base=pr(-2.1,2.7,0),lx=base[0]-46,ty=i=>pr(-2.1,1.5,i*FH)[1];trace([[lx,ty(0)],[lx,ty(9)]],q,V,2.4);for(let i=0;i<=9;i++)A(cl(q*3-i*.18),()=>{seg([lx-10,ty(i)],[lx+10,ty(i)],V,2.4);if(i<9)txt('L'+(i+1),lx-20,ty(i+.5)+7,IN(20,600),T.sub,'right')})});
 // contract forms
 ['JCT','NEC','Bespoke'].forEach((s,i)=>{const k=P(t,15.95+i*.2,.9)*(1-IO(t,17.35,.6));A(k,()=>{const z=[7.4,5.0,2.3][i],p=pr(1,-1.6,0),a=i==0?pr(1,0,z*.62):pr(3.1,0,z*.55),x=1640,y=[390,480,570][i];trace([a,[x-10,y]],k,V,2);c.fillStyle=V;c.beginPath();c.arc(...a,6,0,7);c.fill();c.fillStyle='#fff';c.shadowColor='rgba(20,40,55,.18)';c.shadowBlur=26;c.shadowOffsetY=8;c.beginPath();c.roundRect(x-10,y-34,206,68,10);c.fill();c.shadowColor='transparent';txt(s,x+58,y+10,SG(28),T.ink);c.fillStyle=V;c.beginPath();c.arc(x+25,y,14,0,7);c.fill();trace([[x+19,y+1],[x+23.5,y+6],[x+32,y-5]],P(t,16.25+i*.2,.5),'#fff',3)})})}
// ---- logo: original on light, slate recoloured white on dark
let LG,LR;function logo(img,x,y,w,t,a,b){const k=IO(t,a,1.3),o=b?IO(t,b,.6):0;if(k<=0||o>=1)return;const h=w*img.height/img.width;c.save();c.globalAlpha*=(1-o);c.beginPath();c.rect(x,y-50,w*k,h+100);c.clip();c.imageSmoothingQuality='high';c.drawImage(img,x,y-o*40,w,h);c.restore()}
// ---- scenes
function s1(t){eclipse(BX,520,mix(400,412,cl(t/6)),P(t,0,1.6),IO(t,.1,3.4));if(t<7)hero(t);
 const e=5.35;rise('Every great building',X,430,84,t,.7,e);rise('starts with',X,528,84,t,.82,e+.04);rise('a clear plan',X,626,84,t,2.35,e+.08,{col:VD});rise('and a clear cost.',X,724,84,t,3.75,e+.12,{col:VD})}
const SV=[['Quantity surveying',['Independent cost advice and bills of quantities,','from feasibility to final account.'],11.2],['Project management',['Delivered on time, on budget','and to the required quality.'],12.72],['Development management',['Strategy for developers and investors,','from site acquisition to completion.'],14.22],['Contract administration',["Employer's agent services across JCT, NEC",'and bespoke contract forms.'],15.82],['Facilities management',['Planned and reactive maintenance','across the life of your building.'],17.8]];
function s23(t){hero(t);const e=10.45;
 logo(LG,X-12,330,800,t,6.2,e);
 rise('Specialist consultants',X,645,38,t,7.7,e+.1,{font:IN(38),col:T.sub,ls:-.4});rise('for the built environment, across the UK.',X,695,38,t,7.82,e+.13,{font:IN(38),col:T.sub,ls:-.4});
 const o=IO(t,19.95,.8);let w=SV.map((s,i)=>cl(IO(t,s[2]-.25,.75)-(i<4?IO(t,SV[i+1][2]-.25,.75):0)));let y=275;
 SV.forEach((s,i)=>{if(i)y+=24*w[i];const a=P(t,10.95+i*.07,.9);A(a*(1-o),()=>{const yy=y+(1-a)*40-o*30,z=mix(40,58,w[i]);c.fillStyle=V;c.fillRect(X,yy-z*.72,5*w[i],(z*.8+98)*w[i]);txt(s[0],X+30*w[i],yy,SG(z),lerpC('#7b8992',T.ink,w[i]),'left',-z*.02);A(cl(w[i]*2-1),()=>s[1].forEach((l,j)=>txt(l,X+30,yy+52+j*40,IN(29),T.sub)))});y+=mix(76,190,w[i])})}
const ST=[['Feasibility',['Cost advice','and viability']],['Design',['Cost planning and','value engineering']],['Tender',['Bills of quantities','and procurement']],['Construction',['Valuations and','cost reporting']],['Final account',['Cost advice','through to close']]],SX=[250,605,960,1315,1670],TT=[20.75,22.1,22.9,23.85,24.85];
function s4(t){const go=IO(t,20.0,1.5),base=665;
 // hero tower dismantles and travels to the first station
 const at=(i,s=37)=>setCam(SX[i],base,s,.7+(t-20)*.012,.5);
 const plotAt=k=>{const q=[[-2.8,-2.3],[3.8,-2.3],[3.8,3.4],[-2.8,3.4],[-2.8,-2.3]].map(p=>pr(...p,0));A(k*.9,()=>poly(q,'#e4e9ec'));trace(q,k,V,2,[8,6])};
 const f=TT.map(s=>P(t,s,1.2));
 const lk=TT.reduce((a,s,i)=>i?a+IO(t,s-.75,1)*.25:a,0);
 const y0=805;c.fillStyle='#d3dade';A(go,()=>c.fillRect(SX[0],y0-2,(SX[4]-SX[0])*go,4));c.fillStyle=V;c.fillRect(SX[0],y0-3,(SX[4]-SX[0])*lk,6);
 for(let i=0;i<5;i++){at(i);const k=f[i];if(k>0){plotAt(k);if(i==0){wire(k,0,V,2)}
  if(i==1){wire(k,P(t,TT[1]+.2,1.3),V,2);floorLines(P(t,TT[1]+.5,1.2),1)}
  if(i==2){MASS.forEach((m,j)=>{const h=m.n*FH*P(t,TT[2]+.1*j,1.2);shadow(...m.f,h);box(m.f[0],m.f[1],0,m.f[2],m.f[3],h,'#fff8ea','#f3d9a6','#dfb668')})}
  if(i==3){craneBack(-1.2,-2.05,7,k);tower(5.6*P(t,TT[3],1.7,io));craneTop(-1.2,-2.05,7,cl(k*2-1),.25-.6*IO(t,TT[3]+.6,4),1)}
  if(i==4){tower(9*P(t,TT[4],1.6,io),{lit:q=>cl((t-26.0)*1.1-q*.1)});[[-1.4,3.1],[.6,3.1],[2.6,3.1]].forEach((p,j)=>tree(...p,P(t,26+j*.12,.9)))}}
  const d=P(t,TT[i],.6);c.fillStyle=i<=0||d>0?V:'#d3dade';A(go,()=>{c.fillStyle=T.bg;c.beginPath();c.arc(SX[i],y0,17,0,7);c.fill();c.strokeStyle=d>0?V:'#c5ced3';c.lineWidth=4;c.stroke();c.fillStyle=V;c.beginPath();c.arc(SX[i],y0,9*d,0,7);c.fill()});
  rise(ST[i][0],SX[i],885,40,t,TT[i],0,{al:'center'});ST[i][1].forEach((l,j)=>rise(l,SX[i],932+j*36,27,t,TT[i]+.12+j*.06,0,{font:IN(27),col:T.sub,al:'center',ls:0}))}
 if(t<21.2){const b=9*(1-IO(t,19.95,1.0));setCam(mix(BX,SX[0],go),mix(815,base,go),mix(92,37,go),mix(.79,.7,go),.5);if(b>.05)tower(b,{lit:i=>1})}
 rise('From first idea to final account,',W/2,165,68,t,20.7,0,{al:'center'});rise('your costs stay under control.',W/2,250,68,t,26.15,0,{al:'center',col:VT})}
function gable(x0,y0,z,x1,y1,h,roof,rx){const ym=(y0+y1)/2,o=.08;poly([pr(x1,y0,z),pr(x1,y1,z),pr(x1,ym,z+h)],T.sx,T.sx);poly([pr(x0-o,ym,z+h),pr(x1+o,ym,z+h),pr(x1+o,y1+o,z-.04),pr(x0-o,y1+o,z-.04)],roof,roof);poly([pr(x0-o,ym,z+h),pr(x1+o,ym,z+h),pr(x1+o,y0-o,z-.04),pr(x0-o,y0-o,z-.04)].slice(0,0).length?[]:[pr(x1+o,ym,z+h),pr(x1+o,y1+o,z-.04),pr(x1+o,y1+o,z-.12),pr(x1+o,ym,z+h-.09)],rx,rx)}
function win(f,u0,z0,u1,z1,p,col='#435a68'){const q=(u,z)=>f?pr(p,u,z):pr(u,p,z);poly([q(u0,z0),q(u1,z0),q(u1,z1),q(u0,z1)],col)}
function house(x,y,k){if(k<=0)return;const e=out(cl(k)),h=1.15*e;shadow(x,y,x+1.5,y+1.6,1.7*e);box(x,y,0,x+1.5,y+1.6,h);gable(x,y,h,x+1.5,y+1.6,.8*e,'#e8a02a','#b87510');if(k>.35)A(cl((k-.35)*3),()=>{win(0,x+.18,.62,x+.55,.95,y+1.6);win(0,x+.95,.62,x+1.32,.95,y+1.6,WARM);win(0,x+.6,0,x+.9,.52,y+1.6,V);win(1,y+.3,.5,y+.7,.9,x+1.5,'#2c3f4b');win(1,y+.95,.5,y+1.35,.9,x+1.5,'#2c3f4b')})}
function flr(m,n,k,seed,lit=.25){A(cl(k*3),()=>shadow(...m,n*FH*cl(k)));const b=n*io(cl(k));for(let i=0;i<n;i++){const p=cl(b-i);if(p<=0)break;A(cl(p*2.5),()=>{const z=i*FH+(1-out(p))*1.2;floor(m,i,z,lit,seed);if(i+1>=b||i==n-1)cap(m,z+FH)})}}
const S5=[['Residential',31.35],['Commercial',32.25],['Education',33.22],['Leisure & hospitality',34.45]],S5X=[265,725,1190,1655];
function s5(t){rise('Working across every kind of space.',W/2,190,68,t,30.4,0,{al:'center'});
 S5.forEach(([n,s],i)=>{const k=cl((t-s+.35)/1.5);setCam(S5X[i],650,50,.72+(t-30)*.012,.5);const p=P(t,29.7+i*.1,1.3),q=[[-2.9,-2.5],[2.9,-2.5],[2.9,2.6],[-2.9,2.6]].map(p=>pr(...p,0));A(p,()=>{poly(q,'#e4e9ec');});trace([...q,q[0]],P(t,s-.3,1.2),V,2.5);
 const tr=(a)=>a.forEach((p,j)=>tree(...p,k*1.6-.6-j*.1,1));
 if(i==0){flr([-2.4,-2.2,.1,-.9],4,k,3);house(.8,-2.1,k*1.5-.2);tr([[-2.3,.2]]);house(-1.5,.4,k*1.5-.35);house(.8,.4,k*1.5-.5);tr([[-2.2,2.1],[0.4,2.25],[2.55,2.2]])}
 if(i==1){flr([-1.9,-1.9,.3,.5],8,k,5,.4);flr([.4,-1.9,2.1,.5],5,k,6,.4);flr([-1.9,.6,2.1,1.5],1,k,7,.9);tr([[-1.8,2.15],[-.3,2.15],[1.2,2.15],[2.5,2.15]])}
 if(i==2){flr([-2.4,-2,2.3,-.7],3,k,8,.3);flr([-2.4,-.6,-1,1.4],2,k,9,.3);
  A(cl(k*3-1),()=>{poly([pr(-.6,-.2,.01),pr(2.4,-.2,.01),pr(2.4,1.9,.01),pr(-.6,1.9,.01)],'#f0cf93','#fff',2.5);seg(pr(.9,-.2,.01),pr(.9,1.9,.01),'#fff',2.5);const o=pr(.9,.85,.01);c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.ellipse(...o,24,12,0,0,7);c.stroke()});tr([[-2.2,2.15],[-1.2,2.15]])}
 if(i==3){flr([-2.4,-2.1,1.2,-.7],5,k,11,.75);flr([1.3,-2.1,2.4,-.7],2,k,12,.9);
  A(cl(k*3-1),()=>{poly([pr(-.6,.4,.01),pr(2.3,.4,.01),pr(2.3,1.7,.01),pr(-.6,1.7,.01)],'#8fd0ef','#fff',5)});
  [[-1.9,.3],[-1.9,1.5]].forEach((p,j)=>{const e=out(cl(k*1.6-.5-j*.1));if(e>0){const a=pr(...p,.75*e);seg(pr(...p,0),a,T.sub,2);poly([[a[0]-34*e,a[1]+6],[a[0],a[1]-16],[a[0]+34*e,a[1]+6]],j?V:'#f3bf62')}});tr([[.2,2.25],[1.7,2.25]])}
 rise(n,S5X[i],905,i==3?40:44,t,s,0,{al:'center'});c.fillStyle=V;const u=70*P(t,s+.1,.9);c.fillRect(S5X[i]-u/2,930,u,5)})}
const GR=[['Eklipse Construction Consultants','Quantity surveying and project management',37.25],['Eklipse Tenders & Estimates','Tendering and estimating',38.05],['Eklipse Projects','Main contractor and property services',38.85]];
const endCam=t=>setCam(BX,815,88,.66+(t-37)*.012,.5);
function s6(t){endCam(t);grid(1);const join=IO(t,40.0,.95);
 const q=GR.map(g=>P(t,g[2]-.3,1.25));
 const sec=i=>Math.floor(i/3),of=i=>{const s=sec(i);return s*.75*(1-join)+(1-q[s])*4.5};
 MASS.forEach(m=>shadow(...m.f,m.n*FH*q[0]));
 // sections bottom to top so upper blocks overlap correctly
 for(let s=0;s<3;s++)A(cl(q[s]*1.8),()=>MASS.forEach((m,j)=>{for(let i=s*3;i<Math.min(m.n,s*3+3);i++){const z=i*FH+of(i);floor(m.f,i,z,.35*join,j);if(i==m.n-1)cap(m.f,z+FH);else if(i%3==2&&join<1)cap(m.f,z+FH-.03)}}));
 rise('One group,',X,235,72,t,37.05,0);rise('from first estimate to finished build.',X,312,52,t,38.25,0,{col:VT});
 GR.forEach((g,s)=>{const y=[790,640,490][s],k=P(t,g[2],1);rise(g[0],X,y,42,t,g[2],0);rise(g[1],X,y+44,28,t,g[2]+.1,0,{font:IN(28),col:T.sub,ls:0});
  const a=pr(-2.1,s==0?2.7:1.5,(s*3+1.5)*FH+s*.75*(1-join));const lx=850;trace([[lx,y-14],[Math.min(a[0]-60,960),y-14],[a[0]-8,a[1]]],k,V,2);A(k,()=>{c.fillStyle=V;c.beginPath();c.arc(a[0]-8,a[1],6,0,7);c.fill()})})}
function s7(t){eclipse(BX,470,mix(395,410,cl((t-41)/8)),P(t,41,1),IO(t,41.2,3));endCam(t);grid(1);tower(9,{lit:i=>cl((t-41.5)*1.3-i*.16)});[[-1.5,3.4],[.2,3.4],[1.9,3.4],[3.8,2.2],[3.8,.7]].forEach((p,i)=>tree(...p,P(t,41.8+i*.1,1)));
 logo(LR,X-10,150,640,t,41.9,0);
 rise('Planning a project?',X,470,76,t,42.05,0);rise('Let’s talk.',X,560,76,t,43.35,0,{col:VD});
 rise('02381 550430',X,700,60,t,43.8,0);rise('contact@eklipseconstructiongroup.com',X,764,32,t,43.95,0,{font:IN(32),ls:0});rise('eklipseconstructiongroup.com',X,814,32,t,44.07,0,{font:IN(32),col:T.sub,ls:0})}
const ambient=()=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,T===L?'#fcfdfd':'#080d11');g.addColorStop(1,T===L?'#e6eaed':'#101a21');c.fillStyle=g;c.fillRect(0,0,W,H)};
const layer=(th,f)=>{T=th;ambient();f()};
function pan(t,s,d,a,b){const k=IO(t,s,d);if(k<1){c.save();c.translate(-W*k,0);a();c.restore()}if(k>0){c.save();c.translate(W*(1-k),0);b();c.restore()}}
function iris(k,x,y,f){if(k<=0)return;c.save();c.beginPath();c.arc(x,y,k*1720,0,7);c.clip();f();c.restore()}
function light(t){if(t<20)s23(t);else if(t<29.6){s4(t);if(t<20.8)A(1,()=>{const h=hero;hero=()=>{};s23(t);hero=h})}else if(t<33)pan(t,29.6,1.3,()=>s4(t),()=>s5(t));else pan(t,36.2,1.2,()=>s5(t),()=>s6(t))}
function render(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,W,H);
 const k=IO(t,5.3,1.7),e=IO(t,40.95,1.5);
 if(k<1)layer(D,()=>s1(t));
 if(k>0&&e<1)iris(k>=1?2:k,BX,520,()=>layer(L,()=>light(t)));
 if(e>0)iris(e>=1?2:e,BX,470,()=>layer(D,()=>s7(t)));
 const f=Math.max(1-cl(t/.5),cl((t-DUR+.7)/.65));if(f>0)A(f,()=>{c.fillStyle='#070b0e';c.fillRect(0,0,W,H)})}
const loadLogo=async()=>{LG=new Image();LG.src=LOGO;await LG.decode();LR=document.createElement('canvas');LR.width=LG.width;LR.height=LG.height;const g=LR.getContext('2d');g.drawImage(LG,0,0);const d=g.getImageData(0,0,LR.width,LR.height),p=d.data;
 for(let i=0;i<p.length;i+=4){const k=cl((p[i]-p[i+2]-25)/55);p[i]=mix(255,p[i],k);p[i+1]=mix(255,p[i+1],k);p[i+2]=mix(255,p[i+2],k)}g.putImageData(d,0,0)};
window.ready=Promise.all([loadLogo(),document.fonts.load('600 40px SG'),document.fonts.load('700 40px SG'),document.fonts.load('400 40px IN'),document.fonts.load('600 40px IN')]).then(()=>{if(!navigator.webdriver){const s=performance.now();(function f(){render(((performance.now()-s)/1000)%DUR);requestAnimationFrame(f)})()}});
