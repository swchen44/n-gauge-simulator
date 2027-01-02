import * as T from 'three'
import type { Stage } from './stage.ts'
import type { Item } from './workshop.ts'

/** Some registry positions are assembly datums (a kit origin, a cable
 * midpoint or the start of a street). For close-ups, measure the actual
 * geometry in the selected part's axes. Build once, only on first use. */
const footprints=new WeakMap<Item[],Map<number,T.Box3>>()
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
  footprints.set(stage.catalog.items,boxes)
  return boxes
}

export function shapeOf(stage:Stage,item:Item){
  const box=item.moving?undefined:(footprints.get(stage.catalog.items)??measure(stage)).get(item.id)
  const size=box?.getSize(new T.Vector3())??new T.Vector3(...item.size)
  const center=box?.getCenter(new T.Vector3()).applyAxisAngle(new T.Vector3(0,1,0),-item.yaw)??new T.Vector3(...item.pos)
  if(!box)center.y+=item.size[1]*.43
  // The datum for the feed is the pair of rail joiners. Framing the 90 cm
  // lead as well aims the camera inside the bench, behind the scenery.
  if(item.sku==='terminal'){
    center.set(...item.pos)
    center.y+=7.2
    size.set(...item.size)
  }else if(item.animated||item.sku==='mk-stall'){
    // The ferry and the market move after the other footprints are cached.
    // Frame their current datums and reserve the full sweep of the canvas.
    center.set(...item.pos)
    size.set(...item.size)
    center.y+=size.y*.5
    if(item.sku==='mk-stall'){
      size.z=40
      center.z+=Math.cos(item.yaw)*4.7
    }
  }else if(item.sku==='24-818'||item.sku==='of-feed'||item.sku==='mk-feed'){
    center.set(...item.pos)
    size.set(16,6,16)
  }else if(item.key.startsWith('X-NM-')||item.key.startsWith('P-NM-DC-')){
    // The visible datum is the connector or enclosure, even if a lead
    // continuing out of view is electrically part of that same piece.
    center.set(...item.pos)
    size.set(...item.size)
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
  const facade:Record<string,number>={'23-241':2.72,'23-476':.47,'23-477':-.76,'23-478':.45,'23-475':-.38,
    '37410':-.33,plakat:.29,depot:-.36,halle:-.29,kirche:-.64}
  const a=angle??facade[item.sku]??(size.z>size.x*1.6?1.23:-.42)
  const elevations:Record<string,number>={terminal:1.06,hanger:.22,riser:.31,plinth:.31,rib:.29,
    '37410':.29,plakat:.15,depot:.19,halle:.23,kirche:.32,billet:.21,korb:.27,'24-818':.76}
  const b=tilt??elevations[item.sku]??(under?1.42:item.pos[1]<-140?.32:flat?.92:tower?.215:.42)
  const side=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3(),v=new T.Vector3()
  const h=size.clone().multiplyScalar(.5)
  const tan=Math.tan(16*Math.PI/180)
  const yaw=new T.Vector3(0,1,0)
  function frame(azimuth:number,pitch:number){
    side.set(Math.cos(azimuth),0,-Math.sin(azimuth))
    dir.set(Math.cos(pitch)*Math.sin(azimuth),Math.sin(pitch),Math.cos(pitch)*Math.cos(azimuth))
    up.crossVectors(dir,side)
    let distance=item.sku==='393'?4.2:12
    for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
      v.set(h.x*x,h.y*y,h.z*z)
      const footprint=Math.max(Math.abs(v.dot(side))/aspect,Math.abs(v.dot(up)))
      distance=Math.max(distance,v.dot(dir)+footprint*1.21/tan)
    }
    const clearAt=Math.min(h.x/Math.abs(dir.x),h.y/Math.abs(dir.y),h.z/Math.abs(dir.z))
    const eye=dir.applyAxisAngle(yaw,-item.yaw).multiplyScalar(distance).add(center)
    return {eye:eye.toArray(),target:center.toArray(),distance,visible,clearAt}
  }
  let best=frame(a,b)
  const surface=stage.obstacle
  if(!surface||under||center.y<-135||angle!==undefined||tilt!==undefined||item.moving)return best
  // Try nearby lines of sight before going behind the part or overhead.
  // Start beyond its own bounding box. Lateral samples keep a tree or an
  // overhanging roof out of the immediate foreground on the model table.
  function occlusion(candidate:ReturnType<typeof frame>){
    if(!surface)return 0
    const {eye,distance,clearAt}=candidate
    const dx=(eye[0]-center.x)/distance,dy=(eye[1]-center.y)/distance,dz=(eye[2]-center.z)/distance
    let loss=0
    const n=Math.min(132,Math.max(8,Math.ceil(distance/5)))
    const radius=Math.min(21,Math.max(1.5,Math.max(h.x,h.z)*.72))
    for(let i=1;i<=n;i++){
      const t=i/n,d=clearAt*(1-t)+t*distance
      const x=center.x+dx*d,z=center.z+dz*d,y=center.y+dy*d
      for(const s of [0,-1,1]){
        const w=radius*(1-t)*s
        const block=surface(x-dz*w,z+dx*w)-y
        if(block>0)loss+=(s?.26:1)*Math.min(block+1,36)
      }
    }
    return loss/n
  }
  let loss=occlusion(best)
  if(loss>.05){
    for(const [az,el] of [[-a,b],[a,.73],[-a,.73],[1.09,.62],[-1.09,.62],
      [Math.PI+a,b],[Math.PI-a,b],[a,1.04],[-a,1.04],[2.47,1.04],[-2.47,1.04],[a,1.32],[a,1.51]]){
      const shot=frame(az,el),v=occlusion(shot)
      if(v<loss){loss=v;best=shot}
      if(loss<=.05)break
    }
  }
  return best
}
