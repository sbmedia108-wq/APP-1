const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d);
const out=x=>1-Math.pow(1-x,4),inn=x=>x*x*x,back=x=>{const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const H=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)},mix=(a,b,x)=>a+(b-a)*x;
// cue sheet
// cut to Rev Pro intro music, 99 BPM, from 87.443s; beat k lands at T0+k*BT. Entrances start early so the IMPACT is on the beat
const BT=60/99,T0=.12,bt=k=>T0+k*BT,SOLO=4*BT/2+BT*0;
const C={card1:bt(0),card2:bt(2),city:bt(4),jj:bt(6)-.2,sha:bt(8)-.2,face:bt(10)-.22,vs:bt(12)-.16,title:bt(14)-.14,n:bt(14.5)-.12,info:bt(14.75)-.1,bars:bt(15)-.12,end:13.4};
const HIT=[[C.card1,16],[C.card2,22],[C.city,14],[C.jj+.2,20],[C.sha+.2,20],[C.face+.22,16],[C.vs+.16,34],[C.title+.14,22],[C.n+.12,12],[C.info+.1,12],[C.bars+.12,26]];
const cb=$('cb').getContext('2d'),cf=$('cf').getContext('2d');
const set=(id,tr,op,f)=>{const s=$(id).style;s.transform=tr;s.opacity=op;s.filter=f||s.filter0||''};
function slam(id,t,a,d,s0,rot=0,base=''){const p=P(t,a,d);set(id,`${base} scale(${mix(s0,1,inn(p))}) rotate(${mix(rot,0,p)}deg)`,p>0?cl(p*3):0)}
const COL=['#ff3b30','#ffd35a','#3fe07a','#fff4e0'];
// barbed wire strung with fairy lights
function wire(g,y0,sag,rev,t,alpha,seed,w=1,lit=1){
  if(rev<=0||alpha<=0)return; g.save();g.globalAlpha=alpha;g.beginPath();g.rect(0,0,1920*rev,1080);g.clip();
  const sw=Math.sin(t*1.7+seed)*5,Y=x=>y0+sag*(1-Math.pow((x-960)/960,2))+sw*Math.sin(x/1920*Math.PI)+3*Math.sin(x/57+seed);
  for(const [c,lw] of [['#000',7*w],['#8f8a90',3.2*w]]){g.strokeStyle=c;g.lineWidth=lw;
    for(const ph of [0,Math.PI]){g.beginPath();for(let x=-10;x<=1930;x+=6)g.lineTo(x,Y(x)+4*w*Math.sin(x/11+ph));g.stroke()}
    for(let x=30,k=0;x<1920;x+=92,k++){const y=Y(x),a=.5+H(k+seed)*.6;for(const q of [a,a+1.7]){g.beginPath();g.moveTo(x-Math.cos(q)*22*w,y-Math.sin(q)*22*w);g.lineTo(x+Math.cos(q)*22*w,y+Math.sin(q)*22*w);g.stroke()}
      g.beginPath();g.ellipse(x,y,5*w,9*w,0,0,7);g.stroke()}}
  for(let x=76,k=0;x<1920;x+=92,k++){const y=Y(x)+6*w,c=COL[k%4],on=lit*Math.min(1,.3+.25*Math.sin(t*4+k*1.57)+.75*(window.PU||0));
    g.fillStyle='#222';g.fillRect(x-5*w,y,10*w,9*w);
    g.globalCompositeOperation='lighter';const G=g.createRadialGradient(x,y+22*w,2,x,y+22*w,60*w);G.addColorStop(0,c);G.addColorStop(1,'transparent');g.globalAlpha=alpha*on*.75;g.fillStyle=G;g.fillRect(x-60*w,y-40*w,120*w,124*w);
    g.globalCompositeOperation='source-over';g.globalAlpha=alpha*(.45+.55*on);g.fillStyle=c;g.beginPath();g.ellipse(x,y+22*w,9*w,14*w,0,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(x-3*w,y+17*w,2.4*w,4*w,0,0,7);g.fill();g.globalAlpha=alpha}
  g.restore()}
function snow(g,t,n,r0,r1,v,seed,al){g.fillStyle='#fff';for(let i=0;i<n;i++){const z=H(i+seed),r=mix(r0,r1,z*z),sp=v*(.5+z*.8);
  const x=((H(i+seed+.3)*2100+t*sp*.28+Math.sin(t*1.3+i)*22)%2100+2100)%2100-90,y=(H(i+seed+.7)*1180+t*sp)%1180-50;
  g.globalAlpha=al*(.35+.6*H(i+seed+.9));if(r>7){const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'rgba(255,255,255,.9)');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G}else g.fillStyle='#fff';
  g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.globalAlpha=1}
function burst(g,t,a,x0,y0,n,sp,seed,glass){const u=t-a;if(u<0||u>1.8)return;for(let i=0;i<n;i++){const th=H(i+seed)*6.283,v=sp*(.25+H(i+seed+.4)),k=(1-Math.exp(-u*2.4))/2.4;
  const x=x0+Math.cos(th)*v*k,y=y0+Math.sin(th)*v*k*.8+520*u*u;g.save();g.globalAlpha=cl(1.6-u*1.1);g.translate(x,y);
  if(glass){const R=6+H(i+seed+.6)*24;g.rotate(th+u*9*(H(i)-.5));g.scale(1,Math.cos(u*11+i)*.8+.2);g.fillStyle=['#e3141d','#ff5a4d','#ffc94a','#fff','#8a0008'][i%5];g.beginPath();g.moveTo(-R,-R*.4);g.lineTo(R*.8,-R*.7);g.lineTo(R*.3,R);g.fill()}
  else{const L=v*Math.exp(-u*2.4)*.035+3;g.rotate(th);g.strokeStyle='#ffd9a0';g.lineWidth=3;g.beginPath();g.moveTo(-L,0);g.lineTo(L,0);g.stroke()}g.restore()}}
function cracks(g,t,a,x0,y0){const u=t-a;if(u<0||u>1.1)return;g.save();g.globalAlpha=cl(1.1-u);g.strokeStyle='#fff';g.shadowColor='#f33';g.shadowBlur=14;for(let i=0;i<15;i++){let th=i/15*6.283+H(i)*.3,x=x0,y=y0;g.lineWidth=4.5;g.beginPath();g.moveTo(x,y);const n=2+Math.floor(H(i+5)*7*cl(u*14));for(let j=0;j<n;j++){th+=(H(i*9+j)-.5)*.7;const l=50+H(i*7+j)*110;x+=Math.cos(th)*l;y+=Math.sin(th)*l;g.lineTo(x,y)}g.stroke()}g.restore()}
window.seek=t=>{
  const bk=(t-T0)/BT,pulse=bk>=0&&bk<15?Math.exp(-(bk%2)*BT*6):bk>=15?Math.exp(-(bk-15)*BT*2.2):0;window.PU=pulse;
  let sx=0,sy=0,sr=0;for(const [a,m] of HIT){const u=t-a;if(u>=0&&u<.7){const e=m*Math.exp(-u*7);sx+=e*Math.sin(u*71+a);sy+=e*Math.cos(u*83+a*2);sr+=e*.03*Math.sin(u*59)}}
  $('cam').style.transform=`translate(${sx}px,${sy}px) rotate(${sr}deg) scale(${1+(Math.abs(sx)+Math.abs(sy))*.0014+Math.abs(sr)*.03})`;
  // title cards
  const c=$('card');if(t<C.card1||t>=C.city)c.style.opacity=0;else{const second=t>=C.card2,a=second?C.card2:C.card1;c.textContent=second?'For a beating':"'Tis the season";const u=t-a;
    c.style.opacity=1;c.style.color=second?'#ff2a2a':'#fff';c.style.textShadow=second?'0 8px 0 #4a0004,0 0 70px rgba(255,0,0,.9)':'';c.style.transform=`scale(${1+.9*Math.exp(-u*16)+u*.05}) rotate(${second?-3:0}deg)`}
  // city
  const city=t>=C.city;$('bg').style.opacity=city?1:0;
  const fl=city?(t<C.city+.5?(H(Math.floor(t*14))>.4?1.35:.55):1+.22*pulse):0;
  const solo=t>=C.jj&&t<C.face,s2=t>=C.sha,panX=solo?(s2?-1:1)*(40+(t-(s2?C.sha:C.jj))*22):0;
  const z=t<C.face?1.32-.06*P(t,C.city,4):1.12-.1*out(P(t,C.face,1.2))+.02*P(t,C.vs,6);
  $('bg').style.transform=`translate(${panX}px,${solo?40:0}px) scale(${z})`;$('bg').style.filter=`brightness(${fl})`;$('dim').style.opacity=city?(solo?.32:0):0;
  // wrestlers
  const M=$('mbg');let blur=0;
  const fig=(id,dir,a,cx)=>{const e=$(id).style;let u=t-a;
    if(t<C.face){const on=u>=0&&t<a+SOLO;if(!on){e.opacity=0;return}
      const p=out(P(t,a,.42)),ex=inn(P(t,a+SOLO-.18,.18)),x=dir*1500*(1-p)+(960-cx)+dir*(30-u*26)-dir*1700*ex,b=60*(1-p)+70*ex;blur=b;
      e.opacity=1;e.transformOrigin=cx+'px 420px';e.transform=`translate(${x}px,92px) scale(${1.34+u*.035})`;e.filter=b>1?'url(#mb)':'none'}
    else{const p=P(t,C.face,.3),q=out(p),b=50*(1-q);blur=Math.max(blur,b);const jolt=t>C.vs+.16?dir*14*Math.exp(-(t-C.vs-.16)*6):0;
      e.opacity=1;e.transformOrigin=cx+'px 760px';e.transform=`translate(${dir*1100*(1-q)+jolt}px,0) scale(${1+.006*Math.sin((t-C.face)*1.9+dir)+.012*P(t,C.vs,6)})`;e.filter=b>1?'url(#mb)':'none'}};
  fig('jj',-1,C.jj,540);fig('sha',1,C.sha,1418);M.setAttribute('stdDeviation',`${blur.toFixed(1)} 0`);
  // solo names
  const N=$('soloT'),B=$('soloN');if(solo){const a=s2?C.sha:C.jj,u=t-a,d=s2?1:-1,ex=inn(P(t,a+SOLO-.18,.18));N.textContent=B.textContent=s2?'Sha Samuels':'JJ Gale';
    N.style.opacity=u>.18?1:0;N.style.transform=`translateX(${-d*1700*(1-out(P(t,a+.18,.35)))+d*1900*ex}px) skewX(-7deg)`;B.style.fontSize=s2?'400px':'620px';B.style.opacity=.9*(1-ex);B.style.transform=`translateX(${-d*(120-u*150)}px)`}else N.style.opacity=B.style.opacity=0;
  $('shade').style.opacity=city?(solo?.8:P(t,C.face,.4)):0;
  // lockup
  slam('vs',t,C.vs,.16,7,0,'translateX(-50%) rotate(45deg)');slam('vst',t,C.vs,.16,7,0,'translateX(-50%)');
  if(t>C.vs+.3){const k=1+.05*Math.pow(Math.max(0,Math.sin((t-C.vs)*3.6)),6);$('vs').style.transform=`translateX(-50%) rotate(45deg) scale(${k})`}
  $('title').style.transformOrigin='960px 60px';slam('title',t,C.title,.14,3.2,-5);
  const g=t>C.title?18+16*Math.exp(-(t-C.title)*2)+5*Math.sin(t*3):18;$('title').firstElementChild.style.textShadow=`0 4px 0 #8a0008,0 0 ${g}px rgba(255,40,40,.95),0 0 ${g*2.5}px rgba(255,0,0,.6)`;
  const y=out(P(t,C.title+.14,.3));set('yr',`translateY(${(1-y)*20}px)`,y);
  const a1=out(P(t,C.n,.22)),a2=out(P(t,C.n,.22));$('n1').style.transform=`translateX(calc(-50% - ${(1-a1)*900}px))`;$('n1').style.opacity=a1;$('n2').style.transform=`translateX(calc(-50% + ${(1-a2)*900}px))`;$('n2').style.opacity=a2;
  $('rule').style.transform=`scaleX(${out(P(t,C.info,.3))})`;const i=out(P(t,C.info,.22));set('info',`translateY(${(1-i)*34}px)`,i);
  const b=out(P(t,C.bars,.2));$('top').style.transform=`translateY(${-110*(1-b)}px)`;$('bar').style.transform=`translateY(${110*(1-b)}px)`;$('top').style.opacity=$('bar').style.opacity=b>0?1:0;$('sb').style.opacity=.9*b;
  // fx
  cb.clearRect(0,0,1920,1080);cf.clearRect(0,0,1920,1080);
  if(!city){wire(cb,250,40,out(P(t,0,.3)),t,1,1,1.25);wire(cb,800,-40,out(P(t,.05,.35)),t,1,4,1.25)}
  else if(!solo)wire(cb,118,62,t<C.face?1:out(P(t,C.face,.5)),t,1,2,1);
  snow(cb,t+20,130,1.2,4,95,10,city?.75:.4);snow(cf,t+20,46,2,7,190,400,.8);snow(cf,t+20,9,14,34,330,900,.3);
  cf.globalCompositeOperation='lighter';if(city)for(let k=0;k<46;k++){const v=60+H(k+70)*130,yy=1100-((H(k+71)*1200+t*v)%1200),xx=H(k+72)*1920+Math.sin(t*2+k)*26;cf.globalAlpha=(.3+.6*H(k+73))*cl(yy/700);cf.fillStyle='#ff8a3c';cf.beginPath();cf.arc(xx,yy,1.2+H(k+74)*2.2,0,7);cf.fill()}
  cf.globalAlpha=1;burst(cf,t,C.jj+.2,900,880,50,1500,20);burst(cf,t,C.sha+.2,1000,880,50,1500,60);burst(cf,t,C.title+.14,960,700,60,1700,90);burst(cf,t,C.bars+.12,60,980,60,2300,300);burst(cf,t,C.bars+.12,1860,980,60,2300,370);cf.globalCompositeOperation='source-over';
  burst(cf,t,C.card2,960,540,60,2600,130,1);cracks(cf,t,C.vs+.16,960,836);burst(cf,t,C.vs+.16,960,836,110,2700,200,1);
  const w=t-C.vs-.16;if(w>0&&w<.6){cf.globalAlpha=(1-w/.6)*.8;cf.strokeStyle='#ffb0a0';cf.lineWidth=26*(1-w/.6)+1;cf.beginPath();cf.arc(960,836,1500*out(w/.6),0,7);cf.stroke();cf.globalAlpha=1}
  let F=0;for(const [a,m] of [[C.city,.75],[C.jj+.2,.3],[C.sha+.2,.3],[C.vs+.16,.6],[C.bars+.12,.35]]){const u=t-a;if(u>=0)F=Math.max(F,m*Math.exp(-u*9))}$('flash').style.opacity=F>.01?F:0;
  $('black').style.opacity=Math.max(1-P(t,0,.1),P(t,13,.35));
};
seek(0);
