import {clamp,lerp,smooth} from '../../core/geometry.ts'
import {lengthOf,type Train} from '../../core/operation.ts'
import {academy,gateCentre,london} from './tracks.ts'

export const legs=['departure','farewell','arches','wheel','crossing','tower','right','signal','constellation','arrival','arrived'] as const
export type Leg=typeof legs[number]

// Keep the call tied to a physical window rather than a number of frames.
// Automatic platform braking still handles the college and the return leg.
export class Passage {
  train:Train
  call:number
  stopped=false
  finished=false
  leg:Leg='departure'
  seconds=-1
  bell=false
  ring=false
  private replay:boolean
  constructor(t:Train){
    this.train=t
    this.replay=t.s>1977
    const {lengths,window}=t.stock
    const coach=lengths.slice(0,window.car).reduce((a,b)=>a+b,0)+lengths[window.car]/2
    this.call=gateCentre(lengthOf(t.stock),coach)
    t.callAt=this.call
  }
  end(){
    if(this.train.callAt===this.call)this.train.callAt=undefined
    this.finished=true
  }
  get ball(){
    if(this.seconds>=0)return clamp(this.seconds/.86)**2
    return .5*(1-smooth(1640,1765,this.train.s))
  }
  minute(dusk:number){
    const s=this.train.s
    if(!this.stopped)return lerp(775,779.99,clamp((s-london)/(this.call-london)))
    return 780+Math.max(0,this.seconds)/60+(dusk-780)*smooth(this.call+125,academy,s)
  }
  update(t:Train|undefined,dt:number){
    if(!t||t!==this.train||t.dir!==1||!t.auto||t.s<london-1){
      this.end();return
    }
    const s=t.s
    if(!this.stopped&&t.callAt===undefined&&Math.abs(s-this.call)<.01){
      this.stopped=true;t.hold=7.6;t.lastStop='signal';t.door=0;this.seconds=0
    }else if(this.stopped)this.seconds+=dt
    this.ring=!this.bell&&this.seconds>=0
    if(this.ring)this.bell=true
    // A slow final step can be less than a tenth of a millimetre. Wait
    // for the brake to finish before counting the six-second platform call.
    const atPlatform=s>=academy-.0001&&t.lastStop==='station'&&t.v===0
    this.leg=s<755?'departure':s<1103?'farewell':s<1421?'arches':s<1700?'wheel':
      s<1977?'crossing':s<2210&&!this.replay?'tower':!this.stopped?'right':s<this.call+94?'signal':
      s<2887?'constellation':atPlatform?'arrived':'arrival'
    if(atPlatform&&t.hold<.12||s>academy+1)this.end()
  }
}
