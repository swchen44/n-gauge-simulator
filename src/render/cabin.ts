import * as T from 'three'

// One planar reflection for the occupied carriage. A camera behind the
// glazing sees the actual seats and luminaires from the other side. The
// exterior still comes directly through the same transparent pane.
export class CabinMirror {
  private mirror=new T.PerspectiveCamera()
  private target=new T.WebGLRenderTarget(2,2,{
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true
  })
  private normal=new T.Vector3()
  private point=new T.Vector3()
  private gaze=new T.Vector3()
  private clear=new T.Color()
  slot=0
  enabled=true
  quality(enabled:boolean){
    this.enabled=enabled
    if(!enabled){this.uniforms.tCabin.value=null;this.target.setSize(2,2)}
  }
  uniforms={
    uGlassPlane:{value:new T.Vector4()},
    uGlassVP:{value:new T.Matrix4()},
    uGlassIndex:{value:0},
    uDarkBore:{value:0},
    tCabin:{value:null as T.Texture|null}
  }
  render(renderer:T.WebGLRenderer,view:T.PerspectiveCamera,car?:{body:T.Object3D,width:number}) {
    const {uGlassPlane,uGlassVP,tCabin,uGlassIndex}=this.uniforms
    uGlassIndex.value=0
    if(!this.enabled||!car||!this.slot)return
    const {body,width}=car
    const n=this.normal.setFromMatrixColumn(body.matrixWorld,2).normalize()
    const plane=this.point.setFromMatrixPosition(body.matrixWorld)
    if(view.position.dot(n)<plane.dot(n))n.negate()
    plane.addScaledVector(n,width*.5-.38)
    const d=plane.dot(n)
    const cam=this.mirror
    cam.position.copy(view.position).addScaledVector(n,2*(d-view.position.dot(n)))
    view.getWorldDirection(this.gaze).reflect(n)
    cam.up.copy(view.up).reflect(n)
    cam.lookAt(this.gaze.add(cam.position))
    cam.near=.3
    cam.far=63
    cam.aspect=view.aspect
    cam.fov=2*180/Math.PI*Math.atan(1.06*Math.tan(view.fov*Math.PI/360))
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    uGlassVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    uGlassPlane.value.set(n.x,n.y,n.z,-d)
    const w=Math.min(592,Math.ceil(540*view.aspect),Math.ceil(renderer.domElement.width*.48))
    this.target.setSize(w,Math.ceil(w/view.aspect))
    uGlassIndex.value=-1
    tCabin.value=null
    renderer.getClearColor(this.clear)
    renderer.setClearColor(0x000000)
    renderer.setRenderTarget(this.target)
    renderer.render(body,cam)
    renderer.setClearColor(this.clear)
    tCabin.value=this.target.texture
    uGlassIndex.value=this.slot
  }
}
