// The same AudioBuffers feed rehearsal, the editor and offline WAV rendering.
/*NAVA_DATA*/
const buffers=new Map(),recordings=new Map();
let pcmBank=null,bankStatus='Loading the 5.7 MB sample bank…',soundMode=read('nava.sampleMode',true);
const unbase=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const samplePrograms={'Soft Piano':0,'Silk Strings':48,'Warm Bass':33,'Drive Guitar':29,'Reed Organ':20,'Glass Bell':10,Marimba:12,Harpsichord:6,'Classical Guitar':24,'Concert Flute':73,Cello:42,Violin:40,Clarinet:71,Harp:46};
const samplesReady=(async()=>{
 try{
  const buf=localBank?unbase(localBank).buffer:await (await fetch('TimGM6mb.sf2')).arrayBuffer();
  if(buf.byteLength!==5969788)throw Error();
  pcmBank=new Int16Array(buf,soundIndex.offset);
  bankStatus='TimGM6mb · sampled instruments ready'
 }catch{bankStatus='Using the synthesizer. For samples, reopen online or use the offline edition.'}
 if($('bankStatus'))$('bankStatus').textContent=bankStatus
})();
function region(c,program,key){
 const zones=soundIndex.zones[program]||soundIndex.zones[0];
 const z=zones.find(x=>key>=x[0]&&key<=x[1])||zones.reduce((a,b)=>Math.abs(b[7]-key)<Math.abs(a[7]-key)?b:a);
 const [,,start,size,lo,hi,rate,root,loop]=z;
 let buf=buffers.get(start);
 if(!buf){
  buf=c.createBuffer(1,size,rate);let samples=buf.getChannelData(0);
  for(let k=0;k<size;k++)samples[k]=pcmBank[start+k]/32768;
  buffers.set(start,buf)
 }
 return {buf,root,lo:lo/rate,hi:hi/rate,loop:!!(loop&1)}
}
function soundSlot(v,r){
 if(v===duo)return (r<3?'Tombak':'Daf')+'/'+r%3;
 return isDrum(v)?v+'/'+r:v
}
function sampledHit(b,p,i,n,at,dur){
 const c=b.ctx,t=p.tracks[i],v=t.v,r=n[1],key=n[4]??pitch(p,r,t);
 const own=recordings.get(soundSlot(v,r)),program=t.program??samplePrograms[v];
 if(!own&&(!soundMode||!pcmBank||program==null))return false;
 const zone=own||region(c,program,Math.round(key)),s=c.createBufferSource();
 s.buffer=zone.buf;s.playbackRate.value=isDrum(v)?1:2**((key-zone.root)/12);
 if(zone.loop){s.loop=true;s.loopStart=zone.lo;s.loopEnd=zone.hi}
 const amp=c.createGain(),y=amp.gain,velocity=n[3]/127;
 const piano=program===0||program===1,plucked=[0,1,6,10,12,15,24,29,33,46,47].includes(program);
 const level=(own?.level??(piano ? .73 : program===48 ? .39 : program===6 ? .24 : .25))*velocity**1.23;
 const hold=isDrum(v)?s.buffer.duration:Math.max(.027,dur)+(piano?.064:0);
 const tail=isDrum(v)?.015:piano?clamp(.42-(key-60)*.005,.19,.56):plucked?.25:.15;
 const a=(own||plucked) ? .0015 : Math.min(.036,hold*.23);
 y.setValueAtTime(.00001,at);y.linearRampToValueAtTime(level,at+a);
 const target=plucked?Math.max(.00001,level*Math.exp(-hold*(piano?.9:1.7))):level;
 y.exponentialRampToValueAtTime(target,at+hold);
 y.exponentialRampToValueAtTime(.00001,at+hold+tail);
 if(piano&&!own){
  const filter=c.createBiquadFilter();filter.type='lowpass';filter.Q.value=-2;
  filter.frequency.value=Math.min(17900,1700+velocity**2*11000+Math.max(0,key-60)*60);
  s.connect(filter).connect(amp)
 }else s.connect(amp);
 amp.connect(b.strips[i].g);s.start(at);s.stop(at+hold+tail+.002);
 return true
}
const choicesSound=Object.keys(voices).filter(v=>v!==duo).flatMap(v=>isDrum(v)?lanes(v).map((l,r)=>({v,r,label:v+' · '+l})):[{v,r:0,label:v}]);
function soundRoom(){
 stop(true);silencePreview();
 const initial=Math.max(0,choicesSound.findIndex(x=>x.v===(tr().v===duo?'Tombak':tr().v)));
 modal('Instrument sounds',select('Playback and WAV','sampleEngine',['Sample bank','Classic synthesizer'],soundMode?0:1)+
 '<div class="tiny" id="bankStatus">'+esc(bankStatus)+'</div>'+
 sub('Sampled piano, strings, guitar, winds and more. Santur, oud, ney, tombak and daf keep their synthesis until you supply a recording.')+
 select('Instrument or stroke','sampleVoice',choicesSound.map(x=>x.label),initial)+
 field('Recorded note · MIDI (60 = middle C)','sampleKey',60,12,115)+
 '<div id="sampleDescription" class="tiny"></div>'+
 row(plain('sampleLoad','Load recording'),primary('soundPreview','Listen'),plain('sampleClear','Reset'))+
 sub('Load one clean note or one drum stroke up to 12 seconds. Recordings stay in this tab and take priority over the bank. Export WAV before closing.')+
 '<a class="text" href="SOUND-LICENSE.txt" target="_blank" rel="noopener">TimGM6mb · Tim Brechbill and David Bolton · GPL v2</a>');
 $('sampleEngine').onchange=()=>{soundMode=!+$('sampleEngine').value;save('nava.sampleMode',soundMode);sampleInfo()};
 $('sampleVoice').onchange=sampleInfo;sampleInfo()
}
function sampleInfo(){
 const {v,r}=choicesSound[+$('sampleVoice').value],slot=recordings.get(soundSlot(v,r));
 $('sampleKey').parentElement.hidden=isDrum(v);
 $('sampleKey').value=slot?.root??60;
 $('sampleDescription').textContent=slot?.filename||((soundMode&&samplePrograms[v]!=null&&pcmBank)?'TimGM6mb sample':'Synthesized')
}
function clearRecording(){const {v,r}=choicesSound[+$('sampleVoice').value];recordings.delete(soundSlot(v,r));sampleInfo()}
function hearSample(){
 let {v,r}=choicesSound[+$('sampleVoice').value],q=seed(true);q.tracks=[track(v,0)];
 if(!isDrum(v)){q.scale='Major';q.tune=scales.Major;q.root=0;r=7}
 preview(q,0,[[0,r,7,96]])
}
$('ownSound').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f||!$('sampleVoice'))return;
 try{
  const {v,r}=choicesSound[+$('sampleVoice').value],root=num('sampleKey',12,115);
  if(f.size>6000000)throw Error('Choose a recording under 6 MB.');
  audioOn();const buf=await ctx.decodeAudioData(await f.arrayBuffer());
  if(buf.duration>12||buf.duration<.025)throw Error('Use a single sound between 25 ms and 12 seconds.');
  recordings.set(soundSlot(v,r),{buf,root,filename:f.name,level:.49});
  if($('sampleVoice')){sampleInfo();hearSample()}
 }catch(e){toast(e.message)}
};
