import {snout,axle,coupling,centreBody} from './ge415.ts'
import {angleAt,shafts,motionAt} from './jacks.ts'
import {PI} from '../../core/geometry.ts'
import type {Car,Train} from '../../core/operation.ts'
import {Shop} from '../../render/workshop.ts'
import {signs as sides,bulbs,type Bulb} from '../01/machine.ts'
import {type MakeGroup} from '../01/rolling.ts'

const halfBase=23
export function articulated(group:MakeGroup){
  const trucks=sides.map(d=>{
    const bank:Bulb[]=[]
    const nose=group(g=>snout(g,bank))
    const head=group(g=>bulbs(g,bank,true),nose),tail=group(g=>bulbs(g,bank,false),nose)
    const wheels=shafts.map((_,j)=>group(g=>axle(g,d,j),nose))
    const rods=sides.map(s=>group(g=>coupling(g,s),nose))
    return {nose,d,head,tail,wheels,rods}
  })
  return (distance:number,c:Car,t:Train)=>{
    for(const {d,nose,head,tail,wheels,rods} of trucks){
      const p=c.bogies[d===1?0:1],angle=angleAt(distance,d)
      nose.position.set(p.x,p.y,p.z)
      nose.rotation.set(0,-p.a+(d===1?0:PI),d*(p.incline??0),'YZX')
      const leading=d*t.orientation===t.dir
      head.visible=t.headlights&&leading&&d>0
      tail.visible=t.headlights&&!leading&&d>0
      for(const [j,pin] of shafts.entries()){
        wheels[j].position.set(...pin)
        wheels[j].rotation.z=angle
      }
      for(const [j,s] of sides.entries()){
        const pin=motionAt(angle,d,s)
        rods[j].position.set(pin.x,pin.y,0)
      }
    }
  }
}

export function parkedEngine(g:Shop){
  centreBody(g)
  for(const s of sides)g.at([s*halfBase,0,0],s===1?0:PI,()=>{
    snout(g,[])
    for(const [j,pin] of shafts.entries())g.at(pin,0,()=>axle(g,s,j))
    for(const d of sides){
      const pin=motionAt(0,s,d)
      g.at([pin.x,pin.y,0],0,()=>coupling(g,d))
    }
  })
}
