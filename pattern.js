export const lanes=['KICK','SNARE','HAT','CLAP','BASS','KEYS','GUITAR','LEAD']
export function pattern(world){
 const on=world?[[0,6,8,10],[4,12],[0,2,4,6,8,10,12,14],[14],[0,3,6,8,10,14],[],[0,6,8,14],[2,5,12]]:
 [[0,4,8,12],[4,12],[2,6,10,14],[3,11],[0,3,7,10,14],[0,10],[2,9],[5,11,14]]
 return {name:world?'RED WIRE':'DONOSTI FUNK',swing:world?50:56,level:85,
 rows:on.map(ids=>Array.from({length:16},(_,i)=>ids.includes(i)))}
}
export function valid(p){
 return typeof p?.name==='string'&&p.name.length<=20&&p.swing>=50&&p.swing<=66&&p.level>=0&&p.level<=100&&
 Array.isArray(p.rows)&&p.rows.length===8&&p.rows.every(r=>Array.isArray(r)&&r.length===16&&r.every(x=>typeof x==='boolean'))
}
// Los golpes cercanos siguen sonando. Solo pedimos saltos separados por al menos un pulso.
export function beatRoute(rows){
 const source=rows[0].some(Boolean)?rows[0]:rows[1]
 const marks=[]
 source.forEach((on,k)=>{
  if(on&&(!marks.length||k-marks.at(-1)>=4))marks.push(k)
 })
 if(!marks.length)marks.push(0,8)
 if(16+marks[0]-marks.at(-1)<4)marks.pop()
 const target=n=>4+4*Math.floor(n/marks.length)+marks[n%marks.length]/4
 return n=>{
  const gap=target(n+1)-target(n)
  return {target:target(n),gap,flight:Math.min(1,gap*.56)}
 }
}
