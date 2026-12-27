import * as T from 'three'

// A reflected camera for level water. Only render it where a strip of
// water intersects the eye frustum, and fade to the room at long range.
export class Resin {
  private mirror=new T.PerspectiveCamera()
  private target=new T.WebGLRenderTarget(2,2,{
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true
  })
  private frustum=new T.Frustum()
  private strips:T.Box3[]=[]
  private transform=new T.Matrix4()
  enabled=true
  limit=1056
  clear(){
    this.strips.length=0
    this.uniforms.uMirrorPlane.value.set(0,0,0)
    this.uniforms.tRiver.value=null
  }
  quality(limit:number){
    this.limit=limit;this.enabled=!!limit
    if(!limit){this.uniforms.tRiver.value=null;this.target.setSize(2,2)}
  }
  uniforms={
    uMirrorPlane:{value:new T.Vector3(0,0,0)}, // height, reflection draw flag, weight
    uReflectedVP:{value:new T.Matrix4()},
    tRiver:{value:null as T.Texture|null}
  }
  include(x0:number,z0:number,x1:number,z1:number,y:number) {
    this.uniforms.uMirrorPlane.value.x=y
    this.strips.push(new T.Box3(new T.Vector3(x0,y-1,z0),new T.Vector3(x1,y+1,z1)))
  }
  render(renderer:T.WebGLRenderer,scene:T.Scene,view:T.PerspectiveCamera) {
    const {uMirrorPlane,uReflectedVP,tRiver}=this.uniforms
    const plane=uMirrorPlane.value
    plane.z=0
    if(!this.enabled||!this.strips.length||view.position.y<=plane.x)return
    this.transform.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
    this.frustum.setFromProjectionMatrix(this.transform)
    let near=Infinity
    for(const box of this.strips)if(this.frustum.intersectsBox(box))
      near=Math.min(near,box.distanceToPoint(view.position))
    const distance=near*Math.tan(view.fov*Math.PI/360)
    if(distance>=817)return
    const w=Math.min(this.limit,Math.ceil(renderer.domElement.width*.58))
    const h=Math.ceil(w/view.aspect)
    this.target.setSize(w,h)
    const cam=this.mirror
    cam.position.copy(view.position)
    cam.position.y=2*plane.x-cam.position.y
    const q=view.quaternion
    cam.quaternion.set(-q.x,q.y,-q.z,q.w)
    // A wider frustum catches rays perturbed by ridges near the edge.
    cam.near=view.near
    cam.far=Math.min(view.far,near+1210)
    cam.aspect=view.aspect
    cam.fov=2*180/Math.PI*Math.atan(1.21*Math.tan(view.fov*Math.PI/360))
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    uReflectedVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    plane.y=1
    tRiver.value=null
    renderer.setRenderTarget(this.target)
    renderer.render(scene,cam)
    tRiver.value=this.target.texture
    plane.y=0
    plane.z=1-T.MathUtils.smoothstep(distance,451,817)
  }
}
