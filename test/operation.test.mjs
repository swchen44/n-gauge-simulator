import test from 'node:test'
import assert from 'node:assert/strict'
import { Railway, cars, bodyPoint, carPin, pinInset, lengthOf } from '../src/core/operation.ts'
import { room } from '../src/rooms/01/room.ts'
import { diff } from '../src/core/geometry.ts'

test('complete independent circuits, fixed-length elements and margins',()=>{
  for(const c of room.circuits) {
    const p=c.path
    assert.ok(p.gap<1e-6)
    assert.ok(Math.abs(diff(p.end.a-p.start.a))<1e-8)
    for(const x of [p,c.siding?.path].filter(Boolean)) {
      for(const a of x.samples(1)){
        assert.ok(Math.abs(a.x)<2480 && Math.abs(a.z)<1230)
      }
      assert.ok(x.pieces.every(s=>s.sku))
    }
  }
})
test('place, restrict, park, swap and reverse',()=>{
  const r=new Railway(room)
  assert.equal(r.place('B','383'),'occupied')
  assert.equal(r.place('A','313',1,true),'moving')
  assert.equal(r.place('C','383'),'tooShort')
  assert.equal(r.place('C','383',-1,false,true),undefined)
  assert.equal(r.reverse(r.trains.get('A')),'moving')
  r.throttle(0,r.trains.get('A'));r.tick(2)
  const s=r.trains.get('A').s
  assert.equal(r.place('A','313',-1,true),undefined)
  assert.equal(r.active.s,s)
  assert.equal(r.reverse(),undefined)
  assert.equal(r.active.dir,1)
  assert.equal(lengthOf(r.active.stock),270)
})
test('multi-circuit automatic station calls and continuous running',()=>{
  const r=new Railway(room)
  r.place('C','313');r.cruise()
  const seen=new Set()
  for(let i=0;i<3600;i++) {
    r.tick(.1)
    for(const t of r.trains.values())if(t.hold>0 && t.laps){
      assert.ok(Math.abs(t.s-t.route.stop.s)<.001)
      seen.add(t.route.id)
    }
  }
  for(const t of r.trains.values())assert.ok(t.laps>=2)
  assert.equal(seen.size,3)
})
test('both switches lock, enter, wait, back out, restore and release',()=>{
  const r=new Railway(room)
  for(const id of ['A','B']){
    const t=r.trains.get(id),j=t.route.siding
    t.s=j.joint
    assert.equal(r.toggle(id),'locked')
    t.s-=j.sign*700
    assert.equal(r.toggle(id),undefined)
    let buffer=false,locked=false
    for(let n=0;n<1200;n++){
      r.tick(.05)
      if(t.onSpur){
        locked=r.locked(id)
        if(t.lastStop==='buffer' && t.hold>0){
          buffer=true
          const gap=j.path.length-(t.s-j.joint)*j.sign-lengthOf(t.stock)/2
          assert.ok(gap>=54.99 && gap<=55.01)
        }
      }else if(buffer)break
    }
    assert.ok(buffer && locked && !t.onSpur && !r.points.get(id))
  }
})
test('articulated bogies and couplers, both directions, every route',()=>{
  const r=new Railway(room)
  for(const c of room.circuits)for(const m of room.stock)for(const dir of [-1,1]){
    const t=r.make(c.id,m.id,dir)
    for(t.s=0;t.s<c.path.length;t.s+=6){
      const set=cars(t)
      for(const [i,car] of set.entries()){
        const [a,b]=car.bogies
        assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-(m.vehicles?.[i].pivot??m.pivot))<.0001)
        if(i>0){
          const prev=set[i-1]
          const p=carPin(prev,-1), q=carPin(car,1)
          assert.ok(Math.abs(Math.hypot(p[0]-q[0],p[2]-q[2])-2*pinInset)<.001)
          const a=prev.pose.a+.5*diff(car.pose.a-prev.pose.a)
          for(const side of [-1,1]){
            for(const y of m.tilt?[5.8,24.87]:[0]){
              const u=bodyPoint(prev,-prev.length/2+2.8,y,side*(m.vehicles?.[i-1].width??m.width)/2)
              const v=bodyPoint(car,car.length/2-2.8,y,side*(m.vehicles?.[i].width??m.width)/2)
              assert.ok((u[0]-v[0])*Math.cos(a)+(u[2]-v[2])*Math.sin(a)>.15,m.id+' '+c.id+' '+i+' at '+t.s)
            }
          }
        }
      }
    }
  }
})
