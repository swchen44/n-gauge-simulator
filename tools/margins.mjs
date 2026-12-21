import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {room} from '../src/rooms/01/room.ts'
import {lengthOf} from '../src/core/operation.ts'
import {hatches} from '../src/rooms/01/bench.ts'
import {bufferAllowance} from '../src/render/trackbed.ts'

// Independent geometric cross-check for adjacent trains and aisle-side
// access. Sample both centrelines every mm or less, including every joint.
// A continuous closest pair may be up to 0.5 mm from each sample.
const target=process.argv[2]||'docs/evidence/margins.json'
const step=1, extra=.5
const W=room.table[0]/2,D=room.table[2]/2
const data={unit:'mm',step,extraPerBody:extra,tracks:{},pairs:[],stations:[],sidings:[]}
function index(points,axis=0){
  if(!points.length)return
  const by=axis?'x':'z'
  points.sort((a,b)=>a[by]-b[by])
  const n=points.length>>1
  return {point:points[n],by,l:index(points.slice(0,n),1-axis),r:index(points.slice(n+1),1-axis)}
}
function closest(node,p,rec){
  if(!node)return
  const q=node.point
  const dd=(p.x-q.x)**2+(p.z-q.z)**2
  if(dd<rec.best){rec.best=dd;rec.left=p;rec.right=q}
  const dx=p[node.by]-q[node.by]
  closest(dx<0?node.l:node.r,p,rec)
  if(dx*dx<rec.best)closest(dx<0?node.r:node.l,p,rec)
}
const between=(u,v)=>{
  const rec={best:Infinity}
  for(const p of u.samples)closest(v.tree,p,rec)
  const spacing=Math.sqrt(rec.best)
  const margin=spacing-step-u.radius-v.radius
  assert(margin>0,u.name+' beside '+v.name)
  return {names:[u.name,v.name],spacing,radiusSum:u.radius+v.radius,margin,
    offsetY:Math.abs(rec.left.y-rec.right.y),at:[rec.left,rec.right]}
}
const runs=[]
for(const c of room.circuits){
  for(const path of [c.path,c.siding?.path].filter(Boolean)){
    const samples=path.samples(step)
    const clearance=Math.min(...samples.map(p=>Math.min(W-Math.abs(p.x),D-Math.abs(p.z))))
    const access=Math.min(...samples.map(p=>Math.min(...hatches.map(h=>
      Math.hypot(Math.max(0,Math.abs(p.x-h.x)-h.w/2),Math.max(0,Math.abs(p.z-h.z)-h.d/2))))))
    // Highest half-width on any curve is at least as large as either
    // straight body half width. Include centre and end throw and tilt.
    let max=0,which
    const radiusUsed=Number.isFinite(path.minR)?path.minR:1e6
    for(const m of room.stock){
      if(!path.loop&&lengthOf(m)+102>path.length)continue
      for(const [car,pitch] of m.lengths.entries()){
        const v=m.vehicles?.[car]
        const half=(v?.width??m.width)*.5+.51
        const pivot=v?.pivot??m.pivot
        // Large planning allowance based on sagitta, with no deduction
        // for the distance to the pivot. The separate triangle sweep
        // measures the actual projections through reverse curves.
        const throwMid=radiusUsed-Math.sqrt(radiusUsed**2-(pivot*.5)**2)
        const corner=pitch*.5-2.8
        const end=radiusUsed-Math.sqrt(radiusUsed**2-corner**2)
        const lift=m.tilt?Math.tan(m.tilt.maxDegrees*Math.PI/180)*(24.87-m.tilt.axis):0
        const bound=Math.max(end,throwMid)+half+lift
        if(bound>max){max=bound;which=m.id}
      }
    }
    const radius=max+extra
    const residual=clearance-step/2-radius
    const reserve=path.loop?undefined:Math.min(W-Math.abs(path.end.x+Math.cos(path.end.a)*bufferAllowance),
      D-Math.abs(path.end.z+Math.sin(path.end.a)*bufferAllowance))-12.5
    assert(residual>0&&access>50&&(reserve===undefined||reserve>0))
    data.tracks[path.id]={samples:samples.length,minAxisEdge:clearance,minAxisToHatch:access,
      radius,limiting:which,edgeReserve:residual,bufferReserve:reserve}
    runs.push({circuit:c.id,name:path.id,radius,samples,tree:index(samples.slice())})
  }
  const stops=room.stock.filter(m=>lengthOf(m)+12<=c.stop.length).map(m=>m.id)
  data.stations.push({name:c.id,platform:c.stop.length,fits:stops.length,through:room.stock.filter(m=>!stops.includes(m.id)).map(m=>m.id)})
  if(c.siding)data.sidings.push({name:c.id,permittedLength:c.siding.path.length-102,
    rejected:room.stock.filter(m=>lengthOf(m)+102>c.siding.path.length).map(m=>m.id)})
}
for(let i=0;i<runs.length;i++)for(let j=i+1;j<runs.length;j++)
  if(runs[i].circuit!==runs[j].circuit)data.pairs.push(between(runs[i],runs[j]))
const text=JSON.stringify(data,(k,v)=>typeof v==='number'?+v.toFixed(5):v,2)+'\n'
await writeFile(target,text)
console.table(data.pairs.map(p=>({pair:p.names.join(' / '),mm:p.spacing,Y:p.offsetY,margin:p.margin})))
console.log(data.stations,data.sidings)
