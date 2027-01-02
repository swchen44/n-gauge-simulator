import {diff,clamp,smooth,mod,type V3} from '../../core/geometry.ts'
import {lengthOf,toSpeed,type Railway,type Train} from '../../core/operation.ts'
import {marketS,marketCount,river,dockZ} from './tracks.ts'

export const departures:Record<string,number>={
  umbrella:690,firstlight:505,fruitride:900,coconut:645,saltwind:978,boatmail:1012,
  lastmarket:1080,fishdock:384,lanternboat:1135
}
// Retraction is calculated from the physical ends of the current consist,
// including when the controller is reversed or the consist is swapped.
// At an occupied stall the mechanism always wins over a manual command.
export function clearance(t:Train|undefined,s:number){
  if(!t)return 0
  const f=diff(s-t.s,t.route.path.length)*t.dir,half=lengthOf(t.stock)/2
  const speed=toSpeed(t.v,t.stock.scale??150)
  const gap=Math.abs(f)-half
  return 1-smooth(17,f>=0?Math.max(84,speed*4.7+24):62,gap)
}
export type MarketState={folded:Float32Array,locked:boolean,clear:number,trip:number}
const states=new WeakMap<Railway,MarketState>()
export function market(r:Railway){
  let v=states.get(r)
  if(!v){
    v={folded:new Float32Array(marketCount),locked:false,clear:0,trip:0}
    states.set(r,v)
  }
  return v
}
export function syncMarket(r:Railway,dt:number){
  const state=market(r),t=r.trains.get('A')
  let clear=0
  for(let j=0;j<marketCount;j++){
    const safe=clearance(t,marketS(j))
    const goal=state.locked?1:safe
    const old=state.folded[j]
    // Instant safety correction after a teleport. Unfold slowly when clear.
    const folded=dt>0?Math.max(safe,old+clamp(goal-old,-dt*.86,dt*1.14)):goal
    state.folded[j]=folded
    if(folded>.98)clear++
  }
  state.clear=clear
  return state
}
export const ferryPeriod=50
export function crossing(time:number){
  const tick=mod(time,ferryPeriod)
  const going=tick<ferryPeriod/2
  const k=smooth(3,22,mod(tick,25))
  const s=going?k:1-k
  const x=river[0]+55+s*(river[1]-river[0]-110)
  const z=dockZ+19*Math.sin(s*Math.PI)**2
  const pos:V3=[x,-26+.21*Math.sin(time*2.4),z]
  return {pos,yaw:Math.atan(19*Math.PI/(river[1]-river[0]-110)*Math.sin(s*2*Math.PI)),s,going,k}
}
