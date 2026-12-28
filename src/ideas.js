let previewBus=null;
function silencePreview(){stopAudition();if(previewBus){previewBus.gain.disconnect();previewBus=null}}
function preview(q,i,ns){
 stop(true);silencePreview();audioOn();
 let b=previewBus=bus(ctx,q);b.strips[i].g.gain.value=.73;
 for(let n of ns)hit(b,q,i,n,ctx.currentTime+.05+swingTime(q,n[0])*stepSec(q),(swingTime(q,n[0]+n[2])-swingTime(q,n[0]))*stepSec(q))
}
function rhythm(){
 form('Meter & swing',row(select('Time signature','meter',meters,meters.indexOf(p.meter)),field('Swing (%)','swing',p.swing,0,75))+
 sub('Meter changes stretch or compress every pattern to two bars. Notes snap to sixteenths. Swing delays alternate sixteenths.')+
 item('ideas:1','drum','Rhythm library','Replace the drum part with a preset groove.'),'Apply to song',()=>{
 let q=copy(p);q.swing=num('swing',0,75);let lost=meterChange(q,meters[+$('meter').value]);commitRetime(q,lost)
 })
}
function commitRetime(q,lost){
 const run=()=>change(()=>{p=q},'Updated rhythm · Ctrl+Z to undo');
 if(lost)confirmBox('Merge notes?',counted(lost,'note')+(lost===1?' lands':' land')+' on occupied positions after quantization. Continue with the merged version?','Merge notes',run);else run()
}
const tabs=['Advice','Rhythms','Melodies','Chords'];
function ideas(tab=0){
 let i=melodicIndex(),ns=p.patterns[pi].notes[i],a=tab===1?grooves:tab===2?motifs:chords;
 let html=seg('ideas',tabs,tab);
 if(!tab){
 let seq=[...ns].sort((a,b)=>a[0]-b[0]||b[1]-a[1]).filter((n,j,ns)=>!j||n[0]!==ns[j-1][0]);
 let jumps=seq.slice(1).filter((n,j)=>Math.abs(pitch(p,n[1])-pitch(p,seq[j][1]))>7).length;
 let last=seq.at(-1),end=last?.[1]%p.tune.length;
 let closePairs=0;
 for(let [x,r] of seq)if(pat().notes.some((notes,j)=>j!==i&&!isDrum(p.tracks[j].v)&&audible(p,p.tracks[j])&&notes.some(([u,v,l])=>{
 let d=Math.abs(pitch(p,r,p.tracks[i])-pitch(p,v,p.tracks[j]))*100;
 return u<=x&&u+l>x&&d>1&&d<155
 })))closePairs++;
 html+=sub('<b>'+esc(p.tracks[i].v)+' · '+esc(pat().name)+'</b><br>Suggestions use the highest note at each onset. Try them by ear.')+
 (seq.length?item('ideas:2','notes',end===0?'Try an open ending':'Try resolving to '+roots[p.root],end===0?'You end on the root. Finish a variation on degree 2 or 5 to invite a response.':'You end on degree '+(end+1)+'. Try a short stepwise return, or leave this phrase open.')+
 item('ideas:2','wave',jumps?jumps+' wide leap'+(jumps===1?'':'s'):'Mostly small intervals',jumps?'A step back after a leap can make the line easier to sing.':'A leap to a higher scale degree can bring out a new phrase.')+
 item('ideas:3','keys',closePairs?'Close pitches on '+counted(closePairs,'attack'):'Explore accompaniment',closePairs?'Pitches less than 155 cents apart may sound rough together. Try shifting one layer an octave.':'Try a sustained root and fifth under the melody, then compare with triads.')+
 item('ideas:1','drum',seq.length>N()*.55?'Give the melody breathing room':'Compare a different pulse','A simpler drum cycle can leave more space around the lead.'):
 item('ideas:2','notes','Start a melody','Choose a contour, then try a different tuning.'))+
 sub('These are compositional options. They do not judge whether a performance follows a particular dastgāh or maqam.')
 }else{
 html+=sub(['','Choose a drum cycle to preview. Changing meter will retime the whole song.','Scale-degree contours adapt to your tuning.','Triads stack alternate scale degrees. Numerals refer to a reference key. Compare overlaps with the active melody. Close intervals (up to 100 cents) may add tension.'][tab])+
 list(Object.entries(a).map(([k,v],id)=>item('idea:'+tab+':'+id,tab===1?'drum':tab===2?'notes':'keys',k,tab===1?v[0]+' · '+v[1].replaceAll('.','·'):tab===2?v.map(x=>x+1).join(' · '):chordHint(v))))
 }
 modal('Musical ideas',html)
}
function chordHint(v){
 let quality=v.map(r=>{
 let third=Math.round((pitch(p,mapRow(r+2,7,p.tune.length))-pitch(p,mapRow(r,7,p.tune.length)))*100),fifth=Math.round((pitch(p,mapRow(r+4,7,p.tune.length))-pitch(p,mapRow(r,7,p.tune.length)))*100);
 return fifth===700&&[300,400].includes(third)?(third===300?'minor':'major'):fifth===600&&third===300?'diminished':'altered'
 });
 let attacks=0,matches=0,rough=0;
 for(let [x,r] of pat().notes[melodicIndex()]){
  let root=v[Math.floor(x*v.length/N())],degree=r%p.tune.length;
  let degrees=[0,2,4].map(d=>mapRow(root+d,7,p.tune.length)%p.tune.length);
  if(degrees.includes(degree))matches++;
  else if(degrees.some(d=>{let diff=Math.abs(p.tune[d]-p.tune[degree]);return Math.min(diff,1200-diff)<=100}))rough++;
  attacks++
 }
 return (attacks?matches+'/'+attacks+' melody notes in chords · '+counted(rough,'close interval')+' · ':'')+(quality.includes('altered')?'Altered triads':quality.join(' · '))
}
function proposal(tab,id){
 let a=tab===1?grooves:tab===2?motifs:chords,[k,v]=Object.entries(a)[id],dr=tab===1;
 let ns=[],N2=N(),q=copy(p),i=dr?drumIndex():melodicIndex();
 if(i<0&&q.tracks.length===8)return toast('Free one layer for drums first.');
 if(dr)ns=drumNotes(k,i<0?duo:q.tracks[i].v);
 else v.forEach((r,j)=>{
  let x=Math.round(j*N2/v.length),l=Math.round((j+1)*N2/v.length)-x;
  if(tab===2)ns.push([x,mapRow(7+r,7,q.tune.length),Math.max(1,l-1),j%2?81:100]);
  else for(let d of [0,2,4])ns.push([x,mapRow(r+d,7,q.tune.length),l,62])
 });
 const add=(proj,voice)=>{
  let c=colors.findIndex((_,i)=>!proj.tracks.some(x=>x.color===i));
  proj.patterns.forEach(x=>x.notes.push([]));return proj.tracks.push(track(voice,c))-1
 };
 if(i<0)i=add(q,duo);
 let choices=dr?['This pattern','All patterns']:['Replace '+q.tracks[i].v+' in this pattern'];
 if(!dr&&q.tracks.length<8)choices.push('Add new '+(tab===2?'Santur':'Soft Piano')+' layer');
 form(k,sub(dr?v[0]+' · D is a low hit, T is a high hit, B plays both. A meter change retimes all patterns.':tab===2?'Degrees '+v.map(x=>x+1).join(' · '):chordHint(v))+
 select(dr?'Replace drums in':'Destination','dest',choices,dr?0:choices.length-1)+
 row(plain('ideas:'+tab,'Back'),btn('preview','play','Preview idea','soft','Preview')),'Apply idea',()=>{
 let out=copy(q),j=i,option=+$('dest').value;
 if(dr){
  out.patterns.forEach((a,k)=>{if(option||k===pi)a.notes[j]=[]});
  let lost=meterChange(out,v[0]);
  out.patterns.forEach((a,k)=>{if(option||k===pi)a.notes[j]=copy(ns)});
  commitRetime(out,lost)
 }else{
  if(option)j=add(out,tab===2?'Santur':'Soft Piano');
  out.patterns[pi].notes[j]=ns;change(()=>{p=out;li=j})
 }
 });
 $('body').querySelector('[data-a="preview"]').onclick=()=>{
  let out=copy(q);if(dr)out.meter=v[0];
  let j=!dr&&+$('dest').value?add(out,tab===2?'Santur':'Soft Piano'):i;
  preview(out,j,ns)
 }
}

