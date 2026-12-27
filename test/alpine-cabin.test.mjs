import test from 'node:test'
import assert from 'node:assert/strict'
import {saloonNear} from '../src/core/passenger.ts'
import {swiss} from '../src/rooms/02/stock.ts'
import {cabinSurvey} from '../tools/alpine-cabin.mjs'
import {berninaBow,berninaWindows,trailerWindows} from '../src/rooms/02/bernina-plan.ts'
import {collector,well} from '../src/rooms/02/abe-plan.ts'

test('The full walkable cross section of each Swiss car clears fittings, riders, tables and racks',()=>{
  const rows=cabinSurvey()
  assert.equal(rows.length,swiss.flatMap(s=>s.vehicles.filter(v=>v.seat)).length)
  for(const r of rows){
    assert(r.checked>1500&&r.boxes>350)
    assert.equal(r.hits,0,JSON.stringify(r))
    assert(r.minimum>=.52)
  }
})

test('All four cab positions keep room for turning with the observer lens',()=>{
  const desks=cabinSurvey(.52,true).filter(r=>r.desk!=null)
  assert.equal(desks.length,4)
  for(const q of desks)assert(q.desk>.52,JSON.stringify(q))
})

test('The two generations of Bernina units have distinct collectors and clear window rows',()=>{
  const [motor,trailer]=swiss.find(s=>s.id==='BB30').vehicles
  assert.deepEqual(motor.pantos,[berninaBow])
  assert.equal(trailerWindows.length,8)
  for(const side of [-1,1])for(const v of [motor,trailer]){
    const panes=v===motor?berninaWindows(side):trailerWindows
    assert(panes.some(p=>p.x===v.seat.x&&p.w>6.5))
    for(let j=1;j<panes.length;j++){
      const a=panes[j-1],b=panes[j]
      assert(b.x-a.x>(a.w+b.w)/2+.48)
    }
  }
  const unit=swiss.find(s=>s.id==='ALLEGRA').vehicles
  assert.deepEqual(unit.flatMap(v=>v.pantos),[...collector])
  assert.deepEqual(unit[2].desk,unit[0].desk.map((v,k)=>k===1?v:-v))
  assert.deepEqual(unit.map(v=>v.saloon.well),[undefined,well,undefined])
})

test('Every corner of the near plane fits within the surveyed half-millimetre sphere',()=>{
  for(const aspect of [4/3,16/10,16/9,844/390,926/428,24/9,32/9])
    for(const [dx,dy] of [[0,0],[.22,.1],[-.3,-.18]])
      for(const fov of [14,45,65,90,100,142]){
        const n=saloonNear(fov,aspect,dx,dy)
        const height=n*Math.tan(fov*Math.PI/360)
        for(const x of [-1,1])for(const y of [-1,1]){
          assert(Math.hypot(n,(x+dx*2)*height*aspect,(y+dy*2)*height)<=.500001)
        }
      }
})
