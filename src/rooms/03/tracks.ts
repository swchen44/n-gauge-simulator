import {Path,clamp,curve,line,PI,deg,offset,smooth,type Pose,type Section,type V3} from '../../core/geometry.ts'
import type {Circuit} from '../../core/types.ts'
import {stationsFor} from './stops.ts'

export const width=4000,depth=2000
export const flex='2500',stockLength=749.3
const sections:Section[]=[]
function straight(l:number,name:string,shared=false){
  sections.push({...line(flex,l,name),shared,reverseStart:shared})
}
function turn(radius:number,d:number,name:string){
  sections.push(curve(flex,radius,d,name))
}
const run=(r:number,d:number)=>2*r*Math.sin(d*deg)
const shift=(r:number,d:number)=>2*r*(1-Math.cos(d*deg))
// Five semicircles with successively smaller radii. From the gallery the
// same lower station can be seen under two passing tiers of red coaches.
export const bottom=815,axis=1230,radii=[586,529,472,415,358]
straight(1910,'plain')
straight(350,'river')
straight(axis-360,'foothill')
radii.forEach((r,i)=>turn(r,-180,'spiral'+i))
export const throat=bottom+2*radii.reduce((n,r,i)=>n+r*(i%2?1:-1),0)
const radius=446,angle=63
turn(radius,-angle,'bamboo')
turn(radius,angle,'highBridge')
export const middle=throat+shift(radius,angle),edge=axis-run(radius,angle)
straight(edge+1490,'town')
turn(262,180,'horseshoe')
export const levels=[middle-524,-382,-566,-746,-898]
export const limits=[1520,-1520,1280,-1450]
export const lead=232,runout=206
straight(1490+limits[0],'ridge1')
for(let i=0;i<4;i++){
  // The first 232 mm are retraced on the same pair of rails. Build only
  // one physical section. A separate stop block allows a 380 mm train.
  straight(lead,'return'+(i+1),true)
  const radius=426,angle=Math.acos(1-(levels[i]-levels[i+1])/(2*radius))/deg
  const sign=i%2?-1:1
  turn(radius,angle*sign,'point'+(i+1))
  turn(radius,-angle*sign,'turnout'+(i+1))
  const to=limits[i+1]??858
  straight(Math.abs(to-limits[i])-lead-run(radius,angle),'ridge'+(i+2))
}
// The curved terminus and the opposite cloud-shaped roof share a centre.
export const crescent=1680
turn(crescent,26,'zhushan')
export const path=new Path('A',{x:-1900,y:0,z:bottom,a:0},sections,false)
export function at(name:string,t=.5){
  const p=path.named(name)
  return p.s+p.length*t
}
export const folds=limits.map((_,i)=>at('return'+(i+1),0))
export const stations=stationsFor(at,folds)
// Integrate a trapezoidal gradient between consecutive level pads. No
// discontinuity of either tangent at a summit, turnout or platform.
const pads:[number,number][]=[[0,1900]]
for(const p of stations){
  if(p.fold)pads.push([p.s-lead-96,p.s+lead+96])
  else if(p.id==='zhushan')pads.push([p.s-235,path.length])
  else if(p.s>1900&&p.dwell>0){
    const d=p.id==='fenqihu'?211:p.id==='dulishan'?79:119
    pads.push([p.s-d,p.s+d])
  }
}
const climbs:{a:number,b:number,h:number,ramp:number,grade:number}[]=[]
let altitude=10,last=0
for(const [lo,hi] of pads){
  if(lo-last>30){
    const n=lo-last,ramp=Math.min(132,n/2)
    const grade=lo<at('town',0)?.0305:lo<folds[0]?.031:.029
    climbs.push({a:last,b:lo,h:altitude,ramp,grade})
    altitude+=grade*(n-ramp)
  }
  last=Math.max(last,hi)
}
path.grade(s=>{
  const l=climbs.find(q=>s<q.b)
  if(!l)return {height:altitude,slope:0}
  const {a,b,h,ramp,grade}=l,d=Math.max(0,s-a),n=b-a
  const rise=d<ramp?d*d/(2*ramp):d<=n-ramp?d-ramp*.5:n-ramp-(n-d)**2/(2*ramp)
  return {height:h+grade*rise,slope:grade*Math.min(1,d/ramp,(n-d)/ramp)}
})
export const summit=path.end.y
export const point=(s:number,forward=0,height=0,side=0)=>offset(path.at(s),forward,height,side)
export function local(s:number,u:number,v:number,w:number):V3{return offset(path.at(s+u),0,v,w)}
export const site=(id:string)=>stations.find(q=>q.id===id)!
export const position=(id:string)=>path.at(site(id).s)
export const atStop=(id:string,u=0,v=0,w=0)=>local(site(id).s,u,v,w)
const bore=(n:number,from:number,to:number):[number,number]=>[at('spiral'+n,from),at('spiral'+n,to)]
const ridge=(from:number,to:number):[number,number]=>[at('ridge1',from),at('ridge1',to)]
// West-facing timber and brick portals break up the exposed spiral.
// The inner approach crosses above earlier turns on its own bridge.
export const tunnels:[number,number][]=[
  bore(0,.18,.31),bore(0,.43,.56),bore(0,.69,.945),
  bore(1,.005,.42),bore(1,.55,.79),
  bore(2,.25,.41),bore(2,.56,.955),bore(3,.005,.48),
  bore(4,.36,.61),[at('horseshoe',.09),at('horseshoe',.29)],
  [at('horseshoe',.68),at('horseshoe',.95)],ridge(.36,.49),
  [at('ridge2',.25),at('ridge2',.38)],[at('ridge3',.47),at('ridge3',.57)]
]
export const inTunnel=(s:number,margin=0)=>tunnels.some(([a,b])=>s>=a-margin&&s<=b+margin)
export const bridges=[
 {id:'niuchou',lo:at('river',0),hi:at('river',1)},
 {id:'canyon',lo:at('bamboo',.355),hi:at('highBridge',.77)},
 {id:'ridge',lo:at('ridge1',.683),hi:at('ridge1',.878)},
 {id:'ravine',lo:at('ridge2',.63),hi:at('ridge2',.779)},
 {id:'cedar',lo:at('ridge4',.45),hi:at('ridge4',.62)}
]
// Give the wheel sounds the same bridge limits as the physical decks.
for(const b of bridges){
  for(const p of path.pieces){
    if(p.s>=b.hi||p.s+p.length<=b.lo)continue
    p.deck=[Math.max(0,b.lo-p.s),Math.min(p.length,b.hi-p.s)]
    p.deckType=b.id==='cedar'?'wood':'steel'
  }
}
export const onBridge=(s:number,margin=0)=>bridges.find(b=>s>=b.lo-margin&&s<=b.hi+margin)
export const tails=folds.map((s,i)=>{
  const p=path.at(s)
  return new Path('R'+(i+1),{...p,a:p.a-PI},[line(flex,runout,'headshunt')],false)
})
export const road=1006
// Look from the valley side of each shelf. Cross to the other side
// along the tunnel axis on the last spiral and the broad horseshoe.
// A shorter arm follows the train between the high forest and the river.
export function valleyView(s:number,leg:number){
  const switchSide=smooth(9875,10058,s)-smooth(13532,13682,s)
  const west=leg%2?1:switchSide
  const town=smooth(11095,11653,s)-smooth(13202,13607,s)
  const high=smooth(16804,17041,s)
  const tight=smooth(20210,21275,s)-smooth(23412,23880,s)+smooth(26020,26630,s)
  const wide=smooth(12192,12448,s)-smooth(12734,12947,s)+smooth(25446,25734,s)-smooth(26013,26215,s)
  const summitView=smooth(27907,28441,s)
  const range=.91-.171*town-.17*high-.148*tight+.16*wide+.271*summitView
  return {range,turn:west*(PI-1.45)+(1-2*west)*(.053+.233*tight-.12*wide-.276*summitView)}
}
export const route:Circuit={
  id:'A',name:['阿里山林鐵','Alishan Forest Railway'],path,color:'#bf442b',
  speed:39,stop:stations[0],stations,folds,tunnel:tunnels,crossings:[road],tunnelFollow:true,chase:valleyView
}
export const circuits=[route]
export function interpolated(s:number){
  let j=0
  while(j<stations.length-2&&stations[j+1].s<=s)j++
  const p=stations[j],q=stations[j+1],t=clamp((s-p.s)/(q.s-p.s))
  return {altitude:p.altitude+(q.altitude-p.altitude)*t,km:p.km+(q.km-p.km)*t}
}
// A platform on a reversing track always follows the incoming tangent.
export function stationPose(id:string):Pose {
  const q=site(id),p=path.at(q.s)
  if(q.fold)p.a-=PI
  return p
}
