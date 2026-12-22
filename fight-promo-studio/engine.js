// Drawing engine: every poster, size, look and the video intro are drawn from one project object.
// draw.still(ctx, format, project, kind) and draw.frame(ctx, format, project, t). Coordinates are full size; scale ctx for previews.
const draw = (() => {
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d),mix=(a,b,x)=>a+(b-a)*x;
const out=x=>1-Math.pow(1-x,4),inn=x=>x*x*x,H1=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=c=>'#'+c.map(v=>Math.round(cl(v,0,255)).toString(16).padStart(2,'0')).join('');
const shade=(h,f)=>hex(rgb(h).map(v=>f<1?v*f:v+(255-v)*(f-1))),al=(h,a)=>`rgba(${rgb(h).join(',')},${a})`;
const LIGHT=h=>{const [r,g,b]=rgb(h);return (r*.3+g*.59+b*.11)>150};

// ---------- sizes
const FORMATS={
 wide:{label:'Wide',W:1920,H:1080,top:[0,86],bot:[988,92],cx:[.28,.74],base:775,fw:900,kick:[612,40],title:[690,112],name:[836,96,640],vs:92,rule:894,info:[[938,44]],hz:690,sky:1},
 post:{label:'Post 4:5',W:1080,H:1350,top:[0,84],bot:[1272,78],cx:[.30,.72],base:860,fw:700,kick:[846,34],title:[926,112],name:[1054,80,410],vs:78,rule:1110,info:[[1156,46],[1216,40]],hz:760,sky:1.05},
 square:{label:'Square',W:1080,H:1080,top:[0,72],bot:[1014,66],cx:[.30,.72],base:690,fw:620,kick:[668,30],title:[738,96],name:[846,72,410],vs:70,rule:894,info:[[932,40],[980,34]],hz:600,sky:.9},
 story:{label:'Story 9:16',W:1080,H:1920,top:[180,88],bot:[1640,84],cx:[.30,.72],base:1230,fw:780,kick:[1206,40],title:[1296,124],name:[1434,84,420],vs:82,rule:1494,info:[[1542,50],[1604,42]],hz:1090,sky:1.3}};

// ---------- skylines: each returns {m: silhouette, w: window lights}, 1920 x 720, ground at the bottom
const SK=1920,SH=720,skyCache={};
function skyline(city){
  if(skyCache[city])return skyCache[city];
  const m=mk(SK,SH),w=mk(SK,SH),g=m.getContext('2d'),l=w.getContext('2d');let s=city.length*7+city.charCodeAt(0);const R=()=>H1(s++);
  g.fillStyle=g.strokeStyle='#000';l.fillStyle='#fff';g.lineCap='round';
  const wins=(x,y,ww,h,dx=11,dy=15,p=.4,z=3)=>{for(let b=y;b<y+h-4;b+=dy)for(let a=x;a<x+ww-4;a+=dx)if(R()<p){l.globalAlpha=.35+R()*.65;l.fillRect(a,b,z,z*1.4)}l.globalAlpha=1};
  const B=(x,ww,h,win=.4,dx,dy)=>{g.fillRect(x,SH-h,ww,h);if(win)wins(x+6,SH-h+8,ww-10,h-40,dx,dy,win)};
  const pg=(...a)=>{g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],SH-a[i+1]);g.fill()};
  const ln=(x0,y0,x1,y1,wd)=>{g.lineWidth=wd;g.beginPath();g.moveTo(x0,SH-y0);g.lineTo(x1,SH-y1);g.stroke()};
  const dome=(x,y,r,k=1)=>{g.beginPath();g.ellipse(x,SH-y,r,r*k,0,Math.PI,0);g.fill()};
  const clock=(x,y,r)=>{l.beginPath();l.arc(x,SH-y,r,0,7);l.fill()};
  const spire=(x,ww,h,tip,win=.12)=>{B(x-ww/2,ww,h,win,14,34);pg(x-ww*.42,h,x+ww*.42,h,x,h+tip);for(const k of[-1,1])pg(x+k*ww*.5-5,h,x+k*ww*.5+5,h,x+k*ww*.5,h+tip*.2);ln(x,h+tip-6,x,h+tip+16,3)};
  const wheel=(x,y,r)=>{g.lineWidth=7;g.beginPath();g.arc(x,SH-y,r,0,7);g.stroke();for(let i=0;i<16;i++){const a=i/16*6.283;ln(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,1.6);l.globalAlpha=.8;l.beginPath();l.arc(x+Math.cos(a)*r,SH-y-Math.sin(a)*r,3.5,0,7);l.fill();g.beginPath();g.arc(x+Math.cos(a)*(r+7),SH-y-Math.sin(a)*(r+7),6,0,7);g.fill()}l.globalAlpha=1;ln(x,y,x-r*.55,0,9);ln(x,y,x+r*.55,0,9)};
  // low streets behind everything
  for(let x=-20;x<SK;){const ww=45+R()*80;B(x,ww,90+R()*95,.38,10,13);if(R()<.3)pg(x,120,x+ww,120,x+ww/2,205+R()*20);x+=ww-3}
  if(city==='London'){
    wheel(560,250,165);B(700,170,170,.35);for(let x=706;x<870;x+=26)pg(x,170,x+14,170,x+7,205);
    B(925,72,430,.05);B(917,88,96,0);g.fillRect(917,SH-520,88,96);clock(961,472,31);pg(921,520,1001,520,985,560,937,560);B(941,40,0,0);g.fillRect(943,SH-585,36,30);pg(941,583,981,583,961,668);ln(961,660,961,690,3);wins(934,SH-410,56,330,18,40,.35,5);
    B(1000,240,150,.4);for(let x=1004;x<1236;x+=29)pg(x,150,x+12,150,x+6,182);
    pg(1130,0,1235,0,1235,440);wins(1175,SH-300,56,250,12,15,.5);
    g.beginPath();g.moveTo(1262,SH);g.bezierCurveTo(1238,SH-240,1262,SH-390,1312,SH-432);g.bezierCurveTo(1362,SH-390,1386,SH-240,1362,SH);g.fill();wins(1274,SH-360,76,320,13,16,.45);
    pg(1405,0,1490,0,1506,375,1392,375);wins(1410,SH-355,80,310,12,15,.5);
    pg(1530,0,1690,0,1622,600,1614,655,1606,600);wins(1580,SH-430,62,400,12,16,.45);
    for(const x of[1740,1860]){B(x-22,44,235,.2);pg(x-24,235,x+24,235,x,292)}g.fillRect(1700,SH-180,220,14);g.fillRect(1740,SH-78,190,12);
    B(330,110,215,.3);dome(385,235,58,1.1);ln(385,290,385,340,6);B(120,70,330,.45);B(205,60,265,.45);B(20,80,240,.4)
  }else if(city==='Liverpool'){
    B(780,360,265,.42,15,22);g.fillRect(800,SH-300,320,40);
    for(const x of[840,1080]){B(x-40,80,400,.15);g.fillRect(x-30,SH-452,60,56);dome(x,450,32,1.15);clock(x,352,24);ln(x,480,x,520,6);g.beginPath();g.ellipse(x,SH-532,6,15,0,0,7);g.fill();pg(x-3,530,x-34,562,x-22,534,x-4,518);pg(x+3,530,x+34,562,x+22,534,x+4,518);pg(x-3,544,x+3,544,x+11,560,x+2,558)}
    B(1165,170,215,.45,16,22);B(1355,230,215,.4,16,22);g.fillRect(1430,SH-280,80,70);dome(1470,278,46,1.2);ln(1470,330,1470,366,5);for(const x of[1375,1565]){g.fillRect(x-14,SH-250,28,40);dome(x,248,16,1.2)}
    B(560,46,390,0);pg(520,372,646,372,632,440,534,440);wins(540,SH-430,86,44,11,12,.8);ln(583,440,583,540,5);
    B(300,190,230,.12,20,40);B(350,90,410,.08,22,60);for(const x of[354,436])pg(x-8,410,x+8,410,x,448);
    pg(1690,0,1850,0,1806,250,1734,250);g.fillRect(1734,SH-330,72,90);for(let i=0;i<6;i++)ln(1738+i*13,328,1738+i*13,392,4);wins(1740,SH-322,62,70,12,14,.6);
    B(120,80,300,.45);B(215,60,250,.45);B(1870,60,280,.45);wheel(70,140,86)
  }else if(city==='Cardiff'){
    pg(470,0,470,170,530,215,820,215,880,170,880,0);wins(486,SH-160,380,120,13,17,.35);
    for(const [x,d] of[[500,-1],[850,1],[600,-1],[760,1]]){ln(x,170,x+d*46,430,11);ln(x+d*46,428,x+d*120,190,2.5);ln(x+d*46,428,x-d*110,215,2.5);ln(x+d*46,428,x-d*50,215,2.5)}
    B(896,130,235,.3,18,26);B(925,72,455,.12);g.fillRect(917,SH-470,88,86);clock(961,428,28);for(const x of[925,997])pg(x-9,470,x+9,470,x,508);pg(925,470,997,470,961,560);ln(961,555,961,585,3);
    g.beginPath();g.moveTo(1080,SH);g.lineTo(1090,SH-150);g.bezierCurveTo(1170,SH-310,1400,SH-310,1480,SH-130);g.lineTo(1500,SH);g.fill();for(let i=0;i<4;i++){l.globalAlpha=.75;for(let k=0;k<9;k++)if(R()<.8)l.fillRect(1160+k*26,SH-196+i*27,15,13)}l.globalAlpha=1;
    B(1540,64,370,.48);B(1615,80,300,.45);B(1710,150,190,.4);dome(1785,190,52,1);ln(1785,240,1785,276,5);B(1868,50,330,.4);
    B(190,64,345,.45);B(270,90,270,.45);B(60,110,210,.4);B(380,70,240,.4)
  }else if(city==='Coventry'){
    B(780,340,175,.15,26,44);for(let x=786;x<1116;x+=42)pg(x,175,x+14,175,x+7,215);
    spire(961,78,360,290);g.beginPath();spire(640,60,270,215);spire(1330,54,250,240);
    B(1130,140,190,.25,22,40);ln(1200,190,1200,330,5);ln(1186,300,1214,300,4);
    B(420,84,330,.5);B(300,96,260,.5);B(1440,90,345,.5);B(1560,80,290,.48);B(1690,110,235,.45);B(120,110,225,.45);B(1830,90,300,.45);B(1040,64,240,.35)
  }else if(city==='Sheffield'){
    g.beginPath();g.moveTo(0,SH-240);g.bezierCurveTo(300,SH-330,420,SH-190,760,SH-215);g.bezierCurveTo(1100,SH-240,1400,SH-350,1920,SH-255);g.lineTo(1920,SH);g.lineTo(0,SH);g.fill();for(let i=0;i<230;i++){const x=R()*1920;l.globalAlpha=.25+R()*.5;l.fillRect(x,SH-60-R()*170,3,3)}l.globalAlpha=1;
    B(800,330,210,.4,18,26);for(const x of[810,1120])pg(x-14,210,x+14,210,x,262);B(927,68,400,.1);g.fillRect(919,SH-420,84,80);clock(961,378,26);pg(925,420,997,420,961,520);g.fillRect(951,SH-560,20,50);dome(961,556,12,1.4);
    B(660,78,560,.5,12,16);B(738,20,520,0);
    spire(1240,52,235,210);B(1340,120,400,.55,12,15);B(1500,360,235,.6,14,18);g.fillRect(1500,SH-250,360,18);
    B(420,90,310,.48);B(530,70,250,.45);B(250,110,240,.45);B(80,90,290,.45);pg(300,0,340,0,334,330,306,330)
  }else{
    B(905,110,520,.5,14,18);g.fillRect(935,SH-560,50,42);ln(960,560,960,650,5);
    for(const [x,ww,h] of[[640,90,350],[745,70,410],[830,64,300],[1040,80,380],[1135,110,290],[1270,70,430],[1355,100,310],[1480,90,370],[1600,120,260],[1745,80,340],[500,110,280],[380,80,390],[240,100,290],[110,90,350]])B(x,ww,h,.46)
  }
  return skyCache[city]={m,w,h:SH}
}
// turn the user's own city photo into the same kind of layer: follow the sky down each column, keep what is below
function skylineFromPhoto(img){
  const w=960,h=Math.round(w*img.height/img.width),c=mk(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,w,h);const d=g.getImageData(0,0,w,h),p=d.data,L=new Float32Array(w*h);
  for(let i=0;i<w*h;i++)L[i]=p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11;
  const line=new Float32Array(w);
  for(let x=0;x<w;x++){let ref=0,n=0,y=0;for(;y<h*.04;y++){for(let k=0;k<3;k++){const i=(y*w+x)*4+k;ref+=p[i]}n++}let r=ref/(n*3),hit=0,yy=y;
    for(;yy<h*.92;yy++){const i=(yy*w+x)*4,v=(p[i]+p[i+1]+p[i+2])/3;if(Math.abs(v-r)>30){if(++hit>4)break}else{hit=0;r=r*.96+v*.04}}line[x]=yy-hit}
  const s=line.map((_,x)=>{const a=[];for(let k=-2;k<=2;k++)a.push(line[cl(x+k,0,w-1)]);return a.sort((q,z)=>q-z)[2]});
  const m=mk(w,h),mg=m.getContext('2d');mg.beginPath();mg.moveTo(0,h);for(let x=0;x<w;x++)mg.lineTo(x,s[x]);mg.lineTo(w,s[w-1]);mg.lineTo(w,h);mg.fill();
  const o=g.createImageData(w,h);let mean=0,k=0;for(let x=0;x<w;x+=4)for(let y=s[x]|0;y<h;y+=4){mean+=L[y*w+x];k++}mean/=k||1;
  for(let x=0;x<w;x++)for(let y=s[x]|0;y<h;y++){const i=y*w+x;o.data[i*4]=o.data[i*4+1]=o.data[i*4+2]=255;o.data[i*4+3]=cl((L[i]-mean-28)*2.2,0,190)}
  const wl=mk(w,h);wl.getContext('2d').putImageData(o,0,0);return{m,w:wl,h}}

// ---------- shapes
const HEART=(g,x,y,s)=>{g.beginPath();g.moveTo(x,y+s*.9);g.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.8,y-s*1.1,x,y-s*.35);g.bezierCurveTo(x+s*.8,y-s*1.1,x+s*1.5,y-s*.1,x,y+s*.9);g.fill()};
const SUIT=(g,k,x,y,s)=>{if(k===0){g.save();g.translate(x,y);g.scale(1,-1);HEART(g,0,0,s*.9);g.restore();g.fillRect(x-s*.12,y+s*.2,s*.24,s*.8)}else if(k===1)HEART(g,x,y,s);else if(k===2){g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s*.7,y);g.lineTo(x,y+s);g.lineTo(x-s*.7,y);g.fill()}else{for(const [a,b] of[[0,-.5],[-.45,.15],[.45,.15]]){g.beginPath();g.arc(x+a*s,y+b*s,s*.42,0,7);g.fill()}g.fillRect(x-s*.12,y,s*.24,s*.95)}};
const CARD=(g,k,s)=>{g.fillStyle='#fffdf5';g.beginPath();g.roundRect?g.roundRect(-s*.7,-s,s*1.4,s*2,s*.16):g.rect(-s*.7,-s,s*1.4,s*2);g.fill();g.fillStyle=k%2?(k===3?'#111':'#d3121b'):(k===2?'#d3121b':'#111');SUIT(g,k,0,0,s*.45);SUIT(g,k,-s*.46,-s*.74,s*.15);SUIT(g,k,s*.46,s*.74,s*.15)};
const BAT=(g,s,f)=>{g.beginPath();g.moveTo(0,s*.3);g.quadraticCurveTo(-s*.5,-s*.1,-s*1.4,-s*f);g.quadraticCurveTo(-s*.9,-s*.5,-s*.3,-s*.35);g.lineTo(-s*.14,-s*.6);g.lineTo(0,-s*.4);g.lineTo(s*.14,-s*.6);g.lineTo(s*.3,-s*.35);g.quadraticCurveTo(s*.9,-s*.5,s*1.4,-s*f);g.quadraticCurveTo(s*.5,-s*.1,0,s*.3);g.fill()};
const MOTIF={
 grit:{name:'Hardcore',hang:'',fall:'dust',shard:'glass',cards:['No mercy','No excuses']},
 festive:{name:'Christmas',hang:'bulb',cols:['#ff3b30','#ffd35a','#3fe07a','#fff4e0'],fall:'snow',shard:'bauble',cards:["'Tis the season",'For a beating']},
 cards:{name:'High stakes',hang:'suit',fall:'cards',shard:'cards',cards:['Place your bets','All in']},
 hearts:{name:'Valentine',hang:'heart',fall:'hearts',shard:'hearts',cards:['Roses are red','So is the mat']},
 summer:{name:'Summer heat',hang:'bulb',cols:['#ffb02e','#ff7a1a','#ffe08a','#ff4d2e'],fall:'embers',shard:'glass',cards:['Turn up','The heat']},
 spooky:{name:'Halloween',hang:'bulb',cols:['#ff7a1a','#9a4dff','#ff7a1a','#57e05a'],fall:'bats',shard:'glass',cards:['Something wicked','This way comes']}};
function wire(g,W,H,y0,sag,rev,t,a,seed,w,p,pulse){
  if(rev<=0||a<=0)return;const M=MOTIF[p.motif],st=92*w,mid=W/2;g.save();g.globalAlpha=a;g.beginPath();g.rect(0,0,W*rev,H);g.clip();
  const sw=Math.sin(t*1.7+seed)*5,Y=x=>y0+sag*(1-Math.pow((x-mid)/mid,2))+sw*Math.sin(x/W*Math.PI)+3*Math.sin(x/57+seed);
  for(const [c,lw] of[['#000',7*w],['#8f8a90',3.2*w]]){g.strokeStyle=c;g.lineWidth=lw;for(const ph of[0,Math.PI]){g.beginPath();for(let x=-10;x<=W+10;x+=6)g.lineTo(x,Y(x)+4*w*Math.sin(x/11+ph));g.stroke()}
    for(let x=30,k=0;x<W;x+=st,k++){const y=Y(x),q0=.5+H1(k+seed)*.6;for(const q of[q0,q0+1.7]){g.beginPath();g.moveTo(x-Math.cos(q)*22*w,y-Math.sin(q)*22*w);g.lineTo(x+Math.cos(q)*22*w,y+Math.sin(q)*22*w);g.stroke()}g.beginPath();g.ellipse(x,y,5*w,9*w,0,0,7);g.stroke()}}
  if(M.hang)for(let x=30+st/2,k=0;x<W;x+=st,k++){const y=Y(x)+6*w,on=Math.min(1,.35+.25*Math.sin(t*4+k*1.57)+.75*pulse),c=M.hang==='bulb'?M.cols[k%4]:M.hang==='heart'?'#ff2d55':(k%2?'#ff3b30':'#f4efe2');
    g.globalCompositeOperation='lighter';const G=g.createRadialGradient(x,y+22*w,2,x,y+22*w,58*w);G.addColorStop(0,c);G.addColorStop(1,al(c.length===7?c:'#ffffff',0));g.globalAlpha=a*on*.7;g.fillStyle=G;g.fillRect(x-60*w,y-40*w,120*w,124*w);g.globalCompositeOperation='source-over';g.globalAlpha=a*(.5+.5*on);
    if(M.hang==='bulb'){g.fillStyle='#222';g.fillRect(x-5*w,y,10*w,9*w);g.fillStyle=c;g.beginPath();g.ellipse(x,y+22*w,9*w,14*w,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(x-3*w,y+17*w,2.4*w,4*w,0,0,7);g.fill()}
    else{g.fillStyle=c;M.hang==='heart'?HEART(g,x,y+22*w,14*w):SUIT(g,k%4,x,y+24*w,15*w)}g.globalAlpha=a}
  g.restore()}
function fall(g,W,H,t,p,layer,A){
  const kind=MOTIF[p.motif].fall,D=W*H/2073600,back=layer===0;g.save();
  const N=(n,f)=>{for(let i=0;i<Math.round(n*D);i++)f(i)};
  const pos=(i,s,v,z)=>[((H1(i+s)*(W+180)+t*v*z*.28+Math.sin(t*1.3+i)*22)%(W+180)+W+180)%(W+180)-90,(H1(i+s+.7)*(H+120)+t*v*z)%(H+120)-60];
  if(kind==='snow'){g.fillStyle='#fff';N(back?130:46,i=>{const z=H1(i+(back?10:400)),[x,y]=pos(i,back?10:400,back?95:190,.5+z*.8);g.globalAlpha=A*(.3+.6*H1(i+3));g.beginPath();g.arc(x,y,back?1.2+2.8*z*z:2+5*z*z,0,7);g.fill()});
    if(!back)N(9,i=>{const [x,y]=pos(i,900,330,.8),r=14+20*H1(i+902),G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'rgba(255,255,255,.8)');G.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=A*.35;g.fillStyle=G;g.beginPath();g.arc(x,y,r,0,7);g.fill()})}
  else if(kind==='cards'||kind==='hearts'){N(back?16:7,i=>{const s=back?50:700,z=.7+.6*H1(i+s+2),[x,y]=pos(i,s,back?70:150,z);if(!back&&(Math.abs(x/W-.5)<.13||y>H*.5))return;g.save();g.globalAlpha=A*(back?.55:.95);g.translate(x,y);g.rotate(t*(H1(i+s)-.5)*1.6+i);g.scale(Math.cos(t*1.7*z+i)*.85+.12,1);if(kind==='cards')CARD(g,i%4,(back?20:34)*z);else{g.fillStyle=i%3?'#ff2d55':'#b3001f';HEART(g,0,0,(back?11:20)*z)}g.restore()})}
  else if(kind==='bats'){N(back?11:3,i=>{const v=60+90*H1(i+31),x=((H1(i+30)*(W+300)+t*v*(i%2?1:-1))%(W+300)+W+300)%(W+300)-150,y=H*(.06+.34*H1(i+32))+Math.sin(t*2+i)*18;g.save();g.globalAlpha=A*(back?.8:.95);g.fillStyle='#050208';g.translate(x,y);BAT(g,(back?20:34)*(.7+.6*H1(i+33)),.35+.45*Math.sin(t*11+i*2));g.restore()})}
  if(!back||kind==='dust'){g.globalCompositeOperation='lighter';const c=p.motif==='festive'||kind==='embers'?'#ff8a3c':shade(p.c1,1.45);N(kind==='embers'?90:46,k=>{const v=60+H1(k+70)*130,y=H+20-((H1(k+71)*(H+120)+t*v)%(H+120)),x=H1(k+72)*W+Math.sin(t*2+k)*26;g.globalAlpha=A*(.3+.6*H1(k+73))*cl(y/(H*.65));g.fillStyle=c;g.beginPath();g.arc(x,y,1.2+H1(k+74)*2.4,0,7);g.fill()})}
  g.restore()}
function burst(g,t,a,x0,y0,n,sp,seed,kind){const u=t-a;if(u<0||u>1.8)return;for(let i=0;i<n;i++){const th=H1(i+seed)*6.283,v=sp*(.25+H1(i+seed+.4)),k=(1-Math.exp(-u*2.4))/2.4,x=x0+Math.cos(th)*v*k,y=y0+Math.sin(th)*v*k*.8+520*u*u;g.save();g.globalAlpha=cl(1.6-u*1.1);g.translate(x,y);
  if(kind){const R=6+H1(i+seed+.6)*24;g.rotate(th+u*9*(H1(i)-.5));g.scale(1,Math.cos(u*11+i)*.8+.2);if(kind==='cards'&&i%2)CARD(g,i%4,R*1.3+6);else if(kind==='hearts'){g.fillStyle=['#ff2d55','#b3001f','#fff'][i%3];HEART(g,0,0,R*.8)}else{g.fillStyle=kind==='bauble'?['#e3141d','#ff5a4d','#ffc94a','#fff','#8a0008'][i%5]:kind.c?[kind.c,shade(kind.c,.6),'#fff',shade(kind.c,1.5),'#ddd'][i%5]:'#fff';g.beginPath();g.moveTo(-R,-R*.4);g.lineTo(R*.8,-R*.7);g.lineTo(R*.3,R);g.fill()}}
  else{const L=v*Math.exp(-u*2.4)*.035+3;g.rotate(th);g.strokeStyle='#ffd9a0';g.lineWidth=3;g.beginPath();g.moveTo(-L,0);g.lineTo(L,0);g.stroke()}g.restore()}}
function cracks(g,t,a,x0,y0,c){const u=t-a;if(u<0||u>1.1)return;g.save();g.globalAlpha=cl(1.1-u);for(const [st,lw] of[[c,12],['#fff',4.5]]){g.strokeStyle=st;for(let i=0;i<15;i++){let th=i/15*6.283+H1(i)*.3,x=x0,y=y0;g.lineWidth=lw;g.beginPath();g.moveTo(x,y);const n=2+Math.floor(H1(i+5)*7*cl(u*14));for(let j=0;j<n;j++){th+=(H1(i*9+j)-.5)*.7;const l=50+H1(i*7+j)*110;x+=Math.cos(th)*l;y+=Math.sin(th)*l;g.lineTo(x,y)}g.globalAlpha=cl(1.1-u)*(lw>9?.45:1);g.stroke()}}g.restore()}

// ---------- backgrounds
const cache=new Map();let cacheOrder=[];
function memo(k,f){if(cache.has(k))return cache.get(k);const v=f();cache.set(k,v);cacheOrder.push(k);while(cacheOrder.length>14)cache.delete(cacheOrder.shift());return v}
let noiseC;function noise(){if(noiseC)return noiseC;const n=mk(960,960),g=n.getContext('2d');[[10,.95],[22,.6],[50,.35],[110,.2]].forEach(([k,a],i)=>{const c=mk(k,k),q=c.getContext('2d'),d=q.createImageData(k,k);for(let j=0;j<k*k;j++){d.data[j*4]=d.data[j*4+1]=d.data[j*4+2]=255;d.data[j*4+3]=Math.max(0,H1(j+i*999)*1.7-.75)*255*a}q.putImageData(d,0,0);g.imageSmoothingQuality='high';g.drawImage(c,0,0,960,960)});g.globalCompositeOperation='destination-in';const G=g.createLinearGradient(0,0,0,960);G.addColorStop(0,'#000');G.addColorStop(.6,'#000');G.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=G;g.fillRect(0,0,960,960);return noiseC=n}
function tint(src,col){const c=mk(src.width,src.height),g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c}
function rad(g,x,y,r,c,a,W,H,ky=1){g.save();g.translate(x,y);g.scale(1,ky);const G=g.createRadialGradient(0,0,0,0,0,r);G.addColorStop(0,al(c,a));G.addColorStop(.5,al(c,a*.35));G.addColorStop(1,al(c,0));g.fillStyle=G;g.fillRect(-r,-r,2*r,2*r);g.restore()}
const skyOf=p=>p.city==='photo'&&p.cityImg&&IMG[p.cityImg]?(IMG[p.cityImg].sky||(IMG[p.cityImg].sky=skylineFromPhoto(IMG[p.cityImg]))):p.city==='Southampton'&&IMG.soton_m?{m:IMG.soton_m,w:IMG.soton_w,h:IMG.soton_m.height}:skyline(p.city||'City');
function placeSky(g,F,layer,s){const w=Math.max(F.W,1920*F.sky*(F.W>1200?1:.92)),k=w/layer.width;g.drawImage(layer,(F.W-w)/2,F.hz-s.h*k,w,s.h*k);return k}
const INK=p=>({c:p.c1,top:shade(p.c1,.24),bot:shade(p.c1,.05),core:shade(p.c1,1.4)});
const BG={
 city(g,F,p){const{W,H,hz}=F,k=INK(p),G=g.createLinearGradient(0,0,0,H);G.addColorStop(0,k.top);G.addColorStop(.62,shade(p.c1,.17));G.addColorStop(1,k.bot);g.fillStyle=G;g.fillRect(0,0,W,H);
  g.globalCompositeOperation='screen';for(const x of F.cx)rad(g,W*x,hz*.62,Math.max(W*.36,480),p.c1,.62,W,H,.9);rad(g,W/2,hz*.55,W*.24,k.core,.35,W,H,1.4);
  const n=memo('sm'+p.c1,()=>tint(noise(),shade(p.c1,1.1)));{const z=Math.max(W*1.15,hz*1.5);g.globalAlpha=.5;g.drawImage(n,(W-z)/2,hz*1.12-z,z,z);g.globalAlpha=.34;g.save();g.translate(W,0);g.scale(-1,1);g.drawImage(n,-W*.3,hz*1.2-z*1.35,z*1.35,z*1.35);g.restore()}g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const s=skyOf(p),sil=tint(s.m,shade(p.c1,.075)),edge=tint(s.m,k.core);g.globalAlpha=.55;g.save();g.translate(0,-3);placeSky(g,F,edge,s);g.restore();g.globalAlpha=.96;placeSky(g,F,sil,s);g.globalAlpha=1;
  g.fillStyle=shade(p.c1,.07);g.fillRect(0,hz-1,W,H-hz+1);
  g.globalCompositeOperation='screen';const wl=tint(s.w,shade(p.c1,1.55));g.globalAlpha=p.city==='Southampton'?.6:.95;placeSky(g,F,wl,s);
  g.save();g.globalAlpha=.13;g.translate(0,2*hz);g.scale(1,-1);placeSky(g,F,wl,s);g.restore();
  g.globalAlpha=1;
  const ly=F.top[0]+F.top[1]+64;for(const [x,d] of[[W*.177,1],[W*.823,-1]]){for(const o of[-.2,0,.2]){g.save();g.translate(x,ly);g.rotate(-d*.38+o);const B=g.createLinearGradient(0,0,0,H*.75);B.addColorStop(0,'rgba(255,235,228,.17)');B.addColorStop(1,'rgba(255,235,228,0)');g.fillStyle=B;g.beginPath();g.moveTo(-10,0);g.lineTo(10,0);g.lineTo(90,H*.75);g.lineTo(-90,H*.75);g.fill();g.restore()}rad(g,x,ly,170,'#fff6f2',.55);rad(g,x,ly,46,'#ffffff',1)}
  g.globalCompositeOperation='source-over';vig(g,W,H,.62)},
 split(g,F,p){const{W,H,hz}=F,a=p.c1,b=p.c2,sl=W*.09;
  const side=(c,L)=>{g.save();g.beginPath();if(L){g.moveTo(0,0);g.lineTo(W/2+sl,0);g.lineTo(W/2-sl,H);g.lineTo(0,H)}else{g.moveTo(W,0);g.lineTo(W/2+sl,0);g.lineTo(W/2-sl,H);g.lineTo(W,H)}g.clip();const G=g.createLinearGradient(L?0:W,0,W/2,H);G.addColorStop(0,shade(c,.95));G.addColorStop(.55,shade(c,.5));G.addColorStop(1,shade(c,.12));g.fillStyle=G;g.fillRect(0,0,W,H);
    const cx=W*F.cx[L?0:1],cy=hz*.55;g.globalCompositeOperation='screen';for(let i=0;i<30;i++){if(i%2)continue;const t=i/30*6.283;g.fillStyle=al(shade(c,1.25),.17);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(t)*2400,cy+Math.sin(t)*2400);g.lineTo(cx+Math.cos(t+.105)*2400,cy+Math.sin(t+.105)*2400);g.fill()}rad(g,cx,cy,Math.max(W*.3,430),shade(c,1.5),.6);g.globalCompositeOperation='source-over';
    const s=skyOf(p);g.globalAlpha=.8;placeSky(g,F,tint(s.m,shade(c,.13)),s);g.globalAlpha=1;g.fillStyle=shade(c,.13);g.fillRect(0,hz-1,W,H);g.globalCompositeOperation='screen';g.globalAlpha=.35;placeSky(g,F,tint(s.w,shade(c,1.5)),s);g.restore()};
  side(a,true);side(b,false);if(a===b){vig(g,W,H,.5);return}
  // lightning divider
  g.save();g.globalCompositeOperation='screen';for(const [lw,c,o] of[[60,'#ffffff',.08],[26,'#ffffff',.2],[7,'#ffffff',1]]){g.strokeStyle=al(c,o);g.lineWidth=lw;g.lineJoin='miter';g.beginPath();for(let i=0;i<=11;i++){const q=i/11;g.lineTo(W/2+sl-2*sl*q+(i%2?-1:1)*(12+H1(i)*24)*(i>0&&i<11),H*q)}g.stroke()}g.restore();vig(g,W,H,.5)},
 punk(g,F,p){const{W,H,hz}=F,c=p.c1;g.fillStyle=c;g.fillRect(0,0,W,H);
  // halftone sun behind the fighters
  const st=22;g.fillStyle='#0b0b0b';for(let y=0,r=0;y<H+st;y+=st*.86,r++)for(let x=(r%2)*st/2;x<W+st;x+=st){const d=Math.hypot(x-W/2,(y-hz*.55)*1.1)/Math.max(W*.62,hz*.8),q=cl(d*1.25-.42)*st*.72;if(q>.6){g.beginPath();g.arc(x,y,q,0,7);g.fill()}}
  // torn posters
  const torn=(x,y,w,h,r,col,sd)=>{g.save();g.translate(x,y);g.rotate(r);g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=14;g.shadowOffsetY=7;tear(g,-w/2,-h/2,w,h,'#fff',sd,11);g.shadowColor='transparent';tear(g,-w/2+7,-h/2+7,w-14,h-14,col,sd+5,9);g.restore()};
  torn(W*.12,hz*.42,W*.36,hz*.62,-.09,'#efe9dc',3);torn(W*.9,hz*.38,W*.34,hz*.66,.08,'#17171a',9);torn(W*.52,hz*.36,W*.3,hz*.5,-.03,shade(c,.6),15);
  g.save();g.globalAlpha=.2;g.fillStyle='#111';g.font=`46px Elite, monospace`;for(let i=0;i<9;i++){g.save();g.translate(W*.02,hz*.17+i*52);g.rotate(-.09);g.fillText('REVOLT  RIOT  RUCKUS  RING  '.slice(i*3%14),0,0);g.restore()}g.restore();
  const s=skyOf(p);g.save();g.translate(0,6);placeSky(g,F,tint(s.m,'#ffffff'),s);g.translate(0,8);placeSky(g,F,tint(s.m,'#0c0c0d'),s);g.globalAlpha=.9;placeSky(g,F,tint(s.w,c),s);g.restore();g.fillStyle='#0c0c0d';g.fillRect(0,hz+12,W,H);
  for(let i=0;i<130;i++){const a=H1(i)*6.283,r=H1(i+.5)**2*260;g.fillStyle=i%3?'#0b0b0b':'#f4efe4';g.beginPath();g.arc(W*(i%2?.06:.95)+Math.cos(a)*r,hz*(i%2?.12:.85)+Math.sin(a)*r,1+H1(i+.2)**4*17,0,7);g.fill()}
  // photocopy grit
  const N=memo('grit',()=>{const n=mk(512,512),q=n.getContext('2d'),d=q.createImageData(512,512);for(let j=0;j<262144;j++){const v=Math.random();d.data[j*4]=d.data[j*4+1]=d.data[j*4+2]=v>.5?255:0;d.data[j*4+3]=v>.985||v<.02?120:v*16}q.putImageData(d,0,0);return n});g.fillStyle=g.createPattern(N,'repeat');g.fillRect(0,0,W,H)}};
function vig(g,W,H,a){const G=g.createRadialGradient(W/2,H*.44,Math.min(W,H)*.35,W/2,H*.44,Math.hypot(W,H)*.6);G.addColorStop(0,'rgba(0,0,0,0)');G.addColorStop(1,`rgba(0,0,0,${a})`);g.fillStyle=G;g.fillRect(0,0,W,H)}
function tear(g,x,y,w,h,col,sd,j=8){g.fillStyle=col;g.beginPath();const st=16;let k=0;for(let a=0;a<=w;a+=st)g.lineTo(x+a,y+H1(sd+k++)*j);for(let a=0;a<=h;a+=st)g.lineTo(x+w-H1(sd+k++)*j,y+a);for(let a=w;a>=0;a-=st)g.lineTo(x+a,y+h-H1(sd+k++)*j);for(let a=h;a>=0;a-=st)g.lineTo(x+H1(sd+k++)*j,y+a);g.fill()}

// ---------- fighters
function placeholder(i){return memo('ph'+i,()=>{const c=mk(760,900),g=c.getContext('2d');g.fillStyle='#17171c';g.beginPath();g.ellipse(380,170,92,122,0,0,7);g.fill();g.beginPath();g.moveTo(330,250);g.lineTo(430,250);g.bezierCurveTo(445,315,600,315,650,400);g.bezierCurveTo(720,520,730,700,690,900);g.lineTo(585,900);g.lineTo(590,620);g.bezierCurveTo(560,720,545,800,540,900);g.lineTo(220,900);g.bezierCurveTo(215,800,200,720,170,620);g.lineTo(175,900);g.lineTo(70,900);g.bezierCurveTo(30,700,40,520,110,400);g.bezierCurveTo(160,315,315,315,330,250);g.fill();g.fillStyle='#fff';g.font='900 54px BC, sans-serif';g.textAlign='center';g.fillText('ADD PHOTO',380,560);return c})}
function sprite(f,i,F,p,hh){ // fighter at drawing size with the look's edge treatment
  const src=(f.img&&IMG[f.img])||placeholder(i),k=(F.W>1200?Math.min(hh/src.height,F.fw/src.width*1.02):Math.min(hh*.9/src.height,Math.sqrt(hh*.9/src.height*F.fw*1.1/src.width)))*f.s,w=src.width*k,h=src.height*k,pad=70,col=p.look==='split'&&i?p.c2:p.c1;
  return memo(['sp',f.img,F.W,F.H,Math.round(w),Math.round(h),f.flip,p.look,col].join(),()=>{const c=mk(w+pad*2,h+pad*2),g=c.getContext('2d'),b=mk(w+pad*2,h+pad*2),q=b.getContext('2d');q.imageSmoothingQuality='high';q.translate(f.flip?w+pad*2:0,0);q.scale(f.flip?-1:1,1);q.drawImage(src,pad,pad,w,h);
    if(p.look==='punk'){const o=tint(b,'#fff'),s=tint(b,'#0a0a0a');g.globalAlpha=.9;for(let a=0;a<12;a++)g.drawImage(s,16+Math.cos(a/12*6.283)*11,14+Math.sin(a/12*6.283)*11);g.globalAlpha=1;for(let a=0;a<28;a++)g.drawImage(o,Math.cos(a/28*6.283)*11,Math.sin(a/28*6.283)*11);g.drawImage(b,0,0)}
    else{g.save();g.shadowColor=al(shade(col,1.15),.95);g.shadowBlur=34;g.drawImage(b,0,0);g.shadowBlur=9;g.shadowColor=shade(col,1.45);g.drawImage(b,0,0);g.restore();
      g.globalCompositeOperation='source-atop';const G=g.createLinearGradient(0,pad,0,pad+h);G.addColorStop(.45,al(shade(col,.1),0));G.addColorStop(1,al(shade(col,.1),.55));g.fillStyle=G;g.fillRect(0,0,c.width,c.height);
      g.globalCompositeOperation='destination-out';const D=g.createLinearGradient(0,pad+h*.8,0,pad+h);D.addColorStop(0,'rgba(0,0,0,0)');D.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=D;g.fillRect(0,pad+h*.8,c.width,h*.2+pad)}
    return{c,w,h,pad}})}
function fighter(g,F,p,i,o={}){const f=i?p.b:p.a,hh=(o.h||F.base-(F.top[0]+F.top[1]+(F.W>1200?30:46))),s=sprite(f,i,F,p,hh),base=(o.base||F.base)+f.y*F.H,cx=(o.cx!==undefined?o.cx:F.W*F.cx[i])+f.x*F.W,sc=o.sc||1;
  const X=cx-s.w/2-s.pad,Y=base-s.h-s.pad;const one=(dx,a)=>{g.save();g.globalAlpha=a;g.translate(cx+(o.dx||0)+dx,base-s.h*.5+(o.dy||0));g.scale(sc,sc);g.drawImage(s.c,-s.w/2-s.pad,-s.h*.5-s.pad);g.restore()};
  const b=o.blur||0;if(b>4){for(let k=-3;k<=3;k++)one(k*b*.8,.24)}else one(0,o.a===undefined?1:o.a)}

// ---------- lettering
function fit(g,s,size,font,maxW){g.font=font.replace('$',size);const w=g.measureText(s).width;if(maxW&&w>maxW){size=size*maxW/w;g.font=font.replace('$',size)}return size}
const BC='900 $px BC, "Arial Narrow", sans-serif',FN={script:'$px KS, cursive',block:'$px Anton, Impact, sans-serif',marker:'$px Marker, cursive'};
function glow(g,s,x,y,c,k=1){g.fillStyle='#fff';g.save();g.fillStyle=shade(c,.5);g.fillText(s,x,y+4);g.shadowColor=al(c,.9);g.shadowBlur=42*k;g.fillStyle='#fff';g.fillText(s,x,y);g.shadowBlur=16*k;g.fillText(s,x,y);g.restore();g.fillText(s,x,y)}
const at=(g,x,y,o,fn)=>{if(o.a<=.003)return;g.save();g.globalAlpha=cl(o.a===undefined?1:o.a);g.translate(x+(o.dx||0),y+(o.dy||0));if(o.r)g.rotate(o.r);if(o.s&&o.s!==1)g.scale(o.s,o.s);fn();g.restore()};
const infoParts=p=>[p.date,p.venue,p.web].filter(Boolean);
const EL={
 bars(g,F,p,b){if(b<=0)return;const{W}=F,punk=p.look==='punk',[ty,th]=F.top,[by,bh]=F.bot,off=1-b,logo=IMG[p.logoImg]||(p.promo==='revpro'?IMG.revpro:null);g.save();g.globalAlpha=cl(b*3);g.textBaseline='middle';
  for(const [y,h,d,btm] of[[ty,th,-1],[by,bh,1,1]]){g.save();g.translate(0,d*off*(h+24));if(punk){g.fillStyle='#0b0b0b';tear(g,-10,y-(btm?0:12),W+20,h+(btm?14:12),'#0b0b0b',btm?77:51,9)}else{const G=g.createLinearGradient(0,y,0,y+h);G.addColorStop(0,btm?'#0d0d0f':shade(p.c1,.08));G.addColorStop(1,btm?'#000':shade(p.c1,.2));g.shadowColor=al(p.c1,.6);g.shadowBlur=28;g.fillStyle=G;g.fillRect(0,y,W,h);g.shadowBlur=0;g.fillStyle=p.look==='split'&&btm?p.c2:p.c1;g.fillRect(0,btm?y:y+h-3,W,3)}
   const sb=p.sb&&IMG.sb&&!btm?34*(W>1200?1:.86):0,sw=sb?IMG.sb.width/IMG.sb.height*sb:0;if(sb)g.drawImage(IMG.sb,W-sw-(W>1200?40:22),y+(h-sb)/2,sw,sb);
   const wide=W>1200,cy=y+h/2+2,txt=btm?p.web2:p.top,maxA=W-(sw?2*(sw+(wide?60:36)):wide?120:50);let lh=logo?h*(btm?.36:.58):0,lw=logo?logo.width/logo.height*lh:0,size=btm?(wide?36:32):(wide?46:34),gap=lw&&txt?h*.3:0;
   if(lw>maxA*.42){lh*=maxA*.42/lw;lw=maxA*.42}const T=(txt||'').toUpperCase(),T2=btm?(txt||''):T;g.textAlign='left';size=fit(g,T2,size,BC,maxA-lw-gap);const extra=btm&&wide&&p.promo==='revpro'?['iPhone','Apple TV','Android','Android TV','Roku','Fire TV']:[];
   const tw=g.measureText(T2).width;let ew=0;g.font='600 30px BC';extra.forEach(e=>ew+=g.measureText(e).width+70);let x=(W-(lw+gap+tw+ew))/2;if(logo){g.drawImage(logo,x,cy-lh/2-2,lw,lh);x+=lw+gap}g.fillStyle='#fff';g.font=BC.replace('$',size);g.fillText(T2,x,cy);x+=tw;g.font='600 30px BC';extra.forEach(e=>{g.fillStyle='#3a3a3e';g.fillRect(x+34,cy-23,2,44);g.fillStyle='#e8e8e8';g.fillText(e,x+70,cy);x+=g.measureText(e).width+70});g.restore()}g.restore()},
 kick(g,F,p,o={}){if(!p.kick)return;const[y0,s]=F.kick,T=p.kick.toUpperCase(),y=y0-(p.look==='punk'?s*.75:p.tstyle==='script'?0:s*.62);at(g,F.W/2,y,o,()=>{g.textAlign='center';g.textBaseline='middle';if(p.look==='punk'){const z=fit(g,T,s,'$px Elite, monospace',F.W*.6),w=g.measureText(T).width+44;g.rotate(-.015);tear(g,-w/2,-z*.72,w,z*1.4,'#f4efe4',21,5);g.fillStyle='#111';g.fillText(T,0,3);return}
   fit(g,T,s,BC,F.W*.62);const w=g.measureText(T).width/2+26;g.shadowColor='#000';g.shadowBlur=12;g.fillStyle='#fff';g.fillText(T,0,0);g.shadowBlur=0;for(const d of[-1,1]){const G=g.createLinearGradient(d*w,0,d*(w+130),0);G.addColorStop(0,'#fff');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G;g.fillRect(d>0?w:-w-130,-1,130,2)}})},
 title(g,F,p,o={}){if(!p.title)return;const[y,s]=F.title,st=p.look==='punk'?'marker':p.tstyle,T=st==='script'?p.title:p.title.toUpperCase();at(g,F.W/2,y,o,()=>{g.textAlign='center';g.textBaseline='middle';const z=fit(g,T,st==='script'?s:st==='block'?s*.98:s*.9,FN[st],F.W*(p.look==='punk'?.8:.88));
   if(p.look==='punk'){const w=g.measureText(T).width+90;g.rotate(-.022);g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=14;g.shadowOffsetY=6;tear(g,-w/2,-z*.72,w,z*1.42,'#f4efe4',33,12);g.restore();tear(g,-w/2+8,-z*.64,w-16,z*1.26,'#0b0b0b',37,10);g.fillStyle=p.c1;g.fillText(T,5,7);g.fillStyle='#fff';g.fillText(T,0,2)}
   else glow(g,T,0,0,p.c1,o.g||1)})},
 name(g,F,p,i,o={}){const f=i?p.b:p.a,[y,s,mw]=F.name,x=F.W*(F.W>1200?F.cx[i]:i?.765:.235),T=(f.name||(i?'Fighter two':'Fighter one')).toUpperCase(),c=p.look==='split'&&i?p.c2:p.c1;at(g,x,y,o,()=>{g.textAlign='center';g.textBaseline='middle';if(p.look==='punk'){const z=fit(g,T,s*.86,FN.block,mw*.94),w=g.measureText(T).width+46;g.rotate(i?.025:-.025);g.save();g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=10;g.shadowOffsetY=5;tear(g,-w/2,-z*.72,w,z*1.42,i?p.c1:'#f4efe4',i*9+61,6);g.restore();g.fillStyle=i&&!LIGHT(p.c1)?'#fff':'#0b0b0b';g.fillText(T,0,3);return}
   fit(g,T,s,BC,p.look==='split'&&F.W<1200?mw*.86:mw);if(p.look==='split'){const w=g.measureText(T).width+70,h=s*1.12;g.save();g.transform(1,0,-.16,1,0,0);g.fillStyle='rgba(0,0,0,.72)';g.fillRect(-w/2,-h/2,w,h);g.fillStyle=c;g.fillRect(i?w/2-10:-w/2,-h/2,10,h);g.restore();g.fillStyle='#fff';g.fillText(T,0,4)}else glow(g,T,0,4,c,.6)})},
 vs(g,F,p,o={}){const s=F.vs*.95,y=F.name[0];at(g,F.W/2,y,o,()=>{g.textAlign='center';g.textBaseline='middle';if(p.look==='punk'){g.fillStyle=p.c1;g.beginPath();for(let k=0;k<22;k++){const r=(k%2?.62:1)*s*(.95+.2*H1(k)),a=k/22*6.283;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();g.fillStyle=LIGHT(p.c1)?'#000':'#fff';g.font=FN.marker.replace('$',s*.75);g.rotate(-.12);g.fillText('VS',0,3);return}
   g.save();g.rotate(Math.PI/4);g.shadowColor=al(p.c1,.95);g.shadowBlur=28;const G=g.createLinearGradient(-s/2,-s/2,s/2,s/2);if(p.look==='split'){G.addColorStop(0,p.c1);G.addColorStop(.49,p.c1);G.addColorStop(.51,p.c2);G.addColorStop(1,p.c2)}else{G.addColorStop(0,shade(p.c1,1.18));G.addColorStop(1,shade(p.c1,.6))}g.fillStyle=G;g.fillRect(-s/2,-s/2,s,s);g.shadowBlur=0;g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(-s/2,-s/2,s,s);g.restore();g.font=BC.replace('$',s*.62);g.fillStyle='#fff';g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=8;g.fillText('VS',0,3)})},
 info(g,F,p,o={}){const{W}=F,L=infoParts(p);if(!L.length)return;const rows=F.info.length===1?[L]:[[L[0]],L.slice(1,2)].filter(r=>r[0]);if(p.look!=='punk'){const r=o.w===undefined?1:o.w,x=W*.13,w=W*.74*r,G=g.createLinearGradient(x,0,W-x,0),c2=p.look==='split'?p.c2:p.c1;G.addColorStop(0,al(p.c1,0));G.addColorStop(.2,p.c1);G.addColorStop(.5,'#fff');G.addColorStop(.8,c2);G.addColorStop(1,al(c2,0));g.fillStyle=G;g.fillRect(W/2-w/2,F.rule,w,2)}
  rows.forEach((r,j)=>{const[y,s]=F.info[j];at(g,W/2,y,o,()=>{const sep=s*1.1,T=r.map(v=>v.toUpperCase());g.textAlign='left';g.textBaseline='middle';const font=p.look==='punk'?'$px Elite, monospace':BC;let z=p.look==='punk'?s*.9:s;const wd=()=>{g.font=font.replace('$',z);return T.reduce((a,v)=>a+g.measureText(v).width,0)+(T.length-1)*sep};if(wd()>W*.92)z*=W*.92/wd();const w=wd();if(p.look==='punk')tear(g,-w/2-22,-z*.75,w+44,z*1.45,'#f4efe4',81+j*7,5);let x=-w/2;g.shadowColor=p.look==='punk'?'transparent':'#000';g.shadowBlur=10;T.forEach((v,q)=>{g.fillStyle=p.look==='punk'?'#111':'#fff';g.fillText(v,x,2);x+=g.measureText(v).width;if(q<T.length-1){g.fillStyle=p.c1;g.fillRect(x+sep/2-3,-z*.36,6,z*.72);x+=sep}})})})}};
function lower(g,F,p,a=1){if(p.look==='punk')return;const y=F.hz-F.H*.12,c=p.look==='split'?'#050507':shade(p.c1,.05),G=g.createLinearGradient(0,y,0,F.H);G.addColorStop(0,al(c,0));G.addColorStop(.36,al(c,.68));G.addColorStop(1,al(c,.88));g.globalAlpha=a;g.fillStyle=G;g.fillRect(0,y,F.W,F.H-y);g.globalAlpha=1}
// A promotion's own artwork behind the fighters: 'mood' takes its light and colour, 'photo' shows the picture itself.
function backdrop(g,F,p){const im=IMG[p.bgImg];if(!im)return;const {W,H}=F,k=Math.max(W/im.width,H/im.height),w=im.width*k,h=im.height*k;g.save();g.imageSmoothingQuality='high';
  if(p.bgMode==='photo'){g.drawImage(im,(W-w)/2,(H-h)/2,w,h);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,0,W,H);vig(g,W,H,.6);lower(g,F,p)}
  else{let s=im;for(const n of[160,40,12]){const c=mk(n,Math.max(6,Math.round(n*H/W))),q=c.getContext('2d');q.imageSmoothingQuality='high';if(s===im)q.drawImage(im,(im.width-W/k)/2,(im.height-H/k)/2,W/k,H/k,0,0,c.width,c.height);else q.drawImage(s,0,0,c.width,c.height);s=c}let b=s;for(const n of[60,300]){const c=mk(n,Math.round(n*H/W)),q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(b,0,0,c.width,c.height);b=c}
    g.globalCompositeOperation='color';g.globalAlpha=p.look==='punk'?.35:.6;g.drawImage(b,0,0,W,H);g.globalCompositeOperation='overlay';g.globalAlpha=p.look==='punk'?.25:.55;g.drawImage(b,0,0,W,H)}
  g.restore()}
const bgOf=(F,p)=>memo(['bg',p.look,p.c1,p.c2,p.city,p.cityImg,p.bgImg,p.bgMode,F.W,F.H].join(),()=>{const c=mk(F.W,F.H),g=c.getContext('2d');BG[p.look](g,F,p);if(p.bgImg)backdrop(g,F,p);return c});
const lay=(fmt,p)=>FORMATS[fmt];
const wirePos=F=>[F.top[0]+F.top[1]+(F.W>1200?30:26),F.W>1200?62:44,F.W>1200?1:.8];

function match(g,F,p,t){g.drawImage(bgOf(F,p),0,0);fall(g,F.W,F.H,t,p,0,.75);if(p.wire&&p.look!=='punk'){const[y,s,w]=wirePos(F);wire(g,F.W,F.H,y,s,1,t,1,2,w,p,.5)}
  fighter(g,F,p,0);fighter(g,F,p,1);lower(g,F,p);EL.kick(g,F,p);EL.title(g,F,p);EL.name(g,F,p,0);EL.name(g,F,p,1);EL.vs(g,F,p);EL.info(g,F,p);EL.bars(g,F,p,1);fall(g,F.W,F.H,t,p,1,.7)}
function outline(g,F,s,y,size,c,dx=0,a=1){g.save();g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';fit(g,s,size,BC,F.W*1.25);g.strokeStyle=al(shade(c,1.3),.6);g.lineWidth=4;g.strokeText(s,F.W/2+dx,y);g.restore()}
function solo(g,F,p,i,t,mode){const f=i?p.b:p.a,o=i?p.a:p.b,c=p.look==='split'&&i?p.c2:p.c1,q=p.look==='split'?{...p,c1:c,c2:c}:p,{W,H}=F,wide=W>1200;g.drawImage(bgOf(F,q),0,0);g.fillStyle='rgba(0,0,0,.25)';if(p.look!=='punk')g.fillRect(0,0,W,H);fall(g,W,H,t,p,0,.75);
  const nm=(f.name||'Fighter').toUpperCase(),big=wide?1:.62;if(p.look!=='punk')for(let k=0;k<(wide?2:4);k++)outline(g,F,nm.split(' ').slice(k%2?-1:0,k%2?undefined:1)[0],F.top[0]+F.top[1]+(wide?190:150)+k*(wide?300:210),wide?430:260,c);
  fighter(g,F,q,i,{cx:W*(wide?.71:.5),base:F.base+H*(wide?.17:.03),h:(F.base-F.top[0]-F.top[1]-40)*(wide?1.27:1.06)});lower(g,F,q);
  const kick=mode==='win'?'Winner':f.line||(p.type||'In action'),al0=wide?'left':'center',x=wide?W*.055:W/2,y0=F.title[0]+(wide?-50:6);
  const S={...F,kick:[y0-(wide?118:112),wide?52:44],title:[y0+(wide?20:14),wide?170:150]};g.save();if(wide){// lettering sits left, fighter right
    g.translate(-W*.215,0)}const pt={...q,kick:'',title:nm,tstyle:'block'};EL.title(g,{...S,W:W},{...pt},{a:1});g.restore();
  g.save();g.textAlign='center';g.textBaseline='middle';const cx=wide?W*.285:W/2;g.fillStyle=c;const K=kick.toUpperCase();const z=fit(g,K,S.kick[1],BC,W*.42),kw=g.measureText(K).width+44;g.save();g.translate(cx,S.kick[0]-(p.look==='punk'?22:0));if(p.look==='punk')tear(g,-kw/2,-z*.7,kw,z*1.35,p.c1,91,5);else{g.transform(1,0,-.16,1,0,0);g.fillRect(-kw/2,-z*.66,kw,z*1.3);}g.restore();g.fillStyle=LIGHT(c)?'#0b0b0b':'#fff';g.fillText(K,cx,S.kick[0]-(p.look==='punk'?20:-2));
  g.font=BC.replace('$',wide?58:52);const V=mode==='win'?'def. '+(o.name||'opponent'):'vs '+(o.name||'opponent');fit(g,V.toUpperCase(),wide?58:52,BC,W*.7);g.fillStyle='#fff';g.shadowColor='#000';g.shadowBlur=14;g.fillText(V.toUpperCase(),cx,F.name[0]+(wide?-34:24));g.restore();
  EL.info(g,F,q);EL.bars(g,F,q,1);fall(g,W,H,t,p,1,.45)}
function still(g,fmt,p,kind){const F=FORMATS[fmt];g.save();if(kind==='a')solo(g,F,p,0,26);else if(kind==='b')solo(g,F,p,1,27);else if(kind==='win')solo(g,F,p,p.win,28,'win');else if(kind==='day')match(g,F,{...p,kick:p.title||p.top,title:p.day||'Tonight',tstyle:'block'},31);else match(g,F,p,25);g.restore()}

// ---------- the video intro. Beats are counted from the music, so every cut lands on it
const T0=.12;
function cues(bpm){const B=60/bpm,b=k=>T0+k*B;return{B,b,card1:b(0),card2:b(2),city:b(4),a:b(6)-.2,b_:b(8)-.2,face:b(10)-.22,vs:b(12)-.16,title:b(14)-.14,n:b(14.5)-.12,info:b(14.75)-.1,bars:b(15)-.12,end:b(15)+4.2,solo:2*B}}
function frame(g,fmt,p,t){const F=FORMATS[fmt],{W,H}=F,C=cues(p.bpm),u=W/1920,wide=W>1200,k=wide?1:.72,M=MOTIF[p.motif],shard=M.shard==='glass'?{c:p.c1}:M.shard,soft=p.soft?.35:1;
  const bk=(t-T0)/C.B,pulse=bk>=0&&bk<15?Math.exp(-(bk%2)*C.B*6):bk>=15?Math.exp(-(bk-15)*C.B*2.2):0;
  let sx=0,sy=0,sr=0;for(const [a,m] of[[C.card1,16],[C.card2,22],[C.city,14],[C.a+.2,20],[C.b_+.2,20],[C.face+.22,16],[C.vs+.16,34],[C.title+.14,22],[C.n+.12,12],[C.info+.1,12],[C.bars+.12,26]]){const q=t-a;if(q>=0&&q<.7){const e=m*k*Math.exp(-q*7);sx+=e*Math.sin(q*71+a);sy+=e*Math.cos(q*83+a*2);sr+=e*.0005*Math.sin(q*59)}}
  g.save();g.fillStyle='#000';g.fillRect(0,0,W,H);g.save();const cs=1+(Math.abs(sx)+Math.abs(sy))*.0014+Math.abs(sr)*2;g.translate(W/2+sx,H/2+sy);g.rotate(sr);g.scale(cs,cs);g.translate(-W/2,-H/2);
  const city=t>=C.city,solo=t>=C.a&&t<C.face,s2=t>=C.b_,cy=wide?H/2:H*.45,vy=F.name[0];
  if(city){const fl=t<C.city+.5?(H1(Math.floor(t*14))>.4?1.35:.55):1+.22*pulse,pan=solo?(s2?-1:1)*(40+(t-(s2?C.b_:C.a))*22):0,z=t<C.face?1.32-.06*P(t,C.city,4):1.12-.1*out(P(t,C.face,1.2))+.02*P(t,C.vs,6);
    const B=bgOf(F,p.look==='split'&&solo?{...p,c1:s2?p.c2:p.c1,c2:s2?p.c2:p.c1}:p);g.save();g.translate(W/2+pan,H/2+(solo?40:0));g.scale(z,z);g.drawImage(B,-W/2,-H/2);if(fl>1){g.globalCompositeOperation='lighter';g.globalAlpha=cl(fl-1);g.drawImage(B,-W/2,-H/2)}g.restore();if(fl<1){g.fillStyle=`rgba(0,0,0,${1-fl})`;g.fillRect(0,0,W,H)}
    if(solo){g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,0,W,H);const f=s2?p.b:p.a,q=t-(s2?C.b_:C.a),d=s2?1:-1,ex=inn(P(t,(s2?C.b_:C.a)+C.solo-.18,.18));outline(g,F,(f.name||'').toUpperCase(),wide?430:cy*.8,wide?620:360,s2&&p.look==='split'?p.c2:p.c1,-d*(120-q*150)*u,.9*(1-ex))}}
  if(!city){if(t>=C.card1){const sec=t>=C.card2,a=sec?C.card2:C.card1,q=t-a,T=(sec?p.card2:p.card1||'').toUpperCase();if(p.wire){const w=wide?1.25:1;wire(g,W,H,cy-(wide?290:250),40*k,out(P(t,0,.3)),t,1,1,w,p,pulse);wire(g,W,H,cy+(wide?260:230),-40*k,out(P(t,.05,.35)),t,1,4,w,p,pulse)}
      if(T){g.save();g.translate(W/2,cy);const s=1+.9*Math.exp(-q*16)+q*.05;g.scale(s,s);g.rotate(sec?-.052:0);g.textAlign='center';g.textBaseline='middle';fit(g,T,wide?250:170,p.look==='punk'?FN.marker:BC,W*.84);if(sec){g.shadowColor=p.c1;g.shadowBlur=70;g.fillStyle=shade(p.c1,.35);g.fillText(T,0,8);g.shadowBlur=30;g.fillStyle=shade(p.c1,1.12);g.fillText(T,0,0)}else glow(g,T,0,0,p.c1,1.2);g.restore()}}}
  else if(!solo&&p.wire&&p.look!=='punk'){const[y,s,w]=wirePos(F);wire(g,W,H,y,s,t<C.face?1:out(P(t,C.face,.5)),t,1,2,w,p,pulse)}
  fall(g,W,H,t+20,p,0,city?.75:.4);
  for(const [i,dir,a] of[[0,-1,C.a],[1,1,C.b_]]){let q=t-a;if(t<C.face){if(q<0||t>=a+C.solo)continue;const e=out(P(t,a,.42)),ex=inn(P(t,a+C.solo-.18,.18));
      const qq=p.look==='split'?{...p}:p;fighter(g,F,qq,i,{cx:W/2,base:F.base+H*(wide?.16:.05),sc:(wide?1.3:1.22)+q*.035,dx:dir*W*.8*(1-e)+dir*(30-q*26)*u-dir*W*.9*ex,blur:(60*(1-e)+70*ex)*k})}
    else{const e=out(P(t,C.face,.3)),jolt=t>C.vs+.16?dir*14*Math.exp(-(t-C.vs-.16)*6):0;fighter(g,F,p,i,{dx:dir*W*.6*(1-e)+jolt,sc:1+.006*Math.sin((t-C.face)*1.9+dir)+.012*P(t,C.vs,6),blur:50*(1-e)*k})}}
  if(city)lower(g,F,p,solo?.8:P(t,C.face,.4));
  if(solo){const f=s2?p.b:p.a,a=s2?C.b_:C.a,q=t-a,d=s2?1:-1,ex=inn(P(t,a+C.solo-.18,.18));if(q>.18){g.save();g.translate(W/2-d*W*.9*(1-out(P(t,a+.18,.35)))+d*W*ex,wide?875:F.name[0]-40);g.transform(1,0,-.12,1,0,0);g.textAlign='center';g.textBaseline='middle';const T=(f.name||'Fighter').toUpperCase();fit(g,T,wide?250:180,p.look==='punk'?FN.marker:BC,W*.88);glow(g,T,0,0,s2&&p.look==='split'?p.c2:p.c1,1.2);g.restore()}}
  const slam=(a,d,s0,r=0)=>{const x=P(t,a,d);return{s:mix(s0,1,inn(x)),r:mix(r,0,x),a:x>0?cl(x*3):0}};
  if(t>=C.vs){const o=slam(C.vs,.16,7);if(t>C.vs+.3)o.s=1+.05*Math.pow(Math.max(0,Math.sin((t-C.vs)*3.6)),6);EL.vs(g,F,p,o)}
  if(t>=C.title){const o=slam(C.title,.14,3.2,-.087);o.g=1+Math.exp(-(t-C.title)*2);EL.title(g,F,p,o);const y=out(P(t,C.title+.14,.3));EL.kick(g,F,p,{a:y,dy:(1-y)*20})}
  if(t>=C.n){const e=out(P(t,C.n,.22));EL.name(g,F,p,0,{a:e,dx:-(1-e)*W*.47});EL.name(g,F,p,1,{a:e,dx:(1-e)*W*.47})}
  if(t>=C.info){const e=out(P(t,C.info,.22));EL.info(g,F,p,{a:e,dy:(1-e)*34,w:out(P(t,C.info,.3))})}
  EL.bars(g,F,p,out(P(t,C.bars,.2)));g.restore();
  // effects in front of everything
  fall(g,W,H,t+20,p,1,city?.8:.5);g.globalCompositeOperation='lighter';const sp=1700*k,yy=wide?880:F.name[0]-40;burst(g,t,C.a+.2,W*.47,yy,50,sp*.9,20);burst(g,t,C.b_+.2,W*.53,yy,50,sp*.9,60);burst(g,t,C.title+.14,W/2,F.title[0],60,sp,90);burst(g,t,C.bars+.12,60*u,F.bot[0],60,2300*k,300);burst(g,t,C.bars+.12,W-60*u,F.bot[0],60,2300*k,370);g.globalCompositeOperation='source-over';
  burst(g,t,C.card2,W/2,cy,60,2600*k,130,shard);cracks(g,t,C.vs+.16,W/2,vy,p.c1);burst(g,t,C.vs+.16,W/2,vy,110,2700*k,200,shard);
  const w=t-C.vs-.16;if(w>0&&w<.6){g.globalAlpha=(1-w/.6)*.8;g.strokeStyle=shade(p.c1,1.6);g.lineWidth=26*(1-w/.6)+1;g.beginPath();g.arc(W/2,vy,1500*out(w/.6),0,7);g.stroke();g.globalAlpha=1}
  let fl=0;for(const [a,m] of[[C.city,.75],[C.a+.2,.3],[C.b_+.2,.3],[C.vs+.16,.6],[C.bars+.12,.35]]){const q=t-a;if(q>=0)fl=Math.max(fl,m*Math.exp(-q*9))}fl*=soft;if(fl>.01){g.fillStyle=`rgba(255,255,255,${fl})`;g.fillRect(0,0,W,H)}
  const bl=Math.max(1-P(t,0,.1),P(t,C.end-.4,.35));if(bl>0){g.fillStyle=`rgba(0,0,0,${bl})`;g.fillRect(0,0,W,H)}g.restore()}
return{still,frame,cues,FORMATS,MOTIF,T0,mk,shade,clear:()=>{cache.clear();cacheOrder=[]}}
})();
