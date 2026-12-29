// Library actions never send a project to the network. Only bundled IDs can
// appear in public links. Local imports cannot supply badges or profiles.
const communityTab=categories.indexOf('Community');
const favoriteKey='nava.favourites.v1',suggestionKey='nava.suggestions.v1';
const builtIn=id=>communitySongs.some(q=>q.contribution.id===id);
const featured=id=>builtIn(id)&&curation.featured.includes(id);
const reviewOf=id=>builtIn(id)&&Object.hasOwn(curation.reviews,id)?curation.reviews[id]:null;
const privateKey=id=>(builtIn(id)?'published/':'local/')+id;
const stars=()=>{const a=read(favoriteKey,[]);return Array.isArray(a)?a.filter(s=>typeof s==='string'):[]};
const starred=id=>stars().includes(privateKey(id));
const libraryID=()=>listenList[libraryChoice].credit.id;
const profileFor=id=>Object.values(curation.profiles).find(s=>s.versions.includes(id));
const directURL=id=>builtIn(id)?'https://mathindata.github.io/nava-studio/#song='+id:null;
const detailKeys=['country','tradition','composer','period'];
function editionMeta(c){
 const d=c.details||{};
 return {country:d.country||'',tradition:d.tradition||(c.id==='example-shur'?'Persian':c.id==='example-major'?'Western':''),composer:c.composer,period:d.period||(c.id.startsWith('example-')?'Contemporary':'')}
}
function searchable(s){
 return String(s).normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').toLowerCase()
}
function matchesEntry(entry,search,filters){
 const c=entry.credit,m=editionMeta(c),text=searchable([entry.name,c.workTitle,c.contributor,entry.scale,c.kind,...Object.values(m)].join(' '));
 return searchable(search).trim().split(/\s+/).every(word=>text.includes(word))&&detailKeys.every(k=>!filters[k]||m[k]===filters[k])
}
function communityToolbar(){
 const labels=['Country','Tradition','Composer','Period'];
 const fields=detailKeys.map((key,i)=>{
  const choices=[...new Set(listenList.map(s=>editionMeta(s.credit)[key]).filter(Boolean))].sort();
  return '<label>'+labels[i]+'<select id="by-'+key+'"><option value="">All</option>'+choices.map(s=>'<option value="'+esc(s)+'">'+esc(s)+'</option>').join('')+'</select></label>'
 });
 return '<div class="catalogTools"><input type="search" id="songSearch" aria-label="Search community" placeholder="Search songs, people or scales">'+
 plain('localFiles','Add local files')+(localVersions.length?plain('clearLocal','Clear local previews'):'')+'</div>'+
 '<div id="shelves">'+['All','★ Favourites','Featured','Musician reviewed'].map((s,i)=>btn('shelfView:'+i,'',s,i?'':'on',s)).join('')+
 '<span class="space"></span>'+plain('resetFilters','Reset')+'</div>'+
 '<div class="facets">'+fields.join('')+'</div><p id="noResults" hidden></p>'
}
let shelfView=0;
function setShelf(i){
 shelfView=i;
 all('#shelves button').slice(0,4).forEach((b,k)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-pressed',String(i===k))});
 filterCommunity()
}
function resetFilters(){
 $('songSearch').value='';for(const k of detailKeys)$('by-'+k).value='';
 setShelf(0)
}
function filterCommunity(){
 const search=$('songSearch').value,filters=Object.fromEntries(detailKeys.map(k=>[k,$('by-'+k).value]));
 const buttons=all('.songName');let first=-1;
 buttons.forEach((b,i)=>{
  const s=listenList[i],id=s.credit.id;
  b.hidden=!matchesEntry(s,search,filters)||![true,starred(id),featured(id),reviewOf(id)][shelfView];
  if(!b.hidden&&first===-1)first=i
 });
 $('songDetail').hidden=first===-1;$('noResults').hidden=first!==-1;
 $('noResults').textContent=shelfView===1?'No matching favourites. Choose All and star an arrangement.':shelfView===3?'No matching reviewed transcriptions. A musician’s review must be documented before a badge appears.':'No matching arrangements. Try resetting the filters.';
 if(first===-1)stopAudition();
 else if(buttons[libraryChoice]?.hidden)pickSong(first)
}
function starLabel(id){return starred(id)?'★ Saved':'☆ Favourite'}
function toggleStar(){
 const id=libraryID(),key=privateKey(id),next=new Set(stars());
 if(next.has(key))next.delete(key);else next.add(key);
 if(!save(favoriteKey,[...next]))return toast('Browser storage is unavailable.');
 const button=$('starToggle');button.textContent=starLabel(id);button.title=button.textContent;button.setAttribute('aria-label',button.textContent);button.setAttribute('aria-pressed',String(starred(id)));
 all('.songName')[libraryChoice].classList.toggle('savedStar',starred(id));
 if(shelfView===1)filterCommunity()
}
function versionIndex(id){return availableVersions().findIndex(q=>q.contribution.id===id)}
function openVersion(id){
 let i=versionIndex(id);
 if(i<0){songMenu(communityTab);toast('This version is unavailable.');return}
 songMenu(communityTab,i)
}
function collectionDetails(q){
 const c=q.contribution,id=c.id,m=editionMeta(c),r=reviewOf(id);
 return '<div class="editionTags">'+(featured(id)?'<b>Featured</b>':'')+(builtIn(id)?'':'<b>Local preview</b>')+
 [m.country,m.tradition,m.period].filter(Boolean).map(s=>'<span>'+esc(s)+'</span>').join('')+'</div>'+
 '<div class="byline">'+esc(c.kind)+' by '+btn('artist','',c.contributor,'authorBtn',esc(c.contributor))+' · '+esc(c.composer)+'</div>'+
 (r?'<details class="review"><summary>✓ Musician reviewed</summary>'+esc(r.musician)+' · '+esc(r.role)+' · '+esc(r.date)+'<p>'+esc(r.scope)+'</p><a target="_blank" rel="noreferrer" href="'+esc(r.evidence)+'">Review record</a></details>':'')+
 '<div class="editionActions">'+plain('star',starLabel(id)).replace('<button','<button id="starToggle" aria-pressed="'+starred(id)+'"')+
 plain('versions','Compare versions')+(builtIn(id)?plain('copyVersion','Copy link'):'')+plain('suggest','Suggest correction')+'</div>'
}
function showProfile(){
 const c=listenBase.contribution,person=profileFor(c.id);
 const entries=listenList.map((s,i)=>({s,i})).filter(({s})=>person?person.versions.includes(s.credit.id):!profileFor(s.credit.id)&&builtIn(s.credit.id)===builtIn(c.id)&&s.credit.contributor===c.contributor);
 const works=new Set(entries.map(({s})=>s.credit.workId));
 const bio=person?.bio||c.details?.bio;
 modal('Contributor profile','<div class="creditCard profile"><h2><bdi>'+esc(c.contributor)+'</bdi></h2>'+
 (bio?'<p>'+esc(bio)+'</p>':'')+'<small>'+(person?'Curated credits':'Display name only · identity unconfirmed')+'</small></div>'+
 '<div class="tiny">'+counted(works.size,'work')+' · '+counted(entries.length,'version')+'</div>'+
 list(entries.map(({s,i})=>item('visit:'+i,'notes',s.name,s.credit.kind+' · '+s.scale)))+plain('backVersion','Back to song'))
}
async function copyVersion(){
 const url=directURL(libraryID());if(!url)return toast('Local versions do not have public links.');
 try{await navigator.clipboard.writeText(url);toast('Link copied. It opens the published arrangement.')}
 catch{$('message').innerHTML='<input aria-label="Song link" readonly value="'+esc(url)+'">';$('message').firstChild.select()}
}
function routeLibrary(){
 const h=location.hash;
 if(!h)return;
 if(h==='#bach')return startSuite(examplePlan());
 if(h==='#classics'||h==='#scores')return scoreRoom();
 if(h==='#excerpts')return songMenu(8);
 if(/^#score=\d+$/.test(h))return scoreRoom(+h.slice(7));
 if(h==='#compare')return compareDemo();
 if(h==='#community')return songMenu(communityTab);
 if(h==='#featured'||h==='#favourites'){songMenu(communityTab);setShelf(h==='#featured'?2:1);return}
 if(h.startsWith('#song=')){
  const id=h.slice(6);
  if(builtIn(id))return openVersion(id);
  songMenu(communityTab);toast('This public arrangement is unavailable.')
 }
}
// Bar numbers follow expanded clip order, including repeated patterns.
function barData(q,n){
 const B=bar(q.meter),k=order(q)[Math.floor((n-1)/2)],start=(n-1)%2*B;
 if(k==null)return null;
 const notes=q.patterns[k].notes.map(ns=>ns.filter(([x,r,l])=>x<start+B&&x+l>start)
  .map(([x,r,l,v])=>[Math.max(0,x-start),r,Math.min(x+l,start+B)-Math.max(x,start),v]));
 return {B,k,notes}
}
function barSlice(q,n){
 const data=barData(q,n);if(!data)return null;
 return {...q,patterns:[{name:'Bar '+n,notes:data.notes}],seq:[[0,1]]}
}
function barEvents(q,n){
 const data=barData(q,n);
 if(!data)return null;
 return data.notes.flatMap((ns,i)=>ns.map(([x,r,l,v])=>({x,l,v,i,t:q.tracks[i].v,
  y:isDrum(q.tracks[i].v)?null:Math.round(pitch(q,r,q.tracks[i])*100),lane:r})))
}
function delta(a,b){
 const keys=notes=>notes.map(o=>JSON.stringify([o.x,o.l,o.v,o.i,o.t,o.y??('drum'+o.lane)]));
 const counts=new Map();let common=0;
 for(const k of keys(a))counts.set(k,(counts.get(k)||0)+1);
 for(const k of keys(b))if(counts.get(k)){counts.set(k,counts.get(k)-1);common++}
 return {same:common,left:a.length-common,right:b.length-common}
}
function pianoStrip(events,beats,lo,hi){
 const boxes=events.map(e=>{
  const y=e.y===null?88:74-(e.y-lo)/Math.max(100,hi-lo)*65;
  return '<rect x="'+(e.x*360/beats)+'" y="'+y+'" width="'+Math.max(2,e.l*360/beats-2)+'" height="5" rx="2" opacity="'+(e.y===null?.45:.92)+'"/>'
 });
 return '<svg aria-hidden="true" viewBox="0 0 360 100">'+boxes.join('')+'</svg>'
}
let pairChoices=[],pairBar=1,activeSide=-1;
function compareVersions(){
 const pool=availableVersions(),left=libraryChoice;
 let right=pool.findIndex((q,i)=>i!==left&&q.contribution.workId===pool[left].contribution.workId);
 if(right<0)right=left?0:1;
 pairChoices=[left,right];pairBar=1;
 const labels=pool.map(q=>q.name+' · '+q.contribution.contributor);
 const names=labels.map((label,i)=>labels.indexOf(label)===labels.lastIndexOf(label)?label:label+' · '+pool[i].contribution.id.slice(-6));
 modal('Compare versions','<div class="compareChoices">'+select('Version A','verA',names,left)+select('Version B','verB',names,right)+'</div>'+
 '<div id="pairNav"></div><div id="pairGraphic"></div><div class="tiny" id="pairDiff"></div>'+
 sub('Each side starts at the selected bar in its own tempo and meter. Held notes restart at the bar line. The lower strip shows percussion.')+
 plain('backVersion','Back to song'));
 $('modal').classList.add('libraryOpen');
 for(const [i,id] of ['verA','verB'].entries())$(id).onchange=()=>{
  const value=+$(id).value;
  if(value===pairChoices[1-i]){pairChoices[1-i]=pairChoices[i];$(i?'verA':'verB').value=pairChoices[i]}
  pairChoices[i]=value;pairBar=1;drawPair()
 };
 drawPair()
}
function drawPair(){
 stopAudition();activeSide=-1;
 const sides=pairChoices.map(k=>availableVersions()[k]),last=Math.max(...sides.map(q=>order(q).length*2));
 pairBar=clamp(pairBar,1,last);
 $('pairNav').innerHTML=row(btn('moveBar:-1','','Previous bar','border','‹',pairBar===1),'<label>Bar '+pairBar+' of '+last+'<input id="barSlider" type="range" min="1" max="'+last+'" value="'+pairBar+'"></label>',btn('moveBar:1','','Next bar','border','›',pairBar===last));
 $('barSlider').onchange=e=>{pairBar=+e.target.value;drawPair();$('barSlider').focus()};
 const events=sides.map(q=>barEvents(q,pairBar)),pitched=events.flat().filter(e=>e&&e.y!==null).map(e=>e.y);
 const lo=Math.min(...pitched),hi=Math.max(...pitched);
 $('pairGraphic').innerHTML=sides.map((q,i)=>{
  const chord=events[i],id=i?'B':'A';
  return '<div class="side"><strong>'+id+' · '+esc(q.name)+'</strong><div>'+esc(roots[q.root]+' '+q.scale)+' · '+q.bpm+' BPM · '+q.meter+'</div>'+
   (chord?pianoStrip(chord,bar(q.meter),lo,hi)+plain('side:'+i,'Play '+id):'<p>No bar '+pairBar+'</p>')+'</div>'
 }).join('');
 if(events[0]&&events[1]){
  const d=delta(...events);
  $('pairDiff').textContent=d.same+' matching events · '+d.left+' unique to A · '+d.right+' unique to B. Compares pitch or drum lane, timing, velocity, layer and instrument.'
 }else $('pairDiff').textContent='This bar is outside one arrangement.'
}
function playSide(i){
 const again=audition&&activeSide===i;
 stopAudition();activeSide=again?-1:i;
 if(!again)loopMeasure(availableVersions()[pairChoices[i]],pairBar);
 all('#pairGraphic button').forEach(b=>{
  const j=+b.dataset.a.split(':')[1],label=(j===activeSide?'Stop ':'Play ')+(j?'B':'A');
  b.textContent=label;b.title=label;b.setAttribute('aria-label',label);b.classList.toggle('on',j===activeSide)
 })
}
function loopMeasure(q,n){
 const segment=barSlice(q,n);
 if(segment)playPreviewProject(segment,0,true,()=>segment,bar(q.meter))
}
let draftBars={},suggestedBar=1;
function makeSuggestion(q,by,changes){
 const notes=Object.entries(changes).filter(([,v])=>v.trim()).map(([bar,text])=>({bar:+bar,text:text.trim()}));
 requireSong(shortText(by),'Enter your name or alias.');
 requireSong(notes.length&&notes.every(n=>Number.isInteger(n.bar)&&n.bar>=1&&n.bar<=order(q).length*2&&n.text.length<=500),'Add at least one correction of up to 500 characters per bar.');
 return {format:'NavaSuggestions1',versionId:q.contribution.id,title:q.name,by,notes}
}
function suggestCorrections(){
 const q=listenBase,id=q.contribution.id,total=order(q).length*2,cache=read(suggestionKey+'.'+privateKey(id),{});
 draftBars=cache?.notes&&typeof cache.notes==='object'?{...cache.notes}:{};
 suggestedBar=1;
 modal('Suggest corrections','<strong>'+esc(q.name)+'</strong>'+
 '<div class="row">'+select('Arrangement bar','whichBar',Array.from({length:total},(_,i)=>'Bar '+(i+1)),0)+plain('loopSuggestion','Loop bar')+'</div>'+
 '<label>What should change?<textarea id="barNote" rows="3" maxlength="500" placeholder="Describe the beat, instrument and proposed change."></textarea></label>'+
 '<div id="noteCount" class="tiny"></div>'+field('Your name or alias','suggestBy',typeof cache?.by==='string'?cache.by:'')+
 row(plain('saveNotes','Save on device'),primary('exportNotes','Download notes'))+
 (builtIn(id)?plain('prepareIssue','Prepare GitHub feedback'):'')+
 '<div id="issueLink"></div>'+sub('Suggestions leave the score unchanged. Save before closing. No automatic uploads.')+plain('backVersion','Back to song'));
 function changeBar(){
  stopAudition();suggestedBar=+$('whichBar').value+1;
  $('barNote').value=draftBars[suggestedBar]||'';noteStats();loopLabel(false)
 }
 $('whichBar').onchange=changeBar;
 $('barNote').oninput=()=>{draftBars[suggestedBar]=$('barNote').value;noteStats()};
 $('suggestBy').oninput=noteStats;changeBar()
}
function noteStats(){
 $('issueLink').textContent='';
 $('noteCount').textContent='Bars with notes · '+(Object.keys(draftBars).filter(k=>String(draftBars[k]).trim()).join(', ')||'None yet')
}
function loopLabel(on){
 const b=document.querySelector('[data-a="loopSuggestion"]'),label=on?'Stop bar':'Loop bar';
 if(b){b.textContent=label;b.title=label;b.setAttribute('aria-label',label)}
}
function toggleMeasure(){
 if(audition)stopAudition();else loopMeasure(listenBase,suggestedBar);
 loopLabel(!!audition)
}
function correctionOutput(how){
 try{
  const id=libraryID(),by=$('suggestBy').value.trim();
  if(how==='save'){
   return toast(save(suggestionKey+'.'+privateKey(id),{by,notes:draftBars})?'Saved in this browser.':'Unable to save. Download the notes instead.')
  }
  const data=makeSuggestion(listenBase,by,draftBars);
  if(how==='file')return download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),'.suggestions.json',id);
  const link=directURL(id);if(!link)return;
  const body=[link,'Suggested by '+by,...data.notes.map(n=>'Bar '+n.bar+' — '+n.text)].join('\n\n');
  const href='https://github.com/Mathindata/nava-studio/issues/new?title='+encodeURIComponent('Correction · '+data.title)+'&body='+encodeURIComponent(body);
  if(href.length>2000)return toast('The notes are long. Download them and prepare your issue manually.');
  $('issueLink').innerHTML=sub('Opening the link sends these notes and your alias to GitHub. Check them before posting a public issue.')+
   '<a target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">Open issue draft on GitHub ↗</a>'
 }catch(e){toast(e.message)}
}
