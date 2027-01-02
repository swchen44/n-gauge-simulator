import { MarketGuide } from './ui/maeklong.ts'
import { PolarGuide } from './ui/ofoten.ts'
import { WesternGuide } from './ui/mesa.ts'
import { BellGuide } from './ui/bellcourt.ts'
import { SeaGuide } from './ui/tides.ts'
import { tidalState } from './rooms/04/tide.ts'
import { MountainGuide } from './ui/alishan.ts'
import { Interface } from './ui/app.ts'
import { ownsSite,paperGuide } from './ui/guide.ts'
import { prepareRoom,roomAddress,roomFit,roomEntrance } from './ui/rooms.ts'
import { messages,preference } from './ui/text.ts'
import { tr } from './i18n/index.ts'
import { Bill } from './core/bill.ts'
import { RoomSound } from './core/sound.ts'
import { CameraRig } from './render/camera.ts'
import { type Assembly, Stage } from './render/stage.ts'
import { destination,entryFor,launch } from './core/launch.ts'
import type { Railway } from './core/operation.ts'
import * as minase from './rooms/01/index.ts'
import * as alpine from './rooms/02/index.ts'
import * as forest from './rooms/03/index.ts'
import * as bellcourt from './rooms/05/index.ts'
import * as ofoten from './rooms/07/index.ts'
import * as maeklong from './rooms/08/index.ts'
import * as mesa from './rooms/06/index.ts'
import * as sylt from './rooms/04/index.ts'
import { cabinSpace } from './rooms/01/boarding.ts'
import { Studio } from './core/studio.ts'
import { PerformancePlan,ratioFor } from './core/quality.ts'
import { device,Landscape } from './ui/device.ts'
import { platform } from './platform/playdrop.ts'

const sound=new RoomSound()
const params=new URLSearchParams(location.search)
const rooms=[minase,alpine,forest,sylt,bellcourt,mesa,ofoten,maeklong]
type RoomModule=typeof rooms[number]
const chooseRoom=(id:string)=>rooms.find(p=>p.room.id===id)??minase
const target=destination(params,rooms.map(p=>p.room),ownsSite)
const station=(room:RoomModule['room'])=>room.postmark+'　·　N '+room.id
const trains=new Map<string,Railway>()
const canvas=document.querySelector<HTMLCanvasElement>('#layout')!
let root=document.querySelector<HTMLElement>('#ui')!
const studio=Studio.read()
studio.query(params)
const plan=new PerformancePlan(studio.quality,studio.cap,device)
const orientation=new Landscape(sound,target?station(target):'N Gauge Simulator')
let activeRoom=target?.id

function warning(part?:string){
  if(document.getElementById('warning'))return
  const msg=document.createElement('dialog'),l=preference()
  msg.id='warning'
  msg.setAttribute('role','alertdialog')
  msg.setAttribute('aria-label',tr(messages.lost,l))
  const note=document.createElement('p')
  note.textContent=tr(messages.lost,l)
  msg.append(note)
  for(const key of ['retry','ecoRetry','paper'] as const){
    const button=document.createElement('button')
    button.textContent=tr(messages[key],l)
    button.dataset.retry=key
    button.onclick=()=>{
      const url=target?.id===activeRoom?new URL(location.href):roomAddress(activeRoom!)
      if(key==='paper')url.searchParams.set('guide','1')
      if(key==='ecoRetry')url.searchParams.set('quality','eco')
      if(part){
        url.searchParams.set('part',part)
        url.searchParams.delete('sample')
        url.searchParams.delete('clean')
      }
      if(url.href===location.href)location.reload()
      else location.assign(url)
    }
    msg.append(button)
  }
  msg.oncancel=e=>e.preventDefault()
  msg.onkeydown=e=>e.stopPropagation()
  document.body.append(msg);msg.showModal()
}
function renderer(room:RoomModule['room']){
  try{
    const context=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:true,stencil:false,
      powerPreference:plan.profile==='eco'?'low-power':'high-performance'})
    if(!context)return undefined
    plan.assess(context.getParameter(context.MAX_TEXTURE_SIZE))
    return new Stage(canvas,room,plan.profile)
  }
  catch(e){console.warn('3D unavailable',e);return undefined}
}
let started=false
function start(){
  orientation.sync()
  if(__PLAYDROP__&&orientation.blocked)platform!.ready()
  if(started||orientation.blocked)return
  started=true
  if(target){openRoom(target.id);return}
  // No WebGL context, room assembly or railway clock until selection.
  canvas.inert=true
  roomEntrance(preference(),openRoom)
  if(__PLAYDROP__)platform!.ready()
}
function openRoom(id:string){
  const initial=chooseRoom(id)
  activeRoom=initial.room.id
  params.set('room',activeRoom)
  orientation.station=station(initial.room)
  canvas.inert=false
  const available=!params.has('guide')&&typeof WebGL2RenderingContext!=='undefined'
  if(!available){guide();return}
  prepareRoom(initial.room,preference(),progress=>{
    const gl=renderer(initial.room)
    if(!gl){guide();return}
    enter(initial,gl,params,progress).catch(failed)
  })
}
function failed(error:unknown){
  if(__PLAYDROP__)platform!.fail()
  warning()
  throw error
}
function guide(){
  document.getElementById('arrival')?.remove()
  paperGuide(root,params,!params.has('guide'))
  if(__PLAYDROP__)requestAnimationFrame(()=>platform!.ready())
}

async function enter(place:RoomModule,stage:Stage,params:URLSearchParams,advance:Assembly){
  const {room,furnish,photographs}=place
  studio.useRoom(room.id)
  const session=new AbortController(),{signal}=session
  let last=0,ready=false,lost=false
  let interrupted:undefined|(()=>string|undefined)
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    lost=true
    sound.blocked=true;sound.release()
    warning(interrupted?.()??params.get('part')??undefined)
  },{signal})
  canvas.addEventListener('webglcontextrestored',()=>{
    stage.restoreSurfaces()
    const alert=document.querySelector<HTMLDialogElement>('#warning')
    alert?.close();alert?.remove()
    lost=false;sound.blocked=orientation.blocked
    resize()
  },{signal})
  const saved=trains.get(room.id)
  const {rail,view,side,seatView,desk}=saved?{rail:saved,view:room.shots[0].id}:launch(room,params)
  trains.set(room.id,rail)
  const progress:Assembly=async done=>{
    await advance(done)
    // A rotation during assembly is still subject to the landscape gate.
    while(orientation.blocked||lost)await new Promise<void>(resolve=>{
      if(lost)canvas.addEventListener('webglcontextrestored',()=>resolve(),{once:true})
      else window.addEventListener('resize',()=>resolve(),{once:true})
    })
  }
  await progress(.07)
  const {fleet,updates,ground}=await furnish(stage,rail,progress)
  await progress(.868)
  fleet.update(rail)
  const bill=new Bill(room.products,stage.catalog.items)
  const camera=new CameraRig(stage,rail,id=>fleet.models.get(id)?.state,
    (id,i)=>fleet.models.get(id)?.parts[i]?.slot??0,cabinSpace,signal)
  camera.studio=studio
  if(room.id!=='01'&&room.id!=='05'&&room.id!=='07'&&room.id!=='08')camera.side=-1
  camera.preset(view,true)
  // A night deep link can also specify a clock time or a running rate.
  if(room.id==='03'&&view==='sunrise'&&(params.has('view')||params.has('clean'))&&!params.has('time')&&!params.has('flow')){
    studio.minute=studio.dawn+10
  }
  studio.query(params)
  if(rail.active&&(view==='window'||view==='follow'||view==='cab'))
    camera.ride(view,params.get('side')==='left'?-1:params.get('side')==='right'?1:side??camera.side,desk)
  stage.detail=params.get('shade')==='a'?0:1
  camera.illuminate(true)
  await progress(.87)
  const lighting=stage.prepareLight()
  await progress(.93)
  await lighting
  await progress(.98)
  sound.volume=studio.volume/100
  function resize(){
    last=0
    plan.reset()
    if(orientation.blocked||lost)return
    const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
    const ratio=ratioFor(plan.profile,w,h,devicePixelRatio,stage.renderer.capabilities.maxTextureSize)
    stage.resize(w,h,ratio)
  }
  function configure(){
    if(stage.profile!==plan.profile)stage.configure(plan.profile)
    resize()
  }
  resize()
  if(view==='window'&&seatView&&!params.has('aisle'))camera.frameSeat(seatView)
  window.addEventListener('resize',resize,{signal})
  document.addEventListener('visibilitychange',()=>{
    last=0;plan.reset();stage.pausedFrame.invalidate()
    if(document.hidden){
      sound.release();sound.update(rail,camera)
      if(studio.flow&&!params.has('flow'))studio.save()
    }
  },{signal})
  if(!saved)rail.paused=params.has('freeze')
  function sync(){return fleet.update(rail)&&bill.refresh()}
  const ui=new Interface(root,camera,sound,bill,photographs,sync,params.has('clean'),plan,configure)
  ui.changeRoom=id=>{
    if(id===room.id||signal.aborted||lost)return
    const next=chooseRoom(id)
    activeRoom=next.room.id
    const url=roomAddress(activeRoom)
    if(target&&!__PLAYDROP__)try{history.replaceState(history.state,'',url)}catch{/* Embedded file viewer. */}
    const options=new URLSearchParams()
    if(rail.paused)options.set('freeze','')
    sound.leave()
    camera.cancelMotion()
    session.abort()
    root.inert=true
    orientation.station=station(next.room)
    prepareRoom(next.room,ui.lang,progress=>{
      const blank=document.createElement('div')
      blank.id='ui';root.replaceWith(blank);root=blank
      stage.changeRoom(next.room)
      enter(next,stage,options,progress).catch(failed)
    })
  }
  const tide=room.id==='04'?tidalState(rail):undefined
  tide?.tick(studio.minute)
  if(!saved)tide?.seek(params.get('tide'))
  const coast=room.id==='04'?new SeaGuide(ui,params,!!saved):undefined
  const delta=room.id==='08'?new MarketGuide(ui,params,!!saved):undefined
  const polar=room.id==='07'?new PolarGuide(ui,params,!!saved):undefined
  const western=room.id==='06'?new WesternGuide(ui,params,!!saved):undefined
  const london=room.id==='05'?new BellGuide(ui,params,!!saved):undefined
  const mountain=room.id==='03'?new MountainGuide(ui,params,!!saved):undefined
  if(params.has('aisle'))ui.startInAisle()
  interrupted=()=>{
    sound.update(rail,camera)
    camera.cancelMotion()
    return ui.panel==='parts'?ui.parts.sku:undefined
  }
  const album=params.get('album')
  if(album!==null&&!ui.hidden){
    const entry=entryFor(room,album)
    ui.open('collection',entry?.id)
  }
  const part=params.get('part')
  if(part!==null&&!ui.hidden){ui.open('parts');ui.parts.openAt(part,params.get('sample'))}
  else if(params.has('area')&&!params.has('settings')&&!ui.hidden){
    ui.open('parts');ui.parts.browse(params.get('area')!,params.get('layer')??'deck')
  }
  const settings=params.get('settings')
  if(settings!==null&&!ui.hidden){
    if(settings==='display'||settings==='depth'||settings==='clock')ui.settings.tab=settings
    ui.open('settings')
  }
  if(params.has('space')&&!ui.hidden)roomFit(room,ui.lang,rail)
  const times:number[]=[]
  if(__PLAYDROP__)platform!.onPauseChange=()=>{
    last=0
    plan.reset()
    if(platform!.paused){
      camera.cancelMotion()
      sound.release()
    }
  }
  function animate(now:number){
    if(signal.aborted)return
    requestAnimationFrame(animate)
    // Render once even if the host starts paused behind its loading cover.
    if(__PLAYDROP__&&platform!.paused&&ready){last=0;return}
    if(orientation.blocked||(ready&&document.hidden)||lost){
      if(last)sound.update(rail,camera)
      last=0;return
    }
    if(!plan.due(now))return
    const elapsed=last?Math.max(0,(now-last)/1000):0
    const dt=Math.min(.1,elapsed);last=now
    times.push(now);if(times.length>150)times.shift()
    studio.advance(elapsed,rail.paused||camera.sceneMinute!==undefined)
    rail.tick(dt*(mountain?.speed??1))
    tide?.tick(studio.minute)
    coast?.update(now)
    polar?.update(dt)
    delta?.update(dt)
    const changed=sync()
    mountain?.update(now)
    london?.update(dt)
    western?.update()
    const outing=mountain?.outing??london?.outing??polar?.outing??delta?.outing
    if(outing)outing.render(dt)
    else camera.update(dt)
    london?.project()
    updates.forEach(fn=>fn(rail,dt))
    sound.update(rail,camera,outing)
    ui.update(now,changed)
    const resting=stage.pausedFrame.held
    if(!stage.pausedFrame.present(stage,rail,now)){
      if(!resting)plan.reset()
      return
    }
    if(resting)plan.reset()
    if(!ready){
      // A callback queued while the first scene was being built can carry
      // the time of navigation. Loading must not advance the room clock.
      last=0;ready=true;plan.reset()
      document.getElementById('arrival')?.remove()
      if(__PLAYDROP__)platform!.ready()
    }else if(plan.sample(now))configure()
  }
  Object.assign(window,{game:{ui,stage,rail,fleet,bill,sound,camera,ground,times,studio,plan,orientation,mountain,tide,coast,london,western,polar,delta,get ready(){return ready}}})
  // Submit the opening still even if the host is withholding animation
  // callbacks. In a hidden tab the train stays at its initial position.
  animate(performance.now())
}
// A phone held vertically stays on the inexpensive orientation cue. Rotating
// mid-journey suspends the same scene without changing the user's pause state.
if(__PLAYDROP__){
  platform!.connect().catch(()=>console.warn('PlayDrop host unavailable')).then(()=>{
    window.addEventListener('resize',start)
    try{start()}catch(error){platform!.fail();throw error}
  })
}else{
  window.addEventListener('resize',start)
  start()
}
