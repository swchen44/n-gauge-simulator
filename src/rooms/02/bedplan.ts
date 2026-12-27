import {diff,mod,type Path} from '../../core/geometry.ts'
import {spanLimits} from './bridgeplan.ts'
import {bedWidth,panelStock} from './risers.ts'
import {frames} from './trestles.ts'
import {circuits} from './tracks.ts'
import {cuts} from './cuts.ts'
import {portion,flatten,margin} from './roadbed.ts'

// Offline cutting plan. The score prices the offcuts of a bend against
// an extra joint. Only straight crossheads can support a square join.
// Keep joints staggered from the flex track joints, including feeds.
function blankArea(p:Path,a:number,b:number){
  const first=p.at(a),last=p.at(b),l=Math.hypot(last.x-first.x,last.z-first.z)
  const c=(last.x-first.x)/l,s=(last.z-first.z)/l
  let top=0,bottom=0
  const n=Math.ceil((b-a)/24)
  for(let k=1;k<n;k++){
    const q=p.at(a+(b-a)*k/n),z=(q.z-first.z)*c-(q.x-first.x)*s
    top=Math.min(z,top);bottom=Math.max(z,bottom)
  }
  return (l+margin*2)*(bottom-top+bedWidth+2*margin)
}

export function design(){
  const pieces=circuits.flatMap(line=>{
    let serial=0
    const p=line.path,L=p.length
    const edges=spanLimits.filter(q=>q.line===line)
    return edges.filter(q=>q.sign<0).sort((a,b)=>mod(a.s,L)-mod(b.s,L)).flatMap(prev=>{
      const s=mod(prev.s,L),after=(v:number)=>s+mod(v-s,L)
      const next=edges.filter(q=>q.sign>0).sort((a,b)=>after(a.s)-after(b.s))[0]
      const t=after(next.s)
      const possible=frames.filter(r=>r.line===line&&r.rail.a===r.yaw&&after(r.s)<t
        &&!cuts.some(q=>q.line===line.id&&Math.abs(diff(q.start-r.s,L))<35))
      const points=[{id:prev.id,u:s},...possible.map(f=>({id:f.id,u:after(f.s)})).sort((a,b)=>a.u-b.u),{id:next.id,u:t}]
      const cost=[0],back=[-1]
      for(let j=1;j<points.length;j++){
        cost[j]=Infinity
        for(let i=j-1;i>=0;i--){
          const a=points[i].u,b=points[j].u
          if(b-a>790)break
          if(b-a<200||!Number.isFinite(cost[i]))continue
          const score=cost[i]+blankArea(p,a,b)+14000
          if(score<cost[j]){cost[j]=score;back[j]=i}
        }
      }
      const chain:string[][]=[]
      for(let j=points.length-1;j>0;j=back[j]){
        const i=back[j]
        if(i===undefined)throw Error('No supported joints over '+prev.id)
        chain.unshift([points[i].id,points[j].id])
      }
      return chain.map(([a,b])=>{
        const id='L-'+line.id+String(++serial).padStart(2,'0')
        const {width,height}=flatten(portion(id,a,b))
        return {id,a,b,width,height,x:0,z:0}
      })
    })
  })
  // All long axes run with the long edge of the sheet. Leave 10 mm
  // at the outside and 3 mm for a saw between the rectangular blanks.
  const trim=10,gap=3
  const rows:{top:number,x:number}[]=[]
  let y=trim
  for(const q of [...pieces].sort((a,b)=>b.height-a.height||b.width-a.width)){
    let row=rows.find(r=>r.x+q.width<=panelStock.width-trim)
    if(!row){
      row={top:y,x:trim}
      rows.push(row);y+=q.height+gap
    }
    q.x=row.x;q.z=row.top
    row.x+=q.width+gap
  }
  if(y-gap>panelStock.height-trim)throw Error('Sheet height exceeded at '+y+' mm')
  return Object.fromEntries(pieces.map(({id,...q})=>[id,q]))
}
