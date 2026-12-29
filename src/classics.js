// Short grid reductions. The edition belongs to each entry, including exported copies.
// In this file digits count upward from the tonic, c is the lower leading note.

// Spell the upper notes as degree 7 (C), 8 (D), 9 (E), A (F).
const arpeggios=['02479479','0158A58A','c148A48A','02479479'].map(a=>a.repeat(2).split('').map(d=>d+'s').join('')).join('|');
const historical=[
 ['Bach · Prelude in C','C', '4/4',88,arpeggios,'J. S. Bach · The Well-Tempered Clavier I, BWV 846. Franz Kroll, Breitkopf & Härtel (1866), bars 1–4. Broken chords, sustained voices shortened.'],
 ['Mozart · Eine kleine Nachtmusik','G','4/4',126,'0q_eae0q_eae|0eae0e2e4q_q|3q_e1e3q_e1e|3e1ece1eaq_q','W. A. Mozart · Serenade K. 525, I. Mozarts Werke XIII/9, Breitkopf & Härtel (1883). Simplified opening, octave shifts and diatonic adaptation.'],
 ['Petzold · Minuet in G','G','3/4',108,'4q0e1e2e3e|4q0q0q|5q3e4e5e6e|7q0q0q|3q4e3e2e1e|2q3e2e1e0e|cq0e1e2e0e|1h_q','Christian Petzold · BWV Anh. 114. Anna Magdalena Bach notebook (1725), Berlin Mus.ms. Bach P 225, p. 44. Upper line, simplified cadence.'],
 ['Brahms · Lullaby','E♭','3/4',76,'_h2e2e|4d2e2q|4h2e4e|7q6d5e|5q4q1e2e|3q1q1e2e|3h1e3e|6e5e4q6q|7h_q|_H','Johannes Brahms · Wiegenlied, Op. 49 No. 4. Simrock, Berlin (c. 1868). Vocal theme with pickup and a closing rest.'],
 ['Dvořák · New World Largo','C♯','4/4',60,'2d4e4h|2d1e0h|1d2e4d2e|1H_q|2d4e4h|2d1e0h|1e2e1q0h|0H_q','Antonín Dvořák · Symphony No. 9, Op. 95, II. N. Simrock (1894). English horn theme in D-flat (shown as C♯), simplified ending.'],
 ['Grieg · Morning Mood','E','6/8',90,'4e2e1e0e1e2e|4e2e1e0e1s2s1s2s|4e2e4e5e2e5e|4e2e1e0d','Edvard Grieg · Peer Gynt Suite No. 1, Op. 46, I. Holograph score (1888). Flute theme with a shortened resolution.']
];
function reading([name,key,meter,bpm,score,source]){
 const q=seed(true);
 Object.assign(q,{name,root:roots.indexOf(key),scale:'Major',tune:[...scales.Major],meter,bpm,patterns:[],seq:[],edition:source});
 q.tracks=['Soft Piano',duo].map(track);
 q.tracks[0].oct=key==='G'?-1:0;
 q.tracks[1].vol=48;
 const prelude=name.startsWith('Bach');
 if(prelude){
  q.tracks[0].oct=1;
  q.tracks.push({...q.tracks[0],color:2,oct:0})
 }
 const bars=score.split('|'),B=bar(meter);
 for(let j=0;j<bars.length;j+=2){
  const ns=bars.slice(j,j+2).flatMap((s,k)=>bookNotes(s,B).map(([x,r,l,v])=>[x+B*k,r,l,v]));
  q.patterns.push({name:'Bars '+(j+1)+'–'+(j+2),notes:prelude?[ns.filter(n=>n[1]>=7).map(([x,r,l,v])=>[x,r-7,l,v]),[],ns.filter(n=>n[1]<7)]:[ns,[]]});q.seq.push([j/2,1])
 }
 return validate(q)
}
function classicCollection(){
 const songs=historical.map(reading);
 for(const i of [4,5,0,2]){
  const q=makeSong(book[i]);q.edition=book[i][9];
  if(i===4||i===5)q.name=(i===4?'Beethoven':'Mozart')+' · '+q.name;
  songs.push(q)
 }
 return {format:'NavaRepertoire1',songs}
}
function checkCollection(a){
 if(a.format!=='NavaRepertoire1'||!Array.isArray(a.songs)||!a.songs.length||a.songs.length>100)throw Error('Choose a repertoire of 1–100 songs.');
 for(const q of a.songs){
  validate(q);
  if(typeof q.edition!=='string'||q.edition.length>500)throw Error('Missing or invalid score citation.')
 }
 return a
}
