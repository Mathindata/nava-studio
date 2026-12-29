// Retain the full MIDI range and off-grid note times. No editor quantization.
const scoreVoices=['Score instruments','Soft Piano','Harpsichord','Classical Guitar','Silk Strings','Cello','Concert Flute','Harp','Marimba','Santur','Oud','Ney Flute'];
const beatChoices=['Original meter',...Object.keys(grooves)];
const stamp=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function sourceClock(data){
 const map=[{x:0,bpm:data.bpm,meter:data.meter}];
 for(const change of [...data.clock].sort((a,b)=>a.x-b.x)){
  const prev=map.at(-1);
  if(change.x===prev.x)Object.assign(prev,change);else map.push({...prev,...change})
 }
 if(map.length>6000||data.length>160000||map.some(m=>m.bpm<4||m.bpm>1200||!Number.isFinite(m.bpm)||bar(m.meter)<1||bar(m.meter)>128))throw Error('Unsupported tempo or meter in this file.');
 let seconds=0,pulse=0;
 for(let j=0;j<map.length;j++){
  const m=map[j],next=map[j+1]?.x??data.length;
  m.seconds=seconds;m.pulse=pulse;
  seconds+=(next-m.x)*15/m.bpm;pulse+=(next-m.x)/bar(m.meter)
 }
 function clockAt(x){
  let a=0,b=map.length;
  while(a+1<b){let k=(a+b)>>1;if(map[k].x<=x)a=k;else b=k}
  return map[a]
 }
 function time(x){let m=clockAt(x);return m.seconds+(x-m.x)*15/m.bpm}
 function bars(x){let m=clockAt(x);return m.pulse+(x-m.x)/bar(m.meter)}
 return {time,bars,map,seconds,pulse}
}
function scorePitch(f,original,scale,root){
 const src=original.minor?scales['Natural minor']:scales.Major;
 const oct=Math.floor((f-original.root)/12),within=f-original.root-oct*12;
 let d=0;
 for(let j=1;j<=7;j++)if(Math.abs((src[j]??1200)/100-within)<Math.abs(src[d]/100-within))d=j;
 // Preserve accidentals relative to the nearest source degree.
 const to=Math.round(d*scale.length/7);
 const value=12*oct+root+(scale[to]??1200)/100+within-(src[d]??1200)/100;
 return clamp(value,0,127)
}
function decodeWork(entry){
 const data=parseSMF(entry.bytes||unbase(entry.data));
 data.notes.sort((a,b)=>a.x-b.x);
 const clock=sourceClock(data);
 if(!clock.seconds||clock.seconds>7200)throw Error('Choose a score under two hours.');
 return {entry,data,clock,flat:data.notes.every(n=>n.v===data.notes[0].v)}
}
function scorePath(work,settings){
 const {entry,data,clock}=work;
 const {mode,voice,beat,speed,change,from,to}=settings;
 const config={...entry,root:settings.home,minor:settings.minor};
 const rangeStart=from-1,rangeEnd=to;
 const replace=change&&beat>0,groove=beatChoices[beat],L=replace?bar(grooves[groove][0]):0;
 const meterAt=x=>replace&&x>=rangeStart&&x<rangeEnd?grooves[groove][0]:null;
 const altered=x=>change&&x>=rangeStart&&x<rangeEnd;
 const points=[...new Set([...clock.map.map(m=>m.x),...([rangeStart,rangeEnd].filter(p=>p>0&&p<clock.pulse).map(p=>{
  const m=clock.map.findLast(z=>z.pulse<=p);return m.x+(p-m.pulse)*bar(m.meter)
 }))])].sort((a,b)=>a-b);
 let shift=0,seconds=0;
 const markers=points.map((x,j)=>{
  const src=clock.map.findLast(m=>m.x<=x),pulse=clock.bars(x),newMeter=meterAt(pulse+1e-7),meter=newMeter||src.meter;
  const bpm=src.bpm*speed,ratio=bar(meter)/bar(src.meter);
  const marker={offset:shift,seconds,x,q:{bpm,meter},ratio,name:(altered(pulse+1e-7)?mode?.name||'Original pitches':'Source')+' · '+meter};
  const steps=((points[j+1]??data.length)-x)*ratio;
  shift+=steps;seconds+=steps*15/bpm;return marker
 });
 function pos(x){
  let a=0,b=markers.length;
  while(a+1<b){const k=(a+b)>>1;if(markers[k].x<=x)a=k;else b=k}
  const m=markers[a],d=(x-m.x)*m.ratio;
  return [m.offset+d,m.seconds+15*d/m.q.bpm]
 }
 const base={...seed(true),name:entry.title,master:84,tracks:[],seq:[],patterns:[]},events=[],parts=new Map();
 function part(program,drum){
  const v=drum?duo:voice?scoreVoices[voice]:Object.keys(samplePrograms).find(k=>samplePrograms[k]===program)||'Soft Piano';
  const id=drum?'dr':voice?'solo':program;
  if(!parts.has(id)){
   const i=base.tracks.length,t={...track(v,i%8),vol:drum?51:81,pan:drum?0:[0,-10,11,-20,21][i%5]};
   if(!voice&&!drum)t.program=program;
   if(!drum&&program===1)t.program=voice?undefined:0;
   base.tracks.push(t);parts.set(id,i)
  }
  return parts.get(id)
 }
 for(const [serial,note] of data.notes.entries()){
  const {x,end,v,prog,group}=note,dr=group==='drums',pulse=clock.bars(x),edit=altered(pulse);
  if(dr&&edit&&replace)continue;
  const i=part(prog,dr);
  const f=edit?(mode?scorePitch(note.f,config,mode.tune,settings.root):clamp(note.f+settings.root-settings.home,0,127)):note.f;
  const [tick,at]=pos(x),[off,finish]=pos(end);
  const r=dr?(note.key<=36?0:note.key<42?1:5):0;
  // Add a light phrase contour to mechanically uniform keyboard scores.
  const accent=work.flat&&prog===0?4*Math.cos(2*Math.PI*pulse)+5*Math.sin(Math.PI*pulse/2)+clamp((f-60)*.19,-5,6):0;
  const velocity=dr?v:clamp(Math.round(80+(v-90)*.68+accent),16,115);
  const n=[0,r,1,velocity,dr?undefined:f,serial];
  events.push({q:base,i,n,x:tick,d:Math.max(.01,off-tick),at,dur:Math.max(.02,finish-at)})
 }
 if(replace){
  const pattern=drumNotes(groove,duo).filter(n=>n[0]<L),i=part(0,true);
  for(let barNo=rangeStart;barNo<Math.min(rangeEnd,clock.pulse);barNo++){
   for(const n of pattern){
    const pulse=barNo+n[0]/L;
    if(pulse>=clock.pulse)continue;
    const m=clock.map.findLast(t=>t.pulse<=pulse),[x,at]=pos(m.x+bar(m.meter)*(pulse-m.pulse));
    events.push({q:base,i,n,x,at,d:Math.min(1,shift-x),dur:.08})
   }
   if(events.length>80000)throw Error('Use a shorter percussion range.')
  }
 }
 events.sort((a,b)=>a.at-b.at);
 return {events,seconds,offset:shift,markers,base}
}
let currentWork,fullSettings,roomPath,scaleChoices,localWork,renderBusy=false;
const scoreOptions=()=>localWork?[localWork,...scores]:scores;
function scoreRoom(id){
 stop(true);silencePreview();
 const list=scoreOptions();
 const entry=list.find(s=>s.id===(id??currentWork?.entry.id))||scores[0];
 try{currentWork=decodeWork(entry)}catch(e){return toast(e.message)}
 const {clock,data}=currentWork;
 const total=Math.ceil(clock.pulse-1e-7);
 scaleChoices=[null,...tuningOptions(p)];
 fullSettings={mode:null,voice:0,beat:0,change:false,speed:1,from:1,to:total,root:entry.root,home:entry.root,minor:entry.minor};
 modal('Full scores · '+scores.length,`<div class="scoreTop">${plain('shorts','Songs & excerpts')}${plain('fullImport','Open MIDI')}${plain('sounds','Sounds')}</div>
 <div class="scoreBox">
 <div class="scoreSide"><input id="scoreQuery" type="search" placeholder="Search composer or title" aria-label="Search scores">
 <div id="scoreList"></div></div>
 <div class="scoreMain">
 <span class="tiny">${esc(entry.composer)} · ${data.notes.length.toLocaleString()} notes · ${data.meter} opening</span>
 <h2>${esc(entry.title)}</h2>
 <div class="scorePlot"><canvas width="1040" height="185" id="scoreShape"></canvas><span id="scoreHead"></span></div>
 <div class="row"><input id="seekFull" aria-label="Position" type="range" min="0" max="10000" value="0"><span id="elapsed"></span></div>
 <div class="row">${primary('fullListen','Play')}${plain('fullStop','Stop')}${plain('scoreLink','Copy link')}</div>
 <div class="row scoreAB">${plain('fullSource','Original')}${plain('fullChange','Variation')}</div>
 <div class="scoreControls">
 ${select('Instrument','scoreVoice',scoreVoices,0)}${select('Tempo','scoreSpeed',['65%','80%','90%','100%','110%','125%'],3)}
 ${tuningSelect('scoreTuning',[{family:'Unchanged',name:'Original pitches'},...scaleChoices.slice(1)],0)}
 ${select('New tonic','scoreRoot',roots,entry.root)}
 ${select('Rhythm','scoreBeat',beatChoices,0)}
 ${select('Source key','scoreHome',[...roots.map(x=>x+' major'),...roots.map(x=>x+' minor')],entry.root+(entry.minor?12:0))}
 ${field('From bar','scoreFrom',1,1,total)}${field('Through bar','scoreTo',total,1,total)}
 </div>
 <div class="tiny">Choose a tuning or rhythm for all or part of the score. Switch between versions at the same musical position. Ranges count from the first beat, including pickups.</div>
 <div class="row">${plain('fullWav','WAV')}${plain('fullMidi','MIDI')}${plain('fullOriginal','Source MIDI')}${plain('fullEdit','Edit bars')}</div>
 <div class="tiny" id="bankStatus">${esc(bankStatus)}</div>
 <div class="tiny">${entry.id?'<a target="_blank" rel="noopener" href="https://www.mutopiaproject.org/cgibin/piece-info.cgi?id='+entry.id+'">Mutopia · public domain</a> · '+esc(entry.source):'Private MIDI · this tab only'}</div></div></div>`);
 $('modal').classList.add('libraryOpen','fullRoom');$('modal').scrollTop=0;
 function filter(){
  const match=searchable($('scoreQuery').value);
  const rows=list.filter(s=>searchable(s.composer+' '+s.title).includes(match));
  $('scoreList').innerHTML=rows.map(s=>btn('chooseScore:'+s.id,'',s.composer+' '+s.title,s===entry?'on':'','<small>'+esc(s.composer)+'</small>'+esc(s.title))).join('')||'No matching score';
 }
 $('scoreQuery').oninput=filter;filter();
 const current=$('scoreList').querySelector('.on');
 if(current)$('scoreList').scrollTop=current.offsetTop;
 if(!entry.id)$('body').querySelector('[data-a=scoreLink]').disabled=true;
 $('seekFull').oninput=()=>{const go=!!audition;stopAudition();scoreCursor(+$('seekFull').value/10000);if(go)performScore()};
 $('scoreShape').onclick=e=>{const go=!!audition;stopAudition();scoreCursor(e.offsetX/e.target.clientWidth);if(go)performScore()};
 for(const el of all('.scoreControls select,.scoreControls input'))el.onchange=()=>{
  const a=fullSettings;
  a.home=+$('scoreHome').value%12;a.minor=+$('scoreHome').value>=12;
  a.voice=+$('scoreVoice').value;a.beat=+$('scoreBeat').value;
  a.speed=[.65,.8,.9,1,1.1,1.25][+$('scoreSpeed').value];
  if(el.id==='scoreHome')$('scoreRoot').value=a.home;
  a.root=+$('scoreRoot').value;a.mode=scaleChoices[+$('scoreTuning').value];
  a.from=num('scoreFrom',1,total);a.to=num('scoreTo',a.from,total);$('scoreFrom').value=a.from;$('scoreTo').value=a.to;
  switchScore(['scoreVoice','scoreSpeed'].includes(el.id)?a.change:true)
 };
 refreshScore(0)
}
function refreshScore(percent){
 roomPath=scorePath(currentWork,fullSettings);
 const g=$('scoreShape').getContext('2d'),events=roomPath.events;
 g.clearRect(0,0,1040,185);
 const high=events.reduce((m,e)=>Math.max(m,e.n[4]||0),1),low=events.reduce((m,e)=>Math.min(m,e.n[4]??128),127);
 for(const e of events){
  if(e.n[4]==null)continue;
  g.fillStyle=fullSettings.change?'#098578':'#7042d8';
  g.globalAlpha=.83;
  g.fillRect(1040*e.at/roomPath.seconds,164-145*(e.n[4]-low)/Math.max(1,high-low),Math.max(2,1040*e.dur/roomPath.seconds),4)
 }
 all('.scoreAB button').forEach((el,i)=>el.classList.toggle('on',i===Number(fullSettings.change)));
 scoreCursor(percent)
}
function switchScore(change){
 const active=!!audition;
 const i=roomPath.events.find(e=>e.at>=+$('seekFull').value/10000*roomPath.seconds&&e.n[5]!=null);
 const fraction=+$('seekFull').value/10000;
 stopAudition();fullSettings.change=change;refreshScore(fraction);
 if(i){const match=roomPath.events.find(e=>e.n[5]===i.n[5]);if(match)scoreCursor(match.at/roomPath.seconds)}
 if(active)performScore()
}
function scoreCursor(fraction){
 if(!$('seekFull'))return;
 const r=clamp(fraction,0,1);
 $('seekFull').value=Math.round(r*10000);$('scoreHead').style.left=r*100+'%';
 $('elapsed').textContent=stamp(r*roomPath.seconds)+' / '+stamp(roomPath.seconds);
 const b=$('body').querySelector('[data-a=fullListen]');b.textContent=audition?'Pause':'Play';b.setAttribute('aria-label',b.textContent)
}
async function performScore(){
 if(audition){stopAudition();scoreCursor(+$('seekFull').value/10000);return}
 audioOn();await samplesReady;
 if(!$('seekFull')||!$('modal').open||audition)return;
 const {events,seconds,base}=roomPath,begin=+$('seekFull').value/10000*seconds;
 const start=begin>=seconds-.03?0:begin,b=bus(ctx,base),v=audition={b,first:ctx.currentTime+.08-start};
 let j=0;while(j<events.length&&events[j].at+events[j].dur<start)j++;
 function tick(){
  if(v!==audition||!$('seekFull'))return;
  const pos=ctx.currentTime-v.first;
  if(pos>seconds+.5){stopAudition();scoreCursor(0);return}
  while(j<events.length&&events[j].at<=pos+.22){
   const e=events[j++],x=Math.max(start,e.at,pos);
   if(e.at+e.dur>x+.005)hit(b,base,e.i,e.n,v.first+x,e.at+e.dur-x)
  }
  scoreCursor(Math.max(pos,start)/seconds);v.timer=setTimeout(tick,36)
 }
 tick()
}
async function exportScore(kind){
 if(kind==='wav'&&renderBusy)return toast('A WAV is already rendering.');
 const {entry}=currentWork,{base,seconds,events}=roomPath,path=roomPath;
 const name=(entry.composer+' '+entry.title).replace(/[^\p{L}\p{N} -]/gu,'').slice(0,80);
 try{
  if(kind==='source')return download(new Blob([entry.bytes||unbase(entry.data)],{type:'audio/midi'}),'.mid',name+' source');
  if(kind==='mid')return download(midi(base,null,false,path),'.mid',name);
  
  if(seconds>900||events.length>28000)throw Error('Use MIDI for scores above 15 minutes or 28,000 notes.');
  renderBusy=true;
  toast('Rendering the score…');await samplesReady;
  const c=new OfflineAudioContext(2,Math.ceil(44100*(seconds+1)),44100),b=bus(c,base);
  for(const e of events)hit(b,base,e.i,e.n,e.at,e.dur);
  download(await wavBlob(c),'.wav',name);toast('WAV ready')
 }catch(e){toast(e.message)}finally{if(kind==='wav')renderBusy=false}
}
function extractScore(){
 const {entry,data,clock}=currentWork,a=fullSettings;
 const m=meters.includes(data.meter)?data.meter:data.meter==='3/8'?'3/4':'4/4';
 const atBar=p=>{const m=clock.map.findLast(z=>z.pulse<=p);return m.x+(p-m.pulse)*bar(m.meter)};
 const x=atBar(a.from-1),end=Math.min(atBar(a.to),x+bar(m)*96);
 const notes=data.notes.filter(n=>n.x<end&&n.end>x).map(n=>({...n,x:Math.max(0,n.x-x),end:Math.min(n.end,end)-x}));
 if(!notes.length)return toast('Choose a range with notes.');
 if(new Set(notes.map(n=>n.group)).size>8)return toast('Choose a score with at most eight parts for grid editing.');
 try{importDialog({...data,meter:m,notes,length:Math.min(end,data.length)-x},entry.title);toast('Source selection · up to 96 bars. The editor rounds to its grid, meter and pitch range.')}catch(e){toast(e.message)}
}
async function linkScore(){
 const id=currentWork.entry.id;if(!id)return;
 const url='https://mathindata.github.io/nava-studio/#score='+id;
 try{await navigator.clipboard.writeText(url);toast('Source link copied')}catch{toast(url)}
}
$('ownScore').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>10000000)throw Error('Choose a MIDI file under 10 MB.');
  const entry={id:0,composer:'Private',title:f.name.slice(0,70),bytes:new Uint8Array(await f.arrayBuffer()),root:0,minor:false};
  decodeWork(entry);localWork=entry;scoreRoom(0)
 }catch(e){toast(e.message)}
};
