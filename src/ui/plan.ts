import * as T from 'three'
import { clamp,mod,offset,type V3,type Path,type Pose } from '../core/geometry.ts'
import { cab,cars,lengthOf,sample,type Railway,type Result } from '../core/operation.ts'
import type { Stock, Circuit, Installation } from '../core/types.ts'
import type { CameraRig } from '../render/camera.ts'
import { cableLines } from './cables.ts'
import { gridStep } from '../core/locations.ts'
import { alignTrain } from '../core/mountain.ts'
import {byCut as polarCuts} from '../rooms/07/schedule.ts'
import {byCut as londonCuts} from '../rooms/05/schedule.ts'
import {roads} from '../rooms/05/tracks.ts'
import { byCut as forestCuts } from '../rooms/03/schedule.ts'
import { yards } from '../rooms/03/alignment.ts'
import { bridges,tails } from '../rooms/03/tracks.ts'
import {drawDelta} from '../rooms/08/chart.ts'
import {byCut as thaiCuts} from '../rooms/08/schedule.ts'
import {drawOfoten} from '../rooms/07/chart.ts'
import {drawMesa} from '../rooms/06/chart.ts'
import {drawTidalChart} from '../rooms/04/chart.ts'
import { byCut } from '../rooms/02/schedule.ts'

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
  const rim=rail.layout.outline
  if(rim){
    g.fillStyle='#f6f2e5';g.fillRect(-width/u/2,-height/u/2,width/u,height/u)
    g.beginPath()
    for(const [x,z] of rim)g.lineTo(x,z)
    g.closePath()
    g.fillStyle='#e4e2cd';g.fill()
    g.strokeStyle='#a6ab92';g.lineWidth=1/u;g.stroke()
  }else{
    if(rail.layout.id==='04'&&!locations)drawTidalChart(g,rail)
    else{g.fillStyle='#e4e2cd';g.fillRect(-w*.5,-d*.5,w,d)}
  }
  if(rail.layout.id==='08'&&!locations)drawDelta(g,rail,u)
  if(rail.layout.id==='07'&&!locations)drawOfoten(g,u)
  if(rail.layout.id==='06'&&!locations)drawMesa(g,u)
  if(rail.layout.id==='05'){
    if(!locations){
      // Use the same water boundaries and buildings as the board.
      g.fillStyle='#abc8c5'
      g.fillRect(10,-1100,660,2200)
      g.fillRect(1019,620,962,480)
      g.fillStyle='#c8bca2'
      g.fillRect(-1890,306,1060,316)
      g.fillRect(-1800,622,826,113)
      g.fillRect(1048,-615,903,861)
      g.fillStyle='#e9d8ae'
      g.fillRect(-427,-520,65,1620)
      disc(g,-706,-393,184,'#bca47c')
      disc(g,-706,-393,145,'#e4e2cd')
      disc(g,630,748,56,'#9e4939')
      g.fillStyle='#95a780'
      g.fillRect(750,350,270,380)
      g.fillRect(1013,246,962,265)
    }
    for(const p of roads)line(p,'#887665',1.12)
  }
  const dual=['05','06','07','08'].includes(rail.layout.id)
  const routes=rim?[...rail.layout.circuits].sort((a,b)=>+(a.id===rail.selected)-+(b.id===rail.selected)):rail.layout.circuits
  for(const r of routes) {
    const color=locations?'#a8ac9e':r.color
    const selected=!locations&&rim&&r.id===rail.selected
    if(selected)line(r.path,'#fffdf2',4.2)
    line(r.path,color,locations?1:selected?2.36:dual?Math.min(1.7,25*u):1.62)
    if(r.stations){
      for(const q of [...yards,...tails])line(q,locations?'#a8ac9e':'#7b8e81',locations?.91:1.23)
    }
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
      g.lineWidth=(selected?2.64:2)/u;g.strokeStyle='#e4e2cd';g.setLineDash([3/u,3/u]);g.stroke();g.setLineDash([])
    }
    if(r.stations){
      for(const q of r.stations){
        const {x,z}=r.path.at(q.s)
        if(q.fold){
          g.save();g.translate(x,z);g.rotate(Math.PI/4)
          g.fillStyle='#815627';g.fillRect(-3.7/u,-3.7/u,7.4/u,7.4/u)
          g.fillStyle='#ffdd88';g.fillRect(-2.35/u,-2.35/u,4.7/u,4.7/u)
          g.restore()
        }else{
          disc(g,x,z,(q.dwell?3.46:2.36)/u,q.dwell?'#293e34':'#775443')
          disc(g,x,z,(q.dwell?2.29:1.31)/u,'#faf8ef')
        }
      }
      continue
    }
    for(const q of [r.stop,...r.otherStops??[]]){
      const p=r.path.at(q.s)
      g.save();g.translate(p.x,p.z);g.rotate(p.a)
      if(dual){
        // The platform strips flank the running lines. Never paint over
        // both tracks with a single station bar on a small phone map.
        g.fillStyle=color
        const left=rail.layout.id==='08'?q===r.stop:r.id==='A'&&rail.layout.id!=='07'
        g.fillRect(-q.length/2,left?-49:18,q.length,31)
      }else{
        g.fillStyle=rim?'#f9f6ef':'#758379';g.fillRect(-q.length/2,-21,q.length,42)
      }
      if(rim){g.strokeStyle=r.color;g.lineWidth=1/u;g.strokeRect(-q.length/2,-21,q.length,42)}
      g.restore()
    }
  }
  if(locations){
    g.beginPath();g.strokeStyle='#86836d59';g.lineWidth=.75/u
    const step=gridStep(w)
    for(let i=0;i<=w;i+=step){g.moveTo(i-w/2,-d/2);g.lineTo(i-w/2,d/2)}
    for(let i=0;i<=d;i+=step){g.moveTo(-w/2,i-d/2);g.lineTo(w/2,i-d/2)}
    g.stroke()
    if(marks==='off')return
    const it=locations[index]
    if(it)cableLines(g,rail.layout,marks==='all'?locations:[],it,([x,,z])=>[x,z],.59/u)
    const piece=it?.sku==='SL-300F'?(rail.layout.id==='08'?thaiCuts:rail.layout.id==='07'?polarCuts:londonCuts).get(it.key):rail.layout.id==='03'&&it?.sku==='2500'&&forestCuts.get(it.key)
    const cut=piece?{line:piece.line.id,start:piece.start,span:piece.end-piece.start}:rim&&it?.sku==='2500'&&byCut.get(it.key)
    if(cut){
      const path=piece?piece.line:rail.route(cut.line).path
      g.beginPath()
      for(let j=0;j<=64;j++){
        const p=path.at(cut.start+cut.span*j/64)
        g.lineTo(p.x,p.z)
      }
      g.strokeStyle='#183d36';g.lineWidth=4/u;g.stroke()
      g.strokeStyle='#ffc960';g.lineWidth=2/u;g.stroke()
    }
    if(marks==='all')for(const it of locations)disc(g,it.pos[0],it.pos[2],locations.length>122?1.4/u:2.8/u,'#d85b2e')
    if(it){
      const [x,,z]=it.pos
      disc(g,x,z,6/u,'#143f33');disc(g,x,z,3.6/u,'#fff6dd');disc(g,x,z,2.1/u,'#c44415')
    }
  }else{
    for(const c of routes)for(const {s,dir,side} of c.signals??[]){
      const [x,,z]=offset(c.path.at(s),0,0,side*28)
      const go=rail.aspect(c,s,dir)==='green'
      disc(g,x,z,3.05/u,'#fffcec')
      disc(g,x,z,2.13/u,go?'#168558':'#cb4327')
    }
    for(const x of rail.crossings)disc(g,x.x,x.z,3.5/u,x.alarm?'#f3462a':'#678a52')
    for(const t of rail.trains.values()){
      const color=t.route.color,dir=t.dir
      const half=lengthOf(t.stock)/2
      g.beginPath();g.lineWidth=dual?Math.min(3.6/u,30):3.6/u;g.strokeStyle=color
      for(let j=-half;j<half;j+=12){
        const p=sample(t,t.s+j*dir);g.lineTo(p.x,p.z)
      }
      g.stroke()
      const p=sample(t,t.s+dir*half)
      arrow(g,p.x,p.z,p.a+(dir<0?Math.PI:0),(t===rail.active?8:6)/u,color)
    }
  }
}

// Distance along the rail disambiguates adjacent turns even when the
// same spot on the paper diagram is traversed at several heights.
const profiles=new WeakMap<Path,{low:number,high:number,svg:string}>()
export function elevationProfile(c:Circuit){
  const {path:p}=c,stored=profiles.get(p)
  if(stored)return stored
  const heights=Array.from({length:321},(_,i)=>p.at(i*p.length/320).y)
  const low=Math.min(...heights),high=Math.max(...heights)
  const y=(z:number)=>high-low>0.01?46-36*(z-low)/(high-low):31
  const x=(s:number)=>320*s/p.length
  const points=heights.map((z,i)=>i+','+y(z).toFixed(2)).join(' ')
  const rect=(a:number,b:number,color:string)=>`<rect x="${x(a)}" width="${x(b-a)}" height="53" fill="${color}"/>`
  const svg=`<svg width="100%" height="55" viewBox="-5 0 330 54" preserveAspectRatio="none" aria-hidden="true">
    <polygon points="0,53 ${points} 320,53" fill="${c.color}" opacity=".12"/>
    <polyline points="${points}" stroke="${c.color}" stroke-width="2" fill="none"/>
    ${c.tunnel.map(([a,b])=>rect(a,b,'#264c3b20')).join('')}
    ${p.pieces.map(q=>q.deck?`<rect x="${x(q.s+q.deck[0])}" y="50" width="${x(q.deck[1]-q.deck[0])}" height="3" fill="#aa7d3a"/>`:'').join('')}
    ${c.stations?bridges.map(q=>`<rect x="${x(q.lo)}" y="50" width="${x(q.hi-q.lo)}" height="3" fill="#aa7d3a"/>`).join(''):''}
    ${(c.stations??[c.stop,...c.otherStops??[]]).map(q=>`<path d="M${x(q.s-q.length/2)} ${y(p.at(q.s).y)}h${x(q.length)}" stroke="${c.folds?.includes(q.s)?'#855324':'#37483d'}" stroke-width="${q.length>200?5:3}"/>`).join('')}
    <circle class="profileNose" r="4.1" fill="${c.color}" stroke="white" stroke-width="1.6"/></svg>`
  const profile={low,high,svg}
  profiles.set(p,profile)
  return profile
}
export function updateElevation(node:HTMLElement,rail:Railway){
  const train=rail.active
  if(!train){node.hidden=true;return}
  const {dir,route:c}=train,{path:p}=c
  const next=train.s+dir*lengthOf(train.stock)*.5
  const at=p.loop?mod(next,p.length):clamp(next,0,p.length)
  const {y,incline}=c.stations?sample(train,at):p.at(at)
  const grade=100*dir*Math.tan(incline??0)
  const {low,high,svg}=elevationProfile(c)
  node.hidden=false
  if(node.dataset.line!==c.id){
    node.querySelector('figure')!.innerHTML=svg
    node.querySelector('b')!.textContent=c.id
    node.querySelector('b')!.style.backgroundColor=c.color
    node.dataset.line=c.id
  }
  const dot=node.querySelector('.profileNose')!
  dot.setAttribute('cx',String(320*at/p.length))
  dot.setAttribute('cy',String(high-low>.01?46-36*(y-low)/(high-low):31))
  const value=`${y.toFixed(1)} mm   ${Math.abs(grade)<.05?'→':grade>0?'↗':'↘'} ${Math.abs(grade).toFixed(1)}%`
  const readout=node.querySelector('output')!
  if(readout.textContent!==value)readout.textContent=value
}

export type Target={route:Circuit,s:number,through:boolean,error:Result}
type Pt=[number,number]
type RailProjection=(p:V3)=>Pt|undefined
type RailNode={pos:V3,s:number,covered:boolean}
const samples=new WeakMap<Circuit,RailNode[]>()
// A horizontal picking plane cannot distinguish different turns of a
// spiral. Find a bracket in the same projection as the drag overlay and
// refine the distance on the actual curved, graded alignment.
export function projectRail(route:Circuit,project:RailProjection,x:number,y:number,open:boolean,g?:G){
  const p=route.path
  let nodes=samples.get(route)
  if(!nodes){
    nodes=[]
    for(const piece of p.pieces){
      const n=Math.ceil(piece.length/12)
      for(let j=0;j<n;j++){
        const s=piece.s+j*piece.length/n,pt=p.at(s)
        const covered=route.tunnel.some(([a,b])=>s>=a&&s<b)
        nodes.push({s,pos:[pt.x,pt.y,pt.z],covered})
      }
    }
    const end=p.at(p.length)
    nodes.push({pos:[end.x,end.y,end.z],covered:false,s:p.length})
    samples.set(route,nodes)
  }
  let a=0,b=0,best=Infinity
  let prev:Pt|undefined
  g?.beginPath()
  for(let i=0;i<nodes.length;i++){
    const u=nodes[i],pt=project(u.pos)
    if(pt&&prev&&(open||!nodes[i-1].covered)){
      const dx=pt[0]-prev[0],dy=pt[1]-prev[1]
      const t=clamp(((x-prev[0])*dx+(y-prev[1])*dy)/(dx*dx+dy*dy||1))
      const d=(prev[0]+t*dx-x)**2+(prev[1]+t*dy-y)**2
      if(d<best){best=d;a=nodes[i-1].s;b=u.s}
      g?.lineTo(...pt)
    }else if(pt)g?.moveTo(...pt)
    prev=pt
  }
  if(best===Infinity)return
  const error=(s:number)=>{
    const u=p.at(s),pt=project([u.x,u.y,u.z])
    return pt?Math.hypot(x-pt[0],y-pt[1]):Infinity
  }
  for(let i=0;i<14;i++){
    const j=(2*a+b)/3,k=(a+2*b)/3
    if(error(j)<error(k))b=k
    else a=j
  }
  const s=(a+b)/2
  return {s,d:error(s)}
}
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
    const point=new T.Vector3()
    function project(v:V3):Pt|undefined{
      point.set(...v).project(c)
      if(point.z>1||point.z< -1)return
      return [(point.x+1)*w/2,(1-point.y)*h/2]
    }
    this.preview=undefined
    let nearest=43
    for(const route of r.layout.circuits) {
      const hit=projectRail(route,project,x,y,(!r.layout.outline&&!route.stations)||!this.rig.stage.sceneryLids.visible,g)
      const occupied=r.trains.has(route.id)
      if(hit&&hit.d<nearest){
        const {s}=hit
        nearest=hit.d
        const through=lengthOf(this.stock)+12>route.stop.length
        const error=r.check(route.id,this.stock.id,false,through,s)
        this.preview={route,s,through,error}
      }
      g.lineWidth=5;g.strokeStyle=occupied?'#ad392295':'#50ffbfcf';g.setLineDash(occupied?[9,8]:[]);g.stroke()
    }
    const hit=this.preview
    if(!hit)return
    g.setLineDash([])
    const t=r.make(hit.route.id,this.stock.id,this.dir)
    t.s=hit.s
    alignTrain(t)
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
