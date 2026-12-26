const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),P=(t,a,d)=>cl((t-a)/d);
const out=x=>1-Math.pow(1-x,4),inn=x=>x*x*x,back=x=>{const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const H=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)},mix=(a,b,x)=>a+(b-a)*x;
const V=!!window.VERT,WW=V?1080:1920,HH=V?1920:1080,VX=V?540:960,VY=V?1215:345,VS=V?.53:.86;
// cut to Rev Pro intro music, 99 BPM, from 87.443s; beat k lands at T0+k*BT. Entrances start early so the IMPACT is on the beat
const BT=60/99,T0=.12,bt=k=>T0+k*BT,SOLO=4*BT/2+BT*0;
const C={o1:bt(0),o2:bt(1),card1:bt(2),card2:bt(3),city:bt(4),jj:bt(6)-.2,sha:bt(8)-.2,face:bt(10)-.22,vs:bt(12)-.16,title:bt(14)-.14,n:bt(14.5)-.12,info:bt(14.75)-.1,bars:bt(15)-.12,end:13.4};
const HIT=[[C.o1,18],[C.o2,18],[C.card1,16],[C.card2,22],[C.city,14],[C.jj+.2,20],[C.sha+.2,20],[C.face+.22,16],[C.vs+.16,34],[C.title+.14,22],[C.n+.12,12],[C.info+.1,12],[C.bars+.12,26]];
const FIRE='rgba(255,90,20,',ICE='rgba(70,160,255,';
const cb=$('cb').getContext('2d'),cf=$('cf').getContext('2d');
const set=(id,tr,op,f)=>{const s=$(id).style;s.transform=tr;s.opacity=op;s.filter=f||s.filter0||''};
function slam(id,t,a,d,s0,rot=0,base=''){const p=P(t,a,d);set(id,`${base} scale(${mix(s0,1,inn(p))}) rotate(${mix(rot,0,p)}deg)`,p>0?cl(p*3):0)}
const COL=['#ff3b30','#3fe07a','#ffd35a','#3a8bff'];
// barbed wire strung with fairy lights
function wire(g,y0,sag,rev,t,alpha,seed,w=1,lit=1){
  if(rev<=0||alpha<=0)return; g.save();g.globalAlpha=alpha;g.beginPath();g.rect(0,0,1920*rev,1920);g.clip();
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
  const x=((H(i+seed+.3)*2100+t*sp*.28+Math.sin(t*1.3+i)*22)%2100+2100)%2100-90,y=(H(i+seed+.7)*(HH+100)+t*sp)%(HH+100)-50;
  g.globalAlpha=al*(.35+.6*H(i+seed+.9));if(r>7){const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,'rgba(255,255,255,.9)');G.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=G}else g.fillStyle='#fff';
  g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.globalAlpha=1}
function burst(g,t,a,x0,y0,n,sp,seed,glass,sc='#ffd9a0'){const u=t-a;if(u<0||u>1.8)return;for(let i=0;i<n;i++){const th=H(i+seed)*6.283,v=sp*(.25+H(i+seed+.4)),k=(1-Math.exp(-u*2.4))/2.4;
  const x=x0+Math.cos(th)*v*k,y=y0+Math.sin(th)*v*k*.8+520*u*u;g.save();g.globalAlpha=cl(1.6-u*1.1);g.translate(x,y);
  if(glass){const R=6+H(i+seed+.6)*24;g.rotate(th+u*9*(H(i)-.5));g.scale(1,Math.cos(u*11+i)*.8+.2);g.fillStyle=(Math.cos(th)<0?['#ff5a1c','#ffc27a','#b80d00','#fff','#ff8a3c']:['#3a9bff','#bfe3ff','#0a37b0','#fff','#5ab4ff'])[i%5];g.beginPath();g.moveTo(-R,-R*.4);g.lineTo(R*.8,-R*.7);g.lineTo(R*.3,R);g.fill()}
  else{const L=v*Math.exp(-u*2.4)*.035+3;g.rotate(th);g.strokeStyle=sc;g.lineWidth=3;g.beginPath();g.moveTo(-L,0);g.lineTo(L,0);g.stroke()}g.restore()}}
function cracks(g,t,a,x0,y0){const u=t-a;if(u<0||u>1.1)return;g.save();g.globalAlpha=cl(1.1-u);g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=14;for(let i=0;i<15;i++){let th=i/15*6.283+H(i)*.3,x=x0,y=y0;g.lineWidth=4.5;g.beginPath();g.moveTo(x,y);const n=2+Math.floor(H(i+5)*7*cl(u*14));for(let j=0;j<n;j++){th+=(H(i*9+j)-.5)*.7;const l=50+H(i*7+j)*110;x+=Math.cos(th)*l;y+=Math.sin(th)*l;g.lineTo(x,y)}g.stroke()}g.restore()}
window.seek=async t=>{const fi=$('fire');fi.src=(V?'vfire/':'fire/')+String(Math.min(404,Math.floor(t*30+.01))).padStart(4,'0')+'.jpg';await fi.decode();
  const bk=(t-T0)/BT,pulse=bk>=0&&bk<15?Math.exp(-(bk%2)*BT*6):bk>=15?Math.exp(-(bk-15)*BT*2.2):0;window.PU=pulse;
  let sx=0,sy=0,sr=0;for(const [a,m] of HIT){const u=t-a;if(u>=0&&u<.7){const e=m*Math.exp(-u*7);sx+=e*Math.sin(u*71+a);sy+=e*Math.cos(u*83+a*2);sr+=e*.03*Math.sin(u*59)}}
  $('cam').style.transform=`translate(${sx}px,${sy}px) rotate(${sr}deg) scale(${1+(Math.abs(sx)+Math.abs(sy))*.0014+Math.abs(sr)*.03})`;
  // title cards
  const open=t<C.card1;const c=$('card');c.style.alignItems='center';c.style.fontSize='250px';if(t<C.card1||t>=C.jj)c.style.opacity=0;else if(t>=C.city){const u=t-C.city;c.textContent='Southampton';c.style.alignItems='flex-end';c.style.fontSize=V?'186px':'262px';c.style.opacity=1;c.style.color='#fff';c.style.textShadow='0 8px 0 #1a0206,-14px 0 60px rgba(255,70,10,.8),14px 0 60px rgba(40,130,255,.8)';c.style.transform=`translateY(${V?-560:-40}px) scale(${1+.7*Math.exp(-u*15)+u*.04})`}else{const second=t>=C.card2;c.style.textAlign='center';c.style.lineHeight=V?.95:'';const a=second?C.card2:C.card1;c.innerHTML=second?(V?'For a<br>beating':'For a beating'):(V?"'Tis the<br>season":"'Tis the season");const u=t-a;
    c.style.opacity=1;c.style.color=second?'#ff2a2a':'#fff';c.style.textShadow=second?'0 8px 0 #4a0004,0 0 70px rgba(255,40,0,.9)':'0 8px 0 #0a2a6a,0 0 70px rgba(40,130,255,.9)';c.style.transform=`scale(${1+.9*Math.exp(-u*16)+u*.05}) rotate(${second?-3:0}deg)`}
  // city
  const city=t>=C.city||open;$('bg').style.opacity=city?1:0;
  const fl=city?(open?1.15:t<C.city+.5?1+.45*Math.exp(-(t-C.city)*5):1+.22*pulse):0;
  const solo=t>=C.jj&&t<C.face,s2=t>=C.sha,panX=open?(t<C.o2?1:-1)*(V?200:400):solo?(s2?-1:1)*((V?200:400)+(t-(s2?C.sha:C.jj))*34):t<C.jj?(t-C.city)*-30:0;
  const z=open?1.62:solo?(V?1.25:1.62):t<C.jj?1.16+.05*(t-C.city):t<C.face?1.32:1.12-.1*out(P(t,C.face,1.2))+.02*P(t,C.vs,6);
  $('bg').style.transform=`translate(${panX}px,${solo?90:0}px) scale(${z})`;$('bg').style.filter=`brightness(${fl})`;$('dim').style.opacity=city?(open?.1:solo?.12:0):0;
  // lightning: strikes on the beat, flickers out; blast lights up behind the VS
  const beat=Math.floor(bk+1e-6),ub=(bk-beat)*BT;for(let i=0;i<4;i++){const live=city&&(t>=C.vs+.16||beat%2===0),pick=(beat*3+(beat>>1))%4;let o=0;if(live&&(i===pick||(t>=C.bars&&i===(pick+2)%4)))o=Math.exp(-ub*4.2)*(.86+.14*H(Math.floor(t*15)+i));if(t>=C.bars+.1&&i<2)o=Math.max(o,.6+.14*Math.sin(t*5+i*2));$('b'+i).style.opacity=o}
  const ux=t-C.vs-.16;$('burst').style.opacity=ux<0?0:Math.min(1,.72+1.2*Math.exp(-ux*3)+.16*pulse);$('burst').style.transformOrigin='960px 345px';$('burst').style.transform=ux<0?'':`scale(${1+.5*Math.exp(-ux*7)+.02*Math.sin(t*2.2)})`;
  // wrestlers
  const M=$('mbg');let blur=0;
  const at=(e,px,py,tx,ty,S)=>{e.transformOrigin='0 0';e.transform=`translate(${tx-px*S}px,${ty-py*S}px) scale(${S})`};
  const fig=(id,dir,a,cx)=>{const e=$(id).style,k=id==='kv';let u=t-a;
    if(open){const me=k?t<C.o2:t>=C.o2;if(!me){e.opacity=0;return}const q=t-(k?C.o1:C.o2);e.opacity=1;e.filter='none';
      at(e,k?368:1528,300,VX+dir*-14*q,V?830:520,(V?3.3:2.45)*(1+.22*Math.exp(-Math.max(q,0)*13)+.07*q));return}
    if(t<C.face){const on=u>=0&&t<a+SOLO;if(!on){e.opacity=0;return}
      const p=out(P(t,a,.42)),ex=inn(P(t,a+SOLO-.18,.18)),x=dir*1500*(1-p)+dir*(30-u*26)-dir*1700*ex,b=60*(1-p)+70*ex;blur=b;
      e.opacity=1;at(e,cx,420,VX+x,V?(k?810:790):512,(V?(k?1.95:1.6):1.34)+u*.035);e.filter=b>1?'url(#mb)':'none'}
    else{const p=P(t,C.face,.3),q=out(p),b=50*(1-q);blur=Math.max(blur,b);const jolt=t>C.vs+.16?dir*14*Math.exp(-(t-C.vs-.16)*6):0;
      const S=1+.006*Math.sin((t-C.face)*1.9+dir)+.012*P(t,C.vs,6);e.opacity=1;at(e,cx,760,(V?(k?228:846):cx)+dir*1100*(1-q)+jolt,V?1118:760,S*(V?1.12:1));e.filter=b>1?'url(#mb)':'none'}};
  fig('kv',-1,C.jj,372);fig('ev',1,C.sha,1510);M.setAttribute('stdDeviation',`${blur.toFixed(1)} 0`);
  // solo names
  const N=$('soloT'),B=$('soloN');if(solo){const a=s2?C.sha:C.jj,u=t-a,d=s2?1:-1,ex=inn(P(t,a+SOLO-.18,.18));N.textContent=B.textContent=s2?'Elvin Narayan':'Will Kaven';
    N.style.opacity=u>.18?1:0;N.style.fontSize=V?(s2?'158px':'204px'):'240px';N.style.transform=`translateX(${-d*1700*(1-out(P(t,a+.18,.35)))+d*1900*ex}px) skewX(-7deg)`;B.style.fontSize=s2?'370px':'480px';B.style.webkitTextStroke=s2?'4px rgba(120,190,255,.6)':'4px rgba(255,130,60,.6)';N.style.color='#fff';N.style.textShadow=s2?'0 8px 0 #0a2a8a,0 0 55px rgba(40,130,255,.95)':'0 8px 0 #9a1500,0 0 55px rgba(255,70,10,.95)';B.style.opacity=.9*(1-ex);B.style.transform=`translateX(${-d*(120-u*150)}px)`}else N.style.opacity=B.style.opacity=0;
  $('shade').style.opacity=city?(open?0:solo?.75:t<C.jj?.85:P(t,C.face,.4)):0;
  // lockup
  $('vs').style.transformOrigin='287px 195px';slam('vs',t,C.vs,.16,8,0,`scale(${VS})`);if(t>C.vs+.3){const k=1+.045*Math.pow(Math.max(0,Math.sin((t-C.vs)*3.6)),6);$('vs').style.transform=`scale(${VS*k})`}
  $('title').style.transformOrigin=V?'540px 60px':'970px 60px';slam('title',t,C.title,.14,3.2,-5);
  const g=t>C.title?18+16*Math.exp(-(t-C.title)*2)+5*Math.sin(t*3):18;$('title').firstElementChild.style.textShadow=`0 5px 0 #7a0006,0 0 3px #000,0 0 ${g}px rgba(255,40,40,.95),0 0 ${g*2.5}px rgba(255,0,0,.6)`;
  const y=out(P(t,C.title+.14,.3));set('yr',`translateY(${(1-y)*20}px)`,y);
  const a1=out(P(t,C.n,.22)),a2=out(P(t,C.n,.22));$('n1').style.transform=`translateX(calc(-50% - ${(1-a1)*900}px))`;$('n1').style.opacity=a1;$('n2').style.transform=`translateX(calc(-50% + ${(1-a2)*900}px))`;$('n2').style.opacity=a2;
  $('rule').style.transform=`scaleX(${out(P(t,C.info,.3))})`;const i=out(P(t,C.info,.22));set('info',`translateY(${(1-i)*34}px)`,i);
  const b=out(P(t,C.bars,.2));$('top').style.transform=`translateY(${-110*(1-b)}px)`;$('bar').style.transform=`translateY(${110*(1-b)}px)`;$('top').style.opacity=$('bar').style.opacity=b>0?1:0;$('sb').style.opacity=.9*b;
  // fx
  for(const g of[cb,cf]){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1920,1920)}const wr=(y,...a)=>{cb.save();if(V)cb.translate(-420,0);wire(cb,y,...a);cb.restore()};
  if(!city){wr(V?560:250,40,out(P(t,C.card1-.05,.3)),t,1,1,1.25);wr(V?1330:800,-40,out(P(t,C.card1,.35)),t,1,4,1.25)}
  else if(!solo&&!open)wr(V?(t<C.face?150:400):118,62,t<C.face?1:out(P(t,C.face,.5)),t,1,2,1);
  snow(cb,t+20,130,1.2,4,95,10,city?.75:.4);snow(cf,t+20,46,2,7,190,400,.8);snow(cf,t+20,9,14,34,330,900,.3);
  cf.globalCompositeOperation='lighter';if(city)for(let k=0;k<46;k++){const v=60+H(k+70)*130,yy=HH+20-((H(k+71)*(HH+120)+t*v)%(HH+120)),xx=H(k+72)*WW+Math.sin(t*2+k)*26;cf.globalAlpha=(.3+.6*H(k+73))*cl(yy/700);cf.fillStyle=xx<WW/2?'#ff8a3c':'#8accff';cf.beginPath();cf.arc(xx,yy,1.2+H(k+74)*2.2,0,7);cf.fill()}
  cf.globalAlpha=1;burst(cf,t,C.jj+.2,VX,V?1330:900,90,1900,20,0,'#ffb060');burst(cf,t,C.sha+.2,VX,V?1330:900,90,1900,60,0,'#a8d8ff');burst(cf,t,C.title+.14,VX,V?270:700,60,1700,90);burst(cf,t,C.bars+.12,60,V?1700:980,60,2300,300);burst(cf,t,C.bars+.12,WW-60,V?1700:980,60,2300,370);cf.globalCompositeOperation='source-over';
  burst(cf,t,C.card2,VX,HH/2,60,2600,130,1);cracks(cf,t,C.vs+.16,VX,VY);burst(cf,t,C.vs+.16,VX,VY,150,2900,200,1);
  const w=t-C.vs-.16;if(w>0&&w<.6){cf.globalAlpha=(1-w/.6)*.8;const LG=cf.createLinearGradient(VX-200,0,VX+200,0);LG.addColorStop(0,'#ff8a3c');LG.addColorStop(1,'#6ab8ff');cf.strokeStyle=LG;cf.lineWidth=26*(1-w/.6)+1;cf.beginPath();cf.arc(VX,VY,1500*out(w/.6),0,7);cf.stroke();cf.globalAlpha=1}
  let F=0;for(const [a,m] of [[C.o2,.3],[C.card1,.15],[C.city,.7],[C.jj+.2,.3],[C.sha+.2,.3],[C.vs+.16,.6],[C.bars+.12,.35]]){const u=t-a;if(u>=0)F=Math.max(F,m*Math.exp(-u*9))}$('flash').style.opacity=F>.01?F:0;
  $('black').style.opacity=P(t,13,.35);
};

