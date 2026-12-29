import {type Railway,type Train,lengthOf} from '../../core/operation.ts'
import {clamp,smooth,type V3} from '../../core/geometry.ts'
import {base,arrival,boarding} from './tracks.ts'
import {parkingX,parkingZ,pilotIndex,stock,upper} from './stock.ts'

const decks=stock[0].lengths
export const pilotOffset=lengthOf(stock[0])*.5-decks.slice(0,pilotIndex).reduce((a,b)=>a+b,0)-decks[pilotIndex]/2+parkingX
export const roadTop=base+.36,reach=322,clear=31
export const carZ=(x:number)=>clear*smooth(1.2,64,Math.abs(x))
export const carY=(x:number)=>upper-(upper-roadTop)*smooth(73,291,Math.abs(x))
export const rollSeconds=9.2
type Position={x:number,y:number,z:number,yaw:number,pitch:number}
export function position(delta:number):Position{
  const a=delta-8.13,b=delta+8.13
  const yaw=Math.atan2(carZ(b)-carZ(a),b-a)
  const pitch=Math.atan2(carY(b)-carY(a),Math.hypot(b-a,carZ(b)-carZ(a)))
  return {x:parkingX+delta,y:(carY(a)+carY(b))*.5,z:parkingZ+carZ(delta),yaw,pitch}
}
const cars=new WeakMap<Train,Crossing>()
export const rideOf=(t?:Train)=>t&&cars.get(t)
export type Step='load'|'ready'|'cross'|'unload'|'landed'
export class Crossing{
  phase:Step='load'
  elapsed=0
  pose=position(-reach)
  last:number
  train:Train
  get progress(){
    if(this.phase==='cross')return clamp((this.train.s-boarding)/(arrival-boarding))
    return this.phase==='load'||this.phase==='unload'?clamp(this.elapsed/rollSeconds):1
  }
  constructor(r:Railway,t:Train){
    this.last=r.time
    this.train=t
    cars.set(t,this)
    t.passengerPoint=(car,x,y,z)=>{
      if(car!==pilotIndex)return [x,y,z]
      const {x:u,y:v,z:w,pitch,yaw}=this.pose
      const dx=x-parkingX,dy=y-upper,dz=z-parkingZ
      const along=dx*Math.cos(pitch)-dy*Math.sin(pitch)
      return [u+along*Math.cos(yaw)-dz*Math.sin(yaw),v+dx*Math.sin(pitch)+dy*Math.cos(pitch),w+along*Math.sin(yaw)+dz*Math.cos(yaw)] as V3
    }
    this.secure()
  }
  private secure(){
    const t=this.train
    t.loading=true;t.hold=0;t.v=0;t.door=0;t.braking=false;t.requested=0;t.auto=false
  }
  private board(){
    this.pose=position(0);this.elapsed=0;this.phase='ready'
  }
  leave(){
    const t=this.train
    this.board()
    this.phase='cross'
    t.loading=false;t.auto=true;t.callAt=arrival;t.requested=t.route.speed
    t.lastStop=undefined;t.departed=true
  }
  private arrive(){
    this.secure()
    this.phase='unload';this.elapsed=0
  }
  // Calling "finish" also detaches the passenger reference from a departing
  // train. A normal train swap cannot leave a free-floating car over the sea.
  finish(){
    const t=this.train
    t.callAt=undefined;t.loading=false;t.passengerPoint=undefined
    this.pose=position(0)
    cars.delete(t)
  }
  tick(r:Railway){
    const t=this.train
    if(r.trains.get('A')!==t||t.dir!==1){this.finish();return}
    this.elapsed+=Math.max(0,r.time-this.last)
    this.last=r.time
    if(this.phase==='cross'){
      if(t.callAt===undefined&&Math.abs(t.s-arrival)<.01&&!t.v)this.arrive()
      return
    }
    if(this.phase==='ready'){
      if(this.elapsed>=1.8)this.leave()
      return
    }
    if(this.phase==='landed')return
    const loading=this.phase==='load'
    const progress=smooth(0,1,this.progress)
    this.pose=position((progress-(loading?1:0))*reach)
    if(this.progress>=1){
      if(loading)this.board()
      else{this.phase='landed';this.elapsed=0}
    }
  }
}

// Tabulate distance along the apron so the tyres keep rolling through
// the S-curve, including the slope. Sampling by position permits replay
// or seeking without integrating an additional animation clock.
const travel=[0]
for(let x=1;x<=reach;x++){
  const a=position(x-1),b=position(x)
  travel.push(travel[x-1]+Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z))
}
export function steering(delta:number){
  const x=Math.min(Math.abs(delta),reach),i=Math.min(Math.floor(x),reach-1)
  const distance=Math.sign(delta)*(travel[i]+(x-i)*(travel[i+1]-travel[i]))
  const a=position(delta-1),b=position(delta+1)
  // Ease the steering rack back to centre over the last half wheelbase.
  const turn=Math.atan(16.26*(b.yaw-a.yaw)/Math.hypot(2,b.z-a.z))
  return {angle:turn*smooth(0,8.13,x),roll:-distance/1.943}
}
