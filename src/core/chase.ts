import {clamp,diff,lerp,offset,smooth,type V3} from './geometry.ts'
import {bodyAt,sample,type Car,type Train} from './operation.ts'

// A miniature tracking camera has to fit through the arch ahead of the
// coupler. Follow the actual curve and grade, even in reverse. Use the
// leading car rather than the train centre, which may be half a metre away.
export function chase(t:Train,lead:Car,end:number,side:number,r:number,angle:number,elevation:number){
  const path=t.route.path,p=lead.pose,half=lead.length/2,dir=t.dir
  const nose=lead.s+dir*half
  const lens=t.route.chase?.(nose,t.leg??0)
  if(lens){
    r*=lens.range
    angle+=lens.turn
  }
  const approach=clamp(1.18*r,201,591)
  // Pull back over a longer stretch at the widest zoom. The same short
  // exit for every lens made the long boom swing abruptly on a curve.
  const exit=clamp(r*.49+70,203,470)
  const leadIn=clamp(51*Math.sqrt(r/255),36,76)
  let inside=0
  for(const [a,b] of t.route.tunnel){
    const delta=nose-(a+b)/2,d=dir*(path.loop?diff(delta,path.length):delta),halfway=(b-a)/2
    // Ease in earlier than we pull out. Allow the widest lens position
    // to clear the keystone before swinging back out over the scenery.
    const enter=smooth(-approach,-leadIn-33,d+halfway)
    const leave=smooth(exit,27,d-halfway)
    inside=Math.max(inside,Math.min(enter,leave))
  }
  // Move the lens under a train shed before reaching the first end
  // truss. A shed admits light and steam, unlike a tunnel. Use the
  // locomotive's nose, not the midpoint of a long consist on the platform.
  let covered=false
  if(t.route.shed){
    const [a,b]=t.route.shed
    const d=dir*diff(nose-(a+b)/2,path.length),halfway=(b-a)/2
    const span=clamp(1.36*r,311,636)
    const weight=Math.min(smooth(-span,-158,d+halfway),smooth(span*.81,26,d-halfway))
    if(weight>inside){covered=true;inside=weight}
  }
  const aim0=offset(p,(half-38)*end,11)
  const h=r*Math.cos(elevation)
  const eye0=offset(p,(half-38+h*Math.sin(angle))*end,11+r*Math.sin(elevation),-end*side*h*Math.cos(angle))
  const focus=Math.max(r*.8,r-24*Math.sin(angle))
  if(!inside)return {eye:eye0,aim:aim0,focus,fov:32,aperture:1.06,inside}
  const at=sample(t,nose+dir*(covered?clamp(leadIn*2,80,126):leadIn))
  // Stay over the running road. At the platform edge the lens would
  // pass through the two projecting clock faces on the outer platform.
  const eye1=covered
    ?offset(at,0,43+14*Math.sin(elevation),-dir*side*18*Math.cos(angle))
    :offset(at,0,clamp(15+13*Math.sin(elevation),13,29),-dir*side*12.4*Math.cos(angle))
  const aim1=offset(p,(half-(covered?30:6))*end,13.42)
  const mix=(a:V3,b:V3):V3=>[lerp(a[0],b[0],inside),lerp(a[1],b[1],inside),lerp(a[2],b[2],inside)]
  const aim=mix(aim0,aim1),eye=mix(eye0,eye1)
  // A rear three-quarter view travels over the roof, never through a car.
  eye[1]+=4*inside*(1-inside)*(6+clamp(-Math.sin(angle))*Math.min(r*.36,100))
  const depth=Math.hypot(aim[0]-eye[0],aim[1]-eye[1],aim[2]-eye[2])
  return {eye,aim,focus:depth+lerp(focus-r,-4,inside),fov:lerp(32,43,inside),aperture:lerp(1.06,.157,inside),inside}
}

type Height=(x:number,z:number)=>number
type View=ReturnType<typeof chase>

// Read a horizon from the miniature, keeping the same distance from the
// car as the lens rises. A short obstacle immediately beside the track
// (a handrail for example) should still pass in front of the train.
function horizon({aim,eye,inside}:View,ground:Height,radius:number){
  if(inside===1)return 0
  const dx=eye[0]-aim[0],dz=eye[2]-aim[2]
  const distance=Math.hypot(dx,dz),y=aim[1]
  const n=Math.ceil(distance/3)
  let grade=0
  for(let i=5;i<=n;i++){
    const t=i/n
    const height=ground(aim[0]+dx*t,aim[2]+dz*t)-y+8.4
    if(height>0)grade=Math.max(grade,height/(distance*t))
  }
  // Even a small fraction of a long camera arm can reach the rock beside
  // a portal. Fade by lateral reach in mm rather than by the tunnel blend.
  return Math.min(1.25,Math.atan(grade))*smooth(1,21,(1-inside)*radius)
}

// The terrain is stationary. At a fixed lens setting two adjacent frames
// share all but one or two samples. Index by chainage so a reverse or a lap
// seam visits the same values. Each train retains at most one lens table.
type Scan={ground:Height,leg?:number,dir:number,end:number,side:number,r:number,angle:number,elevation:number,values:Float32Array}
const scans=new WeakMap<Train,Scan>()

export function follow(t:Train,lead:Car,end:number,side:number,r:number,angle:number,elevation:number,ground?:Height){
  const shot=chase(t,lead,end,side,r,angle,elevation)
  if(!ground||shot.inside===1)return shot
  const {eye,aim}=shot,dx=eye[0]-aim[0],dy=eye[1]-aim[1],dz=eye[2]-aim[2]
  const flat=Math.hypot(dx,dz)
  if(flat<1)return shot
  const pitch=Math.atan2(dy,flat)
  // Sample at fixed chainages in BOTH directions. Following the envelope
  // makes the lift gradual, and reversing or pausing has no hysteresis.
  const {length:p,loop}=t.route.path,n=Math.ceil(p/4),step=p/n,origin=Math.round(lead.s/step)
  const index=end===1?0:t.stock.lengths.length-1
  const pivot=t.stock.vehicles?.[index].pivot??t.stock.pivot
  const dir=t.dir
  let scan=scans.get(t)
  if(!scan||scan.leg!==t.leg||scan.ground!==ground||scan.dir!==dir||scan.end!==end||scan.side!==side||scan.r!==r||scan.angle!==angle||scan.elevation!==elevation){
    scan={ground,leg:t.leg,dir,end,side,r,angle,elevation,values:new Float32Array(n).fill(-1)}
    scans.set(t,scan)
  }
  const rate=.0064*Math.min(1,295/r),extent=Math.ceil(1.404/(step*rate))
  let clear=pitch
  for(let j=-extent;j<=extent;j++){
    const k=origin+j,s=k*step,penalty=Math.hypot(.108,(s-lead.s)*rate)-.136
    if(clear+penalty>=1.25||(!loop&&(k<0||k>=n)))continue
    const key=(k%n+n)%n
    if(scan.values[key]<0){
      const at=bodyAt(t,s,lead.length,pivot)
      scan.values[key]=horizon(chase(t,at,end,side,r,angle,elevation),ground,r)
    }
    clear=Math.max(clear,scan.values[key]-penalty)
  }
  if(clear>pitch){
    const a=lerp(pitch,clear,smooth(0,19,(1-shot.inside)*r))
    const length=Math.hypot(flat,dy),scale=length*Math.cos(a)/flat
    shot.eye=[aim[0]+dx*scale,aim[1]+Math.sin(a)*length,aim[2]+dz*scale]
  }
  return shot
}
