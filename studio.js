import {by} from './ui.js'
import {lanes,pattern,valid} from './pattern.js'
import {sprite} from './sprites.js'
import * as audio from './audio.js'
import {beat} from './config.js'

const panel=by('desk'),grid=by('grid'),slots=by('slots'),pads=by('keys')
const drafts=new Map(),positions=[0,0]
let world,data,lane=0,status='stop',history=[],column=-1,lastFrame=-1
const key=()=> '121.studio.'+world+'.'+slots.value
const number=i=>String(i+1).padStart(2,'0')
function button(parent,label,click){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=click;parent.append(b)
 return b
}
function edit(id,i){
 remember()
 data.rows[id][i]=!data.rows[id][i]
 lane=id;paint()
}
function remember(){
 history.push(JSON.stringify(data))
 if(history.length>48)history.shift()
 by('saved').textContent='EDIT'
}
const rows=lanes.map((name,id)=>{
 const title=button(grid,name,()=>{lane=id;paint()})
 const steps=Array.from({length:16},(_,i)=>{
  const el=button(grid,'',()=>edit(id,i))
  el.setAttribute('aria-label',name+' '+number(i))
  return el
 })
 return {title,steps}
})
const keys=Array.from({length:16},(_,i)=>button(pads,number(i),()=>edit(lane,i)))
function paint(){
 by('instrument').textContent=lanes[lane]
 rows.forEach(({title,steps},id)=>{
  title.classList.toggle('chosen',lane===id)
  steps.forEach((el,i)=>el.setAttribute('aria-pressed',data.rows[id][i]))
 })
 keys.forEach((el,i)=>el.setAttribute('aria-pressed',data.rows[lane][i]))
 by('undo').disabled=!history.length
}
function display(){
 by('title').value=data.name
 for(const prop of ['swing','level']){
  by(prop).value=data[prop]
  by(prop+'Value').textContent=data[prop]+'%'
 }
 paint()
}
function load(){
 stop()
 positions[world]=slots.selectedIndex
 data=drafts.get(key())
 if(!data){
  try{data=JSON.parse(localStorage.getItem(key()))}catch{}
  if(!valid(data)){
   data=pattern(world)
   if(slots.selectedIndex){data.rows.forEach(r=>r.fill(false));data.name='BEAT '+slots.value}
  }
  drafts.set(key(),data)
 }
 history=[];lane=0;by('saved').textContent='121 BPM';display()
}
export function open(p){
 world=p
 document.querySelector('main').classList.add('editing')
 panel.hidden=false
 slots.selectedIndex=positions[p];load()
}
export function close(){
 stop();panel.hidden=true;document.querySelector('main').classList.remove('editing')
}
function stop(){
 if(status!=='stop')audio.stop()
 status='stop';by('run').textContent='▶';by('run').setAttribute('aria-label','Reproducir')
 highlight(-1)
}
export function pause(){
 if(status!=='run')return
 audio.pause();status='pause';by('run').textContent='▶';by('run').setAttribute('aria-label','Reanudar')
}
function highlight(i){
 if(column===i)return
 for(const list of [keys,...rows.map(r=>r.steps)]){
  list[column]?.classList.remove('now')
  list[i]?.classList.add('now')
 }
 column=i
}
export function frame(ms){
 const t=status==='stop'?ms/1000/beat:Math.max(0,audio.time())
 if(status==='run')highlight(Math.floor(t*4)%16)
 if(lastFrame===Math.floor(t*12))return
 lastFrame=Math.floor(t*12)
 const ctx=by('face').getContext('2d')
 ctx.clearRect(0,0,240,240)
 sprite(ctx,world,'IDLE',t,120,227,234)
}
export function setup(sound,play,back){
 for(let i=0;i<8;i++)slots.add(new Option('P'+number(i),number(i)))
 slots.onchange=load
 by('exit').onclick=back
 by('run').onclick=()=>{
  if(status==='run')return pause()
  if(status==='pause')audio.resume()
  else audio.play(sound(),world*2,0,false,data)
  status='run';by('run').textContent='Ⅱ';by('run').setAttribute('aria-label','Pausar')
 }
 by('halt').onclick=stop
 by('myBeat').onclick=()=>{
  if(!data.rows.some(r=>r.some(Boolean)))return by('saved').textContent='VACÍO'
  play(data)
 }
 by('title').oninput=e=>{data.name=e.target.value;by('saved').textContent='EDIT'}
 for(const prop of ['swing','level'])by(prop).oninput=e=>{
  data[prop]=Number(e.target.value);by(prop+'Value').textContent=data[prop]+'%';by('saved').textContent='EDIT'
 }
 by('save').onclick=()=>{
  data.name=data.name.trim()||'BEAT '+slots.value
  by('title').value=data.name
  try{localStorage.setItem(key(),JSON.stringify(data));by('saved').textContent='SAVED'}
  catch{by('saved').textContent='NO GUARDADO'}
 }
 by('undo').onclick=()=>{
  if(history.length){Object.assign(data,JSON.parse(history.pop()));display();by('saved').textContent='EDIT'}
 }
 by('random').onclick=()=>{
  remember()
  data.rows[lane]=keys.map((_,i)=>Math.random()<(lane===2?.55:.28)||i===0)
  paint()
 }
 for(const [id,delta] of [['left',-1],['right',1]])by(id).onclick=()=>{lane=(lane+8+delta)%8;paint()}
}
