const tuneKey='nava.scales.v2';
const validTuning=a=>Array.isArray(a)&&a.length>=4&&a.length<=12&&a[0]===0&&a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<1200&&(!i||v>a[i-1]));
function myScales(){
 const a=read(tuneKey,[]);
 return Array.isArray(a)?a.filter(v=>v&&typeof v.name==='string'&&v.name.trim()&&v.name.length<=48&&validTuning(v.tune)&&!Object.hasOwn(scales,v.name)):[]
}
function tuningOptions(project){
 let a=Object.entries(families).flatMap(([family,obj])=>Object.entries(obj).map(([name,tune])=>({name,tune,family})));
 a.push(...myScales().map(t=>({...t,family:'My scales'})));
 if(project&&!a.some(x=>x.name===project.scale&&x.tune.join()===project.tune.join()))a.unshift({family:'This song',name:project.scale,tune:project.tune});
 return a
}
function tuningSelect(id,choices,idx){
 let group='',html='';
 for(let [i,opt] of choices.entries()){
  if(group!==opt.family){if(group)html+='</optgroup>';group=opt.family;html+='<optgroup label="'+esc(group)+'">'}
  html+=`<option value="${i}" ${i===idx?'selected':''}>${esc(opt.name)}${opt.family==='This song'?' (current)':''}</option>`
 }
 return '<label>Scale or dastgāh<select id="'+id+'">'+html+'</optgroup></select></label>'
}
let tunings=[],createMode=false;
function scaleMenu(selected){
 tunings=tuningOptions(p);
 let idx=selected? tunings.findIndex(s=>s.name===selected&&s.family==='My scales'):tunings.findIndex(s=>s.name===p.scale);
 createMode=false;
 form('Scale & tuning',
 row(select('Root','root',roots,p.root),tuningSelect('scaleName',tunings,idx))+
 row(btn('newTune','plus','New scale','soft','New scale'),plain('resetTune','Reset tuning'),btn('forgetTune','trash','Delete saved scale','danger'))+
 '<div id="newScale" hidden>'+field('Name your scale or dastgāh','tuneName','')+'</div>'+
 '<div class="row"><strong>Degrees in cents</strong>'+space+btn('dropDegree','minus','Remove last degree','border small')+'<span id="size"></span>'+btn('addDegree','plus','Add degree','border small')+'</div><div id="tuning" class="tuning"></div>'+
 sub('Start at 0. Enter 4–12 rising values below 1,200. A semitone is 100 cents and a quarter tone is 50. The octave repeats automatically.')+
 row(btn('listenScale','notes','Preview scale','soft','Preview scale'),btn('listenPhrase','play','Preview pattern','soft','Preview pattern'))+
 '<div id="tuneStatus" class="tiny"></div>'+
 '<div id="saveTuneBox" hidden>'+btn('saveTune','library','Save scale','border','Save to My scales')+'</div>',
 'Apply to song',()=>applyTuning());
 $('scaleName').onchange=resetTune;resetTune()
}
function drawDegrees(a){
 $('tuning').innerHTML=a.map((x,i)=>field(''+(i+1),'cent'+i,x,0,1199)).join('');
 $('tuning').style.gridTemplateColumns='repeat('+(a.length>7?Math.ceil(a.length/2):a.length)+',1fr)';
 $('cent0').disabled=true;$('size').textContent=a.length;
 $('body').querySelector('[data-a="dropDegree"]').disabled=a.length===4;
 $('body').querySelector('[data-a="addDegree"]').disabled=a.length===12;
 $('tuning').oninput=()=>{$('message').textContent='';if(!createMode)startTune(false)};
}
function activePreset(){return tunings[+$('scaleName').value]}
function resetTune(){
 let s=activePreset();createMode=false;drawDegrees(s.tune);
 $('newScale').hidden=$('saveTuneBox').hidden=true;
 $('body').querySelector('[data-a="forgetTune"]').disabled=s.family!=='My scales';
 $('message').textContent='';$('tuneStatus').textContent='These pitch collections approximate modal tuning. The root is set per song.'
}
function startTune(focus=true){
 createMode=true;$('newScale').hidden=$('saveTuneBox').hidden=false;
 let s=activePreset();$('tuneName').value=!focus&&s.family==='My scales'?s.name:'';
 $('tuneStatus').textContent='Save a named tuning for other songs on this device. Applying it also embeds its values in your project.';
 if(focus)$('tuneName').focus()
}
function cents(){return all('#tuning input').map(e=>e.value.trim()===''?NaN:+e.value)}
function resizeTune(delta){
 let a=cents();if(!validTuning(a))return toast('Enter ascending whole cents first.');
 if(delta>0){
  if(a.at(-1)===1199)return toast('Lower the last degree to leave room.');
  a.push(Math.round((1199+a.at(-1))/2))
 }else a.pop();
 if(!createMode)startTune(false);drawDegrees(a)
}
function scaleDraft(){
 const a=cents();if(!validTuning(a))return toast('Use strictly increasing whole cents from 0 through 1199.');
 let name=activePreset().name;
 if(createMode){
  name=$('tuneName').value.trim()||'Custom tuning';
  if(Object.hasOwn(scales,name))return toast('Choose a new name for this variation.')
 }
 return retune(p,name,a,+$('root').value)
}
function saveTune(){
 let s=scaleDraft();if(!s)return;
 let a=myScales(),name=$('tuneName').value.trim();if(!name)return toast('Enter a scale name to save it.');
 let existing=a.find(x=>x.name===name);
 if(existing&&existing.name!==activePreset().name)return toast('Name already used. Select it to edit, or use a different name.');
 let next=[{name,tune:s.q.tune},...a.filter(x=>x.name!==name)];
 if(!save(tuneKey,next))return toast('Browser storage unavailable. Apply it and download your project instead.');
 let root=$('root').value;scaleMenu(name);$('root').value=root;$('tuneStatus').textContent='Saved in My scales. Choose Apply to song to use it now.'
}
function forgetTune(){
 let s=activePreset();if(s.family!=='My scales')return;
 confirmBox('Delete saved scale?',s.name+' will be removed from My scales. Existing projects keep their tuning.','Delete',()=>{
  if(save(tuneKey,myScales().filter(t=>t.name!==s.name)))scaleMenu();else toast('Could not delete scale.')
 })
}
function applyTuning(){
 let result=scaleDraft();if(!result)return;
 let {q,merged}=result;
 let run=()=>change(()=>{p=q},'Applied to every pattern · Undo to restore');
 if(q.tune.length!==p.tune.length)return confirmBox('Change degree count?','The grid will map notes proportionally within each octave. '+merged+' simultaneous notes will merge.','Apply',run);
 run()
}
function listenTuning(phrase){
 let result=scaleDraft();if(!result)return;
 let q=result.q;
 if(phrase)playPreviewProject(q,pi);
 else preview(q,melodicIndex(),Array.from({length:q.tune.length+1},(_,j)=>[j*2,j,2,90]))
}
function rhythmVoice(){
 let i=drumIndex(),names=[duo,'Tombak','Daf','Frame Drum','Drum Kit','Electro Kit'];
 if(i<0&&p.tracks.length>=8)return toast('Free a layer before adding percussion.');
 let current=i<0?duo:p.tracks[i].v;
 form('Rhythm instrument',select('Percussion','kit',names,names.indexOf(current))+
 '<div id="pads"></div>'+sub('Tap a stroke to hear it. Choose Tombak + Daf for six independent rows. Switching to a single drum combines both sets of strokes.')+
 row(plain('kitDemo','Preview rhythm'),plain('ideas:1','Rhythm library')),'Apply to song',()=>{
 let {q,j,merged}=kitDraft();let run=()=>change(()=>{p=q;li=j});
 if(merged)confirmBox('Combine strokes?',merged+' simultaneous strokes will merge. Use Undo to restore the two parts.','Combine',run);else run()
 });
 function kitDraft(){
  let q=copy(p),v=names[+$('kit').value],j=i;
  if(i<0){j=q.tracks.length;q.tracks.push(track(v,colors.findIndex((_,c)=>!q.tracks.some(t=>t.color===c))));q.patterns.forEach(a=>a.notes.push([]))}
  return {q,j,merged:changeDrum(q,j,v)}
 }
 function pads(){
  let {q,j}=kitDraft(),v=q.tracks[j].v;
  $('pads').innerHTML='<div class="padGroup">'+lanes(v).map((s,r)=>btn('tapPad:'+r,v==='Daf'||r>2?'daf':'tombak',s,'soft',s)).join('')+'</div>';
  $('pads').onclick=e=>{let b=e.target.closest('button');if(b)preview(q,j,[[0,+b.dataset.a.split(':')[1],1,112]])}
 }
 $('kit').onchange=pads;pads();
 $('body').querySelector('[data-a="kitDemo"]').onclick=()=>{
  let {q,j}=kitDraft();q.meter='4/4';preview(q,j,drumNotes('Tombak & Daf',q.tracks[j].v))
 }
}
