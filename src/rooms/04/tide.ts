import {clamp,mod,TAU} from '../../core/geometry.ts'
import type {Railway} from '../../core/operation.ts'

// One idealised semidiurnal cycle. Never use this as a local tide prediction.
// Only the vertical profile is exaggerated. The railway stays level.
export const interval=745,low=-44,high=-25
export class Tide{
  auto=true
  phase=.763
  private last?:number
  get level(){return (1-Math.cos(TAU*this.phase))*.5}
  get y(){return low+(high-low)*this.level}
  get flood(){return this.phase<.5}
  get until(){return Math.ceil((this.flood?.5-this.phase:1-this.phase)*interval)}
  setLevel(v:number){
    const up=Math.acos(1-2*clamp(v))/TAU
    this.phase=mod(this.flood?up:1-up,1)
    this.auto=false
  }
  tick(minute:number){
    if(this.last===undefined)this.phase=mod(this.phase+(minute-720)/interval,1)
    else if(this.auto){
      // Use elapsed minutes, including midnight. The next high water
      // occurs about 50 minutes later on the following solar day.
      const elapsed=mod(minute-this.last+720,1440)-720
      this.phase=mod(this.phase+elapsed/interval,1)
    }
    this.last=minute
  }
  seek(key:string|null){
    if(key==='low')this.setLevel(0)
    else if(key==='high')this.setLevel(1)
    else if(key==='auto')this.auto=true
    else if(key!==null&&key.trim()!==''&&Number.isFinite(+key))this.setLevel(+key/100)
  }
}
// Temporary catalogue lighting and water levels must never modify the
// user's tide phase. Expose the flats while pointing to submerged models.
export const exposeFlats=(sku?:string)=>sku==='fr-gull'||sku==='fr-groyne'||sku==='fr-watt'
export function waterline(rail:Railway,inspected?:string){
  return exposeFlats(inspected)?low:tidalState(rail).y
}
const tides=new WeakMap<Railway,Tide>()
export function tidalState(rail:Railway){
  let tide=tides.get(rail)
  if(!tide)tides.set(rail,tide=new Tide())
  return tide
}
