import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wirecheck } from '../tools/wirecheck.mjs'
import { room } from '../src/rooms/01/room.ts'
import { supports } from '../src/rooms/01/wireplan.ts'
test('contact paths align over all fitted collectors through points, bridges and curves',()=>{
  const check=wirecheck()
  assert.ok(check.minimumVerticalAllowance>1)
  for(const p of Object.values(check.paths)){
    assert.ok(p.maximumOpenSpan<284)
    assert.ok(p.maximumWireOffset<1.75)
    for(const [id,model] of Object.entries(p.collectors)){
      assert.equal(model.missed,0)
      assert.ok(model.margin>1.8,id+' '+model.margin)
    }
  }
  for(const c of room.circuits)if(c.siding){
    const a=supports(c,c.path).find(p=>Math.abs(p.s-c.siding.joint)<.001)
    const b=supports(c,c.siding.path)[0]
    for(const key of ['hanger','contact'])
      assert.ok(a[key].every((u,i)=>Math.abs(u-b[key][i])<.001))
  }
})
