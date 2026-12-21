import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Cupboard,stockFields} from '../src/core/purchase.ts'
import {differences,stocked,inventoryFile,readInventory,applyInventory} from '../src/core/inventory.ts'
import {room} from '../src/rooms/01/room.ts'

test('personal inventory moves full packs and component counts without adding the same stock twice',()=>{
  const initial=new Cupboard()
  for(const p of room.products){
    if(!p.pack)continue
    initial.set(p.sku,2)
    for(const [j,f] of stockFields(p).entries())initial.setLoose(p,f.id,j+3.153)
  }
  const source=inventoryFile(room,initial)
  assert(source.length<131072)
  const second=readInventory(room,'\uFEFF'+source)
  assert.deepEqual(differences(room,initial,second),[])
  assert.equal(stocked(room,second).length,108)
  const local=new Cupboard()
  local.set('20-000',4)
  const changed=differences(room,local,second)
  assert.equal(changed.length,108)
  applyInventory(local,second,changed.filter(p=>p.sku!=='20-000'))
  assert.equal(local.get('20-000'),4)
  assert.equal(local.get('11-326'),2)
  assert.deepEqual(differences(room,local,second).map(p=>p.sku),['20-000'])
  for(let i=0;i<2;i++)applyInventory(local,second,changed)
  assert.equal(inventoryFile(room,local),source)
})

test('incompatible or incomplete stock never becomes a partial import',()=>{
  const initial=new Cupboard()
  initial.set('23-135',1)
  const p=room.products.find(p=>p.sku==='23-135')
  initial.setLoose(p,'left',3)
  const input=inventoryFile(room,initial)
  for(const edit of [
    x=>x.format='1', x=>x.room='02',x=>x.products.push(x.products[0]),x=>x.products=[],
    x=>x.products[0].sku='no-such-item', x=>x.products[0].maker='Example',
    x=>x.products[0].code='wrong', x=>x.products[0].pack=3, x=>x.products[0].unit='ml',
    x=>x.products[0].full=1.46,x=>x.products[0].loose[0].count=1.1,
    x=>x.products[0].loose[0].id='right',x=>x.products[0].loose[0].perPack=2,
    x=>x.products[0].loose.pop(),x=>x.products[0].loose[1].count=-1
  ]){
    const data=JSON.parse(input)
    edit(data)
    assert.throws(()=>readInventory(room,JSON.stringify(data)))
  }
  for(const invalid of ['<tag>','{}','null','',input+' '.repeat(131073)])assert.throws(()=>readInventory(room,invalid))
  assert.equal(inventoryFile(room,initial),input)
})
