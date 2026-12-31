import {entries} from './config.js'
// Las raíces negativas indican acordes menores. Cada pista define su propia sección rítmica.
export const songs=[
 {title:'Honeycomb',world:0,roots:[-38,31,-40,-33,34,-33,-38,31],kick:[0,3,6,8,11,14],bass:[0,3,5,7,10,14],riff:[2,4,3,1,0,2],hits:[1,4,7,9,10,14]},
 {title:'Night Bus',world:0,roots:[36,-33,-38,31,-40,-33,29,31],kick:[0,4,8,10,12],bass:[0,2,6,8,11,13,15],riff:[1,2,1,4,3],hits:[2,5,8,12,15]},
 {title:'Red Static',world:1,roots:[-40,31,38,33,-40,36,31,38],kick:[0,2,6,8,9,14],bass:[0,2,4,6,8,10,12,14],riff:[0,0,2,3,2,0],hits:[0,2,4,7,10,12]},
 {title:'After Hours',world:1,roots:[-35,31,38,33,-35,-42,31,33],kick:[0,5,8,11,13],bass:[0,3,4,7,8,11,12,15],riff:[3,2,0,1,2],hits:[0,3,6,9,14]}
]
export function section(bar){
 if(bar<=4)return 'INTRO'
 if(bar<=12)return 'GROOVE'
 if(bar<=32)return 'VERSE'
 const b=33+(bar-33)%32
 return b>=41&&b<=44?'BREAK':b>=45&&b<=52?'GROOVE':'CHORUS'
}
export function harmony(song,bar){
 const shift=section(bar)==='CHORUS'?2:0
 const chord=song.roots[(bar-1+shift+Math.floor((bar-1)/64)*3)%8]
 const root=Math.abs(chord)
 return {root,notes:[0,chord<0?3:4,7,12,14].map(x=>root+24+x)}
}
// Cada evento contiene canal, nota MIDI, intensidad y desplazamiento en segundos.
export function events(song,i){
 const b=1+Math.floor(i/16),k=i%16,p=song.world,part=section(b)
 const chorus=part==='CHORUS',quiet=part==='BREAK',fill=b%8===0&&k>=12
 const {root,notes}=harmony(song,b),list=[]
 function add(id,n=0,v=1){
  const swing=!p&&id!==0?(k%2?.014:.002)+(i*7%5)*.001:0
  if(b>=entries[p][id])list.push([id,n,v*(chorus?1:.86),swing])
 }
 if(quiet&&b%4===0&&k>=8)return list
 if(k===0||(!quiet&&song.kick.includes(k)))add(0,0,k===0?1:.85)
 if(k%2===0||(!p&&k%4===3)||chorus&&p)add(1,0,k%4===2?1:k%2?.42:.72)
 if(!quiet){
  if(k%8===4||p&&chorus&&k%4===2)add(2)
  else if(!p&&(k===7||k===15&&b%2===0))add(2,0,.24)
  if(fill){
   add(p?6:2,52-(k-12)*4,.65+.1*(k-12))
   return list
  }
  if(song.bass.includes(k)){
   const up=k===14||k===7?12:k===6||k===11?7:k===15?-1:0
   add(3,root+up,k%4?.85:1)
  }
 }
 const pos=song.hits.indexOf(k)
 const motif=pos<0?0:notes[song.riff[(pos+Math.floor(b/4))%song.riff.length]]
 if(p){
  if(k===0&&(b%4===1||chorus)||k===11&&b%8===7)add(7)
  if(!quiet&&[0,6,8,chorus?11:14].includes(k))add(4,root+12)
  if(!quiet&&b%8===7&&k===11)add(4,root+19,1.15)
  if(pos>=0&&(!quiet||pos===0))add(5,b<9?root+12:motif-12,pos===0?1:.78)
  if(!quiet&&b>=8&&b%4===0&&k===10)add(6,47)
 }else{
  if(k===0||!quiet&&k===10){
   for(const note of [notes[1],root+34,root+38,root+19])add(5,note,.8)
  }
  if(!quiet&&[2,5,9,11,14].includes(k))add(4,notes[k%3],k%2?.75:1)
  if(!quiet&&(chorus||b%4===3)&&[3,12].includes(k)){
   add(6,notes[1]);add(6,notes[2],.76)
  }
  if(pos>=0&&(!quiet||pos===2))add(7,motif,pos===0?1:.75)
 }
 return list
}
