import {diff,mod,type Pose} from '../../core/geometry.ts'
import {bedWidth} from './risers.ts'
import {frames} from './trestles.ts'
import {spanLimits} from './bridgeplan.ts'
import {installed} from './tracks.ts'
import {cuts} from './cuts.ts'
import {feeds} from './wiring.ts'

export const margin=3
const stations=[...frames,...spanLimits]
type Limit=Pick<typeof stations[number],'id'|'line'|'s'>
export const limits:Map<string,Limit>=new Map(stations.map(q=>[q.id,q]))

// Every strip is bounded by a bridge and/or a crosshead. Keep the
// chainages unwrapped along the piece, even across the circuit origin.
export function portion(id:string,a:string,b:string){
  const first=limits.get(a),last=limits.get(b)
  if(!first||!last||first.line!==last.line)throw Error('Invalid roadbed '+a+' '+b)
  const {line}=first,{path:p}=line,L=p.length
  const start=mod(first.s,L),span=mod(last.s-first.s,L),end=start+span
  const station=(s:number)=>diff(s-start-span/2,L)+span/2
  const near=frames.filter(r=>r.line===line&&Math.abs(diff(r.s-start-span/2,L))<=span/2+1e-6)
    .sort((u,v)=>station(u.s)-station(v.s))
  const above=cuts.filter(c=>c.line===line.id&&Math.abs(diff(c.mid-start-span/2,L))<(c.span+span)/2-1e-6)
    .sort((u,v)=>station(u.mid)-station(v.mid))
  const taps=above.filter(c=>feeds.has(c.id)&&station(c.start)>0&&station(c.start)<span)
  const length=installed(p,start,end)
  const obstacles=[...near.map(f=>station(f.s)),...taps.map(t=>station(t.start)),0,span]
  // Make the stamp readable from below, between crossheads and feeds.
  let stamp=span/2
  for(let i=0;i<span/2;i++){
    const u=span/2+Math.ceil(i/2)*(i%2?-2:2)
    if(obstacles.every(v=>Math.abs(u-v)>26)){stamp=u;break}
  }
  return {id,a,b,line,start,end,span,length,near,above,taps,station,stamp}
}
export type Portion=ReturnType<typeof portion>

// Approximate the development of a graded strip. Keep the plan tangent
// but integrate the extra length due to the incline along it. The two
// shoulders stay 15 mm from the centreline. Twisted bends need a test fit.
export function flatten({line:{path:p},start,span,near,station,taps}:Portion){
  const count=Math.ceil(span/3.5),ds=span/count
  const marks=[
    ...near.map(q=>({id:q.id,u:station(q.s),skew:q.yaw-q.rail.a})),
    ...taps.map(q=>({id:'W-'+q.id,u:station(q.start),skew:0}))
  ]
  let dx=0,dz=0
  const samples:Pose[]=[]
  const develop=(u:number,d:number)=>{
    const h=p.at(start+u+d/2),extra=d*(1/Math.cos(h.incline??0)-1)
    return {x:dx+extra*Math.cos(h.a),z:dz+extra*Math.sin(h.a)}
  }
  for(let i=0;i<=count;i++){
    const q=p.at(start+i*ds)
    samples.push({...q,x:q.x+dx,z:q.z+dz})
    if(i<count){
      const next=develop(i*ds,ds)
      dx=next.x;dz=next.z
    }
  }
  const origin=samples[0],last=samples[count],angle=Math.atan2(last.z-origin.z,last.x-origin.x)
  const c=Math.cos(angle),s=Math.sin(angle)
  const rotate=(q:Pose)=>{
    const x=q.x-origin.x,z=q.z-origin.z
    return {x:x*c+z*s,z:z*c-x*s,a:diff(q.a-angle)}
  }
  const aligned=samples.map(rotate),half=bedWidth/2
  const shift=({x,z,a}:typeof aligned[number],d:number)=>({x:x-Math.sin(a)*d,z:z+Math.cos(a)*d,a})
  const rim=[...aligned.map(q=>shift(q,-half)),...aligned.slice().reverse().map(q=>shift(q,half))]
  const xs=rim.map(q=>q.x),zs=rim.map(q=>q.z),x0=Math.min(...xs),z0=Math.min(...zs)
  const width=Math.ceil(Math.max(...xs)-x0-1e-7)+2*margin
  const height=Math.ceil(Math.max(...zs)-z0-1e-7)+2*margin
  const tx=(width-Math.max(...xs)-x0)/2,tz=(height-Math.max(...zs)-z0)/2
  const move=(q:typeof aligned[number])=>({x:q.x+tx,z:q.z+tz,a:q.a})
  const spots=marks.map(({id,u,skew})=>{
    const i=Math.max(0,Math.min(count-1,Math.floor(u/ds)))
    const before=p.at(start+i*ds),r=samples[i],q=p.at(start+u)
    const h=p.at(start+(i*ds+u)/2),extra=(u-i*ds)*(1/Math.cos(h.incline??0)-1)
    const x=q.x+(r.x-before.x)+extra*Math.cos(h.a),z=q.z+(r.z-before.z)+extra*Math.sin(h.a)
    return {id,skew,...move(rotate({...q,x,z}))}
  })
  return {width,height,rim:rim.map(move),axis:aligned.map(move),spots}
}
