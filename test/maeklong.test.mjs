import {test} from 'node:test'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/08/room.ts'
import {a,b,roads,feeders,marketS,marketCount,bridgeLeft,bridgeRight,front,cuts,blank,river,dockZ} from '../src/rooms/08/tracks.ts'
import {syncMarket,market,crossing,ferryPeriod} from '../src/rooms/08/experience.ts'
import {Railway,lengthOf} from '../src/core/operation.ts'
import {diff} from '../src/core/geometry.ts'
import {cutCSV,profileCSV,feederCSV} from '../src/rooms/08/schedule.ts'
import {count} from '../src/core/bill.ts'
import {Cupboard} from '../src/core/purchase.ts'
import {currentJourney,destination,launch,returnFromJourney,startJourney} from '../src/core/launch.ts'
import {DeltaWalk} from '../src/rooms/08/walk.ts'
import {languages,lexicon,tr} from '../src/i18n/index.ts'
import album from '../src/rooms/08/album.generated.json' with {type:'json'}
import journeys from '../src/rooms/08/journeys.generated.json' with {type:'json'}
import parts from '../src/rooms/08/parts.generated.json' with {type:'json'}

test('Tha Chin separates two closed railway circuits, each with two stations',()=>{
  for(const {path,route,pier} of roads){
    assert.ok(Math.abs(path.at(pier).z-dockZ)<1e-7)
    assert.ok(Math.abs(path.at(path.length-.001).x-path.at(0).x)<.002)
    assert.ok(Math.abs(path.at(path.length-.001).z-path.at(0).z)<.002)
    for(let s=0;s<path.length;s+=3){
      const p=path.at(s)
      assert.ok(path===a.path?p.x+15<river[0]:p.x-15>river[1])
      assert.ok(Math.abs(p.z)<room.table[2]/2-14&&Math.abs(p.x)<room.table[0]/2-14)
    }
    for(const stock of room.stock){
      for(const part of path.pieces)assert.ok(!part.radius||part.radius>=stock.minRadius)
      for(const q of [route.stop,...route.otherStops])assert.ok(lengthOf(stock)+12<=q.length)
    }
  }
  assert.equal(room.traffic[1].dir,-1)
  assert.equal(b.path.id,'B')
})

test('joint-free bridges, reproducible rail cuts and feeder positions',()=>{
  assert.equal(cuts.length,14)
  assert.equal(feeders.length,6)
  const p=room.products.find(p=>p.sku==='SL-300F')
  const row=count(p,cuts.map(c=>({part:{},qty:(c.end-c.start)/1000})))
  const remains=new Map()
  for(const {outer,stockNo,remnant} of cuts){
    const left=(remains.get(stockNo)??blank)-outer-1
    assert.ok(left>=0&&Math.abs(left-remnant)<1e-8)
    remains.set(stockNo,left)
  }
  assert.equal(row.packs,13)
  assert.equal(row.packs,remains.size)
  assert.ok(Math.abs(row.spare*1000-[...remains.values()].reduce((a,b)=>a+b,0))<1e-7)
  assert.equal(a.cuts[0].stockNo,a.cuts.at(-1).stockNo)
  const supply=new Cupboard()
  supply.set(p.sku,3)
  assert.equal(supply.plan(row).buy,10)
  for(const {path,cuts} of roads){
    let start=0
    for(const cut of cuts){
      assert.equal(cut.start,start)
      const p=path.at(start)
      if(path===a.path){
        assert.ok(p.x<bridgeLeft-5||p.x>bridgeRight+5)
        if(p.z===front)assert.ok(Math.abs(p.x+1157)>20)
      }
      assert.ok(cut.outer+1<=blank)
      assert.ok(cut.outer>=cut.end-cut.start-1e-6)
      start=cut.end
    }
    assert.ok(Math.abs(start-path.length)<1e-7)
  }
  assert.ok(cutCSV(1).includes('MK-A-09'))
  assert.ok(feederCSV(1).includes('MK-FB3'))
  assert.ok(profileCSV(1).includes('MK-S27'))
})

for(const stock of room.stock)for(const dir of [1,-1]){
  test('full market clearance and speed recovery '+stock.id+' × '+dir,()=>{
    const r=new Railway(room,[{stock:stock.id,circuit:'A',dir,hold:0,center:dir===1?98:2010,speed:56}])
    const t=r.active
    t.auto=false
    t.requested=55
    const visited=new Set(),half=lengthOf(stock)/2
    let peak=0
    for(let j=0;j<2600;j++){
      r.tick(.04)
      const state=syncMarket(r,.04)
      for(let i=0;i<marketCount;i++){
        if(Math.abs(diff(marketS(i)-t.s,a.path.length))<half+12){
          assert.equal(state.folded[i],1)
          visited.add(i)
        }
      }
      if(t.s+half>603&&t.s-half<1352)peak=Math.max(peak,t.v)
      if(t.travelled*dir>2100)break
    }
    assert.equal(peak,16)
    assert.equal(visited.size,marketCount)
    assert.equal(t.requested,55)
    assert.equal(t.v,55)
    assert.equal(market(r).clear,0)
  })
}

test('stopping under the roof, reversing and manually holding a stall closed',()=>{
  const r=new Railway(room,[{stock:'NKF',circuit:'A',dir:1,hold:0,center:marketS(13),speed:60}])
  const t=r.active
  assert.equal(t.v,16)
  t.auto=false;t.v=t.requested=0
  const m=syncMarket(r,0)
  assert.equal(m.folded[13],1)
  m.locked=true
  syncMarket(r,2)
  assert.equal(m.clear,marketCount)
  m.locked=false
  r.reverse()
  syncMarket(r,2)
  assert.equal(m.folded[13],1)
  assert.equal(m.folded[0],0)
  r.remove()
  syncMarket(r,2)
  assert.equal(m.clear,0)
})

test('the ferry dwells at both banks and never sails beyond the river',()=>{
  for(let i=0;i<=1000;i++){
    const t=i*ferryPeriod/1000
    const {pos:[x,y,z]}=crossing(t)
    assert.ok(x>=river[0]+40&&x<=river[1]-40&&Math.abs(y+26)<.22&&z>=dockZ&&z<=dockZ+19)
  }
  assert.equal(crossing(0).s,0)
  assert.equal(crossing(2.9).s,0)
  assert.equal(crossing(23).s,1)
  assert.equal(crossing(27).s,1)
  assert.equal(crossing(ferryPeriod).s,0)
})

test('all nine journeys board the advertised consist and obey the district limit',()=>{
  assert.equal(room.journeys.length,9)
  for(const j of room.journeys){
    const {rail:r}=launch(room,new URLSearchParams({journey:j.id}))
    assert.equal(r.active.stock.id,j.starts[0].stock)
    const t=r.trains.get('A'),half=lengthOf(t.stock)/2
    if(t.s+half>=603&&t.s-half<=1352)assert.ok(t.v<=16)
  }
})

test('leaving the stalls restores a partially closed crossing, a manual stop and all 27 indicators',()=>{
  const r=new Railway(room),t=r.active
  r.paused=true;r.time=13
  t.auto=false;t.v=t.requested=0;t.s=marketS(4)
  r.updateCrossings(0)
  r.crossings[0].gate=.45
  const m=syncMarket(r,0),folded=m.folded.slice(),clear=m.clear
  m.locked=true;m.trip=14
  assert.ok(clear>0&&clear<marketCount)
  const original=r.trains,crossings=r.crossings
  const walk=new DeltaWalk('stallwalk',r)
  assert.notEqual(r.trains,original)
  assert.equal(m.clear,0)
  for(const p of [0,.47,.96,1]){
    const {eye,target}=walk.frame(p)
    assert.ok([...eye,...target].every(Number.isFinite))
  }
  walk.finish()
  walk.finish(true)
  assert.equal(r.trains,original)
  assert.equal(r.crossings,crossings)
  assert.equal(r.crossings[0].gate,.45)
  assert.equal(r.active,t)
  assert.deepEqual([r.time,r.paused,t.s,t.auto,t.requested],[13,true,marketS(4),false,0])
  assert.deepEqual(m.folded,folded)
  assert.deepEqual([m.clear,m.trip,m.locked],[clear,14,true])
})

for(const [from,to,pier,bank] of [['A','B',b.pier,1],['B','A',a.pier,0]]){
  test('the ferry from '+from+' only moves train '+to+' to its landing',()=>{
    const r=new Railway(room),trains=r.trains
    r.selected=from;r.time=81.4
    const origin={...r.active},dest=trains.get(to)
    dest.requested=0
    const boat=new DeltaWalk('ferry',r)
    assert.ok(boat.canBoard)
    assert.equal(boat.destination,to)
    boat.frame(.5)
    assert.ok(Math.abs(crossing(r.time+market(r).trip).s-.5)<1e-7)
    boat.frame(1)
    boat.finish(true)
    assert.equal(r.trains,trains)
    assert.deepEqual(trains.get(from),origin)
    assert.equal(trains.get(to),dest)
    assert.deepEqual([dest.s,dest.v,dest.door],[pier,0,1])
    assert.ok(dest.hold>0&&dest.requested>0)
    assert.equal(crossing(r.time+market(r).trip).s,bank)
  })
}

test('an empty landing may be visited but cannot invent a train',()=>{
  const r=new Railway(room),trains=r.trains
  r.trains.get('B').v=0
  r.remove('B')
  assert.equal(trains.size,1)
  const boat=new DeltaWalk('ferry',r)
  assert.equal(boat.canBoard,false)
  boat.frame(1)
  boat.finish(true)
  assert.equal(r.trains,trains)
  assert.equal(r.selected,'A')
  assert.equal(trains.size,1)
})

test('direct links and multiple journeys keep the right return timetable',async()=>{
  const rooms=await Promise.all(Array.from({length:8},(_,i)=>import('../src/rooms/0'+(i+1)+'/room.ts').then(m=>m.room)))
  const links=[
    ...room.catalogue.map(p=>['album',p.id]),...room.stock.map(p=>['ride',p.id]),
    ...room.journeys.map(p=>['journey',p.id]),...room.products.filter(p=>p.sku.startsWith('mk-')).map(p=>['part',p.sku]),
    ...room.shots.filter(p=>!['all','top','service'].includes(p.id)).map(p=>['view',p.id]),
    ['walk','ferry'],['walk','stallwalk']
  ]
  for(const [k,v] of links)assert.equal(destination(new URLSearchParams({[k]:v}),rooms)?.id,'08',k+'='+v)
  assert.equal(destination(new URLSearchParams('view=orchard'),rooms)?.id,'02')
  const r=new Railway(room),trains=r.trains
  r.paused=true;r.time=45;r.selected='B'
  for(const j of room.journeys){
    assert.ok(startJourney(r,j.id))
    assert.equal(currentJourney(r),j.id)
    assert.notEqual(r.trains,trains)
  }
  assert.ok(returnFromJourney(r))
  assert.equal(r.trains,trains)
  assert.deepEqual([r.time,r.paused,r.selected],[45,true,'B'])
  assert.equal(returnFromJourney(r),false)
})

test('every exhibit and journey has a photo, and all room captions have ten languages',()=>{
  for(const [records,images,key] of [[room.catalogue,album,'id'],[room.journeys,journeys,'id'],[room.products,parts,'sku']]){
    for(const record of records)assert.match(images[record[key]],/^data:image\/webp;base64,UklGR/,record[key])
  }
  const items=[...room.stock,...room.catalogue,...room.products,...room.journeys,...room.circuits,
    ...room.shots,...room.circuits.flatMap(c=>[c.stop,...c.otherStops])]
  const fields=['title','name','subtitle','story','detail','intro','note','contents']
  const pairs=[room.title,...items.flatMap(p=>fields.map(k=>p[k]).filter(Array.isArray)),...room.signs.map(p=>p.slice(1))]
  for(const pair of pairs){
    assert.equal(lexicon[pair[1]]?.length,languages.length-2,pair[1])
    for(const i of languages.keys())assert.ok(tr(pair,i).trim().length>0,pair[1])
  }
  for(let i=2;i<languages.length;i++){
    assert.doesNotMatch(tr(['第 27 對 · ปลา','Pair 27 · ปลา'],i),/^Pair /)
    assert.match(tr(['第 27 對 · ปลา','Pair 27 · ปลา'],i),/27.*ปลา/)
    assert.match(tr(['MK-A-01 · #1 · 350 mm','MK-A-01 · #1 · 350 mm'],i),/^MK-A-01.*1.*350 mm$/)
  }
})
