const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,k,title,cls='',label='',disabled=false)=>`<button data-a="${a}" class="${cls} ${k&&!label?"iconOnly":""}" title="${esc(title)}" aria-label="${esc(title)}" ${disabled?'disabled':''}>${k?icon(k):''}${label}</button>`;
const down=icon('down',15),line='<div class="line"></div>',space='<div class="space"></div>';
const seg=(a,names,sel)=>'<div class="seg">'+names.map((v,i)=>btn(a+':'+i,'',v,i===sel?'on':'',v)).join('')+'</div>';
const range=(key,val,name)=>`<input type="range" min="0" max="100" value="${val}" data-range="${key}" aria-label="${esc(name)}" title="${esc(name)} · ${val}%" style="--w:${val}%">`;
const field=(label,id,val,min,max)=>`<label>${label}<input id="${id}" type="${min==null?'text':'number'}" maxlength="48" value="${esc(val)}" ${min==null?'':`min="${min}" max="${max}"`}></label>`;
const opts=(a,v)=>a.map((x,i)=>`<option value="${i}" ${i===v?'selected':''}>${esc(x)}</option>`).join('');
const select=(label,id,a,v)=>`<label>${label}<select id="${id}">${opts(a,v)}</select></label>`;
const row=(...a)=>'<div class="row">'+a.join('')+'</div>',sub=s=>'<p>'+s+'</p>';
const item=(a,k,s,desc='',cls='')=>`<button class="item ${cls}" data-a="${a}">${icon(k,21)}<span>${esc(s)}${desc?'<small>'+esc(desc)+'</small>':''}</span></button>`;
const num=(id,min,max)=>clamp(Math.round(Number($(id).value)||0),min,max);
const draft='nava.draft.v1',shelf='nava.patterns.v1',projects='nava.projects.v1';
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function save(key,val){try{localStorage.setItem(key,JSON.stringify(val));return true}catch{return false}}
let p;try{p=validate(read(draft,null))}catch{p=seed()}
// Upgrade only an untouched starter. User edits and saved snapshots keep their old sounds.
if(p.name==='Tehran at Dusk'&&p.tracks[3]?.v==='Drum Kit'){
 const legacy=seed();legacy.tracks[3].v='Drum Kit';
 legacy.patterns.forEach((a,i)=>a.notes[3]=drumNotes(i===1?'Maqsum':'Broken beat'));
 if(JSON.stringify(p)===JSON.stringify(legacy))p=seed()
}
let pi=p.seq[0][0],li=0,ci=0,mode=0,loop=true,tool=0,snap=1,selected=[],clipboard=null,pasteAt=0,drag=null,dragClip=-1;
let historyBack=[],forward=[],toastTimer,playing=false,ctx,mix,timer,frame,nextTime,step=0,seqPos=0,pending=[],playOrder=[],stopAt=0;
let focusLayer=false;
const N=()=>bar(p.meter)*2,pat=()=>p.patterns[pi],tr=()=>p.tracks[li],notes=()=>pat().notes[li];
const drumRows=()=>drumIndex()<0?0:lanes(p.tracks[drumIndex()].v).length;
const drumIndex=()=>p.tracks.findIndex(t=>isDrum(t.v)),color=i=>colors[p.tracks[i].color];
const name=()=>p.name.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'Nava';
function toast(s){
 if($('modal').open&&$('message')){$('message').textContent=s;return}
 $('toast').textContent=s;$('toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').style.display='none',3200)
}
function modal(title,html){
 $('modal').classList.remove('libraryOpen','partsOpen','fullRoom');
 $('heading').textContent=title;$('body').innerHTML=html+'<div id="message" role="alert"></div>';
 if(!$('modal').open)$('modal').showModal()
}
const closeModal=()=>$('modal').close();
function persist(){
 let ok=save(draft,p);
 $('saved').innerHTML=ok?icon('cloud',17)+' Saved locally':'Download to save';
 $('undo').disabled=!historyBack.length;$('redo').disabled=!forward.length
}
function snapshot(){return {data:JSON.stringify(p),pi,ci,li,tool}}
function checkpoint(){historyBack.push(snapshot());if(historyBack.length>70)historyBack.shift();forward=[]}
function change(fn,msg,keep=false){
 if(!keep)stop();checkpoint();fn();selected=[];closeModal();draw();if(msg)toast(msg)
}
function resetView(){focusLayer=false;li=0;pi=p.seq[0][0];ci=0;selected=[];pasteAt=0;tool=0;step=0}
function rewind(redo){
 let src=redo?forward:historyBack;if(!src.length)return;
 stop();(redo?historyBack:forward).push(snapshot());let saved=src.pop();p=JSON.parse(saved.data);
 pi=saved.pi;ci=saved.ci;li=saved.li;tool=saved.tool;selected=[];draw()
}
function draw(){
 $('project').innerHTML='<span class="cut">'+esc(p.name)+'</span>'+down;
 document.title=p.name+' · Nava';
 $('transport').innerHTML=`<div class="group">${btn('play',playing?'pause':'play',playing?'Pause (Space)':'Play (Space)','primary').replace('<button','<button id="play"')}${btn('stop','stop','Stop and rewind')}${btn('loop','loop','Loop '+(loop?'on':'off'),loop?'on':'')}</div>
 ${seg('mode',['Pattern','Song'],mode)}${line}
 <label id="tempo" class="stat" title="Tempo · 35–240 BPM">${icon('tempo',19)}<input id="bpm" aria-label="Tempo" type="number" min="35" max="240" value="${p.bpm}"><span>BPM</span></label>
 ${btn('rhythm','','Change meter and swing','stat',p.meter+down)}
 ${line}${btn('scale','notes','Scale and tuning','stat',roots[p.root]+' '+'<bdi class="cut">'+esc(p.scale)+'</bdi>'+(customTune()?' *':'')+down)}
 ${btn('rhythm','','Rhythm, swing and meter','stat','<span>Swing</span>'+p.swing+'%'+down)}${line}${btn('kit',drumIndex()>=0?voices[p.tracks[drumIndex()].v][1]:'tombak','Rhythm instrument','stat kitBtn','<span class="kitName">'+(drumIndex()>=0?p.tracks[drumIndex()].v:'Add drums')+'</span>'+down)}${space}
 <div class="group master">${icon('volume',20)}${range('master',p.master,'Master volume')}</div>`;
 drawLayers();drawTools();drawGrid();drawClips();persist()
}
function customTune(){return Object.hasOwn(scales,p.scale)&&(scales[p.scale].length!==p.tune.length||scales[p.scale].some((x,i)=>x!==p.tune[i]))}
function drawLayers(){
 $('layers').innerHTML=p.tracks.map((t,i)=>`<div class="layer ${i===li?'active':''}" style="--c:${color(i)}" data-layer="${i}" tabindex="0" role="group" aria-label="${t.v} layer">
 <div class="row"><div class="badge">${icon(voices[t.v][1],22)}</div><strong class="cut">${t.v}</strong>${btn('settings:'+i,'more','Edit '+t.v,'small')}</div>
 <div class="row mix">${range(i,t.vol,t.v+' volume')}${btn('mute:'+i,'','Mute '+t.v,t.mute?'on':'','M')}${btn('solo:'+i,'','Solo '+t.v,t.solo?'on':'','S')}</div></div>`).join('')
}
function drawTools(){
 $('tools').innerHTML=btn('patterns','','Choose or save pattern','title','<span class="cut">'+esc(pat().name)+'</span>'+down)+line+
 ['pencil','select','erase'].map((k,i)=>btn('tool:'+i,k,['Draw (D) · Drag for length','Select (S) · Drag a rectangle','Erase (E)'][i],tool===i?'on':'')).join('')+
 line+btn('copy','copy','Copy selection or whole layer (Ctrl C)','', '',!notes().length)+btn('paste','paste','Paste at cursor (Ctrl V)','','',!clipboard)+btn('remove','trash','Delete selection or clear layer','','',!notes().length)+space+
 btn('focus','eye',focusLayer?'Show all layers':'Dim other layers',focusLayer?'on':'')+
 (selected.length?btn('edit','','Adjust selected notes','soft',selected.length+' selected'):'')+btn('snap','grid','Grid snap','', '1/'+(16/snap)+down)+btn('ideas','sparkle','Open musical ideas','soft','Ideas')+btn('extraTools','more','Toggle editing tools')
}
function drawGrid(){
 const beat=p.meter.endsWith('/8')?2:4,D=drumIndex();
 let top=topRow(p),size=p.tune.length;
 $('roll').style.setProperty('--g',drumRows()===6?'68px':'61px');
 $('roll').style.setProperty('--rows',top+1+drumRows());
 let labels=Array.from({length:top+1},(_,j)=>`<div class="pitch ${(top-j)%size===0?'root':''}" data-row="${top-j}" title="Degree ${(top-j)%size+1} · ${p.tune[(top-j)%size]} cents">${label(p,top-j)}</div>`).join('');
 const board=(id,l)=>`<div class="board ${id}"><div>${l}</div><div id="${id}" class="lattice" style="--unit:${100/N()}%;--beat:${100*beat/N()}%"></div></div>`;
 $('roll').innerHTML='<div class="ruler">'+Array.from({length:N()/beat},(_,j)=>`<span class="${j%(N()/beat/2)?'':'start'}">${1+Math.floor(j*beat/bar(p.meter))}.${1+j%(bar(p.meter)/beat)}</span>`).join('')+'</div>'+board('melody',labels)+(D<0?'':board('drums',lanes(p.tracks[D].v).map((s,r)=>`<div class="pitch" data-drum="${r}">${s}</div>`).reverse().join('')))+'<div id="cursor"></div>';
 drawNotes();cursor(step);fitGrid()
}
function drawNotes(){
 let a=['',''];
 pat().notes.forEach((ns,i)=>{
 let dr=+isDrum(p.tracks[i].v);
 for(let n of ns){
 let [x,r,l,v]=n;
 a[dr]+=`<div class="note ${i===li?'current':''} ${(!audible(p,p.tracks[i])||focusLayer&&i!==li)?'dim':''} ${i===li&&selected.includes(n)?'picked':''}" data-x="${x}" data-end="${x+l}" style="--c:${color(i)};left:calc(${x*100/N()}% + 2px);top:calc(${dr?drumRows()-1-r:topRow(p)-r} * var(--h) + 2px);width:calc(${l*100/N()}% - 4px)"></div>`
 }
 });$('melody').innerHTML=a[0];if($('drums'))$('drums').innerHTML=a[1]
}
function mini(k){
 let html='';
 p.patterns[k].notes.forEach((ns,i)=>{if(isDrum(p.tracks[i].v))return;for(let [x,r,l] of ns)html+=`<rect x="${x*10}" y="${(topRow(p)-r)*37/topRow(p)}" width="${l*10-1.8}" height="2.6" rx="1.2" fill="currentColor"/>`});
 return `<svg class="mini" viewBox="0 0 ${N()*10} 40" preserveAspectRatio="none">${html}</svg>`
}
function drawClips(){
 const total=order(p).length,secs=Math.round(total*N()*stepSec(p));
 $('duration').innerHTML=icon('clock',15)+total*2+' bars · '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
 $('clips').innerHTML=p.seq.map(([k,n],i)=>`<div class="clip ${ci===i?'selected':''}" data-clip="${i}" draggable="true" role="button" tabindex="0" style="--c:${colors[[0,1,3,2,4,5,6,7][k%8]]}" title="Edit pattern · drag to reorder"><div class="row"><span class="cut">${esc(p.patterns[k].name)}</span>${space}${btn('clip:'+i,'','Repeat count','','×'+n)}${btn('clip:'+i,'more','Edit arrangement clip','small')}</div>${mini(k)}</div>`).join('')+btn('append','plus','Add to arrangement','addclip','<span>Add</span>')
}
function cursor(x){
 if(!$('cursor'))return;
 $('cursor').style.left=`calc(var(--g) + (100% - var(--g)) * ${x/N()})`;
 all('.note').forEach(e=>e.classList.toggle('hit',playing&&x>=+e.dataset.x&&x<+e.dataset.end))
}
function choose(k,i=p.seq.findIndex(z=>z[0]===k)){
 stop();pi=k;ci=i;selected=[];pasteAt=0;draw()
}
function selectLayer(i){
 li=i;selected=[];drawLayers();drawTools();drawNotes()
}
function audioOn(){
 if(!ctx)ctx=new AudioContext();
 if(ctx.state==='suspended')ctx.resume();
}
function sample(i,r){
 audioOn();let b=bus(ctx,p);b.strips[i].g.gain.value=p.tracks[i].vol/100;
 hit(b,p,i,[0,r,1,90],ctx.currentTime+.005,.24);
 setTimeout(()=>b.gain.disconnect(),1500)
}
function updateMix(){
 if(!mix)return;
 mix.gain.gain.setTargetAtTime(p.master/100,ctx.currentTime,.01);
 p.tracks.forEach((t,i)=>mix.strips[i].g.gain.setTargetAtTime(audible(p,t)?t.vol/100:0,ctx.currentTime,.01))
}
function stop(pause=false){
 playing=false;clearTimeout(timer);cancelAnimationFrame(frame);pending=[];stopAt=0;
 if(mix){const old=mix;old.gain.gain.setTargetAtTime(0,ctx.currentTime,.008);setTimeout(()=>old.gain.disconnect(),80);mix=null}
 if(!pause){step=0;seqPos=0;pasteAt=0}
 if($('play')){$('play').innerHTML=icon('play');$('play').title='Play (Space)';$('play').setAttribute('aria-label','Play (Space)')}cursor(step)
}
function play(){
 if(playing){stop(true);return}
 audioOn();mix=bus(ctx,p);playing=true;nextTime=ctx.currentTime+.045;
 playOrder=order(p,mode?null:pi);
 if(seqPos>=playOrder.length)seqPos=0;
 let x=step,j=seqPos;
 $('play').innerHTML=icon('pause');$('play').title='Pause (Space)';$('play').setAttribute('aria-label','Pause (Space)');
 function schedule(){
   while(!stopAt&&nextTime<ctx.currentTime+.125){
     let k=playOrder[j],s=stepSec(p),now=swingTime(p,x);
     pending.push([nextTime,x,j,k]);
     p.patterns[k].notes.forEach((ns,i)=>{for(let n of ns)if(n[0]===x)hit(mix,p,i,n,nextTime,(swingTime(p,x+n[2])-now)*s*.96)});
     nextTime+=(swingTime(p,x+1)-now)*s;
     if(++x===N()){x=0;if(++j===playOrder.length){j=0;if(!loop)stopAt=nextTime}}
   }
   timer=setTimeout(schedule,25)
 }
 function show(){
   while(pending.length&&pending[0][0]<=ctx.currentTime){
    let [,s,j,k]=pending.shift();step=s;seqPos=j;
    if(mode){
     let count=0,id=p.seq.findIndex(z=>(count+=z[1])>j);
     if(k!==pi||ci!==id){pi=k;ci=id;selected=[];drawTools();drawNotes();drawClips()}
    }
    cursor(step)
   }
   if(stopAt&&ctx.currentTime>=stopAt){stop();return}
   frame=requestAnimationFrame(show)
 }
 schedule();show()
}


// Large enough cells to draw on touch screens. The ruler can also be swiped.
function fitGrid(){
 const box=$('scroller'),small=window.matchMedia('(max-width:920px)').matches;
 if(!box||!$('melody'))return;
 const width=box.clientWidth,g=drumRows()===6?68:61;
 $('roll').style.width=small?Math.max(width,g+N()*(window.innerWidth>=711?21:26))+'px':'';
 if(!small){$('pageNav').style.display='none';return;}
 const count=Math.ceil(($('roll').offsetWidth-g)/Math.max(1,width-g));
 const nav=$('pageNav');
 nav.innerHTML=plain('pageGrid:-1','‹ Back')+'<span id="gridRange"></span>'+plain('pageGrid:1','Next ›');
 nav.style.display=count>1?'flex':'none';
 box.onscroll=gridRange;gridRange()
}
function gridRange(){
 const box=$('scroller'),g=drumRows()===6?68:61;
 if(!$('gridRange'))return;
 const unit=($('roll').offsetWidth-g)/N();
 $('gridRange').textContent='Steps '+(1+Math.floor(box.scrollLeft/unit))+'–'+Math.min(N(),Math.ceil((box.scrollLeft+box.clientWidth-g)/unit))+' of '+N();
 const [left,right]=all('#pageNav button');
 left.disabled=box.scrollLeft<1;right.disabled=box.scrollLeft+box.clientWidth>=box.scrollWidth-1
}
function pageGrid(i){
 const box=$('scroller'),g=drumRows()===6?68:61;
 const step=($('roll').offsetWidth-g)/N();
 box.scrollLeft+=i*Math.max(1,Math.floor((box.clientWidth-g)/step)-1)*step;
 gridRange()
}
window.addEventListener('resize',fitGrid);
