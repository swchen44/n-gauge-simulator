import test from 'node:test'
import assert from 'node:assert/strict'
import { room } from '../src/rooms/01/room.ts'
import { Railway,bodyAt,bodyPoint } from '../src/core/operation.ts'
import { deg,offset } from '../src/core/geometry.ts'

test('tilting the shell is continuous at joints and symmetric when the train is turned',()=>{
  const r=new Railway(room)
  for(const c of room.circuits){
    const outbound=r.make(c.id,'383',1),inbound=r.make(c.id,'383',-1)
    const local=r.make(c.id,'313',1)
    let max=0,flat=0,last=bodyAt(outbound,-.75,142).roll
    for(let s=0;s<c.path.length;s+=.75){
      const a=bodyAt(outbound,s,142),b=bodyAt(inbound,s,142)
      assert(Math.abs(a.roll+b.roll)<1e-12)
      assert(Math.abs(a.roll-last)<.032*deg)
      assert(a.roll<1e-10&&a.roll>=-outbound.stock.tilt.maxDegrees*deg)
      const pivot=bodyPoint(a,0,a.axis)
      assert.deepEqual(pivot,offset(a.pose,0,a.axis,0))
      const k=bodyPoint(a,0,24,9),u=bodyPoint(b,0,24,-9)
      for(let i=0;i<3;i++)assert(Math.abs(k[i]-u[i])<1e-9)
      max=Math.max(max,Math.abs(a.roll)/deg)
      if(Math.abs(a.roll)<1e-12)flat++
      last=a.roll
      assert.equal(bodyAt(local,s,135).roll,0)
    }
    assert(max>1.7&&max<2.15)
    assert(flat>c.path.length*.6)
  }
})
