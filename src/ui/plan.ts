import * as T from 'three'
import { clamp,offset,type V3,type Path,type Pose } from '../core/geometry.ts'
import { cab,cars,lengthOf,sample,type Railway,type Result } from '../core/operation.ts'
import type { Stock, Circuit, Installation } from '../core/types.ts'
import type { CameraRig } from '../render/camera.ts'
import { cableLines } from './cables.ts'

type G=CanvasRenderingContext2D
function disc(g:G,x:number,y:number,r:number,c:string){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()
}
function arrow(g:G,x:number,y:number,a:number,r:number,c:string) {
  g.save();g.translate(x,y);g.rotate(a);g.beginPath()
  g.moveTo(r,0);g.lineTo(-r*.55,-r*.8);g.lineTo(-r*.55,r*.8);g.closePath()
  g.lineWidth=r*.3;g.strokeStyle='#f7f3dd';g.stroke()
  g.fillStyle=c;g.fill();g.restore()
}
const cache=new WeakMap<Path,Pose[]>()
function setSize(canvas:HTMLCanvasElement,w:number,h:number) {
  const ratio=Math.min(devicePixelRatio*1.33,2.5)
  const W=Math.round(w*ratio),H=Math.round(h*ratio)
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  const g=canvas.getContext('2d')!
  g.setTransform(W/w,0,0,H/h,0,0)
  g.clearRect(0,0,w,h)
  return g
}
function diagramScale(rail:Railway,width:number,height:number) {
  const [w,,d]=rail.layout.table
  return Math.min((width-12)/w,(height-8)/d)
}
export function closestLocation(canvas:HTMLCanvasElement,rail:Railway,locations:Installation[],clientX:number,clientY:number) {
  const {left,top,width,height}=canvas.getBoundingClientRect()
  const u=diagramScale(rail,width,height)
  const x=clientX-left-width/2,z=clientY-top-height/2
  let nearest=-1,distance=Infinity
  for(const [i,p] of locations.entries()){
    const d=Math.hypot(p.pos[0]*u-x,p.pos[2]*u-z)
    if(d<distance){distance=d;nearest=i}
  }
  return nearest
}
// Both diagrams draw the same millimetre paths as the track meshes, including
// lengths inside the mountain. The stroke widths alone are exaggerated.
export function plan(canvas:HTMLCanvasElement,rail:Railway,locations?:Installation[],index=0,marks:'all'|'one'|'off'='all') {
  const width=canvas.clientWidth,height=canvas.clientHeight
  if(!width||!height)return
  const g=setSize(canvas,width,height)
  const [w,,d]=rail.layout.table,u=diagramScale(rail,width,height)
  g.translate(width/2,height/2);g.scale(u,u);g.lineCap='round';g.lineJoin='round'
  function line(path:Path,ink:string,diam:number){
    let vertices=cache.get(path)
    if(!vertices){vertices=path.samples(20);cache.set(path,vertices)}
    g.strokeStyle=ink;g.lineWidth=diam/u
    g.beginPath()
    for(const p of vertices)g.lineTo(p.x,p.z)
    g.stroke()
  }
  g.fillStyle='#e4e2cd';g.fillRect(-w*.5,-d*.5,w,d)
  for(const r of rail.layout.circuits) {
    const color=locations?'#a8ac9e':r.color
    line(r.path,color,locations?1:1.62)
    if(r.siding){
      const on=rail.points.get(r.id)
      line(r.siding.path,on?color:'#89928a',on?2.2:1.2)
      if(!locations&&on){
        const joint=r.path.at(r.siding.joint)
        disc(g,joint.x,joint.z,4/u,rail.locked(r.id)?'#dfaa53':'#277060')
      }
    }
    if(locations)continue
    for(const [a,b] of r.tunnel){
      g.beginPath()
      for(let s=a;s<=b;s+=9){
        const p=r.path.at(s);g.lineTo(p.x,p.z)
      }
      g.lineWidth=2/u;g.strokeStyle='#e4e2cd';g.setLineDash([3/u,3/u]);g.stroke();g.setLineDash([])
    }
    const p=r.path.at(r.stop.s)
    g.save();g.translate(p.x,p.z);g.rotate(p.a)
    g.fillStyle='#758379';g.fillRect(-r.stop.length/2,-27,r.stop.length,53);g.restore()
  }
  if(locations){
    g.beginPath();g.strokeStyle='#86836d59';g.lineWidth=.75/u
    for(let i=0;i<=w;i+=500){g.moveTo(i-w/2,-d/2);g.lineTo(i-w/2,d/2)}
    for(let i=0;i<=d;i+=500){g.moveTo(-w/2,i-d/2);g.lineTo(w/2,i-d/2)}
    g.stroke()
    if(marks==='off')return
    const it=locations[index]
    if(it)cableLines(g,rail.layout,marks==='all'?locations:[],it,([x,,z])=>[x,z],.59/u)
    if(marks==='all')for(const it of locations)disc(g,it.pos[0],it.pos[2],locations.length>122?1.4/u:2.8/u,'#d85b2e')
    if(it){
      const [x,,z]=it.pos
      disc(g,x,z,6/u,'#143f33');disc(g,x,z,3.6/u,'#fff6dd');disc(g,x,z,2.1/u,'#c44415')
    }
  }else{
    for(const x of rail.crossings)disc(g,x.x,x.z,3.5/u,x.alarm?'#f3462a':'#678a52')
    for(const t of rail.trains.values()){
      const color=t.route.color,dir=t.dir
      const half=lengthOf(t.stock)/2
      g.beginPath();g.lineWidth=3.6/u;g.strokeStyle=color
      for(let j=-half;j<half;j+=12){
        const p=sample(t,t.s+j*dir);g.lineTo(p.x,p.z)
      }
      g.stroke()
      const p=sample(t,t.s+dir*half)
      arrow(g,p.x,p.z,p.a+(dir<0?Math.PI:0),(t===rail.active?8:6)/u,color)
    }
  }
}

export type Target={route:Circuit,s:number,through:boolean,error:Result}
type Pt=[number,number]
/** Project a pointer onto each circuit's railhead, then test the nearest
 * analytic centreline in screen space. Only main tracks accept a fresh set. */
export class DragView {
  preview?:Target
  canvas:HTMLCanvasElement
  rig:CameraRig
  x=0
  y=0
  stock:Stock
  dir:number
  constructor(canvas:HTMLCanvasElement,rig:CameraRig,m:Stock,dir:number){
    this.canvas=canvas;this.rig=rig;this.stock=m;this.dir=dir
  }
  update(x:number,y:number){
    const r=this.rig.rail,c=this.rig.stage.camera,w=innerWidth,h=innerHeight
    const g=setSize(this.canvas,w,h)
    this.x=x;this.y=y
    const ray=new T.Raycaster()
    ray.setFromCamera(new T.Vector2(x/w*2-1,1-y/h*2),c)
    const p=new T.Vector3(),point=new T.Vector3()
    function project(v:V3):Pt|undefined{
      point.set(...v).project(c)
      if(point.z>1||point.z< -1)return
      return [(point.x+1)*w/2,(1-point.y)*h/2]
    }
    this.preview=undefined
    let nearest=43
    for(const route of r.layout.circuits) {
      const plane=new T.Plane(new T.Vector3(0,1,0),-route.path.start.y)
      if(!ray.ray.intersectPlane(plane,p))continue
      const {s,d}=route.path.project(p.x,p.z)
      const q=route.path.at(s),screen=project([q.x,q.y,q.z])
      const occupied=r.trains.has(route.id)
      if(screen && d<180){
        const distance=Math.hypot(x-screen[0],y-screen[1])
        if(distance<nearest){
          nearest=distance
          const through=lengthOf(this.stock)+12>route.stop.length
          const error=r.check(route.id,this.stock.id,false,through,s)
          this.preview={route,s,through,error}
        }
      }
      if(!cache.has(route.path))cache.set(route.path,route.path.samples(20))
      g.beginPath()
      let active=false
      for(const t of cache.get(route.path)!){
        const pt=project([t.x,t.y+.3,t.z])
        if(!pt){active=false;continue}
        if(!active)g.moveTo(...pt)
        else g.lineTo(...pt)
        active=true
      }
      g.lineWidth=5;g.strokeStyle=occupied?'#ad392295':'#50ffbfcf';g.setLineDash(occupied?[9,8]:[]);g.stroke()
    }
    const hit=this.preview
    if(!hit)return
    g.setLineDash([])
    const t=r.make(hit.route.id,this.stock.id,this.dir)
    t.s=hit.s
    const list=cars(t)
    const shade=hit.error?'#ec643a':'#13886b'
    function box(vertices:V3[],opacity:number){
      const points=vertices.map(project)
      if(points.some(a=>!a))return
      g.beginPath();points.forEach(a=>g.lineTo(...a!));g.closePath()
      g.fillStyle=shade;g.globalAlpha=opacity;g.fill()
      g.globalAlpha=.93;g.strokeStyle='#fffadb';g.lineWidth=1.2;g.stroke()
    }
    for(const {pose:q,length} of list){
      const l=length/2-1,d=this.stock.width/2
      const layer=(y:number)=>[offset(q,-l,y,d),offset(q,l,y,d),offset(q,l,y,-d),offset(q,-l,y,-d)]
      const a=layer(.2),b=layer(25)
      box(a,.29)
      for(let j=0;j<4;j++){
        const k=(j+1)%4;box([a[j],a[k],b[k],b[j]],.24)
      }
      box(b,.65)
    }
    g.globalAlpha=1
    const [q,end]=cab(t,list)
    const a=project(offset(q,10*end,27)),b=project(offset(q,55*end,27))
    if(a&&b)arrow(g,clamp(b[0],8,w-8),clamp(b[1],8,h-8),Math.atan2(b[1]-a[1],b[0]-a[0]),12,shade)
  }
}
