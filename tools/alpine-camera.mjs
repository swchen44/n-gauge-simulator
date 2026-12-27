import {strict as assert} from 'node:assert'
import {openBrowser,save} from './browser.mjs'
import {Railway,cars} from '../src/core/operation.ts'
import {follow} from '../src/core/chase.ts'
import {room} from '../src/rooms/02/room.ts'
import {Canopy,heightGrid} from '../src/rooms/02/sight.ts'

// Read the actual rendered room's obstacle grid, including all roofs and
// trees planted by the builder. Replaying in Node avoids frame-rate or
// timer dependence while sweeping both directions at constant chainage.
async function readGrid(){
  const run=await openBrowser(1120,700)
  try{
    await run.go('freeze&clean&room=02&quality=balanced')
    const values=await run.page.evaluate(({nx,nz,x0,z0,step})=>{
      const grid=[]
      for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)grid.push(window.game.stage.obstacle(x0+i*step,z0+j*step))
      return grid
    },heightGrid)
    assert.deepEqual(run.errors,[])
    const {nx,nz,step,x0,z0}=heightGrid
    assert.equal(values.length,nx*nz)
    assert(Math.max(...values)>600)
    const grid=new Canopy()
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)grid.ground(x0+i*step,values[j*nx+i],z0+j*step)
    return grid.height
  }finally{await run.browser.close()}
}

const round=n=>+n.toFixed(3)
const height=await readGrid(),rail=new Railway(room)
const report={spacing:2,leadExclusion:14,checked:0,interior:0,maxStep:0,lowest:Infinity,problems:[],runs:[]}
for(const [line,t] of rail.trains)for(const side of [-1,1])for(const dir of [1,-1])for(const radius of [97,255,520,943.5]){
  t.dir=dir
  const end=t.orientation*dir
  const scan={line,side,dir,radius,lowest:Infinity,location:0,maxStep:0}
  const n=Math.ceil(t.route.path.length/report.spacing)
  let last
  for(let i=0;i<=n;i++){
    t.s=i*t.route.path.length/n
    const car=cars(t).at(end===1?0:-1)
    const {eye,aim,inside}=follow(t,car,end,side,radius,.68,.43,height)
    report.checked++
    if(last)scan.maxStep=Math.max(scan.maxStep,Math.hypot(...eye.map((v,j)=>v-last[j])))
    last=eye
    // The height map deliberately represents the lid over each tunnel.
    // A lens fully in its passage has a separate three-dimensional test.
    if(inside===1){report.interior++;continue}
    const [x,y,z]=aim,dx=eye[0]-x,dy=eye[1]-y,dz=eye[2]-z
    const length=Math.hypot(dx,dy,dz),steps=Math.ceil(length/2)
    for(let j=Math.ceil(steps*report.leadExclusion/length);j<=steps;j++){
      const f=j/steps,margin=y+f*dy-height(x+f*dx,z+f*dz)
      if(margin<scan.lowest){scan.lowest=margin;scan.location=round(t.s)}
    }
  }
  scan.lowest=round(scan.lowest);scan.maxStep=round(scan.maxStep)
  if(scan.lowest<0||scan.maxStep>12)report.problems.push(scan)
  report.maxStep=Math.max(report.maxStep,scan.maxStep)
  report.lowest=Math.min(report.lowest,scan.lowest)
  report.runs.push(scan)
}
await save(process.argv[2]||'.work/alpine-camera.json',report)
const {checked,interior,lowest,maxStep,problems}=report
console.log({checked,interior,lowest,maxStep,problems})
assert.equal(problems.length,0)
