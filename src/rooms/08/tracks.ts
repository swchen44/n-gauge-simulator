import {Path,line,curve,mod,deg,type V3} from '../../core/geometry.ts'
import type {Circuit,Traffic} from '../../core/types.ts'

// The Tha Chin divides two electrically and physically independent return loops.
// Positive Z faces the viewer. Station chainages always refer to the train centre.
export const width=4600,depth=1880,sku='SL-300F',blank=914
export const west=-1790,east=200,front=548,back=-650,rad=338
export const river=[638,913] as const
export const marketStart=-1116,marketEnd=-456,marketPitch=24,marketCount=27
export const marketX=(i:number)=>marketStart+18+i*marketPitch
export const marketS=(i:number)=>marketX(i)-west
export const mae=-1480-west,gateX=-1157
export const crossS=gateX-west
export const dockZ=-51
export const colorA='#af302b',colorB='#167978'
export const bridgeLeft=-115,bridgeRight=75,canalX=-20
const l=(d:number)=>line(sku,d)
function district(isCity:boolean){
  const name=isCity?'B':'A',x=isCity?1280:west,z=isCity?525:front,r=isCity?280:rad
  const run=(isCity?1870:east)-x,side=z-(isCity?-660:back)-2*r
  const turn=()=>curve(sku,r,-90)
  // An S-curve follows the edge of the pans, with a straight between
  // opposing bends long enough to carry a complete railcar.
  const angle=17,rr=498,gap=145
  const sweep=2*rr*Math.sin(angle*deg)+gap*Math.cos(angle*deg)
  const bend=(dir:number)=>curve(sku,rr,angle*dir)
  const north=isCity?[l(run)]:[l(362),bend(-1),l(gap),bend(1),l(run-724-sweep*2),bend(1),l(gap),bend(-1),l(362)]
  const path=new Path(name,{x,y:0,z,a:0},[l(run),turn(),l(side),turn(),...north,turn(),l(side),turn()])
  const s=isCity?run/2:mae
  const pier=isCity?path.pieces.at(-2)!.s+dockZ-(-660+r):path.pieces[2].s+z-r-dockZ
  const rear=path.pieces[4].s
  const route:Circuit={id:name,path,name:isCity?['B 馬哈猜線','B · Maha Chai']:['A 美功線','A · Mae Klong'],
    color:isCity?colorB:colorA,speed:isCity?44:48,tunnel:[],crossings:isCity?[]:[crossS],
    stop:{s,length:510,title:isCity?['翁威揚','Wongwian Yai']:['美功','Mae Klong']},
    otherStops:[{s:pier,length:486,title:isCity?['馬哈猜','Maha Chai']:['班廉','Ban Laem']}],
    slowSections:isCity?undefined:[{from:crossS-30,to:marketEnd-west+18,speed:16}]}
  // Divide each alignment into 914 mm stock lengths. A cut may span an
  // arc and a tangent. Keep joints clear of bridges and the street crossing.
  // The first and last cuts on A share one blank. Shifting this seam
  // keeps both canal bridges clear without wasting a fourteenth length.
  const n=Math.ceil(path.length/blank)
  const joints=isCity?Array.from({length:n+1},(_,i)=>i*path.length/n):
    [0,...Array.from({length:n},(_,i)=>350+i*path.length/n),path.length]
  const cuts=joints.slice(0,-1).map((start,i)=>{
    const end=joints[i+1]
    const outer=path.pieces.reduce((v,p)=>{
      const d=Math.max(0,Math.min(p.s+p.length,end)-Math.max(p.s,start))
      return v+d*(p.radius?1+4.775/p.radius:1)
    },0)
    const id='MK-'+name+'-'+String(i+1).padStart(2,'0')
    if(outer+1>blank)throw Error(id+' exceeds a 914 mm rail')
    return {path,id,start,end,outer,stockNo:0,remnant:0}
  })
  route.railCuts=cuts.map(({start,id})=>({start,id}))
  return {path,route,cuts,pier,rear,run,r,x,z,side}
}
export const roads=[district(false),district(true)],circuits=roads.map(d=>d.route)
export const [a,b]=roads
export const cuts=roads.flatMap(d=>d.cuts)
const blanks:number[]=[]
for(const c of cuts){
  const need=c.outer+1
  let i=blanks.findIndex(remaining=>remaining>=need)
  if(i<0)i=blanks.push(blank)-1
  c.stockNo=i+1
  c.remnant=blanks[i]-=need
}
export const allowance=cuts.reduce((v,c)=>v+c.outer+1-(c.end-c.start),0)
export const total=cuts.reduce((v,c)=>v+c.end-c.start,0)
export const starter:Traffic[]=[
  {stock:'NKF',circuit:'A',center:456,dir:1,speed:15,hold:0},
  {stock:'TACHIN',circuit:'B',center:mod(b.pier+530,b.path.length),dir:-1,speed:35,hold:0}
]
export const controllers=[-685,-485]
export const feeders=roads.flatMap(({path,cuts},i)=>[0,1,2].map(k=>{
  const cut=cuts[Math.floor(k*cuts.length/3)],p=path.at(cut.start)
  const y=-226+11*k+4*i,x=controllers[i]+(k-1)*6
  const route:V3[]=[[x,-289,880],[x,y,852],[x,y,p.z+4.5],[p.x,y,p.z+4.5],[p.x,-2,p.z+4.5]]
  const length=route.slice(1).reduce((s,q,j)=>s+Math.hypot(q[0]-route[j][0],q[1]-route[j][1],q[2]-route[j][2]),0)
  return {id:'MK-F'+path.id+(k+1),route,length,anchor:route.at(-1)!,p,cut}
}))
export const wiring=new Map(feeders.map(f=>[f.id,{sku:'mk-feed',anchor:f.anchor,route:f.route,turnout:false}]))
