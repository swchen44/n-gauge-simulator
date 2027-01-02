import {PI,clamp,lerp,smooth,type V3} from '../../core/geometry.ts'
import type {Railway,Train} from '../../core/operation.ts'
import {market,crossing,syncMarket,ferryPeriod} from './experience.ts'
import {mae,marketStart,marketEnd,front,a,b} from './tracks.ts'

export type DeltaTrip='ferry'|'stallwalk'
const bearing=(eye:V3,angle:number,pitch:number):V3=>{
  const d=100*Math.cos(pitch)
  return [eye[0]+d*Math.cos(angle),eye[1]+100*Math.sin(pitch),eye[2]+d*Math.sin(angle)]
}
export class DeltaWalk {
  kind:DeltaTrip
  duration:number
  length:number
  destination:string
  private r:Railway
  private westward:boolean
  private trains:Map<string,Train>
  private restore:()=>void
  private ended=false
  constructor(kind:DeltaTrip,r:Railway){
    this.kind=kind;this.r=r
    const boat=kind==='ferry'
    this.westward=boat&&r.selected==='B'
    this.destination=boat&&!this.westward?'B':'A'
    this.duration=boat?24:38
    this.length=boat?165:marketEnd-marketStart-28
    // Freeze the running timetable and borrow copies of the parked consists.
    // Exit restores even a manual stop or a partially closed crossing.
    const original=this.trains=r.trains,crossings=r.crossings,stalls=market(r)
    const {trip,locked,clear}=stalls,folded=stalls.folded.slice()
    this.restore=()=>{
      r.trains=original;r.crossings=crossings
      stalls.trip=trip;stalls.locked=locked;stalls.clear=clear;stalls.folded.set(folded)
    }
    r.trains=new Map(original)
    r.crossings=crossings.map(c=>({...c,gate:0,activeFor:0,alarm:false}))
    for(const [key,t] of original){
      if(!boat&&key!=='A')continue
      const s=boat?key==='A'?a.pier:b.pier:mae
      r.trains.set(key,{...t,s,v:0,hold:6,door:1,departed:true,lastStop:'station',braking:false,callAt:undefined})
    }
    r.updateCrossings(0)
    stalls.locked=false
    syncMarket(r,0)
  }
  get canBoard(){return this.trains.has(this.destination)}
  finish(board=false){
    if(this.ended)return
    this.ended=true
    const r=this.r,station=r.trains.get(this.destination)
    this.restore()
    if(board&&station){
      const t=r.trains.get(this.destination)!
      Object.assign(t,station)
      t.hold=1.25
      if(t.requested===0){t.auto=true;t.requested=Math.min(t.route.speed,t.stock.limit??120)}
      if(this.kind==='ferry')market(r).trip=(this.westward?0:25)-r.time
      else if(t.dir<0)t.dir=1
      r.updateCrossings(0)
      for(const c of r.crossings)if(!c.alarm){c.gate=0;c.activeFor=0}
      syncMarket(r,0)
    }
  }
  frame(progress:number,yaw=0,tilt=0){
    const p=clamp(progress)
    if(this.kind==='ferry'){
      const phase=(this.westward?ferryPeriod/2:0)+.5+this.duration*p
      market(this.r).trip=phase-this.r.time
      const {pos,yaw:a,k}=crossing(phase)
      const angle=a+(this.westward?PI:0),d=14.3
      const eye:V3=[pos[0]+d*Math.cos(angle),pos[1]+16.1,pos[2]+d*Math.sin(angle)]
      const across=Math.sin(k*PI)**2
      const look=angle+yaw-.46*across
      return {eye,target:bearing(eye,look,clamp(.064-.157*across+tilt,-1.32,1.34)),fov:69,focus:52+93*across}
    }
    const x=marketEnd-14-this.length*p
    const step=Math.sin(p*this.length*PI/7.8)
    const eye:V3=[x,10.37+.073*step**2,front+1.01*Math.sin(10*p)]
    const fruit=smooth(.08,.18,p)*(1-smooth(.23,.32,p))
    const scales=smooth(.45,.54,p)*(1-smooth(.61,.71,p))
    const look=PI+yaw+fruit*1.18-scales*1.34
    return {eye,target:bearing(eye,look,clamp(-.061-.21*(fruit+scales)+tilt,-1.34,1.32)),
      fov:72,focus:lerp(53,19,Math.max(fruit,scales))}
  }
}
