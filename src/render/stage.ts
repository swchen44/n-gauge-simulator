import * as T from 'three'
import { Tiles } from './tiles.ts'
import { type V3, clamp } from '../core/geometry.ts'
import type { RoomLight } from '../core/studio.ts'
import { budgets } from '../core/quality.ts'
import type { Profile } from '../core/studio.ts'
import type { Layout,Installation } from '../core/types.ts'
import {Catalog,type Paints,type Item} from './workshop.ts'
import {CabinMirror} from './cabin.ts'
import {Resin} from './resin.ts'
import {Still} from './still.ts'
import {ShadowCache} from './shadow-cache.ts'
import {localLamps} from './lamps.ts'
import {PausedFrame} from './pause.ts'
import {Reflections} from './reflections.ts'
import {makeNoise,makeLeaves,makeFlock} from './textures.ts'
import {daybreak} from './daybreak.ts'
import {vertex,fragment,shadow,picking,fullscreen,combine,foreground,post} from './shaders.ts'
function makeTarget(size:number,compare=false,samples=0) {
  const d=new T.DepthTexture(size,size,T.UnsignedIntType)
  if(compare){
    d.magFilter=d.minFilter=T.LinearFilter
    d.compareFunction=T.LessEqualCompare
  }
  const target=new T.WebGLRenderTarget(size,size,{depthTexture:d,samples})
  if(compare)target.texture.generateMipmaps=false
  return target
}
const value=<T>(value:T)=>({value})
/** Report completed assembly work and give the browser a turn between layers. */
export type Assembly=(fraction:number)=>Promise<void>
export class Stage {
  scene=new T.Scene()
  obstacle?:(x:number,z:number)=>number
  fixed=new T.Group()
  tiles=new Tiles()
  shadowCache=new ShadowCache()
  moving=new T.Group()
  sceneryLids=new T.Group()
  // Props that lift with the scenery but must not enter the static shadow map.
  sceneryMotion=new T.Group()
  servicePlane=-258.25
  get below(){return this.uniform.uSection.value<0}
  serviceView(open:boolean,below=false){
    if(this.sceneryLids.visible===!open&&this.below===below)return
    // Slice just below the cross members. Colour, pick and shadow passes
    // use the same clipping height, including the moving throttle dials.
    this.uniform.uSection.value=below?this.servicePlane:10000
    this.sceneryLids.visible=this.sceneryMotion.visible=!open
    this.still.clear()
    this.farValid=this.nearValid=this.savedFrame=false
  }
  roomSet=new T.Group()
  panorama?:(inside:boolean)=>void
  // Depth-tested air particles are outside the picking and shadow scenes.
  weather?:T.Scene
  private walls=new Map<T.Group,T.Plane>()
  wall(group:T.Group,outward:T.Plane){
    this.walls.set(group,outward)
    this.roomSet.add(group)
  }
  // The colour and ID passes may be requested in either order after a
  // camera change. Keep the exposed faces in sync even between ticks.
  private cutaway(){
    for(const [group,plane] of this.walls)group.visible=plane.distanceToPoint(this.camera.position)<=0
  }
  camera=new T.PerspectiveCamera(26,1,2,11000)
  renderer:T.WebGLRenderer
  private compiled:Promise<void>
  catalog:Catalog
  profile:Profile
  materials:Paints
  uniform
  filters
  resin=new Resin()
  cabin=new CabinMirror()
  reflections=new Reflections()
  sun:T.Vector3
  shadowCam=new T.OrthographicCamera(-1,1,1,-1,1,9400)
  lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
  fullscreen=new T.Scene()
  accumulation=new T.Scene()
  defocus=new T.Scene()
  layeredLens=true
  private nearDisc=new T.WebGLRenderTarget(4,4,{
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,depthBuffer:false
  })
  temporal=true
  private jitter=0
  private lastView=new T.Matrix4()
  private motion=new Map<number,{body:T.Object3D,old:T.Matrix4,extent:number,pin:number,width:number}>()
  private savedFrame=false
  backdropChanged(){
    this.still.clear();this.pausedFrame.invalidate();this.savedFrame=false
  }
  private image=[0,1].map(()=>new T.WebGLRenderTarget(4,4,{
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,depthBuffer:false
  }))
  lightPositions:T.Vector4[]=[]
  nearTarget=makeTarget(3072,true)
  farTarget=makeTarget(4096,true)
  renderTarget=makeTarget(4,false,4)
  idTarget=new T.WebGLRenderTarget(5,5,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  readonly backdrop:T.ShaderMaterial
  depthPass:T.ShaderMaterial
  idPass:T.ShaderMaterial
  aim=new T.Vector3()
  focus=520
  aperture=1.4
  blurring=1
  extraBlur=false
  focusOverride?:number
  get focusDistance(){return this.focusOverride??this.focus}
  get lensAperture(){
    const base=this.aperture||(this.extraBlur?clamp(this.focus*.0017,1,12):0)
    return base*this.blurring
  }
  private direction=new T.Vector3()
  private farSun=new T.Vector3()
  private tint=new T.Vector3()
  night=0
  dialMinute=-1
  clock(minute:number){
    const tick=Math.floor(minute)%720
    if(tick===this.dialMinute)return
    this.dialMinute=tick
    const hour=tick*Math.PI/360,hand=tick*Math.PI/30
    this.uniform.uDials.value.set(Math.sin(hour),Math.cos(hour),Math.sin(hand),Math.cos(hand))
  }
  isolate=0
  inspection?:Item
  selected=0
  private marked=new T.DataTexture(new Uint8Array(256*256),256,256,T.RedFormat)
  detail=1
  ratio=1
  width=1
  height=1
  farValid=false
  nearValid=false
  terrainRadius=3000
  still:Still
  pausedFrame=new PausedFrame()
  draws=0
  sceneStats={calls:0,triangles:0}
  constructor(canvas:HTMLCanvasElement,layout:Layout,profile:Profile='high') {
    this.profile=profile
    const renderer=this.renderer=new T.WebGLRenderer({canvas,powerPreference:profile==='eco'?'low-power':'high-performance',alpha:false,antialias:false})
    this.catalog=new Catalog(profile==='high'?4096:2048)
    renderer.setClearColor(0x6d7779)
    renderer.info.autoReset=false
    this.scene.add(this.fixed,this.moving,this.roomSet)
    this.fixed.add(this.sceneryLids)
    this.sun=new T.Vector3(...layout.light.sun).normalize()
    const u=this.uniform={
      uArctic:value(new T.Vector4()),uDials:value(new T.Vector4()),uDawn:value(new T.Vector4()),uWalkTime:value(0),
      uLampGrid:value(new T.Vector4()),tLampGrid:value<T.DataTexture|null>(null),
      tBores:value<T.DataTexture|null>(null),uBoreScale:value(new T.Vector3(0,0,510)),
      tStone:value<T.DataTexture|null>(null),tGravel:value<T.DataTexture|null>(null),
      ...this.reflections.uniforms,...this.resin.uniforms,...this.cabin.uniforms,
      uTime:value(0),uHeight:value(1),uSolo:value(0),uSelected:value(0),uMeasure:value(0),tSelected:value(this.marked),uDetail:value(1),uNight:value(0),uRange:value(3072),uGlobal:value(0),
      uBounds:value(new T.Vector4(layout.table[0]/2,layout.table[2]/2,layout.room[0]/2,layout.room[2]/2)),
      uSun:value(this.sun),uInside:value(0),uDirect:value(layout.light.strength),uFill:value(layout.light.fill),uExposure:value(1),
      uSunColor:value(new T.Vector3(1,1,1)),uSky:value(new T.Vector3(1,1,1)),uRoomLight:value(new T.Vector3(1,1,1)),uLamp:value(0),
      uBudget:value(0),uSection:value(10000),uStatic:value(0),uCeiling:value(new T.Vector3()),uUnlit:value(0),
      tLeaves:value<T.CanvasTexture|null>(null),tPine:value<T.CanvasTexture|null>(null),tAtlas:value(this.catalog.letters.texture),
      tNoise:value<T.DataTexture|null>(null),tFlock:value<T.DataTexture|null>(null),
      tNear:value(this.nearTarget.depthTexture),tFar:value(this.farTarget.depthTexture),
      uNear:value(new T.Matrix4()),uFar:value(new T.Matrix4()),
      uCars:value(0),uUnder:value(Array.from({length:96},()=>new T.Vector4())),
      uCabin:value(new Float32Array(52).fill(1)),
      uBeams:value(0),uTrainLights:value(Array.from({length:8},()=>new T.Vector4())),
      uCount:value(0),uLights:value(Array.from({length:24},()=>new T.Vector4()))
    }
    const common={vertexShader:vertex,side:T.DoubleSide,uniforms:u}
    // The fragment shader owns the alpha channel (motion indices). Explicit
    // NoBlending keeps the opaque state while sharing each shader program
    // with the transparent draws, avoiding a second OPAQUE permutation.
    const solid=new T.ShaderMaterial({...common,fragmentShader:fragment,blending:T.NoBlending})
    const glass=new T.ShaderMaterial({...common,fragmentShader:fragment,transparent:true,depthWrite:false})
    glass.forceSinglePass=true
    const wire=new T.ShaderMaterial({...common,fragmentShader:fragment,transparent:true,depthWrite:true})
    wire.forceSinglePass=true
    // Transparent panes leave the motion identifier of the surface behind
    // them intact. A blend between car numbers could refer to a third train.
    for(const pane of [glass,wire]){
      pane.blending=T.CustomBlending
      pane.blendSrc=T.SrcAlphaFactor
      pane.blendDst=T.OneMinusSrcAlphaFactor
      pane.blendSrcAlpha=T.ZeroFactor
      pane.blendDstAlpha=T.OneFactor
    }
    this.materials={solid,glass,wire,detail:{enabled:true,budget:0}}
    // Only the mountain backdrop uses the six layers of distant ridges.
    // Keep that work out of both variants of the general surface shader.
    this.backdrop=new T.ShaderMaterial({...common,fragmentShader:daybreak,blending:T.NoBlending})
    this.depthPass=new T.ShaderMaterial({...common,colorWrite:false,fragmentShader:shadow})
    this.idPass=new T.ShaderMaterial({...common,fragmentShader:picking})
    const f=this.filters={
      discTex:value(this.nearDisc.texture),blended:value(0),
      history:value(this.image[0].texture),sharpTex:value(this.image[1].texture),
      reproject:value(Array.from({length:52},()=>new T.Matrix4())),mixHistory:value(0),sequence:value(0),
      colorTex:value(this.renderTarget.texture),depthTex:value(this.renderTarget.depthTexture),
      px:value(new T.Vector2()),zMin:value(1),zMax:value(1),focus:value(1),aperture:value(1),quality:value(1),
      focalPx:value(1),evening:u.uNight,detail:u.uDetail,isolated:u.uSolo
    }
    const temp=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:fullscreen,fragmentShader:combine,uniforms:f,depthTest:false,depthWrite:false}))
    temp.frustumCulled=false
    this.accumulation.add(temp)
    const disc=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:fullscreen,fragmentShader:foreground,uniforms:f,depthTest:false,depthWrite:false}))
    disc.frustumCulled=false
    this.defocus.add(disc)
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:fullscreen,fragmentShader:post,uniforms:f,depthTest:false,depthWrite:false}))
    quad.frustumCulled=false
    this.fullscreen.add(quad)
    this.still=new Still(this)
    this.configure(profile)
    // Submit both vertex formats while the CPU builds the terrain. The boxes
    // are only used by compile(), never drawn or inserted in the layout.
    const warm=new T.Scene(),sample=new T.BoxGeometry()
    const instanced=new T.InstancedMesh(sample,this.depthPass,1),plain=new T.Mesh(sample,this.depthPass)
    warm.add(plain,instanced)
    renderer.setRenderTarget(this.renderTarget)
    // Queue the small shadow programs before the expensive colour shaders.
    // The shadow pass can then upload the static table during compilation.
    renderer.compile(warm,this.camera)
    instanced.material=plain.material=solid
    this.compiled=renderer.compileAsync(warm,this.camera).then(()=>{})
    if(layout.shots.some(s=>s.panorama)){
      instanced.material=plain.material=this.backdrop
      renderer.compile(warm,this.camera)
    }
    renderer.compile(this.accumulation,this.lens)
    renderer.compile(this.defocus,this.lens)
    renderer.setRenderTarget(null)
    renderer.compile(this.fullscreen,this.lens)
    renderer.getContext().flush()
    instanced.dispose();sample.dispose()
    u.tLeaves.value=makeLeaves(false);u.tPine.value=makeLeaves(true)
    u.tNoise.value=makeNoise();u.tFlock.value=makeFlock()
  }
  /** Release model-specific GPU buffers at the door. Keep one WebGL
   * context, the warmed shader programs and the display-sized targets.
   * This avoids two full layouts resident at once on iOS. */
  roomCleanup?:()=>void
  changeRoom(layout:Layout){
    this.roomCleanup?.();this.roomCleanup=undefined
    const r=this.renderer,u=this.uniform
    r.setRenderTarget(null)
    this.scene.traverse(mesh=>{
      if(mesh instanceof T.InstancedMesh)mesh.dispose()
      if(mesh instanceof T.Mesh)mesh.geometry.dispose()
    })
    r.renderLists.dispose()
    this.fixed.clear();this.moving.clear();this.roomSet.clear()
    this.sceneryLids.clear();this.fixed.add(this.sceneryLids)
    this.sceneryMotion.clear()
    this.motion.clear();this.walls.clear();this.lightPositions.length=0
    this.panorama=undefined
    this.weather=undefined;u.uArctic.value.set(0,0,0,0)
    this.tiles=new Tiles()
    this.reflections.views.length=0
    this.resin.clear()
    u.tStone.value?.dispose()
    u.tStone.value=null
    u.tGravel.value?.dispose()
    u.tGravel.value=null
    u.tLampGrid.value?.dispose()
    u.tLampGrid.value=null
    u.uLampGrid.value.set(0,0,0,0)
    u.tBores.value?.dispose()
    u.tBores.value=null
    u.uBoreScale.value.set(0,0,510)
    this.cabin.slot=0
    this.terrainRadius=3000
    this.servicePlane=-258.25
    this.obstacle=undefined
    this.serviceView(false)
    this.highlight([])
    this.camera.clearViewOffset()
    this.camera.up.set(0,1,0)
    this.focusOverride=undefined;this.extraBlur=false
    this.catalog.clear()
    this.sun.set(...layout.light.sun).normalize()
    u.uBounds.value.set(layout.table[0]/2,layout.table[2]/2,layout.room[0]/2,layout.room[2]/2)
    u.uFill.value=layout.light.fill;u.uDirect.value=layout.light.strength
    u.uInside.value=u.uBeams.value=u.uCars.value=u.uCount.value=0
    u.uDarkBore.value=0
    u.uCabin.value.fill(1)
    this.restoreSurfaces()
  }
  restoreSurfaces(){
    // Three rebuilds the framebuffers with their default black clear colour
    // after context loss. Restore the room backing before the cached pass.
    this.renderer.setClearColor(0x6d7779)
    this.renderer.info.autoReset=false
    this.still.clear()
    this.savedFrame=this.nearValid=this.farValid=false
    this.reflections.uniforms.tSurroundings.value=null
    this.reflections.uniforms.uSurroundings.value=0
  }
  configure(profile:Profile){
    this.profile=profile
    this.still.clear(profile!=='eco')
    this.shadowCache.clear(true)
    const b=budgets[profile],caps=this.renderer.capabilities
    const size=(n:number)=>Math.min(n,caps.maxTextureSize)
    const samples=Math.min(b.samples,caps.maxSamples)
    if(this.renderTarget.samples!==samples){
      this.renderTarget.dispose()
      this.renderTarget.samples=samples
    }
    this.farTarget.setSize(size(b.shadow),size(b.shadow))
    this.nearTarget.setSize(size(b.near||2),size(b.near||2))
    this.uniform.uRange.value=this.nearTarget.width
    this.catalog.letters.resize(size(profile==='high'?4096:2048))
    this.reflections.resize(size(b.reflections))
    this.resin.quality(profile==='high'?1056:profile==='balanced'?512:0)
    this.cabin.quality(profile!=='eco')
    this.materials.detail.budget=this.uniform.uBudget.value=b.geometry
    this.temporal=profile!=='eco'
    this.layeredLens=profile==='high'
    const post=(this.fullscreen.children[0] as T.Mesh<T.PlaneGeometry,T.ShaderMaterial>).material
    post.defines.DISC_SAMPLES=7*(1<<b.lens)
    post.needsUpdate=true
    this.filters.quality.value=b.lens
    this.savedFrame=this.nearValid=this.farValid=false
  }
  // Slot zero is reserved for the fixed layout. Moving shells keep their
  // own matrix between frames so windows and printed lines can be sampled
  // at the same physical point during both camera motion and a run-by.
  trackBody(body:T.Object3D,extent:number,pin:number,width:number){
    let index=1
    while(this.motion.has(index))index++
    if(index>=this.filters.reproject.value.length)throw Error('Car motion buffer exhausted')
    this.motion.set(index,{body,old:new T.Matrix4(),extent,pin,width})
    this.savedFrame=false
    return index
  }
  releaseBody(slot:number){
    this.motion.delete(slot)
    this.uniform.uCabin.value[slot]=1
    this.savedFrame=false
  }
  headlamp(origin:V3,angle:number,strength=1,rise=0) {
    const u=this.uniform
    if(u.uBeams.value>=4)return
    const i=u.uBeams.value++*2
    u.uTrainLights.value[i].set(...origin,strength)
    u.uTrainLights.value[i+1].set(Math.cos(angle),-.12+rise,Math.sin(angle),0)
  }
  highlight(items:Installation[],chosen?:Item,isolated?:Item,closeUp=false){
    this.pausedFrame.invalidate()
    const target=isolated?.id??0
    this.still.clear()
    const selection=items.length?(closeUp?2:1):0
    if(target!==this.isolate||this.selected!==selection)this.savedFrame=false
    this.inspection=isolated??chosen
    this.isolate=target
    this.selected=selection
    if(!this.selected)return
    const mask=this.marked.image.data!
    mask.fill(0)
    for(const part of items)mask[(part as Item).id]=chosen&&part!==chosen?149:255
    this.marked.needsUpdate=true
  }
  illuminate(key:RoomLight,lamp:number,instant:boolean,dt:number){
    const u=this.uniform
    const blend=instant?1:Math.min(1,1-Math.exp(-8*dt))
    const {warmth:k,brightness:l}=key
    u.uLamp.value=instant?lamp:clamp(lamp,u.uLamp.value-dt*2.1,u.uLamp.value+dt*2.1)
    u.uCeiling.value.lerp(this.tint.set(1+.26*k,.965-.09*Math.abs(k),.907-.36*k).multiplyScalar(key.ceiling),blend)
    u.uUnlit.value=key.unlit?1:0
    u.uSunColor.value.lerp(this.tint.set(...key.direct),blend)
    u.uSky.value.lerp(this.tint.set(...key.sky),blend)
    u.uRoomLight.value.lerp(this.tint.set(1+.31*k,1-.08*Math.abs(k),1-.40*k).multiplyScalar(l),blend)
    const v=this.direction.set(...key.sun).normalize()
    this.sun.lerp(v,blend).normalize()
    // Near shadows track the light continuously. The table-wide static
    // map only needs refresh when the source has shifted appreciably.
    if(this.sun.distanceToSquared(this.farSun)>(instant?.0000001:.00081))this.farValid=false
  }
  light(p:V3,range:number){this.lightPositions.push(new T.Vector4(...p,range))}
  arrangeLights(){
    const u=this.uniform,{x,y}=u.uBounds.value
    const {map,step,stride,cols,rows}=localLamps(this.lightPositions,2*x,2*y)
    u.tLampGrid.value?.dispose()
    u.tLampGrid.value=map
    u.uLampGrid.value.set(1/step,stride,cols,rows)
  }
  resize(width:number,height:number,ratio=1){
    this.pausedFrame.invalidate()
    this.still.clear()
    this.width=width;this.height=height;this.ratio=ratio
    const w=Math.max(2,Math.round(width*ratio)),h=Math.max(2,Math.round(height*ratio))
    this.renderer.setSize(w,h,false)
    this.renderTarget.setSize(w,h)
    this.nearDisc.setSize(this.layeredLens?Math.ceil(w/2):2,this.layeredLens?Math.ceil(h/2):2)
    this.uniform.uHeight.value=h
    for(const rt of this.image)rt.setSize(this.profile==='eco'?2:w,this.profile==='eco'?2:h)
    this.savedFrame=false
    this.camera.aspect=width/height
    this.camera.updateProjectionMatrix()
    this.filters.px.value.set(1/w,1/h)
  }
  private shadow(target:T.WebGLRenderTarget,center:T.Vector3,radius:number,matrix:T.Matrix4) {
    const cam=this.shadowCam
    cam.left=cam.bottom=-radius;cam.top=cam.right=radius
    cam.updateProjectionMatrix()
    cam.position.copy(center).addScaledVector(this.sun,4350)
    cam.lookAt(center)
    cam.updateMatrixWorld()
    // Stabilise the projection in world space, also when tracking a train.
    const texels=target.width/2
    const map=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    const p=new T.Vector3().applyMatrix4(map).multiplyScalar(texels)
    cam.projectionMatrix.elements[12]+=(Math.round(p.x)-p.x)/texels
    cam.projectionMatrix.elements[13]+=(Math.round(p.y)-p.y)/texels
    matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    this.roomSet.visible=false
    this.scene.overrideMaterial=this.depthPass
    const near=target===this.nearTarget
    if(near&&!this.nearValid)this.shadowCache.clear()
    if(!near||radius<580||!this.shadowCache.render(this.renderer,this.scene,cam,target,matrix)){
      this.renderer.setRenderTarget(target)
      this.renderer.render(this.scene,cam)
    }
    this.roomSet.visible=true
    this.scene.overrideMaterial=null
  }
  private distantShadow(){
    this.still.clear()
    this.moving.visible=false
    this.uniform.uSolo.value=0
    this.shadow(this.farTarget,new T.Vector3(),this.terrainRadius,this.uniform.uFar.value)
    this.farSun.copy(this.sun)
    this.moving.visible=true
    this.farValid=true
  }
  // After the chosen time of day is known, upload the scenery independently
  // of the first visible frame. Do not advance trains or take a second photo.
  prepareLight(){
    if(!this.renderer.getContext().isContextLost()){
      this.distantShadow()
      this.renderer.setRenderTarget(null)
      this.renderer.getContext().flush()
    }
    return this.compiled
  }
  frame(time:number,freeze=false){
    this.draws++
    const {renderer:r,uniform:u,camera:c,filters:f}=this
    r.info.reset()
    this.cutaway()
    const budget=budgets[this.profile]
    const cutoff=this.focus>2400||!budget.near
    u.uTime.value=time;u.uNight.value=this.night;u.uDetail.value=this.detail;u.uSolo.value=0
    u.uSelected.value=this.selected
    u.uGlobal.value=cutoff?1:0
    if(u.tBores.value&&this.sceneryLids.visible&&!this.below&&!this.isolate)
      u.uBoreScale.value.set(.5/u.uBounds.value.x,.5/u.uBounds.value.y,u.uBoreScale.value.z)
    else u.uBoreScale.value.set(0,0,u.uBoreScale.value.z)
    if(u.tLampGrid.value)u.uCount.value=u.uLampGrid.value.y
    else if(u.uLamp.value>.001){
      const target=this.aim
      const distance=(p:T.Vector4)=>Math.hypot(p.x-target.x,p.z-target.z,p.y-target.y)
      const lights=this.lightPositions.slice().sort((a,b)=>distance(a)-distance(b)).slice(0,budget.pointLights)
      u.uCount.value=lights.length
      lights.forEach((l,i)=>u.uLights.value[i].copy(l))
    }else u.uCount.value=0
    if(!this.farValid)this.distantShadow()
    if(budget.reflections&&this.reflections.views.length&&!this.reflections.uniforms.tSurroundings.value){
      this.moving.visible=false
      this.roomSet.visible=false
      u.tNear.value=this.farTarget.depthTexture
      u.uGlobal.value=1;u.uNight.value=0;u.uSelected.value=0;u.uCars.value=0
      this.reflections.initialise(r,this.scene)
      u.uGlobal.value=cutoff?1:0;u.uNight.value=this.night;u.uSelected.value=this.selected
      this.roomSet.visible=true
      this.moving.visible=true
    }
    if(!cutoff && (!freeze || !this.nearValid)){
      const radius=clamp(this.focus*1.05,235,2100)
      this.shadow(this.nearTarget,this.aim,radius,u.uNear.value)
      this.nearValid=true
    }
    if(cutoff)this.nearValid=false
    // Both comparison samplers need an initialized depth target even when the
    // local projection is disabled on a cold start in the room view.
    u.tNear.value=(cutoff?this.farTarget:this.nearTarget).depthTexture
    const projection=c.projectionMatrix,dx=projection.elements[8],dy=projection.elements[9]
    const viewport=new T.Matrix4().multiplyMatrices(projection,c.matrixWorldInverse)
    const inverse=viewport.clone().invert()
    f.reproject.value[0].multiplyMatrices(this.lastView,inverse)
    u.uCars.value=0
    this.motion.forEach(({body,old,extent,pin},i)=>{
      body.updateWorldMatrix(true,false)
      if(extent>0 && body.parent?.visible && u.uCars.value<48){
        const j=u.uCars.value++*2,e=body.matrixWorld.elements
        u.uUnder.value[j].set(e[12],e[13],e[14],extent)
        u.uUnder.value[j+1].set(e[0],e[2],pin,0)
      }
      f.reproject.value[i].copy(body.matrixWorld).invert().premultiply(old).premultiply(this.lastView).multiply(inverse)
      old.copy(body.matrixWorld)
    })
    this.lastView.copy(viewport)
    const filtering=this.temporal && this.detail>.5
    f.mixHistory.value=this.savedFrame&&filtering?.831:0
    f.sequence.value=filtering?this.jitter:0
    this.jitter=(this.jitter+1)%8
    if(filtering){
      projection.elements[8]=dx+f.px.value.x*([-.75,.25,-.25,.75,-.5,.5,-.875,.875][this.jitter])*.586
      projection.elements[9]=dy+f.px.value.y*([.12,-.56,.79,-.13,-.79,.57,-.36,.36][this.jitter])*.586
    }
    u.uGlassIndex.value=0
    if(!this.isolate&&!this.below)this.resin.render(r,this.scene,c)
    else u.uMirrorPlane.value.z=0
    if(u.uInside.value>.5)this.cabin.render(r,c,this.motion.get(this.cabin.slot))
    r.setRenderTarget(this.renderTarget)
    u.uSolo.value=this.isolate
    if(this.isolate)r.setClearColor(0xedf0e7)
    if(!this.still.render(this,viewport,inverse))this.tiles.render(r,this.scene,c)
    if(this.weather?.visible&&!this.isolate&&this.sceneryLids.visible&&!this.below){
      const saved=r.autoClear
      r.autoClear=false
      r.render(this.weather,c)
      r.autoClear=saved
    }
    if(this.isolate)r.setClearColor(0x6d7779)
    projection.elements[8]=dx;projection.elements[9]=dy
    this.sceneStats={calls:r.info.render.calls,triangles:r.info.render.triangles}
    f.zMin.value=c.near;f.zMax.value=c.far;f.focus.value=this.focusDistance;f.aperture.value=this.lensAperture
    f.focalPx.value=this.renderTarget.height/(2*Math.tan(T.MathUtils.degToRad(c.fov/2)))
    f.history.value=this.image[0].texture
    if(this.profile==='eco'){
      f.sharpTex.value=this.renderTarget.texture
    }else{
      f.sharpTex.value=this.image[1].texture
      r.setRenderTarget(this.image[1])
      r.render(this.accumulation,this.lens)
    }
    f.blended.value=0
    if(this.layeredLens&&this.lensAperture>.001){
      r.setRenderTarget(this.nearDisc)
      r.render(this.defocus,this.lens)
      f.blended.value=1
    }
    r.setRenderTarget(null)
    r.render(this.fullscreen,this.lens)
    this.image.reverse()
    this.savedFrame=filtering
  }
  photograph(time:number){
    // Snapshot the active lens, including camera motion and the current
    // window. Converge the eight subpixel offsets at a single train pose.
    const old=this.selected,canvas=document.createElement('canvas')
    const source=this.renderer.domElement
    canvas.width=source.width;canvas.height=source.height
    this.selected=0;this.savedFrame=false
    try{
      for(let i=0;i<(this.temporal?8:1);i++)this.frame(time,true)
      canvas.getContext('2d')!.drawImage(source,0,0)
      return canvas
    }finally{
      this.selected=old
      if(old)this.savedFrame=false
    }
  }
  pick(x:number,y:number) {
    return this.catalog.items[this.scan(x,y,false)-1]
  }
  depthAt(x:number,y:number){return this.scan(x,y,true)/256}
  private scan(x:number,y:number,measure:boolean) {
    this.cutaway()
    const {renderer:r,camera:c}=this,buffer=new Uint8Array(100)
    const offset=c.view?.enabled?{...c.view}:null
    c.setViewOffset(this.width,this.height,(offset?.offsetX??0)+Math.round(x)-2,(offset?.offsetY??0)+Math.round(y)-2,5,5)
    this.uniform.uSolo.value=this.isolate
    this.uniform.uMeasure.value=Number(measure)
    r.setRenderTarget(this.idTarget)
    this.scene.overrideMaterial=this.idPass
    r.setClearColor(0x000000)
    r.render(this.scene,c)
    r.readRenderTargetPixels(this.idTarget,0,0,5,5,buffer)
    r.setClearColor(0x6d7779)
    this.scene.overrideMaterial=null
    r.setRenderTarget(null)
    if(offset)c.setViewOffset(offset.fullWidth,offset.fullHeight,offset.offsetX,offset.offsetY,offset.width,offset.height)
    else c.clearViewOffset()
    const code=(i:number)=>buffer[4*i]+256*buffer[4*i+1]+65536*buffer[4*i+2]
    this.uniform.uMeasure.value=0
    return code(12)||code(11)||code(13)||code(7)||code(17)
  }
}
