import * as T from 'three'
import {M,Shop,tint,type Item} from '../../render/workshop.ts'
import {carPin,type Car,type Train} from '../../core/operation.ts'
import type {Stage} from '../../render/stage.ts'
import type {Rake} from '../01/rolling.ts'
import {carParts} from '../01/allocations.ts'
import {across,signs} from '../01/machine.ts'
import {rng,type Pose} from '../../core/geometry.ts'

const iron=0x393737,edge=0x403936,rust=0x753830,ladder=0xa29b85
function bin(g:Shop,i:number,last:boolean){
  const r=rng(69587+i*531),c=tint(0x594f4a,r(.83,1.24))
  g.box(0,6.52,0,59,1.45,16.1,edge,M.zinc)
  for(const s of signs){
    g.box(0,6.43,s*8.18,59,1.8,.46,iron,M.steel)
    g.box(0,15.13,s*8.93,52,8.76,1,c,M.zinc)
    g.box(0,19.61,s*9.09,54,.86,1.39,edge,M.zinc)
    g.box(0,11,s*8.87,53,.72,1.43,rust,M.rust)
    g.box(0,9,s*6.87,52,5.8,.88,c,M.zinc,[s*.79,0,0])
    for(const x of [-25,-16.8,-8.4,0,8.4,16.8,25]){
      g.box(x,15.35,s*9.56,.77,8.15,.41,edge,M.zinc)
      g.beam([x,11.35,s*9.26],[x,7.13,s*7.88],.59,c,M.zinc)
    }
    for(const x of [-23.5,23.5])g.box(x,15.09,s*9.48,1.24,8.33,.18,rust,M.paint)
    g.box(s*26,15.4,0,1,8.29,18.63,c,M.zinc)
    g.box(s*24.36,10.09,0,1,7,17.8,c,M.zinc,[0,0,-s*.55])
    g.box(s*26,19.62,0,1.03,.85,19.5,edge,M.zinc)
    g.box(s*18,9,s*8.21,2.35,.62,.25,0xf4c24f)
    g.box(s*21,14.33,s*9.48,3.98,1.38,.13,0xb0a796)
    for(const y of [4,10,16])g.box(s*28.5,y,0,.52,.35,10.7,iron)
    for(const z of [-5.17,5.17])g.box(s*28.5,11.43,z,.45,15.42,.47,ladder,M.zinc)
    for(const y of [6,8,12,14,18])g.box(s*28.5,y,0,.44,.31,10.7,ladder,M.zinc)
    if(last){
      g.box(-29.7,10.83,s*6.41,.35,3.18,2.2,0xebe5d1)
      g.box(-29.91,10.83,s*6.41,.17,2.02,1.33,0xd63423)
    }
  }
  g.box(0,17.12,0,51,3.42,17,0x2d292a,M.grit)
  for(let j=0;j<17;j++)g.shape('bead',r(-21,21),18.52,r(-4.5,4.5),r(7,14),r(2.65,4.5),r(6,9),
    tint(0x393537,r(.81,1.27)),M.grit,r(-.4,.4))
}
function truck(g:Shop){
  g.box(0,4.09,0,14.1,2.9,6.71,iron,M.zinc)
  for(const z of signs){
    g.box(0,3.6,z*6.21,14.42,2.14,1.17,edge,M.zinc)
    for(const x of [-5.4,5.4]){
      g.cyl(x,2.78,z*4.26,5.56,1.39,iron,M.steel,across)
      g.cyl(x,2.78,z*3.68,6.03,.42,0x696363,M.steel,across)
      g.cyl(x,2.78,z*6.27,2,1.73,0x494544,M.zinc,across)
    }
  }
}

// Moulds are shared across the rake, but each instance keeps the ID of
// its own vehicle. The matrices are re-based from immutable local space
// every frame. Articulated trucks and bars follow the two rails on grades.
export function rake(stage:Stage,root:T.Group,train:Train,items:Item[]):Rake|undefined{
  const first=2,m=train.stock
  if(m.vehicles?.[first]?.shell!=='of-wagon')return
  const indices=new Map<number,number>()
  for(let i=first;i<m.lengths.length;i++){
    const {sku,width,length,qty,note}=carParts(m,i)
    const item=stage.catalog.add(sku,[0,0,0],[length,21,width],qty,0,note,train.route.id+'-'+m.id+'-'+i)
    item.moving=true;items[i]=item
    indices.set(item.id,i)
  }
  const e=new T.Euler(),local=new T.Matrix4(),out=new T.Matrix4()
  function fromPose(mat:T.Matrix4,p:Pose){
    mat.makeRotationFromEuler(e.set(0,-p.a,p.incline??0,'YZX')).setPosition(p.x,p.y,p.z)
  }
  const sets:((state:Car[])=>void)[]=[]
  function group(paint:(g:Shop,i:number)=>void,locate:(mat:T.Matrix4,c:Car,prev:Car)=>void){
    const node=new T.Group(),g=new Shop(stage.catalog,stage.materials,node,0)
    const matrices=m.lengths.map(()=>new T.Matrix4())
    for(let i=first;i<items.length;i++)g.use(items[i],()=>paint(g,i))
    root.add(g.finish())
    const batches=node.children.map(child=>{
      const mesh=child as T.InstancedMesh
      mesh.frustumCulled=false
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      const tag=mesh.geometry.getAttribute('iTag')
      const parent=Array.from({length:mesh.count},(_,j)=>matrices[indices.get(tag.getX(j))!])
      return {mesh,parent,base:mesh.instanceMatrix.array.slice()}
    })
    sets.push(state=>{
      for(let i=first;i<state.length;i++)locate(matrices[i],state[i],state[i-1])
      for(const {mesh,parent,base} of batches){
        for(let j=0;j<mesh.count;j++)mesh.setMatrixAt(j,out.multiplyMatrices(parent[j],local.fromArray(base,j*16)))
        mesh.instanceMatrix.needsUpdate=true
      }
    })
  }
  group((g,i)=>bin(g,i,i===m.lengths.length-1),(mat,c)=>fromPose(mat,c.pose))
  for(const j of [0,1])group(truck,(mat,c)=>fromPose(mat,c.bogies[j]))
  group(g=>g.box(0,4.05,0,13.2,1.4,1.39,iron,M.steel),(mat,c,prev)=>{
    const u=carPin(prev,-1),v=carPin(c,1)
    const x=u[0]-v[0],y=u[1]-v[1],z=u[2]-v[2]
    mat.makeRotationFromEuler(e.set(0,-Math.atan2(z,x),Math.atan2(y,Math.hypot(x,z)),'YZX'))
      .setPosition((u[0]+v[0])/2,(u[1]+v[1])/2,(u[2]+v[2])/2)
  })
  return {first,update(state){for(const set of sets)set(state)}}
}
