import {beat} from './config.js'
import {songs,harmony,events} from './music.js'
let custom=null
let song
let ctx,out,noise,start,next,timer,bus
export const time=()=> (ctx.currentTime-start)/beat
export function volume(on){if(ctx)out.gain.setTargetAtTime(on?.55:0,ctx.currentTime,.01)}
// Cada voz tiene una envolvente corta para evitar clics.
function voice(t,type,f,d,v,end,attack=.004){
 const g=ctx.createGain(),src=type==='noise'?ctx.createBufferSource():ctx.createOscillator()
 if(type==='noise'){
  src.buffer=noise
  const filter=ctx.createBiquadFilter()
  filter.type='highpass'
  filter.frequency.value=f
  src.connect(filter).connect(g)
 }else{
  src.type=type
  src.frequency.setValueAtTime(f,t)
  if(end)src.frequency.exponentialRampToValueAtTime(end,t+.075)
  src.connect(g)
 }
 g.connect(bus)
 g.gain.setValueAtTime(0,t)
 g.gain.linearRampToValueAtTime(v,t+attack)
 g.gain.exponentialRampToValueAtTime(.0001,t+d)
 src.start(t)
 src.stop(t+d)
}
const hz=m=>440*2**((m-69)/12)
// Saturación compartida por los osciladores de cada acorde, antes del filtro de caja.
const curve=Float32Array.from({length:1025},(_,i)=>Math.tanh(4*(i/512-1)))
function guitar(t,f,d,v,heavy){
 const amp=ctx.createWaveShaper(),cab=ctx.createBiquadFilter(),env=ctx.createGain()
 amp.curve=curve
 cab.frequency.value=heavy?2350:3300
 cab.Q.value=.55
 amp.connect(cab).connect(env).connect(bus)
 env.gain.setValueAtTime(0,t)
 env.gain.linearRampToValueAtTime(v,t+.003)
 env.gain.exponentialRampToValueAtTime(v*.54,t+d*.55)
 env.gain.exponentialRampToValueAtTime(.0001,t+d)
 for(const ratio of heavy?[1,1.005,1.498]:[1,1.498]){
  const o=ctx.createOscillator()
  o.type=heavy?'sawtooth':'triangle'
  o.frequency.value=f*ratio
  if(ratio===1)o.onended=()=>amp.disconnect()
  o.connect(amp);o.start(t);o.stop(t+d)
 }


}
export function instrument(id,n,v,t){
 const f=hz(n),p=song.world
 switch(id){
 case 0:
  voice(t,'sine',p?194:149,p?.35:.49,.77*v,p?53:44)
  if(p)voice(t,'noise',2500,.028,.16*v)
  break
 case 1:voice(t,'noise',p?5800:7400,p?.12:.087,.18*v);break
 case 2:
  voice(t,'triangle',p?241:197,.17,.27*v,137)
  voice(t,'noise',p?960:1700,p?.2:.27,(p?.35:.22)*v);break
 case 3:
  voice(t,'triangle',f,p?.39:.49,.38*v)
  voice(t,'sine',f,.46,.21*v)
  voice(t,p?'sawtooth':'triangle',f*2,.115,.11*v)
  voice(t,'noise',2100,.038,(p?.12:.045)*v);break
 case 4:
  if(p)guitar(t,f,.37,.135*v,true)
  else{
   voice(t,'square',f,.13,.06*v)
   guitar(t,f/2,.081,.071*v,false)
  }
  break
 case 5:
  if(p){
   guitar(t,f,.22,.11*v,true)
   voice(t,'noise',2800,.047,.07*v)
   voice(t+.09,'sine',f*2,.28,.024*v)
  }else{
   voice(t,'sine',f,1.6,.137*v,null,.012)
   voice(t,'triangle',f*2.002,.38,.038*v)
  }
  break
 case 6:
  if(p)voice(t,'sine',f*1.6,.35,.47*v,f)
  else{
   voice(t,'sawtooth',f*.985,.37,.065*v,f,.036)
   voice(t,'triangle',f*1.004,.41,.09*v,null,.03)
  }
  break
 case 7:
  if(p)voice(t,'noise',3850,.96,.29*v)
  else{
   voice(t,'triangle',f,.49,.136*v,null,.013)
   voice(t+.006,'sine',f*.997,.6,.098*v)
  }
 }
}
function playStep(i,t){
 const k=i%16
 const {notes,root}=harmony(song,1+Math.floor(i/16))
 const f=hz(notes[[0,2,1,3,2,4,1,2][k>>1]])
 if(k%2)t+=(custom.swing-50)*beat/200
 const gain=custom.level/100
 custom.rows.forEach((row,id)=>{
  if(!row[k]||!gain)return
  if(id<3)instrument([0,2,1][id],0,gain,t)
  if(id===3)for(let j=0;j<3;j++)voice(t+j*.012,'noise',1150,j===2?.22:.04,.15*gain)
  if(id===4)instrument(3,root+(k%8===6?7:0),gain,t)
  if(id===5)for(const m of [1,2,4])voice(t,'sine',hz(notes[m]),.5,.075*gain)
  if(id===6)guitar(t,hz(root+12),song.world?.22:.105,.102*gain,!!song.world)
  if(id===7)voice(t,song.world?'sawtooth':'triangle',f,.25,.088*gain)
 })
}
function step(i){
 const t=start+i*beat/4
 if(custom)return playStep(i,t)
 for(const [id,n,v,delay] of events(song,i))instrument(id,n,v,t+delay)
}
export function accent(t){
 const {notes}=harmony(song,1+Math.floor(t/4))
 voice(start+t*beat,'sine',hz(notes[2]+12),.26,.072)
}
export function stop(){
 clearInterval(timer)
 if(!bus)return
 bus.gain.setTargetAtTime(0,ctx.currentTime,.008)
 const old=bus
 bus=null;custom=null
 if(ctx.state==="suspended")old.disconnect()
 else setTimeout(()=>old.disconnect(),90)
}
export function play(on,index,offset=0,paused=false,pattern=null){
 stop()
 custom=pattern
 song=songs[index]
 if(!ctx){
  ctx=new AudioContext()
  out=ctx.createGain()
  out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination)
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
  const data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 if(!paused)ctx.resume()
 bus=ctx.createGain()
 bus.connect(out)
 volume(on)
 start=ctx.currentTime+.08-offset*beat
 next=offset*4
 // Programamos con antelación. El reloj de audio decide el instante exacto.
 function schedule(){next=Math.max(next,Math.floor(time()*4))
  while(next/4<time()+.22)step(next++)}
 schedule()
 timer=setInterval(schedule,25)
}
export function pause(){return ctx.suspend()}
export function resume(){return ctx.resume()}
