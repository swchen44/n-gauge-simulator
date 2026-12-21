import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Bill} from '../src/core/bill.ts'
import {Cupboard,charge,readable,foldCode,matchesProduct,placementCSV} from '../src/core/purchase.ts'
import {belowDeck,bounds,square,squares,groupPins} from '../src/core/locations.ts'
import {areaRows,areaLayer,areaCSV} from '../src/core/area.ts'
import {opening} from '../src/core/opening.ts'
import {room} from '../src/rooms/01/room.ts'
import {uses} from '../src/rooms/01/uses.ts'
import {sampleMap,samples} from '../src/rooms/01/finishes.ts'
import photos from '../src/rooms/01/parts.generated.json' with {type:'json'}
import plan from '../src/rooms/01/plan.generated.json' with {type:'json'}

const placements=opening(plan.items)
const bill=new Bill(room.products,placements)
test('each product in this room has a bilingual use description and a locally rendered photograph',()=>{
  assert.equal(room.products.length,109)
  const all=room.products.map(p=>p.sku).sort()
  assert.deepEqual(Object.keys(uses).sort(),all)
  assert.deepEqual(Object.keys(photos).sort(),all)
  for(const key of all){
    assert.equal(uses[key].length,2)
    assert.match(uses[key][0],/\p{Script=Han}/u)
    assert.match(uses[key][1],/[a-z]/)
    assert.match(photos[key],/^data:image\/webp;base64,/)
    assert(photos[key].length>500)
  }
  assert.match(plan.photo,/^data:image\/webp;base64,/)
  assert.match(plan.bench,/^data:image\/webp;base64,/)
  assert.notEqual(plan.bench,plan.photo)
})

test('locating a product uses measured offsets, a square and the correct layer',()=>{
  const below=placements.filter(belowDeck)
  assert.equal(below.length,34)
  assert.deepEqual([...new Set(below.map(it=>it.sku))].sort(),['22-018BK','22-082','24-825','24-833','24-840BK','24-841'])
  for(const l of [0,1])for(const row of bill.total){
    const lines=placementCSV(row,l,room.table).trim().split('\r\n')
    assert.equal(lines.length,row.locations.length+1)
    assert.equal(lines[0].split('","').length,19)
    for(const [i,x] of row.locations.entries()){
      const fields=lines[i+1].slice(1,-1).split('","')
      assert.equal(fields.length,19)
      assert.equal(fields[2],x.key)
      assert.equal(fields[3],square(x))
      assert(Math.abs(Number(fields[9])-x.pos[0]-2500)<1e-4)
      assert(Math.abs(Number(fields[10])-x.pos[2]-1250)<1e-4)
      assert.equal(Number(fields[15]),Number(!!x.underCover))
      assert.equal(Number(fields[16]),Number(!!x.moving))
    }
  }
})

test('the 50 squares on two layers and whole-layout materials partition all fixed allocations once',()=>{
  const total=bill.total
  const sums=new Map(),seen=new Set()
  const cells=Array.from({length:50},(_,i)=>'ABCDEFGHIJ'[i%10]+(1+Math.floor(i/10)))
  for(const layer of ['deck','bench','shared']){
    for(const cell of layer==='shared'?['']:cells){
      const entries=areaRows(total,cell,layer)
      for(const {row,indices,used} of entries){
        const sku=row.product.sku
        sums.set(sku,(sums.get(sku)??0)+used)
        for(const i of indices){
          const key=sku+'/'+i,part=row.locations[i]
          assert(!part.moving)
          assert.equal(areaLayer(part),layer)
          if(layer!=='shared')assert.equal(square(part),cell)
          assert(!seen.has(key),key)
          seen.add(key)
        }
      }
    }
  }
  for(const row of total){
    const {sku}=row.product
    const fixed=row.locations.reduce((n,p,i)=>{
      assert.equal(seen.has(sku+'/'+i),!p.moving,p.key)
      return n+(p.moving?0:charge(row.product,p).qty)
    },0)
    assert(Math.abs(fixed-(sums.get(sku)??0))<1e-7,sku)
  }
  assert.equal(areaRows(total,'','shared').length,9)
  assert.equal(areaRows(total,'F5','bench').find(x=>x.row.product.sku==='22-018BK').used,2)
  assert.equal(areaRows(total,'A3','deck').find(x=>x.row.product.sku==='20-430').used,1)
})

test('F4 shows two local straights, the layout-wide order and included-only pieces of road in both languages',()=>{
  const stock=new Cupboard(),rows=areaRows(bill.total,'F4','deck')
  assert.equal(rows.length,29)
  const straight=rows.find(x=>x.row.product.sku==='20-000')
  assert.equal(straight.used,2)
  stock.set('20-000',1)
  stock.setLoose(straight.row.product,'',2)
  for(const l of [0,1]){
    const sheet=areaCSV(rows,'F4','deck',stock,l).trim().split('\r\n').map(line=>line.slice(1,-1).split('","'))
    assert.equal(sheet.length,30)
    assert(sheet.every(line=>line.length===19))
    const pieces=sheet.find(line=>line[4]==='20-000')
    assert.equal(pieces[8],'2')
    assert.equal(pieces[11],'94')
    assert.equal(pieces[13],'22')
    assert.equal(pieces[14].split(' / ').length,2)
    const road=sheet[rows.findIndex(x=>x.row.product.sku==='road')+1]
    assert.equal(road[8],'0')
    assert.equal(road[10],'7')
  }
  assert.equal(readable(1,'building',1).unit,'building')
  assert.equal(readable(2,'building',1).unit,'buildings')
})

test('opening allocations count stock and consumables once, including mixed packs',()=>{
  assert.equal(bill.total.length,81)
  assert.equal(placements.length,7584)
  assert.equal(bill.total.reduce((n,r)=>n+r.locations.length,0),8004)
  for(const r of bill.total){
    const {locations,product:p}=r
    const amounts=locations.map(x=>charge(p,x))
    assert(Math.abs(amounts.reduce((n,x)=>n+x.qty,0)-r.used)<1e-7,p.sku)
    if(!p.pack){assert.equal(r.packs,0);continue}
    assert(p.source&&p.outlet,p.sku)
    if(p.components){
      const min=Math.max(...p.components.map(v=>Math.ceil(amounts.filter(a=>a.variant===v).reduce((s,a)=>s+a.qty,0)/v.pack-1e-9)))
      assert.equal(r.packs,min)
    }
    assert.equal(new Set(locations.map(x=>x.key)).size,locations.length)
  }
  assert.equal(bill.rows.get('foliage').locations.length,2998)
  assert.equal(squares(bill.rows.get('foliage').locations).get('C2').length,26)
})

test('full packs owned affect only the shopping list and survive reload',()=>{
  const stock=new Cupboard(),r=bill.rows.get('20-000'),before=bill.csv(0)
  assert.deepEqual([r.used,r.product.pack,r.packs,r.spare,r.locations.length],[94,4,24,2,94])
  assert.equal(stock.total(bill.total),562)
  stock.set('20-000',1)
  assert.equal(stock.total(bill.total),561)
  assert.equal(new Cupboard(stock.serialize()).remaining(r),23)
  for(const lang of [0,1]){
    const line=stock.shopping([r],lang).trim().split('\r\n')
    assert.equal(line.length,2)
    assert.match(line[1],/"24","1","23","2","94"/)
    assert(line[1].includes(r.product.source))
    assert(line[1].includes(r.product.outlet))
  }
  stock.set('20-000',120)
  assert.equal(stock.remaining(r),0)
  assert.equal(stock.shopping([r],1).trim().split('\r\n').length,1)
  stock.set('20-000',-1)
  assert.equal(stock.remaining(r),24)
  assert.equal(new Cupboard('broken').get('x'),0)
  assert.equal(bill.csv(0),before)
})

test('opened track, measured supplies and mixed variants offset only identical stock',()=>{
  const cupboard=new Cupboard('{"20-000":1}'),start=bill.csv(0)
  const track=bill.rows.get('20-000'),mixed=bill.rows.get('23-058-1')
  const purchase=row=>{
    const {owned,loose,buy,spare}=cupboard.plan(row)
    return [owned,loose,buy,spare]
  }
  assert.deepEqual(purchase(track),[1,0,23,2])
  cupboard.setLoose(track.product,'',2.9)
  assert.deepEqual(purchase(track),[1,2,22,0])
  const restored=new Cupboard(cupboard.serialize())
  assert.equal(restored.remaining(track),22)
  for(const l of [0,1]){
    const [header,row]=restored.shopping([track],l).trim().split('\r\n')
    assert.equal(header.split('","').length,23)
    assert.match(row,/"24","1","22","0","94"/)
    assert(row.endsWith(',"2",""'))
  }
  cupboard.setLoose(mixed.product,'long',3)
  assert.deepEqual(purchase(mixed),[0,3,8,10])
  cupboard.setLoose(mixed.product,'short',2)
  assert.deepEqual(purchase(mixed),[0,5,7,0])
  cupboard.set(mixed.product.sku,1)
  assert.deepEqual(purchase(mixed),[1,5,6,0])
  cupboard.setLoose(mixed.product,'long',100)
  assert.equal(cupboard.remaining(mixed),6)
  assert.match(cupboard.shopping([mixed],0),/長支臂 × 100 \/ 短支臂 × 2/)
  const cement=bill.rows.get('24-383')
  cupboard.setLoose(cement.product,'',1.2349)
  assert.equal(cupboard.loose(cement.product),1.234)
  cupboard.setLoose(cement.product,'',Number.NaN)
  assert.equal(cupboard.hasStock(cement),false)
  for(const sku of ['flowers','wire','foam','23-135','10-1928']){
    const p=room.products.find(q=>q.sku===sku)
    cupboard.setLoose(p,'',12)
    assert.equal(cupboard.loose(p),0,sku)
  }
  const owned=new Cupboard()
  for(const row of bill.total){
    const {fields}=owned.plan(row)
    if(!fields.length)continue
    for(const f of fields)owned.setLoose(row.product,f.id,Math.ceil(f.used))
    assert.equal(owned.remaining(row),0,row.product.sku)
    assert(owned.hasStock(row))
    assert.equal(new Cupboard(owned.serialize()).remaining(row),0)
  }
  assert.equal(bill.csv(0),start)
})

test('the paired hill station ramps are handed and loose stock never crosses sides',()=>{
  const row=bill.rows.get('23-135'),stock=new Cupboard()
  assert.deepEqual(row.locations.map(p=>[p.variant,p.pos[0]]),[['left',133],['right',567]])
  assert.deepEqual(row.details.map(d=>[d.used,d.spare]),[[1,0],[1,0]])
  stock.setLoose(row.product,'left',2)
  assert.equal(stock.remaining(row),1)
  stock.setLoose(row.product,'right',1)
  assert.equal(stock.remaining(row),0)
  assert.equal(stock.plan(row).spare,1)
})

test('grass examples remain on the verge and never add a material allocation',()=>{
  const paths=room.circuits.flatMap(c=>[c.path,...c.siding?[c.siding.path]:[]])
  const points=paths.flatMap(path=>path.samples(.6))
  for(const sku of ['T1345','24-410','24-383','ground','foam']){
    const row=bill.rows.get(sku),views=sampleMap(row)
    assert.equal(row.locations.length,1)
    assert.equal(views.locations.length,3)
    assert.equal(views.used,row.used)
    assert(views.locations.every(it=>charge(row.product,it).qty===0))
    if(sku!=='T1345'&&sku!=='24-410')continue
    for(const scene of samples(sku)){
      const [x,,z]=scene.target
      const d=points.reduce((a,q)=>Math.min(a,Math.hypot(q.x-x,q.z-z)),Infinity)
      assert(d>=(sku==='T1345'?26:15),scene.name[1]+' clearance '+d)
    }
  }
})

test('search, volume and mass formatting preserve the units behind an estimate',()=>{
  assert.equal(foldCode(' ＦＣ １８３ '),'fc183')
  assert(matchesProduct(bill.rows.get('foliage').product,'ＦＣ１８３'))
  assert(matchesProduct(bill.rows.get('20-000').product,'２０－０００'))
  assert.deepEqual(readable(13980.45602,'ml',0),{quantity:'≈13.98',unit:'L',exact:'13980.45602 mL'})
  assert.equal(readable(0.0352,'m²',0).quantity,'0.0352')
  assert.equal(readable(1150,'g',1).unit,'kg')
})

test('pin groups never lose a point and the chosen one remains on top',()=>{
  const places=bill.rows.get('foliage').locations
  const area=bounds(places)
  assert(area.w<5200&&area.w>2000)
  for(const spacing of [32,42]){
    const points=places.map((p,index)=>({x:p.pos[0]/10,y:p.pos[2]/10,index}))
    points.unshift(...points.splice(1378,1))
    const groups=groupPins(points,spacing)
    assert.equal(groups[0].index,1378)
    const ids=groups.flatMap(g=>g.members)
    assert.equal(ids.length,places.length)
    assert.equal(new Set(ids).size,places.length)
    for(const [i,p] of groups.entries())for(const q of groups.slice(i+1)){
      assert(Math.abs(p.x-q.x)>=spacing||Math.abs(p.y-q.y)>=spacing)
    }
  }
  assert.equal(square({pos:[-2500,0,-1250]}),'A1')
  assert.equal(square({pos:[2500,0,1250]}),'J5')
  assert.equal(square({pos:[0,0,0]}),'F3')
})
