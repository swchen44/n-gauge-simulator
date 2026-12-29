import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {kit,brass,ink,stone,tree,random,prepareFinishes} from './workshop.js'
import {plan as P,leave,arrive,stops} from './layout.js'
import {permanentWay,train,exhaust} from './railway.js'
import {city} from './city.js'
import {riverside} from './riverside.js'

// One front-of-house trip. Hold the carriage by the meridian while the
// real ball drops. Only its fictional reflection rises on the window.
export const signal=P.hub-P.start+178,hold=222,end=arrive+hold
export const trip=s=>s<=signal?s:s+hold
export const position=t=>t<=signal?t:Math.max(signal,t-hold)
const saturate=x=>Math.max(0,Math.min(1,x))
const ease=t=>saturate(t)**2*(3-2*saturate(t))
const backdrop={
  high:'radial-gradient(ellipse at 50% 35%,#68746c 0,#3c514d 54%,#192e2d 100%)',
  day:'linear-gradient(#9cbfc9,#faebce 65%,#e1ccb0)',
  dusk:'linear-gradient(#344660,#927f8b 55%,#ffc184 88%)'
}
export function landscape(g){
  const wood=0x5b4131,grass=0x69784b
  g.box(2500,-92,1100,5000,139,2200,wood)
  const segment=(left,right,a,b,c)=>g.box((left+right)*.5,-11.5,(a+b)*.5,right-left,23,b-a,c)
  segment(0,2510,0,2200,0x928e72)
  segment(3170,5000,0,1720,grass)
  segment(3170,3519,1720,2200,grass)
  segment(4481,5000,1720,2200,grass)
  // One smooth cut at the fascia, just below the waterline.
  for(const x of [0,5000]){
    g.box(x,-89,1100,14,148,2200,ink)
    for(const y of [-26,-146])g.box(x,y,1100,16,4.6,2200,brass)
  }
  for(const z of [0,2200]){
    g.box(2500,-89,z,5012,146,12,ink)
    for(const y of [-26,-146])g.box(2500,y,z,5016,4.5,15,brass)
  }
  g.enamel(2500,-86,2207,654,72,'B E L L C O U R T     ✦     1 9 0 5')
  const r=random(499)
  // Perimeter planting leaves the rear track visible for inspection.
  for(let i=0;i<164;i++){
    const x=r(480,4510)
    if(x>2430&&x<3240)continue
    tree(g,r,x,0,r(310,385),r(65,151))
  }
  for(const s of [-1,1])for(let i=0;i<119;i++){
    const z=r(480,2160),x=2500+s*r(z<1220?2080:1840,2270)
    const reach=Math.hypot(Math.max(0,Math.abs(x-2500)-1975),Math.max(0,605-z,z-1190))
    if(Math.abs(reach-P.radius)<127)continue
    if(x<500&&z>1650||x>4540&&z<1950)tree(g,r,x,0,z,r(46,125))
  }
  for(const x of [2507,3173])g.box(x,-7,1100,6,17,2200,stone)
}
// Each camera uses a point in real space. Orbiting, panning or dollying
// deliberately hands control back to the user without a camera reset.
const views={
  table:[[2350,3480,5420],[2500,22,1170],33],
  exterior:[[1410,255,2680],[1128,139,1814],28],
  hall:[[1557,102,1603],[1300,121,1629],46],
  roof:[[1987,840,1953],[1135,76,1560],37],
  viaduct:[[1976,139,1999],[2105,53,1630],39],
  wheel:[[2230,226,1709],[1800,154,751],35],
  river:[[3240,290,2460],[2730,109,1380],31],
  gate:[[2784,164,1985],[3165,102,1734],35],
  academy:[[4465,275,2561],[4012,157,1336],27],
  steps:[[4187,84,1617],[4114,185,1124],50]
}
export function makeModel(canvas,glint,callbacks){
  const world=new T.Scene()
  const camera=new T.PerspectiveCamera(35,1,.4,19500)
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.05
  const hemi=new T.HemisphereLight(0xfff9ef,0xc1b3ac,1.67)
  const sun=new T.DirectionalLight(0xffe4bf,2.52)
  sun.position.set(100,3250,3550);sun.target.position.set(2500,0,1100)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-2830,right:2830,top:2160,bottom:-2160,near:780,far:8000})
  const mapSize=Math.min(renderer.capabilities.maxTextureSize,innerWidth>900?4096:2048)
  sun.shadow.mapSize.set(mapSize,mapSize)
  sun.shadow.bias=-.00009;sun.shadow.normalBias=.54;sun.shadow.radius=1.7
  const rim=new T.DirectionalLight(0xc9e1ff,1.01)
  rim.position.set(1,1.8,-1.6)
  world.add(hemi,sun,sun.target,rim)
  prepareFinishes()
  const model=new T.Group(),g=kit(model)
  world.add(model)
  landscape(g)
  permanentWay(g)
  const town=city(model,g),school=riverside(model,g),move=train(model),steam=exhaust(model)
  g.finish()
  const orbit=new OrbitControls(camera,canvas)
  orbit.minDistance=2;orbit.maxDistance=13400
  orbit.maxPolarAngle=Math.PI*.96
  orbit.enableDamping=false;orbit.zoomToCursor=true
  const windscreen=canvas.parentElement
  let mode='table',progress=leave,walk=0,frames,advancing=false,enabled=true,fov=35
  let request=0,lastTime=0,focus=0,goal=end,dirty=true
  const reflection=new T.Vector3()
  const ticket=windscreen.querySelector('.ticket')
  let turn=0,tilt=0,zoom=1,drag=null
  const walking=()=>mode==='street'
  const guided=()=>walking()||mode==='left'||mode==='right'||mode==='journey'
  function look(dx,dy){
    turn=walking()?turn-dx:T.MathUtils.clamp(turn-dx,-1.06,1.06)
    tilt=T.MathUtils.clamp(tilt+dy,-1.15,1.15)
    redraw()
  }
  function restoreLook(){
    turn=tilt=0;zoom=1;drag=null
  }
  // Walking and carriage cameras pan about the eye. Orbiting an external
  // target here would send the eye through a wall on the first drag.
  canvas.addEventListener('pointerdown',e=>{
    if(!guided())return
    if(mode==='journey')return
    drag={x:e.clientX,y:e.clientY,id:e.pointerId}
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return
    const dx=(e.clientX-drag.x)*.005,dy=(e.clientY-drag.y)*.004
    drag.x=e.clientX;drag.y=e.clientY
    look(dx,dy)
  })
  canvas.addEventListener('lostpointercapture',e=>{
    if(drag&&drag.id===e.pointerId)drag=null
  })
  canvas.addEventListener('wheel',e=>{
    if(!guided())return
    e.preventDefault()
    zoom=T.MathUtils.clamp(zoom*Math.exp(Math.sign(e.deltaY)*.09),.48,1.36)
    redraw()
  },{passive:false})
  canvas.addEventListener('dblclick',()=>{if(guided()){restoreLook();redraw()}})
  canvas.addEventListener('keydown',e=>{
    if(!guided()||mode==='journey')return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      look(e.key==='ArrowLeft'?-.12:.12,0)
    }
  })
  function dirtyFrame(){
    if(enabled&&!request)request=requestAnimationFrame(render)
  }
  function aim(eye,target,vertical){
    camera.position.set(...eye)
    orbit.target.set(...target)
    fov=vertical
    // Fit projected board corners including the front fascia.
    if(mode==='table'){
      camera.lookAt(orbit.target);camera.updateMatrixWorld()
      let need=0
      const v=new T.Vector3()
      for(const x of [0,5000])for(const y of [-165,370])for(const z of [0,2200]){
        v.set(x,y,z).applyMatrix4(camera.matrixWorldInverse)
        need=Math.max(need,Math.abs(v.x/v.z/camera.aspect),Math.abs(v.y/v.z))
      }
      camera.fov=T.MathUtils.radToDeg(2*Math.atan(need*1.08))
    }else camera.fov=Math.min(95,Math.max(fov,T.MathUtils.radToDeg(2*Math.atan(Math.tan(fov*Math.PI/360)*1.35/camera.aspect))))
    if(guided()){
      const street=mode==='street'
      const gaze=orbit.target.clone().sub(camera.position)
      const basePitch=Math.atan2(gaze.y,Math.hypot(gaze.x,gaze.z))
      const head=street?turn:T.MathUtils.clamp(turn,-1.06,1.06)
      const yaw=Math.atan2(gaze.x,-gaze.z)+head
      const pitch=T.MathUtils.clamp(basePitch+tilt,-1.35,1.35)
      orbit.target.copy(camera.position).add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(85))
      camera.fov=Math.min(105,camera.fov*zoom)
    }
    camera.updateProjectionMatrix()
    orbit.update()
  }
  function fit(){
    const {clientWidth:w,clientHeight:h}=canvas
    if(w<1||h<1)return
    camera.aspect=w/h;camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
    dirty=true
    dirtyFrame()
  }
  new ResizeObserver(fit).observe(canvas)
  function status(){
    callbacks.state({mode,progress,walk,advancing,roof:town.roof.visible,focus})
  }
  function frame(){
    if(walking())progress=1613+1125*walk
    const s=position(progress)
    if(dirty){
      frames=move(s)
      steam(s)
      town.spin((s-leave)/3300)
      school.drop(ease((progress-signal)/48))
      school.stars.rotation.y=(progress-leave)/638
    }
    const t=progress-signal
    let view=mode
    if(view==='journey'){
      view=s<1225?'hall':s<2625?'left':s<3010?'right':s<3600?'left':'academy'
      focus=s<1225?1:s<2180?2:s<2625?3:s<3120?4:5
    }
    const ride=view==='left'||view==='right'
    if(dirty&&view!=='free'){
      if(view==='street'){
        const z=1970-walk*730
        const look=35-25*ease((walk-.23)/.2)+22*ease((walk-.5)/.18)
        aim([P.street,12.8,z],[P.street,look,z-245],53)
      }else if(ride){
        const x=frames[2].x,dir=view==='right'?1:-1
        const z=P.front+dir*11.4
        const river=ease((x-2350)/235),west=dir===-1
        const dx=west?-282*river*(1-ease((x-2940)/300)):0
        const height=west?58+river*119:131
        const after=ease((x-3180)/240)
        const target=west?[x+dx,height+after*33,z-587]:[x,81+(height-81)*(1-after),1848]
        aim([x,81.5,z],target,west?52:48)
      }else if(views[view])aim(...views[view])
    }
    windscreen.classList.toggle('onboard',ride)
    // The red light is projected onto the coach pane, never the room.
    glint.hidden=!(view==='right'&&t>68&&t<hold)
    if(!glint.hidden){
      reflection.set(P.hub,98+48*ease((t-76)/61),1848).project(camera)
      glint.style.left=50*(1+reflection.x)+'%'
      glint.style.top=50*(1-reflection.y)+'%'
      glint.style.opacity=String(ease((t-68)/23)*(1-ease((t-190)/32)))
      glint.classList.toggle('punched',t>=134)
    }
    if(ticket){
      const visible=view==='right'&&t>23&&t<hold
      ticket.toggleAttribute('hidden',!visible)
      if(visible){
        reflection.set(P.hub,146,1848).project(camera)
        ticket.style.left=50*(1+reflection.x)+'%'
        ticket.style.top=50*(1-reflection.y)+'%'
        ticket.style.opacity=String(ease((t-23)/51)*(1-ease((t-188)/33)))
      }
    }
    const dark=view==='steps'||view==='academy'||ride&&s>3080
    const sky=dark?backdrop.dusk:view==='table'||view==='roof'||view==='free'&&camera.position.y>600?backdrop.high:backdrop.day
    canvas.style.background=sky
    sun.color.set(dark?0xffb279:0xffe4bf)
    hemi.color.set(dark?0x96b7db:0xfff9ef)
    hemi.intensity=dark?.93:1.67
    sun.intensity=dark?.92:2.52
    rim.intensity=dark?.53:1.01
    dirty=false
    status()
  }
  function render(now){
    request=0
    if(!enabled)return
    const dt=Math.min(.08,(now-(lastTime||now))/1000)
    lastTime=now
    if(advancing&&mode==='street'){
      walk=Math.min(1,walk+dt/18)
      if(walk>=1)advancing=false
      dirty=true
    }else if(advancing){
      const speed=progress>=signal&&progress<signal+hold?51:117
      progress=Math.min(goal,progress+speed*dt)
      dirty=true
      if(progress>=goal)advancing=false
    }
    frame()
    // Keep depth precision on the thin brasswork, etched signs and glass
    // as the viewer pulls back, including after a free-orbit handoff.
    const near=guided()?.44:Math.max(.35,orbit.getDistance()*.018)
    if(Math.abs(camera.near-near)>.001){
      camera.near=near
      camera.updateProjectionMatrix()
    }
    renderer.render(world,camera)
    if(advancing)dirtyFrame()
  }
  orbit.addEventListener('start',()=>{
    if(!dirty&&mode!=='free'){
      mode='free';advancing=false;dirtyFrame()
    }
  })
  orbit.addEventListener('change',dirtyFrame)
  function redraw(){
    dirty=true
    if(!advancing)lastTime=0
    dirtyFrame()
  }
  function preset(name,index){
    const keepRunning=advancing&&!walking()&&typeof index!=='number'&&['left','right','table'].includes(name)
    advancing=keepRunning;goal=end
    if(typeof index==='number'){
      focus=index
      progress=trip(stops[index].s)
    }
    mode=name
    restoreLook()
    if(mode==='street')walk=0
    if(mode==='roof')town.roof.visible=false
    if(mode==='hall')town.roof.visible=true
    if(mode==='journey'){
      progress=leave;town.roof.visible=true;advancing=true
    }
    if(mode==='replay'){
      mode='right';focus=4
      progress=signal-90;goal=signal+hold+27;advancing=true
    }
    orbit.enabled=!guided()
    redraw()
  }
  fit()
  return {
    preset,
    show(value){
      enabled=value
      if(value)fit()
      else advancing=false
    },
    toggleRoof(){
      const visible=!town.roof.visible
      if(mode!=='roof'&&mode!=='hall')preset('roof',1)
      town.roof.visible=visible
      redraw()
    },
    play(){
      if(!advancing){
        if(mode==='street'){if(walk>=1)walk=0}
        else{
          if(progress>=end)progress=leave
          if(progress>=goal)goal=end
        }
      }
      advancing=!advancing
      redraw()
    },
    seek(value){
      advancing=false
      if(mode==='street')walk=saturate(value)
      else progress=leave+saturate(value)*(end-leave)
      goal=end
      redraw()
    }
  }
}
