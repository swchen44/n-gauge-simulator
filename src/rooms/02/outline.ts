import {clamp,smooth} from '../../core/geometry.ts'
import {width,depth} from './tracks.ts'

// Rounded exhibition front, with a recess between the lobes. Work in the
// same coordinates for the fascia, scenery, water, and the plan view.
export const hx=width/2,hz=depth/2,top=-7.32
export const front=(x:number)=>Math.abs(x)<1040?
  525+172*smooth(175,676,Math.abs(x)):
  213+Math.sqrt(Math.max(0,484**2-(Math.abs(x)-1040)**2))
export const back=(x:number)=>-hz+146-Math.sqrt(Math.max(0,146**2-Math.max(0,Math.abs(x)-hx+146)**2))
export const inside=(x:number,z:number,pad=0)=>Math.abs(x)<=hx-pad&&z>=back(x)+pad&&z<=front(x)-pad
export const bank=(x:number,z:number)=>Math.min(hx-Math.abs(x),z-back(x),front(x)-z)
export const stream=(z:number)=>15+385*smooth(420,81,z)+19*Math.sin((z-40)*.019)+
  6*Math.sin((z+61)*.033)
export const ravine=(x:number,z:number)=>x-stream(z)
export const millRun=(x:number,z:number)=>-.7547*(x+1040)+.6561*(z-223)
export const millCross=(x:number,z:number)=>.6561*(x+1040)+.7547*(z-223)
export const millGully=(x:number,z:number)=>millCross(x,z)-5*Math.sin(millRun(x,z)/27)
export function incision(x:number,z:number){
  // The fascia terminates at the gravel bed. The clear pour intersects
  // both rocky banks, including at the very edge of the model.
  const slot=(w:number)=>1-.31*smooth(27,70,Math.abs(w))-.69*smooth(65,158,Math.abs(w))
  return Math.max(124*slot(ravine(x,z))*smooth(320,408,z),
    83*slot(millGully(x,z))*smooth(156,287,millRun(x,z)))
}
export function slices(step=6){
  const out=[-hx]
  for(let x=-hx;x<hx;){
    const gap=clamp((hx-Math.abs(x))*.31,.06,step)
    x=Math.min(hx,x+gap)
    if(hx-x<.018)x=hx
    out.push(x)
  }
  return out
}
