// A plan references bars in the expanded source sequence. Keep fractional
// positions until the output stage so e.g. 16 attacks still fit a 6/8 bar.
function wholeSection(q){
 const {scale,tune,root,meter,bpm}=q;
 return {from:1,to:order(q).length*2,repeat:1,scale,tune,root,meter,bpm,groove:'Keep'}
}
function examplePlan(){
 const source=reading(historical[0]),first=wholeSection(source);
 return {format:'NavaSections1',source,sections:[first,{...first,scale:'Hijaz',tune:scales.Hijaz,meter:'6/8',groove:'Persian 6/8',bpm:72}]}
}
function checkPlan(plan){
 const ok=x=>{if(!x)throw Error('Check the section settings and source bar numbers.')};
 const between=(v,n,m)=>Number.isInteger(v)&&v>=n&&v<=m;
 const {sections,source}=plan;
 ok(plan.format==='NavaSections1'&&Array.isArray(sections)&&between(sections.length,1,32));
 const end=order(validate(source)).length*2;
 let count=0;
 for(const s of sections){
  ok(between(s.from,1,end)&&between(s.to,s.from,end)&&between(s.repeat,1,16));
  ok(meters.includes(s.meter)&&between(s.bpm,35,240)&&between(s.root,0,11));
  ok(typeof s.scale==='string'&&s.scale.trim()&&s.scale.length<=48&&validTuning(s.tune));
  ok(['Keep','Off'].includes(s.groove)||typeof s.groove==='string'&&Object.hasOwn(grooves,s.groove)&&grooves[s.groove][0]===s.meter);
  count+=(s.to-s.from+1)*s.repeat
 }
 if(count>4096)throw Error('Shorten the plan to 4,096 bars or less.');
 return plan
}
function sectionTimeline(plan){
 const {source,sections}=checkPlan(plan),sequence=order(source),B=bar(source.meter);
 const base={...source,tracks:source.tracks.slice()};
 let drums=base.tracks.findIndex(t=>isDrum(t.v));
 if(drums<0&&sections.some(s=>!['Off','Keep'].includes(s.groove))){
  drums=base.tracks.length;base.tracks.push(track(duo,drums))
 }
 const events=[],markers=[],bars=[];
 let seconds=0,offset=0;
 for(const [index,s] of sections.entries()){
  const q={...base,...s},L=bar(s.meter),unit=stepSec(q),factor=L/B;
  const fresh=['Keep','Off'].includes(s.groove)?[]:drumNotes(s.groove,q.tracks[drums].v).filter(n=>n[0]<L);
  markers.push({offset,seconds,q,index,name:(index+1)+' · '+roots[s.root]+' '+s.scale+' · '+s.meter});
  for(let pass=0;pass<s.repeat;pass++){
   for(let j=s.from-1;j<s.to;j++){
    const k=sequence[Math.floor(j/2)],start=j%2*B;
    bars.push({seconds,index,bar:j+1});
    function add(i,n,x,d){
     if(!audible(q,q.tracks[i]))return;
     events.push({q,i,n,at:seconds+x*unit,dur:d*unit*.96,x:offset+x,d});
     if(events.length>28000)throw Error('Shorten the plan to 28,000 notes or less.')
    }
    source.patterns[k].notes.forEach((ns,i)=>{
     if(i===drums&&s.groove!=='Keep')return;
     for(const [x,r,l,v] of ns){
      if(x>=start+B||x+l<=start||(x<start&&j!==s.from-1))continue;
      const a=Math.max(x,start),end=Math.min(x+l,start+B*(s.to-j));
      const row=i===drums?r:mapRow(r,source.tune.length,s.tune.length);
      add(i,[x,row,l,v],(swingTime(source,a)-start)*factor,(swingTime(source,end)-swingTime(source,a))*factor)
     }
    });
    for(const n of fresh)add(drums,n,n[0],1);
    seconds+=L*unit;offset+=L;
    if(seconds>599)throw Error('Shorten the plan to under ten minutes.')
   }
  }
 }
 events.sort((a,b)=>a.at-b.at);
 return {base,events,seconds,offset,markers,bars}
}
let suite,activePart=0;
const suiteKey='nava.sections.v1';
function startSuite(plan,index=0){
 silencePreview();stop(true);
 suite=copy(checkPlan(plan));activePart=index;showParts()
}
function useScore(q){
 const source=workingScore(q);
 let old=read(suiteKey,null);
 if(old&&JSON.stringify(old.source)===JSON.stringify(source)){
  try{return startSuite(old)}catch{}
 }
 startSuite({format:'NavaSections1',source,sections:[wholeSection(source)]})
}
function showParts(){
 stopAudition();
 const {source,sections}=suite,i=activePart,s=sections[i],total=order(source).length*2;
 const choices=tuningOptions(s),selected=choices.findIndex(t=>t.name===s.scale&&t.tune.join()===s.tune.join());
 const beats=['Keep','Off',...Object.keys(grooves).filter(k=>grooves[k][0]===s.meter)];
 const names=['Original rhythm','No percussion',...beats.slice(2)];
 const cut=s.from<s.to;
 modal('Arrange sections',`<div class="partHead"><strong>${esc(source.name)}</strong> · ${total} source bars</div>
 <div id="partStrip">${sections.map((a,j)=>btn('part:'+j,'','Edit section '+(j+1),i===j?'on':'',
 '<b>'+(j+1)+' · '+esc(roots[a.root]+' '+a.scale)+'</b><small>Bars '+a.from+'–'+a.to+' ×'+a.repeat+' · '+a.meter+'</small>')).join('')}</div>
 <div class="row">${primary('playParts','Play all')}${plain('onePart','Hear section')}${plain('stopParts','Stop')}</div>
 <div id="partTime" aria-live="off"></div>
 <div class="partFields">
 ${field('From bar','fromBar',s.from,1,total)}${field('To bar','toBar',s.to,1,total)}${field('Repeats','times',s.repeat,1,16)}
 ${select('Tonic','partKey',roots,s.root)}${tuningSelect('partMode',choices,selected)}
 ${select('Meter','partMeter',meters,meters.indexOf(s.meter))}${select('Rhythm','partBeat',names,beats.indexOf(s.groove))}
 ${field('BPM','partSpeed',s.bpm,35,240)}
 </div>
 <div class="row partEdits">${btn('splitPart','','Split range in half','border','Split',!cut||sections.length>=32)}${btn('duplicatePart','','Copy this section','border','Duplicate',sections.length>=32)}${btn('dropPart','','Remove this section','border','Remove',sections.length===1)}</div>
 <div class="tiny">Split a range, then edit either half. Duplicate it to hear the same bars with another tuning. Source notes stay unchanged.</div>
 <div class="row partOut">${plain('planFile','Save plan')}${plain('partWav','WAV')}${plain('partMidi','MIDI')}</div>
 <div class="tiny" id="planStatus">Save a plan to reopen via Projects. The studio Play button plays the source.</div>
 <div class="row">${plain('studioParts','Edit source')}${plain('backToSongs','Songs')}</div>`);
 $('modal').classList.add('partsOpen');
 $('modal').scrollTop=0;
 const tile=$('partStrip').children[i];
 $('partStrip').scrollLeft=tile.offsetLeft-6;
 for(const el of all('.partFields input,.partFields select'))el.onchange=()=>{
  stopAudition();
  const mode=choices[+$('partMode').value];
  s.from=num('fromBar',1,total);s.to=num('toBar',1,total);
  if(s.to<s.from){if(el.id==='toBar')s.from=s.to;else s.to=s.from}
  Object.assign(s,{scale:mode.name,tune:mode.tune,root:+$('partKey').value,repeat:num('times',1,16),bpm:num('partSpeed',35,240),meter:meters[+$('partMeter').value],groove:beats[+$('partBeat').value]});
  if(!['Keep','Off'].includes(s.groove)&&grooves[s.groove][0]!==s.meter)s.groove='Keep';
  if(el.tagName==='INPUT'){
   $('fromBar').value=s.from;$('toBar').value=s.to;$('times').value=s.repeat;$('partSpeed').value=s.bpm;
   tile.querySelector('small').textContent='Bars '+s.from+'–'+s.to+' ×'+s.repeat+' · '+s.meter;
   $('body').querySelector('[data-a="splitPart"]').disabled=s.from===s.to||sections.length>=32;
   saveLastParts();partStatus()
  }else updateParts()
 };
 partStatus()
}
function updateParts(){
 showParts();saveLastParts()
}
function saveLastParts(){
 $('planStatus').textContent=save(suiteKey,suite)?'Last edited plan saved on this device. Save a file before editing a different plan.':'Local save unavailable. Download the plan.'
}
function partStatus(){
 let x=$('partTime');if(!x)return;
 let s=suite.sections[activePart];
 x.textContent='Section '+(activePart+1)+' · '+s.meter+' · '+(s.groove==='Keep'?'Original rhythm':s.groove==='Off'?'No percussion':s.groove)
}
function modifyParts(action){
 let a=suite.sections,i=activePart,s=a[i];
 if(action==='drop'){if(a.length===1)return;a.splice(i,1);activePart=Math.min(i,a.length-1)}
 else{
  if(a.length>=32)return;
  const next=copy(s);
  if(action==='split'){if(s.from===s.to)return;s.to=Math.floor((s.from+s.to)/2);next.from=s.to+1}
  a.splice(i+1,0,next);activePart++
 }
 updateParts()
}
async function runParts(kind){
 silencePreview();
 try{
  checkPlan(suite);
  const name=suite.source.name.replace(/[^\p{L}\p{N} _-]/gu,'')+' - sections';
  if(kind==='save'&&new TextEncoder().encode(JSON.stringify(suite,null,2)).length>10000000)throw Error('Reduce the source to keep your plan under 10 MB.');
  if(kind==='save')return download(new Blob([JSON.stringify(suite,null,2)],{type:'application/json'}),'.nava.json',name);
  const single=kind==='single',timeline=sectionTimeline(single?{...suite,sections:[suite.sections[activePart]]}:suite);
  const {base,events,seconds,bars}=timeline;
  if(!events.length)throw Error('No audible notes. Check source layers and bar range.');
  if(kind==='midi')return download(midi(base,null,false,timeline),'.mid',name);
  if(kind==='wav'){
   toast('Rendering audio…');
   const c=new OfflineAudioContext(2,Math.ceil(44100*(seconds+1)),44100),b=bus(c,base);
   for(const e of events)hit(b,e.q,e.i,e.n,e.at,e.dur);
   download(await wavBlob(c),'.wav',name);return toast('WAV ready')
  }
  audioOn();
  let b=bus(ctx,base),v=audition={b,first:ctx.currentTime+.06},j=0,k=0,last=-1;
  function tick(){
   if(v!==audition)return;
   const now=ctx.currentTime-v.first;
   if(now>seconds+.7){stopAudition();return}
   while(j<events.length&&events[j].at<=now+.12){
    const e=events[j++];if(e.at>=now-.1)hit(b,e.q,e.i,e.n,v.first+e.at,e.dur)
   }
   while(k+1<bars.length&&bars[k+1].seconds<=now)k++;
   if(k!==last&&$('partTime')){
    last=k;const index=single?activePart:bars[k].index,s=suite.sections[index];
    $('partTime').textContent='Bar '+bars[k].bar+' · '+roots[s.root]+' '+s.scale+' · '+s.meter+' · '+s.bpm+' BPM';
    all('#partStrip button').forEach((el,m)=>el.classList.toggle('sounding',m===index))
   }
   v.timer=setTimeout(tick,27)
  }
  tick()
 }catch(err){toast(err.message)}
}
