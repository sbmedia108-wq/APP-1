// Rev Pro shows as listed on events.revolutionprowrestling.com, 22 December 2026.
const IMG={};
const VENUES={London:'Porchester Hall, London',Southampton:'The 1865, Southampton',Coventry:'HMV Empire, Coventry',Sheffield:'Network, Sheffield',Cardiff:'Tramshed, Cardiff',Liverpool:'Liverpool Olympia'};
const COLOURS={London:['#e3121d','#2356d8'],Southampton:['#1f86ff','#e3121d'],Coventry:['#8a3cff','#19c2ff'],Sheffield:['#ff6410','#2a6cff'],Cardiff:['#12a84a','#e3121d'],Liverpool:['#d79a22','#b3122a']};
const SHOWS=[
 ['2026-12-28','Southampton','Live In Southampton 45: Seasons Beatings','16:00',{title:'Seasons Beatings',top:'Live in Southampton 45',kick:'2026',a:'JJ Gale',b:'Sha Samuels',motif:'festive',c1:'#e3121d',c2:'#12833f',tstyle:'script',demo:1}],
 ['2027-01-03','London',115,'15:45'],
 ['2027-01-23','Cardiff','Live In Cardiff: Jacobs Vs Oku','14:30',{title:'Jacobs vs Oku',top:'Live in Cardiff',a:'Luke Jacobs',b:'Michael Oku'}],
 ['2027-01-24','Coventry',16,'15:30'],['2027-01-31','London',116,'15:45'],
 ['2027-02-06','Liverpool','High Stakes 2027','18:00',{title:'High Stakes',top:'Live in Liverpool',kick:'2027',motif:'cards'}],
 ['2027-02-14','Southampton',46,'16:00',{motif:'hearts',c1:'#e8123f',c2:'#7a1fd0'}],['2027-02-21','Sheffield',29,'15:00'],
 ['2027-03-07','London',117,'15:45'],['2027-03-14','Cardiff',2,'15:00'],['2027-03-21','Coventry',17,'15:30'],
 ['2027-04-04','London',118,'15:45'],['2027-04-11','Southampton',47,'16:00'],['2027-04-18','Sheffield',30,'15:00'],
 ['2027-05-02','London',119,'15:45'],['2027-05-16','Cardiff',3,'15:00'],['2027-05-23','Coventry',18,'15:30'],
 ['2027-06-06','London',120,'15:45'],['2027-06-20','Southampton',48,'16:00'],['2027-06-27','Sheffield',31,'15:00'],
 ['2027-07-04','London',121,'15:45'],['2027-07-11','Cardiff',4,'15:00'],['2027-07-18','Coventry',19,'15:30'],
 ['2027-08-01','London',122,'15:45'],['2027-08-08','Southampton',49,'16:00'],['2027-08-15','Sheffield',32,'15:00'],
 ['2027-09-05','London',123,'15:45'],['2027-09-19','Cardiff',5,'15:00'],['2027-09-26','Coventry',20,'15:30'],
 ['2027-10-03','London',124,'15:45'],['2027-10-10','Southampton',50,'16:00'],['2027-10-17','Sheffield',33,'15:00'],
 ['2027-11-07','London',125,'15:45'],['2027-11-14','Cardiff',6,'15:00'],['2027-11-21','Coventry',21,'15:30'],['2027-11-28','Sheffield',34,'15:00'],
 ['2027-12-05','London',126,'15:45',{motif:'festive'}],['2027-12-12','Southampton',51,'16:00',{motif:'festive',c1:'#e3121d'}]
].map(([date,city,n,time,x={}])=>({id:date+'-'+city.toLowerCase(),date,city,time,name:typeof n==='number'?`Live In ${city} ${n}`:n,venue:VENUES[city],x}));
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th'),longDate=iso=>{const d=new Date(iso+'T12:00');return d.toLocaleDateString('en-GB',{weekday:'long'})+' '+ord(d.getDate())+' '+d.toLocaleDateString('en-GB',{month:'long'})};
const blankFighter=(name='')=>({name,line:'',img:'',s:1,x:0,y:0,flip:false});
function projectFor(s){ // a new project, filled in from a show (or empty for another promotion)
  const x=s?s.x:{},m=x.motif||'grit',C=s?COLOURS[s.city]:['#e3121d','#2356d8'];
  const p={v:1,showId:s?s.id:'',showName:s?s.name:'',promo:s?'revpro':'other',top:x.top||(s?'Pro Wrestling At Its Best':''),title:x.title||(s?s.name:'Your show title'),kick:x.kick||'',type:'',date:s?longDate(s.date):'',iso:s?s.date:'',venue:s?s.venue:'',web:s?'revolutionprowrestling.com':'',web2:s?'www.revproondemand.com':'',
   card1:draw.MOTIF[m].cards[0],card2:draw.MOTIF[m].cards[1],day:s?'This '+new Date(s.date+'T12:00').toLocaleDateString('en-GB',{weekday:'long'}):'Tonight',win:0,a:blankFighter(x.a),b:blankFighter(x.b),
   look:'city',c1:x.c1||C[0],c2:x.c2||C[1],motif:m,city:s?s.city:'City',cityImg:'',bgImg:'',bgMode:'mood',styleId:'',tstyle:x.tstyle||'block',logoImg:'',sb:true,wire:true,soft:false,music:'built',bpm:99,start:0,fx:.42};
  if(x.demo){Object.assign(p.a,{img:'jj',s:1.03,x:0,y:.012});Object.assign(p.b,{img:'sha',s:1,x:0,y:.005})}
  return p}
const FONTS=['900 40px BC','600 40px BC','40px KS','40px Anton','40px Marker','40px Elite'];
async function loadBase(){const f=FONTS.map(x=>document.fonts.load(x,'Ab1'));const L=(k,u)=>new Promise(r=>{const i=new Image();i.onload=()=>{const c=draw.mk(i.naturalWidth,i.naturalHeight);c.getContext('2d').drawImage(i,0,0);IMG[k]=c;r()};i.onerror=()=>r();i.src=u});
  await Promise.all([...f,L('jj','assets/jj.webp'),L('sha','assets/sha.webp'),L('revpro','assets/revpro.png'),L('sb','assets/sb.png'),L('soton_m','assets/soton_m.webp'),L('soton_w','assets/soton_w.webp')])}
