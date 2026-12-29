const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const modules=['music','audio','import','percussion','repertoire','compare','community','tuning','classics','sections'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
new vm.Script(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]);
const run=vm.runInNewContext(modules+'\n('+suite.toString()+')()', {assert,console,TextEncoder,TextDecoder,Blob});
run.catch(e=>{console.error(e);process.exitCode=1});
async function suite(){
 // Example hierarchy uses the in-app comparison. No additional repertoire is needed.
 let [testMajor,testShur]=demoPair();
 const initial={title:'Sample score',composer:'Example',contributor:'Editor A',kind:'Original',
   changes:'First pass',basis:'Own composition',source:'Test fixture',terms:'Test only',visibility:'submission'};
 const first=versionFile(testMajor,initial,'version-a');
 const corrected=versionFile(workingScore(first),{...initial,contributor:'Editor B',kind:'Correction',changes:'Recheck articulation'},'version-b');
 const draft=workingScore(corrected);
 const mix=versionFile(retune(draft,'Shur',scales.Shur,2).q,{...initial,title:'Another tuning',contributor:'Editor C',kind:'Remix'},'version-c');
 assert.equal(mix.contribution.workId,'version-a');
 assert.equal(mix.contribution.parentId,'version-b');
 assert.equal(mix.contribution.workTitle,'Sample score');
 assert.equal(first.scale,'Major');assert.equal(mix.scale,'Shur');
 assert(!Object.hasOwn(draft,'contribution'));assert.equal(draft.basedOn.contributor,'Editor B');
 assert.deepEqual(workingScore(testMajor),testMajor);
 assert.equal(checkCatalog([mix,first,corrected]).length,3);
 assert.throws(()=>checkCatalog([first,mix]),/Missing/);
 assert.throws(()=>checkCatalog([first,first]),/Duplicate/);
 const looped=copy(corrected);looped.contribution.parentId='version-c';
 assert.throws(()=>checkCatalog([first,looped,mix]),/circular/);
 let changed=copy(corrected);changed.contribution.composer='Someone else';
 assert.throws(()=>checkCatalog([first,changed]),/credits/);
 changed=copy(first);changed.notes='other data';assert.throws(()=>checkVersion(changed),/Unexpected/);
 changed=copy(first);changed.contribution.contributor='';assert.throws(()=>checkVersion(changed));
 changed=copy(first);changed.patterns[0].notes[0][0][3]=130;assert.throws(()=>checkVersion(changed));
 const hidden=versionFile(testMajor,{...initial,basis:'Unverified',visibility:'private'},'personal-a');
 const privateMix=versionFile(workingScore(hidden),{...initial,kind:'Remix',visibility:'private'},'personal-b');
 assert.throws(()=>checkCatalog([hidden]),/opt-in/);
 assert.equal(combineVersions([],[privateMix,hidden]).length,2);
 assert.equal(combineVersions([first],[copy(first)]).length,0);
 changed=copy(first);changed.name='Conflict';assert.throws(()=>combineVersions([first],[changed]),/different score/);
 assert.throws(()=>combineVersions([first],[mix]),/Missing/);
 changed=copy(first);changed.contribution.visibility='private';
 assert.throws(()=>combineVersions([changed],[corrected]),/Private parents/);
 assert.equal(combineVersions([first,corrected],[mix]).length,1);
 console.log('PASS · private import, public validation, correction and remix ancestry, duplicate, cycle, metadata, privacy and invalid-score checks');

 const [aDemo,bDemo]=demoPair().map(q=>validate(q));
 assert.equal(aDemo.scale,'Major');assert.equal(bDemo.scale,'Shur');
 for (let key of ['bpm','seq','meter','root','patterns','tracks'])assert.deepEqual(aDemo[key],bDemo[key]);
 assert.equal(aDemo.bpm,104);assert.equal(aDemo.root,2);assert.equal(order(aDemo).length,1);
 assert.deepEqual([0,31,32,63,64].map(trialSide),[0,0,1,1,0]);
 assert.equal(pitch(aDemo,8)-pitch(bDemo,8),.5);
 assert.equal(noteY(bDemo,8)-noteY(aDemo,8),4);
 forcedSide=1;assert.equal(trialSide(0),1);forcedSide=0;assert.equal(trialSide(32),0);forcedSide=null;
 console.log('PASS · fixed rhythm, A/B switching, 50 cent offset and diagram position');
 let p=validate(seed());assert.equal(order(p).length,5);
 assert.equal(order(p,0).length,1);assert.equal(Object.keys(scales).length,40);
 assert.equal(pitch(p,8),63.5);
 for(let [name,tune] of Object.entries(scales)){
  let q=validate(retune(p,name,tune,0).q);
  for(let r=1;r<=14;r++)assert(pitch(q,r)>pitch(q,r-1));
 }
 for(let m of meters)for(let to of meters){
   let q=copy(p);meterChange(q,m);validate(q);meterChange(q,to);validate(q)
 }
 for(let [k,[m,s,h]] of Object.entries(grooves)){
  assert.equal(s.length,bar(m));if(h)assert.equal(h.length,bar(m));
  let q=seed(true);q.meter=m;q.patterns[0].notes[3]=drumNotes(k);validate(q)
 }
 for(let rounded of [true,false]){
  let file=await midi(p,null,rounded).arrayBuffer(),data=parseSMF(file);
  let count=order(p).map(k=>p.patterns[k].notes.flat().length).reduce((a,b)=>a+b);
  assert.equal(data.notes.length,count);assert.equal(data.length,160);assert.equal(data.meter,p.meter);
  assert.equal(data.bpm,p.bpm);assert.equal(data.notes.some(n=>n.f===63.5),!rounded);
  let q=convertSMF(data,p,'Test').q;
  assert.equal(q.patterns.length,5);assert.equal(q.tracks.length,4);
  if(!rounded){
    const signature=(q,n)=>q.patterns[n].notes.flatMap((ns,i)=>ns.map(([x,r,l,v])=>[x,isDrum(q.tracks[i].v)?r:pitch(q,r,q.tracks[i]),l,v].join('/'))).sort();
    order(p).forEach((k,j)=>assert.deepEqual(signature(p,k),signature(q,j)))
  }
  assert.throws(()=>parseSMF(file.slice(0,55)));
 }
 let mono=new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,0,96,77,84,114,107,0,0,0,17,0,144,60,90,96,60,0,0,62,90,96,62,0,0,255,47,0]);
 assert.equal(parseSMF(mono).notes[1].end,8);
 p.tracks[0].solo=true;
 let solo=parseSMF(await midi(p,0).arrayBuffer());assert.equal(solo.notes.length,p.patterns[0].notes[0].length);
 let invalid=copy(p);invalid.patterns[0].notes[0][0][1]=17;assert.throws(()=>validate(invalid));
 let songs=[...book.map(makeSong),...Object.keys(scales).map((_,i)=>scaleStudy(i)),...historical.map(reading)];assert.equal(songs.length,58);
 {
 const collection=checkCollection(classicCollection());
 assert.equal(collection.songs.length,10);
 assert.throws(()=>checkCollection({...collection,songs:[{}]}));
 const plan=examplePlan(),frozen=JSON.stringify(plan),path=sectionTimeline(plan);
 assert.equal(path.markers.length,2);assert.equal(path.offset,112);
 assert.equal(path.bars.length,8);assert.equal(JSON.stringify(plan),frozen);
 assert.equal(path.markers[1].offset,64);
 assert.equal(path.markers[1].q.groove,'Persian 6/8');
 assert(Math.abs(path.seconds-20.90909)<.0001);
 const tones=path.events.filter(e=>!isDrum(e.q.tracks[e.i].v));
 const note=e=>pitch(e.q,e.n[1],e.q.tracks[e.i]);
 assert.deepEqual(tones.slice(0,8).map(note),[60,64,67,72,76,67,72,76]);
 assert.deepEqual(tones.slice(32,40).map(note),[59,62,67,74,77,67,74,77]);
 assert.equal(tones.length,128);assert.equal(note(tones[81]),61);
 assert.equal(tones[65].x,64.75);
 assert(path.events.some(e=>e.i===1&&e.x===64));
 const bytes=await midi(path.base,null,false,path).arrayBuffer();
 const smf=parseSMF(bytes);assert.equal(smf.notes.length,path.events.length);
 assert.equal(smf.length,112);
 const binary=Array.from(new Uint8Array(bytes)).join(',');
 for(const msg of ['255,88,4,4,2','255,88,4,6,3'])assert(binary.includes(msg));
 const edited=copy(plan);
 Object.assign(edited.sections[1],{from:2,to:2,repeat:3,scale:'Gong',tune:scales.Gong,groove:'Off'});
 const changed=sectionTimeline(edited);
 assert.equal(changed.bars.length,7);
 assert.equal(changed.events.length,64+48);
 assert.throws(()=>checkPlan({...plan,sections:[]}));
 for(let patch of [{from:0},{to:7},{repeat:0},{bpm:1},{groove:'Maqsum'},{tune:[0,0,2,4]}])
   assert.throws(()=>checkPlan({...plan,sections:[{...plan.sections[1],...patch}]}));
 for(const song of collection.songs){
  const section=wholeSection(song),path=sectionTimeline({format:'NavaSections1',source:song,sections:[section]});
  assert.equal(path.events.length,song.patterns.reduce((n,a)=>n+a.notes.flat().length,0))
 }
 console.log('PASS · historical repertoire, section timing, Hijaz, pentatonic repeats, MIDI meter changes and import checks')
 }
 let nTests=0;
 for(let project of songs){
   for(let [name,tune] of Object.entries(scales)){
    let out=retune(project,name,tune,project.root).q;
    validate(out);assert.deepEqual(out.patterns[0].notes[3],project.patterns[0].notes[3]);nTests++;
   }
   for(let size=4;size<=12;size++){
    let a=Array.from({length:size},(_,j)=>Math.floor(j*1200/size)),q=retune(project,'آزمایش',a,7).q;
    validate(q);assert.equal(topRow(q),size*2);
    assert.equal(pitch(q,topRow(q))-pitch(q,0),24);
    validate(retune(q,'Shur',scales.Shur,2).q);nTests++
   }
 }
 for(let n of ['Tombak','Daf',duo,'Drum Kit','Frame Drum','Electro Kit']){
  let q=seed();changeDrum(q,3,n);validate(q);
  for(let k of Object.keys(grooves)){
   let m=grooves[k][0];let a=seed(true);a.meter=m;a.tracks[3].v=n;a.patterns[0].notes[3]=drumNotes(k,n);validate(a)
  }
  let back=convertSMF(parseSMF(await midi(q,null).arrayBuffer()),q,'Drums').q;
  assert.equal(back.tracks[3].v,n);
  let ids=ns=>ns.map(z=>z.join(',')).sort();
  assert.deepEqual(ids(back.patterns[0].notes[3]),ids(q.patterns[0].notes[3]))
 }
 for(let sr of [44100,48000]){
  let c={sampleRate:sr,createBuffer:(_,n)=>{let d=new Float32Array(n);return {getChannelData:()=>d}}},outputs=[];
  for(let v of ['Tombak','Daf'])for(let i=0;i<3;i++){
   let data=handBuffer(c,v,i).getChannelData(0);
   assert(data.every(x=>Number.isFinite(x)&&Math.abs(x)<=1));
   assert(data.some(x=>Math.abs(x)>.55));outputs.push(data.slice(0,2048).join(','))
  }
  assert.equal(new Set(outputs).size,6)
 }
 console.log('PASS · '+songs.length+' pieces, '+nTests+' scale conversions, 6 percussion presets, MIDI mapping and six distinct drum buffers at 44.1 and 48 kHz');
 console.log('PASS · syntax, demo, 40 scales, 100 meter conversions, 14 rhythms, MIDI type 0 running status, type 1 round trip, bends, tempo, duration, solo, invalid input')
}
// Pure library operations, using only the project's existing test scores.
const {catalog,checkCuration,fingerprint}=require('./catalog.cjs');
const {communitySongs,curation}=catalog();
const lib=vm.runInNewContext(modules+'\n'+fs.readFileSync('src/discover.js','utf8')+
 '\n({directURL,reviewOf,featured,barSlice,barEvents,delta,makeSuggestion,communityEntry,matchesEntry,profileFor,order})',
 {TextEncoder,TextDecoder,communitySongs,curation,categories:['Community']});
const get=id=>communitySongs.find(q=>q.contribution.id===id);
const shur=get('example-shur'),major=get('example-major'),odeSong=get('ode-to-joy');
assert(communitySongs.length>=14);
assert.equal(lib.directURL('local-abc'),null);
assert.equal(lib.directURL('example-shur'),'https://mathindata.github.io/nava-studio/#song=example-shur');
assert(lib.profileFor('example-shur').versions.includes('example-major'));
assert.equal(lib.profileFor('unknown-user'),undefined);
assert(curation.featured.every(lib.featured));
assert.equal(lib.featured('unknown-user'),false);
assert.equal(lib.reviewOf('unknown-user'),null);
const match=lib.communityEntry(odeSong);
assert(lib.matchesEntry(match,'joy beethoven',{country:'Austria',composer:'Ludwig van Beethoven',tradition:'European classical',period:'19th century'}));
assert(!lib.matchesEntry(match,'joy',{country:'France'}));
assert(lib.matchesEntry(lib.communityEntry(shur),'shur nava',{}));
assert.equal(lib.barSlice(odeSong,9),null);
const same=lib.barEvents(shur,1),alt=lib.barEvents(major,1);
assert.equal(lib.delta(same,same).left,0);
assert(lib.delta(same,alt).left>0);
assert.equal(lib.barEvents(shur,3),null);
const repeated=structuredClone(shur);
repeated.seq=[[0,2]];
assert.deepEqual(lib.barEvents(repeated,3),lib.barEvents(repeated,1));
for(const q of communitySongs)for(const n of [1,lib.order(q).length*2]){
 const size=16*Number(q.meter.split('/')[0])/Number(q.meter.split('/')[1]);
 for(const ev of lib.barEvents(q,n))assert(ev.x>=0&&ev.l>=1&&ev.x+ev.l<=size);
}
const suggestion=lib.makeSuggestion(shur,'Demo',{2:'Test note',1:'Opening'});
assert.equal(suggestion.notes[0].bar,1);assert.equal(suggestion.notes.length,2);
assert.throws(()=>lib.makeSuggestion(shur,'Demo',{3:'No such bar'}));
assert.throws(()=>lib.makeSuggestion(shur,'Demo',{1:' '}));
const fixture=structuredClone(curation);
fixture.reviews['ode-to-joy']={musician:'Test only',role:'Fixture',scope:'Test only',evidence:'https://example.org/test',date:'2025-01-01',digest:fingerprint(odeSong)};
checkCuration(communitySongs,fixture);
const altered=structuredClone(communitySongs);
altered.find(q=>q.contribution.id==='ode-to-joy').bpm++;
assert.throws(()=>checkCuration(altered,fixture),/stale/);
fixture.reviews['ode-to-joy'].evidence='';
assert.throws(()=>checkCuration(communitySongs,fixture),/review/);
console.log('PASS · catalogue, profile credits, features, deep links, search, repeated bars, comparison, correction notes, stale review rejection');
