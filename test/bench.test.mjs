import test from 'node:test'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/01/room.ts'
import {lids} from '../src/rooms/01/tracks.ts'
import {harness} from '../src/rooms/01/wiring.ts'
import {controllers,packZ,packY,tray,hatches,bents,cradles} from '../src/rooms/01/bench.ts'

const [w,,d]=room.table
test('bench frame, service openings, tunnel reach and under-table controller footprints',()=>{
  const [rw,,rd]=room.room
  assert.equal(w*d,12_500_000)
  assert.equal((rw-w)/2,550)
  assert.equal((rd-d)/2,550)
  assert.ok(tray.z+tray.d/2<=d/2)
  for(const [i,x] of controllers.entries()){
    assert.ok(Math.abs(x-tray.x)+(i===2?69:93)<tray.w/2)
    assert.ok(Math.abs(packZ-tray.z)+62.5<tray.d/2)
    assert.ok(packY+74<-258)
    if(i)assert.ok(x-controllers[i-1]>=162)
  }
  for(const c of room.circuits){
    for(const [a,b] of c.tunnel){
      for(let s=a;s<=b;s+=1)assert.ok(w/2-c.path.at(s).x<510)
    }
    for(const path of [c.path,c.siding?.path].filter(Boolean))for(const {x,z} of path.samples(3)){
      for(const h of hatches){
        assert.ok(Math.max(Math.abs(x-h.x)-h.w/2,Math.abs(z-h.z)-h.d/2)>50)
      }
    }
  }
  for(const h of hatches){
    assert.ok(h.x-h.w/2>-1300,'keep the river clear')
    for(const x of bents)assert.ok(Math.abs(x-h.x)-h.w/2>63)
    for(const p of cradles){
      const dx=Math.abs(p.x-h.x)-h.w/2-(p.along?9:p.w/2+18)
      const dz=Math.abs(p.z-h.z)-h.d/2-(!p.along?9:p.w/2+18)
      assert.ok(dx>20.5||dz>31,'cradle on access lip')
    }
  }
})
test('eight low-voltage runs avoid hatches, legs, braces and tray, with slack and full-length extensions',()=>{
  const runs=harness(room)
  assert.equal(runs.length,8)
  const sums=[0,0]
  let samples=0
  for(const {id,turnout,path,run,lead,extensions} of runs){
    assert.ok(extensions*900+lead>=run*1.1)
    assert.ok((extensions-1)*900+lead<run*1.1)
    sums[Number(turnout)]+=extensions
    for(let i=1;i<path.length;i++){
      const p=path[i-1],q=path[i]
      const n=Math.max(1,Math.ceil(Math.hypot(...q.map((v,j)=>v-p[j]))))
      for(let k=0;k<=n;k++){
        const [x,y,z]=q.map((v,j)=>p[j]+(v-p[j])*k/n)
        samples++
        assert.ok(Math.abs(x)<w/2-5&&Math.abs(z)<d/2-5)
        for(const h of hatches)assert.ok(Math.max(Math.abs(x-h.x)-h.w/2,Math.abs(z-h.z)-h.d/2)>28,id+' hatch')
        for(const post of bents){
          const u=Math.abs(post-x),v=Math.abs(Math.abs(z)-1096)
          assert.ok(u>44||v>44,id+' leg')
          // Line of each diagonal is (y,z) = (-466,801) to (-236,1096)
          if(u<29&&y>=-466&&y<=-236)assert.ok(Math.abs((y+466)*295-(Math.abs(z)-801)*230)/374.07>38,id+' brace')
          assert.ok(y<-265||u>42||Math.abs(z)>1109,id+' cross member')
        }
        assert.ok(Math.abs(y+207)>57||Math.abs(Math.abs(z)-1096)>32,id+' longitudinal')
        assert.ok(Math.abs(y-tray.y)>16||Math.abs(z-tray.z)>tray.d/2||Math.abs(x-tray.x)>tray.w/2)
      }
    }
  }
  assert.ok(samples>20000)
  assert.deepEqual(sums,[17,6])
})

test('two mountain covers can lift separately while exposing all three tracks',()=>{
  const [main,upper]=lids
  assert.ok(main.left-upper.right>10)
  assert.ok(main.right<=2500-5)
  for(const c of room.circuits)for(const [a,b] of c.tunnel){
    const x=c.path.at(a).x
    const lid=c.id==='C'?upper:main
    assert.ok(x-40>=lid.left&&x+40<=lid.right)
    assert.ok(Math.abs(c.path.at(b).x-x)<1e-5)
    assert.ok(Math.abs(b-a-lid.span)<1e-5)
    assert.ok(Math.abs(c.path.at(a).z-lid.z0)<1e-5)
    assert.ok(Math.abs(c.path.at(b).z-lid.z1)<1e-5)
  }
  for(const h of hatches){
    // Two 41 mm runners, each projecting halfway into the opening.
    assert.ok(h.w-41>=459)
    assert.ok(h.d>550)
    assert.ok(h.x+h.w*.5<upper.left)
  }
})
