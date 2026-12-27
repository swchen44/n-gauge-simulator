import * as T from 'three'

// Cache only the fixed layer of the near shadow, at its original precision.
// Replaying its depth buffer keeps moving wheels, signals, the waterwheel
// and even their cut-out silhouettes in the same shadow test. No CPU readback.
export class ShadowCache {
  enabled=true
  builds=0
  hits=0
  private previous=new T.Matrix4()
  private populated=false
  private target=new T.WebGLRenderTarget(2,2,{
    format:T.RedFormat,depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)
  })
  clear(release=false){
    this.populated=false
    this.previous.identity()
    if(release)this.target.setSize(2,2)
  }
  render(r:T.WebGLRenderer,scene:T.Scene,camera:T.OrthographicCamera,to:T.WebGLRenderTarget,
    projection:T.Matrix4){
    if(!this.enabled)return false
    // The orthographic projection has already been snapped to the texel
    // grid. Demand a repeated view before allocating even the first buffer.
    if(!this.previous.equals(projection)){
      this.previous.copy(projection)
      this.populated=false
      return false
    }
    const clear=r.autoClear,mask=camera.layers.mask,plate=this.target
    try{
      if(!this.populated){
        plate.setSize(to.width,to.height)
        camera.layers.set(1)
        r.setRenderTarget(plate)
        r.render(scene,camera)
        this.populated=true
        this.builds++
      }else this.hits++
      r.copyTextureToTexture(plate.depthTexture!,to.depthTexture!)
      r.setRenderTarget(to)
      r.autoClear=false
      camera.layers.set(2)
      r.render(scene,camera)
    }finally{
      r.autoClear=clear
      camera.layers.mask=mask
    }
    return true
  }
}
