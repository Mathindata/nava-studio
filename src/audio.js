// Shared voice engine for live playback and WAV export.
function bus(ctx,p){
 const input=ctx.createGain(),lim=ctx.createDynamicsCompressor(),gain=ctx.createGain();
 lim.threshold.value=-13;lim.ratio.value=5;lim.attack.value=.003;lim.release.value=.14;
 input.connect(lim).connect(gain).connect(ctx.destination);gain.gain.value=p.master/100;
 // Low-level early reflections for acoustic depth. No per-note delay nodes.
 if(typeof soundMode!=='undefined'&&soundMode){
  for(const [delay,position,volume] of [[.029,-.67,.089],[.043,.74,.077],[.071,-.42,.045],[.091,.49,.036]]){
   const d=ctx.createDelay(.15),pan=ctx.createStereoPanner(),wet=ctx.createGain();
   d.delayTime.value=delay;pan.pan.value=position;wet.gain.value=volume;
   input.connect(d).connect(pan).connect(wet).connect(lim)
  }
 }
 const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.4),ctx.sampleRate);
 let seed=79,a=noise.getChannelData(0);
 for(let i=0;i<a.length;i++){seed=(seed*16807)%2147483647;a[i]=seed/1073741824-1}
 return {ctx,input,noise,gain,waves:{},strips:p.tracks.map(t=>{
  let g=ctx.createGain(),pan=ctx.createStereoPanner();
  g.gain.value=audible(p,t)?t.vol/100:0;pan.pan.value=t.pan/100;
  g.connect(pan).connect(input);return {g,pan}
 })}
}
function hit(b,p,i,n,at,dur){
 if(typeof sampledHit==='function'&&sampledHit(b,p,i,n,at,dur))return;
 let {ctx:c,noise,waves}=b,[,r,,v]=n,t=p.tracks[i],out=b.strips[i].g;
 function sound(src,amp,attack,decay,hold,release,filter){
   let g=c.createGain(),y=g.gain,top=amp*v/127;
   let a=Math.min(attack,hold*.72);
   y.setValueAtTime(0,at);y.linearRampToValueAtTime(top,at+a);
   y.exponentialRampToValueAtTime(Math.max(.0001,top*Math.exp(-(hold-a)/decay)),at+hold);
   y.exponentialRampToValueAtTime(.00001,at+hold+release);
   if(filter)src.connect(filter).connect(g);else src.connect(g);
   g.connect(out);src.start(at);src.stop(at+hold+release+.005)
 }
 if([duo,'Tombak','Daf'].includes(t.v))return playHand(c,out,t.v,r,at,v);
 if(isDrum(t.v)){
  let frame=t.v==='Frame Drum',el=t.v==='Electro Kit';
  if(r<2){
    let o=c.createOscillator(),f=r?(frame?320:177):(frame?104:52);
    o.frequency.setValueAtTime(f*(r?1.32:3.2),at);o.frequency.exponentialRampToValueAtTime(f,at+(el?.09:.037));
    sound(o,r?.23:.53,.002,r?.065:.18,r?.08:el?.32:.21,.09);
  }
  if(r||frame){
   let s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=noise;
   f.type=r===2?'highpass':'bandpass';f.frequency.value=r===2?6800:frame?2700:1900;
   sound(s,r===2?.28:r?.42:.12,.001,r===2?.031:.065,r===2?.043:.1,.08,f)
  }return
 }
 let [, ,partials,atk,dec,rel,amp]=voices[t.v],freq=440*2**(((n[4]??pitch(p,r,t))-69)/12);
 if(!waves[t.v])waves[t.v]=c.createPeriodicWave(new Float32Array(partials.length+1),new Float32Array([0,...partials]));
 function tone(hz,level,tail=rel){
   let o=c.createOscillator();o.setPeriodicWave(waves[t.v]);o.frequency.value=hz;
   sound(o,.29*amp*level,atk,dec,dur,tail)
 }
 tone(freq,1);
 if(['Santur','Silk Strings','Cloud Pad','Soft Piano'].includes(t.v))tone(freq*1.003,.36);
 if(['Santur','Glass Bell','Ney Flute'].includes(t.v)){
  let o=c.createOscillator();o.frequency.value=freq*(t.v==='Glass Bell'?2.73:3.015);
  sound(o,t.v==='Ney Flute'?.014:.049,.002,.076,Math.min(dur,.12),.13)
 }
}
function renderWav(p,idx){
 let seq=order(p,idx),N=bar(p.meter)*2,s=stepSec(p),seconds=N*seq.length*s+1;
 let count=seq.reduce((a,k)=>a+p.patterns[k].notes.reduce((s,l)=>s+l.length,0),0);
 if(seconds>600||count>28000)throw Error('This WAV exceeds the 10 minute or 28,000 note limit. Export a pattern or shorten the arrangement.');
 let c=new OfflineAudioContext(2,Math.ceil(44100*seconds),44100),b=bus(c,p);
 seq.forEach((k,j)=>p.patterns[k].notes.forEach((ns,i)=>{
  if(audible(p,p.tracks[i]))for(let n of ns){
   let x=swingTime(p,n[0]);hit(b,p,i,n,(j*N+x)*s,(swingTime(p,n[0]+n[2])-x)*s*.96);
  }
 }));
 return wavBlob(c)
}
function wavBlob(c){
 return c.startRendering().then(audio=>{
   let len=audio.length,buf=new ArrayBuffer(44+len*4),d=new DataView(buf),o=0;
   function str(s){for(let c of s)d.setUint8(o++,c.charCodeAt(0))}
   function u32(n){d.setUint32(o,n,true);o+=4}function u16(n){d.setUint16(o,n,true);o+=2}
   str('RIFF');u32(len*4+36);str('WAVEfmt ');u32(16);u16(1);u16(2);u32(44100);u32(176400);u16(4);u16(16);str('data');u32(len*4);
   let l=audio.getChannelData(0),r=audio.getChannelData(1);
   for(let j=0;j<len;j++){u16(Math.round(clamp(l[j],-1,1)*32767));u16(Math.round(clamp(r[j],-1,1)*32767))}
   return new Blob([buf],{type:'audio/wav'})
 })
}
// Standard MIDI format 1. Reserve a unique channel per layer/bend combination.
function midi(p,idx,rounded=false,plan=null){
 const u32=n=>[n>>>24,(n>>>16)&255,(n>>>8)&255,n&255],txt=s=>Array.from(new TextEncoder().encode(s));
 function vlq(n){let a=[n&127];while(n>>=7)a.unshift((n&127)|128);return a}
 let seq=order(p,idx),N=bar(p.meter)*2,end=Math.ceil((plan?plan.offset:N*seq.length)*120),tracks=[];
 function chunk(name,events){
  let nm=txt(name),data=[0,255,3,...vlq(nm.length),...nm],last=0;
  for(let [time,priority,...ev] of events.sort((a,b)=>a[0]-b[0]||a[1]-b[1])){
   data.push(...vlq(time-last),...ev);last=time
  }
  data.push(...vlq(end-last),255,47,0);tracks.push(new Uint8Array([...txt('MTrk'),...u32(data.length)]),new Uint8Array(data));
 }
 let [num,den]=p.meter.split('/').map(Number);
 if(plan){
  chunk(p.name,plan.markers.flatMap(({offset,q,name})=>{
   offset=Math.round(offset*120)/120;let [a,b]=q.meter.split('/').map(Number),t=120*offset,n=txt(name);
   return [[t,0,255,81,3,...u32(Math.round(6e7/q.bpm)).slice(1)],[t,1,255,88,4,a,Math.log2(b),24,8],[t,2,255,6,...vlq(n.length),...n]]
  }))
 }else chunk(p.name,[[0,0,255,81,3,...u32(Math.round(6e7/p.bpm)).slice(1)],[0,1,255,88,4,num,Math.log2(den),24,8],
 ...seq.map((k,j)=>{let a=txt(p.patterns[k].name);return [j*N*120,2,255,6,...vlq(a.length),...a]})]);
 let channel=0;
 p.tracks.forEach((t,i)=>{
  if(!audible(p,t))return;
  let chMap=new Map(),events=[],dr=isDrum(t.v);
  function emit(q,[,r,,v,exact],start,finish){
   let val=dr?midiDrums(t.v)[r]:(exact??pitch(q,r,t)),key=Math.round(val),bend=rounded?8192:8192+Math.round(4096*(val-key));
   if(!chMap.has(bend)){
    if(channel===9)channel++;
    let ch=dr?9:channel++;
    if(ch>15)throw Error('The tuning needs more than 15 melodic MIDI channels. Choose rounded MIDI or export fewer solo layers.');
    chMap.set(bend,ch);
    if(dr){events.push([0,0,176+ch,7,Math.round(t.vol*p.master*.0127)],[0,0,176+ch,10,Math.round((t.pan+100)*.635)])}else{
      events.push([0,0,192+ch,t.program??voices[t.v][0]]);
      for(let [a,b] of [[101,0],[100,0],[6,2],[38,0],[101,127],[100,127],[7,Math.round(t.vol*p.master*.0127)],[10,Math.round((t.pan+100)*.635)]])events.push([0,0,176+ch,a,b]);
      events.push([0,0,224+ch,bend&127,bend>>7]);
    }
   }
   let ch=chMap.get(bend),time=y=>Math.round(120*y);
   events.push([time(start),2,144+ch,key,v],[Math.max(time(start)+1,time(finish)),1,128+ch,key,0])
  }
  if(plan){for(const e of plan.events)if(e.i===i)emit(e.q,e.n,e.x,e.x+e.d)}
  else seq.forEach((k,j)=>p.patterns[k].notes[i].forEach(n=>emit(p,n,j*N+swingTime(p,n[0]),j*N+swingTime(p,n[0]+n[2]))));
  if(events.length)chunk(t.v,events)
 });
 return new Blob([new Uint8Array([...txt('MThd'),0,0,0,6,0,1,0,tracks.length/2,1,224]),...tracks],{type:'audio/midi'})
}
