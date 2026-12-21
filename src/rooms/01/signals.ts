import * as T from 'three'
import { PI,offset,smooth,type V3 } from '../../core/geometry.ts'
import type { Aspect,Railway,Crossing } from '../../core/operation.ts'
import type { Circuit } from '../../core/types.ts'
import { Stage } from '../../render/stage.ts'
import { Shop,M,type Item } from '../../render/workshop.ts'
import type { Update } from '../../render/rails.ts'
import { sides,fence } from './joinery.ts'
import { car,person } from './life.ts'
import { Nursery } from './planting.ts'
import { median,front,town } from './tracks.ts'

const black=0x292b2a,yellow=0xf1b838,steel=0x858479
function rig(stage:Stage,item:Item,p:V3,yaw:number,draw:(g:Shop)=>void) {
  const group=new T.Group(),g=new Shop(stage.catalog,stage.materials,group,0,item)
  stage.moving.add(group)
  group.position.set(...p);group.rotation.order='YXZ';group.rotation.y=-yaw
  draw(g)
  g.finish()
  return group
}
function signal(stage:Stage,g:Shop,c:Circuit,s:number,dir:number,side:number,updates:Update[]) {
  const p=c.path.at(s)
  const origin=offset(p,0,-7.3,side*17.26),yaw=p.a+PI*dir/2
  const item=g.kit('2185',origin,[5.93,44,5.82],()=>{
    g.box(0,1.72,0,5.54,3.41,5.58,0x868071,M.concrete)
    g.cyl(0,18,0,1.28,34.17,steel,M.zinc)
    for(const q of sides)g.cyl(q*1.21,17,-1.81,.34,31.5,steel,M.zinc)
    for(let j=0;j<18;j++)g.box(0,3.4+j*1.65,-1.85,2.72,.25,.31,steel,M.zinc)
    g.box(0,36.4,0,5.84,9.62,1.41,black,M.dark)
    for(const q of sides){
      g.cyl(0,36.44+4.66*q,0,5.85,1.4,black,M.dark,[PI/2,0,0])
      g.box(q*2.52,29.6,0,.54,1.21,6.03,steel,M.zinc)
    }
    g.box(0,29.71,-.27,5.57,.58,5.52,steel,M.zinc)
    for(let i=0;i<3;i++) {
      const y=32.51+3.82*i
      g.cyl(0,y,1.15,3.43,1.47,0x373732,M.dark,[PI/2,0,0])
      g.cyl(0,y,1.97,2.77,.25,0x1b2020,M.window,[PI/2,0,0])
      g.box(0,y+1.42,2.38,3.14,.34,2.53,black,M.dark,[.24,0,0])
    }
    g.sign(0,24.05,.79,3.78,5.9,dir>0?'上出':'下出',{bg:'#282829',ink:'#eee8db',vertical:true})
  },yaw)
  const lamps=([['red',0xff3516],['green',0x3fe6b8],['yellow',0xffbb24]] as [Aspect,number][]).map(([name,col],i)=>{
    const lamp=rig(stage,item,origin,yaw,k=>{
      k.cyl(0,32.51+3.82*i,2.15,2.42,.34,col,M.lamp,[PI/2,0,0])
      k.shape('plane',0,32.51+3.82*i,2.51,12.5,12.5,1,col,M.sprite)
    })
    return {name,lamp}
  })
  updates.push(rail=>{
    const aspect=rail.aspect(c,s,dir)
    for(const l of lamps)l.lamp.visible=l.name===aspect
  })
}
function gate(stage:Stage,g:Shop,f:Crossing,side:number,updates:Update[]) {
  const yaw=side>0?0:PI
  const origin:V3=[f.x-23.74*side,-.36,median+side*64.44]
  const part=g.kit('324522',origin,[60,35,10],()=>{
    g.box(0,-.49,0,8.26,1.47,9.11,0x938c77,M.concrete)
    g.box(0,3.31,0,4.57,6.62,5.21,0x5c574f,M.zinc)
    g.box(0,6.31,.14,4.36,2.61,4.95,yellow)
    g.cyl(-2.68,14.01,-1.04,1.56,28,black)
    for(let i=0;i<5;i++)g.cyl(-2.68,9.74+i*3.69,-1.04,1.61,1.85,yellow)
    for(const s of sides){
      const x=-2.68+2.21*s
      g.box(-2.68,28.6,-1.04,11.88,1.81,.71,yellow,M.paint,[0,0,.84*s])
      for(const k of sides)g.box(-2.68+2.43*k,28.6+2.71*k*s,-1.04,.91,1.84,.77,black,M.paint,[0,0,.84*s])
      g.cyl(x,20.2,.26,4.13,2.05,black,M.dark,[PI/2,0,0])
      g.cyl(x,20.2,1.3,3.42,.21,0x481b16,M.dark,[PI/2,0,0])
      g.box(x,22.07,.91,3.66,.38,2.74,black,M.dark,[.13,0,0])
    }
    g.box(-2.68,15.7,-.1,8.99,3.41,.81,black,M.dark)
    g.sign(-2.68,15.7,.4,8.36,2.86,'←　→',{bg:'#201e1a',ink:'#c4783c'})
    g.box(-5.64,10.9,.16,2.94,4.3,2.49,0xf3c31c)
    g.cyl(-5.64,10.9,1.41,1.21,.56,0xc53925,M.paint,[PI/2,0,0])
    g.sign(-5.64,8,1.44,3.16,1.91,'非常',{size:32,bg:'#aa2019',ink:'#f5e3c2'})
  },yaw)
  const arm=rig(stage,part,[origin[0],origin[1]+5.47,origin[2]+2.84*side],yaw,k=>{
    for(let i=0;i<15;i++)k.box(1.55+i*3.07,0,0,3.11,.88,.76,i%2===1?black:yellow)
    k.cyl(0,0,0,3.25,1.21,0x706759,M.steel,[PI/2,0,0])
    for(let j=0;j<3;j++)k.box(10+j*13,-.24,0,.47,2.49,.61,0xd54522)
  })
  const lamps=sides.map(s=>rig(stage,part,origin,yaw,k=>{
    const x=-2.68+2.21*s
    k.cyl(x,20.2,1.57,3.09,.36,0xfa3416,M.lamp,[PI/2,0,0])
    k.shape('plane',x,20.2,1.88,12,12,1,0xff4226,M.sprite)
  }))
  updates.push(rail=>{
    arm.rotation.z=(1.5-smooth(0,1,f.gate)*1.5)
    lamps.forEach((l,i)=>l.visible=f.alarm && Math.floor(rail.time*3.22)%2===i)
  })
}
function crossing(stage:Stage,g:Shop,n:Nursery,f:Crossing,updates:Update[]){
  const x=f.x
  // Fit an infill panel at the 66 mm double-track pitch. The 20-026 slabs
  // are integral track sections. The barrier arms are a scenic conversion.
  const deck=g.kit('road',[x,0,median],[45.97,16,399.76],()=>{
    const a=front-median+13.57
    g.box(0,-3.8,0,37,6.94,38.98,0x8b867a,M.asphalt)
    for(const q of sides){
      g.box(q*15.23,-.27,0,.57,.09,38.92,0xe6dcc7)
      g.at([0,0,q*a],q>0?0:PI,()=>{
        const length=q>0?222:84.54
        const end=q>0?-6.98:2.005,ang=Math.atan2(-end-.29,length)
        const d=Math.hypot(length,end+.29)
        g.at([0,-.29,0],[ang,0,0],()=>{
          g.box(0,-4.76,d/2,37,9.52,d,0x736e67,M.asphalt)
          for(const k of sides){
            g.box(k*15.27,.052,d/2,.67,.102,d,0xe8e1d2)
            g.box(k*20.48,-3.48,d/2,4.22,8.12,d,0xa9997c,M.concrete)
            if(q===1&&k===1){
              for(const [lo,hi] of [[0,118],[136,d]])fence(g,k*22.46,.5,(lo+hi)/2,hi-lo,5.4,0xc0bfc1,PI/2,8)
            }else fence(g,k*22.46,.5,d/2,d,5.4,0xc0bfc1,PI/2,8)
          }
          g.box(-7.51,.063,28.6,13.61,.12,1.32,0xf8e6c8)
          for(let j=0;j<d-43;j+=18)g.box(0,.08,43+j,.7,.1,9.33,0xda9450)
        })
      })
    }
  },0,.018)
  deck.pos[2]+=(222-84.54)/2
  for(const q of sides)gate(stage,g,f,q,updates)
  g.at([x-7.45,-1.952,front+69],[.03012,0,0],()=>car(g,[0,0,0],-PI/2,0x457281))
  person(g,[x-20.28,-.83,front+52.8],2.91,'wait')
  for(const s of sides) {
    n.tree(x+51*s,-7.3,front+91,54,false,true)
    for(let k=0;k<6;k++)if(s<0||k>2)n.bush(x+32.63*s,-7.3,front+110+14.2*k,15,11)
  }
}
export function buildSignals(stage:Stage,g:Shop,n:Nursery,rail:Railway,updates:Update[]){
  for(const f of rail.crossings)crossing(stage,g,n,f,updates)
  for(const c of rail.layout.circuits) {
    for(const d of sides){
      signal(stage,g,c,c.stop.s+d*(c.id==='C'?278:733),d,c.id==='B'?-1:1,updates)
      if(c.id!=='C')signal(stage,g,c,c.stop.s+d*1287,-d,c.id==='B'?-1:1,updates)
    }
  }
}
