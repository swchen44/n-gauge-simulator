import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Spherical,Vector3} from 'three'
import {tablePitch,tableReach} from '../src/render/table-view.ts'
import {room} from '../src/rooms/03/room.ts'

const {PI}=Math
const [width,height,depth]=room.table
const corners=[]
for(const x of [-width/2-24,width/2+24])for(const z of [-depth/2-24,depth/2+24])
  for(const y of [-275,906])corners.push(new Vector3(x,y,z))

test('Pulling back can frame the entire mountain from a station or corner, even after rolling the tabletop around',()=>{
  for(const aspect of [4/3,16/9,844/390]){
    const c=new PerspectiveCamera(28,aspect,.2,11000)
    for(const aim of [new Vector3(),new Vector3(-1325,21,815),new Vector3(1809,726,-975),new Vector3(-2520,1426,1520)]){
      for(const phi of [.0001,.6,1.2,PI/2])for(let j=0;j<24;j++){
        const arm=new Vector3().setFromSpherical(new Spherical(211,phi,j*PI/12))
        c.position.copy(arm).add(aim);c.lookAt(aim)
        const range=tableReach(c,aim,width,depth)
        assert(range>=7660&&Number.isFinite(range))
        c.position.copy(arm.setLength(range)).add(aim)
        c.far=range+7400
        c.updateProjectionMatrix();c.updateMatrixWorld()
        for(const p of corners){
          const q=p.clone().project(c)
          assert(Math.max(Math.abs(q.x),Math.abs(q.y))<.881&&q.z<1&&q.z>0)
        }
      }
    }
  }
})

test('Vertical orbit keeps the heading and distance at both limits, even after repeated input',()=>{
  const floor=-height+55
  for(const centre of [-770,20,315,716])for(const r of [16,215,725,7980,18720]){
    const angles=new Spherical(r,1,1.07),v=new Vector3()
    for(let j=0;j<1000;j++){
      angles.phi=tablePitch(angles.phi+(j<500?-.064:.064),angles.radius,centre,floor)
      v.setFromSpherical(angles)
      assert(v.y+centre>=floor-1e-6)
      if(j===499)assert(angles.phi>0&&angles.phi<.0002)
      angles.setFromVector3(v)
      assert(Math.abs(angles.theta-1.07)<1e-6&&Math.abs(angles.radius-r)<1e-5)
    }
  }
})

test('The two Alishan overview keys see the whole scenic deck on wide and narrow landscape screens',()=>{
  assert.deepEqual(room.shortcuts.slice(4),['all','top'])
  for(const shot of room.shots.filter(s=>s.id==='all'||s.id==='top')){
    for(const aspect of [4/3,16/9,844/390]){
      const tangent=Math.tan(shot.fov*PI/360)*Math.max(1,shot.frameAspect/aspect)
      const c=new PerspectiveCamera(360/PI*Math.atan(tangent),aspect,.25,15000)
      c.position.set(...shot.eye);c.lookAt(...shot.target);c.updateMatrixWorld()
      for(const p of corners){
        const q=p.clone().project(c)
        assert(Math.max(Math.abs(q.x),Math.abs(q.y))<.93,shot.id+' at '+aspect+' '+q.toArray())
      }
    }
  }
})
