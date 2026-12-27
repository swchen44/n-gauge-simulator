// Separating axes of two sawn sections. Use the full section, including
// corners eased in the renderer. Geometry and cut positions are in mm.
import {timberBridges} from '../src/rooms/02/carpentry.ts'
import {section} from '../src/rooms/02/timber.ts'

function solid(t,b){
  const {width,thickness,x,y,z,end}=section(t,b)
  const w=width/2,h=thickness/2,points=[],edges=[],axes=[y,z]
  for(const side of [false,true]){
    const face=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>end(side,u,v))
    const u=face[1].clone().sub(face[0]).normalize()
    const v=face[3].clone().sub(face[0]).normalize()
    points.push(...face)
    edges.push(u,v)
    axes.push(u.clone().cross(v).normalize())
  }
  edges.push(x)
  const bounds=['x','y','z'].map(k=>[Math.min(...points.map(p=>p[k])),Math.max(...points.map(p=>p[k]))])
  return {points,edges,axes,bounds,t}
}

function separation(a,b,limit){
  for(let i=0;i<3;i++){
    const [min,max]=a.bounds[i],[lo,hi]=b.bounds[i]
    if(min-hi>limit||lo-max>limit)return Infinity
  }
  let largest=-Infinity
  const over=d=>{
    let amin=Infinity,bmin=Infinity,amax=-Infinity,bmax=-Infinity
    for(const p of a.points){const v=p.dot(d);amin=Math.min(amin,v);amax=Math.max(amax,v)}
    for(const p of b.points){const v=p.dot(d);bmin=Math.min(bmin,v);bmax=Math.max(bmax,v)}
    largest=Math.max(largest,amin-bmax,bmin-amax)
    return largest>limit
  }
  for(const axis of a.axes)if(over(axis))return Infinity
  for(const axis of b.axes)if(over(axis))return Infinity
  for(const u of a.edges)for(const v of b.edges){
    const d=u.clone().cross(v)
    if(d.lengthSq()>1e-15&&over(d.normalize()))return Infinity
  }
  return largest
}

export function joints(){
  const parts=timberBridges.flatMap(b=>b.members.map(t=>solid(t,b)))
  const pairs=[],byID=new Map(parts.map(q=>[q.t.id,[]]))
  for(let j=0;j<parts.length;j++)for(let i=0;i<j;i++){
    const p=parts[i],q=parts[j],gap=separation(p,q,.251)
    if(gap===Infinity)continue
    byID.get(p.t.id).push({t:q.t,gap})
    byID.get(q.t.id).push({t:p.t,gap})
    pairs.push({a:p.t,b:q.t,gap})
  }
  return {parts,pairs,byID}
}
if(import.meta.main){
  const {pairs,byID}=joints()
  for(const [k,g] of Object.entries(Object.groupBy(pairs,t=>[t.a.use,t.b.use].sort().join('/')))){
    const {a,b,gap}=g.sort((p,q)=>p.gap-q.gap)[0]
    console.log(k,g.length,g.filter(q=>q.gap<-.05).length,Math.round(gap*1000)/1000,a.id,b.id)
  }
  const free=[...byID].filter(([,g])=>!g.some(t=>t.gap<=.075))
  console.log('unsupported',free.length,free.slice(0,8).map(t=>t[0]))
}
