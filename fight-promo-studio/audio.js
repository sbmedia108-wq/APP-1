// Sound: beat detection for an uploaded track, a built-in track, and impact effects mixed under either.
const sound=(()=>{
const SR=44100;
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
  for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=l){let cr=1,ci=0;for(let k=0;k<l/2;k++){const p=i+k,q=p+l/2,xr=re[q]*cr-im[q]*ci,xi=re[q]*ci+im[q]*cr;re[q]=re[p]-xr;im[q]=im[p]-xi;re[p]+=xr;im[p]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
// returns {bpm, phase (time of a beat), ending (time of the last big hit), length}
function analyse(buf){
  const D=Math.max(1,Math.round(buf.sampleRate/22050)),sr=buf.sampleRate/D,a=buf.getChannelData(0),b=buf.numberOfChannels>1?buf.getChannelData(1):a,N=Math.floor(a.length/D),m=new Float32Array(N);let pk=1e-6;
  for(let i=0;i<N;i++){let s=0;for(let k=0;k<D;k++)s+=a[i*D+k]+b[i*D+k];m[i]=s/(2*D);pk=Math.max(pk,Math.abs(m[i]))}
  const W=1024,hop=256,F=Math.floor((N-W)/hop),fr=sr/hop,on=new Float32Array(Math.max(F,1)),win=new Float32Array(W).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/W));let prev=new Float32Array(W/2);const re=new Float32Array(W),im=new Float32Array(W);
  for(let f=0;f<F;f++){for(let i=0;i<W;i++){re[i]=m[f*hop+i]/pk*win[i];im[i]=0}fft(re,im);const cur=new Float32Array(W/2);let s=0;for(let k=1;k<W/2;k++){cur[k]=Math.log1p(8*Math.hypot(re[k],im[k]));const d=cur[k]-prev[k];if(d>0)s+=d*(k<8?3:1)}on[f]=s;prev=cur}
  const R=Math.round(fr/2);let acc=0;const cs=new Float64Array(F+1);for(let i=0;i<F;i++)cs[i+1]=cs[i]+on[i];const e=on.map((v,i)=>Math.max(0,v-(cs[Math.min(F,i+R)]-cs[Math.max(0,i-R)])/(Math.min(F,i+R)-Math.max(0,i-R))));
  // comb over tempo and phase; the pattern of strong beats decides between close candidates
  const at=x=>{const i=x|0,g=x-i;return i+1<F?e[i]*(1-g)+e[i+1]*g:0};let best={s:-1};
  const tryB=(bpm,step)=>{const P=60/bpm*fr;for(let ph=0;ph<P;ph+=step){let s=0,n=0;for(let x=ph;x<F-2;x+=P){s+=at(x);n++}s=s/n*Math.exp(-Math.pow(Math.log2(bpm/105),2)*.35);if(s>best.s)best={s,bpm,ph}}};
  for(let bpm=76;bpm<=152;bpm+=.25)tryB(bpm,2);const c=best.bpm;best={s:-1};for(let bpm=c-.4;bpm<=c+.4;bpm+=.02)tryB(bpm,.5);
  const lag=W/2/sr,P=60/best.bpm,len=N/sr,rms=[];for(let t=0;t+.25<=len;t+=.25){let s=0,i0=t*sr|0,n=.25*sr|0;for(let i=0;i<n;i++)s+=m[i0+i]**2;rms.push(Math.sqrt(s/n))}
  const mx=[...rms].sort((x,y)=>y-x)[Math.floor(rms.length*.3)]||1;let q=rms.length-1;while(q>0&&rms[q]<mx*.72)q--;const drop=(q+1)*.25-.12,phase=best.ph/fr+lag*.95;let k=Math.floor((drop-phase)/P);const ending=phase+k*P;
  const wave=[];for(let i=0;i<160;i++){let v=0;for(let j=i*N/160|0;j<(i+1)*N/160;j+=8)v=Math.max(v,Math.abs(m[j]));wave.push(v/pk)}
  return{bpm:Math.round(best.bpm*50)/50,phase:((phase%P)+P)%P,ending,length:len,wave}}
let nz;const noiseBuf=ctx=>{if(nz&&nz.sampleRate===ctx.sampleRate)return nz;const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return nz=b};
const env=(ctx,g,t,a,pk,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function hit(ctx,o,t,v=1){t=Math.max(0,t);const s=ctx.createOscillator(),g=ctx.createGain();s.frequency.setValueAtTime(130,t);s.frequency.exponentialRampToValueAtTime(34,t+.35);env(ctx,g,t,.004,v,.9);s.connect(g).connect(o);s.start(t);s.stop(t+1);nse(ctx,o,t,.22,'lowpass',1500,v*.6)}
function nse(ctx,o,t,d,type,f,v,f2){t=Math.max(0,t);const s=ctx.createBufferSource(),q=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noiseBuf(ctx);q.type=type;q.Q.value=type==='bandpass'?1.2:.7;q.frequency.setValueAtTime(f,t);if(f2)q.frequency.exponentialRampToValueAtTime(f2,t+d);env(ctx,g,t,f2?d*.8:.002,v,f2?d*.2:d);s.connect(q).connect(g).connect(o);s.start(t,Math.random());s.stop(t+d+.05)}
function glass(ctx,o,t,v){nse(ctx,o,t,.3,'highpass',4500,v*.5);for(let i=0;i<14;i++){const s=ctx.createOscillator(),g=ctx.createGain(),q=t+Math.random()*.35;s.type='triangle';s.frequency.value=2400+Math.random()*5200;env(ctx,g,q,.002,v*.1,.12+Math.random()*.3);s.connect(g).connect(o);s.start(q);s.stop(q+.6)}}
function note(ctx,o,t,f,d,v,type='sawtooth',cut=900){const s=ctx.createOscillator(),q=ctx.createBiquadFilter(),g=ctx.createGain();s.type=type;s.frequency.value=f;q.type='lowpass';q.frequency.setValueAtTime(cut*2.2,t);q.frequency.exponentialRampToValueAtTime(cut*.6,t+d);env(ctx,g,t,.006,v,d);s.connect(q).connect(g).connect(o);s.start(t);s.stop(t+d+.1)}
const shaper=ctx=>{const w=ctx.createWaveShaper(),c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=Math.tanh((i/512-1)*2.6);w.curve=c;return w};
async function build(p,track){ // the finished mix for the whole intro, as an AudioBuffer
  const C=draw.cues(p.bpm),ctx=new OfflineAudioContext(2,Math.ceil(C.end*SR),SR),master=ctx.createGain(),lim=ctx.createDynamicsCompressor();lim.threshold.value=-6;lim.ratio.value=12;lim.attack.value=.002;lim.release.value=.12;master.connect(lim).connect(ctx.destination);
  const mus=ctx.createGain();mus.connect(master);mus.gain.setValueAtTime(0,0);mus.gain.linearRampToValueAtTime(1,.03);mus.gain.setValueAtTime(1,C.end-.5);mus.gain.linearRampToValueAtTime(.0001,C.end-.02);
  if(p.music==='track'&&track){let pk=.05;const d=track.getChannelData(0),i0=Math.max(0,p.start*track.sampleRate|0);for(let i=i0;i<Math.min(d.length,i0+C.end*track.sampleRate);i+=7)pk=Math.max(pk,Math.abs(d[i]));const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=track;g.gain.value=.78/pk;s.connect(g).connect(mus);if(p.start>=0)s.start(0,p.start);else s.start(-p.start)}
  else if(p.music!=='none'){const dr=shaper(ctx),dg=ctx.createGain();dg.gain.value=.5;dr.connect(dg).connect(mus);const E=55,R=[0,0,3,0,5,3,0,-2],fest=p.motif==='festive',B=C.B;
    for(let k=0;k<14;k++){hit(ctx,mus,C.b(k),k%2?.0001:.8);if(k%2)nse(ctx,mus,C.b(k),.2,'bandpass',1900,.75),nse(ctx,mus,C.b(k),.12,'highpass',5000,.3);for(let h=0;h<2;h++)nse(ctx,mus,C.b(k+h/2),.05,'highpass',8500,.16);if(k>3)hit(ctx,mus,C.b(k+.75),.35);
      for(let h=0;h<4;h++){const f=E*Math.pow(2,R[(k*2+(h>>1))%8]/12);note(ctx,dr,C.b(k+h/4),f,B*.24,h%2?.32:.5);note(ctx,dr,C.b(k+h/4),f*1.5,B*.22,.22)}
      if(fest&&k>3)[[0,12],[.5,11],[.75,12],[1,9]].slice(0,3).forEach(([q,n])=>{for(const [m,v] of[[8,.12],[16,.05]])note(ctx,mus,C.b(k+q),E*m*Math.pow(2,(n-9)/12)/2,.5,v,'triangle',5000)})}
    for(const k of[14,14.5,14.75,15]){hit(ctx,mus,C.b(k),k===15?1:.7);for(const m of[1,1.5,2,3])note(ctx,dr,C.b(k),E*m,k===15?3.4:.22,.4,'sawtooth',1300);nse(ctx,mus,C.b(k),k===15?1.8:.15,'highpass',4200,k===15?.4:.25)}}
  if(p.fx>0){const fx=ctx.createGain();fx.gain.value=p.fx;fx.connect(master);const v=[[0,.5],[2,.6],[4,.6],[6,.7],[8,.7],[10,.55],[12,1.1],[14,.6],[15,1]];for(const [k,g] of v)hit(ctx,fx,C.b(k),g);for(const k of[6,8,10,12])nse(ctx,fx,C.b(k)-.45,.45,'bandpass',300,.8,3500);glass(ctx,fx,C.b(12),1);glass(ctx,fx,C.b(2),.5);glass(ctx,fx,C.b(15),.3)}
  const o=await ctx.startRendering();for(let c=0;c<2;c++){const d=o.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=Math.tanh(d[i]*1.05)*.95}return o}
return{analyse,build,SR}
})();
