// Cada frase suma ocho pulsos. El índice de la frase elige la fase.
const phrases=[
 [[2,2,2,2]],
 [[2,3,3],[3,3,2],[3,2,3],[2,2,2,2]],
 [[2,1,2,3],[3,1,2,2],[2,3,1,2]],
 [[2,1.5,2.5,2],[3,1.5,1.5,2],[2.5,2,2,1.5]],
 [[1,2.5,1.5,3],[3,1,1.5,2.5],[1.5,2,1,2.5,1],[2,1,2,1,2],[2.5,1,3,1.5]]
]
export function route(seed){
 const times=[2]
 let block=0,base=0
 const initialSeed=seed
 function extend(){
  const phase=block<2?0:block<5?1:block<10?2:block<16?3:4
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const options=phrases[phase]
  const pattern=block===2?options[0]:options[Math.floor(seed/2**32*options.length)]
  for(const gap of pattern)times.push(times.at(-1)+gap)
  block++
 }
 return n=>{
  // Solo guardamos una ventana del recorrido infinito. Retroceder regenera la semilla.
  if(n<base){times.length=1;times[0]=2;block=base=0;seed=initialSeed}
  while(base+times.length<=n+1){
   extend()
   if(times.length>256){times.splice(0,128);base+=128}
  }
  n-=base
  const target=times[n],gap=times[n+1]-target
  const flight=Math.min(1,gap*.56)
  return {target,flight,gap}
 }
}
