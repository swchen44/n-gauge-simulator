import {clamp,diff,lerp,smooth,type V3} from '../../core/geometry.ts'

// Alight by the centre trailer, turn beyond the station nameboard,
// pass the circle of logs, then follow the actual ramp between the rails.
const points:V3[]=[
  [708,102.15,-841],[568,102.15,-844],[548,102.15,-846],[532,102.15,-853],
  [527,102.15,-869],[526,102.15,-918],[522,102.15,-953],[515,102.15,-967],
  [516,102.15,-972],[534,102.15,-978],[534,107.4,-1017],[534,107.4,-1034],
  [522,107.4,-1053],[488,107.4,-1079],[470,107.4,-1107]
]
export class ArcticWalk {
  readonly kind='aurorawalk' as const
  readonly duration=33
  private distances=[0]
  length=0
  constructor(){
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j]
      this.length+=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
      this.distances.push(this.length)
    }
  }
  at(s:number):V3{
    const i=this.distances.findIndex((d,k)=>k>0&&s<=d)
    if(i<0)return points[points.length-1]
    const t=clamp((s-this.distances[i-1])/(this.distances[i]-this.distances[i-1]))
    return points[i-1].map((v,k)=>lerp(v,points[i][k],t)) as V3
  }
  frame(progress:number,yaw=0,tilt=0){
    const s=clamp(progress)*this.length,[x,y,z]=this.at(s),a=this.at(s-23),b=this.at(s+28)
    const eye:V3=[x,y+10.72,z]
    const camp=smooth(209,263,s)*(1-smooth(287,345,s))
    const sky=smooth(this.length-91,this.length,s)
    const track=Math.atan2(b[2]-a[2],b[0]-a[0])
    const fire=Math.atan2(-969-z,495-x)
    const look=track+diff(fire-track)*camp
    const bearing=look+diff(-1.29-look)*sky+yaw
    const angle=clamp(.042-.256*camp+.32*sky+tilt,-1.38,1.42)
    const reach=100*Math.cos(angle)
    const target:V3=[x+Math.cos(bearing)*reach,eye[1]+100*Math.sin(angle),z+Math.sin(bearing)*reach]
    return {eye,target,fov:64+5*sky,focus:lerp(lerp(112,23,camp),324,sky)}
  }
}
