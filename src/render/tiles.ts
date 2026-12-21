import * as T from 'three'

type Patch={mesh:T.Mesh,box:T.Box3}

/**
 * Long strips of track and fields are poorly bounded by a sphere. Test
 * their fitted boxes against the actual projection, including the offset
 * of the parts drawer. Only fixed opaque meshes use layer 1. The moving
 * trains, switches, mirrors and the widened overhead wires stay live.
 */
export class Tiles {
  enabled=true
  private patches?:Patch[]
  private frustum=new T.Frustum()
  private vp=new T.Matrix4()
  private hidden:T.Mesh[]=[]
  private collect(scene:T.Scene){
    const patches:Patch[]=[]
    scene.updateMatrixWorld()
    scene.traverse(node=>{
      if(!(node instanceof T.Mesh)||!node.layers.isEnabled(1)||node.children.length)return
      const source=node instanceof T.InstancedMesh?node:node.geometry
      if(!source.boundingBox)source.computeBoundingBox()
      if(!source.boundingBox||source.boundingBox.isEmpty())return
      const box=source.boundingBox.clone().applyMatrix4(node.matrixWorld).expandByScalar(.05)
      patches.push({mesh:node,box})
    })
    return patches
  }
  render(r:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera){
    if(!this.enabled){r.render(scene,camera);return}
    const patches=this.patches??=this.collect(scene)
    this.vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    this.frustum.setFromProjectionMatrix(this.vp,camera.coordinateSystem)
    const hidden=this.hidden
    for(const {mesh,box} of patches){
      if(mesh.visible&&!this.frustum.intersectsBox(box)){
        mesh.visible=false
        hidden.push(mesh)
      }
    }
    try{
      r.render(scene,camera)
    }finally{
      // A subsequent pick, shadow or reflection uses another camera.
      for(const mesh of hidden)mesh.visible=true
      hidden.length=0
    }
  }
}
