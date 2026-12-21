import { Interface } from './ui/app.ts'
import { paperGuide } from './ui/guide.ts'
import { messages,preference } from './ui/text.ts'
import { tr } from './i18n/index.ts'
import { Bill } from './core/bill.ts'
import { RoomSound } from './core/sound.ts'
import { CameraRig } from './render/camera.ts'
import { Stage } from './render/stage.ts'
import { entryFor,launch } from './core/launch.ts'
import { room, furnish, photographs } from './rooms/01/index.ts'
import { cabinSpace } from './rooms/01/boarding.ts'
import { Studio } from './core/studio.ts'
import { PerformancePlan,ratioFor } from './core/quality.ts'
import { device,Landscape } from './ui/device.ts'
import { platform } from './platform/playdrop.ts'

const sound=new RoomSound()
const params=new URLSearchParams(location.search)
const canvas=document.querySelector<HTMLCanvasElement>('#layout')!
const root=document.querySelector<HTMLElement>('#ui')!
const studio=Studio.read()
studio.query(params)
const plan=new PerformancePlan(studio.quality,studio.cap,device)
const orientation=new Landscape(sound)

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
      const url=new URL(location.href)
      if(key==='paper')url.searchParams.set('guide','1')
      if(key==='ecoRetry')url.searchParams.set('quality','eco')
      if(part)url.searchParams.set('part',part)
      if(url.href===location.href)location.reload()
      else location.assign(url)
    }
    msg.append(button)
  }
  msg.oncancel=e=>e.preventDefault()
  msg.onkeydown=e=>e.stopPropagation()
  document.body.append(msg);msg.showModal()
}
function renderer(){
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
  const available=!params.has('guide')&&typeof WebGL2RenderingContext!=='undefined'
  const gl=available?renderer():undefined
  if(!gl){
    paperGuide(root,params,!params.has('guide'))
    if(__PLAYDROP__)requestAnimationFrame(()=>platform!.ready())
    return
  }
  const stage=gl
  let last=0,ready=false,lost=false
  canvas.addEventListener('webglcontextrestored',()=>{
    stage.restoreSurfaces()
    const alert=document.querySelector<HTMLDialogElement>('#warning')
    alert?.close();alert?.remove()
    lost=false;sound.blocked=orientation.blocked
    resize()
  })
  const {rail,view}=launch(room,params)
  const {fleet,updates,ground}=furnish(stage,rail)
  fleet.update(rail)
  const bill=new Bill(room.products,stage.catalog.items)
  const camera=new CameraRig(stage,rail,id=>fleet.models.get(id)?.state,
    (id,i)=>fleet.models.get(id)?.parts[i]?.slot??0,cabinSpace)
  camera.studio=studio
  camera.preset(view,true)
  // A night deep link can also specify a clock time or a running rate.
  studio.query(params)
  if(rail.active&&(view==='window'||view==='follow'||view==='cab'))
    camera.ride(view,params.get('side')==='left'?-1:1)
  stage.detail=params.get('shade')==='a'?0:1
  camera.illuminate(true)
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
  window.addEventListener('resize',resize)
  document.addEventListener('visibilitychange',()=>{
    last=0;plan.reset();stage.pausedFrame.invalidate()
    if(document.hidden){
      sound.release();sound.update(rail,camera)
      if(studio.flow&&!params.has('flow'))studio.save()
    }
  })
  rail.paused=params.has('freeze')
  function sync(){return fleet.update(rail)&&bill.refresh()}
  const ui=new Interface(root,camera,sound,bill,photographs,sync,params.has('clean'),plan,configure)
  if(params.has('aisle'))ui.startInAisle()
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    lost=true
    sound.blocked=true;sound.release();sound.update(rail,camera)
    camera.cancelMotion()
    warning(ui.panel==='parts'?ui.parts.sku:undefined)
  })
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
    requestAnimationFrame(animate)
    // Render once even if the host starts paused behind its loading cover.
    if(__PLAYDROP__&&platform!.paused&&ready){last=0;return}
    if(orientation.blocked||document.hidden||lost){
      if(last)sound.update(rail,camera)
      last=0;return
    }
    if(!plan.due(now))return
    const elapsed=last?Math.max(0,(now-last)/1000):0
    const dt=Math.min(.1,elapsed);last=now
    times.push(now);if(times.length>150)times.shift()
    studio.advance(elapsed,rail.paused)
    rail.tick(dt);const changed=sync()
    camera.update(dt)
    updates.forEach(fn=>fn(rail,dt))
    sound.update(rail,camera)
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
      if(__PLAYDROP__)platform!.ready()
    }else if(plan.sample(now))configure()
  }
  Object.assign(window,{game:{ui,stage,rail,fleet,bill,sound,camera,ground,times,studio,plan,orientation,get ready(){return ready}}})
  requestAnimationFrame(animate)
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
