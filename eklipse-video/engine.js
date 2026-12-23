// Shared drawing engine: easing, isometric projection, buildings, type, eclipse, logo.
const cv=document.getElementById('c'),W=cv.width,H=cv.height,c=cv.getContext('2d');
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
let T=L,cam={},SUN=[.42,-.231]; // SUN: ground shadow offset per unit of height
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
function shadow(x0,y0,x1,y1,h){const b=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];poly(hull([...b.map(p=>pr(p[0],p[1],0)),...b.map(p=>pr(p[0]+h*SUN[0],p[1]+h*SUN[1],0))]),T.shadow)}
const FH=.62;
function floor(m,i,z,lit,seed){const[x0,y0,x1,y1]=m,g=.09,zs=z+.13,zt=z+FH;
 box(x0,y0,z,x1,y1,zs);
 const a=[x0+g,y0+g,x1-g,y1-g];box(a[0],a[1],zs,a[2],a[3],zt,T.top,T.gy,T.gx);
 const pane=(p,q,n,f)=>{for(let j=0;j<n;j++){const u=j/n+.012,v=(j+1)/n-.012,h=hash(j+f*31,i,seed);const pts=[pr(mix(p[0],q[0],u),mix(p[1],q[1],u),zs),pr(mix(p[0],q[0],v),mix(p[1],q[1],v),zs),pr(mix(p[0],q[0],v),mix(p[1],q[1],v),zt),pr(mix(p[0],q[0],u),mix(p[1],q[1],u),zt)];
  c.fillStyle='#fff';A(.05+.13*h*mix(1,.5,T.lit),()=>poly(pts,'#c4dbe8'));
  const on=cl((lit-h*.75)*4);if(on>0&&h<.72)A(on*(f?.78:.95),()=>poly(pts,WARM))}};
 pane([a[0],a[3]],[a[2],a[3]],Math.round((x1-x0)*2.4),0);pane([a[2],a[3]],[a[2],a[1]],Math.round((y1-y0)*2.4),1)}
function cap(m,z){const[x0,y0,x1,y1]=m;box(x0,y0,z,x1,y1,z+.16);const g=.13;poly([pr(x0+g,y0+g,z+.16),pr(x1-g,y0+g,z+.16),pr(x1-g,y1-g,z+.16),pr(x0+g,y1-g,z+.16)],T.sy)}
const MASS=[{f:[-2.1,-1.6,1,1.5],n:9},{f:[1.06,-1.6,3.1,1.5],n:5},{f:[-2.1,1.56,3.1,2.7],n:2}];
// b: floors built (float); off(i): vertical lift of floor i; lit(i)
function tower(b,{off=()=>0,lit=()=>T.lit*.9,sh=1,hold=0}={}){
 if(sh)MASS.forEach(m=>{const n=Math.min(b,m.n);if(n>0)A(cl(n),()=>shadow(...m.f,n*FH))});
 MASS.forEach((m,q)=>{for(let i=0;i<m.n;i++){const p=cl(b-i);if(p<=0)break;const e=out(p);A(cl(p*2.5),()=>{const z=i*FH+(1-e)*1.5+off(i);floor(m.f,i,z,lit(i),q);if(i==m.n-1)cap(m.f,z+FH);else if(p<1||i+1+hold>=b||off(i+1)-off(i)>.01)cap(m.f,z+FH-.03)})}})}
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
 A(.8,()=>{c.fillStyle=T.shadow;c.beginPath();c.ellipse(p[0]+R*.5,p[1]-R*.05,R*1.1,R*.5,0,0,7);c.fill()});seg(p,q,lerpC('#7d8c95','#33424d',T.lit),Math.max(1.5,cam.s*.05));
 const G=c.createRadialGradient(q[0]-R*.35,q[1]-R*.4,R*.1,q[0],q[1],R);G.addColorStop(0,lerpC('#c3d0d6','#4d6270',T.lit));G.addColorStop(1,lerpC('#849aa5','#22303a',T.lit));c.fillStyle=G;c.beginPath();c.arc(...q,R,0,7);c.fill()}
function craneBack(x,y,h,k){if(k<=0)return;const z=h*k,col=T.lit?VD:V,w=.09;for(const[a,b]of[[-w,-w],[w,-w],[w,w],[-w,w]])seg(pr(x+a,y+b,0),pr(x+a,y+b,z),col,1.8);for(let q=0;q<z-.25;q+=.25){seg(pr(x-w,y+w,q),pr(x+w,y+w,q+.25),col,1.1);seg(pr(x+w,y+w,q),pr(x+w,y-w,q+.25),col,1.1)}}
function craneTop(x,y,h,k,ang,drop){if(k<=0)return;const z=h,col=T.lit?VD:V,at=(d,zz)=>pr(x+Math.cos(ang)*d,y+Math.sin(ang)*d,zz);A(k,()=>{const J=4.3*k,B=-1.3*k;seg(at(B,z),at(J,z),col,2.6);seg(at(.2,z+.24),at(J*.97,z+.05),col,1.5);for(let d=.2;d<J-.2;d+=.35)seg(at(d,z),at(d+.17,z+.22*(1-d/J)+.03),col,1.1);seg(at(0,z),at(0,z+.75),col,2.4);seg(at(0,z+.75),at(J*.7,z+.08),col,1.2);seg(at(0,z+.75),at(B,z),col,1.2);
 const b=at(B*.85,z-.1);c.fillStyle=T.ink;c.fillRect(b[0]-cam.s*.13,b[1]-cam.s*.1,cam.s*.26,cam.s*.3);const u=at(J*.62,z),v=at(J*.62,z-drop);seg(u,v,T.sub,1.4);c.fillStyle=col;c.fillRect(v[0]-cam.s*.32,v[1],cam.s*.64,cam.s*.09)})}
// ---- type
const SG=(s,w=600)=>`${w} ${s}px SG`,IN=(s,w=400)=>`${w} ${s}px IN`;
function txt(s,x,y,font,col,al='left',ls=0){c.font=font;c.letterSpacing=ls+'px';c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y);c.letterSpacing='0px'}
// line rises from behind a mask; exits upward
function rise(s,x,y,size,t,a,b,{font=SG(size),col=T.ink,al='left',ls=-size*.025,d=.95}={}){const i=P(t,a,d),o=b?IO(t,b,.6):0;if(i<=0||o>=1)return;c.save();c.beginPath();c.rect(0,y-size*1.02,W,size*1.32);c.clip();c.globalAlpha*=cl(i*1.6)*(1-o);txt(s,x,y+(1-i)*size*1.2-o*size*.7,font,col,al,ls);c.restore()}
// ---- eclipse
function eclipse(x,y,r,k,cover){A(k,()=>{const g=c.createRadialGradient(x,y,r*.9,x,y,r*2.3);g.addColorStop(0,'rgba(255,176,60,.50)');g.addColorStop(.25,'rgba(226,140,20,.18)');g.addColorStop(1,'rgba(226,140,20,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
 const dx=mix(-r*.55,-r*.018,cover),dy=mix(r*.30,r*.012,cover);const s=c.createLinearGradient(x+r,y-r,x-r,y+r);s.addColorStop(0,'#fff');s.addColorStop(.45,'#ffd58a');s.addColorStop(1,'#e08a0c');c.fillStyle=s;c.beginPath();c.arc(x,y,r,0,7);c.fill();
 c.save();c.beginPath();c.arc(x,y,r+1.5,0,7);c.clip();c.fillStyle='#0b1218';c.beginPath();c.arc(x+dx,y+dy,r*.992,0,7);c.fill();c.restore()})}
// ---- logo: original on light, slate recoloured white on dark
let LG,LR;function logo(img,x,y,w,t,a,b){const k=IO(t,a,1.3),o=b?IO(t,b,.6):0;if(k<=0||o>=1)return;const h=w*img.height/img.width;c.save();c.globalAlpha*=(1-o);c.beginPath();c.rect(x,y-50,w*k,h+100);c.clip();c.imageSmoothingQuality='high';c.drawImage(img,x,y-o*40,w,h);c.restore()}
function iris(k,x,y,f){if(k<=0)return;c.save();c.beginPath();c.arc(x,y,k*1720,0,7);c.clip();f();c.restore()}
const loadLogo=async()=>{LG=new Image();LG.src=LOGO;await LG.decode();LR=document.createElement('canvas');LR.width=LG.width;LR.height=LG.height;const g=LR.getContext('2d');g.drawImage(LG,0,0);const d=g.getImageData(0,0,LR.width,LR.height),p=d.data;
 for(let i=0;i<p.length;i+=4){const k=cl((p[i]-p[i+2]-25)/55);p[i]=mix(255,p[i],k);p[i+1]=mix(255,p[i+1],k);p[i+2]=mix(255,p[i+2],k)}g.putImageData(d,0,0)};
// blend two colour themes
const lerpT=(a,b,k)=>{const o={};for(const q in a)o[q]=typeof a[q]=='number'?mix(a[q],b[q],k):a[q][0]=='#'?lerpC(a[q],b[q],k):(k<.5?a[q]:b[q]);return o};
