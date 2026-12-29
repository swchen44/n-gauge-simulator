import {clamp,diff,lerp,smooth,type V3} from '../../core/geometry.ts'
import {world} from './tracks.ts'

export type LondonPath='square'|'street'|'college'
type Tour={points:V3[],time:number,focus:V3}
const routes:Record<LondonPath,Tour>={
  square:{time:23,points:[[866,1.4,1965],[1048,1.4,1964],[1185,1.4,1966],[1228,1.4,1957],
    [1239,1.6,1944],[1239,67.2,1839.8]],focus:[1239,92,1835]},
  street:{time:33,points:[[2105,1.14,1964],[2105,1.14,1762],[2105,1.14,1638],
    [2104,1.14,1415],[2105,1.14,1217],[2105,1.14,1091]],focus:[1794,227,707]},
  college:{time:21,points:[[4080,71.18,1609],[4132,71.18,1599],[4164,71.18,1574],
    [4166,71.42,1554],[4166,132.2,1336],[4151,132.2,1304],[4151,132.2,1210],
    [4131,132.2,1162]],focus:[4004,221,1133]}
}
export const londonView={square:'square',street:'yard',college:'cloister'} as const

export class LondonWalk {
  kind:LondonPath
  private legs:{a:V3,b:V3,len:number,start:number}[]=[]
  length=0
  get duration(){return routes[this.kind].time}
  constructor(kind:LondonPath){
    this.kind=kind
    const p=routes[kind].points
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
      this.legs.push({a,b,start:this.length,len})
      this.length+=len
    }
  }
  at(s:number):V3{
    const l=this.legs.find(q=>s<=q.start+q.len)??this.legs.at(-1)!
    return l.a.map((v,i)=>lerp(v,l.b[i],clamp((s-l.start)/l.len))) as V3
  }
  frame(progress:number,yaw=0,tilt=0){
    const u=clamp(progress),s=this.length*u
    const [x,y,z]=this.at(s),a=this.at(s-15),b=this.at(s+32)
    const eye=world(x,y+11.7,z),last=routes[this.kind].focus
    const course=Math.atan2(b[2]-a[2],b[0]-a[0])
    const square=this.kind==='square',college=this.kind==='college'
    const finish=smooth(.75,1,u)
    const turn=square?.48+.52*smooth(.44,.8,u):finish
    const aim=Math.atan2(last[2]-z,last[0]-x)
    // Take in the fanlight, then turn back over the square at the landing.
    const landing=square?smooth(.872,.993,u):0
    const bearing=course+diff(aim-course)*turn+yaw+landing*2.89
    const h=square?.22+.22*smooth(.29,.61,u)-landing*.73:college?.24+.31*finish:
      .045+.28*Math.exp(-((u-.293)**2)/.009)+.31*finish
    const angle=clamp(h+tilt,-1.37,1.42)
    const range=72,reach=range*Math.cos(angle)
    const target:V3=[eye[0]+Math.cos(bearing)*reach,eye[1]+range*Math.sin(angle),eye[2]+Math.sin(bearing)*reach]
    return {eye,target,fov:square?66:61,focus:square?lerp(lerp(118,36,finish),193,landing):college?110:105}
  }
}
