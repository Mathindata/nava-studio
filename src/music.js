'use strict';
// Each note is [sixteenth, scale index or drum lane, length, velocity].
const families={
  'Iranian · Dastgāh & āvāz': {
    Shur:[0,150,300,500,700,800,1000],Mahur:[0,200,400,500,700,900,1100],
    Segah:[0,150,300,500,650,800,1000],Chahargah:[0,150,400,500,700,850,1100],
    Homayun:[0,150,400,500,700,800,1050],Nava:[0,200,350,500,700,800,1000],
    'Rast-Panjgah':[0,200,350,500,700,900,1050],'Abu Ata':[0,150,300,500,700,900,1000],
    'Bayat-e Tork':[0,150,400,500,700,900,1000],Afshari:[0,200,300,550,700,800,1000],
    Dashti:[0,200,300,500,650,800,1000],'Bayat-e Esfahan':[0,100,400,500,700,800,1050]
  },
  'Arabic · Maqam':{
    Rast:[0,200,350,500,700,900,1050],Bayati:[0,150,300,500,700,800,1000],
    Hijaz:[0,100,400,500,700,800,1000],'Hijaz Kar':[0,100,400,500,700,800,1100],
    Kurd:[0,100,300,500,700,800,1000],Ajam:[0,200,400,500,700,900,1100],
    Nahawand:[0,200,300,500,700,800,1000],Nikriz:[0,200,300,600,700,900,1000],
    'Nawa Athar':[0,200,300,600,700,800,1100],Suznak:[0,200,350,500,700,800,1100],
    'Bayati Shuri':[0,150,300,500,600,900,1000],'Hijaz Rast':[0,100,400,500,700,900,1050]
  },
  'Western':{
    Major:[0,200,400,500,700,900,1100],'Natural minor':[0,200,300,500,700,800,1000],
    'Harmonic minor':[0,200,300,500,700,800,1100],Dorian:[0,200,300,500,700,900,1000],
    Phrygian:[0,100,300,500,700,800,1000],Lydian:[0,200,400,600,700,900,1100],
    Mixolydian:[0,200,400,500,700,900,1000],Locrian:[0,100,300,500,600,800,1000]
  },
  'East Asia · Chinese modes':{
    Gong:[0,200,400,700,900],Shang:[0,200,500,700,1000],Jue:[0,300,500,800,1000],
    Zhi:[0,200,500,700,900],Yu:[0,300,500,700,1000]
  },
  'East Asia · Japan & Okinawa':{
    'Hirajōshi':[0,200,300,700,800],'In Sen':[0,100,500,700,1000],'Ryūkyū':[0,400,500,700,1100]
  }
};
const scales=Object.assign({},...Object.values(families));
const roots='C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');
const meters=['2/4','3/4','4/4','5/4','5/8','6/8','7/8','9/8','10/8','12/8'];
const bar=m=>{let [a,b]=m.split('/');return 16*a/b};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const copy=o=>JSON.parse(JSON.stringify(o));
const duo='Tombak + Daf';
const topRow=q=>q.tune.length*2;
const mapRow=(r,from,to)=>Math.round(r*to/from);
function adaptNotes(ns,from,to,N,drumVoice){
 return normalize(ns.map(([x,r,l,v])=>[x,drumVoice?r%lanes(drumVoice).length:mapRow(r,from,to),l,v]),N)
}
function retune(project,scale,tune,root){
 const q=copy(project),before=q.tune.length;
 let merged=0;
 if(before!==tune.length)for(let a of q.patterns)a.notes=a.notes.map((ns,i)=>{
  if(isDrum(q.tracks[i].v))return ns;
  const next=adaptNotes(ns,before,tune.length,2*bar(q.meter));
  merged+=ns.length-next.length;return next
 });
 q.scale=scale;q.tune=[...tune];q.root=root;
 return {q,merged}
}
function changeDrum(q,i,v){
 const size=lanes(v).length;
 let merged=0;
 if(lanes(q.tracks[i].v).length>size)for(let a of q.patterns){
  const src=a.notes[i],next=adaptNotes(src,7,7,bar(q.meter)*2,v);
  merged+=src.length-next.length;a.notes[i]=next
 }
 q.tracks[i].v=v;return merged
}
const pitch=(p,r,t)=>48+p.root+12*(Math.floor(r/p.tune.length)+(t?.oct||0))+p.tune[r%p.tune.length]/100;
function label(p,r){
  let n=pitch(p,r),semi=Math.round(n),d=Math.round((n-semi)*100);
  return roots[semi%12]+(d===-50?'↓':d?(d>0?'+':'−')+Math.abs(d)+'¢ ':'')+(Math.floor(semi/12)-1);
}
// GM program, symbol, partials, attack, decay constant, release, gain
const voices={
  Santur:[15,'santur',[1,.4,.28,.04,.14,.06,.03],.003,.45,.48,.77],
  'Soft Piano':[0,'keys',[1,.32,.15,.055,.02],.009,1.15,.27,.83],
  'Warm Bass':[33,'bass',[1,.28,.08,.046],.012,1.45,.13,1.05],
  Oud:[24,'oud',[1,.61,.26,.16,.03],.005,.29,.18,.9],
  'Ney Flute':[73,'flute',[1,.11,.16,.04,.03],.065,3,.23,.68],
  Marimba:[12,'mallets',[1,0,0,.27,0,0,0,0,.1],.003,.22,.16,.98],
  'Glass Bell':[10,'mallets',[1,.12,0,.27,0,.1],.003,.84,.8,.7],
  'Silk Strings':[48,'strings',[1,.46,.22,.18,.14,.1,.075,.06,.05],.12,5,.5,.52],
  'Cloud Pad':[89,'wave',[1,.26,.17,.04],.16,5,.65,.64],
  'Reed Organ':[20,'keys',[1,.61,.16,.25,.04,.09],.018,10,.08,.59],
  'Pulse Lead':[80,'wave',[1,0,.33,0,.2,0,.14,0,.11],.012,2,.09,.57],
  'Sub Bass':[38,'bass',[1,.09,.02],.01,2,.1,1.1],
  'Drive Guitar':[29,'bass',[1,.79,.56,.51,.28,.25,.2,.13,.09],.005,1.04,.12,.64],
  Harpsichord:[6,'keys',[1,.55,.41,.2],.003,.5,.16,.7],'Classical Guitar':[24,'oud',[1,.45,.27,.08],.006,.57,.2,.75],
  'Concert Flute':[73,'flute',[1,.12,.08],.043,4,.16,.7],Cello:[42,'strings',[1,.6,.31,.13],.05,6,.18,.6],Violin:[40,'strings',[1,.69,.38,.18],.04,6,.21,.5],Clarinet:[71,'flute',[1,.08,.47,.04],.04,4,.15,.6],Harp:[46,'santur',[1,.26,.1],.005,.68,.26,.7],
  Tombak:[0,'tombak'],Daf:[0,'daf'],[duo]:[0,'tombak'],
  'Drum Kit':[0,'drum'],'Frame Drum':[0,'drum'],'Electro Kit':[0,'drum']
};
const isDrum=v=>voices[v].length===2;
const lanes=v=>v===duo?['Tom','Bak','Riz','Daf low','Daf rim','Rings']:v==='Tombak'?['Tom','Bak','Riz']:v==='Daf'?['Low','Rim','Rings']:v==='Frame Drum'?['Dum','Tak','Jingle']:['Kick','Snare','Hat'];
const midiDrums=v=>v===duo?[64,62,63,41,60,54]:v==='Tombak'?[64,62,63]:v==='Daf'?[41,60,54]:[36,38,42];
const grooves={
  'Tombak & Daf':['4/4','D..T..T.D...T..T','....x.........x.'],
  'Daf circle':['6/8','D..TT.D...T.','..x.....x...'],
  'Straight pop':['4/4','D...T...D...T...','x.x.x.x.x.x.x.x.'],
  'Broken beat':['4/4','D...T..D..D.T...','x.x.xx..x.x.x.x.'],
  'Four on the floor':['4/4','D...B...D...B...','..x...x...x...x.'],
  'Maqsum':['4/4','D.T...T.D...T...',''], 'Baladi':['4/4','D.D...T.D...T...',''],
  'Malfuf':['2/4','D..T..T.',''], 'Waltz':['3/4','D...T...T...','..x...x...x.'],
  'Persian 6/8':['6/8','D...T.D.T.T.','x.x.x.x.x.x.'],
  'Slow six':['6/8','D.....T.....','x.x.x.x.x.x.'],
  'Seven · 2+2+3':['7/8','D...T...D...T.','x.x.x.x.x.x.x.'],
  'Five · 3+2':['5/8','D...T.D.T.','x.x.x.x.x.'],
  'Samai Thaqil':['10/8','D.....T...D.D.T.....','']
};
const motifs={'Rising question':[0,1,2,4,3,4],'Stepwise return':[4,3,2,1,0],'Upper neighbor':[2,3,2,1,2],'Lower turn':[3,2,3,4,3,2],'Broken triad':[0,2,4,7,4,2],'Descending sequence':[5,4,3,4,3,2,1,0],'Open fifths':[0,4,7,4],'Arch':[0,2,3,4,5,4,2,0]};
const chords={'I – V – vi – IV':[0,4,5,3],'ii – V – I – I':[1,4,0,0],'I – IV – V – I':[0,3,4,0],'vi – IV – I – V':[5,3,0,4],'i – VII – VI – V':[0,6,5,4],'i – iv – v – i':[0,3,4,0]};
const colors=['#8358ed','#16ad99','#efa42e','#f36f68','#498be6','#d764b1','#8e8960','#5265be'];
function drumNotes(name,voice='Drum Kit'){
 let [m,s,h]=grooves[name],a=[];
 for(let i=0;i<bar(m)*2;i++){
  let k=i%bar(m),c=s[k];
  if(c==='D'||c==='B')a.push([i,0,1,105]);
  if(c==='T'||c==='B')a.push([i,1,1,89]);
  if(h[k])if(h[k]==='x')a.push([i,2,1,k%4?55:78]);
 }
 if(voice===duo){
  for(let n of a)if(n[1]===2&&n[0]%bar(m)!==bar(m)-2){n[1]=5;n[3]=46}
  for(let j=0;j<bar(m)*2;j+=bar(m)){
   a.push([j,3,1,75],[j+Math.floor(bar(m)/2),4,1,62])
  }
 }
 return a
}
function track(v,i){return {v,oct:v.includes('Bass')?-1:0,vol:[81,60,72,69][i]||70,pan:[6,-21,0,10][i]||0,mute:false,solo:false,color:i}}
function seed(blank=false){
 let tracks=['Santur','Soft Piano','Warm Bass',duo].map(track);
 let patterns=[0,1,2].map((i)=>{
 let lead=[
 [[0,7,2],[2,9,2],[4,11,3],[7,10,1],[8,9,2],[10,8,1],[11,9,1],[12,11,2],[14,12,2],[16,14,3],[19,13,1],[20,11,2],[22,12,1],[23,11,1],[24,9,3],[27,8,1],[28,7,4]],
 [[0,11,3],[3,12,1],[4,13,2],[6,11,2],[8,10,3],[11,8,1],[12,9,4],[16,12,2],[18,11,2],[20,10,3],[23,9,1],[24,8,2],[26,9,1],[27,8,1],[28,7,4]],
 [[0,14,4],[4,12,2],[6,11,2],[8,9,4],[12,10,2],[14,11,2],[16,8,3],[19,9,1],[20,8,4],[24,7,8]]][i];
 let keys=[],bass=[];
 let roots=[[0,3,2,0],[4,3,1,0],[2,3,4,0]][i];
 roots.forEach((d,k)=>{
   let x=k*8;
   keys.push([x,d+4,4,75],[x+4,d+2,3,67],[x+6,d+4,2,64]);
   bass.push([x,d,5,98],[x+6,d,2,77]);
 });
 return {name:'Pattern '+String.fromCharCode(65+i),notes:blank?[[],[],[],[]]:[lead.map(([x,r,l])=>[x,r,l,x%4?83:102]),keys,bass,drumNotes(i===1?'Maqsum':'Tombak & Daf',duo)]}
 });
 return {format:'Nava1',name:blank?'Untitled song':'Tehran at Dusk',root:2,scale:'Shur',tune:[...scales.Shur],bpm:104,meter:'4/4',swing:0,master:78,tracks,patterns:blank?patterns.slice(0,1):patterns,seq:blank?[[0,1]]:[[0,2],[1,1],[0,1],[2,1]]}
}
function normalize(notes,N){
 let out=[];
 for(let [x,r,l,v] of [...notes].sort((a,b)=>a[0]-b[0])){
   if(x>=N||x<0||r<0||r>24)continue;
   let prev=out.findLast(z=>z[1]===r);
   if(prev&&prev[0]===x)continue;
   if(prev&&prev[0]+prev[2]>x)prev[2]=x-prev[0];
   out.push([x,r,Math.min(l,N-x),v]);
 }return out
}
function retime(notes,from,to,drums){
 let f=bar(to)/bar(from),N=bar(to)*2;
 return normalize(notes.map(([x,r,l,v])=>{let a=Math.min(N-1,Math.round(x*f));return [a,r,drums?1:Math.max(1,Math.round((x+l)*f)-a),v]}),N)
}
function meterChange(p,m){
 let lost=0;
 for(let pat of p.patterns)pat.notes=pat.notes.map((arr,i)=>{let a=retime(arr,p.meter,m,isDrum(p.tracks[i].v));lost+=arr.length-a.length;return a});
 p.meter=m;return lost
}
function validate(p){
 const ok=b=>{if(!b)throw Error('Invalid or unsupported Nava project')},int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b,str=x=>typeof x==='string'&&x.trim()&&x.length<=48;
 ok(p.format==='Nava1'&&str(p.name)&&str(p.scale)&&meters.includes(p.meter)&&int(p.bpm,35,240)&&int(p.swing,0,75)&&int(p.root,0,11)&&int(p.master,0,100));
 ok(Array.isArray(p.tune)&&int(p.tune.length,4,12)&&p.tune[0]===0&&p.tune.every((x,i)=>int(x,0,1199)&&(!i||x>p.tune[i-1])));
 ok(Array.isArray(p.tracks)&&int(p.tracks.length,1,8)&&Array.isArray(p.patterns)&&int(p.patterns.length,1,48)&&Array.isArray(p.seq)&&int(p.seq.length,1,96));
 for(let t of p.tracks)ok(Object.hasOwn(voices,t.v)&&int(t.color,0,7)&&int(t.oct,-2,2)&&int(t.vol,0,100)&&int(t.pan,-100,100)&&typeof t.solo==='boolean'&&typeof t.mute==='boolean');
 ok(p.tracks.filter(t=>isDrum(t.v)).length<=1&&p.tracks.some(t=>!isDrum(t.v)));
 for(let a of p.patterns){
   ok(str(a.name)&&Array.isArray(a.notes)&&a.notes.length===p.tracks.length);
   a.notes.forEach((ns,i)=>{let drum=isDrum(p.tracks[i].v),N=2*bar(p.meter);
    ok(Array.isArray(ns)&&ns.length<=N*25);
    for(let n of ns)ok(Array.isArray(n)&&n.length===4&&int(n[0],0,N-1)&&int(n[1],0,drum?lanes(p.tracks[i].v).length-1:topRow(p))&&int(n[2],1,drum?1:N-n[0])&&int(n[3],1,127));
    ok(normalize(ns,N).reduce((s,n)=>s+n[2],0)===ns.reduce((s,n)=>s+n[2],0))
   })
 }
 for(let a of p.seq)ok(Array.isArray(a)&&a.length===2&&int(a[0],0,p.patterns.length-1)&&int(a[1],1,16));
 return p
}
const audible=(p,t)=>!t.mute&&(!p.tracks.some(t=>t.solo)||t.solo);
const order=(p,idx)=>idx==null?p.seq.flatMap(([k,n])=>Array(n).fill(k)):[idx];
const swingTime=(p,x)=>x+(x%2?p.swing/200:0);
const stepSec=p=>15/p.bpm;
