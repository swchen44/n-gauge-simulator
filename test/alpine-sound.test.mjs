import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {room} from '../src/rooms/02/room.ts'
import {room as japanese} from '../src/rooms/01/room.ts'
import {cuts} from '../src/rooms/02/cuts.ts'
import {spans} from '../src/rooms/02/tracks.ts'
import {Railway} from '../src/core/operation.ts'
import {mod} from '../src/core/geometry.ts'
import {bridgeDeck,railSection,exhaustBeat,resonance} from '../src/core/wheel-sound.ts'

test('A wheel clicks at each of the 38 physical flex joints, including the return cuts, in either direction',()=>{
  const rail=new Railway(room)
  let total=0
  for(const [id,t] of rail.trains){
    const L=t.route.path.length
    assert.equal(railSection(t,-.01),railSection(t,.01))
    for(const c of cuts.filter(c=>c.line===id)){
      for(const lap of [-2,0,3]){
        const s=c.start+L*lap
        assert.equal(railSection(t,s+.001),c.id)
        assert.notEqual(railSection(t,s-.001),c.id)
        for(let i=1;i<100;i++)assert.equal(railSection(t,s+c.span*i/100),c.id)
        assert.notEqual(railSection(t,s+c.span+.001),c.id)
      }
      total++
    }
    for(const p of t.route.path.pieces)
      assert.equal(railSection(t,p.s-.001),railSection(t,p.s+.001),p.id)
  }
  assert.equal(total,38)
})

test('Bogie resonance follows both ends of each deck, including both short approaches',()=>{
  const rail=new Railway(room),materials=new Set()
  for(const q of spans){
    const t=rail.trains.get(q.route.id),kind=['lattice','iron'].includes(q.style)?'steel':q.style
    for(const s of [q.from+.003,q.to-.003,(q.from+q.to)/2]){
      assert.equal(bridgeDeck(t,s),kind,q.id)
      assert.equal(bridgeDeck(t,s-q.route.path.length),kind,q.id)
      materials.add(kind)
    }
    // The stone viaduct on line B is continuous across chainage zero.
    for(const s of [q.from-.003,q.to+.003]){
      const x=mod(s,q.route.path.length)
      const continues=spans.some(r=>r!==q&&r.route===q.route&&r.from<=x&&x<r.to)
      assert.equal(bridgeDeck(t,s),continues?'stone':undefined,q.id)
    }
  }
  assert.deepEqual(materials,new Set(Object.keys(resonance)))
  assert(resonance.steel.tail>resonance.wood.tail&&resonance.wood.tail>resonance.stone.tail)
})

test('Heidi exhaust gives four strokes per driving revolution, both ways, and the lead axle is separate',()=>{
  const t=new Railway(room).trains.get('C')
  const {centers,radius}=t.stock.vehicles[0].drivers
  assert.equal(radius,3.54)
  assert.deepEqual(centers.map(x=>+x.toFixed(2)),[-15.28,-6.82,1.64,16.94])
  for(const orientation of [-1,1])for(const dir of [-1,1]){
    t.orientation=orientation
    for(let n=0;n<=260;n++){
      t.travelled=(n+.25)*dir*Math.PI*radius*.5
      assert.equal(exhaustBeat(t),Math.floor((n+.25)*orientation*dir))
    }
  }
})

test('Minasegawa still sounds the original sectional track joints',()=>{
  for(const t of new Railway(japanese).trains.values()){
    for(const p of t.route.path.pieces)
      assert.equal(railSection(t,p.s+p.length/2),p.id)
  }
})
