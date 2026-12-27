import {PI,type V3} from '../../core/geometry.ts'

// Millimetres above top of rail. Each end of Ge 6/6 I is a separate
// power truck in coordinates with the bonnet pointing towards +X.
// Both rods have a constant chord because the crank throws are equal.
// The upper shaft is between the outer and middle driving wheels.
export const wheels=[-9.42,0,9.42],tyre=3.21,throwRadius=1.12
export const shafts:V3[]=[...wheels.map(x=>[x,tyre,0] as V3),[4.432,5.066,0]]
// Limits of the exposed faces at the joint. The snowplough, step and
// motor hood all pivot with the truck, the floor belongs to the cab.
export const cabEnd=21.835,cabFloor=8.26,hoodStart=.1495
export const sillTop=7.9305,apronTop=8.03
export const angleAt=(distance:number,end:number)=>-distance*end/tyre
export const phase=(end:number,side:number)=>side===end?0:PI/2
export function motionAt(angle:number,end:number,side:number){
  const t=angle+phase(end,side)
  return {x:throwRadius*Math.cos(t),y:throwRadius*Math.sin(t)}
}
