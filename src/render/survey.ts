import * as T from 'three'
import type { Stage } from './stage.ts'
import type { Item } from './workshop.ts'

/** Some registry positions are assembly datums (a kit origin, a cable
 * midpoint or the start of a street). For close-ups, measure the actual
 * geometry in the selected part's axes. Build once, only on first use. */
const footprints=new WeakMap<Stage,Map<number,T.Box3>>()
function measure(stage:Stage){
  const boxes=new Map<number,T.Box3>()
  const basis=stage.catalog.items.map(it=>new T.Matrix4().makeRotationY(it.yaw))
  const p=new T.Vector3(),q=new T.Matrix4(),mat=new T.Matrix4()
  stage.scene.updateMatrixWorld()
  stage.scene.traverse(node=>{
    if(!(node instanceof T.Mesh))return
    const attrs=node.geometry.attributes,tag=attrs.iTag
    if(!tag)return
    const looks=attrs.iLook
    for(let i=0;i<tag.count;i++){
      const id=tag.getX(i)
      if(!id||stage.catalog.items[id-1]?.moving||looks?.getW(i)===24||looks?.getW(i)===32)continue
      let box=boxes.get(id)
      if(!box){box=new T.Box3();boxes.set(id,box)}
      mat.multiplyMatrices(basis[id-1],node.matrixWorld)
      if(node instanceof T.InstancedMesh){
        node.getMatrixAt(i,q)
        const m=mat.multiply(q).elements
        // Half-extents of the oriented unit mould in part space.
        for(let k=0;k<3;k++){
          const half=.5*(Math.abs(m[k])+Math.abs(m[k+4])+Math.abs(m[k+8]))
          if(m[k+12]-half<box.min.getComponent(k))box.min.setComponent(k,m[k+12]-half)
          if(m[k+12]+half>box.max.getComponent(k))box.max.setComponent(k,m[k+12]+half)
        }
      }else{
        p.fromBufferAttribute(attrs.position,i).applyMatrix4(mat)
        box.expandByPoint(p)
      }
    }
  })
  footprints.set(stage,boxes)
  return boxes
}

export function shapeOf(stage:Stage,item:Item){
  const box=item.moving?undefined:(footprints.get(stage)??measure(stage)).get(item.id)
  const size=box?.getSize(new T.Vector3())??new T.Vector3(...item.size)
  const center=box?.getCenter(new T.Vector3()).applyAxisAngle(new T.Vector3(0,1,0),-item.yaw)??new T.Vector3(...item.pos)
  if(!box)center.y+=item.size[1]*.43
  // The datum for the feed is the pair of rail joiners. Framing the 90 cm
  // lead as well aims the camera inside the bench, behind the scenery.
  if(item.sku==='24-818'){
    center.set(...item.pos)
    size.set(16,6,16)
  }
  return {size,center,visible:!!box||!!item.moving}
}

// Keep an entire object inside an arbitrary available section of the viewport.
// The target can be long and narrow (rails), tall (masts) or almost flat.
export function inspectPose(stage:Stage,item:Item,aspect:number,angle?:number,tilt?:number){
  const {size,center,visible}=shapeOf(stage,item)
  const tower=size.y>Math.max(size.x,size.z)
  const flat=size.y<Math.max(size.x,size.z)*.22
  const under=item.underCover
  const facade:Record<string,number>={'23-241':2.72,'23-476':.47,'23-477':-.76,'23-478':.45,'23-475':-.38}
  const a=angle??facade[item.sku]??(size.z>size.x*1.6?1.23:-.42)
  const b=tilt??(under?1.42:item.sku==='24-818'?.76:item.pos[1]<-140?.32:flat?.92:tower?.215:.42)
  const side=new T.Vector3(Math.cos(a),0,-Math.sin(a))
  const dir=new T.Vector3(Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a))
  const up=new T.Vector3().crossVectors(dir,side)
  const h=size.clone().multiplyScalar(.5)
  const tan=Math.tan(16*Math.PI/180)
  let distance=12
  const v=new T.Vector3()
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    v.set(h.x*x,h.y*y,h.z*z)
    const footprint=Math.max(Math.abs(v.dot(side))/aspect,Math.abs(v.dot(up)))
    distance=Math.max(distance,v.dot(dir)+footprint*1.21/tan)
  }
  const eye=dir.applyAxisAngle(new T.Vector3(0,1,0),-item.yaw).multiplyScalar(distance).add(center)
  return {eye:eye.toArray(),target:center.toArray(),distance,visible}
}
