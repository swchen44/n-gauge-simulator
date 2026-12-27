import * as T from 'three'
import {writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {Catalog,Shop} from '../src/render/workshop.ts'
import {Passenger} from '../src/core/passenger.ts'
import {cabinSpace} from '../src/rooms/01/boarding.ts'
import {castings} from '../src/rooms/02/castings.ts'
import {rolling} from '../src/rooms/02/rolling.ts'
import {swiss} from '../src/rooms/02/stock.ts'

// Build the actual car, including the seats, fittings and human figures.
// The print atlas does not change dimensions so we can skip its canvas.
function build(stock,index){
  const catalog={codes:new Map(),available:[],items:[],add:Catalog.prototype.add,letters:{request:()=>[0,0,1,1]}}
  const paint=()=>new T.MeshBasicMaterial()
  const g=new Shop(catalog,{wire:paint(),solid:paint(),glass:paint(),detail:{value:1}},new T.Group(),0)
  g.motion=1
  rolling.paint(g,stock,index,{front:[],back:[]},[])
  return g.finish()
}
const gap=(a,b,c,d)=>Math.max(a-d,c-b,0)
const round=n=>+n.toFixed(4)
const coords=p=>p.toArray().map(round)
const step=.025

// Sweep the continuous seat-to-aisle cross section. Each strip spans the
// union of its two ends. X narrows towards the window, and Y can descend
// under the basket. Enclose the jump to the full aisle in a separate box.
function corridor(m,i){
  const seat={...m.vehicles[i].seat,car:i},room=cabinSpace(m,seat)
  const eye=new Passenger(seat,room,1),out=[]
  const {minX,maxX,halfWidth,aisle,row}=room
  for(const side of [-1,1]){
    const add=(l,r,low,high)=>{
      eye.z=side*l;eye.lift=100
      const top=eye.y
      eye.z=side*r;eye.lift=-100
      // The aisle can descend into a low-floor boarding area. Include
      // the entire range of heights even on both transition ramps.
      const lowest=eye.y-(l===0&&room.well?room.well.drop:0)
      out.push({x0:low,x1:high,y0:lowest,y1:top,z0:side>0?l:-r,z1:side>0?r:-l})
    }
    add(0,aisle,minX,maxX)
    for(let z=aisle;z<halfWidth;z+=step){
      const f=(halfWidth-z)/(halfWidth-aisle)
      add(z,Math.min(halfWidth,z+step),seat.x-f*row.back,seat.x+f*row.ahead)
    }
  }
  return out
}

export function cabinSurvey(tolerance=.52,includeDesks=false){
  castings()
  const list=[]
  for(const stock of swiss)for(const [i,v] of stock.vehicles.entries())if(v.seat||includeDesks&&v.desk){
    const body=build(stock,i),boxes=v.seat?corridor(stock,i):[]
    let clearance=Infinity
    const near=[],x=new T.Matrix4(),box=new T.Box3(),p=new T.Vector3()
    let count=0
    for(const mesh of body.children){
      const pos=mesh.geometry.attributes.position,idx=mesh.geometry.index
      const n=mesh.isInstancedMesh?mesh.count:(idx?.count??pos.count)/3
      for(let k=0;k<n;k++){
        box.makeEmpty()
        if(mesh.isInstancedMesh){
          mesh.getMatrixAt(k,x)
          for(let j=0;j<pos.count;j++)box.expandByPoint(p.fromBufferAttribute(pos,j).applyMatrix4(x))
        }else for(let j=3*k;j<3*k+3;j++)box.expandByPoint(p.fromBufferAttribute(pos,idx?idx.getX(j):j))
        const a=box.min,b=box.max
        count++
        if(includeDesks&&v.desk)
          clearance=Math.min(clearance,box.distanceToPoint(p.fromArray(v.desk)))
        if(a.y>21||b.y<14)continue
        let dist=1
        for(const {x0,x1,y0,y1,z0,z1} of boxes){
          const dx=gap(a.x,b.x,x0,x1),dy=gap(a.y,b.y,y0,y1),dz=gap(a.z,b.z,z0,z1)
          dist=Math.min(dist,dx*dx+dy*dy+dz*dz)
        }
        if(dist<1)near.push({mesh:mesh.name,k,mm:round(Math.sqrt(dist)),min:coords(a),max:coords(b)})
      }
    }
    const sorted=near.sort((a,b)=>a.mm-b.mm)
    const hits=sorted.filter(b=>b.mm<tolerance)
    const desk=Number.isFinite(clearance)?round(clearance):undefined
    list.push({car:v.code,checked:count,boxes:boxes.length,minimum:boxes.length?sorted[0]?.mm??1:undefined,desk,
      hits:hits.length+Number(clearance<tolerance),worst:sorted.slice(0,Math.max(4,hits.length))})
  }
  return list
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  const rows=cabinSurvey(.52,true)
  console.table(rows.map(({worst,...q})=>({...q,tight:worst[0]?.mesh})))
  if(process.argv[2])await writeFile(process.argv[2],JSON.stringify(rows,null,2)+'\n')
  if(rows.some(q=>q.hits))process.exitCode=1
}
