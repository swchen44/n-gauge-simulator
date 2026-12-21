// Opening bill and placement ledger from exactly the objects used by the 2D guide.
// Formulas are checked against the application's own stock calculations.
import {mkdir,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {Bill,availability,categories,idOf,regions,units} from '../src/core/bill.ts'
import {charge,Cupboard} from '../src/core/purchase.ts'
import {areaLayer} from '../src/core/area.ts'
import {square,zone} from '../src/core/locations.ts'
import {room} from '../src/rooms/01/room.ts'
import {opening} from '../src/core/opening.ts'
import plan from '../src/rooms/01/plan.generated.json' with {type:'json'}

const bill=new Bill(room.products,opening(plan.items))
const table=bill.total
const entries=[],sites=[]
for(const [i,row] of table.entries()){
  const p=row.product
  entries.push({...p,code:idOf(p),category:categories[p.cat],market:regions[p.region],supply:availability[p.availability],
    measure:units[p.unit],used:row.used,spare:row.spare,details:row.details,packs:row.packs,places:row.locations.length})
  for(const part of row.locations){
    const layer=part.moving?'rolling':areaLayer(part)
    const {qty,variant}=charge(p,part)
    sites.push({product:i,layer,grid:layer==='rolling'||layer==='shared'?'':square(part),key:part.key,qty,
      pos:part.pos,place:[zone(part,0),zone(part,1)],variant:variant?.title,yaw:((part.yaw*180/Math.PI)%360+360)%360})
  }
}
assert.equal(sites.length,8004)
assert.equal(entries.length,81)
const examples=[]
for(const n of [0,1,2,3,4,5]){
  const stock=new Cupboard()
  const sample=table.map((row,i)=>{
    const p=row.product
    const owned=n===1?Number(p.sku==='20-000'):n===2?row.packs:n>=3&&p.pack?(i*7+n)%4:0
    stock.set(p.sku,owned)
    const {fields}=stock.plan(row)
    for(const [j,f] of fields.entries()){
      const use=n>=3?((i+j*n)*13%Math.max(2,f.pack*3))+(['g','ml'].includes(p.unit)?0.213:0):
        n!==1?0:p.sku==='20-000'?2:p.sku==='23-058-1'?j?2:3:p.sku==='23-135'&&!j?2:0
      stock.setLoose(p,f.id,use)
    }
    const data=stock.plan(row)
    return {owned,buy:data.buy,loose:data.loose,spare:p.pack?data.spare:0,
      fields:data.fields.map(f=>({loose:f.loose,buy:f.buy,spare:(data.buy+owned)*f.pack+f.loose-f.used}))}
  })
  examples.push(sample)
}
assert.equal(examples[0].reduce((s,r)=>s+r.buy,0),562)
const dest=process.argv[2]||'.work/order'
await mkdir(dest,{recursive:true})
await writeFile(dest+'/origin.json',JSON.stringify({entries,sites,examples}))
console.log(entries.length,'products,',sites.length,'sites and',examples.length,'test inventories')
