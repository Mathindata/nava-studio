// Trusted build tools and curated data are separate from contributor JSON.
const fs=require('node:fs'),vm=require('node:vm'),{createHash}=require('node:crypto');
const source=['music','community','repertoire'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
const {checkCatalog,versionFile,makeSong,book}=vm.runInNewContext(source+'\n({checkCatalog,versionFile,makeSong,book})',{TextEncoder});
const load=path=>JSON.parse(fs.readFileSync(path,'utf8'));
function submissions(){
 const rows=[];
 for(const name of fs.readdirSync('songs').sort()){
  if(name==='README.md')continue;
  const path='songs/'+name,stat=fs.lstatSync(path);
  if(!stat.isFile()||stat.size>512000||!name.endsWith('.nava.json'))throw Error('Unexpected or oversized file '+path);
  const q=load(path);
  if(name!==q.contribution?.id+'.nava.json')throw Error('Filename must match version ID in '+path);
  rows.push(q)
 }
 return checkCatalog(rows)
}
function editions(){
 const demo=load('src/editions.json');
 const tags=[
  ['persian-air','Unknown','Iran','Persian','19th-century edition'],
  ['blue-courtyard','Nava Studio','','Persian','Contemporary'],
  ['nouba-ghrib','Unknown','','Arabic','19th-century edition'],
  ['orange-blossom','Nava Studio','','Arabic','Contemporary'],
  ['ode-to-joy','Ludwig van Beethoven','Austria','European classical','19th century'],
  ['ah-vous-dirai','W. A. Mozart · variations','France','European classical','18th century'],
  ['neon-ferries','Nava Studio','','Pop','Contemporary'],
  ['orbit-in-blue','Nava Studio','','Pop','Contemporary'],
  ['fault-line','Nava Studio','','Rock','Contemporary'],
  ['copper-bridge','Nava Studio','','Rock','Contemporary'],
  ['ode-electric','','Austria','Rock','Contemporary',4],
  ['after-dark','','France','Pop','Contemporary',5]
 ];
 const pieces=[];
 for(const [i,[id,composer,country,tradition,period,parent]] of tags.entries()){
  let q=makeSong(book[i]);
  if(parent!=null)q.basedOn=pieces[parent].contribution;
  const original=composer==='Nava Studio';
  const kind=original?'Original':parent!=null?'Remix':'Transcription';
  pieces.push(versionFile(q,{title:q.name,composer,contributor:original?'Nava Studio':'Nava editions',kind,
   changes:book[i][9],basis:'Practice',source:book[i][9],terms:'Practice only',details:{country,tradition,period,bio:''}},id))
 }
 return checkCatalog([...demo,...pieces],'examples')
}
const fingerprint=q=>createHash('sha256').update(JSON.stringify(q)).digest('hex');
function checkCuration(songs,curation){
 const refs=new Map(songs.map(q=>[q.contribution.id,q]));
 const seen=new Set();
 for(const id of curation.featured)if(!refs.has(id))throw Error('Unknown feature '+id);
 for(const profile of Object.values(curation.profiles)){
  if(!profile.name||!profile.bio)throw Error('Incomplete profile');
  for(const id of profile.versions){
   if(seen.has(id)||refs.get(id)?.contribution.contributor!==profile.name)throw Error('Profile mismatch '+id);
   seen.add(id)
  }
 }
 for(const [id,r] of Object.entries(curation.reviews)){
  const q=refs.get(id);
  if(!q||q.contribution.kind!=='Transcription'||r.digest!==fingerprint(q)||
    ![r.musician,r.role,r.scope].every(s=>typeof s==='string'&&s.trim().length>=2)||
    !/^\d{4}-\d\d-\d\d$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||
    typeof r.evidence!=='string'||!/^https:\/\/[^\s]+$/.test(r.evidence))
   throw Error('Missing, invalid or stale musician review for '+id)
 }
 return curation
}
function catalog(){
 const songs=[...submissions(),...editions()];
 checkCatalog(songs,'local');
 const curation=checkCuration(songs,load('curation.json'));
 const communitySongs=songs.slice().sort((a,b)=>Number(curation.featured.includes(b.contribution.id))-Number(curation.featured.includes(a.contribution.id)));
 return {communitySongs,curation}
}
if(require.main===module){
 const data=catalog();
 if(process.argv[2]==='--digest'){
  const q=data.communitySongs.find(q=>q.contribution.id===process.argv[3]);
  if(!q)throw Error('Unknown version');
  console.log(fingerprint(q))
 }else process.stdout.write(JSON.stringify(data))
}
module.exports={checkCuration,catalog,fingerprint};
