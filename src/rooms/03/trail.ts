import {lerp,type V3} from '../../core/geometry.ts'
import {stationPose} from './tracks.ts'
import {height} from './veranda.ts'

const y=stationPose('shenmu').y+height
export const forestPath:V3[]=[
 [1392,y,-594.5],[1444,y,-591],[1485,y,-591],[1519,y+3,-574],[1544,y+6,-541],
 [1595,y+11,-520],[1657,y+15,-525],[1708,y+23,-554],[1752,y+25,-563],
 [1801,y+32,-538],[1838,y+39,-491],[1886,y+40,-467]
]
export function nearTrail(x:number,z:number){
  let nearest=1000
  for(let i=1;i<forestPath.length;i++){
    const [a,,b]=forestPath[i-1],[c,,d]=forestPath[i]
    const u=Math.min(1,Math.max(0,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)))
    nearest=Math.min(nearest,Math.hypot(x-lerp(a,c,u),z-lerp(b,d,u)))
  }
  return nearest
}
