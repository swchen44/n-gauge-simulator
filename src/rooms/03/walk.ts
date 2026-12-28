import {clamp,diff,lerp,smooth,type V3} from '../../core/geometry.ts'
import {forestPath} from './trail.ts'
import {sunrisePath} from './zhushan.ts'

type Route='sunrise'|'grove'
export type Walk=Route
// Measure in model millimetres, so the speed does not vary with the
// number of waypoints or the frame rate of the browser.
export class Walkway {
  kind:Route
  legs:{a:V3,b:V3,start:number,len:number}[]=[]
  length=0
  get duration(){return this.kind==='sunrise'?15.4:34.6}
  constructor(kind:Route){
    this.kind=kind
    const points=kind==='sunrise'?sunrisePath:forestPath
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])
      this.legs.push({a,b,len,start:this.length})
      this.length+=len
    }
  }
  at(s:number):V3{
    const span=this.legs.find(l=>l.start+l.len>s)??this.legs.at(-1)!
    const t=clamp((s-span.start)/span.len)
    return span.a.map((c,i)=>lerp(c,span.b[i],t)) as V3
  }
  frame(progress:number,yaw=0,tilt=0){
    const dawn=this.kind==='sunrise'
    const u=clamp(progress),s=u*this.length
    const foot=this.at(s),before=this.at(s-9),after=this.at(s+31)
    const eye:V3=[foot[0],foot[1]+10.9,foot[2]]
    let a=Math.atan2(after[2]-before[2],after[0]-before[0])
    const slope=Math.atan2(after[1]-before[1],Math.hypot(after[0]-before[0],after[2]-before[2]))
    let pitch=slope-.062
    const easing=smooth(dawn?.697:.783,1,u)
    if(dawn){
      a+=diff(Math.atan2(-1630-eye[2],1463-eye[0])-a)*easing
      pitch=lerp(pitch,.033,easing)
    }else{
      pitch+=.268*Math.sin(u*7.06)**4+.45*easing
      a-=easing*.29
    }
    a+=yaw
    pitch=clamp(pitch+tilt,-1.36,1.46)
    const range=83,dx=Math.cos(pitch)*range
    const target:V3=[eye[0]+dx*Math.cos(a),eye[1]+range*Math.sin(pitch),eye[2]+dx*Math.sin(a)]
    return {eye,target,fov:lerp(dawn?64:68,dawn?53:69,easing),focus:lerp(46,dawn?344:79,easing)}
  }
}
