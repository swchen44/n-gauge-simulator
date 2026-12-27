import {diff,mod,offset,type Pose,type V3} from '../../core/geometry.ts'
import type {Circuit} from '../../core/types.ts'
import {circuits} from './tracks.ts'
import {spanAt} from './relief.ts'

export const highWire=35.17,carrier=42.18
export type Cantilever={line:Circuit,s:number,contact:V3,upper:V3,stagger:number}
export type Pole={pose:Pose,z:number,base:number,deck:boolean,portal:boolean,arms:Cantilever[]}

function contact(line:Circuit,s:number,n:number):Cantilever{
  const q=line.path,r=q.at(s)
  const curvature=diff(q.at(s+18).a-q.at(s-18).a)
  // Bias outwards to compensate for each chord cutting inside a curve.
  const stagger=Math.abs(curvature)>.01?-Math.sign(curvature)*(Math.abs(curvature)<.067?.81:1.32):n%2?.37:-.37
  return {line,s,contact:offset(r,0,highWire,stagger),upper:offset(r,0,carrier,stagger),stagger}
}

// The paired C/D centrelines share support stations, including the two
// reverse curves. Matching by section FRACTION keeps each arm perpendicular.
export function wireRuns(c:Circuit):Pole[][]{
  const {path:p,tunnel}=c,double=c.id==='C'
  if(c.id==='D')return []
  return tunnel.map(([,exit],k)=>{
    const end=tunnel[(k+1)%tunnel.length][0]+(k+1===tunnel.length?p.length:0)
    const chain=[exit]
    for(const lap of [0,p.length])for(const [i,q] of p.pieces.entries()){
      const a=q.s+lap,b=a+q.length
      if(b<=exit+.001||a>=end-.001)continue
      if(double&&i===0){
        chain.push(...[95,221,329,410].map(s=>s+lap))
        continue
      }
      const length=double?Math.max(q.length,circuits[3].path.pieces[i].length):q.length
      const n=Math.ceil(length/(q.radius?88:173))
      for(let j=1;j<=n;j++)chain.push(a+q.length*j/n)
    }
    return chain.map((s,n)=>{
      const t=mod(s,p.length)
      const pose=p.at(t),portal=n===0||n===chain.length-1
      const deck=spanAt(c,t)>=-3.4
      const arms=[contact(c,t,n)]
      if(double){
        const i=p.pieces.findIndex(q=>t<q.s+q.length-1e-6)
        const k=i<0?0:i,q=p.pieces[k],r=circuits[3].path.pieces[k]
        arms.push(contact(circuits[3],i<0?0:r.s+(t-q.s)*r.length/q.length,n))
      }
      const platform=double&&t>11&&t<399
      const z=double?-25:c.id==='B'&&pose.z<-649?20.1:-20.1
      return {pose,arms,portal,deck,z,base:platform?3.65:deck?-4.14:-7.28}
    })
  })
}
export const runs=circuits.flatMap(wireRuns)

// In a bore the messenger gives way to insulated roof hangers. Share the
// two end fittings with the exposed wire so no gaps appear at a portal.
const anchors=runs.flatMap(r=>r.filter(p=>p.portal).flatMap(p=>p.arms))
export const coveredRuns=circuits.flatMap(c=>c.tunnel.map(([start,end])=>{
  const joint=(s:number)=>{
    const a=anchors.find(p=>p.line===c&&Math.abs(diff(p.s-s,c.path.length))<.001)
    if(!a)throw Error('Missing wire anchor '+c.id+' at '+s)
    return a
  }
  const n=Math.ceil((end-start)/73)
  return [joint(start),...Array.from({length:n-1},(_,i)=>contact(c,start+(end-start)*(i+1)/n,i)),joint(end)]
}))
