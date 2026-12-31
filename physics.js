import {route} from './rhythm.js'
import {gravity,difficulty as d} from './config.js'
export const margin=n=>Math.min(.45,Math.max(d.minimum,d.initial-n*d.decay))
export const height=n=>n===0?0:Math.sin(n*1.49)*Math.min(42,19+n*2)
export function windowAt(s,n=s.n){
 const prev=s.path(Math.max(0,n-1))
 return Math.min(margin(n),(prev.gap-prev.flight-.08)/2,(s.path(n).gap-s.path(n).flight-.08)/2)
}
export function platform(s,n){
 const {target}=s.path(n)
 const prev=n?s.path(n-1):null
 return {target,left:n?prev.target+prev.flight-windowAt(s,n-1):-Infinity,right:target+windowAt(s,n)}
}
export function fresh(seed=Math.random()*2**32){return {path:route(seed),n:0,score:0,perfect:0,multi:1,target:2,jump:null,land:-5}}
// Los vuelos cortos conservan suficiente altura para salvar el desnivel. Interpolamos los extremos y añadimos la parábola.
export function elevation(s,t){
 if(s.jump===null)return height(s.n)
 const u=(t-s.jump)/s.path(s.n).flight
 return height(s.n)*(1-u)+height(s.n+1)*u+gravity*u*(1-u)/2
}
export function press(s,t){
 if(s.jump!==null||Math.abs(t-s.target)>windowAt(s))return false
 s.jump=t
 return true
}
export function update(s,t){
 if(s.jump!==null && t>=s.jump+s.path(s.n).flight){
  s.good=Math.abs(s.jump-s.target)<=d.perfect
  s.perfect+=Number(s.good)
  s.land=s.jump+s.path(s.n).flight
  s.jump=null
  s.target=s.path(s.n+1).target
  s.n++
  s.multi=Math.min(8,1+Math.floor(s.n/4))
  s.score+=(s.good?150:100)*s.multi
  return 'hit'
 }
 if(s.jump===null&&t>s.target+windowAt(s))return 'miss'
}
