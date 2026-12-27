import {strict as assert} from 'node:assert'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFile} from 'node:fs/promises'
import {bodyAt,bodyPoint} from '../src/core/operation.ts'
import {diff,mod} from '../src/core/geometry.ts'
import {room} from '../src/rooms/02/room.ts'
import {coveredRuns,highWire,runs} from '../src/rooms/02/wireplan.ts'

// Match each wire chord in travel order, including both ends of each
// covered segment. A descending curve need not match its ascending neighbour
// in a top view, so the contact height is measured at the strip itself.
export function wireSpans(line){
  const arc=[]
  const add=(a,b,covered)=>{
    const [x,y,z]=a.contact
    const length=mod(b.s-a.s,line.path.length)
    const [vx,vy,vz]=b.contact.map((p,j)=>p-a.contact[j])
    arc.push({a,b,covered,start:a.s,length,x,y,z,vx,vy,vz})
  }
  for(const run of runs){
    const list=run.flatMap(p=>p.arms.filter(q=>q.line===line))
    for(let i=1;i<list.length;i++)add(list[i-1],list[i],false)
  }
  for(const run of coveredRuns)if(run[0].line===line)
    for(let i=1;i<run.length;i++)add(run[i-1],run[i],true)
  arc.sort((a,b)=>a.start-b.start)
  for(let i=0;i<arc.length;i++)assert.equal(arc[i].b,arc[(i+1)%arc.length].a,'Gap at '+arc[i].b.s)
  assert(Math.abs(arc.reduce((v,s)=>v+s.length,0)-line.path.length)<1e-6)
  return arc
}

function collectors(m){
  if(!m.vehicles)return [{
    pivot:m.pivot,points:m.id==='383'?[48.02]:[34.02,-46.02],half:4.28,shoe:.67
  }]
  const result=new Map()
  for(const {pivot,pantos:points,shell} of m.vehicles){
    if(!points.length)continue
    const narrow=shell==='bernina'||shell==='croc'
    const group={pivot,points,half:narrow?4.04:4.28,shoe:narrow?.55:.67}
    result.set(JSON.stringify(group),group)
  }
  return [...result.values()]
}

export function surveyWire(step=1){
  const report={}
  for(const route of room.circuits){
    const {path}=route,arc=wireSpans(route)
    const row=report[route.id]={spans:arc.length,outdoor:arc.filter(q=>!q.covered).length,
      maxSpan:0,wireOffset:0,wireRise:0,contactLength:0,stock:{}}
    const index=new Int32Array(Math.ceil(path.length))
    for(const [i,{start,length,x,y,z,vx,vy,vz}] of arc.entries()){
      row.maxSpan=Math.max(row.maxSpan,length)
      row.contactLength+=Math.hypot(vx,vy,vz)
      for(let s=start;s<start+length;s+=step){
        const q=path.at(s),u=(s-start)/length
        const side=(z+vz*u-q.z)*Math.cos(q.a)-(x+vx*u-q.x)*Math.sin(q.a)
        row.wireOffset=Math.max(row.wireOffset,Math.abs(side))
        row.wireRise=Math.max(row.wireRise,Math.abs(y+vy*u-q.y-highWire))
      }
      for(let s=Math.ceil(start);s<start+length;s++)index[Math.floor(mod(s,path.length))]=i
    }
    for(const stock of room.stock)for(const {pivot,points,half,shoe} of collectors(stock)){
      const result=row.stock[stock.id]??={side:Infinity,vertical:Infinity,missed:0,intersections:0}
      for(const orientation of [-1,1]){
        const t={route,stock,orientation,onSpur:false}
        for(let s=0;s<path.length;s+=step){
          const body=bodyAt(t,s,stock.lengths[0],pivot)
          const h=stock.tilt?.shoe??33.74
          const origin=bodyPoint(body,0,h)
          const [sx,sy,sz]=bodyPoint(body,0,h,1).map((q,i)=>q-origin[i])
          for(const base of points)for(const n of [-1,1]){
            const offset=base+n*shoe,[px,py,pz]=bodyPoint(body,offset,h)
            const along=mod(s+offset*orientation,path.length)
            const idx=index[Math.floor(along)]
            let seen=false
            for(const d of [0,-1,1]){
              const {start,length,x,y,z,vx,vy,vz}=arc[(idx+d+arc.length)%arc.length]
              if(Math.abs(diff(along-start-length/2,path.length))>length/2+7)continue
              const det=vx*sz-vz*sx
              const u=((px-x)*sz-(pz-z)*sx)/det
              if(u<-.00001||u>1.00001)continue
              const lateral=((px-x)*vz-(pz-z)*vx)/det
              // Include wire radius and a conservative 0.23 mm strip radius,
              // allowing for model roof variations and bank on the 383.
              const vertical=y+vy*u-py-lateral*sy-.085-.23
              if(half-Math.abs(lateral)<result.side){
                result.side=half-Math.abs(lateral)
                result.tightest={s,orientation,offset}
              }
              result.vertical=Math.min(result.vertical,vertical)
              result.intersections++
              seen=true
              break
            }
            if(!seen)result.missed++
          }
        }
      }
    }
  }
  return report
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const report=surveyWire()
  if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(report,null,2)+'\n')
  const measurements=Object.entries(report).map(([id,q])=>{
    const groups=Object.values(q.stock)
    return {id,spans:q.spans,offset:q.wireOffset,rise:q.wireRise,side:Math.min(...groups.map(g=>g.side)),
      vertical:Math.min(...groups.map(g=>g.vertical)),missed:groups.reduce((n,c)=>n+c.missed,0)}
  })
  console.table(measurements)
  for(const {id,side,vertical,missed} of measurements){
    assert.equal(missed,0,id+' openings')
    assert(side>0&&vertical>0,id+' clearance')
  }
}
