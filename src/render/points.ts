import * as T from 'three'
import {type Piece,pos,type V3} from '../core/geometry.ts'
import type {Circuit} from '../core/types.ts'
import type {Stage} from './stage.ts'
import {Shop,M,type Item} from './workshop.ts'
import type {Update} from './rails.ts'

// Local axes at the switch entrance. +X is the facing direction.
// Values other than the nominal radius, angle, straight run and gauge
// are detail estimates from the 20-202 overhead and boxed product views.
const half=4.775,hinge=71.31,tip=22.81,throwAtTip=1.187
const silver=0xb9ae93,metal=0x817568,light=0xd0c6af
const theta=(r:number,x:number,d:number)=>Math.asin(x/(r+d))
const branch=(r:number,x:number,d:number)=>Math.sqrt((r+d)**2-x*x)-r
const crossing=(r:number)=>Math.sqrt(4*r*half)
const sides=[-1,1]
type Rail=(g:Shop,p:Piece,d:number,start?:number,end?:number)=>void

// Tapered head and narrow web. A rail with variable cross section needs its
// own vertices. Both the tongue and its anchor rotate about the heel.
function strip(g:Shop,start:number,end:number,n:number,z:(x:number)=>number,width:(x:number)=>number,h=0){
  const p=(x:number,s:number,w:number,y:number):V3=>[x,h+y,z(x)+width(x)*w*s]
  for(let j=0;j<n;j++){
    const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n
    g.face([p(a,-1,.5,0),p(a,1,.5,0),p(b,1,.5,0),p(b,-1,.5,0)],light,M.rail,
      [[a,-.213],[a,.213],[b,.213],[b,-.213]])
    for(const s of sides){
      g.face([p(a,s,.5,0),p(b,s,.5,0),p(b,s,.5,-.357),p(a,s,.5,-.357)],silver,M.zinc)
      g.face([p(a,s,.5,-.357),p(b,s,.5,-.357),p(b,s,.253,-.533),p(a,s,.253,-.533)],metal,M.zinc)
      g.face([p(a,s,.253,-.533),p(b,s,.253,-.533),p(b,s,.253,-1.877),p(a,s,.253,-1.877)],0x6e5847,M.rust)
    }
  }
}
export function switchRails(g:Shop,p:Piece,rail:Rail){
  // Draw each stock rail only once. Build the straight in the local facing
  // direction for either hand of approach on the two main lines.
  const r=p.radius,X=crossing(r),A=X-9.087,B=X+2.461
  const straight:Piece={...p,radius:0,sweep:0,length:186}
  const t=(x:number)=>r*theta(r,x,half)
  rail(g,straight,half)
  rail(g,p,-half)
  rail(g,straight,-half,hinge,A)
  rail(g,p,half,t(hinge),t(A))
  rail(g,straight,-half,B)
  rail(g,p,half,t(B))
  g.along(p.origin,()=>{
    // Check rails with flared tips keep the flange opposite the crossing.
    for(const s of sides){
      const z=(x:number)=>s>0?half:branch(r,x,-half)
      const guard=(x:number)=>z(x)-s*(1.364+Math.max(0,Math.abs(x-X)-14.75)*.213)
      strip(g,X-17.823,X+17.823,17,guard,()=>.416,-.179)
      for(let k=-3;k<=3;k++){
        const x=X+k*4.873
        g.box(x,-1.886,z(x)-s*.877,1.073,.297,3.081,metal,M.clip)
      }
    }
    // Crossing slide plate. Two wing rails diverge, leaving tread support
    // on the V nose and separate flangeways through the common crossing.
    const line=(x:number)=>branch(r,x,half)
    const Z=(x:number)=>.5*(line(x)-half)
    for(let i=0;i<7;i++){
      const x=X-8.25+3.33*i
      g.box(x,-1.831,Z(x),3.451,.49,5.48+Math.abs(i-3)*.22,0x5a5144,M.steel)
    }
    for(const s of sides){
      const wing=(x:number)=>{
        const throat=.5*(half+line(A))
        return Z(x)-s*(throat+Math.max(0,x-A)*.083+Math.max(0,x-X-3.93)*.219)
      }
      strip(g,A-.041,X+6.873,10,wing,()=>.561,-.041)
      for(const x of [A+3.413,X,X+5.694]){
        const w=wing(x)
        g.cyl(x,-1.291,w-s*.634,.459,.416,metal,M.steel)
      }
    }
    strip(g,X-.682,B+.156,3,Z,x=>.124+.184*(x-X+.682),-.003)
    // Pivot fastening and switch machine access cover.
    const z=(branch(r,hinge,half)-half)*.5
    g.box(hinge,-1.631,z,8.417,.318,7.366,0x877e67,M.zinc)
    g.box(hinge,-.989,z,6.949,.95,3.674,0xb0a993,M.zinc)
    g.cyl(hinge,-.42,z,1.618,.384,0x776d5a,M.steel)
    g.cyl(hinge,-.187,z,1.323,.136,0xb1a88e,M.steel)
    g.box(hinge,-.105,z,.982,.05,.186,0x332d26,M.dark,.621)
    for(const x of [tip+1.06,tip+6.16,hinge-5.121]){
      g.box(x,-1.884,-.48,2.648,.357,11.88,0x524a3e,M.steel)
    }
    g.box(31.67,-2.352,9.585,17.115,1.878,5.764,0x54524b,M.zinc)
    g.box(31.727,-1.41,9.513,14.21,.016,1.084,0x262525,M.dark)
    g.box(27.641,-.788,9.566,3.029,1.529,1.42,0x2a2a29,M.satin)
    for(const x of [24.888,38.644])g.cyl(x,-1.259,10.859,.611,.431,0x797565,M.steel)
  })
}
export function blades(stage:Stage,c:Circuit,part:Item,updates:Update[]){
  const path=c.siding!.path,origin=path.start,r=path.pieces[0].radius
  const root=new T.Group()
  root.position.set(...pos(origin));root.rotation.y=-origin.a
  stage.moving.add(root)
  const tongue=sides.map(s=>{
    const z=(x:number)=>s<0?-half:branch(r,x,half)
    const node=new T.Group(),g=new Shop(stage.catalog,stage.materials,node,0,part)
    node.position.set(hinge,0,z(hinge))
    root.add(node)
    g.at([-hinge,0,-z(hinge)],0,()=>{
      strip(g,tip,hinge,14,z,x=>.074+.473*Math.min(1,(x-tip)/15.17))
      g.box(tip+1.06,-1.336,z(tip+1.06),.977,.616,.656,metal,M.steel)
    })
    g.finish()
    return node
  })
  const bar=new T.Group(),g=new Shop(stage.catalog,stage.materials,bar,0,part)
  root.add(bar)
  g.box(tip+1.06,-1.427,-.198,2.264,.506,9.839,0xa89980,M.steel)
  for(const z of [-3.949,3.552])g.cyl(tip+1.06,-1.078,z,.658,.584,0xbfb192,M.zinc)
  g.finish()
  const angle=Math.atan2(throwAtTip,hinge-tip)
  let f=0
  updates.push((rail,dt)=>{
    const target=rail.points.get(c.id)?1:0
    f+=Math.sign(target-f)*Math.min(Math.abs(target-f),dt>0?dt*11:1)
    tongue[0].rotation.y=f*angle
    tongue[1].rotation.y=-(1-f)*angle
    bar.position.z=(f-.5)*throwAtTip
  })
}
