const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const engine=vm.runInNewContext(['music','audio','import','samples','scores'].map(s=>fs.readFileSync('src/'+s+'.js','utf8').split("const buffers=")[0].split("$('ownScore').onchange=")[0]).join('\n')+'\n'+fs.readFileSync('src/samples.js','utf8').match(/const samplePrograms=.*?;/)[0]+'\n const unbase=s=>Buffer.from(s,"base64");({decodeWork,scorePath,midi,parseSMF,scales})',{TextEncoder,TextDecoder,Buffer,Blob});
const rows=JSON.parse(fs.readFileSync('Scores.json'));
(async()=>{
 let count=0,mins=0;assert.equal(rows.length,45);
 for(const row of rows){
  const q=engine.decodeWork(row),notes=q.data.notes;
  const args={change:false,mode:null,beat:0,voice:0,from:1,to:Math.ceil(q.clock.pulse),speed:1,root:row.root,home:row.root,minor:row.minor};
  const t=engine.scorePath(q,args);
  assert.equal(t.events.length,notes.length);
  assert(Math.abs(t.seconds-q.clock.seconds)<.00001);
  const drums=notes.filter(z=>z.group==='drums').length;
  assert(t.events.every(e=>e.at>=0&&e.at<t.seconds+.0001&&e.dur>0&&Number.isFinite(e.n[4])));
  const out=engine.parseSMF(await engine.midi(t.base,null,false,t).arrayBuffer());
  assert.equal(out.notes.length,notes.length);
  const alt=engine.scorePath(q,{...args,change:true,mode:{name:'Shur',tune:engine.scales.Shur},beat:10});
  assert(alt.events.length>notes.length);
  const changed=engine.scorePath(q,{...args,change:true,mode:{name:'Hirajōshi',tune:engine.scales['Hirajōshi']},from:2,to:4});
  assert.equal(changed.events.length,notes.length);
  if(q.clock.bars(notes[0].x)<1) assert.equal(changed.events[0].n[4],t.events[0].n[4]);
  count+=notes.length;mins+=t.seconds/60;
  console.log(row.id,row.composer,row.title,Math.round(t.seconds)+'s',notes.length,'notes',drums,'drums')
 }
 console.log('PASS',rows.length,'scores',count,'note events',mins.toFixed(1),'minutes')
})().catch(e=>{console.error(e);process.exitCode=1})
