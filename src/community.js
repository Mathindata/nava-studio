// A public version is a normal Nava1 score with one optional metadata object.
// A working copy stores provenance in basedOn, never a reusable public ID.
const versionKinds=['Original','Transcription','Correction','Remix'];
const sourceTypes=['Own composition','Public domain','Licensed or authorized'];
const validID=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{7,63}$/.test(s);
function requireSong(condition,message){
 if(!condition)throw Error(message||'Invalid contribution.');
}
function shortText(value,max=48){
 return typeof value==='string'&&value.trim()!==''&&value.length<=max&&!/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(value)
}
function exactFields(x,keys){
 requireSong(x&&Object.keys(x).length===keys.split(' ').length&&keys.split(' ').every(k=>Object.hasOwn(x,k)),'Unexpected or missing fields.')
}
function checkCredit(c){
 const extended=Object.hasOwn(c,'details');
 exactFields(c,'id workId parentId workTitle composer contributor kind changes basis source terms visibility'+(extended?' details':''));
 if(extended){
  exactFields(c.details,'country tradition period bio');
  for(const k of Object.keys(c.details))requireSong(c.details[k]===''||shortText(c.details[k],k==='bio'?160:48),'Check the catalogue details.');
 }
 requireSong(c.visibility==='private'||c.visibility==='submission','Missing sharing preference.');
 requireSong(validID(c.id)&&validID(c.workId)&&versionKinds.includes(c.kind),'Invalid version ID or type.');
 requireSong([c.workTitle,c.composer,c.contributor].every(v=>shortText(v)),'Enter the work title, composer and contributor.');
 requireSong(shortText(c.changes,180),'Describe this version.');
 requireSong((sourceTypes.includes(c.basis)||c.visibility==='private'&&['Practice','Unverified'].includes(c.basis))&&shortText(c.source,240)&&shortText(c.terms,240),'Provide source details and reuse terms.');
 if(c.parentId===null){
  requireSong(c.workId===c.id&&['Original','Transcription'].includes(c.kind),'Start with an original or transcription.');
 }else{
  requireSong(validID(c.parentId)&&c.id!==c.workId&&c.id!==c.parentId&&['Correction','Remix'].includes(c.kind),'Invalid parent version.')
 }
 return c
}
function checkVersion(q){
 exactFields(q,'format name root scale tune bpm meter swing master tracks patterns seq contribution');
 validate(q);checkCredit(q.contribution);
 requireSong(shortText(q.name)&&shortText(q.scale),'Check title and scale name.');
 for(const t of q.tracks){
  exactFields(t,'v oct vol pan mute solo color');
  requireSong(typeof t.v==='string','Invalid instrument.')
 }
 for(const pattern of q.patterns){
  exactFields(pattern,'name notes');requireSong(shortText(pattern.name),'Check pattern names.')
 }
 requireSong(new TextEncoder().encode(JSON.stringify(q)).length<=512000,'Keep contributions below 512 KB.');
 requireSong(q.master&&order(q).some(i=>q.patterns[i].notes.some((ns,j)=>ns.length&&q.tracks[j].vol&&audible(q,q.tracks[j]))),'The arrangement needs audible notes.');
 return q
}
function checkCatalog(rows,mode='songs'){
 const byID=new Map();
 for(const q of rows){
  const c=checkVersion(q).contribution;
  if(mode==='songs')requireSong(c.visibility==='submission','Only opt-in submissions belong in songs.');
  if(mode==='examples')requireSong(c.basis==='Practice'&&c.visibility==='private','Expected practice examples.');
  requireSong(!byID.has(c.id),'Duplicate version ID.');byID.set(c.id,c)
 }
 for(const c of byID.values()){
  const seen=new Set([c.id]);let current=c;
  while(current.parentId!==null){
   current=byID.get(current.parentId);
   requireSong(current&&!seen.has(current.id),'Missing or circular parent.');
   requireSong(c.visibility==='private'||current.visibility==='submission','Private parents cannot be published.');
   requireSong(['workId','workTitle','composer','basis','source'].every(k=>current[k]===c[k]),'The original work and credits must match the parent.');
   seen.add(current.id)
  }
 }
 return rows
}
function workingScore(q){
 let result=copy(validate(q));
 if(Object.hasOwn(result,'contribution')){
  checkVersion(result);result.basedOn=result.contribution;delete result.contribution
 }
 if(Object.hasOwn(result,'basedOn'))checkCredit(result.basedOn);
 return result
}
function versionFile(project,values,id){
 const q=workingScore(project),parent=q.basedOn;
 delete q.basedOn;delete q.edition;
 q.name=values.title;
 q.contribution={
  id,visibility:values.visibility??'private',workId:parent?.workId??id,parentId:parent?.id??null,
  workTitle:parent?.workTitle??values.title,composer:parent?.composer??values.composer,
  contributor:values.contributor,kind:values.kind,changes:values.changes,
  basis:parent?.basis??values.basis,source:parent?.source??values.source,terms:values.terms
 };
 if(values.details)q.contribution.details=values.details;
 return checkVersion(q)
}
function newVersionID(){
 const random=crypto.getRandomValues(new Uint8Array(12));
 return 'v-'+Array.from(random,x=>x.toString(16).padStart(2,'0')).join('')
}
function contributionForm(publicMode=false){
 let base;
 try{base=workingScore(p).basedOn}catch(err){return toast(err.message)}
 const privateParent=base?.visibility==='private';
 publicMode=publicMode===true&&!privateParent;
 const practice=!publicMode;
 const kinds=base?versionKinds.slice(2):versionKinds.slice(0,2);
 const longField=(label,id,max)=>'<label>'+label+'<input type="text" id="'+id+'" maxlength="'+max+'"></label>';
 form(practice?'Save a credited version':'Prepare a public submission',
  '<div class="shareIntro">Download only. Nothing is uploaded. All notes, pattern names, muted layers and the credits below go into this file.</div>'+
  (base?'<div class="creditCard">Based on <bdi>'+esc(base.workTitle)+'</bdi> · '+esc(base.composer)+'<br>Previous version by '+esc(base.contributor)+'<br>'+esc(base.terms)+'</div>':'')+
  (privateParent?sub('This version comes from a private file. Its descendants stay private.'):sub(practice?'Private version · use it in your local library.':'Public submission · review credits and permissions before posting.'))+
  field('Version title','shareTitle',p.name)+row(field(practice?'Your name or alias':'Your public name or alias','alias',''),select('Contribution','versionKind',kinds,base?1:0))+
  (base?'':field('Composer or original creator','writer','')+(practice?'':select('Source rights','basis',['Choose a basis…',...sourceTypes],0))+longField(practice?'Source or edition (optional)':'Source, edition or permission reference','citation',240))+
  longField('What did you enter or change?','edits',180)+
  '<details class="creditCard metaInputs"><summary>Catalogue details &amp; profile · optional</summary>'+
  row(field('Country of work','country',base?.details?.country||''),field('Tradition','tradition',base?.details?.tradition||''))+
  field('Historical period','period',base?.details?.period||'')+
  longField('About you · public on submission','bio',160)+'</details>'+
  (practice?'':longField('Terms allowing public sharing, corrections and remixes','permission',240)+
  '<label class="consent"><input type="checkbox" id="consent"><span>I want to share this version. I have permission for publication and further adaptations under the stated terms.</span></label>'),
  practice?'Download private version':'Download contribution',()=>{
   try{
    if(!practice&&!$('consent').checked)return toast('Confirm permission or use Projects → Download project for a private file.');
    const val=id=>$(id)?.value.trim()||'';
    const q=versionFile(p,{details:{country:val('country'),tradition:val('tradition'),period:val('period'),bio:val('bio')},title:val('shareTitle'),contributor:val('alias'),kind:kinds[+$('versionKind').value],
     visibility:practice?'private':'submission',composer:val('writer'),basis:practice?'Unverified':sourceTypes[Number(val('basis'))-1],source:val('citation')||(practice?'Unspecified':''),changes:val('edits'),
     terms:practice?'Private copy only':val('permission')},newVersionID());
    downloadVersion(q);
    modal('File prepared',sub('Your draft is unchanged. Nothing was sent. You can inspect the downloaded JSON before sharing.')+
      (practice?sub('Choose Songs → Community → Add local files to preview the version. Keep the file and its parent versions together.'):
      sub('For public review, fork the repository, add only the downloaded file to the songs folder and open a pull request. Keep musician reviews and featured status out of submissions. The fork and request are public immediately, even before approval.')+
      '<a class="reportLink" target="_blank" rel="noopener noreferrer" href="https://github.com/Mathindata/nava-studio">Open the repository</a>')+plain('close','Done'))
   }catch(err){toast(err.message)}
  },plain('files','Back to Projects'))
}
function downloadVersion(q){
 download(new Blob([JSON.stringify(q)+'\n'],{type:'application/json'}),'.nava.json',q.contribution.id)
}
function byVersion(id){return availableVersions().find(q=>q.contribution.id===id)}
function communityCredits(q){
 const c=q.contribution,chain=[];let prev=c;
 while(prev){
  chain.unshift(esc(prev.kind)+' · <bdi>'+esc(prev.contributor)+'</bdi><br>'+esc(prev.changes)+'<br><small>'+esc(prev.terms)+'</small>');
  prev=byVersion(prev.parentId)?.contribution
 }
 const related=listenList.map((s,i)=>s.credit?.workId===c.workId&&s.credit.id!==c.id?
   btn('songPick:'+i,'','Hear '+s.name,'border','<bdi>'+esc(s.name)+'</bdi> · '+esc(s.credit.contributor)):'').join('');
 return '<details class="creditCard"><summary>Credits and source · '+chain.length+' '+(chain.length===1?'version':'versions')+'</summary><p>'+esc(c.workTitle)+' · '+esc(c.composer)+'<br>'+esc(c.basis)+' · '+esc(c.source)+'</p><ol><li>'+chain.join('</li><li>')+'</li></ol></details>'+
  (related?'<details class="related"><summary>Other versions</summary>'+related+'</details>':'')+plain('versionDownload','Download this source version')
}
function communityEntry(q){
 const c=q.contribution;
 return {name:q.name,cat:'Community',scale:q.scale,credit:c,info:c.changes,build:()=>copy(q)}
}
let localVersions=[];
function availableVersions(){return [...localVersions,...communitySongs]}
function combineVersions(current,additions){
 const known=new Map(current.map(q=>[q.contribution.id,q]));
 for(const q of additions){
  checkVersion(q);
  const id=q.contribution.id;
  if(known.has(id))requireSong(JSON.stringify(q)===JSON.stringify(known.get(id)),'This version ID already has a different score. Export a new version.');
  else known.set(id,q)
 }
 checkCatalog([...known.values()],'local');
 return [...known.values()].filter(q=>!current.includes(q))
}
async function openLocalVersions(e){
 const files=Array.from(e.target.files);e.target.value='';
 if(!files.length)return;
 try{
  requireSong(files.length<=50&&files.every(f=>f.size<=512000)&&files.reduce((n,f)=>n+f.size,0)<=5000000,'Choose up to 50 versions, 512 KB each and 5 MB total.');
  const rows=await Promise.all(files.map(async f=>JSON.parse(await f.text())));
  const additions=combineVersions(availableVersions(),rows);
  requireSong(additions.length+localVersions.length<=100,'Clear local previews before loading more than 100 files.');
  localVersions.unshift(...additions);
  songMenu(categories.indexOf('Community'),0);
  toast(additions.length?counted(additions.length,'local version')+' loaded for this tab.':'Already in this library.')
 }catch(err){toast(err instanceof SyntaxError?'Select credited Nava JSON files.':err.message+' Select credited versions together with their parents.')}
}
function versionMenu(){
 const canSubmit=p.basedOn?.visibility!=='private';
 modal('Prepare a contribution',
  sub('Your ordinary project stays private. Save a version with credits, or prepare a file for public review.')+
  item('personalVersion','folder','Private version','Save credits and compare local versions without publishing.')+
  (canSubmit?item('publicVersion','notes','Public submission','For music you can share and adapt. You decide when to submit it.'):
   sub('This copy has a private parent. Only private versions are available.'))+plain('files','Back to Projects'))
}
