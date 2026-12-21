// A scene contains more than a million surface vertices and hundreds of
// thousands of mouldings. Write each value to its final numeric precision
// during assembly. Short pages keep a large tile from repeatedly doubling
// its arrays and leave only the fitted buffers after upload.
import * as T from 'three'

type Page={
  count:number,capacity:number,values:Float32Array,looks:Uint8Array,tags:Int32Array,
  normals?:Int16Array,uv?:Float32Array
}
function page(n:number,face:boolean):Page{
  const stride=face?3:16
  const bytes=new ArrayBuffer(n*(stride*4+12+(face?14:0)))
  const looks=new Uint8Array(bytes,0,n*4)
  const tags=new Int32Array(bytes,n*4,n*2)
  const values=new Float32Array(bytes,n*12,n*stride)
  if(!face)return {count:0,capacity:n,values,looks,tags}
  const uv=new Float32Array(bytes,n*24,n*2)
  const normals=new Int16Array(bytes,n*32,n*3)
  return {count:0,capacity:n,values,looks,tags,uv,normals}
}
const normalScale=32767
export function packedNormals(values:number[]){
  const data=new Int16Array(values.length)
  for(let i=0;i<data.length;i++)data[i]=Math.round(values[i]*normalScale)
  return new T.BufferAttribute(data,3,true)
}

export class Batch {
  readonly kind:string
  readonly transparent:boolean
  readonly indices:number[]=[]
  private pages:Page[]
  private tail:Page
  private smallUV=true
  size=0
  constructor(kind:string,transparent:boolean){
    this.kind=kind;this.transparent=transparent
    this.tail=page(16,kind==='tri')
    this.pages=[this.tail]
  }
  get material(){return this.pages[0].looks[3]}
  private write(c:number,m:number,id:number,slot:number){
    let block=this.tail
    if(block.count===block.capacity){
      block=this.tail=page(Math.min(1024,2*block.capacity),this.kind==='tri')
      this.pages.push(block)
    }
    const i=block.count++,a=block.looks,b=block.tags
    a[4*i]=(c>>16)&255;a[4*i+1]=(c>>8)&255;a[4*i+2]=c&255;a[4*i+3]=m
    b[2*i]=id;b[2*i+1]=slot
    this.size++
    return block
  }
  instance(matrix:number[],c:number,m:number,id:number,slot:number){
    const block=this.write(c,m,id,this.kind==='box'?-slot:slot)
    block.values.set(matrix,16*(block.count-1))
  }
  vertex(p:T.Vector3,n:T.Vector3,coord:number[],c:number,m:number,id:number,slot:number){
    const block=this.write(c,m,id,slot)
    const i=block.count-1,a=block.values,b=block.normals!,uv=block.uv!
    a[3*i]=p.x;a[3*i+1]=p.y;a[3*i+2]=p.z
    b[3*i]=Math.round(n.x*normalScale)
    b[3*i+1]=Math.round(n.y*normalScale)
    b[3*i+2]=Math.round(n.z*normalScale)
    const x=coord[0],y=coord[1]
    uv[2*i]=x;uv[2*i+1]=y
    if(this.smallUV&&(x!==Math.trunc(x)||y!==Math.trunc(y)||x< -128||x>127||y< -128||y>127))
      this.smallUV=false
  }
  finish(geo:T.BufferGeometry,wide:boolean,batch?:T.InstancedMesh){
    const count=this.size
    const looks=new Uint8Array(count*4)
    const tags=wide?new Float32Array(count*2):new Int16Array(count*2)
    const value=batch?.instanceMatrix.array??new Float32Array(count*3)
    const normal=batch?undefined:new Int16Array(count*3)
    const uv=batch?undefined:this.smallUV?new Int8Array(count*2):new Float32Array(count*2)
    const stride=batch?16:3
    let start=0
    for(const p of this.pages){
      const n=p.count
      looks.set(p.looks.subarray(0,n*4),start*4)
      tags.set(p.tags.subarray(0,n*2),start*2)
      value.set(p.values.subarray(0,n*stride),start*stride)
      if(normal&&uv){
        normal.set(p.normals!.subarray(0,n*3),start*3)
        uv.set(p.uv!.subarray(0,n*2),start*2)
      }
      start+=n
    }
    if(normal&&uv){
      geo.setIndex(this.indices)
      geo.setAttribute('position',new T.BufferAttribute(value,3))
      geo.setAttribute('normal',new T.BufferAttribute(normal,3,true))
      geo.setAttribute('uv',new T.BufferAttribute(uv,2))
      geo.setAttribute('iLook',new T.BufferAttribute(looks,4))
      geo.setAttribute('iTag',new T.BufferAttribute(tags,2))
    }else{
      geo.setAttribute('iLook',new T.InstancedBufferAttribute(looks,4))
      geo.setAttribute('iTag',new T.InstancedBufferAttribute(tags,2))
    }
  }
}
