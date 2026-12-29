import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Railway,cars,bodyPoint,carPin,pinInset,lengthOf,windowAt} from '../src/core/operation.ts'
import {destination,launch,startJourney,returnFromJourney,currentJourney} from '../src/core/launch.ts'
import {Bill} from '../src/core/bill.ts'
import {opening} from '../src/core/opening.ts'
import {languages,tr,lexicon} from '../src/i18n/index.ts'
import {room as valley} from '../src/rooms/01/room.ts'
import {room as alps} from '../src/rooms/02/room.ts'
import {room as mountain} from '../src/rooms/03/room.ts'
import {room} from '../src/rooms/04/room.ts'
import {base,arrival,boarding,niebuell,westerland,front,inside,supply,centerZ,half,run} from '../src/rooms/04/tracks.ts'
import {pilotIndex,parkingX,parkingZ,upper} from '../src/rooms/04/stock.ts'
import {wiring} from '../src/rooms/04/wiring.ts'
import {Tide,low,high,interval,tidalState,waterline} from '../src/rooms/04/tide.ts'
import {coastSites} from '../src/rooms/04/chart.ts'
import {Coast,channel,cols,step,seaLeft,seaBack,seaFront,fitWaterSection} from '../src/rooms/04/relief.ts'
import {Crossing,position,reach,pilotOffset,rideOf,roadTop,steering} from '../src/rooms/04/voyage.ts'
import album from '../src/rooms/04/album.generated.json' with {type:'json'}
import cover from '../src/rooms/04/cover.generated.json' with {type:'json'}
import plan from '../src/rooms/04/plan.generated.json' with {type:'json'}
import parts from '../src/rooms/04/parts.generated.json' with {type:'json'}
import trips from '../src/rooms/04/journeys.generated.json' with {type:'json'}

const close=(v,w,e=1e-6)=>assert.ok(Math.abs(v-w)<e,`${v} != ${w}`)
const layouts=[valley,alps,mountain,room]
const items=opening(plan.items)
const bill=new Bill(room.products,items)
const get=sku=>bill.rows.get(sku)
const coast=new Coast()
test('Sylt deep links open the correct island room and preserve the four-room entrance',()=>{
  const go=s=>destination(new URLSearchParams(s),layouts)?.id
  for(const q of ['room=4','ride=SYLT','album=407','journey=opening','journey=shuttle','part=fr-fence','tide=high','view=beacon'])assert.equal(go(q),'04',q)
  for(const [q,id] of [['lang=ja',undefined],['room=03&tide=4','03'],['ride=383','01'],['journey=trestle','02'],['view=sunrise','03']])assert.equal(go(q),id)
  for(const page of room.catalogue){
    const {rail:r,view}=launch(room,new URLSearchParams('ride='+page.id))
    assert.equal(view,'window')
    assert.equal(r.active.stock.id,page.stock)
    assert.equal([...r.trains.values()].filter(t=>t.stock.id===page.stock).length,1)
    assert.equal(r.selected,page.stock==='WATTIC'?'B':'A')
  }
  for(const trip of room.journeys){
    const {rail:r,view}=launch(room,new URLSearchParams('journey='+trip.id))
    assert.equal(view,trip.view)
    assert.equal(currentJourney(r),trip.id)
    assert.equal(r.trains.size,trip.single?1:2)
    assert.equal(r.selected,trip.line)
    assert.equal(returnFromJourney(r),true)
    assert.equal(r.active.stock.id,'SYLT')
    assert.equal(r.trains.size,2)
  }
})
test('The causeway uses two complete concentric UNITRACK circuits on level ground',()=>{
  assert.deepEqual(room.table,[5000,900,1500])
  assert.equal(room.scale,160)
  assert.equal(front-inside,33)
  for(const c of room.circuits){
    const r=c.id==='A'?381:348
    close(c.path.length,run*2+Math.PI*2*r)
    close(c.path.gap,0)
    assert.equal(c.path.minR,r)
    for(let s=0;s<c.path.length;s+=8){
      const p=c.path.at(s)
      close(p.y,0)
      close(coast.height(p.x,p.z),base)
      close(Math.hypot(Math.max(0,Math.abs(p.x)-half),p.z-centerZ),r)
    }
    for(const {side,s} of c.signals){
      const p=c.path.at(s)
      assert.equal(side,c.id==='A'?1:-1)
      assert.ok(Math.abs(p.x)<919)
    }
    assert.equal(c.tunnel.length,1)
    for(const s of c.tunnel[0])close(Math.abs(c.path.at(s).x),1845)
    for(const m of room.stock){
      assert.ok(lengthOf(m)+12<=c.stop.length)
      assert.ok(m.minRadius<=c.path.minR)
    }
  }
  for(const [sku,n] of [['20-140',12],['20-132',8],['20-000',60]]){
    assert.equal(get(sku).used,n)
    assert.equal(get(sku).packs,n/4)
    assert.equal(room.circuits.flatMap(c=>c.path.pieces).filter(p=>p.sku===sku).length,n)
  }
})
test('Each controller feeds opposite sides of one circuit through two of its three outputs',()=>{
  const kit=['22-018BK','22-082','24-833']
  for(const sku of kit)assert.equal(get(sku).used,2,sku)
  assert.equal(supply.length,4)
  for(const id of ['A','B']){
    const feeds=supply.filter(p=>p.line===id)
    assert.equal(feeds.length,2)
    close(feeds[0].x,-feeds[1].x)
    assert.ok(feeds[0].z>0&&feeds[1].z<0)
  }
  let extensions=0
  for(const f of supply){
    const {route,length,extension}=wiring.get(f.id)
    assert.deepEqual(route.at(-1),[f.x,-1.8,f.z])
    assert.equal(extension,Math.ceil((length*1.1-900)/900))
    extensions+=extension
  }
  assert.equal(get('24-825').used,extensions)
  assert.equal(get('24-818').used,4)
})
test('A full orbit on each track with all four trains in both directions keeps coupler pins joined',()=>{
  const r=new Railway(room)
  for(const c of room.circuits)for(const model of room.stock)for(const dir of [-1,1]){
    const t=r.make(c.id,model.id,dir)
    for(t.s=0;t.s<c.path.length;t.s+=21){
      const consist=cars(t)
      for(let j=0;j<consist.length;j++){
        const q=consist[j],v=model.vehicles[j]
        assert.ok(Number.isFinite(q.pose.a))
        close(Math.hypot(...['x','z'].map(k=>q.bogies[0][k]-q.bogies[1][k])),v.pivot,.0001)
        if(j){
          const a=carPin(consist[j-1],-1),b=carPin(q,1)
          close(Math.hypot(...a.map((p,k)=>p-b[k])),pinInset*2,.0002)
        }
        // The four body corners and inner midpoints bound the swept
        // envelope of each straight carbody through both tangent transitions.
        for(const u of [-.5,0,.5])for(const side of [-1,1]){
          const [x,,z]=bodyPoint(q,q.length*u,0,side*v.width/2)
          const radial=Math.hypot(Math.max(0,Math.abs(x)-half),z-centerZ)
          assert.ok(radial>(c.id==='A'?364:331)&&radial<(c.id==='A'?399:365),model.id+' '+radial)
        }
      }
    }
  }
})
test('Tide follows simulated minutes through midnight, manual holds and the second high water',()=>{
  const tide=new Tide()
  tide.tick(1438)
  tide.seek('low')
  assert.equal(tide.y,low)
  tide.tick(0)
  assert.equal(tide.y,low)
  tide.seek('auto')
  tide.tick(interval/4)
  close(tide.level,.5)
  assert.ok(tide.flood)
  tide.tick(interval/2)
  close(tide.y,high)
  assert.ok(!tide.flood)
  tide.tick(interval)
  close(tide.y,low)
  tide.tick(1439)
  const x=tide.phase
  tide.tick(2)
  close((tide.phase-x+1)%1,3/interval)
  tide.seek('high')
  tide.tick(257)
  assert.equal(tide.level,1)
  tide.seek('32.5')
  close(tide.level,.325)
  tide.seek('999');close(tide.y,high)
  tide.seek('-10');close(tide.y,low)
  tide.seek('bad');close(tide.y,low)
})
test('The wet fascia follows the same sloping bed as the last terrain row, even at partial crossings',()=>{
  const profile=Array.from({length:cols+1},(_,i)=>Math.fround(coast.height(seaLeft+i*step,seaFront)))
  const vertices=new Float32Array(cols*12+1)
  vertices[cols*12]=31
  const levels=Array.from({length:101},(_,i)=>low+(high-low)*i/100)
  levels.push(...profile.filter(h=>h>=low&&h<=high))
  for(const y of levels){
    fitWaterSection(coast,y,vertices)
    let crossings=0
    for(let i=0;i<cols;i++){
      const j=i*12,x=seaLeft+i*step,a=profile[i],b=profile[i+1]
      const u=vertices[j],v=vertices[j+9]
      assert.ok(u>=x&&v<=x+step&&u<=v)
      assert.equal(vertices[j+3],u)
      assert.equal(vertices[j+6],v)
      assert.equal(vertices[j+1],0)
      assert.equal(vertices[j+10],0)
      const left=vertices[j+4],right=vertices[j+7]
      assert.ok(left<=0&&right<=0)
      if(a>=y&&b>=y){
        assert.equal(left,0)
        assert.equal(right,0)
        continue
      }
      // The only non-zero triangles are bounded by the soil and the
      // surface. Dry endpoints must meet the interpolated shoreline.
      close(y+left,a+(b-a)*(u-x)/step,3e-5)
      close(y+right,a+(b-a)*(v-x)/step,3e-5)
      if(a<y)assert.equal(u,x)
      if(b<y)assert.equal(v,x+step)
      if((a<y)!==(b<y))crossings++
    }
    assert.ok(crossings>=2)
    assert.equal(vertices[cols*12],31)
  }
})
test('Low tide leaves winding water channels. High water submerges mudflats but neither rail',()=>{
  let permanent=0,exposed=0,dry=0
  for(let z=seaBack;z<=seaFront;z+=4){
    for(let x=-789;x<790;x+=5){
      const y=coast.height(x,z)
      if(y<low)permanent++
      else if(y<high)exposed++
      else dry++
      assert.ok(Number.isFinite(channel(x,z))&&Number.isFinite(y))
    }
  }
  for(const count of [permanent,exposed,dry])assert.ok(count>9000)
  assert.ok(exposed>permanent*.31)
  for(const x of [-821,-531,-5,91,331,686,895])for(const z of [front,inside])assert.ok(coast.height(x,z)>high+15)
})
test('A motorist boards from the road, rides the upper deck, then rolls out at Westerland',()=>{
  const r=new Railway(room),mine=r.active
  r.paused=true;mine.v=12;mine.s=1582
  const camera=startJourney(r,'shuttle'),t=r.active
  assert.equal(camera.view,'load')
  close(t.s,boarding)
  const trip=new Crossing(r,t)
  const advance=(sec,dt=.05)=>{
    for(let d=0;d<sec-1e-8;d+=dt){r.tick(Math.min(sec-d,dt));trip.tick(r)}
  }
  const locked=()=>{
    assert.equal(t.loading,true)
    assert.equal(r.place('A','WATTIC',1,true),'loading')
    assert.equal(r.remove(),'loading')
    assert.equal(r.reverse(),'loading')
    r.throttle(80);r.cruise()
    assert.equal(t.requested,0);assert.equal(t.v,0)
  }
  const driver=()=>{
    const ref=t.passengerPoint(pilotIndex,parkingX,upper,parkingZ)
    return bodyPoint(cars(t)[pilotIndex],...ref)
  }
  const first=driver()
  close(first[0],niebuell+pilotOffset-reach)
  close(first[1],roadTop)
  assert.equal(rideOf(t),trip)
  locked()
  advance(3.7)
  assert.ok(driver()[0]>first[0])
  r.paused=true
  const progress=trip.progress
  advance(3)
  close(trip.progress,progress)
  r.paused=false
  advance(5.65)
  assert.equal(trip.phase,'ready')
  assert.equal(windowAt(t).car,pilotIndex)
  close(driver()[0],niebuell+pilotOffset)
  close(driver()[1],upper);close(driver()[2],front)
  locked()
  advance(6)
  assert.equal(trip.phase,'cross')
  assert.equal(t.callAt,arrival)
  assert.ok(t.s>boarding&&t.s<arrival)
  close(driver()[1],upper)
  advance(25)
  assert.equal(trip.phase,'unload')
  locked()
  close(t.s,arrival)
  advance(12)
  assert.equal(trip.phase,'landed')
  close(driver()[0],westerland+pilotOffset+reach)
  close(driver()[1],roadTop)
  assert.equal(t.callAt,undefined)
  startJourney(r,'opening')
  assert.equal(r.trains.size,1)
  assert.equal(r.active.stock.id,'DEICH27')
  assert.equal(returnFromJourney(r),true)
  assert.equal(r.active,mine)
  assert.equal(r.paused,true)
  assert.equal(mine.v,12)
  assert.equal(mine.s,1582)
  assert.equal(returnFromJourney(r),false)
})
test('The ramp and turn have continuous heights and a level sill at both ends',()=>{
  let last=position(-reach)
  for(let x=-reach;x<=reach;x+=.2){
    const q=position(x)
    assert.ok(Math.abs(q.pitch)<.19)
    assert.ok(Math.abs(q.y-last.y)<.039)
    assert.ok(Math.abs(q.yaw-last.yaw)<.012)
    assert.ok(q.z>=parkingZ&&q.z<=parkingZ+31)
    last=q
  }
  for(const x of [-reach,0,reach]){
    close(position(x).pitch,0)
    close(position(x).yaw,0)
    close(position(x).y,x?roadTop:upper)
  }
})
test('Pilot tyre rotation follows the ramp length and front wheels straighten on the deck',()=>{
  let arc=0
  for(let d=1;d<=reach;d++){
    const p=position(d-1),q=position(d)
    arc+=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)
    close(steering(d).roll,-arc/1.943)
    close(steering(d).roll,-steering(-d).roll)
    assert.ok(Number.isFinite(steering(d).angle))
  }
  assert.ok(arc>reach)
  for(const d of [-reach,0,reach])close(steering(d).angle,0)
  assert.ok(steering(14).angle*steering(51).angle<0)
})
test('The inspection tide is temporary and rear feeders and tracks have a service view',()=>{
  const rail=new Railway(room)
  const tide=tidalState(rail)
  tide.seek('high')
  for(const sku of ['fr-gull','fr-groyne','fr-watt']){
    close(waterline(rail,sku),low)
    close(waterline(rail),high)
    assert.equal(tide.auto,false)
  }
  for(const sku of ['fr-ship','fr-wind'])close(waterline(rail,sku),high)
  const covered=sku=>get(sku).locations.filter(q=>q.underCover)
  assert.deepEqual(covered('24-818').map(p=>p.key),['F-A2','F-B2'])
  assert.equal(covered('20-000').length,30)
  assert.equal(covered('24-825').length,0)
})
test('Room plates, installation IDs, order pack counts and paper thumbnails agree',()=>{
  assert.ok(items.length>1400)
  for(const {sku,view,x,z} of coastSites){
    const p=get(sku).locations[0]
    close(p.pos[0],x);close(p.pos[2],z)
    assert.ok(room.shots.some(s=>s.id===view))
  }
  assert.equal(new Set(items.map(q=>q.key)).size,items.length)
  assert.equal(get('fr-ramp').used,2)
  assert.equal(get('fr-wind').used,3)
  assert.equal(get('fr-sheep').used,70)
  assert.equal(get('fr-fest').used,1)
  assert.equal(get('723611').used,4)
  assert.equal(get('6260043').used,3)
  assert.equal(get('N33251').locations.length,6)
  assert.equal(get('N33251').used,3)
  assert.equal(get('N33251').packs,3)
  assert.equal(get('066952').packs,Math.ceil(get('066952').used/2))
  for(const p of room.products){
    if(p.sku.startsWith('fr-')){assert.equal(p.pack,0);assert.equal(p.availability,'handmade')}
    assert.ok(parts[p.sku],p.sku)
  }
  for(const id of room.journeys)assert.ok(trips[id.id])
  for(const entry of room.catalogue)assert.ok(album[entry.id])
  for(const pic of [cover.card,cover.entry,plan.bench,plan.photo,plan.service,...Object.values(album),...Object.values(parts),...Object.values(trips)]){
    assert.match(pic,/^data:image\/webp;base64,UklGR/)
    assert.ok(pic.length>400)
  }
})
test('All ten translations cover the Sylt room, stories, position captions and purchasing descriptions',()=>{
  const localized=pair=>{
    if(!pair||!pair[1]||pair[0]===pair[1]||pair[1].includes(' · Car '))return
    assert.equal(lexicon[pair[1]]?.length,8,pair[1])
    languages.forEach((_,i)=>assert.ok(tr(pair,i).trim(),pair[1]))
  }
  localized(room.title)
  room.circuits.forEach(c=>[c.name,c.stop.title].forEach(localized))
  room.shots.forEach(q=>localized(q.name))
  room.journeys.forEach(q=>localized(q.title))
  room.catalogue.forEach(q=>[q.title,q.subtitle,q.story].forEach(localized))
  room.stock.forEach(q=>[q.title,q.detail,q.facts].forEach(localized))
  room.products.forEach(q=>[q.title,q.note,q.contents,q.intro].forEach(localized))
  for(const [,zh,en] of room.signs)localized([zh,en])
  for(const p of items)localized(p.note)
  languages.forEach((_,i)=>assert.doesNotMatch(bill.csv(i),/undefined|NaN|�/))
})
