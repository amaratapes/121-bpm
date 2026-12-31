import {disco,facade,train,street} from './night.js'
import {paintExtras} from './extras.js'
import {sprite} from './sprites.js'
import {colors as C,speed,beat} from './config.js'
import {height,platform,windowAt,elevation} from './physics.js'
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
const phone=matchMedia('(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-height: 600px)')
const checkSize=new URLSearchParams(location.search).get('prueba')==='3'
const credits=document.querySelector('.credits')
const signature=credits.textContent
const phoneBoost=34
let w,h
new ResizeObserver(()=>{
 w=canvas.clientWidth;h=canvas.clientHeight
 if(checkSize&&w&&h){
  const percent=phone.matches?Math.round(100*phoneBoost/(w<h?114:98)):0
  credits.textContent=signature+' · PLAY +'+percent+'%'
 }
 const r=Math.min(devicePixelRatio,2)
 canvas.width=w*r;canvas.height=h*r;c.setTransform(r,0,0,r,0,0)
}).observe(canvas)
function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
function disc(x,y,r,color){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=color;c.fill()}
export function choose(t){
 if(!w)return
 rect(0,0,w,h,'#fae9d1')
 const size=Math.min(w*.53,h*.66)
 for(let i=0;i<2;i++){
  const x=w*(.25+.5*i),y=h*.428+size*.46
  rect(x-size*.19,y+4,Math.round(size*.38),4,'#37261d')
  sprite(c,i,'IDLE',t+i*.35,x,y,size)
 }
}
function landscape(t,p){
 if(!p)return disco(c,w,h,t)
 rect(0,0,w,h,C.ink)
 for(let i=0;i<130;i++)rect((i*347.7)%w,(i*i*11.3)%(h*.62),1,1,'#eee7')
 const x=w*.75,y=h*(w<h?.41:.34),r=Math.min(w*.18,h*.226)
 c.save()
 c.shadowBlur=42+12*Math.cos(t*2*Math.PI);c.shadowColor='#ff572238'
 disc(x,y,r,p?C.red:C.orange);c.clip();c.shadowBlur=0
 for(let i=0;i<10;i++)rect(x-r,y+r*(i*.105-.04),2*r,1+i*r*.009,C.ink)
 c.restore()
 city(t)
 for(let i=0;i<12;i++)rect(0,h*(.78+.22*(i/12)**2),w,1,'#ffffff0d')
}
function city(t){
 for(let layer=0;layer<3;layer++){
  const unit=Math.max(24,h*.135),scroll=t*(5+layer*7)
  if(layer===1)train(c,w,h,t)
  const color=['#493238','#30262b','#211f21'][layer]
  for(let i=Math.floor(scroll/unit)-1;i<(w+scroll)/unit+1;i++){
   const x=i*unit-scroll,y=h*(.43+.13*layer+.084*Math.sin(i*37+layer))
   rect(x,y,unit+1,h,color)
   if(i%3===0){
    rect(x+7,y-unit,unit*.21,unit,color)
    rect(x+8,y-unit-3,4,3,t%1<.35?'#ff4332':'#863831')
   }else if(i%3===1){
    rect(x+9,y-unit*.62,2,unit,color)
    rect(x+3,y-unit*.48,14,2,color)
   }
   for(let j=0;j<16;j++)if((j*7+i)%5<2)rect(x+5+j%4*unit*.21,y+6+Math.floor(j/4)*10,4,3,j%3?'#ac4435':'#ffd39a')
   if(layer===1)facade(c,x,y,unit,i)
  }
 }
 street(c,w,h,t)
 for(let y=0;y<h;y+=4)rect(0,y,w,1,'#0002')
}
export function draw(s,t,idle,fall,p,now=t){
 if(!w)return
 const clock=now
 landscape(idle?(p?clock*.17:clock):t,p)
 const scale=Math.min(w/(w<h?610:1040),h/430),a=w*.22,b=h*.73
 const pulse=1-((t%1+1)%1)
 c.save();c.translate(a,b);c.scale(scale,scale)
 for(let n=Math.max(0,s.n-2);n<s.n+5+w/(scale*speed);n++){
  const tile=platform(s,n),y=-height(n)
  const left=n?(tile.left-t)*speed:-w/scale
  const width=(tile.right-t)*speed-left
  rect(left,y,width,25,'#10100f')
  rect(left,y,width,10,C.cream)
  rect(left,y+10,width,5,'#89877e')
  rect(left+width-2*speed*windowAt(s,n),y,2*speed*windowAt(s,n),10,p?C.red:C.orange)
  rect((tile.target-t)*speed-2,y,4,10,C.yellow)
  for(let i=0;i<4;i++)rect(left+10+i*7,y+18,4,2,'#777')
 }
 paintExtras(c,s,t)
 // El aumento se aplica desde los pies, sin mover la trayectoria.
 const size=idle?125:(w<h?114:98)
 const extra=phone.matches&&!idle?phoneBoost:0
 const age=t-s.land
 let Y=-elevation(s,t)-15+(idle?Math.sin(performance.now()/300)*5-6:0)+fall*fall*680
 if(age<.75){
  c.save();c.globalAlpha=1-age/.75
  c.fillStyle=s.good?C.yellow:C.cream;c.font='bold 20px monospace';c.textAlign='center'
  c.fillText(s.good?'PERFECT':'+'+100*s.multi*(s.extras?.double?2:1),0,Y-106-extra-age*60)
  for(let i=-5;i<=5;i++)rect(age*(i*26-speed),-height(s.n)-age*180*Math.cos(i*2)+250*age*age,4,4,C.yellow)
  c.restore()
 }
 if(!idle&&!fall&&s.jump===null&&s.target-t<1){
  c.beginPath();c.arc(0,Y-29-extra*.44,52+extra*.5+Math.max(0,s.target-t)*50,0,7)
  c.strokeStyle=Math.abs(s.target-t)<=windowAt(s)?C.yellow:'#eee6';c.lineWidth=3;c.stroke()
 }
 const state=idle?'IDLE':fall?'FALL':s.jump!==null?((t-s.jump)/s.path(s.n).flight>.52?'FALL':'JUMP'):age<.13?'LAND':age<.39&&s.good?'PERFECT':'RUN'
 const kick=p&&s.jump!==null&&Math.abs(s.jump-s.target)<.09&&s.n%2===0
 if(!p)for(let i=0;i<4;i++)rect(-30-i*12,Y-5-Math.sin(i+t*4)*6,2+pulse*2,3,'#ffb73a')
 sprite(c,p,state,clock,0,Y+15,size+extra,kick)
 c.restore()
 if(!idle&&!fall){
  c.textAlign='center';c.font='bold 12px monospace';c.fillStyle=C.cream
  c.fillText(s.jump!==null?'♪':Math.abs(s.target-t)<=windowAt(s)?'▲ SALTA':'',a,h*.91)
 }
}
