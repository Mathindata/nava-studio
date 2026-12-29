let confirmFn,dialogFn;
const primary=(a,s)=>btn(a,'',s,'primary',s),plain=(a,s)=>btn(a,'',s,'border',s);
const list=a=>'<div class="list">'+a.join('')+'</div>';
function confirmBox(title,s,label,fn){
 confirmFn=fn;modal(title,sub(esc(s))+row(plain('close','Cancel'),primary('confirm',label)))
}
function counted(n,s){return n+' '+s+(n===1?'':'s')}
function form(title,content,label,fn,extra=''){
 dialogFn=fn;modal(title,content+primary('apply',label)+extra)
}
function rename(key){
 let obj=key==='project'?p:pat();
 form(key==='project'?'Project name':'Pattern name',field('Name','titleInput',obj.name),'Rename',()=>{
 let s=$('titleInput').value.trim();if(!s)return toast('Enter a name.');
 change(()=>obj.name=s)
 },key==='project'?row(plain('files','Projects'),plain('new','New song')):'');$('titleInput').select()
}
function download(blob,ext,basename=name()){
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=basename+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function jsonFile(){download(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}),'.nava.json');closeModal()}
function files(){
 let items=read(projects,[]);
 modal('Projects',sub('This browser autosaves one draft. Save a snapshot here or download an editable file to move between computers.')+
 row(plain('new','New song'),plain('demo','Load demo'))+row(plain('scores','Full scores'),plain('sounds','Instrument sounds'))+
 item('save','folder','Save snapshot',p.name+' · this browser')+item('json','download','Download project','Nava JSON · includes all patterns and layers')+
 item('contribute','notes','Prepare a contribution','Optional · add credits and download a separate file')+
 (read(suiteKey,null)?item('lastParts','notes','Resume last section plan','Local to this device'):'')+
 item('open','folder','Open a file','Project, sections, repertoire or MIDI')+(items.length?list(items.map((a,i)=>item('load:'+i,'notes',a.p.name,a.date)+btn('forget:'+i,'trash','Delete snapshot','danger small'))):''))
}
function loadProject(q){
 try{q=workingScore(q)}catch{return toast('This file is not a valid Nava project.')}
 change(()=>{p=copy(q);resetView()},'Project loaded · Undo to restore previous draft')
}
function storeProject(){
 let a=read(projects,[]);a.unshift({date:new Date().toLocaleString(),p});
 if(save(projects,a)){closeModal();toast('Snapshot saved on this device')}else toast('Storage full or unavailable. Download the project instead.')
}
function exportMenu(){
 modal('Export',select('Range','scope',['Entire song · '+2*order(p).length+' bars','Current pattern · 2 bars'],0)+sub('Audio and MIDI use your current mute and solo settings.')+
 item('wav','wave','WAV audio','Stereo · 44.1 kHz · 16-bit · exact tuning')+
 item('midi','keys','Microtonal MIDI','Separate pitch-bend channels · ±2 semitones')+
 item('round','notes','Standard MIDI','Rounded to the nearest semitone')+
 item('json','download','Editable project','Nava JSON · entire project'))
}
async function output(kind){
 let idx=+$('scope').value?pi:null;
 if(!p.master||!order(p,idx).some(k=>p.patterns[k].notes.some((ns,i)=>ns.length&&audible(p,p.tracks[i])&&p.tracks[i].vol)))return toast('Nothing audible in this range. Check notes, mute and volume.');
 try{
  stop();
  if(kind==='wav'){
   let q=copy(p);modal('Rendering WAV',sub('Mixing the selected layers. Your download will start when the audio is ready.'));
   let blob=await renderWav(q,idx);download(blob,'.wav')
  }else download(midi(p,idx,kind==='round'),kind==='round'?'-standard.mid':'.mid');
  closeModal();toast('Export ready')
 }catch(e){toast(e.message)}
}
function settings(i=-1){
 let add=i<0;
 if(add&&p.tracks.length>=8)return toast('This project already has eight layers.');
 let t=add?track('Oud',0):p.tracks[i],vs=Object.keys(voices).filter(v=>add?(!isDrum(v)||drumIndex()<0):isDrum(v)===isDrum(t.v));
 form(add?'Add layer':'Layer settings',(!add&&isDrum(t.v)?item('kit','tombak','Audition rhythm instruments','Hear individual strokes or switch kits.'):'')+select('Instrument','voice',vs,vs.indexOf(t.v))+
 row(field('Octave shift','oct',t.oct,-2,2),field('Pan · left −100 to right +100','pan',t.pan,-100,100))+
 plain('sounds','Samples & sound settings')+sub('Instrument and mix changes apply across every pattern. Drum kits use fixed pitches.'),
 add?'Add layer':'Apply settings',()=>{
 let v=vs[+$('voice').value],oct=num('oct',-2,2),pan=num('pan',-100,100);
 change(()=>{
 if(add){
  li=p.tracks.length;let c=colors.findIndex((_,i)=>!p.tracks.some(x=>x.color===i));
  p.tracks.push(track(v,c));p.patterns.forEach(a=>a.notes.push([]))
 }else li=i;
 if(isDrum(v))changeDrum(p,li,v);
 Object.assign(tr(),{v,oct:isDrum(v)?0:oct,pan});
 });$('layers').children[li].scrollIntoView({block:'nearest',inline:'nearest'})
 },add?'':btn('deleteLayer:'+i,'trash','Remove layer','danger','Remove layer',!isDrum(t.v)&&p.tracks.filter(x=>!isDrum(x.v)).length===1));
 if(add)$('voice').onchange=()=>$('oct').value=vs[+$('voice').value].includes('Bass')?-1:0
}
function patterns(){
 let a=read(shelf,[]);
 modal('Pattern library',row(plain('blankPattern','New pattern'),plain('clone','Duplicate'),plain('rename','Rename'))+
 list(p.patterns.map((x,i)=>item('pick:'+i,i===pi?'check':'grid',x.name,counted(x.notes.flat().length,'note')+' · '+counted(p.seq.filter(z=>z[0]===i).length,'clip'),i===pi?'on':'')))+
 row(plain('remember','Save for reuse'),plain('append','Add to song'))+
 (a.length?'<strong>Saved on this device</strong>'+sub('Load a saved pattern into the current scale and meter. Layers match by type and order.')+list(a.map((x,i)=>item('recall:'+i,'library',x.a.name,x.source+' · '+x.meter)+btn('forgetPattern:'+i,'trash','Delete saved pattern','danger small'))):'')+
 btn('deletePattern','trash','Delete pattern','danger','Delete pattern',p.patterns.length===1))
}
function appendNew(a,extra=()=>{}){
 if(p.patterns.length>=48||p.seq.length>=96)return toast('Limit reached · 48 patterns and 96 clips.');
 change(()=>{
  extra();pi=p.patterns.push(a)-1;ci=p.seq.push([pi,1])-1
 },'Added to arrangement')
}
function remember(){
 let a=read(shelf,[]);a.unshift({size:p.tune.length,a:pat(),tracks:p.tracks,source:p.name,meter:p.meter});
 if(save(shelf,a)){closeModal();toast('Pattern saved for reuse')}else toast('Browser storage unavailable or full.')
}
function recall(i){
 let q=read(shelf,[])[i],pool=copy(p.tracks),used=[],a={name:q.a.name,notes:pool.map(()=>[])};
 for(let [j,t] of q.tracks.entries()){
  let k=pool.findIndex((x,id)=>!used.includes(id)&&isDrum(x.v)===isDrum(t.v));
  if(k<0){
   if(pool.length>=8)return toast('This pattern needs more available layers.');
   let c=colors.findIndex((_,i)=>!pool.some(x=>x.color===i));k=pool.push({...t,color:c})-1
  }
  used.push(k);a.notes[k]=adaptNotes(retime(q.a.notes[j],q.meter,p.meter,isDrum(t.v)),q.size||7,p.tune.length,N(),isDrum(t.v)?pool[k].v:null)
 }
 appendNew(a,()=>{p.tracks=pool;for(let x of p.patterns)while(x.notes.length<pool.length)x.notes.push([])})
}
function clip(i){
 let add=i==null;if(add&&p.seq.length>=96)return toast('Maximum of 96 clips.');
 form(add?'Add to arrangement':'Arrangement clip',select('Pattern','clipPattern',p.patterns.map(a=>a.name),add?pi:p.seq[i][0])+field('Repeats','repeat',add?1:p.seq[i][1],1,16)+sub('Clips using the same pattern share edits. Duplicate a pattern to create an independent variation.'),
 add?'Add clip':'Apply',()=>{
 let k=+$('clipPattern').value,n=num('repeat',1,16);
 change(()=>{ci=add?p.seq.length:i;p.seq[ci]=[k,n];pi=k})
 },add?row(plain('blankPattern','New blank pattern'),plain('clone','Duplicate current')):row(btn('left:'+i,'','Move earlier','border','Earlier',!i),btn('right:'+i,'','Move later','border','Later',i===p.seq.length-1),btn('drop:'+i,'trash','Remove clip','danger','Remove',p.seq.length===1)))
}
function help(){
 modal('Quick guide',sub('<b>Play</b> with Space. Pattern plays the current two bars. Song runs the arrangement from the start. Click the numbered ruler to seek within a pattern.')+
 sub('<b>Draw</b> with D. Click a cell to toggle a note, drag across empty cells to sustain, or drag a note to move it. Select its layer first. Right-click or use E to erase.')+
 sub('<b>Select</b> with S or Shift-drag. Click the selection count to change pitch, timing, velocity or length. Copy with Ctrl+C, click the ruler and paste with Ctrl+V. Undo with Ctrl+Z.')+
 sub('<b>Arrange</b> by dragging clips. Click × to set repeats. Use the pattern library to duplicate a variation or save a pattern for another song.')+
 sub('<b>Songs</b> lets you switch between A and B as you listen. Use New scale to save a named tuning under My scales. The rhythm instrument menu has individual pads for both drums.')+
 sub('<b>Explore</b> the scale menu, meter and Ideas. ↓ lowers a pitch by 50 cents. Rows show the unshifted pitch. Each layer’s menu controls the octave, pan and instrument.')+
 sub('<b>Keep your music</b> with Projects → Download project. Online and offline drafts are stored separately in the current browser.')+primary('close','Got it'))
}

