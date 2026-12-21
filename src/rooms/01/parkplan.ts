import {lerp,smooth} from '../../core/geometry.ts'

// Compacted footpath on the visitor side of the layout. A graded approach
// meets the pavement 127 mm past the southern crossing slab. The two small
// level pads, like the road decks in town, are cut into the hillside.
export const pathStart=-1031.41
export const pathEnd=735
export const historic=513
export const rest=-383
export const trailWidth=13.4
export function pathZ(x:number){
  const u=smooth(pathStart,-856,x)
  const curve=14.33*Math.sin(x/111)+4.91*Math.sin(x/57)
  const bend=curve*(1-smooth(-475,-436,x)+smooth(-328,-258,x))*(1-smooth(338,431,x))
  return 1147.56+u*bend+122*smooth(580,761,x)
}
export function pathY(x:number){
  return -3.548+smooth(pathStart,-792,x)*4.09+smooth(-238,41,x)*1.83+
    1.31*Math.sin((x+792)/126)*smooth(-792,-541,x)*(1-smooth(-511,-453,x))+
    2.211*Math.sin(x/121)*smooth(-313,-125,x)*(1-smooth(236,411,x))
}
export function grade(x:number,z:number,h:number){
  if(z<1050||x>791||x< -1140)return h
  const road=1-smooth(27.7,46,Math.abs(x+1054))
  h=lerp(h,-7.3,road)
  const dz=z-pathZ(x)
  const width=smooth(687,772,x)*9+15.2
  const path=(1-smooth(width,width+27,Math.abs(dz)))*smooth(-1063,-1033,x)*(1-smooth(755,777,x))
  const flat=(center:number,w:number)=>(1-smooth(w,w+21,Math.abs(x-center)))*(1-smooth(25,45,Math.abs(dz-14)))
  return lerp(h,pathY(x)-.53,Math.max(path,flat(rest,47),flat(historic,72)))
}
export function parkClear(x:number,z:number,extra=0){
  if(x<pathStart-1-extra||x>pathEnd+12+extra)return true
  const dz=z-pathZ(x)
  if(Math.abs(dz)<trailWidth*.5+extra)return false
  if(Math.abs(dz-15)<21+extra && (Math.abs(x-rest)<43+extra||Math.abs(x-historic)<66+extra))return false
  return true
}
