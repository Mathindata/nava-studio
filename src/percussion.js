// Hand drum voices are synthesized once per sample rate. No sample downloads.
const drumCache=new Map();
function handBuffer(c,voice,lane){
 const sr=c.sampleRate,key=sr+'-'+voice+'-'+lane;
 if(drumCache.has(key))return drumCache.get(key);
 const daf=voice==='Daf',length=daf?.78:.46,buffer=c.createBuffer(1,Math.ceil(sr*length),sr),data=buffer.getChannelData(0);
 let seed=1907+lane*11+(daf?15:0);
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)*2-1;
 // Several decaying resonances model the head, rim and enclosed air.
 function tap(delay,amp,edge,pitch){
  const modes=daf?(edge?[[181,.36,.09],[295,.51,.081],[437,.32,.067],[685,.26,.039],[1027,.18,.024]]:[[86,.65,.18],[139,.55,.14],[212,.28,.12],[315,.17,.1],[472,.08,.08]])
    :(edge?[[214,.27,.074],[348,.62,.063],[515,.32,.046],[823,.32,.036],[1240,.22,.027]]:[[123,.82,.112],[205,.36,.083],[267,.27,.072],[401,.18,.053],[580,.1,.026]]);
  let start=Math.floor(delay*sr);
  for(let [hz,gain,tau] of modes){
   let phase=rand()*.35,omega=2*Math.PI*hz*pitch;
   for(let j=start;j<data.length;j++){
    let t=(j-start)/sr;if(t>tau*7)break;
    data[j]+=amp*gain*Math.min(1,t*1100)*Math.exp(-t/tau)*Math.sin(phase+omega*(t+.0012*(1-Math.exp(-t*95))))
   }
  }
  let brown=0;
  for(let j=start;j<Math.min(data.length,start+sr*.07);j++){
   let t=(j-start)/sr;
   brown=.64*brown+.36*rand();
   data[j]+=amp*(edge?.91:.51)*brown*Math.exp(-t*(edge?140:210))
  }
 }
 if(daf){
  if(lane<2)tap(0,1,lane,1);
  // Cascading metal rings follow the skin strike. The separate shake has a longer envelope.
  for(let j=0;j<(lane===2?61:23);j++){
   let start=Math.floor((.004+(rand()+1)*(lane===2?.103:.039))*sr);
   let hz=2100+(rand()+1)*2040,amp=(lane===2?.077:.047)*(.72+.3*rand());
   for(let i=start;i<start+sr*.14;i++){
    let t=(i-start)/sr;
    data[i]+=amp*Math.exp(-t*42)*(.45*rand()+.55*Math.sin(6.2831853*hz*t))
   }
  }
 }else if(lane===2){
  [0,.026,.054,.086,.123].forEach((d,j)=>tap(d,[.89,.63,.61,.72,.5][j],true,.89+.038*j))
 }else tap(0,1,lane,1);
 let peak=0;for(let x of data)peak=Math.max(peak,Math.abs(x));
 for(let i=0;i<data.length;i++)data[i]*=Math.min(1,(data.length-i)/250)/peak;
 drumCache.set(key,buffer);return buffer
}
function playHand(c,out,v,r,at,velocity){
 const name=v===duo?(r<3?'Tombak':'Daf'):v,lane=r%3;
 const s=c.createBufferSource(),g=c.createGain();
 s.buffer=handBuffer(c,name,lane);
 g.gain.value=(name==='Daf'?[.78,.55,.21]:[.83,.58,.34])[lane]*velocity/127;
 s.playbackRate.value=.988+.024*velocity/127;s.connect(g).connect(out);s.start(at)
}
