import { clamp, deg, diff, mod, offset, type Pose, type V3 } from './geometry.ts'
import {advanceMountain,alignTrain,beginAscentOrDescent,mountainPose} from './mountain.ts'
import type { Circuit, Layout, Stock } from './types.ts'

export const lengthOf=(model:Stock)=>model.lengths.reduce((a,b)=>a+b,0)
export type Failure='occupied'|'radius'|'tooShort'|'moving'|'locked'|'loading'|'buffer'|'noTrain'|'points'|'wrongSide'
export type Result=Failure|undefined
export const toSpeed=(kmh:number,scale:number)=>kmh*1000000/(3600*scale)
export type Train={
  stock:Stock, route:Circuit, s:number, dir:number, orientation:number,
  v:number, requested:number, auto:boolean, hold:number,
  onSpur:boolean, leg?:number, travelled:number, departed:boolean, braking:boolean
  /** A booked stop on an excursion and its temporary loading interlock. */
  callAt?:number,loading?:boolean
  passengerPoint?:(car:number,x:number,y:number,z:number)=>V3,
  door:number, lastStop?:'buffer'|'station'|'signal',laps:number
  headlights:boolean,interior:boolean,chosenCar:number,entry?:number
}
export type Car={pose:Pose, roll:number,axis:number,bogies:[Pose,Pose], pitch:number, s:number, length:number}
// A crew window is used only on stock without a passenger compartment.
// The seat reference on the home stock applies to every coach.
export const canBoard=(m:Stock,i:number)=>i>=0 && i<m.lengths.length &&
  (!m.vehicles || !!m.vehicles[i].seat || i===m.window.car)
export function windowAt(t:Train){
  const m=t.stock,car=canBoard(m,t.chosenCar)?t.chosenCar:m.window.car
  const pos=m.vehicles?.[car].seat??m.window
  return {...pos,x:m.windowPositions?.[car]??pos.x,car}
}
export function chooseCoach(t:Train,i:number,entry?:number){
  t.chosenCar=canBoard(t.stock,i)?i:t.stock.window.car
  t.entry=entry
}
export const spurD=(t:Train)=>t.route.siding!.sign*(t.s-t.route.siding!.joint)
export function sample(t:Train,s:number):Pose{
  const j=t.route.siding
  if(t.onSpur && j){
    const u=(s-j.joint)*j.sign
    if(u>=0){
      const pt=j.path.at(u)
      if(j.sign<0)pt.a+=Math.PI
      return pt
    }
  }
  return t.leg===undefined?t.route.path.at(s):mountainPose(t,s)
}
export function isInside(t:Train,s=t.s) {
  const d=mod(s,t.route.path.length)
  return !t.onSpur && t.route.tunnel.some(([a,b])=>d>=a && d<=b)
}
// Two pivots on the actual centreline. Iteratively solve the chord, including
// transitions between a tangent and a bend. The body floats on the pivots.
export function bodyAt(t:Train, s:number, length:number,base=t.stock.pivot): Car {
  const sign=t.orientation
  let half=base*.5,front!:Pose,rear!:Pose
  for(let i=0;i<4;i++){
    front=sample(t,s+half*sign)
    rear=sample(t,s-half*sign)
    const err=base-Math.hypot(front.x-rear.x,front.z-rear.z,front.y-rear.y)
    if(Math.abs(err)<1e-6)break
    half+=err*.51
  }
  const pose:Pose={x:(front.x+rear.x)*.5,y:(front.y+rear.y)*.5,z:(front.z+rear.z)*.5,a:Math.atan2(front.z-rear.z,front.x-rear.x)}
  if(front.y!==rear.y)pose.incline=Math.atan2(front.y-rear.y,Math.hypot(front.x-rear.x,front.z-rear.z))
  if(sign<0)for(const end of [front,rear]){
    end.a+=Math.PI
    if(end.incline)end.incline*=-1
  }
  // A passive model linkage responds to the difference in truck yaw.
  // It works at walking speed and stays banked when stopped on a curve.
  const tilt=t.stock.tilt,limit=(tilt?.maxDegrees??0)*deg
  const roll=tilt?clamp(diff(front.a-rear.a)*tilt.leverage,-limit,limit):0
  return {s,pose,roll,axis:tilt?.axis??0,bogies:[front,rear],pitch:half,length}
}
// World coordinates of a lamp, passenger, window or other body fitting.
// The drawbar pins and wheelsets stay in the plane of the track.
export function bodyPoint(c:Car,x=0,y=0,z=0):V3{
  if(!c.roll)return offset(c.pose,x,y,z)
  const u=Math.cos(c.roll),v=Math.sin(c.roll),h=y-c.axis
  return offset(c.pose,x,c.axis+h*u-z*v,z*u+h*v)
}
// Model pivot pin distance in mm. Render the drawbar between these same pins.
export const pinInset=6.6
export function carPin(c:Car,end:number,y=0) {
  return offset(c.pose,end*(c.length/2-pinInset),y)
}
export function cars(t:Train) {
  const stock=t.stock, res:Car[]=[]
  let s=t.s+t.orientation*(lengthOf(stock)-stock.lengths[0])/2
  for(const [index,length] of stock.lengths.entries()) {
    const base=stock.vehicles?.[index].pivot??stock.pivot
    const prev=res.at(-1)
    if(prev)s-=t.orientation*(prev.length+length)/2
    let c=bodyAt(t,s,length,base)
    if(prev) {
      const joint=carPin(prev,-1)
      // At a tangent-curve transition the pins also slide laterally. Solve
      // for the chord between pins, allowing the drawbar itself to swing.
      for(let i=0;i<7;i++){
        const tip=carPin(c,1)
        const e=2*pinInset-Math.hypot(tip[0]-joint[0],tip[2]-joint[2],tip[1]-joint[1])
        if(Math.abs(e)<.0001)break
        s-=t.orientation*e
        c=bodyAt(t,s,length,base)
      }
    }
    res.push(c)
  }
  return res
}
export function cab(t:Train,rendered=cars(t)): [Pose, number] {
  const front=t.orientation===t.dir
  return [front?rendered[0].pose:rendered.at(-1)!.pose,front?1:-1]
}
export function shift(p:Pose,d:V3):Pose {
  const [x,y,z]=offset(p,...d)
  return {x,y,z,a:p.a}
}
export type Detector={route:Circuit,s:number}
export type Crossing={x:number,z:number,tracks:Detector[],alarm:boolean,gate:number,activeFor:number}
export type Aspect='green'|'yellow'|'red'
// The restricted length is extended by half the consist at both ends.
// Clamping the initial state also covers a direct journey into the market.
function lineLimit(t:Train,factor:number,brakingRate:number){
  const c=t.route,L=c.path.length,half=lengthOf(t.stock)/2
  let limit=Infinity
  for(const q of c.slowSections!){
    const inside=mod(t.s-q.from+half,L)<=mod(q.to-q.from,L)+2*half
    const ahead=inside?0:mod(((t.dir>0?q.from:q.to)-t.s)*t.dir-half,L)
    limit=Math.min(limit,Math.sqrt(q.speed*q.speed+2*brakingRate*Math.max(0,ahead-3)/factor))
  }
  return limit
}
export class Railway {
  layout: Layout
  trains=new Map<string,Train>()
  points=new Map<string,boolean>()
  selected:string
  crossings:Crossing[]=[]
  time=0
  paused=false
  constructor(layout:Layout,traffic=layout.traffic) {
    this.layout=layout
    this.selected=traffic[0].circuit
    for(const c of layout.circuits)if(c.siding)this.points.set(c.id,false)
    for(const c of layout.circuits)for(const s of c.crossings){
      const {x,z}=c.path.at(s)
      let joint=this.crossings.find(f=>Math.hypot(f.x-x,f.z-z)<90)
      if(!joint){
        joint={x,z,tracks:[],alarm:false,gate:0,activeFor:0}
        this.crossings.push(joint)
      }
      joint.tracks.push({route:c,s})
    }
    for(const q of traffic){
      const tr=this.make(q.circuit,q.stock,q.dir)
      tr.s=q.center;tr.auto=true;tr.v=Math.min(q.speed,tr.stock.limit??120)
      tr.requested=Math.min(tr.route.speed,tr.stock.limit??120);tr.hold=q.hold
      alignTrain(tr)
      if(tr.route.slowSections)tr.v=Math.min(tr.v,lineLimit(tr,toSpeed(1,tr.stock.scale??layout.scale),26))
      tr.departed=true;tr.door=tr.hold>1?1:0
      this.trains.set(q.circuit,tr)
      this.updateCrossings(0,tr)
    }
  }
  get active(){return this.trains.get(this.selected)}
  route(id:string){return this.layout.circuits.find(x=>x.id===id)!}
  model(id:string){return this.layout.stock.find(x=>x.id===id)!}
  make(id:string,stock:string,dir:number):Train {
    const r=this.route(id)
    const t:Train={stock:this.model(stock),route:r,s:r.stop.s,dir,orientation:dir,v:0,requested:0,
      headlights:true,interior:true,chosenCar:this.model(stock).window.car,
      auto:false,hold:0,onSpur:false,travelled:0,departed:true,braking:false,door:0,laps:0}
    alignTrain(t)
    return t
  }
  // One independent DC block per circuit. The spur is part of that block.
  check(id:string,model:string,swap=false,through=false,s?:number):Result {
    const r=this.route(id),m=this.model(model),t=this.trains.get(id)
    if(t?.loading)return 'loading'
    if(!swap && t)return 'occupied'
    if(swap&&!t)return 'noTrain'
    if(t?.v)return 'moving'
    if(r.path.minR<m.minRadius)return 'radius'
    if(!through && lengthOf(m)+12>r.stop.length)return 'tooShort'
    if(r.siding && this.points.get(id) && lengthOf(m)+102>r.siding.path.length)return 'buffer'
    if(t?.onSpur && spurD(t)+lengthOf(m)/2+55>r.siding!.path.length)return 'buffer'
    const center=t?.s??s??r.stop.s
    if(r.siding && !t?.onSpur && this.points.get(id) && Math.abs(diff(center-r.siding.joint,r.path.length))<lengthOf(m)/2+205)return 'locked'
  }
  place(id:string,model:string,dir=1,swap=false,through=false,s?:number):Result {
    const e=this.check(id,model,swap,through,s)
    if(e)return e
    const existing=this.trains.get(id), tr=this.make(id,model,dir)
    if(swap && existing){tr.s=existing.s;tr.onSpur=existing.onSpur}
    if(!swap && s!==undefined)tr.s=tr.route.path.loop?mod(s,tr.route.path.length):s
    else if(through && !swap)tr.s=tr.route.path.pieces.find(p=>p.name==='feed2')?.s??tr.route.stop.s
    alignTrain(tr)
    this.selected=id;this.trains.set(id,tr)
    this.updateCrossings(0,tr)
  }
  remove(id=this.selected):Result {
    const t=this.trains.get(id)
    if(!t)return 'noTrain'
    if(t.loading)return 'loading'
    if(t.v)return 'moving'
    this.trains.delete(id)
    this.updateCrossings(0)
    if(this.selected===id)this.selected=this.trains.keys().next().value??id
  }
  reverse(t=this.active):Result {
    if(!t)return 'noTrain'
    if(t.loading)return 'loading'
    if(t.v)return 'moving'
    t.dir=-t.dir;t.hold=0;t.departed=true;t.lastStop=undefined;t.door=0
  }
  throttle(kmh:number,t=this.active){
    if(!t||t.loading)return
    t.requested=clamp(kmh,0,t.stock.limit??120);t.auto=false;t.hold=0
    if(kmh>0){beginAscentOrDescent(t);t.departed=true;t.lastStop=undefined}
  }
  cruise(t=this.active){
    if(!t||t.loading)return
    if(t.auto)this.throttle(t.v,t)
    else {
      beginAscentOrDescent(t)
      t.auto=true;t.requested=Math.min(t.route.speed,t.stock.limit??120)
      const j=t.route.siding
      if(!t.v && t.onSpur && j && t.dir===j.sign && j.path.length-spurD(t)-lengthOf(t.stock)/2<80)t.dir*=-1
      t.departed=true
    }
  }
  locked(id:string) {
    const t=this.trains.get(id),j=t?.route.siding
    if(!t||!j)return false
    if(t.onSpur)return true
    const x=diff(t.s-j.joint,t.route.path.length)*j.sign
    const margin=lengthOf(t.stock)*.5+34
    return x>=-margin && x<=186+margin
  }
  toggle(id:string):Result {
    if(!this.points.has(id))return 'points'
    if(this.locked(id))return 'locked'
    const t=this.trains.get(id)
    if(t && !this.points.get(id) && lengthOf(t.stock)+102>t.route.siding!.path.length)return 'buffer'
    if(t && t.dir!==t.route.siding!.sign && t.v && !this.points.get(id))return 'wrongSide'
    this.points.set(id,!this.points.get(id))
  }
  approach(c:Circuit,s:number,lead:number,clear:number) {
    const t=this.trains.get(c.id)
    if(!t)return false
    const dx=diff(s-t.s,c.path.length)*t.dir
    const span=lengthOf(t.stock)/2
    return dx>=-span-clear && dx<=span+lead && (!t.onSpur || spurD(t)<span)
  }
  // A signal observes the following block in its own direction. With a
  // train on the opposing route the entire single DC district is protected.
  aspect(c:Circuit,s:number,dir:number):Aspect {
    const t=this.trains.get(c.id)
    if(!t)return 'green'
    const j=c.siding
    const x=diff(t.s-s,c.path.length)*dir,half=lengthOf(t.stock)*.5
    if(dir!==t.dir || (x>=-half && x<half+648))return 'red'
    if(t.onSpur || x>=half+648 && x<half+1150)return 'yellow'
    if(j && this.points.get(c.id) && dir===j.sign && Math.abs(diff(j.joint-s,c.path.length))<720)return 'yellow'
    return 'green'
  }
  updateCrossings(dt:number,placed?:Train){
    for(const f of this.crossings){
      f.alarm=f.tracks.some(({route:c,s})=>{
        const t=this.trains.get(c.id)
        if(!t)return false
        const speed=toSpeed(t.v,t.stock.scale??this.layout.scale)
        return this.approach(c,s,Math.max(130,60+3.8*speed),53)
      })
      // A dropped or newly lengthened consist can already span the road,
      // even in pause mode. Only pre-close the barrier it actually covers.
      if(placed&&f.tracks.some(({route,s})=>route===placed.route&&this.approach(route,s,76,53))){
        f.activeFor=2
        f.gate=1
      }
      f.activeFor=f.alarm?f.activeFor+dt:0
      const sign=f.activeFor>.59?1:f.alarm?0:-1
      f.gate=clamp(f.gate+sign*dt/1.34)
    }
  }
  tick(seconds:number){
    if(this.paused)return
    while(seconds>1e-9){
      const dt=Math.min(seconds,1/60); seconds-=dt; this.time+=dt
      for(const t of this.trains.values())this.advance(t,dt)
      this.updateCrossings(dt)
    }
  }
  advance(t:Train,dt:number) {
    const c=t.route,j=c.siding,L=c.path.length,half=lengthOf(t.stock)/2
    const factor=toSpeed(1,t.stock.scale??this.layout.scale)
    if(t.loading)return
    if(c.stations)return advanceMountain(t,dt,factor)
    const decel=26, brake=decel*factor
    const towards=t.dir
    let left=Infinity, stop:'station'|'buffer'='station'
    if(t.hold>0){
      t.hold=Math.max(0,t.hold-dt)
      if(t.hold<=0 && t.lastStop==='buffer')t.dir*=-1
      t.door=t.lastStop==='buffer'||t.lastStop==='signal'?0:clamp((t.hold-.35)*2)
      return
    }
    t.door=0
    if(j && this.points.get(c.id) && !t.onSpur){
      const lead=diff(j.joint-t.s,L)*j.sign
      if(t.dir===j.sign && lead>=0 && lead<=half+20) {
        t.onSpur=true;t.s=j.joint-j.sign*lead
      }else if(t.dir!==j.sign && lead<0 && -lead<half+320)this.points.set(c.id,false)
    }
    if(t.onSpur && j && towards===j.sign){
      left=j.path.length-spurD(t)-half-55;stop='buffer'
    }else if(!t.onSpur&&t.callAt!==undefined){
      left=mod((t.callAt-t.s)*towards,L)
    }else if(!t.onSpur && t.auto && half*2+12<=c.stop.length) {
      if(c.otherStops){
        // Skip only the platform we have just left. An excursion may
        // release the train between platforms, in either direction.
        for(const q of [c.stop,...c.otherStops]){
          const distance=mod((q.s-t.s)*towards,L)
          if(half*2+12>q.length||t.departed&&distance<120)continue
          left=Math.min(left,distance)
        }
        if(left<L-120)t.departed=false
      }else{
        const d=mod((c.stop.s-t.s)*towards,L)
        if(t.departed && d>700 && d<L-120)t.departed=false
        if(!t.departed)left=d
      }
    }
    const limit=Math.sqrt(Math.max(0,2*brake*left))/factor
    let target=Math.min(t.requested,limit)
    // Apply the temporary restriction to the complete train in either direction.
    // A distant limit must not change the requested cruising speed.
    if(c.slowSections&&!t.onSpur)target=Math.min(target,lineLimit(t,factor,decel))
    t.braking=t.v>target+.01
    t.v=clamp(target,Math.max(0,t.v-decel*dt),t.v+dt*(t.auto?10:14))
    const dist=Math.min(Math.max(0,left),dt*t.v*factor)
    const old=t.s
    t.s+=towards*dist;t.travelled+=dist*towards
    if(left<=dist+1e-4 && t.requested>0){
      if(t.callAt!==undefined&&stop==='station'){
        t.s=t.callAt;t.callAt=undefined
      }
      t.v=0;t.lastStop=stop;t.departed=true
      if(t.auto)t.hold=stop==='buffer'?3:6
      else t.requested=0
    }
    if(t.onSpur && j && towards!==j.sign && spurD(t)<-half-36){
      t.onSpur=false;this.points.set(c.id,false)
    }
    if(!t.onSpur){
      if((old>=0 && t.s<0)||(old<L && t.s>=L))t.laps++
      t.s=mod(t.s,L)
    }
  }
}
