import * as T from 'three'
import {planDetail} from './detail.ts'
import {Batch} from './batches.ts'
import { type V3, type Pose, type Bilingual, pos } from '../core/geometry.ts'
import type { Installation,Shot } from '../core/types.ts'

export const M={
  paint:0, plaster:1, wood:2, steel:3, zinc:4, glass:5, window:6, lamp:7, glow:8, asphalt:9,
  concrete:10, roof:11, ballast:12, flock:13, cliff:14, rock:15, hedge:16, leaf:17, cedar:18,
  sign:19, litSign:20, water:21, soil:22, dark:23, shadow:24, seat:25, sand:26, tile:27,
  room:28, polished:29, field:30, satin:31, sprite:32, neon:33, transparent:34, edge:35, windshield:36, lacquer:37, upholstery:38, interior:39, coach:40, lampLens:41, cable:42, rail:43, rust:44, tie:45, clip:46, kawara:47, paper:48, stucco:49, ledPanel:50, bloom:51, leafage:52, shoulder:53, grit:54, granite:55,
  emulsion:56, walk:57, shoring:58, crop:59, veneer:60, gallery:61, softbox:62, ricePaper:63, portal:64, bore:65,
  platformWall:66,ashlar:67,schist:68,shingle:69,timberWall:70,setts:71,copper:72,hillside:73,clock:74,
  curtain:75,coachWood:76,crushed:77,stainedTie:78,fastening:79,shard:80,
  tweed:81,headcloth:82,tartan:83,crystal:84,check:85,cord:86,
  parquet:87,shutter:88,fascia:89,lining:90,diffuser:91,platform:92,tactile:93,fall:94,transfer:95,streetLight:96,
  paintedResin:97,velvet:98,trestle:99,casework:100,horizon:101,cypress:102,panorama:103,
  brick:106,thatch:107,pantile:108,wetSand:109,london:110,
  desertSky:111,sandstone:112,adobeSand:113,
  polarSky:114,drift:115,slate:116,snowRoof:117,bough:118,fjord:119,ember:120,ermine:121,deltaSky:122,awning:123
} as const
export type Surface=number
export type Rotation=V3|number|T.Quaternion
export const white=0xffffff
const axis=new T.Vector3(0,1,0)
const dir=new T.Vector3(),uv0=[0,0],uv1=[0,1],uv2=[1,1],uv3=[1,0]
const rgb=(r:number,g:number,b:number)=>(Math.max(0,Math.min(255,r))<<16)+(Math.max(0,Math.min(255,g))<<8)+Math.max(0,Math.min(255,b))|0
export function tint(c:number,s:number){return rgb((c>>16)*s,((c>>8)&255)*s,(c&255)*s)}
export function mix(c:number,d:number,s:number){
  return rgb((c>>16)*(1-s)+(d>>16)*s,((c>>8)&255)*(1-s)+((d>>8)&255)*s,(c&255)*(1-s)+(d&255)*s)
}
const base:Record<string,T.BufferGeometry>={
  // A spacing of round indices and a square bezel would disagree at the
  // lowest quality level. Only a handful of clock bodies use this die.
  dial:new T.CylinderGeometry(.5,.5,1,40),
  // Roadside wheels can be directly beside a passenger's window. Keep
  // their round profile even when distant scenery uses four-sided posts.
  tyre:new T.CylinderGeometry(.5,.5,1,12),
  turning:new T.CylinderGeometry(.5,.5,1,28),
  box:new T.BoxGeometry(),cyl:new T.CylinderGeometry(.5,.5,1,12),
  pipe:new T.CylinderGeometry(.5,.5,1,7),cone:new T.CylinderGeometry(.21,.5,1,8),
  bead:new T.IcosahedronGeometry(.5,0),oval:new T.SphereGeometry(.5,10,7),
  disk:new T.CircleGeometry(.5,20),plane:new T.PlaneGeometry(),
  reed:new T.CylinderGeometry(.04,.5,1,4,1,true),
  chip:new T.OctahedronGeometry(.5,0),
  boulder:new T.IcosahedronGeometry(.5,2),
}
// A folded spray of foliage keeps its profile when viewed along the
// edge. The same mould carries either torn broadleaf fibre or a fir bough.
{
  const patch=base.spray=new T.PlaneGeometry(1,1,3,3)
  const pt=patch.getAttribute('position')
  for(let i=0;i<pt.count;i++){
    const x=pt.getX(i),y=pt.getY(i)
    pt.setZ(i,.67*x*x+.24*y*y-.113+.047*Math.sin(i*7.41))
  }
  patch.computeVertexNormals()
}
{
  const g=base.boulder
  const p=g.getAttribute('position')
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const k=.97+.117*Math.sin(13*x+6*y+2)*Math.cos(15*y-z*16)+.102*Math.sin(x*25+z*13)*Math.sin(y*19)
    p.setXYZ(i,x*k,Math.min(.386+.16*x,y*k),z*k)
  }
  g.computeVertexNormals()
  const n=g.getAttribute('normal')
  for(let i=0;i<n.count;i++){
    const v=new T.Vector3().fromBufferAttribute(n,i)
    v.lerp(new T.Vector3().fromBufferAttribute(p,i).normalize(),.38).normalize()
    n.setXYZ(i,v.x,v.y,v.z)
  }
}
// A pressed flower head, in units of its diameter. A rough core carries
// small cupped florets. Each plant varies the orientation of the moulding.
{
  const vertices:number[]=[],normals:number[]=[],uv:number[]=[]
  function tri(a:T.Vector3,b:T.Vector3,c:T.Vector3){
    const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    if(n.dot(a)<0)n.negate()
    for(const p of [a,b,c]){
      vertices.push(p.x,p.y,p.z)
      normals.push(...p.clone().normalize().lerp(n,.46).normalize().toArray())
      uv.push(.5+p.x,.5+p.z)
    }
  }
  const head=base.bead.getAttribute('position')
  for(let i=0;i<head.count;i+=3){
    const pt=(j:number)=>new T.Vector3().fromBufferAttribute(head,i+j).multiplyScalar(.884)
    tri(pt(0),pt(1),pt(2))
  }
  for(let i=0;i<17;i++){
    const f=i*.094-.58,q=Math.sqrt(1-f*f)
    const n=new T.Vector3(q*Math.sin(i*2.398),f,q*Math.cos(i*2.398))
    const u=new T.Vector3(-n.z,0,n.x).normalize(),v=n.clone().cross(u)
    const radius=.368+.049*Math.sin(i*39.51)
    const pt=(a:number,l:number,r:number)=>n.clone().multiplyScalar(r).addScaledVector(u,l*Math.cos(a)).addScaledVector(v,l*Math.sin(a))
    const o=pt(0,0,radius-.034)
    for(let j=0;j<4;j++){
      const a=j*Math.PI*.5+i*.68
      const tip=pt(a,.191,radius+.119)
      const b=pt(a-.595,.162,radius+.026),c=pt(a+.595,.162,radius+.047)
      tri(o,b,tip);tri(o,tip,c)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  base.flower=geo
}
// A compact core with torn fibre tufts around the full solid angle.
// Silhouettes overlap the next tuft. The tufts are bowed, and point
// outwards along different radii, so edge-on views cannot reveal a cross.
{
  const vertices:number[]=[],normals:number[]=[],uv:number[]=[],indices:number[]=[]
  const pt=(p:T.Vector3,u:number,v:number)=>{
    vertices.push(...p.toArray())
    normals.push(...p.normalize().toArray())
    uv.push(u,v)
  }
  const core=base.bead.getAttribute('position')
  for(let j=0;j<core.count;j++){
    const p=new T.Vector3().fromBufferAttribute(core,j)
    const r=.386+.083*Math.sin(31*p.y+66*p.z+9*p.x)
    pt(p.multiplyScalar(r),-1,-1)
    indices.push(j)
  }
  for(let i=0;i<22;i++){
    const h=(i+.5)/11-1,q=Math.sqrt(1.-h*h)
    const n=new T.Vector3(q*Math.sin(i*2.398),h,q*Math.cos(i*2.398))
    const a=new T.Vector3(-n.z,0,n.x).normalize(),b=n.clone().cross(a)
    const angle=i*1.83
    const u=a.clone().multiplyScalar(Math.cos(angle)).addScaledVector(b,Math.sin(angle))
    const v=n.clone().cross(u)
    const radius=.189+.117*Math.sin(i*71.43)
    const size=.296+.078*Math.cos(i*33.9)
    const begin=vertices.length/3
    const curl=.147*Math.sin(i*333.4)
    pt(n.clone().multiplyScalar(radius+.018).addScaledVector(v,curl+.044),.5,.5)
    for(let j=0;j<4;j++){
      const aa=j===1||j===2?1:-1,bb=j>1?1:-1
      const end=radius+bb*size*.889+.116*Math.cos(j*54.32+i*7.49)
      pt(n.clone().multiplyScalar(end).addScaledVector(u,aa*size).addScaledVector(v,bb*size*.531+curl-aa*size*.227),(aa+1)*.5,(bb+1)*.5)
      indices.push(begin,begin+j+1,begin+(j+1)%4+1)
    }
  }
  const geo=base.wadding=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
}
// Reusable profiles for small turned and injection-moulded details. Each
// radius and height is relative to a unit bounding box about the origin.
export function cast(name:string,pattern:T.BufferGeometry){base[name]=pattern}
export function mould(name:string,profile:number[][],sides=10){
  base[name]=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),sides)
}
export type Label={
  /** Printed underneath the clear coat on a moving vehicle. */
  transfer?:boolean
  bg?:string, ink?:string, size?:number, font?:string, weight?:number, border?:string, vertical?:boolean,
  stripe?:string, padding?:number, secondary?:string
  /** Custom illustrated label. Use a unique text identifier for each design. */
  art?:(ctx:CanvasRenderingContext2D,w:number,h:number)=>void
  /** One large wall print shares this atlas with the smaller signboards. */
  print?:{image:HTMLImageElement,height:number,redraw:()=>void}
}
type Rect=[number,number,number,number]
// Draw the station lettering and shop boards once. The bitmap is an original
// texture atlas with gutters, shared by all views and both UI languages.
export class Lettering {
  canvas=document.createElement('canvas')
  texture:T.CanvasTexture
  g:CanvasRenderingContext2D
  rects=new Map<string,Rect>()
  private labels:[string,number,Label][]=[]
  private skyline=new Uint16Array(4098).fill(3)
  y=3
  constructor(size=4096){
    this.canvas.width=this.canvas.height=size
    this.g=this.canvas.getContext('2d')!
    this.g.setTransform(size/4096,0,0,size/4096,0,0)
    this.texture=new T.CanvasTexture(this.canvas)
    this.texture.anisotropy=8
    this.texture.flipY=false
  }
  resize(size:number){
    if(this.canvas.width===size)return
    // Logical atlas slots stay at 4096 units, so existing UVs remain
    // identical on a quality switch. Rerasterise the lettering, not the town.
    const labels=this.labels
    this.reset()
    this.texture.dispose()
    this.canvas.width=this.canvas.height=size
    this.g.setTransform(size/4096,0,0,size/4096,0,0)
    for(const args of labels)this.request(...args)
    this.texture.needsUpdate=true
  }
  private reset(){
    this.labels=[];this.rects.clear();this.skyline.fill(3);this.y=3
  }
  clear(){
    this.reset()
    this.g.clearRect(0,0,4096,4096)
    this.texture.needsUpdate=true
  }
  request(text:string,ratio:number,style:Label):Rect {
    const key=JSON.stringify([text,ratio.toFixed(2),style])
    if(this.rects.has(key))return this.rects.get(key)!
    const ctx=this.g,scale=style.size??74
    const h=style.print?.height??Math.min(438,Math.max(24,Math.round(Math.min(scale*1.1/Math.min(ratio,1),580/ratio))))
    const w=Math.max(24,Math.round(h*ratio))
    // Fit small car numbers around station posters without moving older
    // UVs. Keep the lowest possible top, breaking ties on the left.
    // A better position must skip the rightmost peak in this span.
    let x=-1,y=4091-h
    for(let start=3;start+w<=4090;){
      let peak=start,top=0
      for(let i=start+w+7;i>=start;i--){
        if(this.skyline[i]<=top)continue
        peak=i;top=this.skyline[i]
        if(top>=y)break
      }
      if(top<y){x=start;y=top}
      if(y===3)break
      start=peak+1
    }
    if(x<0)throw Error('Full lettering atlas '+key)
    this.skyline.fill(y+h+8,x,x+w+8)
    this.y=Math.max(this.y,y+h)
    this.labels.push([text,ratio,style])
    ctx.save()
    ctx.translate(x,y)
    // A transfer stores coverage only so filtering the sheet cannot pull
    // a square of background paint over the side of a coach.
    ctx.fillStyle=style.transfer?'#000':style.bg??'#f8f5e7';ctx.fillRect(-3,-3,w+6,h+6)
    if(style.print){
      const {image}=style.print
      if(image.complete&&image.naturalWidth)ctx.drawImage(image,0,0,w,h)
    }else if(style.art){
      ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
      style.art(ctx,w,h)
    }else this.typeset(ctx,w,h,text,ratio,style.transfer?{...style,ink:'#fff'}:style)
    ctx.restore()
    const rect:Rect=[x/4096,y/4096,(x+w)/4096,(y+h)/4096]
    this.rects.set(key,rect)
    const p=style.print
    if(p&&!p.image.complete)p.image.addEventListener('load',()=>{
      // A pending decode may finish after a room or quality switch.
      if(this.rects.get(key)!==rect)return
      ctx.drawImage(p.image,x,y,w,h)
      this.texture.needsUpdate=true
      p.redraw()
    },{once:true})
    this.texture.needsUpdate=true
    return rect
  }
  private typeset(ctx:CanvasRenderingContext2D,w:number,h:number,text:string,ratio:number,style:Label){
    if(style.border){
      ctx.lineWidth=Math.max(1,Math.min(w,h)*.04)
      ctx.strokeStyle=style.border;ctx.strokeRect(2,2,w-4,h-4)
    }
    if(style.stripe){
      ctx.fillStyle=style.stripe;ctx.fillRect(0,h*.71,w,h*.13)
    }
    const vert=style.vertical??ratio<.7,chars=Array.from(text)
    const part=style.secondary?.length?.62:style.stripe?.72:1
    const height=h*part
    ctx.font=(style.weight??700)+' 80px '+(style.font??'"Yu Gothic","Microsoft JhengHei","Noto Sans CJK JP",sans-serif')
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillStyle=style.ink??'#162526'
    const f=vert?Math.min(w/91,height/(86*chars.length)):Math.min(height/105,w*(1-(style.padding??.12))/Math.max(1,ctx.measureText(text).width))
    ctx.save();ctx.translate(w/2,height/2);ctx.scale(f,f)
    if(vert)chars.forEach((ch,i)=>ctx.fillText(ch,0,(i+(1-chars.length)/2)*82+5))
    else ctx.fillText(text,0,5)
    ctx.restore()
    if(style.secondary){
      ctx.font='bold '+Math.round(h*.21)+'px Arial, sans-serif'
      ctx.fillText(style.secondary,w/2,h*(style.stripe?.905:.795),w*.88)
    }
  }
}
export type Item=Installation & { id:number,code:number, moving?:boolean, inspection?:Shot }
export class Catalog {
  items:Item[]=[]
  private available:number[]=[]
  clear(){
    this.items=[];this.available=[];this.codes.clear()
    this.letters.clear()
  }
  release(item:Item){
    if(!item.moving||item.qty===0)return
    item.qty=0
    this.available.push(item.id)
  }
  codes=new Map<string,number>()
  letters:Lettering
  constructor(size=4096){this.letters=new Lettering(size)}
  add(sku:string,p:V3,size:V3,qty=1,yaw=0,note?:Bilingual,key?:string){
    if(!this.codes.has(sku))this.codes.set(sku,this.codes.size+1)
    const id=this.available.pop()??this.items.length+1,code=this.codes.get(sku)!
    const item={id,code,key:key??sku+'@'+id,sku,pos:p,size,qty,yaw,note}
    this.items[id-1]=item
    return item as Item
  }
}
export type Paints={detail:{enabled:boolean,budget:number},solid:T.ShaderMaterial,glass:T.ShaderMaterial,wire:T.ShaderMaterial}
const writesDepth=(m:number)=>m===M.cable||m===M.fall
const alpha=(m:number)=>writesDepth(m) || m===M.transfer || m===M.windshield || m===M.glass || m===M.shadow || m===M.transparent || m===M.sprite || m===M.water || m===M.crystal
export class Shop {
  catalog:Catalog
  source:Item
  target:T.Group
  materials:Paints
  cells=new Map<string,Batch>()
  private corners:T.Vector3[]=[]
  private faceNormal=new T.Vector3()
  private tangent=new T.Vector3()
  frame=new T.Matrix4()
  cellSize:number
  motion=0
  private local=new T.Matrix4()
  private transform=new T.Matrix4()
  private p=new T.Vector3()
  private sc=new T.Vector3()
  private q=new T.Quaternion()
  private euler=new T.Euler()
  constructor(catalog:Catalog,materials:Paints,target:T.Group,cellSize=490,source?:Item){
    this.catalog=catalog;this.materials=materials;this.target=target;this.cellSize=cellSize
    this.source=source??{id:0,code:0,sku:'',pos:[0,0,0],size:[0,0,0],yaw:0,qty:0,key:''}
  }
  private group(kind:string,m:number,x:number,z:number) {
    const a=alpha(m)
    const k=kind+(writesDepth(m)?'w':a?'a':'o')+(this.cellSize?Math.floor(x/this.cellSize)+'/'+Math.floor(z/this.cellSize):'')
    let cell=this.cells.get(k)
    if(!cell){
      cell=new Batch(kind,a)
      this.cells.set(k,cell)
    }
    return cell
  }
  world(x=0,y=0,z=0):V3 {return this.p.set(x,y,z).applyMatrix4(this.frame).toArray()}
  use(item:Item,fn:()=>void) {
    const old=this.source;this.source=item;fn();this.source=old
  }
  at(p:V3,rotation:Rotation,fn:()=>void) {
    const mat=this.frame
    this.frame=new T.Matrix4().multiplyMatrices(mat,this.trs(...p,1,1,1,rotation))
    fn();this.frame=mat
  }
  along(p:Pose,fn:()=>void) {this.at(pos(p),p.incline?[0,-p.a,p.incline]:p.a,fn)}
  scale(x:number,y:number,z:number,draw:()=>void){
    const saved=this.frame
    this.frame=saved.clone().scale(new T.Vector3(x,y,z));draw()
    this.frame=saved
  }
  kit(sku:string,p:V3,size:V3,fn:()=>void,yaw=0,qty=1,note?:Bilingual,key?:string){
    const m=this.frame.elements
    const part=this.catalog.add(sku,this.world(...p),size,qty,yaw+Math.atan2(m[2],m[0]),note,key)
    this.use(part,()=>this.at(p,yaw,fn))
    return part
  }
  private trs(x:number,y:number,z:number,w:number,h:number,d:number,rot:Rotation){
    if(typeof rot==='number')this.q.setFromAxisAngle(axis,-rot)
    else if(Array.isArray(rot))this.q.setFromEuler(this.euler.set(...rot,'YXZ'))
    else this.q.copy(rot)
    return this.local.compose(this.p.set(x,y,z),this.q,this.sc.set(w,h,d))
  }
  shape(k:string,x:number,y:number,z:number,w:number,h:number,d:number,c:number,m=0,rot:Rotation=0) {
    // Fail at assembly time, including the tabletop and photo exports.
    // Optional paint arguments can hide a missing dimension from tsc.
    if(!(Math.max(Math.abs(w),Math.abs(h),Math.abs(d))<=12_000))
      throw Error(`Invalid ${k} dimensions ${w} × ${h} × ${d} mm on ${this.source.key}`)
    const e=this.transform.multiplyMatrices(this.frame,this.trs(x,y,z,w,h,d,rot)).elements
    const cell=this.group(k,m,e[12],e[14])
    cell.instance(e,c,m,this.source.id,this.motion+1)
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:number,m=0,rot:Rotation=0) {
    this.shape('box',x,y,z,w,h,d,c,m,rot)
  }
  oval(x:number,y:number,z:number,w:number,h:number,d:number,c:number,m=0,rot:Rotation=0){
    this.shape('oval',x,y,z,w,h,d,c,m,rot)
  }
  cyl(x:number,y:number,z:number,diameter:number,h:number,c:number,m=0,rot:Rotation=0){
    this.shape('cyl',x,y,z,diameter,h,diameter,c,m,rot)
  }
  tube(a:V3,b:V3,diameter:number,c:number,m=0,kind='pipe',depth=diameter){
    dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length=dir.length()
    if(length<.0001)return
    this.q.setFromUnitVectors(axis,dir.multiplyScalar(1/length))
    this.shape(kind,(b[0]+a[0])*.5,(b[1]+a[1])*.5,(b[2]+a[2])*.5,diameter,length,depth,c,m,this.q)
  }
  beam(a:V3,b:V3,w:number,c:number,m=0,d=w){this.tube(a,b,w,c,m,'box',d)}
  shadow(x:number,y:number,z:number,w:number,d:number,weight=.6) {
    this.shape('plane',x,y,z,w,d,1,tint(white,weight),M.shadow,[-Math.PI/2,0,0])
  }
  sign(x:number,y:number,z:number,w:number,h:number,text:string,style:Label={},rot:Rotation=0,glow=0){
    const [u,v,r,b]=this.catalog.letters.request(text,w/h,style)
    const ink=style.transfer&&style.ink?parseInt(style.ink.slice(1),16):white
    this.at([x,y,z],rot,()=>{
      this.face([[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0]],
        ink,glow===2?M.neon:glow?M.litSign:style.transfer?M.transfer:M.sign,[[u,b],[r,b],[r,v],[u,v]])
    })
  }
  face(points:V3[],color:number|number[],mode:number,uv?:number[][],normals?:V3[]) {
    const ps=this.corners
    for(let i=0;i<points.length;i++){
      const corner=ps[i]??=new T.Vector3()
      corner.fromArray(points[i]).applyMatrix4(this.frame)
    }
    const cell=this.group('tri',mode,ps[0].x,ps[0].z)
    const n=this.faceNormal
    if(!normals)n.subVectors(ps[1],ps[0]).cross(this.tangent.subVectors(ps[2],ps[0])).normalize()
    uv??=[uv0,uv3,uv2,uv1]
    const start=cell.size
    for(let i=1;i<points.length-1;i++)cell.indices.push(start,start+i,start+i+1)
    for(let index=0;index<points.length;index++){
      if(normals)n.fromArray(normals[index]).transformDirection(this.frame)
      cell.vertex(ps[index],n,uv[index%uv.length],Array.isArray(color)?color[index]:color,mode,this.source.id,this.motion+1)
    }
  }
  finish() {
    for(const [key,cell] of this.cells){
      // Release this tile's assembly arrays as soon as its buffers exist.
      this.cells.delete(key)
      const mat=writesDepth(cell.material)?this.materials.wire:cell.transparent?this.materials.glass:this.materials.solid
      const geo=new T.BufferGeometry()
      let mesh:T.Mesh
      // All tags are integers, including the signed motion slot. Fall back
      // to wide IDs if a larger room eventually needs them.
      const wide=this.catalog.items.length>32767
      if(cell.kind==='tri'){
        cell.finish(geo,wide)
        mesh=new T.Mesh(geo,mat)
      }else{
        const g=base[cell.kind]
        for(const [name,attr] of Object.entries(g.attributes))geo.setAttribute(name,attr)
        geo.index=g.index
        const batch=new T.InstancedMesh(geo,mat,cell.size)
        cell.finish(geo,wide,batch)
        planDetail(batch,g,cell.kind,this.materials.detail,!!this.cellSize)
        mesh=batch
      }
      // Layer 0 is always complete for full rendering, photographs and picks.
      // Layer 1 is static opaque geometry, layer 2 is the live pass.
      // Moving clock hands share a set of small turned dials. In Economy
      // this keeps a minute tick from invalidating all static scenery.
      mesh.layers.enable(this.cellSize&&!cell.transparent&&cell.kind!=='dial'?1:2)
      mesh.name=cell.kind
      if(cell.transparent)mesh.renderOrder=mat===this.materials.wire?3:2
      this.target.add(mesh)
    }
    return this.target
  }
}
