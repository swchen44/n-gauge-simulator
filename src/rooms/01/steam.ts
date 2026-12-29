import * as T from 'three'
import { Shop,M,tint } from '../../render/workshop.ts'
import { PI,type V3 } from '../../core/geometry.ts'
import { sample,type Train,type Car } from '../../core/operation.ts'
import type { Vehicle } from '../../core/types.ts'
import { signs,sideOn,faceOn,along,across,rubber,black,seal,brass,aluminium,knuckle,lens,rounded,type Fittings } from './machine.ts'

const boiler=0x262629,soot=0x323130,iron=0x4b4540,steel=0x80796a,red=0xb52a19,green=0x205445
type Assemble=(fn:(g:Shop)=>void,parent?:T.Group)=>T.Group
export function wheel(g:Shop,r:number,tiny:boolean) {
  const rim=(size:number,w:number,z:number,c:number)=>g.shape('turning',0,0,z,size*2,w,size*2,c,M.steel,across)
  rim(.73,12.08,0,seal)
  for(const s of signs){
    // Turned tyre and flange with open spokes and a crescent counterweight.
    for(let i=0;i<28;i++){
      const a=PI*2*i/28,b=PI*2*(i+1)/28
      const p=(t:number,u:number,z:number):V3=>[u*Math.cos(t),u*Math.sin(t),s*z]
      const arc=(lo:number,hi:number,z:number,c:number)=>g.face([p(a,lo,z),p(b,lo,z),p(b,hi,z),p(a,hi,z)],c,M.steel)
      const ring=(r:number,lo:number,hi:number,col:number)=>g.face([p(a,r,lo),p(b,r,lo),p(b,r,hi),p(a,r,hi)],col,M.steel)
      ring(r,4.08,5.72,0xb8b39e)
      ring(r+.34,3.91,4.22,0x9a9582)
      ring(r-.66,4.11,5.81,0x43423d)
      arc(r-.72,r+.34,4.13,0x57564e)
      arc(r-.61,r,5.73,0x57534b)
      arc(r-.19,r,5.75,0xb6af9d)
      if(i>9&&i<18)arc(r*.58,r-.42,5.81,tiny?0xa02f1d:iron)
      if(i%2===0)g.tube(p(a,.52,5.16),p(a,r-.32,5.16),tiny?.33:.46,tiny?0xbf4127:iron,M.zinc)
    }
    rim(1.54,1.31,s*5.39,tiny?red:iron)
    rim(.81,.49,s*6.21,steel)
  }
}
export function valveGear(group:Assemble,parent:T.Group,large:boolean){
  const r=large?5.83:3.49,throwR=large?2.41:1.36
  const centers=large?[-12.12,0,12.12]:[-11.5,11.5]
  const wheels=centers.map(()=>group(g=>wheel(g,r,!large),parent))
  const patches=signs.map(s=>{
    const side=group(g=>{
      const color=large?steel:0xe1c89f
      g.box(0,0,s*6.83,centers.at(-1)!*2+.15,.76,.61,color,M.steel)
      g.box(0,0,s*7.14,centers.at(-1)!*2-.78,.34,.18,large?0x872e22:0xd43418,M.satin)
      for(const x of centers){
        g.cyl(x,0,s*6.87,1.56,1.13,0x9e9885,M.steel,across)
        g.cyl(x,0,s*7.57,.89,.51,0x48433d,M.zinc,across)
        g.cyl(x,0,s*7.87,.46,.19,brass,M.steel,across)
      }
    },parent)
    const length=large?18.44:24.49
    const main=group(g=>{
      g.box(length*.5,0,s*7.8,length,.89,.49,large?0xada899:0xe4bf8c,M.steel)
      g.box(length*.5,0,s*8.07,length-2,.29,.14,large?0x524f49:0xd54423,M.satin)
      for(const x of [0,length])g.cyl(x,0,s*7.92,1.16,.77,steel,M.steel,across)
    },parent)
    const piston=group(g=>{
      g.cyl(2.44,0,s*7.86,.49,5.28,0xb4ad9e,M.steel,along)
      g.box(0,0,s*7.89,1.64,1.26,.92,iron,M.steel)
    },parent)
    return {side,main,piston,s,length}
  })
  return (mm:number,c:Car,t:Train)=>{
    const phase=-mm/r
    for(const [j,x] of centers.entries()){
      const axle=wheels[j]
      // A long rigid chassis needs side play on a sharp model curve.
      // Slide each driver laterally towards its own rail centre.
      const pt=sample(t,c.s+x*t.orientation)
      const dz=-(pt.x-c.pose.x)*Math.sin(c.pose.a)+(pt.z-c.pose.z)*Math.cos(c.pose.a)
      axle.position.set(x,r,dz)
      axle.rotation.z=phase
    }
    for(const q of patches){
      const a=phase+(q.s<0?PI/2:0)
      const sideOffset=wheels[1].position.z*.86
      const dy=Math.sin(a)*throwR,x=throwR*Math.cos(a)
      q.side.position.set(x,r+dy,sideOffset)
      const x0=x+(large?0:-11.5)
      q.main.position.set(x0,r+dy,sideOffset)
      q.main.rotation.z=Math.asin(-dy/q.length)
      q.piston.position.set(x0+Math.sqrt(q.length*q.length-dy*dy),r,sideOffset)
    }
  }
}

function plate(g:Shop,x:number,y:number,z:number,w:number,h:number,angle:V3|number,n:string){
  g.sign(x,y,z,w,h,n,{bg:'#b52a1d',border:'#cba55a',ink:'#ffdc90',font:'Georgia, serif',size:42},angle)
}
function stack(g:Shop,x:number,y:number,d:number,height:number){
  g.shape('turning',x,y+height*.49,0,d,height,d,soot,M.satin)
  g.shape('turning',x,y+height-.17,0,d+.55,.49,d+.55,iron,M.zinc)
  g.shape('turning',x,y+height+.09,0,d-.43,.11,d-.43,0x101012,M.dark)
  g.shape('turning',x,y+.39,0,d+.84,.87,d+.84,soot,M.lacquer)
}
function cab(g:Shop,large:boolean){
  const x=large?-34.62:-13.94,w=large?18.8:13.39,z=large?8.62:7.49
  const color=large?boiler:green,h=large?24.96:21.49,low=large?11.76:7.76
  const number=large?'CT273':'No. 1'
  g.box(x,low,0,w,.9,2*z,color,M.zinc)
  g.box(x,h-1,0,w,.94,2*z,color,M.satin)
  for(const s of signs){
    g.box(x,(low+h-6.8)/2,s*z,w,h-6.8-low,.75,color,M.lacquer)
    for(const u of signs)g.box(x+u*(w*.5-1.29),h-3.95,s*z,2.61,6.53,.61,color,M.zinc)
    g.box(x+1.59,h-3.73,s*z,.65,6.07,.68,color,M.zinc)
    g.box(x,h-3.91,s*(z-.16),w-3.64,5.89,.14,0x2a3939,M.glass)
    g.tube([x-w*.49,h-6.91,s*(z+.41)],[x+w*.49,h-6.91,s*(z+.41)],.26,steel,M.steel)
    plate(g,x+1.17,h-9.02,s*(z+.42),5.53,1.79,sideOn(s),number)
    const u=x+s*(w*.5-.24)
    g.box(u,low+2.93,0,.73,5.79,z*1.91,color,M.zinc)
    g.box(u,h-3.5,0,.59,6.55,6.35,color,M.zinc)
    for(const q of signs){
      g.box(u,h-3.93,q*(z-2.93),.23,5.69,4.73,0x182727,M.glass)
      g.box(u,h-3.42,q*(z-.59),.72,6.28,1.04,color,M.zinc)
    }
    g.box(x+3.15,low+1.43,s*4.91,4.73,2.57,2.12,0x6f5241,M.wood)
    g.box(x+w*.5-1.57,low+4.13,s*3.61,2.22,1.82,4.13,0x4c4944,M.interior)
    g.cyl(x+w*.5-2.81,low+4.23,s*3.64,1.11,.81,0xe8e0ce,M.satin,along)
    for(let i=0;i<4;i++)g.box(x-w*.5+1.77,low-1.73-i*1.91,s*(z-.91),3.32,.44,1.62,steel,M.steel)
    for(const v of [0,3.52])g.tube([x-w*.5+v,4.3,s*z],[x-w*.5+v,low+.34,s*z],.31,soot,M.zinc)
  }
  for(let i=-10;i<10;i++){
    const a=(j:number,k:number):V3=>[x+k*(w/2+.77),h+.87-.0133*j*j,j*(z+.6)*.1]
    g.face([a(i,-1),a(i,1),a(i+1,1),a(i+1,-1)],soot,M.satin)
    for(const q of signs)g.tube(a(i,q),a(i+1,q),.33,iron,M.steel)
  }
  g.box(x-2.23,h+.93,0,4.77,.64,5.03,iron,M.zinc)
  g.box(x-2.23,h+1.31,0,5.03,.33,5.46,soot,M.zinc)
}

export function steam(g:Shop,v:Vehicle,f:Fittings){
  const large=v.shell==='pacific',end=v.length/2-2.8
  const y=large?17.99:13.17,r=large?6.32:4.64,front=large?36.46:18.78,
    length=large?61.58:26.08,color=large?boiler:green,z=large?8.71:7.47
  const run=large?12.14:8.21
  cab(g,large)
  const railEnd=large?29.52:end,bearerEnd=large?34.15:end
  g.box((bearerEnd-end)*.5,run-1.11,0,bearerEnd+end-.59,2.81,5.93,0x1b1b1e,M.dark)
  g.box((railEnd-end)*.5,run,0,railEnd+end,large?.48:.82,z*2,large?iron:red,M.zinc)
  g.shape('turning',front-length*.5,y,0,r*2,length,r*2,color,M.lacquer,along)
  for(let x=front-1.61;x>front-length+1.14;x-=large?8.74:6.84){
    g.shape('turning',x,y,0,r*2+.22,.57,r*2+.22,large?0x3c3935:brass,M.steel,along)
  }
  for(const q of signs){
    g.tube([-end,run+.2,q*z],[large?29:end,run+.2,q*z],.28,large?aluminium:brass,M.steel)
    const rod=large?26.87:16.91
    g.cyl(rod,large?6.51:4.77,q*6.82,large?5.22:3.16,large?8.11:5.13,soot,M.zinc,along)
    g.cyl(rod,large?9.56:7.03,q*6.86,2.27,large?7.81:4.04,iron,M.zinc,along)
    g.cyl(rod+(large?4.12:2.61),large?6.51:4.77,q*6.82,large?4.55:3,.5,0x383735,M.steel,along)
    g.tube([front-4,y+.51,q*(r+.39)],[front-length,y+.51,q*(r+.39)],.26,large?steel:brass,M.steel)
    for(let k=0;k<5;k++){
      const x=front-5.34-k*length*.2
      g.cyl(x,y+.51,q*(r+.47),.33,1.23,iron,M.steel,across)
    }
    if(large){
      // Smoke deflector with the step in the white edge of the footplate.
      const outline:V3[]=[[24,12.13,q*8.66],[24,23.3,q*8.66],[33.42,23.1,q*8.66],
        [37.17,21.36,q*8.66],[37.29,7.84,q*8.66],[32.94,7.84,q*8.66],[29.6,12.13,q*8.66]]
      g.face(outline.slice(0,5).concat([outline[6]]),0x2d2c2d,M.satin)
      g.face(outline.slice(4,7),0x302e2d,M.satin)
      for(let i=1;i<7;i++)g.tube(outline[i-1],outline[i],i<5?.24:.39,i<5?iron:aluminium,M.steel)
      g.tube(outline[5],[end,7.84,q*8.66],.38,aluminium,M.steel)
      g.beam(outline[5],outline[6],.46,iron,M.zinc,.64)
      g.box(33.33,9.61,q*4.48,2.78,4.47,.69,soot,M.zinc)
      g.tube([32.86,11.26,q*4.48],[37.13,8.02,q*4.48],.44,iron,M.steel)
      g.tube([37.02,8.16,q*6.49],[37.02,12.19,q*6.49],.24,steel,M.steel)
      g.tube([37.02,12.19,q*6.49],[43.43,11.32,q*6.49],.255,iron,M.steel)
      g.tube([43.43,11.32,q*6.49],[43.43,7.89,q*6.49],.26,steel,M.steel)
      g.tube([42.18,8.38,q*5.09],[42.18,10.42,q*5.09],.17,steel,M.steel)
      g.tube([18.29,7.42,q*7.82],[11.08,10.54,q*7.82],.34,steel,M.steel)
      for(let j=0;j<=11;j++)g.cyl(24.59+j,22.31-q*.05,q*8.71,.18,.14,iron,M.steel,across)
      for(const h of [13.38,14.94,16.53]){
        g.tube([-26,h,q*(r+.66)],[14.63,h,q*(r+.66)],.56,0x514b40,M.steel)
        g.tube([14.63,h,q*(r+.66)],[18.15,h+2.17,q*r],.53,iron,M.steel)
      }
      g.cyl(-13.59,14.94,q*7.7,2.22,14.91,soot,M.satin,along)
      g.tube([14.39,3.22,q*8.36],[23.73,3.22,q*8.36],.37,steel,M.steel)
    }
  }
  stack(g,front-(large?6.97:4.51),y+r-.68,large?3.86:3.13,large?5.76:6.19)
  if(large){
    g.box(3.21,23.64,0,16.77,3.07,6.18,boiler,M.lacquer)
    g.oval(3.15,25.22,0,17.85,5.05,6.44,0x353435,M.lacquer)
    for(const u of [-14.23,-10.74]){
      g.cyl(u,25.14,0,1.13,2.86,iron,M.steel)
      g.cyl(u,26.81,0,1.31,.72,brass,M.steel)
    }
    g.tube([-23,25.94,1.68],[-22.77,28.02,1.68],.73,brass,M.steel)
    g.box(end-5.62,7.61,0,11.59,.59,17.47,0x323234,M.zinc)
    g.box(32.27,9.88,0,5.44,4.46,7.33,black,M.satin)
    // Horizontal feedwater heater between the deflectors.
    g.cyl(39.53,9.86,0,3.57,11.17,soot,M.satin,across)
    g.tube([42.18,10.42,-5.09],[42.18,10.42,5.09],.17,steel,M.steel)
    for(const s of signs){
      for(const hz of [2.39,5.46])g.cyl(39.53,9.86,s*hz,3.81,.39,iron,M.steel,across)
      g.cyl(39.53,9.86,s*5.68,2.98,.36,black,M.zinc,across)
      g.tube([38.89,9.77,s*5.77],[35.06,7.77,s*5.76],.68,iron,M.zinc)
    }
  }else{
    stack(g,1.68,y+r-.5,3.94,3.57)
    g.cyl(-4.22,18.29,0,1.36,2.11,brass,M.steel)
  }
  g.cyl(front+.15,y,0,1.97*r,.48,black,M.satin,along)
  g.cyl(front+.43,y,0,r*1.77,.32,iron,M.zinc,along)
  g.oval(front+.64,y,0,.92,r*1.58,r*1.58,soot,M.lacquer)
  for(let j=0;j<16;j++){
    const a=j*PI/8
    g.cyl(front+.66,y+Math.sin(a)*r*.88,Math.cos(a)*r*.88,.31,.42,steel,M.steel,along)
  }
  g.cyl(front+1.1,y-.31,0,1,.73,iron,M.steel,along)
  for(let j=0;j<6;j++){
    const a=(k:number):V3=>[front+1.48,y-.31+1.31*Math.sin(k*PI/3),1.31*Math.cos(k*PI/3)]
    g.tube(a(j),a(j+1),.22,steel,M.steel)
    if(j%2===0)g.tube(a(j),a(j+3),.16,iron,M.steel)
  }
  plate(g,front+1.27,y+r*.54,0,large?6.68:3.67,large?2.07:1.43,faceOn,large?'CT273':'1')
  g.cyl(front+.31,y+r+.6,0,2.89,3.22,soot,M.satin,along)
  lens(g,f.front,front+1.99,y+r+.61,0,1.82)
  g.box(end-.48,6.72,0,1.14,2.01,z*2,large?iron:red,M.zinc)
  for(const q of signs){
    lens(g,f.front,end+.14,6.85,q*6.55,.74,.74,'tail')
    g.tube([end+.09,6.31,q*7.1],[end-.24,2.11,q*6.94],.61,soot,M.steel)
    g.cyl(end+.25,6.89,q*4.57,.48,.36,steel,M.zinc,along)
  }
  knuckle(g,end-.85)
}

export function tender(g:Shop,v:Vehicle,f:Fittings){
  const e=v.length*.5-2.8
  g.box(0,7.06,0,e*2,2.38,16.9,iron,M.zinc)
  g.box(0,12.25,0,e*2-1.11,9.34,17.21,soot,M.lacquer)
  g.box(3.56,17.52,0,33.97,1.61,16.93,black,M.dark)
  for(const s of signs){
    const z=s*8.64
    const profile:V3[]=[[-e+.59,8.71,z],[e-.38,8.71,z],[e-.38,22.33,z],[15.61,22.33,z],
      [13.32,20.71,z],[-13.68,20.71,z],[-16.44,16.89,z],[-e+.59,16.89,z]]
    g.face(profile,0x27282a,M.lacquer)
    for(let i=1;i<profile.length;i++)g.tube(profile[i-1],profile[i],.32,iron,M.satin)
    for(let j=-20;j<21;j+=1.12){
      for(const h of [8.06,16.17])g.cyl(j,h,s*8.69,.16,.13,0x48423b,M.steel,across)
    }
    g.tube([e-.19,7.4,z],[e-.19,22.45,z],.28,steel,M.steel)
  }
  const frac=(n:number)=>.5+.5*Math.sin(n*85.13+1.366)*Math.cos(n*58.19+.58)
  for(let j=0;j<163;j++){
    const x=j%16-7.5,z=Math.floor(j/16)-5
    if(j>159)continue
    g.shape('chip',x*2.09+3.68,19.73+frac(j)*1.66-z*z*.069,1.49*z+.13,
      1.54+2.54*frac(j),1.19+1.87*frac(j+6),2.11,tint(0x37363a,.48+.57*frac(j+2)),M.satin,j*1.7)
  }
  g.box(-18.98,16.98,0,4.31,.74,12.49,0x3a3a3a,M.zinc)
  g.at([0,0,0],PI,()=>{
    plate(g,e-.49,14.33,0,6.19,1.71,faceOn,'CT273')
    lens(g,f.back,e,18.03,0,1.45)
    for(const q of signs)lens(g,f.back,e-.39,10.08,6.23*q,1.41,1.41,'tail')
    for(const z of [3.69,6.64])g.tube([e,8.07,z],[e,18.69,z],.26,iron,M.steel)
    for(let i=0;i<7;i++)g.tube([e,8.71+i*1.57,3.69],[e,8.71+i*1.57,6.64],.23,iron,M.steel)
  })
}
