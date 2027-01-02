import * as T from 'three'
import { clamp,lerp,mod,offset,PI,smooth,type V3 } from '../core/geometry.ts'
import { cab,cars,bodyPoint,isInside,sample,windowAt,type Railway,type Car,type Train } from '../core/operation.ts'
import type { Stage } from './stage.ts'
import type { Item } from './workshop.ts'
import type { Installation, Shot, Stock, ViewSeat,SeatFraming } from '../core/types.ts'
import { Passenger,fieldAtWindow,heading,pitchLimit,seatDip,saloonNear,type CabinSpace } from '../core/passenger.ts'
import { inspectPose } from './survey.ts'
import { belowDeck } from '../core/locations.ts'
import {weather} from '../rooms/07/weather.ts'
import { Studio,depthKey } from '../core/studio.ts'
import { follow } from '../core/chase.ts'
import {outsideRock,tablePitch,tableReach,tunnelExit} from './table-view.ts'

type Vec=T.Vector3
const V=(a:V3)=>new T.Vector3(...a)
type Contact={x:number,y:number}
const zoomKeys=['Equal','Minus','NumpadAdd','NumpadSubtract']
const moveKeys=['KeyW','KeyA','KeyS','KeyD']
type Transition={age:number,from:Vec,aim:Vec,focus:number,fov:number,aperture:number,to:Shot}
export type MovingView='follow'|'cab'|'window'
export type CameraMode='orbit'|MovingView
export class CameraRig {
  stage:Stage
  rail:Railway
  mode:CameraMode='orbit'
  view=''
  side=1
  private seated=false
  get desk(){
    const t=this.rail.active
    if(!t)return
    const forward=t.dir===t.orientation
    const car=t.stock.vehicles?.at(forward?0:-1)
    return car?.direction===(forward?1:-1)?car.desk:undefined
  }
  get atDesk(){return this.mode==='cab'&&this.seated&&!!this.desk}
  speed=1
  activeShot?:Shot
  transition?:Transition
  contacts=new Map<number,Contact>()
  keys=new Set<string>()
  start?:{id:number,x:number,y:number,time:number,button:number}
  click?:(part:Item|undefined,x:number,y:number)=>void
  meter?: (x:number,y:number)=>boolean
  change?:()=>void
  slot:(id:string,i:number)=>number
  pose:(id:string)=>Car[]|undefined
  studio=new Studio()
  // A guided journey can borrow a time of day without changing saved settings.
  sceneMinute?:number
  get displayMinute(){return this.sceneMinute??this.studio.minute}
  private overrideLight?:number
  private targetNight=0
  get night(){return this.targetNight}
  set night(v:number){
    this.targetNight=clamp(v)
    this.overrideLight=v>0&&v<1?v:undefined
    this.studio.minute=this.studio.at(v>.5?'midnight':'daytime')
  }
  get lensName(){return depthKey(this.view)}
  illuminate(instant=false,dt=0){
    let solar=this.displayMinute
    if(this.rail.layout.id==='07'&&weather(this.rail).summer){
      // Map the hours after sunset onto a shallow arc above the horizon.
      // The hands on the station clock keep the actual civil time.
      const {dawn,set}=this.studio
      const span=1440-set+dawn,phase=mod(solar-set,1440)
      if(phase<span){
        const horizon=12*Math.sin(PI*phase/span)
        solar=phase<span*.5?set+horizon:dawn-horizon
      }
    }
    const key=this.studio.light(this.rail.layout.light,solar)
    this.targetNight=this.overrideLight??key.night
    const s=this.stage,step=dt*1.34
    s.night=instant?this.night:clamp(this.night,s.night-step,s.night+step)
    const lamp=this.studio.lights==='autoLamp'?s.night:key.glow
    s.illuminate(key,lamp,instant,dt)
    if(this.rail.layout.id!=='01')s.clock(this.displayMinute)
    if(this.rail.layout.id==='03'||this.rail.layout.id==='04'||this.rail.layout.id==='05'||this.rail.layout.id==='06'||this.rail.layout.id==='07'||this.rail.layout.id==='08'){
      const {dawn,set}=this.studio,m=this.displayMinute,d=m-dawn
      const day=smooth(18,96,Math.min(d,set-m))
      const gold=smooth(-67,-7,Math.min(d,set-m))*(1-day)
      s.uniform.uDawn.value.set(clamp(d/37,-2,8),day,smooth(-48,-3,d)*(1-smooth(59,164,d)),gold)
    }
    const depth=this.studio.depth(this.lensName)
    s.focusOverride=depth.focus
    s.blurring=depth.strength/100
    s.extraBlur=!!this.studio.scenes[this.lensName]
  }
  private tracked?:{item:Item,car:number,train:Train,figure:boolean,angle:number,height:number}
  followZoom=1
  followAngle=.68
  followHeight=.43
  private roomFor:(model:Stock,seat:ViewSeat)=>CabinSpace
  private passenger?:{train:Train,end:number,eye:Passenger}
  get rider(){return this.mode==='window'?this.passenger?.eye:undefined}
  walkInput={forward:0,right:0}
  look=0
  tilt=0
  fov=26
  // Camera gate in CSS pixels. Projection shifts the optical centre into
  // the unobscured part of the live model, without resizing the WebGL canvas.
  gate?:{x:number,y:number,w:number,h:number}
  private atMap?:{x:number,y:number,z:number,w:number,d:number,item?:Installation}
  private previous?:()=>void
  private wheelGoal?:number
  private free?:{aspect?:number,panorama:boolean,aperture:number,exit?:ReturnType<typeof tunnelExit>}
  private inBore=false
  private pulling=false
  private pinch?:{x:number,y:number,gap:number,eye:Vec,aim:Vec}
  // Alishan starts following automatically. The first manual table gesture
  // takes over the last rendered pose, without another terrain or bore scan.
  private get mountainTable(){
    return (this.rail.layout.id==='03'||this.rail.layout.id==='04'||this.rail.layout.id==='05'||this.rail.layout.id==='06'||this.rail.layout.id==='07'||this.rail.layout.id==='08')&&!this.gate&&(this.mode==='orbit'||this.mode==='follow'&&!this.tracked)
  }
  readonly signal:AbortSignal
  constructor(stage:Stage,rail:Railway,poses:(id:string)=>Car[]|undefined,slot:(id:string,i:number)=>number,
    roomFor:(model:Stock,seat:ViewSeat)=>CabinSpace,signal:AbortSignal) {
    this.signal=signal
    this.roomFor=roomFor
    this.stage=stage;this.rail=rail;this.pose=poses;this.slot=slot
    const canvas=stage.renderer.domElement
    canvas.addEventListener('contextmenu',e=>e.preventDefault(),{signal})
    canvas.addEventListener('pointerdown',e=>this.down(e),{signal})
    canvas.addEventListener('pointermove',e=>this.move(e),{signal})
    canvas.addEventListener('pointerup',e=>this.up(e),{signal})
    canvas.addEventListener('pointercancel',e=>{
      this.contacts.delete(e.pointerId);this.start=this.pinch=undefined;this.pulling=false
    },{signal})
    canvas.addEventListener('wheel',e=>{
      e.preventDefault()
      if(!e.deltaY)return
      const factor=Math.exp(clamp(e.deltaY*(e.deltaMode?12:1)*.00141,-.69,.69))
      if(this.mountainTable)this.roll(factor)
      else this.zoom(factor)
    },{passive:false,signal})
    window.addEventListener('blur',()=>this.cancelMotion(),{signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.cancelMotion()},{signal})
    window.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
      if(document.querySelector('dialog[open]'))return
      if(this.mountainTable){
        const turn=e.code.startsWith('Arrow')&&(e.shiftKey||this.keys.has(e.code))
        if(turn||moveKeys.includes(e.code)||zoomKeys.includes(e.code)){
          e.preventDefault()
          if(!this.keys.has(e.code)){
            if(zoomKeys.includes(e.code)){
              this.wheelGoal=undefined
              this.pulling=false
            }
            this.release()
            this.keys.add(e.code)
            this.tableKeys(1/60)
          }
          return
        }
      }
      if(moveKeys.includes(e.code))this.keys.add(e.code)
      if(this.mode==='window'&&(['PageUp','PageDown'].includes(e.code)||zoomKeys.includes(e.code))){
        this.keys.add(e.code);e.preventDefault()
      }
    },{signal})
    window.addEventListener('keyup',e=>this.keys.delete(e.code),{signal})
  }
  cancelMotion(){
    this.keys.clear();this.contacts.clear();this.start=this.pinch=undefined
    this.wheelGoal=undefined
    this.pulling=false
    this.walkInput={forward:0,right:0}
  }
  preset(id:string,instant=false,applyLight=false){
    this.endSurvey(false)
    const shot=this.rail.layout.shots.find(q=>q.id===id)??this.rail.layout.shots[0]
    this.activeShot=shot;this.view=shot.id;this.mode='orbit'
    this.stage.serviceView(!!shot.cutaway,!!shot.below)
    if(applyLight || shot.night){
      this.night=shot.night?1:0
      if(instant)this.illuminate(true)
    }
    this.frame(shot,instant)
    this.change?.()
  }
  private frame(shot:Shot,instant:boolean){
    const s=this.stage,eye=s.camera.position
    if(this.mountainTable)this.cancelMotion()
    this.transition=undefined
    if(!instant){
      this.transition={age:0,from:eye.clone(),aim:s.aim.clone(),focus:s.focus,fov:this.fov,aperture:s.aperture,to:shot}
    }else{
      eye.set(...shot.eye);s.aim.set(...shot.target)
      s.aperture=shot.aperture??1.26;s.focus=shot.focus??eye.distanceTo(s.aim)
      this.fov=shot.fov
      this.project()
    }
  }
  inFrame(id:string) {
    const state=this.pose(id)
    if(!state)return false
    return state.some(({pose:p})=>{
      const q=new T.Vector3(p.x,p.y+13,p.z).project(this.stage.camera)
      return q.z>0&&q.z<1&&Math.abs(q.x)<.86&&Math.abs(q.y)<.82
    })
  }
  bookmark(){
    const s=this.stage,shot=this.activeShot,mode=this.mode,view=this.view,side=this.side,track=this.tracked,below=s.below
    const selected=this.rail.selected
    const state={free:this.free,look:this.look,tilt:this.tilt,followZoom:this.followZoom,followAngle:this.followAngle,followHeight:this.followHeight,seated:this.seated,
      passenger:this.passenger&&{...this.passenger,eye:this.passenger.eye.clone()}}
    const prior:Shot=this.transition?.to??{id:view,name:['',''],eye:s.camera.position.toArray(),target:s.aim.toArray(),
      fov:this.fov,focus:s.focus,aperture:s.aperture,cutaway:!s.sceneryLids.visible}
    return ()=>{
      this.view=view;this.activeShot=shot;this.mode=mode;this.side=side;this.tracked=track
      Object.assign(this,state)
      this.transition=undefined
      s.serviceView(!!prior.cutaway,below)
      if(this.rail.trains.has(selected))this.rail.selected=selected
      if(mode==='orbit')this.frame(prior,true)
      else if(this.rail.active){this.track();this.project()}
      else this.preset('station',true)
      this.change?.()
    }
  }
  survey(gate:NonNullable<CameraRig['gate']>){
    this.previous??=this.bookmark()
    this.gate=gate
  }
  endSurvey(restore:boolean){
    const back=this.previous
    this.previous=this.gate=this.atMap=undefined
    if(this.stage.camera.view?.enabled)this.stage.camera.clearViewOffset()
    if(back&&restore)back()
  }
  overhead(area:{x:number,y:number,z:number,w:number,d:number,item?:Installation,below?:boolean},instant=false){
    this.release()
    this.atMap=area
    const gate=this.gate,s=this.stage
    const aspect=gate?gate.w/gate.h:s.camera.aspect
    const span=Math.max(area.d,area.w/aspect,54)
    const distance=Math.min(7700,span*1.26+36)
    const fov=Math.atan(span*.60/distance)*360/PI
    this.view='parts-top'
    s.serviceView(!!area.item?.underCover,area.below)
    this.frame({id:this.view,name:['',''],eye:[area.x,area.y+distance,area.z+.001],
      target:[area.x,area.y,area.z],focus:distance,aperture:0,fov},instant)
    this.change?.()
  }
  example(shot:Shot,instant=false){
    this.release()
    this.stage.serviceView(!!shot.cutaway,!!shot.below)
    this.view=shot.id
    this.frame(shot,instant)
    this.change?.()
  }
  inspect(item:Item,instant=false,angle?:number,tilt?:number) {
    this.release()
    const s=this.stage,gate=this.gate
    s.serviceView(!!item.underCover,belowDeck(item))
    const pose=inspectPose(s,item,gate?gate.w/gate.h:s.camera.aspect,angle,tilt)
    this.view='inspect'
    if(item.animated){
      const [x,y,z]=pose.target
      this.atMap={x,y,z,w:item.size[0],d:item.size[2],item}
    }
    this.frame({name:['',''],id:this.view,eye:pose.eye,target:pose.target,fov:32,
      focus:pose.distance,aperture:clamp(pose.distance*.00156,.024,.79)},instant)
    this.change?.()
  }
  trace(item:Item){
    const t=this.rail.active,car=Number(item.key.split('-').at(-1))
    if(!t)return
    const state=(this.pose(t.route.id)??cars(t))[car]
    if(!state)return
    const p=state.pose,figure=item.size[1]<12
    const z=(item.pos[2]-p.z)*Math.cos(p.a)-(item.pos[0]-p.x)*Math.sin(p.a)
    // On a mountainside the selected coach is best viewed from the
    // valley. Keep that side for the entire inspection, including curves.
    const side=figure?-Math.sign(z)||1:t.route.tunnelFollow&&Math.cos(p.a)>0?-1:1
    this.ride('follow',side)
    const covered=isInside(t,state.s)
    this.tracked={item,car,train:t,figure,angle:figure?.346:.44,height:covered&&!t.route.tunnelFollow?1.41:figure?.051:.28}
    this.stage.serviceView(covered)
    this.track()
    this.project()
  }
  ride(mode:MovingView,side?:number,desk=false){
    if(!this.rail.active)return false
    this.seated=desk&&mode==='cab'&&!!this.desk
    this.atMap=undefined
    this.tracked=undefined
    this.stage.serviceView(false)
    if(side)this.side=side
    else if(mode==='follow'&&this.mode!==mode&&this.rail.active.route.chase)this.side=-this.rail.active.dir
    else if(this.mode===mode && mode!=='cab')this.side*=-1
    this.mode=mode;this.view=mode;this.activeShot=undefined;this.transition=undefined
    this.look=this.tilt=0;this.followZoom=1
    this.passenger=undefined
    this.cancelMotion()
    this.track();this.project();this.change?.()
    return true
  }
  frameSeat({lateral,turn,tilt,zoom}:SeatFraming){
    const view=this.rider
    if(!view)return
    view.z=Math.sign(view.z)*clamp(lateral,0,view.room.halfWidth)
    this.look=-this.side*turn
    this.tilt=tilt
    this.followZoom=zoom*Math.max(1,fieldAtWindow(1.7)/fieldAtWindow(this.stage.camera.aspect))
    this.track();this.project()
  }
  centreAisle(){
    const view=this.rider
    if(!view)return
    view.centre()
    this.look=-heading(this.side,0)
    this.tilt=0
    this.followZoom=1.14
    this.track();this.project()
  }
  step(forward:number,right:number,up=0){
    if(this.mode!=='window'||!this.passenger)return
    const {eye,end}=this.passenger
    eye.step(heading(this.side,this.look),end,forward,right,up)
  }
  private walking(dt:number){
    const k=(s:string)=>Number(this.keys.has(s))
    const forward=k('KeyW')-k('KeyS')+this.walkInput.forward
    const right=k('KeyD')-k('KeyA')+this.walkInput.right
    const d=dt*(this.rider?.room.crew?4.1:9.3)/Math.max(1,Math.hypot(forward,right))
    const up=k('PageUp')-k('PageDown')
    if(forward||right||up)this.step(forward*d,right*d,up*dt*3.8)
    const zoom=k('Minus')+k('NumpadSubtract')-k('Equal')-k('NumpadAdd')
    if(zoom)this.zoom(Math.exp(zoom*dt*1.09))
  }
  release(){
    const change=this.view!==''
    if(change&&this.mountainTable){
      const chase=this.mode==='follow',s=this.stage,[w,,d]=this.rail.layout.table
      this.free={
        aspect:this.activeShot?.frameAspect,aperture:s.aperture,
        panorama:!!this.activeShot?.panorama||chase&&this.followZoom<1.89,
        exit:chase&&this.inBore&&s.obstacle?tunnelExit(s.camera.position,s.aim,w,d,s.obstacle):undefined
      }
    }else if(change)this.free=undefined
    this.activeShot=this.transition=undefined
    this.atMap=this.tracked=undefined
    this.mode='orbit';this.view=''
    if(change)this.change?.()
  }
  private bank(car:Car){
    const v=Math.sin(car.roll),a=car.pose.a
    const pitch=car.pose.incline??0,h=Math.cos(car.roll),x=-h*Math.sin(pitch)
    this.stage.camera.up.set(Math.cos(a)*x-Math.sin(a)*v,h*Math.cos(pitch),Math.sin(a)*x+Math.cos(a)*v)
  }
  private track(){
    const t=this.rail.active
    if(!t){this.preset('station');return}
    const s=this.stage,eye=s.camera.position,aim=s.aim
    const consist=this.pose(t.route.id)??cars(t)
    const [p,end]=cab(t,consist)
    const lead=end===1?consist[0]:consist.at(-1)!
    const half=lead.length/2
    if(this.tracked?.train!==t)this.tracked=undefined
    if(this.mode==='follow'&&this.tracked){
      const {item,car,figure,angle,height}=this.tracked
      const r=clamp((figure?43:197)*this.followZoom,17,790)
      const [x,y,z]=item.pos
      const anchor={x,y:y+(figure?6.63:13.08),z,a:consist[car].pose.a}
      aim.set(anchor.x,anchor.y,anchor.z)
      let pitch=height
      if(t.route.tunnelFollow&&s.obstacle){
        const cut=isInside(t,consist[car].s)
        s.serviceView(cut)
        if(cut)pitch=Math.max(pitch,.62)
        else if(!s.isolate){
          for(let d=figure?12:19;d<=r;d+=6){
            const [x,y,z]=offset(anchor,d*Math.sin(angle),0,-this.side*d*Math.cos(angle))
            pitch=Math.max(pitch,Math.min(1.31,Math.atan2(s.obstacle(x,z)-y+2.1,d)))
          }
        }
      }
      const h=r*Math.cos(pitch)
      eye.set(...offset(anchor,h*Math.sin(angle),r*Math.sin(pitch),-this.side*h*Math.cos(angle)))
      this.fov=figure?26:32
      s.focus=r;s.aperture=clamp(r*.00356,.094,1.1)
    }else if(this.atDesk){
      // Body-fixed observer, like the passenger seats. Keeping the heading
      // relative to the windscreen is important as the bogies enter a bend.
      this.bank(lead)
      const [x,y,z]=this.desk!
      eye.set(...bodyPoint(lead,x,y,z))
      const pitch=this.tilt-.167,d=end*68*Math.cos(pitch)
      aim.set(...bodyPoint(lead,x+d*Math.cos(this.look),y+68*Math.sin(pitch),z+d*Math.sin(this.look)))
      this.fov=clamp(62*this.followZoom,32,89)
      s.focus=38;s.aperture=.012
    }else if(this.mode==='cab'){
      // Buffer-level camera, clear of the moulded front and lamps in both
      // directions. The first truck and the look-ahead point share the path.
      this.bank(lead)
      eye.set(...bodyPoint(lead,(half+.65)*end,18.05,-end*2.1))
      const look=sample(t,lead.s+(half+67)*t.dir)
      const dx=look.x-eye.x,dz=look.z-eye.z
      const a=Math.atan2(dz,dx)+this.look
      aim.set(eye.x+Math.cos(a)*73,eye.y-8.36+this.tilt*62+(look.y-p.y)*73/(half+67),eye.z+Math.sin(a)*73)
      this.fov=clamp(55*this.followZoom,34,84);s.focus=94;s.aperture=.136
    }else if(this.mode==='window'){
      const w=windowAt(t),q=consist[w.car]
      this.bank(q)
      const prior=this.passenger
      if(!prior||prior.train!==t||prior.eye.seat.car!==w.car){
        this.passenger={train:t,end,eye:new Passenger(w,this.roomFor(t.stock,w),this.side*end)}
      }else if(prior.end!==end){
        // Left and right follow the direction of travel, but a passenger
        // should stay at the same spot and keep looking at the same window.
        const facing=heading(this.side,this.look)-this.side*PI
        prior.end=end
        this.side*=-1
        this.look=facing-heading(this.side,0)
        this.change?.()
      }
      const {x,y,z}=this.passenger!.eye
      s.cabin.slot=this.slot(t.route.id,w.car)
      const seat=mod(q.s+x*t.orientation,t.route.path.length)
      s.uniform.uDarkBore.value=t.onSpur?0:t.route.tunnel.reduce((v,[a,b])=>
        Math.max(v,smooth(-8,20,Math.min(seat-a,b-seat))),0)
      if(t.route.tunnelFollow&&this.studio.lights!=='offLamp'&&s.uniform.uDarkBore.value>0){
        // The illuminated underground platform breaks the reflected strip
        // in the window. Fade across the canopy instead of switching at a sign.
        const stop=t.route.stop
        s.uniform.uDarkBore.value*=1-.84*smooth(-42,18,stop.length*.5-Math.abs(seat-stop.s))
      }
      const point=(x:number,y:number,z:number)=>t.passengerPoint?bodyPoint(q,...t.passengerPoint(w.car,x,y,z)):bodyPoint(q,x,y,z)
      eye.set(...point(x,y,z))
      const yaw=heading(this.side,this.look),pitch=seatDip+this.tilt
      const distance=68*Math.cos(pitch)*end
      aim.set(...point(x+Math.cos(yaw)*distance,y+68*Math.sin(pitch),z+Math.sin(yaw)*distance))
      this.fov=clamp(fieldAtWindow(s.camera.aspect)*this.followZoom,14,100)
      const saloon=!!t.stock.vehicles?.[w.car]?.saloon
      s.focus=saloon?35:56;s.aperture=saloon?.031:.069
    }else{
      const r=clamp(255*this.followZoom,97,960)
      const a=this.followAngle
      if(t.route.tunnelFollow){
        const shot=follow(t,lead,end,this.side,r,a,this.followHeight,s.obstacle)
        this.inBore=shot.inside>.95
        aim.set(...shot.aim);eye.set(...shot.eye)
        this.fov=shot.fov;s.aperture=shot.aperture;s.focus=shot.focus
        return
      }
      aim.set(...offset(p,(half-38)*end,11))
      const dx=Math.sin(a)*r*Math.cos(this.followHeight),dz=Math.cos(a)*r*Math.cos(this.followHeight)
      eye.set(...offset(p,(half-38+dx)*end,11+r*Math.sin(this.followHeight),-end*this.side*dz))
      this.fov=32;s.aperture=1.06;s.focus=Math.max(r*.8,r-24*Math.sin(a))
    }
  }
  private down(e:PointerEvent){
    if(e.button>2)return
    const canvas=this.stage.renderer.domElement
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    this.contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(this.mountainTable&&this.contacts.size===2){
      // Hold the current position as soon as the next gesture begins.
      this.wheelGoal=undefined
      this.pulling=false
    }
    this.start=this.contacts.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),button:e.button}:undefined
  }
  private move(e:PointerEvent){
    const p=this.contacts.get(e.pointerId)
    if(!p)return
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    if(this.start&&Math.hypot(e.clientX-this.start.x,e.clientY-this.start.y)>5)this.start=undefined
    if(this.mountainTable&&(!this.start||this.contacts.size===2)&&(dx||dy)){
      // Scrolling while dragging should change both angle and distance.
      // Only a direct pinch or a fresh gesture in the tunnel takes over zoom.
      if(this.free?.exit){
        this.wheelGoal=undefined
        this.pulling=false
      }
      if(this.mode==='follow')this.release()
    }
    if(this.contacts.size===2){
      const q=[...this.contacts.values()].find(q=>q!==p)!
      const old=Math.hypot(p.x-q.x,p.y-q.y),now=Math.hypot(e.clientX-q.x,e.clientY-q.y)
      if(this.mountainTable){
        // Browsers send each finger separately. Work from the original
        // span and midpoint so a parallel drag never accumulates zoom.
        const s=this.stage
        const ref=this.pinch??={x:(p.x+q.x)/2,y:(p.y+q.y)/2,gap:old,
          eye:s.camera.position.clone(),aim:s.aim.clone()}
        s.camera.position.copy(ref.eye);s.aim.copy(ref.aim)
        if(now>.1&&ref.gap>.1)this.zoom(ref.gap/now)
        this.pulling=ref.gap-now>1
        this.pan((e.clientX+q.x)/2-ref.x,(e.clientY+q.y)/2-ref.y)
      }else{
        if(now>.1&&old>.1)this.zoom(old/now)
        if(this.mode==='orbit')this.pan(dx*.5,dy*.5)
        if(this.mode==='window')this.slide(dx*.5,dy*.5)
      }
    }else if(!this.start){
      if(this.mode==='follow'&&this.tracked){
        this.tracked.angle+=dx*.0065*this.side
        this.tracked.height=clamp(this.tracked.height+dy*.005,-.14,1.48)
      }else if(this.mode==='follow'){
        this.followAngle+=dx*.0065*this.side
        this.followHeight=clamp(this.followHeight+dy*.005,.035,1.49)
      }else if(this.mode==='window'){
        if(e.shiftKey||e.ctrlKey||e.buttons===2||e.buttons===4)this.slide(dx,dy)
        else{
          // Unlimited yaw. Keep the car's own up vector stable at the poles.
          const turn=PI/Math.max(440,Math.min(760,this.stage.width*.68))*clamp(this.followZoom,.35,1.4)
          this.look+=dx*turn
          this.tilt=clamp(this.tilt+dy*turn,-pitchLimit-seatDip,pitchLimit-seatDip)
        }
      }else if(this.mode==='cab'){
        this.look=this.atDesk?this.look+dx*.004:clamp(this.look+dx*.004,-.85,.85)
        this.tilt=clamp(this.tilt+dy*.0035,-.41,.45)
      }else if(e.shiftKey||e.ctrlKey||e.buttons!==1)this.pan(dx,dy)
      else this.orbit(dx,dy)
    }
    p.x=e.clientX;p.y=e.clientY
  }
  private slide(dx:number,dy:number){
    const scale=clamp(14/this.stage.height,.012,.045)
    this.step(0,-dx*scale,dy*scale*.73)
  }
  private up(e:PointerEvent){
    const click=this.start
    this.start=this.pinch=undefined
    this.contacts.delete(e.pointerId)
    if(click?.id===e.pointerId&&click.button===0&&Math.hypot(e.clientX-click.x,e.clientY-click.y)<=6){
      if(this.meter?.(e.clientX,e.clientY))return
      const item=this.stage.pick(e.clientX,e.clientY)
      this.click?.(item,e.clientX,e.clientY)
    }
  }
  orbit(dx:number,dy:number) {
    this.release()
    if(this.free?.exit)this.free={...this.free,exit:undefined}
    const s=this.stage
    const q=s.camera.position.clone().sub(s.aim)
    const sph=new T.Spherical().setFromVector3(q)
    sph.theta-=dx*.005
    const phi=sph.phi-dy*.004
    sph.phi=this.mountainTable?tablePitch(phi,sph.radius,s.aim.y,this.floor):clamp(phi,.015,PI/2+.27)
    s.camera.position.setFromSpherical(sph).add(s.aim)
    this.limit()
  }
  pan(dx:number,dy:number) {
    this.release()
    if(this.free?.exit&&this.contacts.size<2)this.free={...this.free,exit:undefined}
    const s=this.stage,c=s.camera
    const r=c.position.distanceTo(s.aim)
    const scale=2*r*Math.tan(c.fov*PI/360)/Math.max(1,s.height)
    const shift=new T.Vector3(-dx*scale,dy*scale,0).applyQuaternion(c.quaternion)
    const prev=s.aim.clone()
    s.aim.add(shift)
    const [x,h,z]=this.rail.layout.table
    const margin=this.mountainTable?520:0
    const low=this.mountainTable?Math.max(this.floor+16,this.floor+prev.y-c.position.y):-h
    s.aim.clamp(new T.Vector3(-x/2-margin,low,-z/2-margin),new T.Vector3(x/2+margin,this.rail.layout.id==='03'?906+margin:550,z/2+margin))
    c.position.add(s.aim.clone().sub(prev))
    this.limit()
  }
  private get floor(){return -this.rail.layout.table[1]+55}
  private tableKeys(dt:number){
    const key=(k:string)=>Number(this.keys.has(k))
    const turn=key('ArrowRight')-key('ArrowLeft'),tilt=key('ArrowUp')-key('ArrowDown')
    if(turn||tilt)this.orbit(turn*dt*286,tilt*dt*286)
    const x=key('KeyA')-key('KeyD'),y=key('KeyW')-key('KeyS')
    if(x||y)this.pan(x*dt*422,y*dt*422)
    const zoom=key('Minus')+key('NumpadSubtract')-key('Equal')-key('NumpadAdd')
    if(zoom)this.zoom(Math.exp(zoom*dt*1.78))
  }
  private range(current:number,factor:number){
    const s=this.stage,[x,,z]=this.rail.layout.table
    if(!this.mountainTable)return clamp(current*factor,16,7660)
    const limit=factor>1?tableReach(s.camera,s.aim,x,z):7660
    return clamp(current*factor,16,Math.max(limit,current))
  }
  private roll(factor:number){
    this.release()
    const s=this.stage,r=s.camera.position.distanceTo(s.aim)
    // Accumulate notches, but reverse immediately when the wheel reverses.
    const prior=this.wheelGoal??r
    this.wheelGoal=this.range((prior-r)*(factor-1)<0?r:prior,factor)
    this.pulling=factor>1
  }
  private dolly(radius:number){
    const s=this.stage,eye=s.camera.position
    const arm=eye.sub(s.aim).setLength(radius)
    const exit=this.mountainTable?this.free?.exit:undefined
    if(exit&&exit.to!==exit.from){
      const angles=new T.Spherical().setFromVector3(arm)
      angles.phi=lerp(exit.from,exit.to,smooth(exit.start+12,exit.range,radius))
      arm.setFromSpherical(angles)
    }else if(this.mountainTable&&arm.y+s.aim.y<this.floor){
      const angles=new T.Spherical().setFromVector3(arm)
      angles.phi=tablePitch(angles.phi,radius,s.aim.y,this.floor)
      arm.setFromSpherical(angles)
    }
    eye.add(s.aim)
    // Keep a clear panorama or a flat overhead shot clear on the first
    // wheel tick. A close-up preset can still stop down at short range.
    const aperture=this.mountainTable?this.free?.aperture:undefined
    s.focus=radius
    s.aperture=exit?clamp(radius*.0014,.14,1.2):Math.min(aperture??1.32,clamp(radius*.011,.24,1.32))
    this.limit()
  }
  zoom(f:number){
    if(this.mountainTable&&this.mode==='follow')this.release()
    if(this.mode==='window'){
      const base=fieldAtWindow(this.stage.camera.aspect)
      this.followZoom=clamp(this.followZoom*f,14/base,100/base)
      return
    }
    if(this.mode!=='orbit'){this.followZoom=clamp(this.followZoom*f,.36,3.7);return}
    this.release()
    const s=this.stage
    this.pulling=this.mountainTable&&f>1
    this.dolly(this.range(s.camera.position.distanceTo(s.aim),f))
  }
  private limit(){
    const s=this.stage
    s.camera.position.y=Math.max(this.floor,s.camera.position.y)
  }
  project(walk=false){
    const s=this.stage,c=s.camera
    const r=c.position.distanceTo(s.aim)
    const free=this.mountainTable&&!this.view?this.free:undefined
    const landscape=this.activeShot?.panorama&&this.activeShot.id===this.view||free?.panorama&&r<490
    s.panorama?.(walk||landscape||this.mode==='window'||this.mode==='cab'||this.mode==='follow'&&!this.tracked&&this.followZoom<1.89)
    // Give the frame more breathing room on a phone without changing the
    // optical centre or the model scale. Close cameras retain a tiny near clip.
    let fov=this.fov
    const authored=this.activeShot?.id===this.view?this.activeShot.frameAspect:free?.aspect
    const f=authored??(this.view==='all'?1.713:this.view==='top'?1.566:this.view==='power'?1.857:1.19)
    if(this.gate){
      const {x,y,w,h}=this.gate
      const dx=(s.width-w)/2-x,dy=(s.height-h)/2-y
      if(!c.view?.enabled||c.view.offsetX!==dx||c.view.offsetY!==dy||c.view.fullWidth!==s.width||c.view.fullHeight!==s.height)
        c.setViewOffset(s.width,s.height,dx,dy,s.width,s.height)
      fov=clamp(360/PI*Math.atan(Math.tan(fov*PI/360)*s.height/Math.max(1,h)),1,159)
    }else if(this.mode==='orbit' && c.aspect<f){
      fov=clamp(360/PI*Math.atan(Math.tan(fov*PI/360)*f/c.aspect),fov,f>1.5?138:104)
    }
    // Inside a cab, look through the windscreen without reusing the
    // last seated passenger's reflection plane on a different car.
    if(this.mode!=='window')s.cabin.slot=0
    s.uniform.uInside.value=this.mode==='window'||this.atDesk?1:0
    const rider=this.passenger
    let near=this.atDesk?.153:this.mode==='cab'?1.18:this.mode==='window'?.22:clamp(r*.009,.22,69)
    if(this.mode==='follow'&&!this.tracked&&this.rail.active?.route.chase){
      // Keep foliage immediately behind the camera out of the model
      // lens while leaving the nose and the full leading coach intact.
      near=Math.max(near,Math.min(.79*r-33,475))
    }
    if(this.atDesk||this.mode==='window'&&rider?.train.stock.vehicles?.[rider.eye.seat.car]?.saloon){
      const v=c.view
      const limit=v?.enabled?saloonNear(fov,c.aspect,v.offsetX/v.fullWidth,v.offsetY/v.fullHeight):saloonNear(fov,c.aspect)
      near=Math.min(near,limit)
    }
    const far=this.rail.layout.id==='03'||this.rail.layout.id==='04'||this.rail.layout.id==='05'||this.rail.layout.id==='06'||this.rail.layout.id==='07'||this.rail.layout.id==='08'?Math.max(11000,r+7400):11000
    if(c.near!==near||c.fov!==fov||c.far!==far){
      c.fov=fov;c.near=near;c.far=far;c.updateProjectionMatrix()
    }
    if(this.mode==='orbit'||this.mode==='follow')c.up.set(0,1,0)
    c.lookAt(s.aim);c.updateMatrixWorld()
  }
  update(dt:number) {
    const s=this.stage
    if(this.mode==='window')this.walking(dt)
    if(this.mode!=='orbit')this.track()
    if(this.atMap?.item?.moving||this.atMap?.item?.animated){
      const area=this.atMap,item=area.item!,target=V(item.pos)
      if(item.animated)target.y+=item.size[1]/2
      const train=this.rail.trains.get(item.key.split('-')[0])
      if(train?.route.tunnelFollow){
        const car=Number(item.key.split('-').at(-1))
        const state=(this.pose(train.route.id)??cars(train))[car]
        s.serviceView(isInside(train,state?.s))
      }
      const delta=target.clone().sub(new T.Vector3(area.x,area.y,area.z))
      area.x=target.x;area.y=target.y;area.z=target.z
      if(this.transition){
        const shot=this.transition.to
        shot.eye=V(shot.eye).add(delta).toArray()
        shot.target=target.toArray()
      }else{s.aim.add(delta);s.camera.position.add(delta)}
    }
    // Wait until a pinch or held key ends. A continuous gesture must
    // stay under the player's control, even while passing through rock.
    if(this.pulling&&!this.contacts.size&&!this.keys.size){
      this.pulling=false
      const exit=this.free?.exit
      if(exit&&this.mountainTable&&s.obstacle){
        const r=this.wheelGoal??s.camera.position.distanceTo(s.aim)
        if(r>exit.start+13){
          this.wheelGoal=exit.from===exit.to
            ?outsideRock(s.camera.position,s.aim,r,s.obstacle)
            :Math.max(r,exit.range)
        }
      }
    }
    if(this.mountainTable&&this.wheelGoal!==undefined){
      const r=s.camera.position.distanceTo(s.aim),goal=this.wheelGoal
      const left=Math.log(r/goal)*Math.exp(-dt*23)
      if(Math.abs(left)<.0004){
        this.wheelGoal=undefined
        this.dolly(goal)
        if(this.free?.exit&&goal>this.free.exit.start+13)this.free={...this.free,exit:undefined}
      }else this.dolly(goal*Math.exp(left))
    }
    if(this.mountainTable&&this.keys.size)this.tableKeys(dt)
    else if(this.mode!=='window'&&this.keys.size){
      const key=(k:string)=>Number(this.keys.has('Key'+k))
      this.pan((key('A')-key('D'))*dt*422,(key('W')-key('S'))*dt*422)
    }
    const blend=this.transition
    if(blend){
      blend.age+=dt
      const u=clamp(blend.age/.59),t=(1-Math.cos(u*PI))*.5
      const a=blend.to,eye=V(a.eye),target=V(a.target)
      s.camera.position.lerpVectors(blend.from,eye,t)
      const lift=clamp(eye.distanceTo(blend.from)*.26,0,1440)
      s.camera.position.y+=Math.sin(t*PI)*lift
      s.aim.lerpVectors(blend.aim,target,t)
      this.fov=lerp(blend.fov,a.fov,t)
      s.focus=lerp(blend.focus,a.focus??eye.distanceTo(target),t)+Math.sin(t*PI)*lift
      s.aperture=lerp(blend.aperture,a.aperture??1.26,t)
      if(u>=1)this.transition=undefined
    }
    this.illuminate(false,dt)
    this.project()
  }
}
