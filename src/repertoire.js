// Melodic readings of identified historical editions. Numbers are relative
// degrees, starting from 0. Durations are in sixteenth notes.
const ode='2q2q3q4q|4q3q2q1q|0q0q1q2q|2d1e1h|2q2q3q4q|4q3q2q1q|0q0q1q2q|1d0e0h';
const variations='0q0q|4q4q|5q5q|4h|3q3q|2q2q|1q1q|0h|4q4q|3q3q|2q2q|1h|4q4q|3q3q|2q2q|1h|0q0q|4q4q|5q5q|4h|3q3q|2q2q|1q1q|0h';
const air='2e3e2e1q0e|2q3e4d|2e3e2e1q0e|2q3e4q_e|4q4e5q5e|5e4e5e4d|4q4e5q5e|5e4e5e4q_e|7q7e7e6e5e|4q5e4d|1q1e2q2e|1d0d';
const derdj='bhcq|0hcq|0H|0h1q|1e2e1e0ecebe|2h0ece|0H|1H|2hbq|bh1e1e|2H|2h0ece';
// b and c represent the sixth and seventh degrees below the central tonic.
const book=[
 ['Persian','A Persian Air','Major',3,'6/8',84,'Santur',duo,air,'Edward Jones · Lyric Airs (1805), p. 25. Upper melody, first 12 bars, simplified.'],
 ['Persian','Blue Courtyard','Shur',2,'6/8',92,'Santur',duo,'0e1s2s4q3e2e|1q2e1s0s0q|2e4e5e4d|3e2s3s2q1q|0q4e4e5s4s3e|2d1e0e1e|2q3s2s1e1s0s0e|0d_d','Nava original · a santur phrase over alternating hand drums.'],
 ['Arabic','Nouba Ghrib · Derdj','Nahawand',2,'3/4',114,'Oud','Daf',derdj,'A. Christianowitsch · Esquisse historique de la musique arabe (1863), plate XVIII. Opening adapted for the grid.'],
 ['Arabic','Orange Blossom','Bayati',2,'4/4',98,'Oud','Tombak','0e1e2d1e0q|2e3e4h3q|4s5s4e3q2d1e|0h_q0e1e|2q3e4e5q4q|3d2s3s4q2q|1e2e1q0qce1e|0H_q','Nava original · oud with a simplified Maqsum pulse.'],
 ['European','Ode to Joy','Major',2,'4/4',112,'Silk Strings','Daf',ode,'Beethoven · Symphony No. 9, finale. Schott first edition (1826), plate 2322. Opening eight bars of the theme.'],
 ['European','Ah, vous dirai-je, maman','Major',0,'2/4',112,'Soft Piano','Tombak',variations,'Mozart · K. 265, theme. Breitkopf & Härtel (1878), plate W.A.M. 265. Also known as Twinkle, Twinkle, Little Star.'],
 ['Pop','Neon Ferries','Mixolydian',5,'4/4',116,'Glass Bell','Daf','_e2e4q2e5d|4q_e2e3q1q|_q0e2e4d5e|4h1q_e2e|_e2e4q2e6d|5q_e4e3q2q|1d2e3q1e0e|0H_q','Nava original · offbeat bell melody and a pulsing bass.'],
 ['Pop','Orbit in Blue','Natural minor',9,'4/4',104,'Pulse Lead','Tombak','4d3e_q2e0e|1q2e4e2h|5q5e4e3q_e0e|2d1e0h|4d3e_q2e3e|4q5e7e6h|5e4e3q3e2e1q|0h_h','Nava original · synth pop with a descending answer.'],
 ['Rock','Fault Line','Dorian',4,'4/4',138,'Drive Guitar','Tombak','0e0e_e2e0q3e4e|_q4e3e2e0d|0e0e_e2e0q5e4e|3d2e_qcq|0e0e_e2e4q6e5e|4e3e2q0q0q|cq0e2e3e2e1q|0H_q','Nava original · a syncopated guitar riff with open fifths.'],
 ['Rock','Copper Bridge','Harmonic minor',9,'4/4',122,'Drive Guitar',duo,'0q_e0e4q3q|2e3e2e1e0h|4q4e5e4e2e1q|cq0q0q_q|0q_e0e4q6q|7e6e4e3e2h|1q2e1e0ecq_e|0w','Nava original · a minor guitar line and hand percussion.'],
 ['Rock','Ode to Joy · Electric','Major',2,'4/4',136,'Drive Guitar',duo,ode,'Beethoven · Schott (1826), plate 2322. Nava rock arrangement of the finale theme.'],
 ['Pop','Twinkle · After Dark','Major',0,'2/4',127,'Glass Bell','Daf',variations,'Mozart · K. 265, Breitkopf & Härtel (1878), plate W.A.M. 265. Nava synth-pop arrangement.']
];
function bookNotes(s,barLen){
 let at=0,a=[];
 for(let pair of s.match(/.\w/g)||[]){
  let [note,d]=pair,len={s:1,e:2,q:4,d:6,h:8,H:12,w:16}[d];
  if(note!=='_')a.push([at,note==='c'?6:note==='b'?5:note==='a'?4:note==='A'?17:7+Number(note),len,at%barLen===0?106:at%4===0?95:80]);
  at+=len
 }
 if(at!==barLen)throw Error('Check bar '+s+' ('+at+')');
 return a
}
function makeSong(entry){
 let [genre,title,scale,root,meter,bpm,v,kit,score]=entry, pop=genre==='Pop',rock=genre==='Rock',west=genre==='European',arab=genre==='Arabic';
 let q=seed(true),B=bar(meter);
 Object.assign(q,{name:title,scale,root,tune:[...scales[scale]],meter,bpm,patterns:[],seq:[]});
 q.tracks=[v,rock?'Drive Guitar':pop?'Cloud Pad':west?'Soft Piano':'Oud',pop?'Sub Bass':'Warm Bass',kit].map(track);
 q.tracks[1].vol=rock?32:42;q.tracks[1].oct=rock?-1:0;q.tracks[2].vol=rock?76:53;q.tracks[3].vol=west?22:63;
 let bars=score.split('|'),groove=({'3/4':'Waltz','6/8':'Persian 6/8','2/4':'Malfuf'})[meter]||(arab?'Maqsum':pop?'Four on the floor':rock?'Broken beat':'Straight pop');
 for(let b=0;b<bars.length;b+=2){
  let ns=[[],[],[],drumNotes(groove,kit)];
  for(let z=0;z<2;z++){
   const j=b+z,x=z*B,tone=bookNotes(bars[j],B);
   tone.forEach(([start,r,...rest])=>ns[0].push([start+x,r+q.tune.length-7,...rest]));
   const root=rock?[0,3,0,6,0,3,4,0][j%8]:pop?[0,5,3,4,0,5,3,0][j%8]:west?(meter==='2/4'?[0,0,3,0,3,0,4,0][j%8]:[0,4,0,4,0,4,0,0][j%8]):0;
   if(rock){
    for(let u of [0,3,6,10,12])for(let d of [0,4])ns[1].push([x+u,root+d,u===12?4:2,78]);
    for(let u=0;u<B;u+=2)ns[2].push([x+u,root,2,u%4?68:95])
   }else if(pop){
    for(let d of [0,2,4])ns[1].push([x,root+d,B,58]);
    for(let u=0;u<B;u+=4)ns[2].push([x+u,root,3,88])
   }else{
    ns[1].push([x,root+4,Math.floor(B/2),65],[x+B/2,root+(west?2:0),Math.floor(B/2),55]);
    ns[2].push([x,root,B-1,64])
   }
  }
  q.patterns.push({name:'Phrase '+(1+b/2),notes:ns});q.seq.push([b/2,1])
 }
 return validate(q)
}
// Original two-bar listening exercises. Each traverses its preset's degrees.
const studyLines=[
 '0124321543263210','0245765421432100','2123456432121010','0142546765423210',
 '0212456435413210','4321234546763210','0243214356764210','2312435654321010',
 '2012543214564210','4324512345656210','4543212345656210','0245412365423210',
 '0123432156764320','0123210435643210','0123234565764210','0124345676543210',
 '0321234564321210','0246754343212010','0243214567543210','0124323456543210',
 '0243234567654210','0212345656434210','2123432567431210','0123214567653210',
 '0245675432143210','0243210654321210','0124325676543210','0234543256714210',
 '0123432165432210','0232434567643210','0243254653214210','0132436543210120'
];
function scaleStudy(i){
 const s=Object.keys(scales)[i],line=studyLines[i]||'0123454321032410',melody=Array.from(line,(v,j)=>v+'e'+(j===7?'|':'')).join('');
 let entry=[i<12?'Persian':i<24?'Arabic':'European',s+' study',s,2,'4/4',96,i<12?'Santur':i<24?'Oud':'Soft Piano',i%2?'Daf':'Tombak',melody];
 return makeSong(entry)
}
