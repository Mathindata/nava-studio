function locate(e,el){
 let b=el.getBoundingClientRect(),d=el.id==='drums',rows=d?drumRows():topRow(p)+1;
 let x=clamp(Math.floor((e.clientX-b.left)*N()/b.width),0,N()-1);
 return [x,rows-1-clamp(Math.floor((e.clientY-b.top)*rows/b.height),0,rows-1)]
}
const findNote=(x,r)=>notes().find(n=>n[1]===r&&x>=n[0]&&x<n[0]+n[2]);
const snapped=x=>Math.floor(x/snap)*snap;
function insert(a,n){
 let [x,r,l]=n;
 return [...a.filter(z=>z[1]!==r||z[0]>=x+l||z[0]+z[2]<=x),n]
}
function melodicIndex(){return isDrum(tr().v)?p.tracks.findIndex(t=>!isDrum(t.v)):li}
$('roll').oncontextmenu=e=>e.preventDefault();
$('roll').onpointerdown=e=>{
 if(drag||e.button===1)return;
 let el=e.target.closest('.lattice'),ru=e.target.closest('.ruler');
 if(ru){
  let x=locate(e,$('melody'))[0];stop();if(mode&&ci>=0)seqPos=p.seq.slice(0,ci).reduce((s,z)=>s+z[1],0);step=pasteAt=x;cursor(x);return
 }
 let isD=e.target.closest('.drums'),i=isD?drumIndex():melodicIndex();
 if(i<0)return;
 if(i!==li)selectLayer(i);
 if(!el){
  let t=e.target.dataset;if(t.row!=null||t.drum!=null)sample(li,Number(t.row??t.drum));return
 }
 if(playing&&mode)stop(true);
 let [x,r]=locate(e,el),n=findNote(x,r),action=e.button===2?2:(e.shiftKey?1:tool);
 selected=[];pasteAt=x;
 el.setPointerCapture(e.pointerId);
 drag={el,x,r,action,orig:notes(),n,prev:-1};
 if(action!==1)checkpoint();
 if(action===0&&!n){drag.x=isD?x:snapped(x);sample(li,r)}
 move(e)
};
function move(e){
 let {el,x,r,action,orig,n}=drag,[u,v]=locate(e,el),dr=el.id==='drums';
 if(drag.prev===u+v*100)return;drag.prev=u+v*100;
 if(action===1){
  let a=Math.min(u,x),b=Math.max(u,x),c=Math.min(r,v),d=Math.max(r,v);
  selected=notes().filter(z=>z[0]<=b&&z[0]+z[2]>a&&z[1]>=c&&z[1]<=d);
  drawNotes();el.insertAdjacentHTML('beforeend',`<div id="marquee" style="top:calc(${(dr?drumRows()-1:topRow(p))-d} * var(--h));height:calc(${d-c+1} * var(--h));left:${100*a/N()}%;width:${(b-a+1)*100/N()}%"></div>`);
  pasteAt=a;return
 }
 if(action===2){
   let z=findNote(u,v);if(z)pat().notes[li]=notes().filter(q=>q!==z)
 }else if(n){
   if(u===x&&v===r)pat().notes[li]=orig.filter(z=>z!==n);
   else {
    let nx=clamp(n[0]+u-x,0,N()-n[2]);
    pat().notes[li]=insert(orig.filter(z=>z!==n),[nx,v,n[2],n[3]])
   }
 }else if(dr){
  pat().notes[li]=insert(notes(),[u,v,1,98])
 }else{
  let a=Math.min(x,snapped(u)),b=Math.min(N(),Math.max(x,snapped(u))+snap);
  pat().notes[li]=insert(orig,[a,r,b-a,96])
 }
 drawNotes()
}
$('roll').onpointermove=e=>{
 if(drag)return move(e);
 document.querySelector('.hoverCell')?.remove();
 let el=e.target.closest('.lattice');if(!el||e.pointerType==='touch')return;
 let [x,r]=locate(e,el),d=el.id==='drums';
 el.insertAdjacentHTML('beforeend',`<div class="hoverCell" style="top:calc(${(d?drumRows()-1:topRow(p))-r} * var(--h));height:var(--h);left:${100*x/N()}%;width:${100/N()}%"></div>`)
};
$('roll').onpointerleave=()=>document.querySelector('.hoverCell')?.remove();
function finish(){
 if(!drag)return;drag=null;drawNotes();drawTools();drawClips();persist()
}
window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);
function copyNotes(){
 let ns=selected.length?selected:notes();if(!ns.length)return;
 let start=selected.length?Math.min(...ns.map(z=>z[0])):0;
 clipboard={size:p.tune.length,dr:isDrum(tr().v),ns:ns.map(([x,...a])=>[x-start,...a])};
 pasteAt=(Math.max(...ns.map(n=>n[0]+n[2])))%N();
 drawTools();toast('Copied '+counted(ns.length,'note')+'. Click the ruler to choose where to paste.')
}
function pasteNotes(){
 if(!clipboard)return;
 if(clipboard.dr!==isDrum(tr().v))return toast('Choose a matching drum or melody layer first.');
 let x=pasteAt,ns=adaptNotes(clipboard.ns,clipboard.size,p.tune.length,N(),clipboard.dr?tr().v:null).map(([u,r,l,v])=>[x+u,r,Math.min(l,N()-x-u),v]).filter(n=>n[2]>0);
 checkpoint();for(let n of ns)pat().notes[li]=insert(notes(),n);
 selected=ns;pasteAt=Math.max(...ns.map(n=>n[0]+n[2]))%N();draw();
 toast('Pasted '+counted(ns.length,'note')+(ns.length<clipboard.ns.length?' · clipped at end':''))
}
function removeNotes(){
 if(selected.length)change(()=>pat().notes[li]=notes().filter(n=>!selected.includes(n)));
 else if(notes().length)confirmBox('Clear layer?',tr().v+' will be cleared in '+pat().name+'.','Clear layer',()=>change(()=>pat().notes[li]=[]))
}
function editNotes(){
 let dr=isDrum(tr().v);
 modal('Edit '+counted(selected.length,'note'),row(field('Shift in steps','shift',0,-N(),N()),dr?'':field('Scale degrees','transpose',0,-topRow(p),topRow(p))));
 $('body').insertAdjacentHTML('afterbegin',row(field('Velocity','vel',selected[0][3],1,127),dr?'':field('Length in steps','len',selected[0][2],1,N()))+sub('Only changed values apply. Moved notes replace overlapping notes on the same layer.'));
 $('body').insertAdjacentHTML('beforeend',btn('applyEdit','','Apply changes','primary','Apply changes'));
 for(let id of ['vel','len'])if($(id))$(id).oninput=()=>$(id).dataset.dirty='1'
}
function applyEdit(){
 let dr=isDrum(tr().v),x=num('shift',-N(),N()),r=dr?0:num('transpose',-topRow(p),topRow(p));
 let ns=selected.map(n=>[n[0]+x,n[1]+r,!dr&&$('len').dataset.dirty?num('len',1,N()):n[2],$('vel').dataset.dirty?num('vel',1,127):n[3]]);
 if(ns.some(([x,r,l])=>x<0||x+l>N()||r<0||r>topRow(p)))return toast('Some notes would fall outside the grid.');
 change(()=>{let a=notes().filter(n=>!selected.includes(n));for(let n of ns)a=insert(a,n);pat().notes[li]=a})
}
$('clips').ondragstart=e=>{dragClip=Number(e.target.closest('.clip').dataset.clip);e.dataTransfer.setData('text/plain',dragClip)};
$('clips').ondragover=e=>e.preventDefault();
$('clips').ondrop=e=>{
 e.preventDefault();let target=e.target.closest('.clip');if(!target||dragClip<0)return;
 let id=Number(target.dataset.clip);change(()=>{p.seq.splice(id,0,...p.seq.splice(dragClip,1));ci=id;pi=p.seq[id][0]});dragClip=-1
};
$('clips').ondragend=()=>dragClip=-1;

