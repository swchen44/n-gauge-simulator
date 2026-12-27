// Export the same ledger as the game, plus workshop schedules with shared IDs.
// Run after refreshing plan.generated.json when changing the scene.
import {strict as assert} from 'node:assert'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {Bill,units,idOf} from '../src/core/bill.ts'
import {opening} from '../src/core/opening.ts'
import {Cupboard,csv} from '../src/core/purchase.ts'
import {areaLayer} from '../src/core/area.ts'
import {deg} from '../src/core/geometry.ts'
import {TableGrid,zone} from '../src/core/locations.ts'
import {room} from '../src/rooms/02/room.ts'
import plan from '../src/rooms/02/plan.generated.json' with {type:'json'}
import {tileAt,tileName} from '../src/rooms/02/template.ts'
import {cuts,cutPlan,netTrack,trackAllowance} from '../src/rooms/02/cuts.ts'
import {cutCSV,riserCSV,pierCSV,bedCSV} from '../src/rooms/02/schedule.ts'
import {lindenCSV} from '../src/rooms/02/bent-drawing.ts'
import {stockSVG} from '../src/rooms/02/patterns.ts'
import {longStock,divideStock,stockCSV} from '../src/rooms/02/cut-stock.ts'
import {circuits,installed,portalId,portalNames,spans,tunnels} from '../src/rooms/02/tracks.ts'
import {xs,deck,packZ,wiring} from '../src/rooms/02/wiring.ts'
const dir=process.argv[2]||'docs/falkental'
await mkdir(dir,{recursive:true})
const write=(name,body)=>writeFile(join(dir,name),body)
const number=v=>+v.toFixed(7)
const items=opening(plan.items),grid=new TableGrid(room.table)
const bill=new Bill(room.products,items),stock=new Cupboard()
const parts=new Map(room.products.map(p=>[p.sku,p]))
const code=k=>idOf(parts.get(k))
const registry=[['場景實例 / Instance','主品號 / Primary','分攤品號 / Charged to','件數 / Quantity','Unit','規格 / Variant',
  'X mm','Y mm','Z mm','Angle °','W mm','H mm','D mm','移動 / Moving','備註','Notes',
  '主項索引 / Primary key','分攤索引 / Product key','圖層 / Layer','格號 / Grid','分圖 / Tile',
  '距左緣 / From left mm','距後緣 / From back mm','區域','Area','分攤品名','Product name']]
const ledger=new Map(),keys=new Set()
for(const p of items){
  assert(!keys.has(p.key))
  keys.add(p.key)
  const layer=p.moving?'rolling':areaLayer(p)
  const local=layer==='deck'||layer==='bench'
  const [x,,z]=p.pos
  for(const a of [p,...p.materials??[]]){
    ledger.set(a.sku,(ledger.get(a.sku)??0)+a.qty)
    const v=parts.get(a.sku)
    registry.push([p.key,code(p.sku),code(a.sku),+a.qty.toFixed(9),units[v.unit][1],a.variant??'',
      ...p.pos.map(number),number(p.yaw/deg),...p.size.map(number),+!!p.moving,...p.note??['',''],p.sku,a.sku,
      layer,local?grid.square(p):'',local?tileName(tileAt(x,z)):'',number(x+grid.w/2),number(z+grid.d/2),
      zone(p,0,grid.w),zone(p,1,grid.w),...v.title])
  }
}
assert.equal(ledger.size,bill.total.length)
for(const {product:p,used} of bill.total)assert(Math.abs(ledger.get(p.sku)-used)<1e-7,p.sku)
assert.equal(registry.length-1,bill.total.reduce((sum,r)=>sum+r.locations.length,0))
assert(registry.every(row=>row.length===registry[0].length))
assert(Math.abs(netTrack/1000+trackAllowance-cuts.reduce((s,q)=>s+q.blank,0)/1000)<1e-9)
assert.equal(cutPlan.length,bill.rows.get('2500').packs)
await write('placements.csv',csv(registry))
for(const [l,suffix] of ['zh-TW','en'].entries()){
  for(const [sku] of longStock){
    const row=bill.rows.get(sku)
    assert.equal(divideStock(row).packs,row.packs)
    await write('stock-'+sku+'-'+suffix+'.csv',stockCSV(row,l))
  }
  await write('roadbeds-'+suffix+'.csv',bedCSV(l))
  await write('roadbeds-'+suffix+'.svg',stockSVG(l))
  for(const [file,rows] of [['parts',bill.csv(l)],['shopping',stock.shopping(bill.total,l)],['cuts',cutCSV(l)],['risers',riserCSV(l)],['piers',pierCSV(l)],['trestles',lindenCSV(l)]])
    await write(file+'-'+suffix+'.csv',rows)
}
const datum=(p,s)=>{
  const q=p.at(s)
  return [number(s),number(q.x+grid.w/2),number(q.z+grid.d/2),number(q.y),tileName(tileAt(q.x,q.z))]
}
const axis=['s mm','X mm','Z mm','Y mm','Tile']
const feeds=[['配線 / Pair','Line','接軌片 / Joiner',...axis,'線長 / Pair mm','含 15% / Allowance incl. mm','控制器 X mm','Z mm','架面 Y mm']]
let wire=0
for(const [k,v] of wiring){
  const c=circuits.find(r=>r.id===k[2]),q=cuts.find(a=>a.id===k.slice(2))
  feeds.push([k,c.id,'2539',...datum(c.path,q.start),number(v.length),number(v.length*1.15),
    grid.w/2+xs[circuits.indexOf(c)],grid.d/2+packZ,deck])
  wire+=v.length*1.15
}
assert(Math.abs(wire/1000-bill.rows.get('harness').used)<1e-6)
await write('feeds.csv',csv(feeds))
await write('portals.csv',csv([['ID','Name','Line','進出 / Along +s',...axis],
  ...tunnels.map(({route:c,sign,s},i)=>[portalId(i),portalNames[i>>1],c.id,sign===1?'進 / Entry':'出 / Exit',...datum(c.path,s)])]))
await write('spans.csv',csv([['ID','Name','Line','Structure','橋面長 / Deck mm',...['Start','End'].flatMap(x=>axis.map(k=>x+' '+k))],
  ...spans.map(({route:c,style,from,to,id},i)=>['S'+(i+1),id,c.id,style,number(installed(c.path,from,to)),...datum(c.path,from),...datum(c.path,to)])]))
console.log({instances:items.length,allocations:registry.length-1,lines:ledger.size,retail:bill.total.filter(r=>r.product.pack).length,
  benchPacks:bill.fixedBoxes,additionalTrainPacks:bill.trainBoxes,total:stock.total(bill.total),feedMetres:wire/1000})
