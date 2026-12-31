const tau=2*Math.PI
function poly(c,color,...points){
 c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.fillStyle=color;c.fill()
}
export function disco(c,w,h,t){
 c.save()
 const pulse=(1+Math.cos(t*tau))/2
 const x=.74*w,y=.31*h,r=Math.min(.14*h,.105*w)
 const glow=c.createRadialGradient(x,y,0,x,y,h*.84)
 glow.addColorStop(0,'#a24e20');glow.addColorStop(.55,'#482027');glow.addColorStop(1,'#170f19')
 c.fillStyle=glow;c.fillRect(0,0,w,h)
 for(let i=0;i<7;i++){
  const a=(i+.5)*w/7,b=a+h*.48*Math.sin(t*.36+i*3)
  poly(c,i%2?'#ff8b2026':'#ffce6220',a-3,0,a+3,0,b+h*.15,h*.76,b-h*.15,h*.76)
 }
 for(let i=0;i<70;i++){
  const u=(i*371+t*13)%w,v=h*(.08+.5*((i*17)%71)/71)
  c.fillStyle=i%4?'#ffc37666':'#fff6bb'
  const s=1+Math.max(0,Math.sin(i+t*2))**16*3
  c.fillRect(u-s,v,s*2,1);c.fillRect(u,v-s,1,s*2)
 }
 c.fillStyle='#ffde99';c.fillRect(x-1,0,2,y)
 c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip()
 c.fillStyle='#351820';c.fillRect(x-r,y-r,2*r,2*r)
 for(let j=-7;j<7;j++){
  const a=j*Math.PI/14,b=a+Math.PI/14
  const rad=r*Math.cos((a+b)/2)
  for(let i=-9;i<9;i++){
   const k=(i+(t*.7%1))*Math.PI/16
   if(k< -Math.PI/2||k>=Math.PI/2)continue
   const u=rad*Math.sin(k),v=rad*Math.sin(k+Math.PI/16)
   c.fillStyle=['#a94314','#e67822','#ffaf23','#ffdc78','#fff8d5'][Math.round(2+1.25*Math.cos(k*4+t*.6)+.74*Math.sin(i*37+j*21))]
   c.fillRect(x+u,y+r*Math.sin(a),Math.max(0,v-u-.8),r*(Math.sin(b)-Math.sin(a))-.8)
  }
 }
 c.restore()
 const q=r*(.14+.24*pulse)
 poly(c,'#fffada',x-r*.52-q,y-r*.46,x-r*.56,y-r*.5,x-r*.52,y-r*.46-q,x-r*.48,y-r*.5,x-r*.52+q,y-r*.46,x-r*.48,y-r*.42,x-r*.52,y-r*.46+q,x-r*.56,y-r*.42)
 // Fila de bailarines y suelo en perspectiva.
 const base=h*.76
 for(let i=0;i<w/(h*.086)+1;i++){
  c.save();c.translate(i*h*.086,base);c.scale(h/400,h/400)
  const sway=Math.sin(t*Math.PI+i*2),head=-70+12*Math.sin(i*14)+5*sway
  c.fillStyle=c.strokeStyle='#170f19';c.lineWidth=7;c.lineCap='round'
  c.beginPath();c.arc(sway*6,head,9+i%4,0,tau);c.fill()
  c.beginPath();c.moveTo(0,0);c.lineTo(sway*6,head+17);c.lineWidth=19;c.stroke()
  c.lineWidth=6
  for(const d of [-1,1]){
   c.beginPath();c.moveTo(sway*6,head+18);c.lineTo(d*18,head+12+9*sway)
   c.lineTo(d*21+9*sway,head+(i+d)%3*16-14);c.stroke()
  }
  c.restore()
 }
 for(let j=0;j<6;j++){
  const z=j*j/36,Z=(j+1)**2/36
  const a=w*(.034+.079*z),b=w*(.034+.079*Z)
  for(let i=-16;i<16;i++){
   const Y=base+z*h*.24,B=base+Z*h*.24
   poly(c,['#46202a','#703121','#904427','#44202c','#2d1920'][(i*17+j*13+300+Math.floor(t))%5],
    w/2+i*a+1,Y,w/2+(i+1)*a-1,Y,w/2+(i+1)*b-1,B-2,w/2+i*b+1,B-2)
  }
 }
 c.restore()
}
export function facade(c,x,y,u,i){
 c.save();c.translate(x,y);c.scale(u/50,u/50)
 if(i%4===0){
  c.fillStyle=c.strokeStyle='#151218';c.lineWidth=2
  for(let j=9;j<100;j+=22){
   c.strokeRect(4,j,38,7)
   for(let k=6;k<42;k+=5)c.fillRect(k,j,1,7)
   c.beginPath();c.moveTo(5,j+16);c.lineTo(40,j+38);c.stroke()
  }
 }else if(i%9===2){
  c.fillStyle='#100e16';c.fillRect(0,-12,50,18)
  c.shadowBlur=6;c.shadowColor=c.fillStyle='#ff5948';c.font='bold 14px monospace';c.textAlign='center'
  c.fillText('CLUB',25,2)
 }
 c.restore()
}
export function train(c,w,h,t){
 const x=w-(t+2)%48*(w+h*1.5)/10
 c.fillStyle="#18141c";c.fillRect(0,h*.58,w,h*.01)
 if(x< -h*1.5)return
 c.save();c.translate(x,h*.58);c.scale(h/400,h/400)

 for(let i=0;i<5;i++){
  c.fillStyle='#514147';c.fillRect(120*i,-21,117,21)
  c.fillStyle='#ffd994';for(let j=0;j<10;j++)c.fillRect(i*120+6+j*11,-17,7,7)
 }
 c.restore()
}
export function street(c,w,h,t){
 c.save();c.fillStyle='#141218';c.fillRect(0,h*.9,w,h*.1)
 for(let i=0;i<3;i++){
  const x=w*((i+.92-t*.028%1+1)%3)/3
  for(let j=0;j<9;j++){
   const a=((j/9+t*.24)%1+1)%1
   c.fillStyle='rgba(232,222,230,'+(.085*(1-a))+')'
   c.beginPath();c.arc(x+Math.sin(a*7+t)*a*18,h*(.92-a*.25),h*(.01+.028*a),0,tau);c.fill()
  }
 }
 const x=(t+1)%24*(w+h*.28)/7-h*.28
 if(x<w){
  c.translate(x,h*.97);c.scale(h/400,h/400)
  c.fillStyle='#e99c14';c.fillRect(0,-22,100,17);c.fillRect(18,-35,56,16);c.fillRect(38,-41,18,6)
  c.fillStyle='#272027';c.fillRect(22,-32,23,10);c.fillRect(49,-32,21,10)
  for(let i=0;i<16;i++)c.fillRect(16+i*4,-20+i%2*4,4,4)
  c.fillStyle='#ff4835';c.fillRect(0,-19,6,6)
  c.fillStyle='#fff3c1';c.fillRect(94,-18,6,6);c.fillRect(40,-40,14,4)
  poly(c,'#ffec9929',100,-18,166,-27,166,6,100,-12)
  for(const u of [18,81])for(const R of [9,4]){
   c.fillStyle=R===9?'#08080d':'#928986';c.beginPath();c.arc(u,-6,R,0,tau);c.fill()
  }
 }
 c.restore()
}
