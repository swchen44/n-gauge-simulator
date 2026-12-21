import {test} from 'node:test'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/01/room.ts'
import {carParts,lighting} from '../src/rooms/01/allocations.ts'
import {Railway,lengthOf} from '../src/core/operation.ts'
import {Bill,boxes} from '../src/core/bill.ts'

function rake(id,line='A'){
  const m=room.stock.find(s=>s.id===id)
  return m.lengths.map((_,i)=>({...carParts(m,i),key:line+'-'+id+'-'+i,moving:true}))
}
test('53 original bilingual captions, live car indices and complete procurement sources',()=>{
  const r=new Railway(room)
  const tally={}
  assert.equal(room.catalogue.length,53)
  assert.equal(new Set(room.catalogue.map(e=>e.stock)).size,room.stock.length)
  assert.equal(new Set(room.catalogue.map(e=>e.id)).size,53)
  for(const entry of room.catalogue){
    const model=r.model(entry.stock)
    const {kind,car}=entry
    if(entry.id<=51)tally[kind]=(tally[kind]??0)+1
    assert.ok(model.lengths[car]>0)
    assert.ok(entry.story[0].length>40&&entry.story[1].length>70)
    for(const source of entry.sources)assert.equal(new URL(source).protocol,'https:')
    const fleet=rake(model.id)
    lighting(fleet)
    const bill=new Bill(room.products,fleet)
    for(const {product:p,used,packs} of bill.total){
      assert.ok(p.checked&&p.title[0]&&p.title[1]&&p.note[0]&&p.note[1]&&p.size&&used>0&&packs>=1)
      for(const source of [p.source,p.outlet])assert.equal(new URL(source).protocol,'https:')
    }
  }
  assert.deepEqual(tally,{engine:12,set:16,coach:21,freight:1,service:1})
})
test('all stock can run, short platforms and short sidings are protected',()=>{
  const r=new Railway(room)
  for(const c of room.circuits)for(const stock of room.stock){
    const id=c.id
    r.trains.clear()
    if(c.siding)r.points.set(id,false)
    const through=lengthOf(stock)+12>c.stop.length
    assert.equal(r.check(id,stock.id),through?'tooShort':undefined)
    assert.equal(r.place(id,stock.id,-1,false,through),undefined)
    assert.equal(r.check(id,stock.id),'occupied')
    r.cruise()
    const t=r.active
    r.tick(16)
    assert.ok(t.v>0&&t.v<=(stock.limit??120))
    r.tick(350)
    assert.ok(t.laps>0,stock.id)
    if(through)assert.equal(t.lastStop,undefined)
    else assert.equal(t.lastStop,'station')
    if(c.siding&&lengthOf(stock)+102>c.siding.path.length){
      t.v=0;t.s=c.stop.s
      assert.equal(r.toggle(id),'buffer')
    }
  }
})
test('pool each shared sheet just once and restore it when the car leaves',()=>{
  const product=room.products.find(p=>p.sku==='shed')
  const fixed={key:'base',sku:'shed',qty:product.pack-.002}
  const other={key:'track',sku:'20-000',qty:9}
  const records=[fixed,other]
  const bill=new Bill(room.products,records)
  const track=bill.rows.get('20-000')
  assert.equal(track.packs,3)
  assert.equal(track.spare,3)
  assert.equal(bill.fixedBoxes,4)
  records.push(...rake('EMU900'))
  assert.ok(bill.refresh())
  assert.equal(bill.rows.get('shed').packs,2)
  assert.equal(bill.rows.get('greenhouse').packs,1)
  assert.equal(bill.rows.get('TT-03R').packs,5)
  assert.equal(bill.rows.get('TT-03R').spare,1)
  assert.equal(bill.trainBoxes,8)
  assert.equal(bill.rows.get('20-000'),track)
  assert.equal(bill.refresh(),false)
  records.length=2
  bill.refresh()
  assert.equal(bill.rows.get('shed').packs,1)
  assert.equal(bill.rows.get('greenhouse').packs,0)
  assert.equal(bill.trainBoxes,0)
  assert.equal(bill.rows.get('20-000'),track)
  assert.equal(boxes(9,4),3)
})
test('engine and tender share a box, coach and lamp expansions balance across trains',()=>{
  const fleet=[...rake('CT273'),...rake('923','B'),...rake('313','C')]
  lighting(fleet)
  const bill=new Bill(room.products,fleet)
  for(const [id,n] of Object.entries({'2024':1,NK3502:4,'10-896S':1,'10-897':1,'11-212':1,'11-211':3})){
    assert.equal(bill.rows.get(id).packs,n)
  }
  assert.equal(bill.rows.get('2024').locations.length,2)
  assert.equal(bill.rows.get('11-212').locations.length,6)
  fleet.splice(0,13)
  lighting(fleet)
  bill.refresh()
  assert.equal(bill.rows.get('11-211').used,2)
  assert.equal(bill.rows.get('11-212').used,0)
})
