import {clamp,lerp,smooth,TAU} from '../../core/geometry.ts'
import {millRun} from './outline.ts'

// Mill, wheel and apron use one site datum. The wheel turns about Z.
// The top of the wheel follows the fall of the headrace, left to right.
export const millX=-1224,millZ=224,axle=19.8,wheelZ=42,rim=22.4
export const rpm=4,phase=(seconds:number)=>-TAU*((seconds*rpm/60)%1)
export const well=millZ+wheelZ,level=-13.65
export const millWater=(t:number)=>-80+69*smooth(316,114,t)
export const raceX=(z:number)=>millX+16.5+3.2*smooth(well+18,well+40,z)
export const raceY=(x:number,z:number)=>lerp(level,millWater(millRun(x,z))-1.72,smooth(well+8,well+44,z))
export const raceHalf=(z:number)=>6.5+3.06*smooth(well+22,well+41,z)
export function wheelPit(x:number,z:number,y:number){
  if(x<millX-37||x>millX+38||z<well-16||z>well+52)return y
  // The outer boundary is feathered across a 5.1 mm scenery mesh. A
  // squared stone curb closes that cut against the edge of the clear pour.
  const opening=Math.max(Math.abs(x-millX)-24.2,Math.abs(z-well)-7.3)
  const sluice=Math.max(Math.abs(x-raceX(z))-raceHalf(z),well-z,z-well-44)
  const amount=clamp(1-smooth(0,7,Math.min(opening,sluice)))
  return lerp(y,Math.min(y,raceY(x,z)-7.7),amount)
}
