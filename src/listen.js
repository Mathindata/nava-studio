// The audition transport is isolated from the editor. Changes affect upcoming
// attacks while the time position and rhythm remain fixed.
let audition=null,libraryTab=8,libraryChoice=0,listenBase,listenTuned,listenList,listenScales,sourceMode=false;
let importedBook=null;
function stopAudition(){
 if($('partTime')){partStatus();all('#partStrip button').forEach(el=>el.classList.remove('sounding'))}
 if(audition){
  let old=audition;cancelAnimationFrame(old.demoFrame);audition=null;clearTimeout(old.timer);
  old.b.gain.gain.setTargetAtTime(0,ctx.currentTime,.009);
  setTimeout(()=>old.b.gain.disconnect(),90)
 }
 if($('seekFull'))scoreCursor(+$('seekFull').value/10000);
 if($('auditionPlay'))$('auditionPlay').innerHTML=icon('play')+' Listen';
 if($('listenProgress'))$('listenProgress').style.width='0%'
}
function playPreviewProject(q,idx=null,live=false,demo=null,measureLength=null){
 stop(true);silencePreview();audioOn();
 let sequence=order(q,idx),N=measureLength||bar(q.meter)*2,steps=N*sequence.length,b=bus(ctx,q);
 const v=audition={b,timer:0,demo,first:ctx.currentTime+.04};let next=ctx.currentTime+.04,first=next,s=stepSec(q),x=0;
 if(live&&!demo)$('auditionPlay').innerHTML=icon('stop')+' Stop';
 function tick(){
  if(v!==audition)return;
  let now=ctx.currentTime,elapsed=Math.max(0,now-first);
  if(live&&$('listenProgress'))$('listenProgress').style.width=(100*(elapsed/s%steps)/steps)+'%';
  if(!live&&elapsed>steps*s+.6){stopAudition();return}
  if(now-next>1&&live){x=Math.ceil(elapsed/s);next=first+x*s}
  while(next<now+.095&&(live||x<steps)){
   let o=v.demo?v.demo(x):live?(sourceMode?listenBase:listenTuned.q):q;
   let k=sequence[Math.floor(x/N)%sequence.length],r=x%N;
   for(let [i,ns] of o.patterns[k].notes.entries()){
    if(!audible(o,o.tracks[i]))continue;
    for(let n of ns)if(n[0]===r)hit(b,o,i,n,next,(swingTime(o,r+n[2])-swingTime(o,r))*s*.96)
   }
   next+=s*(swingTime(o,r+1)-swingTime(o,r));x++
  }
  v.timer=setTimeout(tick,27)
 }
 tick()
}
function listenEntries(){
 let a=book.map((entry,i)=>({versionId:communitySongs.find(q=>q.name===entry[1]&&q.contribution.basis==='Practice')?.contribution.id,name:entry[1],cat:entry[0],info:entry[9],build:()=>makeSong(entry)}));
 for(let [i,k] of Object.keys(scales).entries())a.push({name:k,cat:'Studies',info:'Nava original · a two-bar study for hearing each degree of '+k+'.',build:()=>scaleStudy(i)});
 a.push({name:p.name,cat:'My songs',info:'Current project · preview another scale before applying it.',build:()=>copy(p)});
 for(let x of read(projects,[])){
  try{validate(x.p);a.push({name:x.p.name,cat:'My songs',info:'Saved snapshot · '+x.date,build:()=>copy(x.p)})}catch{}
 }
 for(const q of classicCollection().songs)a.push({name:q.name,cat:'Excerpts',info:q.edition,build:()=>copy(q)});
 if(importedBook)for(const q of importedBook.songs)a.push({name:q.name,cat:'Imported',info:q.edition,build:()=>copy(q)});
 return a.concat(availableVersions().map(communityEntry))
}
const categories=['Persian','Arabic','European','Pop','Rock','Studies','My songs','Community','Excerpts'];
function songMenu(tab=libraryTab,id=0){
 stop(true);silencePreview();libraryTab=tab;libraryChoice=id;
 listenList=listenEntries().filter(x=>x.cat===categories[tab]);
 if(id>=listenList.length)libraryChoice=0;
 modal('Song library',
 (tab===8?'<div class="row">'+primary('scores','Full scores')+plain('bookFile','10 short excerpts')+'</div>':'')+
 '<div id="genres">'+[8,0,1,2,3,4,5,6,7,...(importedBook?[9]:[])].map(j=>{const k=categories[j];return btn('genre:'+j,'',k,tab===j?'on':'',k)}).join('')+'</div>'+
 (tab===communityTab?communityToolbar():'')+
 '<div class="songGrid"><div id="songList"></div><div id="songDetail"></div></div>'+
 '<div class="row shelfFoot"><span class="tiny">'+(tab===communityTab?'Local previews clear on reload. Include all parent files.':'Previews leave your draft unchanged.')+'</span>'+btn('open','folder','Import MIDI or project','border','Import MIDI')+'</div>');
 $('modal').classList.add('libraryOpen');
 $('songList').innerHTML=listenList.map((s,i)=>btn('songPick:'+i,tab===5?'wave':'notes',s.name,'songName'+(s.credit&&starred(s.credit.id)?' savedStar':''),'<span class="cut">'+esc(s.name)+(s.credit?'<small>'+(featured(s.credit.id)?'Featured · ':'')+esc(s.credit.kind)+' · '+esc(s.credit.contributor)+'</small>':'')+'</span>')).join('');
 if($('songSearch')){
  shelfView=0;$('songSearch').oninput=filterCommunity;
  for(const k of detailKeys)$('by-'+k).onchange=filterCommunity;
 }
 if(listenList.length){pickSong(libraryChoice);const el=all('.songName')[libraryChoice];if(el)$('songList').scrollTop=el.offsetTop-all('.songName')[0].offsetTop}
 else $('songDetail').textContent='No contributions yet. Use Projects to prepare the first.';
 $('modal').scrollTop=0
}
function pickSong(i){
 stopAudition();libraryChoice=i;
 if($('songSearch')&&all('.songName')[i]?.hidden){resetFilters()}
 const entry=listenList[i],q=listenBase=entry.build();sourceMode=true;
 all('.songName').forEach((el,j)=>el.classList.toggle('on',i===j));
 listenScales=tuningOptions(p);
 let start=listenScales.findIndex(s=>s.name===p.scale&&p.tune.join()===s.tune.join());
 if(p.scale===q.scale&&q.tune.join()===p.tune.join())start=listenScales.findIndex(s=>s.name===(q.scale==='Shur'?'Hijaz':'Shur'));
 $('songDetail').innerHTML=`<div class="songInfo"><div class="tiny">${esc(entry.cat)} · ${order(q).length*2} bars · ${q.bpm} BPM · ${q.meter}</div>
 <h2>${esc(q.name)}</h2><p>${esc(entry.info)}</p></div>
 ${entry.credit?collectionDetails(q):entry.versionId?plain('edition','Versions, favourites & links'):''}
 <div class="listenLine"><span id="listenProgress"></span></div>
 <div class="row">${btn('audition','play','Listen or stop','primary','Listen').replace('<button','<button id="auditionPlay"')}<span id="nowHearing"></span></div>
 <div class="row" id="compare">${plain('sourceTune','A · Starting scale')}${plain('targetTune','B · New scale')}</div>
 ${row(select('Root','listenRoot',roots,q.root),tuningSelect('listenScale',listenScales,start))}
 <div class="tiny" id="comparisonNote"></div>
 <div class="row">${plain('songParts','Arrange sections')}${primary('loadSong',entry.credit?'Edit a private copy':'Open in studio')}</div>
 ${entry.credit?communityCredits(q):''}`;
 $('listenScale').onchange=$('listenRoot').onchange=()=>compareSong(false);
 compareSong(true)
}
function compareSong(original){
 sourceMode=original;
 let s=listenScales[+$('listenScale').value];
 listenTuned=retune(listenBase,s.name,s.tune,+$('listenRoot').value);
 let q=sourceMode?listenBase:listenTuned.q;
 $('nowHearing').textContent=roots[q.root]+' '+q.scale;
 all('#compare button').forEach((el,i)=>el.classList.toggle('on',i===Number(!sourceMode)));
 $('comparisonNote').textContent=!sourceMode&&listenTuned.merged?counted(listenTuned.merged,'note')+' merged by the new tuning.':'Switch A and B while playing to compare the same phrase.';
}
function auditionSong(){
 if(audition)stopAudition();else playPreviewProject(listenBase,null,true)
}
function loadSong(){
 const q=copy(sourceMode?listenBase:listenTuned.q);
 if(q.contribution){
  stopAudition();
  return confirmBox('Edit a private copy?', 'This replaces your draft. Undo restores it until reload. The source version stays intact. After editing, choose Projects → Prepare a contribution.', 'Edit copy',()=>{mode=1;loadProject(q)})
 }
 stopAudition();mode=1;loadProject(q)
}
