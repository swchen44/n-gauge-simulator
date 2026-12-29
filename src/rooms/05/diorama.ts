import type {Railway} from '../../core/operation.ts'
import {clamp} from '../../core/geometry.ts'

export type Exhibits={
  minute:number
  lift:boolean
  event?:number
  roofOpen:boolean
  ball:number
}
const displays=new WeakMap<Railway,Exhibits>()
export function exhibits(rail:Railway){
  let q=displays.get(rail)
  if(!q){
    q={minute:720,lift:false,roofOpen:false,ball:1}
    displays.set(rail,q)
  }
  return q
}
// The actual ball is raised halfway at 12:55 and to the top at 12:58.
// Only an excursion adds the delayed apparition in the coach window.
export function timeBall(m:number){
  if(m<775||m>=781)return 1
  if(m<778)return 1-.5*clamp((m-775)*8)
  if(m<780)return .5-.5*clamp((m-778)*8)
  return clamp((m-780)*60)**2
}
