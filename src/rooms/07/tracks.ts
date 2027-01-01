import {Path,line,curve,mod,clamp,deg,type Profile,type V3} from '../../core/geometry.ts'
import type {Circuit,Traffic} from '../../core/types.ts'

// The real single-track line has passing loops. The model uses two
// isolated DC circuits with a common ledge and separate mountain shelves.
export const width=5400,depth=2480,half=1940,front=626,radius=515,step=54
export const rear=[-814,-516],summit=[98,53],depot=-1390,katterat=760
export const sku='SL-300F',blank=914
const turn=24,bend=700,start=-650
export const inset=2*bend*(1-Math.cos(turn*deg)),run=2*bend*Math.sin(turn*deg)
export const spanStart=start+run,spanLength=820,spanEnd=spanStart+spanLength
export const bridgeStart=spanStart+20,bridgeLength=780,bridgeZ=front-inset
export const shelter=[-859,-671],rock=[-1450,-890]
export const narvik=half+depot
// Linear middle with parabolic vertical easements. Grade and tangent
// match at the joints, also when running a long consist through zero.
const easement=310
function ramp(s:number,total:number,lift:number){
  const k=lift/(total-easement),d=clamp(s,0,total)
  const t=Math.min(d,total-d)
  const rise=k*(t<easement?t*t/(2*easement):t-easement/2)
  return {height:d<=total/2?rise:lift-rise,slope:k*Math.min(1,t/easement)}
}
function road(i:number){
  const id=i?'B':'A',pad=step*i,r=radius-pad,z=front-pad
  const side=z-rear[i]-2*r
  const sweep=(sign:number)=>curve(sku,bend+pad*sign,sign*turn)
  const q=()=>curve(sku,r,-90),l=(d:number)=>line(sku,d)
  const path=new Path(id,{x:-half,y:0,z,a:0},[
    l(half+start),sweep(-1),sweep(1),l(spanLength),sweep(1),sweep(-1),l(half-(spanEnd+run)),
    q(),l(side),q(),l(half*2),q(),l(side),q()
  ])
  const upper=path.pieces[10].s
  const atBack=(x:number)=>upper+half-x
  const lift=summit[i],ascent=half-930,landing=atBack(katterat+415)
  const fall=atBack(katterat-415),level=path.length-20
  const profile:Profile=s=>{
    if(s<=landing)return ramp(s-ascent,landing-ascent,lift)
    const drop=ramp(s-fall,level-fall,lift)
    return {height:lift-drop.height,slope:-drop.slope}
  }
  path.grade(profile)
  const k=atBack(katterat),bridge=path.pieces[3].s+20
  const tunnel:[number,number][]=[[half+shelter[0],half+shelter[1]],[atBack(rock[1]),atBack(rock[0])]]
  const route:Circuit={id,path,name:i?['B 礦港線','B · Ore harbour']:['A 極光線','A · Northern lights'],
    color:i?'#b35324':'#087287',speed:i?43:47,
    stop:{s:narvik,length:i?0:783,title:['納爾維克','Narvik']},
    otherStops:i?[]:[{s:k,length:710,title:['卡特拉特','Katterat']}],
    tunnel,tunnelFollow:true,crossings:[],signals:[
      {id:id+'1',s:half+(i?-1860:-956),dir:i?-1:1,side:i?-1:1},
      {id:id+'2',s:atBack(i?1190:345),dir:i?-1:1,side:i?-1:1}
    ]}
  // Reserve for the longer outer rail on EVERY arc, grade and saw kerf.
  // Never put a physical joint inside either bore or on the fjord bridge.
  // Three long cuts put the third joint just beyond the bridge. A short
  // approach on A and B's closing piece share the very last stock length.
  const seams=[0,902,1804,2700]
  for(let j=1;j<=6;j++)seams.push(2700+j*892)
  if(!i)seams.push(8500,9394,10212,11030)
  else seams.push(8946,9811,10676)
  const cuts=seams.map((s,j)=>{
    const end=seams[j+1]??path.length
    let outer=0
    for(const p of path.pieces){
      const length=Math.max(0,Math.min(p.s+p.length,end)-Math.max(p.s,s))
      outer+=length*(1+(p.radius?4.775/p.radius:0))*Math.hypot(1,.03)
    }
    if(outer+1>blank)throw Error('Long flex track section')
    if(tunnel.some(([a,b])=>s>=a&&s<=b)||s>=bridge&&s<=bridge+bridgeLength)
      throw Error('Inaccessible rail joint '+id+' '+s)
    const stockNo=i?(j===12?26:14+j):j===9?26:j<9?j+1:j
    return {path,stockNo,id:id+'-'+String(j+1).padStart(3,'0'),start:s,end,outer,cover:tunnel.some(([a,b])=>s<b&&end>a)}
  })
  route.railCuts=cuts.map(({start,id})=>({start,id}))
  const levels=[ascent,ascent+easement,landing-easement,landing,fall,fall+easement,level-easement,level]
  return {path,k,bridge,cuts,route,atBack,levels}
}
export const roads=[road(0),road(1)],circuits=roads.map(r=>r.route)
export const cuts=roads.flatMap(r=>r.cuts)
export const boards=Array.from({length:26},(_,i)=>{
  const list=cuts.filter(c=>c.stockNo===i+1)
  const used=list.reduce((n,c)=>n+c.outer+1,0)
  if(!list.length||used>blank)throw Error('Invalid 914 mm blank '+(i+1))
  return {id:i+1,list,used,remaining:blank-used}
})
export const total=cuts.reduce((n,p)=>n+p.end-p.start,0)
export const allowance=cuts.reduce((n,p)=>n+p.outer+1,0)-total
export const mountain=roads[0].k
export const starter:Traffic[]=[
  {stock:'ARCTIC',circuit:'A',center:narvik,dir:1,speed:0,hold:6},
  {stock:'IORE',circuit:'B',center:roads[1].bridge+1600,dir:-1,speed:40,hold:0}
]
export const controlX=[-232,-56]
const distance=(a:V3,b:V3)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export const feeders=roads.flatMap(({cuts,path},i)=>[0,1,2,3].map(j=>{
  const s=cuts[Math.floor(cuts.length*j/4)].start,p=path.at(s)
  const y=-394+j*12-i*4,x=controlX[i]+(j-1.5)*7
  const route:V3[]=[[x,-436,1180],[x,y,1142],[x,y,p.z+.9],[p.x,y,p.z+.9],[p.x,p.y-2,p.z]]
  const length=route.slice(1).reduce((v,p,j)=>v+distance(p,route[j]),0)
  return {id:'OF-'+path.id+(j+1),route,length,anchor:route.at(-1)!,p,s,path}
}))
export const wiring=new Map(feeders.map(f=>[f.id,{sku:'of-feed',anchor:f.anchor,route:f.route,turnout:false}]))
export const toStop=(s:number)=>mod(mountain-s,roads[0].path.length)
export const spanAt=(i:number,x:number)=>roads[i].path.at(roads[i].bridge+x-bridgeStart)
export const onBore=(p:number)=>p>rock[0]&&p<rock[1]
export function nearest(x:number,z:number){
  const [a,b]=roads.map(({path})=>path.project(x,z))
  const i=a.d<=b.d?0:1
  const {s,d}=i?b:a
  return {s,d,i}
}
