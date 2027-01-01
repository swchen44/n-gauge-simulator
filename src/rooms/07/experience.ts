import {lengthOf,type Railway} from '../../core/operation.ts'
import {mod} from '../../core/geometry.ts'
import {oreId,type Wagons} from './stock.ts'
import {mountain} from './tracks.ts'

export function changeRake(r:Railway,n:Wagons){
  const line=r.trains.get('B')
  if(!line||line.stock.vehicles?.[0]?.shell!=='of-iore')return false
  const stock=r.model(oreId(n))
  if(line.stock===stock||!stock)return false
  // The leading pantograph must not jump when wagons are added behind it.
  // A replacement object lets Fleet release all old picks and GPU buffers.
  const s=mod(line.s+line.orientation*(lengthOf(line.stock)-lengthOf(stock))*.5,line.route.path.length)
  r.trains.set('B',{...line,s,stock,entry:undefined,chosenCar:Math.min(line.chosenCar,1)})
  return true
}
export function atKatterat(r:Railway){
  const a=r.trains.get('A')
  return !!(a?.stock.vehicles?.[0]?.shell==='of-cab'&&!a.v&&Math.abs(a.s-mountain)<2)
}
export const departures:Record<string,number>={
  aurora:1165,firelight:1190,fjordmeet:1053,snowcab:1121,oreport:563,malmbanan:882,midnightsun:15,polarblue:1109
}
