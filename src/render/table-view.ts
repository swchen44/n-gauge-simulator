import * as T from 'three'
import {clamp,PI} from '../core/geometry.ts'

// A dolly keeps its point of interest, even if the user is looking at a
// station at the edge of the table. Measure the corners along the actual
// screen axes. A rotated, steep layout can need much more travel than one
// viewed squarely from the front.
export function tableReach(camera:T.PerspectiveCamera,aim:T.Vector3,width:number,depth:number){
  const local=camera.quaternion.clone().invert()
  const tangent=Math.tan(camera.fov*PI/360)*.88
  const point=new T.Vector3()
  let farthest=7660
  for(const x of [-width/2-24,width/2+24])for(const z of [-depth/2-24,depth/2+24]){
    for(const y of [-275,906]){
      point.set(x,y,z).sub(aim).applyQuaternion(local)
      const halfScreen=Math.max(Math.abs(point.y),Math.abs(point.x)/camera.aspect)
      farthest=Math.max(farthest,point.z+halfScreen/tangent)
    }
  }
  return farthest
}

// Backing straight out of a curved tunnel can leave the lens in the
// rock. Only on an outward gesture that started in the bore, find the
// next open section of the same ray. Leave room for the foreground.
export function outsideRock(eye:T.Vector3,aim:T.Vector3,radius:number,surface:(x:number,z:number)=>number){
  const d=eye.clone().sub(aim).normalize()
  // Sample at slightly less than one 6.25 mm grid cell. Require 72 mm
  // of uninterrupted foreground. A gap between rocks is too narrow.
  let lastBlocked=radius-78
  for(let r=radius-72;r<=radius+5200;r+=6){
    const terrain=surface(aim.x+d.x*r,aim.z+d.z*r)
    if(aim.y+d.y*r<=terrain+12)lastBlocked=r
    if(r-lastBlocked>75)return r
  }
  return radius
}

// Some spirals point straight out through the solid rear fascia. Ease
// above that lip once, on the initial pullback only. Keep the azimuth
// and the point of interest, and leave all manual orbits unrestricted.
export function tunnelExit(eye:T.Vector3,aim:T.Vector3,width:number,depth:number,surface:(x:number,z:number)=>number){
  const ray=eye.clone().sub(aim),start=ray.length()
  const from=new T.Spherical().setFromVector3(ray).phi
  const range=outsideRock(eye,aim,start+14,surface)
  ray.setLength(range).add(aim)
  if(Math.abs(ray.x)<=width/2&&Math.abs(ray.z)<=depth/2)return {start,range,from,to:from}
  const edge=ray.sub(aim).setLength(range-84).add(aim)
  const rise=surface(edge.x,edge.z)+365-aim.y
  const run=(range+145)*Math.sin(from)
  const to=Math.min(from,Math.atan2(run,rise))
  return {start,range:Math.max(range,Math.hypot(run,rise)),from,to}
}

// Keep the yaw defined at the pole. Clipping the camera's y coordinate
// after spinning shrinks the radius every frame when it touches the floor.
export function tablePitch(phi:number,range:number,centreY:number,floor:number){
  const below=Math.acos(clamp((floor-centreY)/range,-1,1))
  return clamp(phi,.0001,Math.max(.0001,Math.min(PI-.0001,below)))
}
