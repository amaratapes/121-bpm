// La lámina original es el atlas. Las coordenadas de las piezas se expresan
// en píxeles de la ilustración, con la línea del suelo como ancla común.
const sheet=new Image()
sheet.src='./characters.png'
await sheet.decode()
function surface(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d',{willReadFrequently:true})
}
const designs=[
 {x:458,y:678,top:226,bottom:684,
  shoes:[
   [414,582,'M325 580H397L405 572L443 583V684H325Z'],
   [541,580,'M514 584L554 567L572 576H640V684H514Z']
  ]},
 {x:1071,y:694,top:236,bottom:688,
  shoes:[
   [1010,588,'M918 590H973L981 563L1044 583V638L1060 665L1048 696H978L918 663Z'],
   [1143,579,'M1108 590L1165 564L1189 576H1290V686H1108Z']
  ]}
]
function pieces(d){
 const left=d.x-224,h=d.bottom-d.top
 const art=surface(448,h)
 art.drawImage(sheet,-left,-d.top)
 // Solo quitamos el papel conectado al borde. Así se conservan el blanco
 // de las suelas, las diademas y los destellos dentro de las gafas.
 const frame=art.getImageData(0,0,448,h),data=frame.data
 const queue=new Int32Array(448*h)
 let read=0,write=0
 function paper(i){
  const k=i*4
  if(data[k+3]&&data[k]>155&&data[k+1]>128){
   data[k+3]=0
   queue[write++]=i
  }
 }
 for(let x=0;x<448;x++){paper(x);paper(448*(h-1)+x)}
 while(read<write){
  const i=queue[read++]
  if(i%448)paper(i-1)
  if(i%448!==447)paper(i+1)
  paper(i-448);paper(i+448)
 }
 art.putImageData(frame,0,0)
 const feet=d.shoes.map(([x,y,path])=>{
  const mask=new Path2D(path)
  const foot=surface(448,h+10)
  foot.translate(-left,-d.top);foot.clip(mask);foot.drawImage(art.canvas,left,d.top)
  if(d.x===1071&&x===1010){
   // La suela izquierda toca la sombra en la lámina. Cerramos el contorno.
   foot.fillStyle="#fff0d6";foot.fillRect(980,687,64,5)
   foot.fillStyle="#160f10";foot.fillRect(980,692,68,3)
  }
  art.save();art.translate(-left,-d.top);art.clip(mask);art.clearRect(left,d.top,448,h);art.restore()
  return {image:foot.canvas,x,y}
 })
 return {...d,feet,head:art.canvas,left}
}
const atlas=designs.map(pieces)
const large=surface(384,384),small=surface(128,128)
const outline=surface(128,128)
export function sprite(ctx,p,state,time,x,feet,size,kick=false){
 const d=atlas[Number(p)]
 const idle=state==='IDLE',air=state==='JUMP'||state==='FALL'
 const end=state==='GAME OVER',land=state==='LAND'
 const g=idle?large:small,N=g.canvas.width
 const phase=Math.floor(time*12)/12*2*Math.PI
 const swing=Math.sin(phase),nod=Math.sin(phase*(p?2:1))
 const bob=Math.cos(phase)*(p?10:7)
 g.resetTransform();g.clearRect(0,0,N,N)
 g.scale(N/528,N/528);g.translate(264-d.x,501-d.y)
 function piece(image,cx,cy,dx,dy,angle,sx=1,sy=1){
  g.save()
  g.translate(cx+dx,cy+dy);g.rotate(angle);g.scale(sx,sy)
  g.drawImage(image,d.left-cx,d.top-cy)
  g.restore()
 }
 for(let i=0;i<2;i++){
  const shoe=d.feet[i],dir=i*2-1,step=dir*swing
  const lift=air?(i?34:15):end?0:Math.max(0,step)*(idle?13:34)
  const dx=kick&&i?18:dir*Math.cos(phase)*(idle?3:8)
  const angle=kick&&i?-.33:air?-.13*dir:step*(idle?.075:.21)
  // Una unión corta detrás de cada pieza mantiene los tobillos conectados.
  g.fillStyle='#160f10'
  g.fillRect(shoe.x-15,shoe.y-21,31,37)
  if(p){
   g.beginPath();g.ellipse(shoe.x-(i?0:8),shoe.y-7,35,20,0,0,2*Math.PI);g.fill()
  }
  piece(shoe.image,shoe.x,shoe.y,dx,-lift,angle)
 }
 const tilt=end?-.18:p?nod*.067:swing*.036
 const dy=end?26:land?17:air?-3:bob
 piece(d.head,d.x,567,6*swing,dy,tilt,land?1.055:1,land?.92:air?1.026:state==='PERFECT'?1.018:1)
 ctx.save()
 ctx.imageSmoothingEnabled=false
 const left=Math.round(x-size/2),top=Math.round(feet-size*501/528)
 if(!idle){
  // Filete crema como en las miniaturas del pie de la lámina.
  outline.clearRect(0,0,128,128)
  for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2]])outline.drawImage(g.canvas,a,b)
  outline.globalCompositeOperation='source-in'
  outline.fillStyle='#ffebce';outline.fillRect(0,0,128,128)
  outline.globalCompositeOperation='source-over'
  ctx.drawImage(outline.canvas,left,top,size,size)
 }
 ctx.drawImage(g.canvas,left,top,size,size)
 ctx.restore()
}
