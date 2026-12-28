const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const modules=['music','audio','import','percussion','repertoire','compare'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
new vm.Script(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]);
const run=vm.runInNewContext(modules+'\n('+suite.toString()+')()', {assert,console,TextEncoder,TextDecoder,Blob});
run.catch(e=>{console.error(e);process.exitCode=1});
async function suite(){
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
 assert.equal(order(p,0).length,1);assert.equal(Object.keys(scales).length,32);
 assert.equal(pitch(p,8),63.5);
 for(let [name,tune] of Object.entries(scales)){
  let q=validate({...copy(p),scale:name,tune});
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
 let songs=[...book.map(makeSong),...studyLines.map((_,i)=>scaleStudy(i))];assert.equal(songs.length,44);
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
 console.log('PASS · syntax, demo, 32 scales, 100 meter conversions, 14 rhythms, MIDI type 0 running status, type 1 round trip, bends, tempo, duration, solo, invalid input')
}
