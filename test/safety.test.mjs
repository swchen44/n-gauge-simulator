import test from 'node:test'
import assert from 'node:assert/strict'
import { Railway, lengthOf } from '../src/core/operation.ts'
import { room } from '../src/rooms/01/room.ts'
import { diff,mod } from '../src/core/geometry.ts'

test('crossing prewarning, overlapping tail clearance, stop and release',()=>{
  const r=new Railway(room)
  assert.equal(r.crossings.length,1)
  const f=r.crossings[0]
  assert.equal(f.tracks.length,2)
  for(const t of r.trains.values()){
    t.v=t.requested=t.route.speed
    t.auto=false;t.hold=0
    const q=t.route.crossings[0]
    t.s=mod(q-t.dir*(lengthOf(t.stock)*.5+(t.dir===1?870:510)),t.route.path.length)
  }
  r.tick(.3)
  assert.ok(f.alarm && f.gate===0)
  let passes=0,both=false,justB=false
  for(let i=0;i<750;i++){
    r.tick(.02)
    const covered=[]
    for(const t of r.trains.values()){
      const a=Math.abs(diff(t.route.crossings[0]-t.s,t.route.path.length))<lengthOf(t.stock)*.5+19
      if(a){
        passes++
        covered.push(t.route.id)
        assert.ok(f.alarm)
        assert.equal(f.gate,1)
      }
    }
    if(covered.length>1)both=true
    if(covered.join('')==='B')justB=true
  }
  assert.ok(passes>100 && both && justB)
  assert.equal(f.gate,0)
  assert.ok(!f.alarm)
  const a=r.active
  a.s=a.route.crossings[0];a.v=a.requested=0
  r.tick(3)
  assert.ok(f.alarm && f.gate===1)
  r.remove()
  r.tick(2)
  assert.equal(f.gate,0)
})
test('three-aspect block indication respects direction and restored points',()=>{
  const r=new Railway(room),t=r.active,c=t.route
  const check=s=>r.aspect(c,s,t.dir)
  assert.equal(r.aspect(c,t.s+200,-t.dir),'red')
  assert.equal(check(t.s),'red')
  assert.equal(check(t.s+lengthOf(t.stock)/2+680),'yellow')
  assert.equal(check(t.s-816),'green')
  assert.equal(r.toggle('A'),undefined)
  assert.equal(check(c.siding.joint+681),'yellow')
  assert.equal(r.toggle('A'),undefined)
  assert.equal(check(c.siding.joint+681),'green')
})

test('drop, re-fit and start over the crossing in either direction, including paused operation',()=>{
  for(const direction of [-1,1])for(const distance of [-150,-10,0,40,77,92,131,250,610,980]){
    const r=new Railway(room),f=r.crossings[0]
    r.trains.clear()
    const s=r.route('A').crossings[0],pos=s-direction*(135+distance)
    r.paused=true
    assert.equal(r.place('A','313',direction,false,false,pos),undefined)
    if(distance<70)assert.ok(f.alarm&&f.gate===1)
    if(distance>250)assert.ok(!f.alarm&&f.gate===0)
    if(distance===131){
      assert.equal(r.place('A','383',direction,true),undefined)
      assert.ok(f.alarm&&f.gate===1)
    }
    r.throttle(120)
    r.paused=false
    const t=r.active
    for(let k=0;k<960;k++){
      r.tick(1/60)
      if(Math.abs(diff(s-t.s,t.route.path.length))<=lengthOf(t.stock)*.5+24)assert.equal(f.gate,1)
    }
    assert.ok(!f.alarm&&f.gate===0)
  }
})
test('putting a parked train away preserves the other active controller',()=>{
  const r=new Railway(room)
  r.place('C','313',1)
  assert.equal(r.remove('B'),undefined)
  assert.equal(r.selected,'C')
})
