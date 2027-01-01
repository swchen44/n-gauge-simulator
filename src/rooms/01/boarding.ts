import type { Stock, ViewSeat } from '../../core/types.ts'
import type { CabinSpace } from '../../core/passenger.ts'
import { coachPlan } from './windows.ts'
import { finish } from './liveries.ts'
import { headLength,endLength } from './cabs.ts'

export function localSaloon(m:Stock,i:number){
  const local=m.id==='313',front=i===0,end=i===m.lengths.length-1,ext=m.lengths[i]/2-2.8
  const x0=-ext+(end?endLength:0),x1=ext-(front?(local?endLength:headLength):0)
  return {x0,x1,local,front,end,ext,scale:local?.986:.878}
}

export function cabinSpace(m:Stock,w:ViewSeat):CabinSpace{
  const v=m.vehicles?.[w.car]
  if(!v){
    const {x0,x1,scale,local}=localSaloon(m,w.car)
    const high=7.44+(21.4-7.44)*scale-.83
    return {minX:x0+3,maxX:x1-3,halfWidth:m.width*.5-2.1,
      high,standing:Math.min(18.9,high-.45),aisle:1.24,crew:false,
      row:{back:local?.5:1.63,ahead:local?4.68:2.82,shelf:{z:5.45,y:7.44+(20.46-7.44)*scale-.42}}}
  }
  if(v.shell==='laeks'){
    return {minX:w.x-1,maxX:w.x+1.9,halfWidth:4.14,standing:w.y,high:w.y+.76,aisle:4.14,crew:true}
  }
  const halfWidth=Math.max(w.z,v.width*.5-2.1)
  if(!v.seat){
    // A locomotive crew cab is much shorter than the vehicle.
    return {minX:w.x-1.12,maxX:w.x+2.3,halfWidth,standing:w.y,high:w.y+1.33,aisle:halfWidth,crew:true}
  }
  if(v.saloon){
    const {minX,maxX,high,aisle}=v.saloon
    return {minX,maxX,halfWidth,standing:v.saloon.standing??Math.min(high-.57,19.02),high,aisle,crew:false,well:v.saloon.well,
      row:{back:v.saloon.back,ahead:v.saloon.ahead,low:v.saloon.low??15.27,shelf:v.saloon.shelf}}
  }
  const {lo,hi}=coachPlan(v),style=finish(v)
  const high=Math.min(21.92,style.shoulder-.02)-1.36
  const bench=style.double&&v.shell!=='taiwan'
  const lounge=v.shell==='sea'||v.shell==='mist'
  const aisle=bench?3.07:v.shell==='kiso'?1.1:1.24
  const row=bench?{back:5.6,ahead:5.6,low:15.22,shelf:{z:3.87,y:17.62}}
    :lounge?{back:1.59,ahead:3.88,low:16.13}:{back:.81,ahead:4.23}
  return {minX:lo+1.7,maxX:hi-1.7,halfWidth,standing:Math.min(high-.47,18.98),high,aisle,crew:false,row}
}
