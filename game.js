import {enableExtras,advance} from './extras.js'
import * as studio from './studio.js'
import {beatRoute,lanes} from './pattern.js'
if('serviceWorker' in navigator){
 const sw=navigator.serviceWorker
 // Aplicar la nueva copia completa sin interrumpir una partida o el editor.
 let pending=false
 const applyUpdate=()=>{
  if(pending&&mode==='choice'&&!document.querySelector('dialog[open]')){
   pending=false
   location.reload()
  }
 }
 if(sw.controller)sw.addEventListener('controllerchange',()=>{
  pending=true
  applyUpdate()
 })
 sw.register('./sw.js',{updateViaCache:'none'})
   .then(reg=>{if(reg.active&&navigator.onLine)return reg.update()})
   .catch(()=>{}) // La copia instalada sigue disponible sin red.
 document.addEventListener('close',applyUpdate,true)
 window.addEventListener('return-to-choice',applyUpdate)
}
let own=null
import {fresh,press,windowAt} from './physics.js'
import * as audio from './audio.js'
import {by,screen,lights,refresh,standby,skin} from './ui.js'
import {beat,difficulty} from './config.js'
import {sprite} from './sprites.js'
import {draw,choose} from './render.js'
import {songs} from './music.js'
import {follow,adjacent,details} from './demo.js'

let s=fresh(),mode='choice',on=true,last=-1,track,seed,offset=0,paused=false
const button=by('sound')
function sound(){
 button.classList.toggle('on',on)
 button.setAttribute('aria-pressed',on)
 audio.volume(on)
}
sound()
button.onclick=()=>{on=!on;sound();button.blur()}

let world=null,preview
skin(null)
let learned=false
try{learned=localStorage.getItem('121.jump')==='yes'}catch{}
by('how').onclick=()=>{cancelPreview();by('guide').showModal()}
function cancelPreview(){
 if(preview){clearTimeout(preview);audio.stop();preview=null}
}
function select(p){
 cancelPreview()
 world=p
 skin(p)
 mode='idle'
 screen('intro')
 document.querySelector('canvas').animate([{opacity:.18},{opacity:1}],400)
 by('track').value='-1'
 for(let i=0;i<2;i++)by('track').options[i+1].text='0'+(i+1)+' · '+songs[p*2+i].title.toUpperCase()
 listen()
}
function listen(){
 cancelPreview()
 const id=Number(by('track').value)
 audio.play(on,world*2+Math.max(0,id),32)
 preview=setTimeout(cancelPreview,4050)
}
by('groove').onclick=()=>select(0)
by('riot').onclick=()=>select(1)
by('track').onchange=listen
by('change').onclick=()=>{
 cancelPreview()
 world=null;mode='choice';skin(null);screen('choice')
 window.dispatchEvent(new Event('return-to-choice'))
}
function enterStudio(){
 cancelPreview();mode='studio';screen('none');studio.open(world)
}
by('studio').onclick=enterStudio
studio.setup(()=>on,data=>{
 studio.close();own=data;start(false)
},()=>{studio.close();own=null;menu()})
by('quit').onclick=()=>{audio.stop();menu()}
function start(demo){
 cancelPreview()
 const selected=Number(by('track').value)
 track=world*2+(selected<0?Math.floor(Math.random()*2):selected)
 if(own)track=world*2
 seed=Math.random()*2**32
 s=fresh(seed)
 offset=0
 if(!demo&&!own)enableExtras(s)
 if(own){s.path=beatRoute(own.rows);s.target=s.path(0).target}
 by("beatName").textContent=own?own.name:""
 audio.play(on,track,0,false,own)
 mode=demo?'demo':'play'
 by('hint').hidden=demo||learned
 screen(demo?'lab':'hud')
 if(!demo)refresh(s,false,active())
}
function menu(){
 if(own){own=null;enterStudio();return}
 skin(world)
 if(mode==='demo')audio.stop()
 paused=false
 by('pause').textContent='PAUSE'
 s=fresh()
 mode='idle'
 screen('intro')
 standby()
}
function toggle(){
 paused=!paused
 if(paused)audio.pause()
 else audio.resume()
 by('pause').textContent=paused?'RESUME':'PAUSE'
}
function seek(direction){
 const bar=adjacent(s.bar||1,direction)
 offset=(bar-1)*4
 audio.stop()
 s=fresh(seed)
 // La misma semilla reconstruye el recorrido. Descartamos los acentos del pasado.
 audio.play(on,track,offset,paused)
 showDemo(offset)
}
function showDemo(t){
 follow(s,t,audio.accent)
 const bar=1+Math.floor(t/4)
 if(s.bar!==bar){
  s.bar=bar
  const {active,chord}=details(songs[track],bar)
  by('info').textContent='DEMO · TRACK 0'+(track%2+1)+' · 121 BPM · BAR '+String(bar).padStart(2,'0')+' · '+chord
  refresh(s,false,active)
 }
 draw(s,t,false,0,world)
 lights(t)
}
by('play').onclick=()=>start(false)
by('demo').onclick=()=>start(true)
by('back').onclick=by('menu').onclick=menu
by('prev').onclick=()=>seek(-1)
by('next').onclick=()=>seek(1)
by('pause').onclick=toggle
// Guarda un toque ligeramente adelantado hasta que se abra la ventana.
function input(touch=false){
 if(mode==='idle'||mode==='end')start(false)
 else if(mode==='play'){
  const t=audio.time()
  if(touch){
   step(t)
   const n=s.n+Number(s.jump!==null)
   const early=s.path(n).target-windowAt(s,n)-t
   if(early>0&&early*beat<=.065){s.pending=n;return}
  }
  if(press(s,t)){
   s.pending=null
   if(!learned){
    learned=true
    by('hint').hidden=true
    try{localStorage.setItem('121.jump','yes')}catch{}
   }
   if(Math.abs(t-s.target)<=difficulty.perfect)audio.accent(t+s.path(s.n).flight)
  }
 }
}
document.querySelector('section').onpointerdown=e=>{
 if(e.button===0&&!e.target.closest('button,select'))input(e.pointerType==='touch')
}
const footer=document.querySelector('footer')
footer.style.touchAction='manipulation'
footer.onpointerdown=e=>{
 if(mode==='play'&&e.pointerType==='touch')input(true)
}
window.onkeydown=e=>{
 if(by('guide').open)return
 if(mode==='studio'){
  if(e.key==='Escape')by('exit').click()
  if(e.code==='Space'&&!e.repeat&&!e.target.matches('input,select,button')){e.preventDefault();by('run').click()}
  return
 }
 if(e.key==='Escape'){
  if(mode==='play')by('quit').click()
  else if(mode==='demo'||mode==='end')menu()
  else if(mode==='idle')by('change').click()
 }
 if(e.code!=='Space'||e.target.matches('select'))return
 if(e.target.matches('button:focus-visible')&&mode!=='play')return
 e.preventDefault()
 if(!e.repeat)mode==='demo'?toggle():input()
}
function active(){
 if(!own)return
 const set=new Set()
 own.rows.forEach((row,i)=>{
  by('tracks').children[i].lastChild.textContent=lanes[i]
  if(row.some(Boolean))set.add(i)
 })
 return set
}
function finish(){
 mode='end';audio.stop();refresh(s,true,active())
 sprite(by('lost').getContext('2d'),world,'GAME OVER',0,72,152,150)
}
document.onvisibilitychange=()=>{
 if(!document.hidden)return
 cancelPreview()
 if(mode==='studio')studio.pause()
 if(mode==='play'||mode==='fall')finish()
 if(mode==='demo'&&!paused)toggle()
}
function step(t){
 const score=s.score
 const event=advance(s,t,audio.accent)
 if(event==='hit'||score!==s.score)refresh(s,false,active())
 return event
}
function frame(ms){
 const idle=mode==='idle'
 if(mode==='studio')studio.frame(ms)
 else if(mode==='choice'){
  choose(ms/1000/beat)
  lights(ms/1000/beat)
 }else if(mode==='demo'){
  if(!paused)showDemo(Math.max(offset,audio.time()))
 }else if(mode!=='end'){
  const t=idle&&!preview?ms/1000/beat:audio.time()
  if(mode==='play'){
   const bar=Math.max(1,1+Math.floor(t/4))
   if(s.bar!==bar){s.bar=bar;refresh(s,false,active())}
   const event=step(t)
   if(s.extras){
    const e=s.extras,left=Math.ceil(e.until-t)
    const label=[left>0?'×2 · '+left:'',e.saves?'SAVE ×'+e.saves:''].filter(Boolean).join(' / ')
    if(by('beatName').textContent!==label)by('beatName').textContent=label
   }
   if(event==='miss')mode='fall'
   else if(s.pending===s.n&&t>=s.target-windowAt(s))input()
  }
  const fall=mode==='fall'?t-s.target-windowAt(s):0
  draw(s,idle?1.5+.09*Math.sin(t):t,idle,fall,world,t)
  if(last!==Math.floor(t*4)){lights(t);last=Math.floor(t*4)}
  if(fall>.66)finish()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
