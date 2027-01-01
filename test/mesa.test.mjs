import {test} from 'node:test'
import assert from 'node:assert/strict'
import {diff} from '../src/core/geometry.ts'
import {Railway,cars,carPin,pinInset,lengthOf,windowAt,canBoard} from '../src/core/operation.ts'
import {Passenger} from '../src/core/passenger.ts'
import {cabinSpace} from '../src/rooms/01/boarding.ts'
import {destination,launch,startJourney,returnFromJourney,currentJourney} from '../src/core/launch.ts'
import {Bill} from '../src/core/bill.ts'
import {opening} from '../src/core/opening.ts'
import {belowDeck} from '../src/core/locations.ts'
import {languages,tr,lexicon} from '../src/i18n/index.ts'
import {room} from '../src/rooms/06/room.ts'
import {width,depth,west,front,spacing,range,depotX,gallup,nightRunMinutes,nightSpeed,
  spanLength,spanX,xBreak,feeders,wiring,trackLength} from '../src/rooms/06/tracks.ts'
import album from '../src/rooms/06/album.generated.json' with {type:'json'}
import cover from '../src/rooms/06/cover.generated.json' with {type:'json'}
import plan from '../src/rooms/06/plan.generated.json' with {type:'json'}
import parts from '../src/rooms/06/parts.generated.json' with {type:'json'}
import trips from '../src/rooms/06/journeys.generated.json' with {type:'json'}

const rooms=await Promise.all(['01','02','03','04','05','06'].map(async id=>(await import('../src/rooms/'+id+'/room.ts')).room))
const items=opening(plan.items),bill=new Bill(room.products,items)
const rows=sku=>bill.rows.get(sku)
const close=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,a+' differs from '+b)
const mm=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const trip=journey=>launch(room,new URLSearchParams({journey}))

test('Red Mesa deep links pick the right railway, coach and direction in the six-room entrance',()=>{
  const dest=q=>destination(new URLSearchParams(q),rooms)?.id
  assert.equal(dest('lang=fr'),undefined)
  for(const q of ['room=6','room=06','part=nm-hotel','view=redrock','part=176-2121',
    ...room.journeys.map(q=>'journey='+q.id),...room.stock.map(v=>'ride='+v.id),
    ...room.catalogue.map(q=>'album='+q.id)])assert.equal(dest(q),'06',q)
  assert.equal(dest('view=porter'),'02')
  assert.equal(dest('room=06&view=porter'),'06')
  for(const page of room.catalogue){
    const {rail:r,view}=launch(room,new URLSearchParams({ride:String(page.id)}))
    assert.equal(r.active.stock.id,page.stock)
    const goods=page.stock==='FREIGHT'
    assert.equal(view,'window')
    assert.equal(r.selected,goods?'B':'A')
    assert.equal(r.active.dir,goods?-1:1)
    assert.equal(new Set([...r.trains.values()].map(t=>t.stock.id)).size,2)
    assert.equal(windowAt(r.active).car,canBoard(r.active.stock,page.car)?page.car:r.active.stock.window.car)
    assert.ok(page.sources.length>=2)
    page.sources.forEach(u=>assert.equal(new URL(u).protocol,'https:'))
  }
})

test('The two level R481 loops close with uncut sectional track and retain their edge clearances',()=>{
  assert.deepEqual(room.table,[5260,914,2060])
  assert.deepEqual([room.scale,room.gauge],[160,9])
  const [a,b]=room.circuits
  close(a.path.length,36*248+2*Math.PI*481)
  close(b.path.length-a.path.length,8*62)
  close(trackLength,72*248+8*62+4*Math.PI*481)
  const tally=new Map()
  for(const [i,{path}] of room.circuits.entries()){
    assert.equal(path.loop,true)
    close(path.gap,0)
    close(diff(path.start.a-path.end.a),0)
    close(path.minR,481)
    close(path.at(0).z,front+i*spacing)
    for(const p of path.pieces){
      tally.set(p.sku,(tally.get(p.sku)??0)+1)
      if(p.sku==='20-160'){close(p.radius,481);close(Math.abs(p.sweep),Math.PI/12)}
      else assert.equal(p.length,p.sku==='20-000'?248:62)
    }
    for(let s=0;s<path.length;s+=8){
      const {x,y,z}=path.at(s)
      close(range(x,z),0)
      close(y,0)
      assert.ok(Math.abs(x)<width/2-100&&Math.abs(z)<depth/2-200)
    }
    const bridge=path.pieces.filter(p=>p.origin.z===front+i*spacing&&p.origin.x>=xBreak[0]&&p.origin.x<xBreak[1])
    assert.equal(bridge.length,3)
    close(bridge.reduce((n,p)=>n+p.length,0),spanLength)
  }
  for(const [sku,n,packs] of [['20-000',72,18],['20-040',8,2],['20-160',48,12]]){
    assert.equal(tally.get(sku),n)
    assert.equal(rows(sku).used,n)
    assert.equal(rows(sku).packs,packs)
  }
})

test('Every consist fits either platform and all drawbars keep their pin spacing around both loops',()=>{
  for(const m of room.stock)for(const [index,c] of room.circuits.entries()){
    assert.ok(lengthOf(m)+12<=c.stop.length)
    assert.ok(m.minRadius<=c.path.minR)
    const t=new Railway(room,[{...room.traffic[index],stock:m.id}]).trains.get(c.id)
    for(t.s=0;t.s<c.path.length;t.s+=47){
      const consist=cars(t)
      assert.equal(consist.length,m.lengths.length)
      for(let i=1;i<consist.length;i++){
        close(mm(carPin(consist[i-1],-1),carPin(consist[i],1)),2*pinInset,.00013)
      }
    }
  }
})

test('At the steel bridge the two locomotive centres pass abreast near midspan',()=>{
  const {rail:r}=trip('steelmeet')
  r.tick(2.45)
  const [a,b]=['A','B'].map(k=>cars(r.trains.get(k))[0].pose)
  close(a.x,b.x,1)
  close(a.x,spanX,10)
  close(b.z-a.z,62)
  assert.equal(rows('nm-bridge').used,3)
  assert.equal(rows('nm-deck').used,1)
  const normal=new Railway(room),train=normal.active
  normal.tick(5)
  assert.ok(train.hold>0&&train.door>0)
  assert.ok(normal.trains.get('B').travelled<0)
  normal.tick(4)
  assert.ok(train.v>0&&train.travelled>0&&train.door===0)
  normal.tick(117)
  close(train.s,west(depotX),.1)
  assert.ok(train.hold>0&&train.door>0&&train.laps===1)
})

test('No. 17 reaches Gallup after 147 running seconds without a station call, even after a pause',()=>{
  assert.equal(nightRunMinutes,(19*60+42)-(17*60+15))
  for(const fps of [15,60,90]){
    const {rail:r}=trip('sundown'),t=r.active
    close(t.s,west(depotX))
    assert.equal(windowAt(t).car,6)
    assert.equal(t.hold,0)
    for(let i=0;i<147*fps;i++){
      if(i===30*fps){
        r.paused=true
        const p=t.s
        r.tick(12)
        close(t.s,p);close(r.time,30)
        r.paused=false
      }
      r.tick(1/fps)
      assert.equal(t.hold,0)
      if(i===146*fps)assert.ok(t.s<gallup)
    }
    close(t.v,nightSpeed)
    close(t.s,gallup,.6)
    close(t.travelled,t.s-west(depotX))
    close(r.time,147)
    assert.ok(t.s>=gallup&&t.door===0)
    r.tick(.3)
    assert.ok(t.s>gallup+12)
  }
})

test('Journeys switch without duplicating trains and preserve the pre-trip timetable on return',()=>{
  const r=new Railway(room)
  r.tick(17);r.selected='B';r.paused=true
  const original=r.trains,active=r.active,old=active.s
  for(const j of room.journeys){
    const frame=startJourney(r,j.id)
    assert.equal(currentJourney(r),j.id)
    assert.equal(r.selected,j.line)
    assert.equal(frame.view,j.view)
    assert.equal(r.active.stock.id,j.starts[0].stock)
    assert.equal(r.active.dir,j.line==='B'?-1:1)
    if(j.car!==undefined)assert.equal(windowAt(r.active).car,j.car)
    assert.equal(r.trains.size,2)
    assert.equal(r.paused,false)
    r.tick(4)
  }
  assert.ok(returnFromJourney(r))
  assert.equal(currentJourney(r),undefined)
  assert.equal(r.trains,original)
  assert.equal(r.active,active)
  close(active.s,old)
  close(r.time,17)
  assert.ok(r.paused)
  assert.equal(returnFromJourney(r),false)
})

test('Walking out of the glass dome lowers the eye smoothly to the ordinary aisle in either direction',()=>{
  const {rail:r}=trip('domeride')
  const seat=windowAt(r.active),saloon=cabinSpace(r.active.stock,seat)
  for(const end of [-1,1]){
    const p=new Passenger(seat,saloon,end)
    close(p.y,27)
    p.centre()
    close(p.y,29.45)
    for(let i=0;i<50;i++){
      const old=p.y
      p.step(0,end,1,0)
      assert.ok(p.y<=old&&p.y>=old-1.04)
    }
    close(p.y,19.18)
    p.step(0,end,-50,0)
    close(p.y,29.45)
  }
  const freight=trip('cupola').rail.active
  assert.equal(windowAt(freight).car,11)
  assert.equal(canBoard(freight.stock,0),false)
  assert.equal(canBoard(freight.stock,10),false)
  assert.equal(canBoard(freight.stock,11),true)
})

test('The underside plan uses one pin per connector and no zero-length cable section',()=>{
  assert.equal(feeders.length,4)
  assert.equal(wiring.size,8)
  for(const f of feeders){
    const ext=Math.max(0,Math.ceil(f.length*1.1/900)-1)
    assert.equal(f.extension,ext)
    assert.ok(f.path.pieces.some(p=>Math.abs(p.s-f.s)<1e-5))
    const ids=[...Array.from({length:ext},(_,i)=>'X-'+f.id+'-'+(i+1)),f.id]
    let last=f.route[0],dist=0
    for(const key of ids){
      const {sku,anchor,route}=wiring.get(key)
      const item=rows(sku).locations.find(p=>p.key===key)
      assert.ok(item,key)
      assert.equal(item.qty,1)
      assert.equal(belowDeck(item),key!==f.id)
      close(mm(item.pos,anchor),0,.02)
      close(mm(last,route[0]),0)
      let len=0
      for(let j=1;j<route.length;j++){
        const d=mm(route[j],route[j-1])
        assert.ok(d>.01)
        len+=d
      }
      assert.ok(len*1.1<=900)
      last=route.at(-1)
      dist+=len
    }
    close(dist,f.length)
    close(mm(last,[f.at.x,-2,f.at.z]),0)
  }
  for(const [sku,n] of [['24-818',4],['24-825',4],['24-833',2],['22-018BK',2],['22-082',2]]){
    assert.equal(rows(sku).used,n)
    assert.equal(rows(sku).locations.length,n)
    assert.equal(rows(sku).packs,n)
  }
  assert.equal(room.shots.find(q=>q.id==='service').below,true)
})

test('The opening bill pools the eight-car set and excludes unplaced excursion stock',()=>{
  assert.equal(new Set(items.map(p=>p.key)).size,items.length)
  assert.equal(rows('106-083').packs,1)
  assert.equal(rows('106-083').used,8)
  assert.equal(rows('176-2121').used,1)
  assert.equal(rows('176-2211').used,1)
  assert.equal(rows('nm-van').used,1)
  for(const k of ['nm-northern','nm-hi','nm-tender','nm-excursion'])assert.equal(rows(k).used,0)
  assert.equal(rows('nm-rock').used,34)
  assert.ok(rows('nm-scrub').used>1000)
  for(const p of room.products){
    if(p.sku.startsWith('nm-'))assert.equal(p.availability,'handmade',p.sku)
    assert.ok(rows(p.sku))
  }
})

test('All Red Mesa plates, hand-built parts and ten languages are included offline',()=>{
  assert.equal(languages.length,10)
  assert.equal(room.journeys.length,10)
  assert.equal(room.catalogue.length,9)
  assert.deepEqual(Object.keys(album).sort(),room.catalogue.map(e=>String(e.id)).sort())
  assert.deepEqual(Object.keys(parts).sort(),room.products.map(e=>e.sku).sort())
  assert.deepEqual(Object.keys(trips).sort(),room.journeys.map(e=>e.id).sort())
  assert.equal(new Set([plan.bench,plan.photo,plan.service]).size,3)
  for(const pic of [cover.entry,cover.card,plan.bench,plan.photo,plan.service,...Object.values(album),...Object.values(parts),...Object.values(trips)]){
    assert.ok(pic.startsWith('data:image/webp;base64,UklGR')&&pic.length>400)
  }
  const translated=pair=>{
    if(!pair?.[1]||pair[0]===pair[1])return
    assert.equal(lexicon[pair[1]]?.length,8,pair[1])
    languages.forEach((_,i)=>assert.ok(tr(pair,i).trim(),pair[1]))
  }
  translated(room.title)
  room.circuits.forEach(c=>[c.name,c.stop.title].forEach(translated))
  room.shots.forEach(s=>translated(s.name))
  room.journeys.forEach(j=>translated(j.title))
  room.stock.forEach(v=>[v.title,v.detail,v.facts].forEach(translated))
  room.products.forEach(p=>[p.title,p.contents,p.intro,p.note].forEach(translated))
  room.catalogue.forEach(e=>[e.title,e.subtitle,e.story].forEach(translated))
  room.signs.forEach(([,zh,en])=>translated([zh,en]))
  languages.forEach((_,i)=>assert.doesNotMatch(bill.csv(i),/undefined|NaN|�/))
})
