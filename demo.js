import {press,update} from './physics.js'
import {section,harmony,events} from './music.js'

// Reproduce todos los despegues y aterrizajes pendientes en su instante musical.
// Si se pierde un fotograma, el salto nunca se evalúa como tardío.
export function follow(s,t,accent){
 while(t>=s.target){
  const landing=s.target+s.path(s.n).flight
  if(s.jump===null){
   press(s,s.target)
   if(landing>=t)accent(landing)
  }
  if(t<landing)return
  update(s,landing)
 }
}
export function adjacent(bar,direction){
 if(direction<0)return adjacentStart(Math.max(1,adjacentStart(bar)-1))
 let next=bar+1
 while(section(next)===section(bar)&&next!==65)next++
 return next
}
function adjacentStart(bar){
 while(bar>1&&section(bar-1)===section(bar)&&bar!==65)bar--
 return bar
}
export function details(song,bar){
 const {root,notes}=harmony(song,bar)
 const name=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][root%12]
 const chord=name+(notes[1]-notes[0]===3?'m':'')
 const active=new Set()
 for(let k=0;k<16;k++){
  for(const [id] of events(song,(bar-1)*16+k))active.add(id)
 }
 return {chord,active}
}
