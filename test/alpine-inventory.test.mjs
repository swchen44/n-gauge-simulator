import test from 'node:test'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/02/room.ts'
import photo from '../src/rooms/02/plan.generated.json' with {type:'json'}
import switzerland from '../src/rooms/02/album.generated.json' with {type:'json'}
import prints from '../src/rooms/02/parts.generated.json' with {type:'json'}
import tripPhotos from '../src/rooms/02/journeys.generated.json' with {type:'json'}
import {journeyLabels} from '../src/ui/journeys.ts'
import {relatedSites} from '../src/rooms/02/assemblies.ts'
import {cuts,cutPlan,netTrack,trackAllowance} from '../src/rooms/02/cuts.ts'
import {key as patternLabels} from '../src/rooms/02/patterns.ts'
import {longStock,divideStock,stockLabels,stockCSV} from '../src/rooms/02/cut-stock.ts'
import {readable} from '../src/core/purchase.ts'
import {frames} from '../src/rooms/02/trestles.ts'
import {cutCSV,riserCSV,bedCSV,headings} from '../src/rooms/02/schedule.ts'
import {Bill,idOf} from '../src/core/bill.ts'
import {areaRows,areaLayer,areaCSV} from '../src/core/area.ts'
import {TableGrid,belowDeck,onWall} from '../src/core/locations.ts'
import {Cupboard,placementCSV,charge,matchesProduct} from '../src/core/purchase.ts'
import {opening} from '../src/core/opening.ts'
import {codeOf,languages,lexicon,tr} from '../src/i18n/index.ts'

const items=opening(photo.items),bill=new Bill(room.products,items),grid=new TableGrid(room.table)
const close=(a,b,e=1e-7)=>assert(Math.abs(a-b)<e,`${a} != ${b}`)
const sum=(list,access)=>list.reduce((s,q)=>s+access(q),0)
const used=key=>bill.rows.get(key)
const records=new Map(items.map(i=>[i.key,i]))

test('Each trip has a local preview and complete titles in all ten languages',()=>{
  assert.deepEqual(Object.keys(tripPhotos),room.journeys.map(q=>q.id))
  for(const q of room.journeys)assert.match(tripPhotos[q.id],/^data:image\/webp;base64,UklGR/)
  for(const [,key] of [...Object.values(journeyLabels),...room.journeys.map(q=>q.title)]){
    assert.equal(lexicon[key]?.length,8,key)
    assert(lexicon[key].every(s=>!!s))
  }
})

test('A complete paper catalogue, and a photograph for each opening part and Swiss train',()=>{
  assert.equal(records.size,items.length)
  assert(records.size>8500)
  for(const src of [photo.photo,photo.service,photo.bench])assert.match(src,/^data:image\/webp;base64,UklGR/)
  assert.equal(new Set([photo.photo,photo.service,photo.bench]).size,3)
  for(const e of room.catalogue.slice(0,6))assert.match(switzerland[e.id],/^data:image\/webp;base64,/)
  for(const row of [...bill.total,used('10-1987')]){
    const p=row.product
    assert.match(prints[p.sku],/^data:image\/webp;base64,/,p.sku)
    if(p.pack){
      assert.match(p.source,/^https:\/\//,p.sku)
      assert.match(p.outlet,/^https:\/\//,p.sku)
      assert.match(p.checked,/^\d{4}-\d{2}-\d{2}$/,p.sku)
      assert(!['existing','handmade'].includes(p.availability))
      assert.equal(p.availability==='unknown',['16078','N3088'].includes(p.sku),'Stock is unconfirmed for two historic listings')
    }
    for(const site of row.locations){
      assert(site.size.every(n=>n>0&&isFinite(n)),site.key)
      assert(site.pos.every(Number.isFinite),site.key)
      assert.equal(records.get(site.key),site)
      assert(charge(p,site).qty>=0)
    }
    close(sum(row.locations,q=>charge(p,q).qty),row.used)
  }
  assert.equal(bill.fixed.length,107)
  assert.equal(bill.rolling.length,6)
  assert.equal(used('case-415').used,1)
  assert.equal(used('10-1987').packs,0,'the enlarged wall exhibit is not a second operating model')
})

test('Hand-built objects count toward use and material demand, never as fictitious retail boxes',()=>{
  const cupboard=new Cupboard()
  const hand=bill.total.filter(row=>row.product.availability==='handmade')
  assert.equal(hand.length,47)
  for(const row of hand){
    assert(row.used>0)
    assert.equal(row.packs,0)
    assert.equal(row.product.pack,0)
    assert.equal(idOf(row.product),'—')
    assert.equal(row.product.outlet,'')
    assert.equal(cupboard.remaining(row),0)
  }
  assert.equal(bill.fixedBoxes,454)
  assert.equal(bill.trainBoxes,9)
  assert.equal(cupboard.total(bill.total),463)
  assert.equal(cupboard.shopping(bill.total,0).trim().split('\r\n').length,66)
  for(const [sku,demand,boxes,spare] of [
    ['390',125,25,0],['391',174,35,1],['392',174,35,1],['393',348,18,12],
    ['413601',19,19,0],['2535',48,1,0],['2539',14,14,0],['6006',54,6,6],
    ['23-245A',1,1,0],['61103',2,1,8],['24-205',72,12,0],['16078',1,1,0],['LC3103',1,1,0],['180629',1,1,0],
    ['10-1816',3,1,0],['10-1273',3,1,0],['36722',9,1,0],['272533',19,1,1]
  ]){
    const row=used(sku)
    assert.deepEqual([row.used,row.packs,row.spare],[demand,boxes,spare],sku)
  }
  assert.equal(used('6006').locations.length,36)
  assert.equal(used('2539').used+used('2535').used/2,cuts.length)
  assert.equal(used('hanger').used,153)
  assert.equal(used('vault').used,6)
  assert.equal(used('mouth').used,12)
  assert.equal(used('fenster').used,1)
  assert.equal(used('depot').used,2)
  assert.equal(used('plakat').used,6)
  assert.equal(used('korb').used,13)
  assert.deepEqual(used('61103').locations.map(p=>p.key),['B-table-1','B-table-2'])
  for(const sku of ['case-415','alpenbild']){
    const [item]=used(sku).locations
    assert(onWall(item)&&!belowDeck(item))
    assert.equal(areaLayer(item),'shared')
    assert.equal(grid.square(item),'—')
  }
  assert.equal(used('plinth').used,7)
  assert.equal(used('riser').used,frames.length)
  const timber=used('timber')
  close(timber.used,10.71+sum(frames,q=>q.area)+sum(used('plinth').locations,q=>charge(timber.product,q).qty))
  const row=used('2500')
  close(row.used,netTrack/1000)
  assert.equal(row.packs,cutPlan.length)
  close(row.spare,row.packs*.7493-row.used-trackAllowance)
  cupboard.set('2500',36)
  assert.equal(cupboard.remaining(row),1)
  cupboard.set('2500',37)
  const animals=used('36722')
  cupboard.setLoose(animals.product,'cow',7)
  assert.equal(cupboard.remaining(animals),1,'the missing calves still require a pack')
  cupboard.setLoose(animals.product,'calf',3)
  assert.equal(new Cupboard(cupboard.serialize()).remaining(animals),0)
  assert.equal(cupboard.total(bill.total),463-38)
  assert.equal(bill.fixedBoxes,454)
})

test('Market furniture is counted by assembly, reserving the extra crate for another scene',()=>{
  const m=used('272533'),cupboard=new Cupboard()
  const parts=m.product.components
  assert.equal(parts.length,14)
  assert.equal(sum(parts,t=>t.pack),20)
  assert.equal(m.locations.length,19)
  const byId=new Map(parts.map((v,i)=>[v.id,m.details[i]]))
  for(const {id,pack} of parts){
    assert.equal(byId.get(id).used,pack-(id==='3/2'?1:0))
    assert.equal(byId.get(id).spare,id==='3/2'?1:0)
    if(id!=='U')cupboard.setLoose(m.product,id,byId.get(id).used)
  }
  cupboard.setLoose(m.product,'U',1)
  assert.equal(cupboard.remaining(m),1,'one missing table still needs a kit')
  cupboard.setLoose(m.product,'U',2)
  assert.equal(new Cupboard(cupboard.serialize()).remaining(m),0)
  assert.equal(records.get('Markt-b').qty,1)
  assert.equal(records.get('Markt-3-2').variant,'3/2')
  assert.equal(used('24-204').used,124)
})

test('Installation links select the same physical assembly on both sides, without charging it twice',()=>{
  const before=bill.csv(1)
  const links=relatedSites(items)
  const targets=k=>links.get(k).map(t=>t.key)
  assert.deepEqual(targets('Alte-Muehle'),['Antrieb','Miller','Muehlbach-1'])
  assert.deepEqual(targets('Talbach-1'),['Sturzbach','Talbach-1-Ufer'])
  assert.deepEqual(targets('Muehlbach-2'),['Muehlbach-2-Ufer'])
  assert.deepEqual(targets('A-fenster'),['Bore-2','Portal-3','Portal-4'])
  assert.deepEqual(targets('B-cafe'),['B-table-1','B-table-2'])
  assert.deepEqual(targets('Markt-Q'),['Markt-a2','Markt-Y','Markt-3-2'])
  assert.equal(records.get('Antrieb').sku,'180629')
  assert(records.get('Antrieb').underCover)
  assert.equal(charge(used('6006').product,records.get('Alte-Muehle')).qty,1)
  assert.deepEqual(targets('Post-42'),['Bahnhof-42'])
  assert.equal(records.get('Dorfpost').sku,'LC3103')
  assert.equal(used('LC3103').product.availability,'absent')
  assert.equal(links.size,1374)
  for(const [key,list] of links){
    const part=records.get(key)
    assert(!part.moving)
    assert(used(part.sku).locations.includes(part))
    assert(new Set(list).size===list.length&&!list.includes(part))
    for(const ref of list)assert(links.get(ref.key).includes(part),key+'↔'+ref.key)
  }
  for(const {key} of used('plinth').locations)assert.deepEqual(targets(key),[key.replace('Base-','Span-')])
  for(const {key} of used('vault').locations){
    const n=parseInt(key.split('-')[1])
    assert.deepEqual(targets(key).slice(0,2),['Portal-'+(n*2-1),'Portal-'+n*2])
  }
  for(const {key} of used('390').locations){
    const last=key.slice(4),sites=targets(key)
    assert([4,8].includes(sites.length))
    for(const k of sites)assert.equal(k.split('-')[2],last)
    assert.equal(sites.filter(k=>k.startsWith('393-')).length,sites.length/2)
  }
  for(const {key} of used('harness').locations){
    const id=key.slice(2)
    assert.deepEqual(targets(key).slice(0,3),[id,'J-'+id,'Terminal-'+id[0]])
    assert.match(targets(key)[3],/^L-[A-D]\d+$/)
  }
  assert.equal(bill.csv(1),before)
})

test('The 32 squares, underside and shared layer account for each fixed site exactly once per SKU',()=>{
  assert.deepEqual([grid.step,grid.rows,grid.cols],[381,4,8])
  assert.equal(grid.square(records.get('exhibit-415')),'—')
  for(const row of bill.total)for(const site of row.locations){
    if(areaLayer(site)!=='shared')assert.match(grid.square(site),/^[A-H][1-4]$/)
    if(site.sku==='vault')assert.notEqual(grid.zone(site,0),'全桌範圍')
  }
  const areas=areaRows(bill.total,'','shared',grid)
  for(const row of '1234')for(const col of 'ABCDEFGH')for(const k of ['deck','bench'])
    areas.push(...areaRows(bill.total,col+row,k,grid))
  for(const row of bill.total){
    const keep=row.locations.filter(q=>!q.moving)
    const focus=areas.filter(a=>a.row===row)
    const all=focus.flatMap(a=>a.indices)
    assert.equal(all.length,keep.length,row.product.sku)
    assert.equal(new Set(all).size,all.length)
    close(sum(keep,q=>charge(row.product,q).qty),sum(focus,a=>a.used))
  }
  const test=new Bill(room.products,items.filter(q=>!q.moving))
  assert.equal(test.fixedBoxes,bill.fixedBoxes)
  assert.equal(test.trainBoxes,0)
  assert.equal(test.rolling.length,0)
})

function tabulate(source,n){
  assert(source.startsWith('\ufeff"')&&source.endsWith('\r\n'))
  assert(!/undefined|NaN|�/.test(source))
  return source.slice(1,-2).split('\r\n').map(line=>{
    const cells=Array.from(line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g),m=>m[1].replaceAll('""','"'))
    assert.equal(cells.length,n,line)
    return cells
  })
}

test('All ten languages cover the room, dynamic site notes, product records and fabrication lists',()=>{
  const texts=new Set()
  function check(p){
    if(!p||p[0]===p[1]||texts.has(p[1]))return
    texts.add(p[1])
    assert.equal(tr(p,0),p[0])
    assert.equal(tr(p,1),p[1])
    const dynamic=/ · (?:Car \d+|#\d+ · [\d.]+ mm$|[A-D]-?\d+$)/.test(p[1])
    assert(lexicon[p[1]]||dynamic,p[1])
    for(const l of [...languages.keys()].slice(2)){
      const result=tr(p,l)
      assert(result.length>0,codeOf(l)+' '+p[1])
      if(dynamic)assert(!/ · Car | · #\d+ · /.test(result),result)
    }
  }
  check(room.title)
  for(const c of room.circuits)[c.name,c.stop.title].forEach(check)
  for(const [,zh,en] of room.signs)check([zh,en])
  for(const s of room.shots)check(s.name)
  for(const s of room.stock)[s.title,s.detail,s.facts].forEach(check)
  for(const page of room.catalogue)[page.title,page.subtitle,page.story].forEach(check)
  for(const p of room.products){
    for(const l of languages.keys())assert(matchesProduct(p,tr(p.title,l)),p.sku+' '+codeOf(l))
    for(const pair of [p.title,p.note,p.intro,p.contents])check(pair)
    for(const f of p.components??[])check(f.title)
  }
  for(const x of items)check(x.note)
  Object.values(headings).forEach(check)
  Object.values(patternLabels).forEach(check)
  Object.values(stockLabels).forEach(check)
  const stock=new Cupboard()
  stock.set('6006',2)
  const area=areaRows(bill.total,'D3','deck',grid)
  const compare=(get,n,nonlocalized)=>{
    function select(l){
      const [head,...body]=tabulate(get(l),n)
      assert(head.every(s=>s.trim()))
      assert(body.length>0)
      return body.map(row=>nonlocalized.map(i=>row[i]))
    }
    const source=select(0)
    for(const l of [...languages.keys()].slice(1))assert.deepEqual(select(l),source,codeOf(l))
  }
  compare(l=>bill.csv(l),22,[2,3,5,6,7,9,11,12,14,15,17,21])
  compare(l=>stock.shopping(bill.total,l),23,[1,2,4,5,8,9,10,11,12,13,16,18,19,21])
  compare(l=>areaCSV(area,'D3','deck',stock,l),19,[0,3,4,6,7,8,10,11,13,14,15,16,17])
  compare(bedCSV,26,Array.from({length:25},(_,i)=>i))
  for(const [sku] of longStock)compare(l=>stockCSV(used(sku),l),11,Array.from({length:10},(_,i)=>i))
  compare(cutCSV,22,Array.from({length:21},(_,i)=>i))
  compare(riserCSV,18,Array.from({length:17},(_,i)=>i))
  for(const sku of ['2500','riser','plinth','6006','mouth','10-1816','36722','harness'])
    compare(l=>placementCSV(used(sku),l,room.table),19,[0,2,3,5,8,9,10,11,12,13,14,15,16,18])
})

test('One stock length per cut, including unspliced feeds and a separate allowance for each lamp foot',()=>{
  for(const [sku,n,uncut] of [['122',24,3],['MBT08',47,1],['81203',195,0],['250-01-25',14,0]]){
    const row=used(sku),schedule=divideStock(row)
    assert.equal(schedule.packs,row.packs)
    assert.equal(schedule.uncut,uncut)
    assert.equal(row.locations.length,n)
    const picked=new Set()
    for(const {picks,used,left} of schedule.sticks){
      assert(left>=0&&picks.length>0)
      close(left+used,schedule.length)
      let start=0
      for(const q of picks){
        close(q.begin,start)
        close(q.end-q.begin,q.mm)
        assert(!picked.has(q.item.key))
        picked.add(q.item.key)
        start=q.end
      }
      close(start,used)
    }
    assert.equal(picked.size,n)
    close(sum(schedule.sticks,s=>s.used),row.used*1000)
    close(sum(schedule.sticks,s=>s.left)+uncut*schedule.length,row.spare*1000)
  }
  close(used('MBT08').used,1.23212)
  close(used('250-01-25').used,used('harness').used)
  close(used('122').used,(5*14*19+7*14.32*5)*.0011)
  assert.equal(readable(.0000711,'m²',0).unit,'mm²')
  assert.equal(readable(.0234,'m',1).quantity,'23.4')
})

test('Body materials leave the pooled rows on a swap, while shelf and lamp quantities stay fixed',()=>{
  const fresh=opening(photo.items)
  const now=new Bill(room.products,fresh)
  const body=fresh.filter(q=>q.moving&&q.materials?.some(r=>r.sku==='81203'))
  assert.equal(body.length,6)
  const want=used('81203').used-sum(body,q=>charge(used('81203').product,q).qty)
  for(const item of body)item.qty=0
  assert(now.refresh())
  close(now.rows.get('81203').used,want)
  close(now.rows.get('MBT08').used,used('MBT08').used)
  assert(now.rows.get('shed').used<used('shed').used)
  assert(now.rows.get('greenhouse').used<used('greenhouse').used)
  for(const item of body)item.qty=1
  assert(now.refresh())
  assert.equal(now.csv(0),bill.csv(0))
})

test('Credit loose boards and fittings, but never pool short rail scraps',()=>{
  const cupboard=new Cupboard()
  cupboard.set('6006',1)
  cupboard.setLoose(used('6006').product,'',4)
  assert.equal(used('6006').used,54)
  assert.equal(cupboard.plan(used('6006')).buy,4)
  assert.equal(cupboard.plan(used('6006')).spare,0)
  for(const code of ['390','391','392','393','2535','61103','C1212','B1393']){
    const r=used(code)
    cupboard.setLoose(r.product,'',Math.ceil(r.used))
    assert.equal(cupboard.plan(r).buy,0,code)
  }
  cupboard.set('2500',36)
  cupboard.setLoose(used('2500').product,'',2)
  const result=cupboard.plan(used('2500'))
  assert.equal(result.buy,1)
  assert.equal(result.loose,0)
  close(result.spare,37*.7493-27.238)
})
