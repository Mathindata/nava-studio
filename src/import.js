// Read bounded PPQN format 0/1 Standard MIDI Files. No external dependencies.
function parseSMF(bytes){
 let a=new Uint8Array(bytes),pos=0,end=a.length;
 function fail(s='Incomplete or invalid MIDI file.'){throw Error(s)}
 function byte(){if(pos>=end)fail();return a[pos++]}
 const word=()=>byte()*256+byte(),long=()=>word()*65536+word(),tag=()=>String.fromCharCode(byte(),byte(),byte(),byte());
 function vlq(){let n=0;for(let j=0;j<4;j++){let x=byte();n=n*128+(x&127);if(x<128)return n}fail()}
 if(tag()!=='MThd')fail();let h=long();if(h<6||h+8>a.length)fail();
 let type=word(),count=word(),ppq=word();pos=8+h;
 if(type>1||!ppq||ppq>32767||count>256)fail('Use type 0 or 1 MIDI with a ticks-per-quarter time base and up to 256 tracks.');
 let bpm=0,meter='',notes=[],length=0,changes=0,clock=[];
 for(let t=0;t<count;t++){
  end=a.length;if(tag()!=='MTrk')fail();let size=long();end=pos+size;if(end>a.length)fail();
  let clk=0,run=0,active=new Map(),name='',channels=Array.from({length:16},()=>({prog:0,bend:0,msb:127,lsb:127,range:2}));
  const tick=()=>clk*4/ppq;
  while(pos<end){
   clk+=vlq();let s=byte();if(s<128){if(!run)fail();pos--;s=run}
   if(s===255||s===240||s===247){
    run=0;let code=s===255?byte():-1,len=vlq();if(pos+len>end)fail();
    if(code===81&&len===3){clock.push({x:tick(),bpm:6e7/(a[pos]*65536+a[pos+1]*256+a[pos+2])});if(!bpm)bpm=Math.round(6e7/(a[pos]*65536+a[pos+1]*256+a[pos+2]));else changes++}
    if(code===88&&len>=2){clock.push({x:tick(),meter:a[pos]+'/'+2**a[pos+1]});if(!meter)meter=a[pos]+'/'+2**a[pos+1];else changes++}
    if(code===3)name=new TextDecoder().decode(a.subarray(pos,pos+Math.min(len,80)));
    pos+=len;if(code===47){pos=end;break}continue
   }
   if(s>=240)fail();run=s;
   let c=s%16,k=s>>4,x=byte(),y=k===12||k===13?0:byte(),ch=channels[c],key=c*128+x;
   if(x>127||y>127)fail();
   if(k===12)ch.prog=x;
   if(k===14)ch.bend=(x+y*128-8192)/8192;
   if(k===11){
    if(x===101)ch.msb=y;if(x===100)ch.lsb=y;
    if(x===6&&!ch.msb&&!ch.lsb)ch.range=y
   }
   if(k===8||k===9){
    if(active.has(key)){active.get(key).end=tick();active.delete(key)}
    if(k===9&&y){
     if(notes.length>=60000)fail('Use a shorter MIDI extract with at most 60,000 note starts.');
     let n={x:tick(),key:x,f:x+ch.range*ch.bend,v:y,group:c===9?'drums':type?'track'+t:'channel'+c,prog:ch.prog,name};
     active.set(key,n);notes.push(n)
    }
   }
  }
  for(let n of active.values())n.end=Math.max(tick(),n.x+1);
  length=Math.max(length,tick())
 }
 if(!notes.length)fail('No MIDI note events found.');
 return {notes,bpm:bpm||120,meter:meter||'4/4',length,changes,clock}
}
function convertSMF(data,base,title){
 let q=seed(true),dr=data.notes.some(n=>n.group==='drums'),groups=[...new Set(data.notes.map(n=>n.group))].filter(k=>k!=='drums');
 if(groups.length+(dr?1:0)>8)throw Error('Use a MIDI extract with at most eight parts including drums.');
 q.name=title.trim().slice(0,48)||'Imported song';q.root=base.root;q.scale=base.scale;q.tune=[...base.tune];
 q.bpm=clamp(data.bpm,35,240);q.meter=meters.includes(data.meter)?data.meter:'4/4';
 let N=bar(q.meter)*2,L=Math.max(1,Math.ceil(data.length/N),...data.notes.map(n=>Math.floor(Math.round(n.x)/N)+1));
 if(L>48)throw Error('Use a MIDI extract of 96 bars or less.');
 if(!groups.length)groups.push('lead');
 if(dr)groups.push('drums');
 q.patterns=Array.from({length:L},(_,i)=>({name:'Part '+(i+1),notes:groups.map(()=>[])}));
 q.seq=q.patterns.map((a,i)=>[i,1]);
 let adjusted=0,folded=0,merged=0,splits=0;
 q.tracks=groups.map((g,i)=>{
  let ns=data.notes.filter(n=>n.group===g),n=ns[0],d=g==='drums',voice=d?duo:Object.keys(voices).find(v=>!isDrum(v)&&voices[v][0]===n?.prog)||'Soft Piano';
  if(n&&Object.hasOwn(voices,n.name)&&isDrum(n.name)===d)voice=n.name;
  let t=track(voice,i);if(!ns.length)return t;
  if(!d){
    let mid=ns.reduce((s,n)=>s+n.f,0)/ns.length;
    t.oct=clamp(Math.round((mid-60-q.root)/12),-2,2)
  }
  let pitches=Array.from({length:topRow(q)+1},(_,r)=>pitch(q,r,t));
  for(let n of ns){
   let x=Math.round(n.x),end=d?x+1:Math.min(N*L,Math.max(x+1,Math.round(n.end))),r;
   if(d){
    let lane=midiDrums(voice).indexOf(n.key);
    r=lane>=0?lane:n.key<=36?0:[37,38,39,40].includes(n.key)?1:voice===duo?5:2
   }
   else{
    let f=n.f;
    while(f<pitches[0]-.5)f+=12;
    while(f>pitches[topRow(q)]+.5)f-=12;
    if(Math.abs(f-n.f)>1)folded++;
    r=pitches.reduce((best,v,j)=>Math.abs(f-v)<Math.abs(f-pitches[best])?j:best,0);
    if(Math.abs(f-pitches[r])>.005)adjusted++
   }
   while(x<end){
    let len=Math.min(N-x%N,end-x);
    q.patterns[Math.floor(x/N)].notes[i].push([x%N,r,len,n.v]);x+=len;if(x<end)splits++
   }
  }
  return t
 });
 for(let a of q.patterns)a.notes=a.notes.map(ns=>{let arr=normalize(ns,N);merged+=ns.length-arr.length;return arr});
 return {q:validate(q),adjusted,folded,merged,splits}
}
function importDialog(data,title){
 let presets=tuningOptions(p),names=presets.map(s=>s.name),result;
 form('Import MIDI',sub('Choose the source tuning. Notes snap to its nearest degree. Then change scales in the studio to hear a new version.')+
 row(select('Root','mr',roots,p.root),select('Source scale','ms',names,names.indexOf(p.scale)))+
 '<div id="stats" class="box"></div>'+sub('Sixteenth-note grid. Each MIDI track (or type 0 channel) gets one voice. Only the initial meter, tempo and note-on bends are used. General MIDI percussion maps to hand drums.'),'Import as new project',()=>{if(result)loadProject(result.q)});
 function update(){
  let {name:scale,tune}=presets[+$('ms').value];result=convertSMF(data,{root:+$('mr').value,scale,tune},title);
  let {q,adjusted,folded,merged,splits}=result;
  $('stats').innerHTML=sub(`<b>${q.patterns.length*2} bars · ${q.bpm} BPM · ${q.meter}</b><br>${data.notes.length} notes · ${adjusted} snapped to scale · ${folded} shifted by octaves · ${merged} merged · ${splits} split at pattern boundaries${data.changes?' · later tempo or meter events ignored':''}${data.meter!==q.meter?' · unsupported meter replaced':''}`)
 }
 $('mr').onchange=$('ms').onchange=update;update()
}

