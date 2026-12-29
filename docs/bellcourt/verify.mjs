// Dimensional checks for the layout study, prior to choosing a chassis.
import assert from 'node:assert/strict'
import {plan as p,trainLength,length,leave,arrive,count,pitches,pose,vehicles} from './layout.js'
const {front,start}=p
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6)
assert.ok(p.rear+2*p.radius<p.front)
close(pose(0).x,start)
close(pose(length-.0000001).z,front)
const margins=[]
for(const [s,[a,b]] of [[leave,p.city],[arrive,p.school]]){
  close(s+start-trainLength-a,b-s-start)
  margins.push(Math.round(b-s-start))
  assert(margins.at(-1)>0)
  for(const c of vehicles(s))close(c.z,front)
}
let edge=Infinity,lateral=0,previous=pose(0)
const samples=Math.ceil(length)
for(let step=1;step<=samples;step++){
  const s=step*length/samples,path=pose(s)
  assert(Math.abs(Math.hypot(path.z-previous.z,path.x-previous.x)-length/samples)<1e-5)
  previous=path
  let along=0
  for(const [i,c] of vehicles(s).entries()){
    const cos=Math.cos(c.a),sin=Math.sin(c.a)
    // 22 mm full reference envelope including eaves and footboards.
    for(const x of [-pitches[i]*.5,0,pitches[i]*.5])for(const z of [-11,11]){
      const posX=c.x+x*cos+z*sin,posZ=c.z-x*sin+z*cos
      edge=Math.min(edge,posX,p.width-posX,posZ,p.depth-posZ)
      const ref=pose(s-along-.5*pitches[i]+x)
      lateral=Math.max(lateral,Math.hypot(posX-ref.x,posZ-ref.z))
    }
    along+=pitches[i]
  }
}
assert(edge>50)
assert(lateral<16)
assert(count*p.flex>=length&&(count-1)*p.flex<length)
console.log({length,trainLength,margins,samples,edge,lateral,count})

import * as T from 'three'
import {kit} from './workshop.js'
import {city} from './city.js'
import {train,permanentWay} from './railway.js'
import {riverside} from './riverside.js'
import {landscape,signal,hold,trip,position,end} from './scene.js'
close(end,trip(arrive))
close(vehicles(position(signal+hold*.5))[2].x,p.hub)
close(position(end),arrive)
const trainRoot=new T.Group()
train(trainRoot)(leave)
for(const [i,car] of trainRoot.children.entries()){
  const b=new T.Box3().setFromObject(car)
  assert(b.min.y>=p.rail-.001&&b.max.y<=p.rail+29)
  assert(b.min.z>=p.front-11&&b.max.z<=p.front+11)
  assert(b.max.x-b.min.x<=pitches[i]+.001)
}
// The centreline is the 450 mm offset of an inner rectangle. Compare
// each fixed mesh's world-axis bounds to that offset. This conservative
// envelope includes foliage and lamps and treats the entire box as solid.
function gap(lo,hi,a,b){
  return [Math.max(0,a-hi,lo-b),Math.max(0,a-lo,hi-b)]
}
let clear=Infinity,lane=Infinity,tested=0,archTop=Infinity
const issues=[]
for(const [part,make] of Object.entries({
  base:(root,g)=>landscape(g),track:(root,g)=>permanentWay(g),city,riverside
})){
  const site=new T.Group(),g=kit(site),bounds=new T.Box3(),m=new T.Matrix4()
  make(site,g)
  g.finish()
  site.updateMatrixWorld(true)
  site.traverse(mesh=>{
    if(!mesh.isInstancedMesh)return
    mesh.geometry.computeBoundingBox()
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      bounds.copy(mesh.geometry.boundingBox).applyMatrix4(m.premultiply(mesh.matrixWorld))
      const {min:a,max:b}=bounds
      tested++
      const issue=type=>{
        if(issues.length<12)issues.push([part,type,mesh.geometry.type,...[...a,...b].map(x=>Math.round(x*10)/10)])
      }
      if(b.y<=p.rail+.001||a.y>=p.rail+30){
        // Ground and objects above the rolling stock need no track test.
      }else{
        const [x0,x1]=gap(a.x,b.x,p.start,p.end)
        const [z0,z1]=gap(a.z,b.z,p.rear+p.radius,p.front-p.radius)
        const d=Math.max(0,Math.hypot(x0,z0)-p.radius,p.radius-Math.hypot(x1,z1))
        clear=Math.min(clear,d)
        if(d<14)issue('track')
      }
      if(a.z<1970&&b.z>1240&&b.y>1.85){
        const d=Math.max(0,p.street-b.x,a.x-p.street)
        if(a.y<14){
          lane=Math.min(lane,d)
          if(d<1.8)issue('walker')
        }
        if(d<=.1&&b.z>1619&&a.z<1661)archTop=Math.min(archTop,a.y-1.11)
      }
      if(part!=='base'&&(a.x<0||b.x>p.width||a.z<0||b.z>p.depth))issue('edge')
    }
  })
}
console.log({tested,clear,lane,archTop})
assert.deepEqual(issues,[])
assert(archTop>44&&archTop<46)
assert(lane>=1.8&&clear>lateral)
