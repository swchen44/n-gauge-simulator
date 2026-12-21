import * as T from 'three'
import type { V3 } from '../core/geometry.ts'

const columns=4096,height=128,rows=8
const val=<T>(value:T)=>({value})

// Local planar reflection proxies. Photograph the finished, static model into
// a strip atlas once on the GPU, separate from the picking and shadow maps.
// Intersect each reflected ray with the appropriate plane in world space so
// doors, pillars and lattice girders slide over real glass as the train moves.
export class Reflections {
  views:T.OrthographicCamera[]=[]
  texture=new T.WebGLRenderTarget(columns,height*rows,{
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter
  })
  uniforms={
    uSurroundings:val(0),
    tSurroundings:val<T.Texture|null>(null),
    uMirror:val(Array.from({length:rows*2},()=>new T.Vector4()))
  }
  resize(width:number){
    const columns=width||2
    if(columns===this.texture.width)return
    this.texture.setSize(columns,width?width/4:2)
    this.uniforms.tSurroundings.value=null
    this.uniforms.uSurroundings.value=0
  }
  add(origin:V3,yaw:number,w:number,h:number,eye:number,depth:number){
    const index=this.views.length
    if(index>=rows)throw Error('No free rows in the local reflection texture')
    const u=Math.cos(yaw),v=Math.sin(yaw)
    this.uniforms.uMirror.value[2*index].set(...origin,w)
    this.uniforms.uMirror.value[2*index+1].set(u,v,h,eye)
    const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.02,eye+depth)
    camera.position.set(...origin).addScaledVector(new T.Vector3(-v,0,u),eye)
    camera.lookAt(...origin)
    this.views.push(camera)
  }
  initialise(renderer:T.WebGLRenderer,scene:T.Scene){
    if(!this.views.length||this.uniforms.tSurroundings.value)return
    const previous=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    renderer.setClearColor(0,0)
    const rt=this.texture,columns=rt.width,height=rt.height/rows
    rt.scissorTest=true
    for(const [i,camera] of this.views.entries()){
      rt.viewport.set(0,i*height,columns,height)
      rt.scissor.copy(rt.viewport)
      rt.texture.generateMipmaps=i===this.views.length-1
      renderer.setRenderTarget(rt)
      renderer.render(scene,camera)
    }
    renderer.setRenderTarget(null)
    renderer.setClearColor(previous,alpha)
    this.uniforms.tSurroundings.value=rt.texture
    this.uniforms.uSurroundings.value=this.views.length
  }
}
