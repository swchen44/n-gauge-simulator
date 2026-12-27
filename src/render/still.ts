import * as T from 'three'
import type { Stage } from './stage.ts'
import { fullscreen,recompose } from './shaders.ts'

// A depth buffer must match its camera exactly. Only allocate a working
// copy in Economy, when two successive frames have identical projections.
export class Still {
  private last=new T.Matrix4()
  private buffer=new T.WebGLRenderTarget(2,2,{
    minFilter:T.NearestFilter,magFilter:T.NearestFilter,
    depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)
  })
  private copy=new T.Scene()
  private valid=false
  private stamp=''
  private inverseView={value:new T.Matrix4()}
  hits=0
  builds=0
  enabled=true
  constructor(stage:Stage){
    const {uNight,uTime,uTrainLights,uBeams,uCars,uUnder,tBores,uBoreScale}=stage.uniform
    const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      vertexShader:fullscreen,fragmentShader:recompose,depthTest:true,depthWrite:true,depthFunc:T.AlwaysDepth,
      uniforms:{uNight,uTime,uTrainLights,uBeams,uCars,uUnder,tBores,uBoreScale,
        tStatic:{value:this.buffer.texture},tSurface:{value:this.buffer.depthTexture},inverseView:this.inverseView}
    }))
    quad.frustumCulled=false
    this.copy.add(quad)
  }
  clear(release=false){
    this.valid=false
    if(release)this.buffer.setSize(2,2)
  }
  private signature(stage:Stage){
    const u=stage.uniform
    const color=(v:T.Vector3)=>[v.x,v.y,v.z].map(n=>Math.round(n*100)).join(',')
    return [stage.night.toFixed(2),u.uLamp.value.toFixed(2),color(u.uRoomLight.value),color(u.uSky.value),
      color(u.uSunColor.value),color(stage.sun),stage.detail,u.uInside.value,u.uExposure.value,
      color(u.uCeiling.value),u.uUnlit.value,stage.selected,stage.isolate,stage.sceneryLids.visible].join('/')
  }
  render(s:Stage,view:T.Matrix4,inverse:T.Matrix4){
    const {camera:c,renderer:r,uniform:u}=s
    if(!this.enabled||s.profile!=='eco'||!this.last.equals(view)){
      this.valid=false
      this.last.copy(view)
      return false
    }
    const id=this.signature(s),mask=c.layers.mask
    const beams=u.uBeams.value,clear=r.autoClear
    const {width,height}=s.renderTarget
    try{
      if(!this.valid||this.stamp!==id||this.buffer.width!==width||this.buffer.height!==height){
        this.buffer.setSize(width,height)
        c.layers.set(1)
        u.uStatic.value=1;u.uBeams.value=0
        r.setRenderTarget(this.buffer)
        s.tiles.render(r,s.scene,c)
        u.uBeams.value=beams;u.uStatic.value=0
        this.stamp=id;this.valid=true;this.builds++
      }else this.hits++
      this.inverseView.value.copy(inverse)
      r.setRenderTarget(s.renderTarget)
      r.render(this.copy,s.lens)
      r.autoClear=false
      c.layers.set(2)
      r.render(s.scene,c)
    }finally{
      r.autoClear=clear
      c.layers.mask=mask
      u.uBeams.value=beams;u.uStatic.value=0
    }
    return true
  }
}
