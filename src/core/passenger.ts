import { clamp,lerp,PI,smooth } from './geometry.ts'
import type { ViewSeat } from './types.ts'

// Distances are model mm in the moving car, with the origin on its centreline.
// The room supplies the usable saloon, including the ends of long curved noses.
export type CabinSpace={
  minX:number,maxX:number,halfWidth:number,standing:number,high:number,aisle:number,crew:boolean
  row?:{back:number,ahead:number,low?:number,shelf?:{z:number,y:number}}
}
export const seatDip=Math.atan2(-3.64,68)
export const pitchLimit=PI/2-.003
export const heading=(side:number,turn:number)=>side*(PI/2-.075)+turn
export const fieldAtWindow=(aspect:number)=>2*Math.atan(1.17/clamp(aspect,1.35,2.35))*180/PI

export class Passenger {
  seat:ViewSeat
  room:CabinSpace
  x:number
  z:number
  lift=0
  private side:number
  constructor(seat:ViewSeat,room:CabinSpace,side:number){
    this.seat=seat;this.room=room
    this.x=seat.x;this.side=side;this.z=side*seat.z
  }
  clone(){
    return Object.assign(new Passenger(this.seat,this.room,this.side),this)
  }
  private get rise(){
    const {seat,room}=this
    return room.crew?0:1-smooth(room.aisle,seat.z,Math.abs(this.z))
  }
  private get eye(){return lerp(this.seat.y,this.room.standing,this.rise)}
  get y(){
    const {seat,room}=this,shelf=room.row?.shelf
    const high=shelf?lerp(room.high,shelf.y,smooth(shelf.z-1.4,shelf.z,Math.abs(this.z))):room.high
    const low=lerp(room.row?.low??seat.y-1.53,room.standing-2.25,this.rise)
    return clamp(this.eye+this.lift,low,high)
  }
  centre(){
    this.z=0;this.lift=0
  }
  step(yaw:number,end:number,forward:number,right:number,up=0){
    const {room,seat}=this
    const vx=Math.cos(yaw)*end,vz=Math.sin(yaw)*end
    const x=clamp(this.x+vx*forward-vz*right,room.minX,room.maxX)
    const z=this.z+vz*forward+vx*right
    const offset=x-seat.x
    // Aisles and window rows form a cross. Taper the passage before each
    // seat back and limit the sideways motion to the length of one step.
    const reach=room.row?(offset<0?room.row.back:room.row.ahead):1
    const width=lerp(room.halfWidth,room.aisle,clamp(Math.abs(offset)/reach))
    const nearest=Math.abs(this.z)-Math.hypot(forward,right)
    if(nearest>width+1e-8){
      this.z=Math.sign(this.z)*nearest
      this.x=seat.x+Math.sign(offset)*reach*(room.halfWidth-nearest)/(room.halfWidth-room.aisle)
    }else{
      this.x=x;this.z=clamp(z,-width,width)
    }
    // Do not accumulate input against a stop or underneath a rack.
    this.lift+=up
    this.lift=this.y-this.eye
  }
}
