import {strict as assert} from 'node:assert'
import test from 'node:test'
import {opening} from '../src/core/opening.ts'
import {Bill} from '../src/core/bill.ts'
import {room} from '../src/rooms/02/room.ts'
import {carts,deckTop,handleX,handleY,manAt,numberOf,positions,reach} from '../src/rooms/02/baggage-plan.ts'
import {relatedSites} from '../src/rooms/02/assemblies.ts'
import snapshot from '../src/rooms/02/plan.generated.json' with {type:'json'}

const items=opening(snapshot.items)
const records=new Map(items.map(q=>[q.key,q]))
const bill=new Bill(room.products,items)
const nearly=(x,y)=>assert(Math.abs(x-y)<.00021,`${x} differs from ${y}`)
function footprint(q){
  const c=Math.abs(Math.cos(q.yaw)),s=Math.abs(Math.sin(q.yaw))
  return [(q.w*c+q.d*s)/2,(q.d*c+q.w*s)/2]
}

test('Case stack footprints rest on a deck or flat lid in all three stations',()=>{
  const links=relatedSites(items)
  const row=bill.rows.get('N3088')
  assert.equal(row.product.pack,18)
  assert.deepEqual([row.used,row.packs,row.spare],[18,1,0])
  assert.equal(bill.rows.get('gepaeck').used,5)
  assert.equal(new Set(carts.map(t=>t.station)).size,3)
  for(const cart of carts){
    const id=numberOf(cart),data=records.get(id),poses=positions(cart)
    const [x,y,z]=data.pos,c=Math.cos(data.yaw),s=Math.sin(data.yaw)
    const related=links.get(id)
    assert.equal(related.length,poses.length+Number(!!cart.porter))
    if(cart.porter){
      const staff=records.get(manAt(cart))
      assert(related.includes(staff))
      assert.equal(staff.sku,'24-204')
      const r=handleX-reach
      nearly(staff.pos[0],x+r*c)
      nearly(staff.pos[1],y)
      nearly(staff.pos[2],z+r*s)
      nearly(data.yaw-staff.yaw,Math.PI/2)
    }
    for(const [i,bag] of poses.entries()){
      const site=records.get(bag.id)
      assert.equal(site.underCover,cart.id==='G1')
      assert(row.locations.includes(site)&&related.includes(site))
      nearly(site.pos[0],x+c*bag.x-s*bag.z)
      nearly(site.pos[1],y+bag.base)
      nearly(site.pos[2],z+s*bag.x+c*bag.z)
      const [w,d]=footprint(bag)
      assert(Math.abs(bag.x)+w<7.16&&Math.abs(bag.z)+d<3.545,bag.id)
      const bearing=poses[bag.on]
      if(!bearing)nearly(bag.base,deckTop)
      else{
        assert.notEqual(bearing.kind,'trunk')
        nearly(bag.base,bearing.base+bearing.h)
        const dx=bag.x-bearing.x,dz=bag.z-bearing.z
        const a=Math.cos(bearing.yaw),b=Math.sin(bearing.yaw)
        const [u,v]=footprint({...bag,yaw:bag.yaw-bearing.yaw})
        assert(Math.abs(dx*a+dz*b)+u<=bearing.w/2&&Math.abs(dz*a-dx*b)+v<=bearing.d/2,bag.id)
      }
      for(const old of poses.slice(0,i)){
        if(bag.base>=old.base+old.h||old.base>=bag.base+bag.h)continue
        const [u,v]=footprint(old)
        assert(Math.abs(old.x-bag.x)>u+w||Math.abs(old.z-bag.z)>v+d,old.id+' overlaps '+bag.id)
      }
    }
  }
})

test('The bent arms reach the actual luggage trolley grip after the torso leans forward',async()=>{
  const {railGrip:{wrist:[x,y,z],lean}}=await import('../src/rooms/02/travellers.ts')
  assert(x>.83&&x<1.8)
  nearly(5.49+y*Math.cos(lean)-z*Math.sin(lean)-.119,handleY)
  nearly(y*Math.sin(lean)+z*Math.cos(lean)+.31,reach)
})
