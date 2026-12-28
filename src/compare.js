// The public comparison URL contains no user music. Opening it never loads a
// different project into the editor until the visitor explicitly chooses to.
function demoPair(){
 const shur=seed();shur.bpm=104;shur.seq=[[0,1]];shur.patterns=shur.patterns.slice(0,1);
 const major=retune(shur,'Major',scales.Major,2).q;
 return [major,shur]
}
let pair,forcedSide=null,heardSide=0;
function noteY(q,r){return 105-(pitch(q,r)-62)*8}
function compareDemo(){
 stop(true);silencePreview();pair=demoPair();forcedSide=null;heardSide=0;
 const notes=pair[0].patterns[0].notes[0].map(([x,r,l])=>
   '<rect data-step="'+x+'" data-length="'+l+'" x="'+(x*20+1)+'" y="'+noteY(pair[0],r)+'" width="'+(l*20-3)+'" height="10" rx="3"/>').join('');
 modal('One melody, two tunings',
  '<div class="trial"><div class="trialCaption"><span>TEHRAN AT DUSK</span><span>104 BPM</span></div>'+
  '<svg role="img" aria-label="Two-bar melody with a moving playhead" viewBox="0 0 640 124">'+notes+'<path id="needle" d="M0 0V124" stroke="#2d2357" stroke-width="3"/></svg>'+
  '<div class="trialTitle" aria-live="polite" id="heard">D major</div></div>'+
  '<div class="row" id="trialOptions">'+['Auto','A · Major','B · Shur'].map((s,i)=>btn('demoSwitch:'+i,'',s,i===0?'on':'border',s)).join('')+'</div>'+
  '<button class="primary" id="trialPlay" data-a="demoStart">'+icon('play')+' Play comparison</button>'+
  sub('Auto switches every two bars. The rhythm stays fixed. Listen near the end. The second scale degree drops by 50 cents in this Shur preset.')+
  '<div class="tiny">Shur is a Persian modal tradition. This example changes the tuning only.</div>'+
  row(plain('demoShare','Copy demo link'),plain('demoOpen','Edit this loop'))+
  '<a class="reportLink" href="https://github.com/Mathindata/nava-studio/issues/new?title=Listening%20feedback" target="_blank" rel="noopener noreferrer">Give feedback on GitHub</a>');
 all('#trialOptions button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===0)));
 $('trialPlay').focus()
}
function trialSide(step){return forcedSide??Math.floor(step/32)%2}
function markSide(i){
 heardSide=i;
 all('.trial rect').forEach((el,k)=>el.setAttribute('y',noteY(pair[i],pair[i].patterns[0].notes[0][k][1])));
 $('heard').textContent=i?'D Shur':'D major';
 $('heard').parentNode.classList.toggle('second',i===1)
}
function chooseSide(n){
 forcedSide=n===0?null:n-1;
 all('#trialOptions button').forEach((b,j)=>{b.className=j===n?'on':'border';b.setAttribute('aria-pressed',String(n===j))});
 markSide(trialSide(audition?Math.max(0,ctx.currentTime-audition.first)/stepSec(pair[0]):0))
}
function startComparison(){
 if(audition){stopAudition();$('trialPlay').innerHTML=icon('play')+' Play comparison';$('needle').setAttribute('transform','translate(0 0)');all('.trial rect').forEach(el=>el.classList.remove('lit'));return}
 playPreviewProject(pair[0],0,true,x=>pair[trialSide(x)]);
 const run=audition;
 $('trialPlay').innerHTML=icon('stop')+' Stop';
 function refresh(){
  if(run!==audition||!$('needle'))return;
  let x=Math.max(0,ctx.currentTime-run.first)/stepSec(pair[0]),beat=x%32;
  if(heardSide!==trialSide(x))markSide(trialSide(x));
  $('needle').setAttribute('transform','translate('+(20*beat)+' 0)');
  all('.trial rect').forEach(el=>el.classList.toggle('lit',beat>=+el.dataset.step&&beat<+el.dataset.step+ +el.dataset.length));
  run.demoFrame=requestAnimationFrame(refresh)
 }
 refresh()
}
function editComparison(){
 let q=pair[heardSide];
 confirmBox('Open the demo loop?', 'This replaces the current draft. Download your project first if you want to keep it. Undo is available until you reload.','Open loop',()=>{mode=0;loadProject(q)})
}
async function shareComparison(){
 let url=location.protocol==='file:'?'https://mathindata.github.io/nava-studio/#compare':location.origin+location.pathname+'#compare';
 try{await navigator.clipboard.writeText(url);toast('Demo link copied. Your draft stays on this device.')}
 catch{if($('message')){$('message').innerHTML='<input readonly aria-label="Demo link" value="'+esc(url)+'">';$('message').firstChild.select()}}
}
