import test from 'node:test'
import assert from 'node:assert/strict'
import { Railway, cars, lengthOf, spurD } from '../src/core/operation.ts'
import { diff,offset } from '../src/core/geometry.ts'
import { room } from '../src/rooms/01/room.ts'
import {sleepers,bufferAllowance} from '../src/render/trackbed.ts'

test('shortened sleepers at modular joints and buffer footprints remain on the table',()=>{
  const seen=new Set()
  for(const c of room.circuits)for(const p of [c.path,c.siding?.path].filter(Boolean)) {
    for(const sec of p.pieces){
      const {centre,count}=sleepers(sec)
      assert.ok(centre(0)>0&&centre(count-1)<sec.length)
      const n={'20-000':50,'20-010':38,'20-020':26,'20-040':13}[sec.sku]
      if(n){assert.equal(n,count);seen.add(n)}
    }
    if(!p.loop){
      assert.equal(p.pieces.at(-1).length,62)
      for(const dz of [-12.5,12.5]){
        const [x,,z]=offset(p.end,bufferAllowance,0,dz)
        assert.ok(Math.abs(x)<2500&&Math.abs(z)<1250)
      }
    }
  }
  assert.equal(seen.size,4)
})

test('all 31 formations on both sidings, full and half speed, actual leading extremity and automatic release',()=>{
  let runs=0,refusals=0
  for(const c of room.circuits.filter(s=>s.siding))for(const m of room.stock)for(const throttle of [60,120]){
    const r=new Railway(room),j=c.siding,id=c.id
    r.trains.clear()
    const half=lengthOf(m)/2
    assert.equal(r.place(id,m.id,j.sign,false,true,j.joint-j.sign*(half+230)),undefined)
    const t=r.active
    if(j.path.length<2*half+102){
      assert.equal(r.toggle(id),'buffer')
      assert.equal(r.points.get(id),false)
      refusals++
      continue
    }
    const name=id+'/'+m.id+' @ '+throttle
    r.throttle(throttle)
    t.v=t.requested
    assert.equal(r.toggle(id),undefined)
    let occupied=false,stopped=false
    for(let k=0;k<2200;k++){
      r.tick(.05)
      if(!t.onSpur){
        if(stopped)break
        continue
      }
      occupied=true
      assert.equal(r.toggle(id),'locked',name)
      if(!stopped&&t.v===0){
        assert.equal(t.lastStop,'buffer',name)
        assert.ok(Math.abs(j.path.length-spurD(t)-half-55)<.001,name)
        const lead=cars(t)[0],tip=offset(lead.pose,lead.length/2)
        const gap=(j.path.end.x-tip[0])*Math.cos(j.path.end.a)+(j.path.end.z-tip[2])*Math.sin(j.path.end.a)
        assert.ok(gap>54&&gap<56,name+' gap '+gap)
        r.cruise()
        assert.equal(t.dir,-j.sign)
        stopped=true
      }
    }
    assert.ok(occupied&&stopped&&!t.onSpur&&!r.points.get(id),name)
    const x=diff(t.s-j.joint,c.path.length)*j.sign
    assert.ok(x<-(half+34),name)
    runs++
  }
  assert.deepEqual({runs,refusals},{runs:118,refusals:6})
})
