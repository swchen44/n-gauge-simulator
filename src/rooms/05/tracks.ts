import { Path, line, curve, type V3 } from '../../core/geometry.ts'
import type { Circuit, Stop } from '../../core/types.ts'

// The review drawing is dimensioned from the back left, with the London
// pavement at zero. The renderer and parts grid use a centred rail datum.
export const width=5000, depth=2200, railLevel=64
export const world=(x:number,y:number,z:number):V3=>[x-width/2,y-railLevel,z-depth/2]
export const front=540, rear=-945, half=1975, radius=450, straight=2*half, side=585
export const chain=(x:number)=>x-525
export const london=chain(1135), academy=chain(4020), mast=chain(3130)
export const tunnel:[number,number]=[chain(3250),chain(3520)]
export const street=2105
export const railSKU='SL-300F', stockLength=914

// Both tracks share their tangent points and curve centres. Measure both
// chainages eastwards from the same datum, and run B westwards (dir -1).
export const spacing=36, outerRadius=radius+spacing
export const trackZ=front+depth/2, centreZ=trackZ+spacing/2
export const shed:[number,number]=[chain(620),chain(1660)]
function loop(id:string,offset:number){
  const turn=()=>curve(railSKU,radius+offset,-90)
  return new Path(id,{x:-half,y:0,z:front+offset,a:0},[
    line(railSKU,straight),turn(),line(railSKU,side),turn(),
    line(railSKU,straight),turn(),line(railSKU,side),turn()
  ])
}
const pathA=loop('A',0),pathB=loop('B',spacing)
const londonStop:Stop={s:london,length:950,title:['鐘庭總站','London Bellcourt']}
export const schoolStop:Stop={s:academy,length:800,title:['星潮學院站','Tidemere College']}

// One junction lies on a Thames pier (X 2774). On the return viaduct,
// feed A3 through the middle pier and B3 through the next one to the east.
function sections(path:Path,pier:number,tail:number[]){
  const rearFeed=path.length/2+half+width/2-pier
  const seams=[0,430,1340,chain(2774),3136,4020,4910,5800,6690,rearFeed,...tail]
  const power=[430,3136,rearFeed,tail[2]]
  const feeds=power.map((s,i)=>({id:'F-'+path.id+(i+1),path,s,at:path.at(s)}))
  return {path,seams,feeds}
}
const loops=[sections(pathA,2840,[8460,9320,10180,11040]),sections(pathB,2950,[8497,9407,10314,11221])]
export const feeders=loops.flatMap(q=>q.feeds)
export const feedAt=(path:Path,s:number)=>feeders.find(f=>f.path===path&&f.s===s)
export const roads=[410,445].map((z,i)=>new Path('D'+(i+1),{x:-1822,y:0,z,a:0},[line(railSKU,924)],false))
export type Cut={id:string,blank:number,path:Path,start:number,end:number,outer:number}
// One actually cut rail may span several alignment primitives. Reserve
// extra length for the outer head on a curve. Two offcuts complete the
// display roads without requiring two extra lengths.
function cut(p:Path,i:number,start:number,end:number,blank:number):Cut{
  let arc=0
  for(const q of p.pieces)if(q.radius)
    arc+=Math.max(0,Math.min(end,q.s+q.length)-Math.max(start,q.s))/q.radius
  return {id:p.id+'-'+String(i+1).padStart(2,'0'),blank,path:p,start,end,outer:end-start+4.775*arc}
}
// Each line uses 14 blanks. Reuse the 474 mm remnants of the two
// first lengths on D1/D2 and split the last blank into 2 × 450 mm.
const blanksPerLoop=loops[0].seams.length
export const cuts=[
  ...loops.flatMap(({path,seams},j)=>seams.map((s,i)=>
    cut(path,i,s,seams[i+1]??path.length,j*blanksPerLoop+i+1))),
  ...roads.flatMap((r,i)=>[cut(r,0,0,450,2*blanksPerLoop+1),cut(r,1,450,r.length,i*blanksPerLoop+1)])
]
export const boards=Array.from({length:2*blanksPerLoop+1},(_,i)=>{
  const list=cuts.filter(c=>c.blank===i+1)
  const used=list.reduce((n,c)=>n+c.outer+1,0) // 1 mm cutting allowance per installed piece
  if(used>stockLength)throw Error('Rail stock too short '+(i+1))
  return {id:i+1,list,used,remaining:stockLength-used}
})
export const circuits:Circuit[]=loops.map(({path},i)=>{
  const id=path.id,dir=i?-1:1
  return {
    id,path,name:i?['湖畔外環線','Lakeside outer loop']:['鐘庭內環線','Bellcourt inner loop'],
    color:i?'#9b382e':'#156552',speed:i?54:62,
    stop:londonStop,otherStops:[schoolStop],
    railCuts:cuts.filter(c=>c.path===path).map(({start,id})=>({start,id})),
    tunnel:[tunnel],tunnelFollow:true,shed,crossings:[],
    // On the westbound road, keep the arm close to the portal. The
    // tracking camera is already over the track when it reaches B2.
    signals:[{s:chain(i?650:1658),dir,side:-dir,id:id+'1'},{s:chain(i?3549:3602),dir,side:-dir,id:id+'2'}]
  }
})
export const railTotal=cuts.reduce((sum,c)=>sum+c.end-c.start,0)
export const trim=boards.reduce((sum,b)=>sum+b.used,0)-railTotal
export const gateCentre=(length:number,carCentre:number)=>mast-length/2+carCentre
