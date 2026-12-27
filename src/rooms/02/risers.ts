import {mod,offset,type Pose,type V3} from '../../core/geometry.ts'
import type {Circuit} from '../../core/types.ts'

// Datum for every post is the TOP of the bottom sheet. The other end
// follows the underside of the poplar sub-roadbed, including on grades.
export const bedTop=7.36,bedThick=4,bedWidth=30,bedBottom=bedTop+bedThick
export const panelStock={sku:'5190648',width:2440,height:1220}
export const sole=-240,cap=12,shoe=14,thick=18,leg=22
export type Riser={
  id:string,line:Circuit,s:number,rail:Pose,yaw:number,feet:V3[],offsets:number[],
  left:number,right:number,top:number,post:number,area:number
}

export function makeRiser(id:string,line:Circuit,s:number,skew:number,offsets:number[]):Riser{
  const rail=line.path.at(s),yaw=rail.a+skew
  const top=rail.y-bedBottom,post=top-sole-shoe-cap
  const left=Math.min(0,...offsets)-14,right=Math.max(0,...offsets)+14
  const feet=offsets.map((d):V3=>{
    const [x,,z]=offset({...rail,a:yaw},0,0,d)
    return [x,sole,z]
  })
  const area=((right-left)*cap+offsets.length*(post*leg+shoe*34))*1.12/1e6
  return {id,line,s:mod(s,line.path.length),rail,yaw,feet,offsets,left,right,top,post,area}
}

// Store chainage and offsets only. Each support still takes its bearing
// and height directly from the track, even after a change to a grade.
export const record=(r:Riser)=>[Number(r.s.toFixed(6)),Number((r.yaw-r.rail.a).toFixed(4)),...r.offsets]
export const planOf=(all:Riser[])=>Object.fromEntries(all.map(r=>[r.id,record(r)]))
