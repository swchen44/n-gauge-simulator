import type { Railway } from '../core/operation.ts'
import type { Stage } from './stage.ts'

// Stop submitting duplicate GPU work while people read a card. Simulation,
// UI, camera and audio updates still run. Any new visual state draws on the
// same tick. Snapshots and picking keep their own explicit render passes.
export class PausedFrame {
  held=false
  submitted=0
  skipped=0
  private previous=''
  private settled=0
  private revision=0
  private readyAt=0
  invalidate(){
    this.previous=''
    this.held=false
  }
  private state(s:Stage,rail:Railway){
    const c=s.camera,u=s.uniform
    // Light fades approach their target asymptotically. Resolve changes far
    // below a single 8-bit code value without waiting for exact equality.
    const light=[s.sun,u.uCeiling.value,u.uSunColor.value,u.uRoomLight.value,u.uSky.value]
      .flatMap(v=>v.toArray()).map(v=>Math.round(v*1e6))
    return [
      s.profile,s.detail,s.temporal,s.isolate,s.selected,s.below,s.sceneryLids.visible,
      ...c.matrixWorld.elements,...c.projectionMatrix.elements,...s.aim.toArray(),
      s.focus,s.focusDistance,s.lensAperture,s.cabin.slot,u.uInside.value,
      s.night,s.dialMinute,u.uLamp.value,u.uUnlit.value,u.uExposure.value,...light,
      rail.time,...rail.points.values(),
      ...Array.from(rail.trains.values(),t=>[t.route.id,t.stock.id,t.s,t.orientation,t.dir,
        t.requested,t.v,t.hold,t.door,t.onSpur,t.headlights,t.interior,t.chosenCar]).flat()
    ].join('/')
  }
  present(s:Stage,rail:Railway,now:number){
    if(rail.paused){
      const state=this.state(s,rail)
      if(this.previous!==state||this.revision!==s.draws){
        this.settled=0
        this.readyAt=now+230 // The turnout motor can still move for 91 ms.
        this.previous=state
      }
      if(this.settled>=(s.temporal?24:3)&&now>=this.readyAt){
        this.held=true
        this.skipped++
        return false
      }
      this.settled++
    }else this.previous=''
    this.held=false
    s.frame(rail.time)
    this.submitted++
    this.revision=s.draws
    return true
  }
}
