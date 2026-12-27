import {Path,PI,deg,line,curve,mod,clamp,type Section,type Profile,type Bilingual} from '../../core/geometry.ts'
import type {Circuit} from '../../core/types.ts'

// All dimensions are in model mm. A section is an alignment element cut from
// flexible Code 80 rail, never a stretched piece of sectional track.
export const flex='2500',stick=29.5*25.4
export const width=3048,depth=1524
const straight=(length:number,name:string)=>line(flex,length,name)
const bend=(r:number,a:number,name:string)=>curve(flex,r,a,name)
const distance=(p:Path,part:string,t=0)=>{const q=p.named(part);return q.s+t*q.length}
const rail=(id:string,x:number,z:number,sections:Section[])=>new Path(id,{x,y:0,z,a:0},sections)

// East and west each contain one and a half turns. The lower curve is set
// farther out than the upper one, revealing both trains and the rising ledge.
// The two inward S-bends of the high crossing frame the arch over the ravine.
export const west=-102,east=910,highR=361,midR=421,lowR=443,highZ=158
export const highBack=highZ-2*highR,midZ=highBack+2*midR,lowBack=midZ-2*lowR
const radius=410,angle=24
export const archX=west+2*radius*Math.sin(angle*deg)
export const archEnd=east+west-archX
export const archZ=highZ-2*radius*(1-Math.cos(angle*deg))
const climb=rail('A',west,highZ,[
  bend(radius,-angle,'pinehead'),bend(radius,angle,'pinefoot'),
  straight(archEnd-archX,'iron'),
  bend(radius,angle,'forest'),bend(radius,-angle,'clifftop'),
  bend(highR,-58,'balcony'),bend(highR,-65,'east1'),bend(highR,-57,'east2'),
  bend(midR,-64,'east3'),bend(midR,-55,'east4'),bend(midR,-61,'ledge'),
  bend(lowR,-100,'lowerEast'),bend(lowR,-80,'east5'),
  straight(197,'east6'),straight(east-west-394,'gallery'),straight(197,'west1'),
  bend(lowR,-48,'west2'),bend(lowR,-60,'lowerWest'),bend(lowR,-72,'spruce'),
  bend(midR,-58,'millwheel'),bend(midR,-60,'west3'),bend(midR,-62,'west4'),
  bend(highR,-48,'west5'),bend(highR,-47,'scree'),bend(highR,-85,'timber')
])
const crest=distance(climb,'iron',.5),trough=distance(climb,'gallery',.5)
const topLevel=(archEnd-archX)*.5,footLevel=294
const turn=PI*(lowR+midR+highR)
const helicalLength=trough-crest
const half=climb.length*.5
if(Math.abs(half-helicalLength)>1e-5||Math.abs(half-(crest+turn+(east-west)*.5))>1e-4)throw Error('Helix symmetry')

// Integrate a trapezoid in grade, with parabolic summit and toe easements.
// The summit, platform and lap seam are C1, even when travelling in reverse.
export function hill(p:Path,summit:number,low:number,slope:number,plateau:number,valley:number,ramp:number):Profile{
  const half=p.length/2,run=half-plateau-valley,peak=low+slope*(run-ramp)
  if(run<=2*ramp)throw Error('Vertical curves overlap')
  return (s:number)=>{
    const t=mod(s-summit+half,p.length)-half
    const d=clamp(Math.abs(t)-plateau,0,run)
    const m=slope*Math.min(1,d/ramp,(run-d)/ramp)
    const drop=d<ramp?.5*slope*d*d/ramp:slope*(d-ramp*.5)
    const height=d>run-ramp?low+.5*slope*(run-d)**2/ramp:peak-drop
    return {height,slope:-Math.sign(t)*m}
  }
}
climb.grade(hill(climb,crest,68,.027,topLevel,footLevel,205))

// The upper line has its own summit and grade reversal, independent of A.
// The last arc runs out of a masonry portal onto the stone viaduct.
export const ew=526,ee=951,ez=-14,R=324
// Published footprint of the KATO 23-245A. X is along increasing s at
// Belvedere. The existing platform edge and the base meet at one datum.
export const chaletStop={along:79.5,width:181,depth:78,edge:15.925}
// The footprint includes an uncovered platform. Model the two roofs
// separately for both the joinery and the moving camera's sight lines.
export const hallRoof={x:12.3,z:-4,w:119,d:40,eave:5.39,h:33.14,rise:13.77}
export const cafeRoof={x:-68.11,z:-3,w:35.14,d:41.48,h:19.41}
const crown=rail('B',ew,ez,[
  straight(ee-ew,'crown'),bend(R,-89,'ridge'),bend(R,-91,'shoulder'),
  straight(ee-ew,'belvedere'),bend(R,-77,'chapel'),bend(R,-66,'needle'),bend(R,-37,'stone')
])
crown.grade(hill(crown,distance(crown,'belvedere',.5),286,.026,197,75,174))

// Parallel curves on the low-level pair share centres, not radii. The two
// reverse bends run at constant track spacing through the waist of the table.
export const lowX=1040,lowZ=615,rear=-480,edgeR=392,neck=630,kneeR=390,knee=36,spacing=50
export const kneeX=neck-2*kneeR*Math.sin(knee*deg),waist=lowZ-2*kneeR*(1-Math.cos(knee*deg))
export function lowLine(id:string,w:number){
  const R=edgeR-w,t=kneeR-w,u=kneeR+w
  const flank=lowZ-rear-2*edgeR
  return rail(id,-lowX,lowZ-w,[
    straight(lowX-neck,'platz'),bend(t,-knee,'garden'),bend(u,knee,'ravine'),
    straight(2*kneeX,'trestle'),bend(u,knee,'woods'),bend(t,-knee,'pines'),
    straight(lowX-neck,'south'),bend(R,-90,'approach'),
    straight(54,'lip'),straight(flank-54,'tubing'),bend(R,-90,'arc'),
    straight(877,'underEast'),straight(717,'underWest'),straight(486,'meadow'),
    bend(R,-90,'west'),straight(flank,'wall'),bend(R,-90,'warren')
  ])
}
const down=lowLine('C',0),up=lowLine('D',spacing)
const route=(path:Path,name:Bilingual,color:string,speed:number,stop:string,title:Bilingual,length:number,
  covers:[string,string][]):Circuit=>({
    id:path.id,name,color,path,speed,stop:{s:distance(path,stop,.5),length,title},
    tunnel:covers.map(([a,b])=>[distance(path,a),distance(path,b)]),
    crossings:[],tunnelFollow:true
  })
export const circuits=[
  route(climb,['螺旋登山線','Helix line'],'#aa432c',56,'gallery',['岩廊站','Felsgalerie'],564,
    [['east1','ledge'],['east5','lowerWest'],['west3','scree']]),
  route(crown,['鐘堡高線','Castle line'],'#8a6216',38,'belvedere',['眺望台站','Belvedere'],391,[['chapel','stone']]),
  route(down,['山谷外線','Outer valley'],'#226384',67,'platz',['鷹谷站','Falkental'],404,[['tubing','meadow']]),
  route(up,['山谷內線','Inner valley'],'#276b45',76,'platz',['鷹谷站','Falkental'],404,[['tubing','meadow']])
]

// The diagram and the working signal masts share one list. Stations
// and portals remain visible on the profile even on a hidden turn.
const sites=[
  [0,209,1,-1],[0,1281,-1,-1],[0,3156,-1,1],[0,4126,1,-1],[0,6374,-1,-1],[0,7599,1,1],[0,9021,1,-1],
  [1,368,1,-1],[1,1128,-1,1],[1,1421,-1,1],[1,1811,1,1],
  [2,-32,-1,1],[2,440,1,1],[2,2727,1,1],[2,5461,-1,-1],
  [3,-32,-1,-1],[3,440,1,-1],[3,2610,1,-1],[3,5326,-1,-1]
]
sites.forEach(([i,s,dir,side],n)=>{
  const c=circuits[i]
  ;(c.signals??=[]).push({s,dir,side,id:c.id+(n+1)})
})

export type Span={id:string,route:Circuit,from:number,to:number,style:'wood'|'iron'|'stone'|'lattice'}
const bridge=(which:number,start:string,end:string,style:Span['style'],id:string,begin=0,finish=1):Span=>{
  const route=circuits[which],p=route.path
  return {route,id,from:distance(p,start,begin),to:distance(p,end,finish),style}
}
export const spans:Span[]=[
  bridge(0,'timber','timber','wood','Westbogen'),
  bridge(0,'iron','iron','iron','Falkenschlucht'),
  bridge(1,'stone','stone','stone','Kapellenbogen'),
  bridge(1,'crown','crown','stone','Kronenbrücke',0,.69),
  bridge(2,'trestle','trestle','wood','Talbach I'),
  bridge(3,'trestle','trestle','wood','Talbach II'),
  bridge(2,'warren','warren','lattice','Mühlbach I',.19,.72),
  bridge(3,'warren','warren','lattice','Mühlbach II',.19,.72)
]
// The two short approach girders also cross lower-level track, beyond
// the ends of the level iron section.
spans[1].from-=43
spans[1].to+=43
for(const {route,from,to,style} of spans)for(const p of route.path.pieces){
  if(p.s<to&&p.s+p.length>from){
    p.deck=[Math.max(from-p.s,0),Math.min(to-p.s,p.length)]
    p.deckType=style==='iron'||style==='lattice'?'steel':style
  }
}

export const tunnels=circuits.flatMap(route=>route.tunnel.flatMap(([a,b],i)=>
  [{route,s:a,sign:1 as const,i},{route,s:b,sign:-1 as const,i}]))
export const portalId=(i:number)=>'Portal-'+(i+1)
export const portalNames=['Sonnenfels','Felsgalerie','Westgrat','Kapelle','Talberg I','Talberg II']
export const at=(line:number,name:string,fraction=.5)=>distance(circuits[line].path,name,fraction)
export const platformLimits=[at(0,'gallery',0),at(0,'gallery',1)]
export function vaultFlare(c:Circuit,s:number){
  return c.id==='A'?clamp(Math.min(s-platformLimits[0]+22,platformLimits[1]-s+22)/19):0
}
export const elevation=(p:Path,s:number)=>p.at(s).y
// Integrated cut length. A small saw and joining allowance is listed
// separately. The horizontal straight and circular geometry never changes.
export function installed(p:Path,from=0,to=p.length){
  const n=Math.ceil((to-from)/4),ds=(to-from)/n
  let length=0
  for(let i=0;i<n;i++)length+=ds/Math.cos(p.at(from+(i+.5)*ds).incline??0)
  return length
}
