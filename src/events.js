const actions={
 scores:()=>scoreRoom(),chooseScore:scoreRoom,sounds:soundRoom,sampleLoad:()=>$('ownSound').click(),sampleClear:clearRecording,soundPreview:hearSample,
 fullListen:()=>performScore(),fullStop:()=>{stopAudition();scoreCursor(0)},fullSource:()=>switchScore(false),fullChange:()=>switchScore(true),
 fullWav:()=>exportScore('wav'),fullMidi:()=>exportScore('mid'),fullOriginal:()=>exportScore('source'),fullImport:()=>$('ownScore').click(),fullEdit:extractScore,scoreLink:linkScore,shorts:()=>songMenu(8),
 
 bach:()=>startSuite(examplePlan()),parts:()=>useScore(p),songParts:()=>useScore(sourceMode?listenBase:listenTuned.q),
 backToSongs:()=>songMenu(libraryTab,libraryChoice),part:i=>{activePart=i;showParts()},
 splitPart:()=>modifyParts('split'),duplicatePart:()=>modifyParts('copy'),dropPart:()=>modifyParts('drop'),
 playParts:()=>runParts('play'),onePart:()=>runParts('single'),stopParts:stopAudition,
 partMidi:()=>runParts('midi'),partWav:()=>runParts('wav'),planFile:()=>runParts('save'),
 studioParts:()=>{mode=1;loadProject(suite.source)},
 lastParts:()=>{try{startSuite(read(suiteKey,null))}catch{toast('Unable to restore that plan. Try opening the saved file.')}},
 bookFile:()=>download(new Blob([JSON.stringify(classicCollection(),null,2)],{type:'application/json'}),'.json','Nava-Classics'),
 pageGrid:i=>pageGrid(i),extraTools:()=>{$('tools').classList.toggle('expanded')},
 
 community:()=>songMenu(communityTab),edition:()=>openVersion(listenList[libraryChoice].versionId),
 star:toggleStar,shelfView:setShelf,resetFilters,artist:showProfile,visit:i=>songMenu(communityTab,i),
 backVersion:()=>songMenu(communityTab,libraryChoice),copyVersion,versions:compareVersions,
 moveBar:i=>{pairBar+=i;drawPair()},side:playSide,suggest:suggestCorrections,loopSuggestion:toggleMeasure,
 saveNotes:()=>correctionOutput('save'),exportNotes:()=>correctionOutput('file'),prepareIssue:()=>correctionOutput('issue'),
 contribute:versionMenu,personalVersion:()=>contributionForm(false),publicVersion:()=>contributionForm(true),
 localFiles:()=>$('localVersions').click(),clearLocal:()=>{localVersions=[];songMenu(categories.indexOf('Community'),0)},versionDownload:()=>downloadVersion(listenBase),
 compare:compareDemo, demoStart:startComparison, demoSwitch:chooseSide, demoOpen:editComparison, demoShare:shareComparison,
 songs:()=>scoreRoom(),genre:i=>songMenu(i,0),songPick:pickSong,audition:auditionSong,sourceTune:()=>compareSong(true),targetTune:()=>compareSong(false),loadSong,
 kit:rhythmVoice,newTune:()=>startTune(),saveTune,forgetTune,addDegree:()=>resizeTune(1),dropDegree:()=>resizeTune(-1),listenPhrase:()=>listenTuning(true),
 focus:()=>{focusLayer=!focusLayer;drawTools();drawNotes()},
 close:closeModal,apply:()=>dialogFn(),confirm:()=>confirmFn(),help,play,stop:()=>stop(),undo:()=>rewind(false),redo:()=>rewind(true),
 project:()=>rename('project'),rename:()=>rename('pattern'),files,save:storeProject,json:jsonFile,export:exportMenu,
 wav:()=>output('wav'),midi:()=>output('midi'),round:()=>output('round'),
 open:()=>$('file').click(),new:()=>loadProject(seed(true)),demo:()=>loadProject(seed()),
 load:i=>loadProject(read(projects,[])[i].p),forget:i=>forget(projects,i),forgetPattern:i=>forget(shelf,i),
 mode:i=>{let run=playing;stop();mode=i;draw();if(run)play()},loop:()=>{loop=!loop;draw()},
 tool:i=>{tool=i;selected=[];drawTools();drawNotes()},
 settings,addLayer:()=>settings(),deleteLayer:i=>confirmBox('Remove layer?','All '+p.tracks[i].v+' notes in every pattern will be removed.','Remove',()=>change(()=>{
 p.tracks.splice(i,1);for(let a of p.patterns)a.notes.splice(i,1);li=0
 })),
 mute:i=>toggleMix(i,'mute'),solo:i=>toggleMix(i,'solo'),
 copy:copyNotes,paste:pasteNotes,remove:removeNotes,edit:editNotes,applyEdit,
 scale:()=>scaleMenu(),resetTune,listenScale:()=>listenTuning(false),
 rhythm,ideas,idea:proposal,patterns,clip,append:()=>clip(),remember,recall,
 pick:i=>{closeModal();choose(i)},clone:()=>appendNew({...copy(pat()),name:pat().name.slice(0,40)+' copy'}),
 blankPattern:()=>appendNew({name:'Pattern '+(p.patterns.length<26?String.fromCharCode(65+p.patterns.length):p.patterns.length+1),notes:p.tracks.map(()=>[])}),
 deletePattern:()=>confirmBox('Delete pattern?','This removes the current pattern and every linked clip from this song.','Delete',()=>change(()=>{
 p.patterns.splice(pi,1);p.seq=p.seq.filter(z=>z[0]!==pi).map(([k,n])=>[k>pi?k-1:k,n]);if(!p.seq.length)p.seq=[[0,1]];resetView()
 })),
 left:i=>reorder(i,i-1),right:i=>reorder(i,i+1),drop:i=>change(()=>{p.seq.splice(i,1);ci=Math.min(i,p.seq.length-1);pi=p.seq[ci][0]}),
 snap:()=>modal('Grid snap',sub('Choose the shortest step when drawing pitched notes. Drag to extend. Drum hits use sixteenths.')+list([1,2,4].map(n=>item('setSnap:'+n,snap===n?'check':'grid','1/'+(16/n)+' note')))),
 setSnap:i=>{snap=i;closeModal();drawTools()}
};
function forget(key,i){
 confirmBox('Delete saved copy?','This removes the saved copy from this browser. The current draft will stay open.','Delete',()=>{
 let a=read(key,[]);a.splice(i,1);if(save(key,a))key===projects?files():patterns();else toast('Could not remove saved copy.')
 })
}
function reorder(i,k){change(()=>{p.seq.splice(k,0,...p.seq.splice(i,1));pi=p.seq[k][0];ci=k})}
function toggleMix(i,key){checkpoint();p.tracks[i][key]=!p.tracks[i][key];updateMix();drawLayers();drawNotes();persist()}
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-a]');if(b){
  let [a,...args]=b.dataset.a.split(':');
  if(playing&&mode&&!['play','stop','loop','mode','mute','solo','tool'].includes(a))stop(true);
  if(!['fullListen','fullSource','fullStop','fullChange','scoreLink','preview','tapPad','kitDemo','sourceTune','targetTune','audition','demoStart','demoSwitch','demoShare','side','loopSuggestion','saveNotes','exportNotes','prepareIssue','star','copyVersion','versionDownload'].includes(a))silencePreview();
  if(Object.hasOwn(actions,a))actions[a](...args.map(Number));return
 }
 if(e.target.closest('input,select,textarea'))return;
 let layer=e.target.closest('[data-layer]'),clip=e.target.closest('[data-clip]');
 if(layer)selectLayer(+layer.dataset.layer);
 if(clip){let i=+clip.dataset.clip;choose(p.seq[i][0],i)}
});
$('modal').addEventListener('close',silencePreview);
$('localVersions').onchange=openLocalVersions;
$('file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';
 try{
  if(f.size>10000000)throw Error('Choose a file up to 10 MB.');
  if(/\.midi?$/i.test(f.name))importDialog(parseSMF(await f.arrayBuffer()),f.name.replace(/\.midi?$/i,''));
  else {
   const data=JSON.parse(await f.text());
   if(data.format==='NavaRepertoire1'){
    importedBook=checkCollection(data);categories[9]='Imported';songMenu(9)
   }else if(data.format==='NavaSections1')startSuite(data);
   else loadProject(data)
  }
 }catch(err){files();toast(err instanceof SyntaxError?'Choose a valid Nava JSON or MIDI file.':err.message)}
};
document.addEventListener('input',e=>{
 let t=e.target,key=t.dataset.range;if(key==null)return;
 if(!t.dataset.started){checkpoint();t.dataset.started='yes'}
 let v=+t.value;if(key==='master')p.master=v;else p.tracks[+key].vol=v;
 t.style.setProperty('--w',v+'%');t.title=t.getAttribute('aria-label')+' · '+v+'%';updateMix();persist()
});
document.addEventListener('change',e=>{
 if(e.target.id==='bpm'){
 let v=num('bpm',35,240);checkpoint();p.bpm=v;e.target.value=v;drawClips();persist()
 }else if(e.target.dataset.range!=null)delete e.target.dataset.started
});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.id==='bpm'){e.target.blur();return}
 if($('modal').open||e.target.matches('input,select,textarea')||drag)return;
 if(e.key==='Enter'&&e.target.matches('[data-layer],[data-clip]')){e.target.click();return}
 let cmd=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 let a=cmd?({z:e.shiftKey?'redo':'undo',y:'redo',c:'copy',v:'paste',s:'json',a:'all'})[k]:({' ':'play',d:'tool:0',s:'tool:1',e:'tool:2',delete:'del',backspace:'del',escape:'unselect','?':'help'})[k];
 if(!a)return;e.preventDefault();if(e.repeat)return;
 if(a==='del'){if(selected.length)removeNotes()}
 else if(a==='all'||a==='unselect'){selected=a==='all'?[...notes()]:[];drawTools();drawNotes()}
 else if(a.startsWith('tool'))actions.tool(+a.at(-1));else actions[a]()
});
all('[data-i]').forEach(el=>{if(!el.textContent)el.classList.add('iconOnly');el.insertAdjacentHTML('afterbegin',icon(el.dataset.i))});
draw();
routeLibrary();
window.addEventListener('hashchange',routeLibrary);
