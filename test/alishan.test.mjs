import {test} from 'node:test'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/03/room.ts'
import {room as valley} from '../src/rooms/01/room.ts'
import {room as alpine} from '../src/rooms/02/room.ts'
import {Bill} from '../src/core/bill.ts'
import {opening} from '../src/core/opening.ts'
import {TableGrid,onWall} from '../src/core/locations.ts'
import {Railway,cars,cab,lengthOf,carPin,pinInset,windowAt} from '../src/core/operation.ts'
import {launch,destination,startJourney,returnFromJourney} from '../src/core/launch.ts'
import {diff,offset} from '../src/core/geometry.ts'
import {alignTrain,relocate,callsAround} from '../src/core/mountain.ts'
import {bridgeDeck,railSection} from '../src/core/wheel-sound.ts'
import {follow} from '../src/core/chase.ts'
import {tunnelExit} from '../src/render/table-view.ts'
import {projectRail,elevationProfile} from '../src/ui/plan.ts'
import {width,depth,path,point,route,site,stations,interpolated,summit,tunnels,bridges,folds,inTunnel,onBridge,
  lead,runout,tails,stockLength} from '../src/rooms/03/tracks.ts'
import {cuts,stockUsed,yards,split,straightLength} from '../src/rooms/03/alignment.ts'
import {wiring,joints} from '../src/rooms/03/wiring.ts'
import {cutCSV,cutNote} from '../src/rooms/03/schedule.ts'
import {Land} from '../src/rooms/03/land.ts'
import * as T from 'three'
import {cypresses} from '../src/rooms/03/giants.ts'
import {zhushan} from '../src/rooms/03/zhushan.ts'
import {Shop} from '../src/render/workshop.ts'
import {Walkway} from '../src/rooms/03/walk.ts'
import {tr,languages,lexicon} from '../src/i18n/index.ts'
import plan from '../src/rooms/03/plan.generated.json' with {type:'json'}
import parts from '../src/rooms/03/parts.generated.json' with {type:'json'}
import cover from '../src/rooms/03/cover.generated.json' with {type:'json'}
import photos from '../src/rooms/03/stops.generated.json' with {type:'json'}
import album from '../src/rooms/03/album.generated.json' with {type:'json'}
import prints from '../src/rooms/03/journeys.generated.json' with {type:'json'}

const landmarks='嘉義 北門 鹿麻產 竹崎 木履寮 樟腦寮 獨立山 梨園寮 交力坪 水社寮 奮起湖 多林 十字路 屏遮那 第一分道 第二分道 二萬平 神木 阿里山 沼平 對高岳 祝山'.split(' ')
const fixed=opening(plan.items),bill=new Bill(room.products,fixed)
const rough=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<tol,`${a} differs from ${b}`)
const distance=(p,q)=>Math.hypot(...p.map((n,i)=>n-q[i]))
const here=p=>[p.x,p.y,p.z]
const from=q=>launch(room,new URLSearchParams(q))
const land=new Land()

test('Alishan follows the twenty stations from Chiayi to Zhushan and marks the four reversals',()=>{
  assert.equal(room.id,'03')
  assert.deepEqual(room.table,[4000,865,2000])
  assert.equal(room.scale,150)
  assert.equal(room.gauge,9)
  assert.equal(path.loop,false)
  assert.deepEqual(stations.map(q=>q.title[0]),landmarks)
  assert.equal(stations.filter(q=>!['first','second'].includes(q.id)).length,20)
  assert.deepEqual(stations.filter(q=>q.fold).map(q=>q.id),['first','second','shenmu','alishan'])
  assert.equal(new Set(stations.map(q=>q.id)).size,stations.length)
  assert.equal(stations[0].altitude,30)
  assert.equal(site('fenqihu').altitude,1403)
  assert.equal(site('alishan').altitude,2216)
  assert.equal(site('zhushan').altitude,2451)
  for(const [i,p] of stations.entries()){
    if(i>0)assert(p.s>stations[i-1].s&&p.km>stations[i-1].km)
    rough(interpolated(p.s).altitude,p.altitude)
    rough(interpolated(p.s).km,p.km)
    assert(p.story[0].length>=20)
    assert(p.story[1].length>=56)
    assert.equal(inTunnel(p.s),false,p.id)
    if(p.dwell)rough(path.at(p.s).incline,0)
  }
  assert.equal(tunnels.filter(([a,b])=>a>site('zhangnaoliao').s&&b<site('dulishan').s).length,8)
  assert.equal(tunnels.length,14)
  assert.equal(bridges.length,5)
  assert(path.minR>=Math.max(...room.stock.map(m=>m.minRadius)))
  assert(path.length>29000&&summit-path.start.y>640)
  assert.equal(elevationProfile(route).high,summit)
})

test('No rail is buried, suspended or outside the table at 2 mm intervals including both shoulders',()=>{
  let probes=0
  for(let s=0;s<=path.length;s+=2){
    const p=path.at(s)
    assert(p.incline>=-1e-10&&Math.tan(p.incline)<=.0310001)
    for(const u of [-11,0,11]){
      const [x,y,z]=point(s,0,0,u),d=land.height(x,z)-y
      assert(Math.abs(x)<width/2&&Math.abs(z)<depth/2)
      if(inTunnel(s)){
        const portal=tunnels.some(([a,b])=>Math.abs(a-s)<16||Math.abs(b-s)<16)
        if(!portal)assert(d>=27,`tunnel cover ${s}/${u}: ${d}`)
      }else if(!inTunnel(s,12)){
        assert(d<=(onBridge(s)?-4:-.55),`burial ${s}/${u}: ${d}`)
        if(!onBridge(s,14))assert(d>=-12.5,`rail support ${s}/${u}: ${d}`)
      }
      probes++
    }
  }
  assert(probes>43000)
  for(const p of [...yards,...tails])for(const q of p.samples(4))
    assert(Math.abs(q.x)+13<width/2&&Math.abs(q.z)+13<depth/2)
})

test('The open line does not wrap in the drag overlay and each reversal keeps a whole consist on its lead',()=>{
  const hit=projectRail(route,([x,,z])=>[x,z],path.end.x,path.end.z,true)
  assert(hit.d<.12&&hit.s>path.length-.12)
  assert(projectRail(route,([x,,z])=>[x,z],-673,273,true).d>50)
  for(const m of room.stock){
    assert(lengthOf(m)/2+12<runout&&lengthOf(m)/2+20<lead)
    for(const [i,q] of folds.entries()){
      for(let u=0;u<=lead;u+=2)rough(distance(here(path.at(q-u)),here(path.at(q+u))),0)
      const tail=tails[i]
      assert.equal(tail.length,runout)
      rough(distance(here(tail.start),here(path.at(q))),0)
      for(const dir of [-1,1]){
        const r=new Railway(room)
        assert.equal(r.place('A',m.id,dir,true),undefined)
        const t=r.active
        const stop=stations.find(s=>s.s===q)
        relocate(t,stop,dir)
        const original=cars(t),front=cab(t,original)[1]
        r.tick(t.hold+.0001)
        r.tick(1/60)
        const after=cars(t)
        assert.equal(cab(t,after)[1],-front)
        assert.equal(t.leg,dir===1?i+1:i)
        after.forEach((car,k)=>{
          assert(distance(here(car.pose),here(original[k].pose))<.01)
          assert(Math.abs(diff(car.pose.a-original[k].pose.a))<1e-6)
          rough(distance(...car.bogies.map(here)),m.vehicles[k].pivot)
          if(k)rough(distance(carPin(after[k-1],-1),carPin(car,1)),2*pinInset,.001)
        })
      }
    }
  }
})

test('All four trains dwell in order, wait at sunrise, then run back to Chiayi',()=>{
  const local=stations.filter(q=>q.dwell).map(q=>q.id)
  for(const m of room.stock){
    const r=new Railway(room,[{...room.traffic[0],stock:m.id}]),t=r.active
    const ride=(dir,expected)=>{
      const calls=[]
      const start=t.laps,time=r.time
      while(t.laps===start&&r.time-time<1100){
        const prev=t.s
        r.tick(.25)
        assert.equal(t.dir,dir)
        assert((t.s-prev)*dir>=0)
        assert(t.v>=0&&t.v<=Math.min(route.speed,m.limit))
        if(!t.v&&t.lastStop==='station'){
          const {here,stopped}=callsAround(t)
          assert(stopped)
          if(calls.at(-1)!==here.id)calls.push(here.id)
          assert.equal(t.braking,false)
        }
      }
      assert.equal(t.laps,start+1)
      assert.deepEqual(calls,expected.slice(1),m.id)
      assert.equal(t.v,0)
      assert.equal(t.door,1)
    }
    ride(1,local)
    assert(!t.auto&&!t.hold&&!t.requested)
    r.tick(90)
    assert.equal(t.s,site('zhushan').s)
    r.cruise()
    assert.equal(t.dir,-1)
    ride(-1,[...local].reverse())
    assert.equal(t.s,site('chiayi').s)
    assert(t.auto&&t.hold>0)
    r.tick(t.hold+1)
    assert.equal(t.dir,1)
    assert(t.v>0)
  }
})

test('Manual driving passes regular platforms but always brakes for the four dead ends',()=>{
  const r=new Railway(room),t=r.active
  r.throttle(43)
  const stops=[]
  for(let i=0;i<3400&&!t.laps;i++){
    r.tick(.21)
    if(!t.v&&t.lastStop==='station'&&stops.at(-1)!==t.s)stops.push(t.s)
  }
  assert.deepEqual(stops,[...folds,site('zhushan').s])
  r.throttle(18)
  r.tick(2)
  assert.equal(t.dir,-1)
  assert.equal(r.reverse(),'moving')
  r.throttle(0)
  r.tick(4)
  assert.equal(t.v,0)
  assert.equal(r.reverse(),undefined)
  r.throttle(15)
  assert.equal(t.dir,1)
  relocate(t,site('zhaoping'),-1)
  assert.equal(callsAround(t).next.id,'alishan')
  r.tick(t.hold+1)
  assert(t.s<site('zhaoping').s)
  assert.equal(callsAround(t).here.id,'zhaoping')
  assert(!callsAround(t).stopped)
})

const row=sku=>bill.rows.get(sku)

test('The bill and cut sheet count shared leads once and allow for both rails and kerf',()=>{
  assert.equal(room.products.length,87)
  assert.equal(new Set(fixed.map(p=>p.key)).size,fixed.length)
  assert.equal(bill.rows.size,room.products.length)
  assert.deepEqual(room.products.filter(p=>!row(p.sku).used).map(p=>p.sku).sort(),
    ['afr-wood','afr-wood-cab','afr-blue','afr-blue-cab','afr-teak','afr-shay'].sort())
  const grid=new TableGrid(room.table)
  assert.deepEqual([grid.cols,grid.rows],[8,4])
  for(const p of fixed){
    assert(row(p.sku),p.sku)
    assert(p.qty>0&&p.pos.every(Number.isFinite))
    if(onWall(p))assert.equal(grid.square(p),'—')
    else assert.match(grid.square(p),/^[A-H][1-4]$/)
  }
  assert(onWall(row('horizon').locations[0]))
  for(const p of stations){
    const station=row('stop-'+p.id)
    assert.equal(station.used,1)
    assert.equal(grid.zone(station.locations[0],0),p.title[0])
  }
  assert.equal(row('afr-mouth').used,tunnels.length*2)
  assert.equal(row('afr-points').used,folds.length)
  for(const b of bridges)assert.equal(row('afr-'+b.id).used,1)
  const rails=row('2500')
  assert.equal(cuts.length,52)
  assert.deepEqual([stockUsed.length,rails.packs],[43,43])
  assert.equal(rails.locations.length,cuts.length)
  const expected=path.length-folds.length*(lead+split+straightLength)+[...yards,...tails].reduce((n,q)=>n+q.length,0)
  rough(cuts.reduce((n,c)=>n+c.end-c.start,0),expected)
  rough(rails.used,cuts.reduce((n,c)=>n+c.length,0)/1000)
  rough(rails.used+rails.product.allowance,rails.packs*stockLength/1000)
  stockUsed.forEach((n,i)=>{
    assert(n>0&&n<=stockLength+.000001)
    rough(n,cuts.filter(c=>c.stock===i+1).reduce((n,c)=>n+c.length+c.allow,0))
  })
  for(const c of cuts){
    assert(c.allow>=2)
    const p=rails.locations.find(p=>p.key===c.key)
    assert(p,c.key)
    rough(p.qty*1000,c.length,.0002)
    assert.equal(p.note[1].split(' · ')[1],'#'+c.stock)
    assert(tr(p.note,2).startsWith(c.key))
    assert(!tr(p.note,2).includes('#'))
  }
  const csv=cutCSV(1)
  assert(csv.startsWith('\ufeff'))
  const [header,...data]=csv.trim().split('\r\n').map(line=>line.slice(1,-1).split('","'))
  assert.equal(header.length,20)
  assert.equal(data.length,52)
  assert.deepEqual(data.map(line=>line[2]).sort(),cuts.map(q=>q.key).sort())
  for(const line of data){
    assert.equal(line.length,header.length)
    assert.equal(line[19],cutNote[1])
    assert(Number(line[9])>=0&&Number(line[9])<=width)
    assert(Number(line[10])>=0&&Number(line[10])<=depth)
    assert(Math.abs(Number(line[13]))<=3.1)
  }
})

test('Terminal pairs replace normal joiners outside bridges and bores, with traceable two-core runs',()=>{
  assert.equal(joints.length,49)
  assert.equal(wiring.size,13)
  assert.equal(row('2535').used,72)
  assert.equal(row('2539').used,13)
  assert.equal(row('2535').used/2+row('2539').used,joints.length)
  let total=0
  for(const j of joints){
    const p=row(j.feed?'2539':'2535').locations.find(p=>p.key===j.key)
    rough(distance(p.pos,here(j.pose)),0,.001)
    if(!j.feed)continue
    const q=cuts.find(c=>c.key===j.source)
    assert(!inTunnel(q.start)&&!onBridge(q.start))
    const w=wiring.get(j.feed)
    rough(distance(w.route.at(-1),here(j.pose)),0)
    rough(w.length,distance(w.route[0],w.route[1])+distance(w.route[1],w.route[2]))
    total+=w.length
  }
  rough(row('250-01-25').used,total/1000)
})

test('The joint sounds and bridge resonance follow physical track, including both faces of each point',()=>{
  const t=new Railway(room).active
  for(const q of cuts.filter(p=>p.line===path)){
    t.s=(q.start+q.end)/2
    alignTrain(t)
    assert.equal(railSection(t,t.s),q.key)
  }
  for(const [i,s] of folds.entries()){
    relocate(t,stations.find(q=>q.s===s),1)
    const a=railSection(t,s-5),b=railSection(t,s+5)
    assert.notEqual(a,b)
    assert.equal(railSection(t,s-lead-5),'SW-'+(i+1))
    relocate(t,stations.find(q=>q.s===s),-1)
    assert.equal(railSection(t,s+5),a)
    assert.equal(railSection(t,s-5),b)
    assert.equal(railSection(t,s+lead+5),'SW-'+(i+1))
  }
  for(const b of bridges){
    for(let s=b.lo+.1;s<b.hi;s+=3)assert.equal(bridgeDeck(t,s),b.id==='cedar'?'wood':'steel')
    assert.equal(bridgeDeck(t,b.lo-1),undefined)
    assert.equal(bridgeDeck(t,b.hi+1),undefined)
  }
})

test('Only specific room links bypass the selector, with window sides based on the arriving train',()=>{
  const target=q=>destination(new URLSearchParams(q),[valley,alpine,room])
  assert.equal(target(''),undefined)
  assert.equal(target('lang=zh-TW'),undefined)
  assert.equal(target('room=03'),room)
  assert.equal(target('room=02&journey=sunrise'),alpine)
  assert.equal(target('room=1&stop=shenmu'),valley)
  for(const q of ['walk=sunrise','walk=grove','part=giant','view=zhushan','ride=VIVID'])assert.equal(target(q)?.id,'03',q)
  for(const point of stations){
    const q='stop='+point.id
    assert.equal(target(q)?.id,'03')
    assert.equal(from(q).view,'follow')
    for(const requested of [-1,1]){
      const extra=requested<0?'&direction=down':''
      const {rail,view,side}=from(q+'&view=window'+extra)
      const t=rail.active,dir=point===stations[0]?1:requested
      assert.equal(view,'window')
      assert.equal(t.s,point.s)
      assert.equal(t.dir,dir)
      assert.equal(side,point.platformSide*(point.fold?1:dir))
      assert.equal(from(q+extra).side,-dir)
      assert(t.auto||point.id==='zhushan'&&dir===1)
      const car=cars(t)[windowAt(t).car]
      // The passenger faces the platform in world space, even on the
      // downhill approach to a reversing station.
      const sign=cab(t)[1]*side
      const [x,,z]=offset(car.pose,0,0,sign*18)
      const p=path.at(point.s),a=p.a+(point.fold?Math.PI:0)
      assert(((z-car.pose.z)*Math.cos(a)-(x-car.pose.x)*Math.sin(a))*point.platformSide>14)
    }
  }
  for(const page of room.catalogue){
    const q='ride='+page.id
    assert.equal(target(q)?.id,'03')
    const {rail,view}=from(q)
    assert.equal(view,'window')
    assert.equal(rail.active.stock.id,page.stock)
    assert.equal(rail.active.entry,page.id)
    assert.equal(rail.active.s,site('chiayi').s)
  }
})

test('All journeys can be previewed without losing a train or its controls',()=>{
  const {rail}=from('ride=VIVID&stop=zhangnaoliao')
  const original=rail.active
  original.interior=false
  rail.tick(16)
  rail.paused=true
  const time=rail.time,s=original.s
  for(const j of room.journeys){
    const q='journey='+j.id
    assert.equal(destination(new URLSearchParams(q),[valley,alpine,room]),room)
    const frame=startJourney(rail,j.id)
    assert.equal(frame.view,j.view)
    assert.equal(rail.active.s,j.starts[0].center)
    if(j.id==='sunrise')assert(!rail.active.auto&&!rail.active.requested)
    assert.notEqual(rail.active,original)
    rail.tick(3.1)
  }
  assert(returnFromJourney(rail))
  assert.equal(rail.active,original)
  assert.equal(rail.active.interior,false)
  assert(rail.paused)
  assert.equal(rail.time,time)
  assert.equal(rail.active.s,s)
  assert(!returnFromJourney(rail))
})

test('The altitude bands overlap, with a separate numbered grove and the fallen tree',()=>{
  const heights=k=>row(k).locations.map(q=>q.pos[1]).sort((a,b)=>a-b)
  const median=k=>heights(k)[Math.floor(heights(k).length/2)]
  const bands=['tree-palm','tree-longan','tree-camphor','tree-sugi','tree-red','tree-cherry']
  for(let i=1;i<bands.length;i++)assert(median(bands[i])>median(bands[i-1]),bands[i])
  assert(Math.max(...heights('tree-palm'))<20)
  assert(Math.min(...heights('tree-sugi'))<Math.max(...heights('tree-camphor')))
  assert(Math.min(...heights('tree-red'))<Math.max(...heights('tree-sugi')))
  assert(heights('tea').length>=5)
  assert.equal(row('relic').used,1)
  assert.equal(row('giant').used,36)
  for(const [i,item] of row('giant').locations.entries()){
    assert.equal(item.key,'CYP-'+(i+1))
    assert(item.pos[1]>470&&item.size[1]>100)
    for(let l=2;l<languages.length;l++)assert.notEqual(tr(item.note,l),item.note[1])
  }
  assert.equal(row('lookout').used,1)
  assert.equal(row('steps').used,1)
})

test('The two walks move a model passenger smoothly and finish facing the sunrise or the canopy',()=>{
  for(const name of ['sunrise','grove']){
    const path=new Walkway(name)
    assert(path.duration>12&&path.length>180)
    let p=path.frame(0)
    for(let i=1;i<=400;i++){
      const q=path.frame(i/400)
      assert(distance(q.eye,p.eye)<=path.length/400+.0001)
      rough(distance(q.eye,q.target),83)
      rough(distance(q.eye,path.frame(i/400,2*Math.PI,.12).eye),0)
      assert(q.focus>0&&q.fov>40)
      p=q
    }
    if(name==='sunrise'){
      const up=row('lookout').locations[0]
      assert(Math.abs(up.pos[0]-p.eye[0])<up.size[0]/2&&Math.abs(up.pos[2]-p.eye[2])<up.size[2]/2)
      rough(p.eye[1]-up.pos[1],10.9,.01)
      rough((1463-p.eye[0])/(-1630-p.eye[2]),(p.target[0]-p.eye[0])/(p.target[2]-p.eye[2]))
    }else assert(p.target[1]>p.eye[1]+19)
  }
})

test('Tracking, tunnel framing and leading cars are defined in both directions at every stop',()=>{
  const t=new Railway(room).active
  land.sight(fixed)
  for(const q of stations)for(const dir of [1,-1]){
    relocate(t,q,dir)
    const all=cars(t),end=cab(t,all)[1]
    const shot=follow(t,end===1?all[0]:all.at(-1),end,-t.dir,255,.757,.416,land.solid)
    assert([...shot.aim,...shot.eye,shot.focus].every(Number.isFinite),q.id)
    assert(distance(shot.eye,shot.aim)>36&&shot.eye[1]>shot.aim[1])
  }
  const [a,b]=tunnels[3]
  t.s=(a+b)/2-lengthOf(t.stock)/2
  t.dir=1
  alignTrain(t)
  const close=follow(t,cars(t)[0],1,-1,255,.757,.416,land.solid)
  assert.equal(close.inside,1)
  assert(close.focus<100)
})

test('A straight pullback clears the hillside or rises above the rear fascia at all 14 tunnels in either direction',()=>{
  const t=new Railway(room).active
  land.sight(fixed)
  for(const [a,b] of tunnels)for(const dir of [1,-1]){
    t.s=(a+b)/2-dir*lengthOf(t.stock)/2
    t.dir=dir
    alignTrain(t)
    const consist=cars(t),end=cab(t,consist)[1]
    const shot=follow(t,end===1?consist[0]:consist.at(-1),end,-dir,255,.68,.43,land.solid)
    assert(shot.inside>.95)
    const eye=new T.Vector3(...shot.eye),aim=new T.Vector3(...shot.aim)
    const exit=tunnelExit(eye,aim,width,depth,land.solid)
    const arc=new T.Spherical().setFromVector3(eye.sub(aim))
    assert(exit.range>exit.start&&exit.range<2200)
    arc.radius=exit.range;arc.phi=exit.to
    eye.setFromSpherical(arc).add(aim)
    if(Math.abs(eye.x)>width/2||Math.abs(eye.z)>depth/2)assert(eye.y>summit+80)
    else assert(eye.y>land.solid(eye.x,eye.z)+10)
  }
})

test('An offline opening, every stop, every part, every album and every journey have their own WebP',()=>{
  const gallery=[...Object.values(cover),plan.photo,plan.bench,plan.service,
    ...room.products.map(p=>parts[p.sku]),...stations.map(s=>photos[s.id]),
    ...room.catalogue.map(q=>album[q.id]),...room.journeys.map(j=>prints[j.id])]
  for(const data of gallery){
    assert.match(data,/^data:image\/webp;base64,UklG/)
    const bytes=Buffer.from(data.split(',')[1],'base64')
    assert(bytes.length>1000&&bytes.toString('ascii',8,12)==='WEBP')
    assert.equal(bytes.readUInt32LE(4)+8,bytes.length)
  }
  assert.equal(new Set(Object.values(photos)).size,stations.length)
  assert.equal(new Set(Object.values(album)).size,room.catalogue.length)
})

test('Translations cover station stories, exhibition entries, trip titles, views and material notes',()=>{
  const pairs=[room.title,cutNote,...room.shots.map(q=>q.name),...room.journeys.map(q=>q.title),
    ...stations.flatMap(q=>[q.title,q.story]),...room.products.flatMap(q=>[q.title,q.note]),
    ...room.catalogue.flatMap(q=>[q.title,q.story])]
  for(const pair of pairs.filter(Boolean)){
    if(pair[0]===pair[1])continue
    const key=pair[1]
    assert.equal(lexicon[key]?.length,languages.length-2,key)
    for(let l=0;l<languages.length;l++)assert(tr(pair,l)?.trim().length,key)
  }
})

// Trace the assembled deck, its supports, hand rails and stair treads on
// the same centre line used by the camera. Rendering pixels alone would
// miss a girder which rolls slightly above the top face on a curved ramp.
function traceWalk(kind){
  const pieces=[],box=new T.BoxGeometry(1,1,1).toNonIndexed().getAttribute('position')
  const catalog={add:sku=>({sku})}
  const relevant=new Set(['steps','stop-zhushan','lookout','boardwalk'])
  class Survey extends Shop{
    sign(){}
    shape(k,x,y,z,w,h,d,c,m,rot=0){
      if(k!=='box'||!relevant.has(this.source.sku))return
      const mat=new T.Matrix4().multiplyMatrices(this.frame,this.trs(x,y,z,w,h,d,rot))
      const vertices=Array.from({length:box.count},(_,i)=>new T.Vector3().fromBufferAttribute(box,i).applyMatrix4(mat))
      for(let i=0;i<vertices.length;i+=3)pieces.push(vertices.slice(i,i+3))
    }
    face(points){
      if(!relevant.has(this.source.sku))return
      const a=points.map(p=>new T.Vector3(...this.world(...p)))
      for(let i=1;i<a.length-1;i++)pieces.push([a[0],a[i],a[i+1]])
    }
  }
  const shop=new Survey(catalog)
  if(kind==='grove')cypresses(shop,land)
  else zhushan(shop,{light(){}})
  const strips=new Map()
  for(const triangle of pieces){
    const xs=triangle.map(p=>p.x)
    for(let x=Math.floor(Math.min(...xs));x<=Math.floor(Math.max(...xs));x++){
      if(!strips.has(x))strips.set(x,[])
      strips.get(x).push(triangle)
    }
  }
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),hit=new T.Vector3()
  const path=new Walkway(kind)
  const results=[]
  // The first 54 mm at Shenmu are on the station platform.
  for(let s=kind==='grove'?54:0;s<path.length;s+=.57){
    const [x,y,z]=path.at(s)
    const [a,,b]=path.at(s+1),angle=Math.atan2(b-z,a-x)
    for(const v of [-1.8,0,1.8]){
      const u=x-v*Math.sin(angle),w=z+v*Math.cos(angle)
      ray.origin.set(u,y+12.54,w)
      let h=-Infinity
      for(const tri of strips.get(Math.floor(u))??[])if(ray.intersectTriangle(...tri,false,hit))h=Math.max(h,hit.y-y)
      results.push({s,x:u,z:w,h})
    }
  }
  return results
}
test('The boardwalk, stair landings and terrace have continuous footing and headroom',()=>{
  for(const name of ['grove','sunrise']){
    const sections=traceWalk(name)
    assert(sections.length>1200)
    for(const {s,x,z,h} of sections)assert(Math.abs(h)<1,`${name} ${s} mm (${x}, ${z}) offset ${h}`)
  }
})
