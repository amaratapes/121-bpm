import {height,windowAt,update} from './physics.js'
import {speed,gravity} from './config.js'

const items=[
 ['MIC',250,'...www../..wgggw./..wgggw./..gggo../..ogo.../.ogo..../.go...../w.......'],
 ['PHONES',500,'..wwww../.w....w./w......w/w......w/wgo..ogw/wgo..ogw/.go..og./.oo..oo.'],
 ['GUITAR',750,'......wg/.....wg./....wg../..o.w.../.ogwo.../oowgo.../oggo..../.oo.....'],
 ['VINYL',0,'..wwww../.wbbbww./wbbwbbbw/wbgogbbw/wbbogbbw/wbwbbbbw/.wbbbbw./..wwww..'],
 ['TAPE',0,'......../wwwwwwww/wggggggw/wboooobw/wbwbwbbw/wggggggw/ooobbooo/........'],
 ['GOLD',1000,'..gggg../.gwwggo./gwgggggo/gwgobggo/gggbogwo/oggggwgo/.oggggo./..oooo..']
].map(([name,value,map])=>({name,value,rows:map.split('/')}))

export function enableExtras(s){
 s.extras={count:0,until:-1,saves:0,checked:-1,flash:-2}
}
export function pickup(s,n){
 if(n%3!==1)return
 const item=items[((n-1)/3)%items.length]
 const {target,flight}=s.path(n)
 const early=item.value>=750?windowAt(s,n)*.72:0
 return {item,early,time:target+flight/2-early,y:-(height(n)+height(n+1))/2-gravity/8-48}
}
// Compare the midpoints even when a frame spans the whole jump.
export function advance(s,t,accent){
 const e=s.extras
 if(!e)return update(s,t)
 if(s.jump!==null && e.checked!==s.n){
  const mid=s.jump+s.path(s.n).flight/2
  if(t>=mid){
   e.checked=s.n
   const goal=pickup(s,s.n)
   if(goal && Math.abs(mid-goal.time)<=(goal.early ? .095:.21)){
    const {name,value}=goal.item
    e.count++;e.flash=mid;e.taken=s.n
    if(name==='VINYL')e.until=mid+16
    if(name==='TAPE')e.saves++
    s.score+=value
    e.label=value?'+'+value:name==='VINYL'?'×2 · 16 BEATS':'+1 SAVE'
    if(t-mid<.12)accent(t+.015)
   }
  }
 }
 const result=update(s,t)
 if(result==='hit'){
  e.double=s.land<e.until
  if(e.double)s.score+=(s.good?150:100)*s.multi
 }
 if(result==='miss' && e.saves){
  e.saves--;e.flash=t;e.label='SAVED!'
  s.jump=s.target+windowAt(s)
  e.checked=s.n
  return 'saved'
 }
 return result
}
export function paintExtras(c,s,t){
 const e=s.extras
 if(!e)return
 c.save()
 c.textAlign='center';c.font='bold 19px monospace'
 for(let n=s.n;n<s.n+6;n++){
  const g=pickup(s,n)
  if(!g||e.taken===n||t>g.time+.27)continue
  const x=(g.time-t)*speed
  c.save();c.translate(Math.round(x),Math.round(g.y+3*Math.sin(t*Math.PI*2)))
  c.fillStyle='#160f17';c.strokeStyle=g.early?'#ff7338':'#ffce65';c.lineWidth=2
  c.beginPath();c.arc(0,0,26,0,7);c.fill();c.stroke()
  const palette={w:'#fff4d8',o:'#ff5722',g:'#ffbd2c',b:'#493345'}
  g.item.rows.forEach((row,i)=>{
   for(let j=0;j<8;j++)if(palette[row[j]]){
    c.fillStyle=palette[row[j]];c.fillRect(j*4-16,i*4-16,4,4)
   }
  })
  c.fillStyle='#ffbc50'
  if(g.early)c.fillText('◀',-38,6)
  c.restore()
 }
 const age=t-e.flash
 if(age>=0&&age<1){
  c.globalAlpha=Math.min(1,2*(1-age))
  c.translate(100,-154-52*age)
  c.fillStyle='#171113';c.fillRect(-68,-20,136,28)
  c.fillStyle='#ffcc56';c.fillText(e.label,0,0)
  for(let i=0;i<10;i++)c.fillRect(Math.cos(i*2.4)*(72+32*age),Math.sin(i*2.4)*(25+40*age),5,5)
 }
 c.restore()
}
