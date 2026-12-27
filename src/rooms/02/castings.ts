import * as T from 'three'
import {cast} from '../../render/workshop.ts'
import meshData from './castings.generated.json' with {type:'json'}

// The normalized Blender patterns share the normal instance and picking
// pipeline. Decode once when this room is entered, also on a file: URL.
function bytes(data:string){
  const chars=atob(data),out=new Uint8Array(chars.length)
  for(let i=0;i<chars.length;i++)out[i]=chars.charCodeAt(i)
  return out.buffer
}
// A low cast plate with a spike on each side. Dimensions are in model mm
// relative to the rail centre and the nominal top of the wooden sleeper.
function chair(){
  const vertices:number[]=[],uv:number[]=[],indices:number[]=[],simple:number[]=[],top:number[]=[]
  type Point=[number,number,number]
  const quad=(a:Point,b:Point,c:Point,d:Point,tone:number,level=0)=>{
    const j=vertices.length/3
    for(const p of [a,b,c,d]){vertices.push(...p);uv.push(0,tone)}
    const face=[j,j+1,j+2,j,j+2,j+3]
    indices.push(...face)
    if(level>=1)simple.push(...face)
    if(level>=2)top.push(...face)
  }
  const slab=(h:number,w:number,d:number,z=0):Point[]=>[[-w,h,z-d],[-w,h,z+d],[w,h,z+d],[w,h,z-d]]
  const band=(a:Point[],b:Point[],tone:number,level=0)=>{
    for(let i=0;i<4;i++)quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i],tone,level)
  }
  const plate=slab(.083,.674,1.19)
  band(slab(-.012,.692,1.21),plate,.57)
  quad(plate[0],plate[1],plate[2],plate[3],.67,2)
  for(const s of [-1,1]){
    const foot=slab(.079,.29,.234,.829*s),lip=slab(.238,.27,.219,.805*s)
    const head=slab(.462,.304,.325,.628*s),cap=slab(.557,.196,.221,.636*s)
    band(foot,lip,.75)
    band(lip,head,.91)
    band(head,cap,1.18,1)
    quad(cap[0],cap[1],cap[2],cap[3],1.33,1)
    // One low polygon shaft per spike at intermediate distances.
    for(let i=0;i<4;i++){
      const start=vertices.length/3
      for(const p of [foot[i],foot[(i+1)%4],head[(i+1)%4],head[i]]){
        vertices.push(...p);uv.push(0,.88)
      }
      simple.push(start,start+1,start+2,start,start+2,start+3)
    }
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.setIndex([...indices,...simple])
  mesh.computeVertexNormals()
  mesh.setIndex(indices)
  mesh.userData.levels=[simple,top]
  cast('flexSeat',mesh)
}
let ready=false
export function castings(){
  if(ready)return
  chair()
  for(const [name,[v,n,f,paint,low]] of Object.entries(meshData)){
    const mesh=new T.BufferGeometry()
    const positions=new T.BufferAttribute(new Int16Array(bytes(v)),3,true)
    mesh.setAttribute('position',positions)
    mesh.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes(n)),3,true))
    const wash=paint?new Uint8Array(bytes(paint)):new Uint8Array(positions.count*2)
    mesh.setAttribute('uv',new T.BufferAttribute(wash,2,true))
    mesh.setIndex(new T.BufferAttribute(new Uint16Array(bytes(f)),1))
    if(low)mesh.userData.lo=new Uint16Array(bytes(low))
    cast(name,mesh)
  }
  ready=true
}
