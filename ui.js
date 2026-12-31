import {section} from "./music.js"
import {colors,channels,entries} from './config.js'
export const by=id=>document.getElementById(id)
for(const [k,v] of Object.entries(colors))document.documentElement.style.setProperty('--'+k,v)
function create(parent,html){
 const el=document.createElement('span')
 el.innerHTML=html;by(parent).append(el);return el
}
const pads=Array.from({length:16},(_,i)=>{
 const el=create('pads',String(i+1).padStart(2,'0'))
 el.className='pad'
 el.style.setProperty('--key',[colors.red,colors.orange,colors.yellow,'#d1cec2'][i>>2])
 return el
})
const tracks=channels[0].map(n=>create('tracks','<i></i>'+n))
const format=n=>String(n).padStart(6,'0')
let best=0,key,unlock
export function skin(p){
 document.querySelector('main').className=p===null?'choose':p?'punk':'funk'
 key=p===null?null:'bpm121.'+(p?'riot':'groove')
 best=0
 try{if(key)best=Number(localStorage[key])||0}catch{}
 by('best').textContent=key?format(best):'------'
 unlock=entries[p||0]
 tracks.forEach((el,i)=>el.lastChild.textContent=channels[p||0][i])
 by('world').textContent=p?'02 / RIOT':'01 / GROOVE'
 by('layer').textContent=key?'STANDBY':'SELECT'
}
export function screen(id){
 for(const key of ['choice','intro','hud','end','lab'])by(key).hidden=id!==key
}
export function lights(t){pads.forEach((p,i)=>p.classList.toggle('lit',i===(Math.floor(t*4)&15)))}
export function refresh(s,over=false,instruments){
 const count=instruments?.size??unlock.filter(x=>x<=(s.bar||1)).length
 tracks.forEach((el,i)=>{
  const active=instruments?.has(i)??unlock[i]<=(s.bar||1)
  if(active&&!el.classList.contains("on"))el.animate([{filter:"brightness(2)",transform:"translateY(-2px)"},{filter:"none",transform:"none"}],650)
  el.classList.toggle("on",active)
 })
 by('layer').textContent=count+'/8 · '+section(s.bar||1)
 by('score').textContent=format(s.score)
 by('multi').textContent='×'+s.multi
 if(over){
  best=Math.max(best,s.score)
  try{localStorage[key]=best}catch{}
  by('best').textContent=format(best)
  by('total').textContent=format(s.score)
  by('stats').innerHTML='BEST '+format(best)+'<br>'+s.perfect+' PERFECT · '+count+'/8 CAPAS'+(s.extras?' · '+s.extras.count+' EXTRAS':'')
  screen('end')
 }
}

// Cada puerto tiene su propio almacenamiento. Solo importamos marcas superiores.
const record=by('best').parentElement
record.title='Importar récord anterior'
record.style.cursor='pointer'
record.onclick=()=>{
 if(!key||!by('hud').hidden||!by('lab').hidden)return
 const value=prompt('Récord anterior · Escribe la puntuación BEST de la versión original')
 if(!/^\d{1,12}$/.test(value))return
 best=Math.max(best,Number(value))
 try{localStorage[key]=best}catch{}
 by('best').textContent=format(best)
 if(!by('end').hidden)by('stats').innerHTML=by('stats').innerHTML.replace(/^BEST \d+/,'BEST '+format(best))
}

export function standby(){tracks.forEach(el=>el.classList.remove("on"));by("layer").textContent="STANDBY"}
