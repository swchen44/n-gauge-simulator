import test from 'node:test'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/02/room.ts'
import {room as minase} from '../src/rooms/01/room.ts'
import {circuits,width,depth,spacing,installed,stick,spans,tunnels} from '../src/rooms/02/tracks.ts'
import {cuts,cutPlan,netTrack,saw,trackAllowance} from '../src/rooms/02/cuts.ts'
import {cutCSV} from '../src/rooms/02/schedule.ts'
import {feeds,wiring} from '../src/rooms/02/wiring.ts'
import {runs,coveredRuns,highWire} from '../src/rooms/02/wireplan.ts'
import {spanAt} from '../src/rooms/02/relief.ts'
import {diff,onPiece,offset,pos} from '../src/core/geometry.ts'
import {Railway,cars,isInside,carPin,pinInset,lengthOf,canBoard} from '../src/core/operation.ts'
import {launch,currentJourney,startJourney,returnFromJourney} from '../src/core/launch.ts'
import {follow} from '../src/core/chase.ts'

const length=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const close=(a,b,e=1e-6)=>assert(Math.abs(a-b)<=e,`${a} differs from ${b} by ${Math.abs(a-b)}`)
const data=[
  // minimum radius, low rail, high rail, maximum rise/run
  [361,68,181.371159,.027],[324,286,311.918777,.026],
  [390,0,0,0],[340,0,0,0]
]

test('Real timetables can be visited repeatedly without losing parked trains or control state',()=>{
  const r=launch(room,new URLSearchParams('ride=383')).rail
  r.tick(74)
  r.selected='C';r.active.headlights=false;r.active.interior=false;r.active.chosenCar=3;r.paused=true
  const original=r.trains,time=r.time
  const state=()=>[...r.trains.values()].map(t=>[t.route.id,t.s,t.stock.id,t.chosenCar,t.headlights,t.dir,t.requested,t.v,t.hold])
  const before=state()
  assert.equal(currentJourney(r),undefined)
  assert.equal(startJourney(r,'missing'),undefined)
  assert(!returnFromJourney(r))
  for(const {id,line} of room.journeys){
    const frame=startJourney(r,id)
    const {rail:reference,view}=launch(room,new URLSearchParams({journey:id}))
    assert.equal(frame.view,view)
    assert.equal(currentJourney(r),id)
    assert.equal(r.selected,line)
    assert.equal(r.paused,false)
    assert.equal(r.time,0)
    assert.equal(r.active.stock,reference.active.stock)
    close(r.active.s,reference.active.s)
    r.tick(32)
    r.throttle(0)
  }
  assert(returnFromJourney(r))
  assert.equal(currentJourney(r),undefined)
  assert.equal(r.trains,original)
  assert.equal(r.paused,true)
  assert.equal(r.time,time)
  assert.equal(r.selected,'C')
  assert.deepEqual(state(),before)
  assert.equal(startJourney(new Railway(minase),'trestle'),undefined)
})

test('Falkental is a second table. The published room and its fleet remain independent',()=>{
  assert.deepEqual(room.table,[3048,906,1524])
  assert.deepEqual([room.id,room.scale,room.gauge],['02',150,9])
  assert.deepEqual(minase.table.filter((_,i)=>i!==1),[5000,2500])
  assert.equal(room.catalogue.length,minase.catalogue.length+6)
  assert.equal(room.stock.length,minase.stock.length+5)
  for(const list of [room.catalogue,room.stock,room.shots])assert.equal(list.length,new Set(list.map(q=>q.id)).size)
  for(const r of [minase,room])assert.equal(r.products.length,new Set(r.products.map(q=>q.sku)).size)
  assert(!minase.products.some(p=>p.sku==='6006'))
  assert(!minase.stock.some(s=>s.id==='GEX'))
  const signatures=room.stock.slice(0,5).map(s=>s.voice+'/'+s.pitch)
  assert.equal(new Set(signatures).size,5)
  for(const e of room.catalogue.slice(0,6)){
    const s=room.stock.find(m=>m.id===e.stock)
    assert(s&&s.vehicles.every(v=>v.length>0&&v.pivot>0&&v.pivot<v.length))
    assert(canBoard(s,s.window.car))
    assert(e.story[0].length>20&&e.story[1].length>20)
  }
})

test('Every graded joint closes in position, bearing and slope, including each lap seam',()=>{
  assert.equal(tunnels.length,12)
  for(const [i,{path:p,stop}] of circuits.entries()){
    const [radius,low,high,rise]=data[i]
    assert.equal(p.minR,radius)
    close(p.gap,0,1e-7)
    for(const [k,a] of p.pieces.entries()){
      const b=p.pieces[(k+1)%p.pieces.length],end=onPiece(a,a.length)
      close(length(pos(end),pos(b.origin)),0)
      close(diff(end.a-b.origin.a),0)
      close(end.incline??0,b.origin.incline??0)
    }
    const all=p.samples(3)
    close(Math.min(...all.map(a=>a.y)),low)
    close(Math.max(...all.map(a=>a.y)),high)
    close(Math.max(...all.map(a=>Math.abs(Math.tan(a.incline??0)))),rise,1e-9)
    for(let s=0;s<p.length;s+=11.7){
      const a=p.at(s)
      const projected=p.project(a.x,a.z,a.y)
      close(projected.d,0)
      close(diff(projected.s-s,p.length),0)
      const u=p.at(s+.02),v=p.at(s-.02)
      close((u.y-v.y)/.04,Math.tan(a.incline??0),1e-6)
      assert(Math.abs(a.x)<width/2-28&&Math.abs(a.z)<depth/2-28)
    }
    for(const k of [-.5,0,.5])close(p.at(stop.s+k*stop.length).incline??0,0)
  }
})

test('The valley pair keeps a 50 mm offset through both reverse curves',()=>{
  const a=circuits[2].path,b=circuits[3].path
  for(const [i,p] of a.pieces.entries()){
    const q=b.pieces[i]
    assert.equal(q.name,p.name)
    for(let k=0;k<=80;k++){
      const u=onPiece(p,k/80*p.length),v=onPiece(q,k/80*q.length)
      close(length(offset(u,0,0,-spacing),pos(v)),0)
      close(diff(u.a-v.a),0)
    }
  }
})

test('37 stock lengths cover both outer rails, all 38 cuts, kerfs and a shared closure',()=>{
  assert.equal(cutPlan.length,37)
  assert.equal(cuts.length,38)
  assert.equal(stick,749.3)
  assert.deepEqual(cutPlan.at(-1).set.map(c=>c.id),['A-14','D-10'])
  for(const g of cutPlan){
    assert(g.set.length&&g.rest>=0)
    close(g.set.reduce((n,c)=>n+c.blank,0)+g.rest,stick)
  }
  close(netTrack,26932.534627,1e-5)
  close(netTrack/1000+trackAllowance,27.238)
  for(const c of circuits){
    const line=cuts.filter(q=>q.line===c.id)
    const sum=key=>line.reduce((n,q)=>n+q[key],0)
    close(sum('span'),c.path.length)
    close(sum('length'),installed(c.path),1e-4)
    for(const [i,v] of line.entries()){
      close(v.end,line[(i+1)%line.length].start)
      close(v.span,v.pieces.reduce((n,p)=>n+p.length,0))
      assert(Math.max(v.left,v.right)+saw<=v.blank)
      close((v.left+v.right)/2,v.length)
      assert(spanAt(c,v.start)<-20)
      for(const t of c.tunnel.flat())assert(Math.abs(diff(t-v.start,c.path.length))>70)
    }
  }
  for(let lang=0;lang<10;lang++)assert.equal(cutCSV(lang).trim().split('\n').length,39)
})

test('Both wired ends of every hidden run meet an exposed arm, preserving a continuous overhead wire',()=>{
  const exposed=runs.flat(),arms=exposed.flatMap(p=>p.arms)
  const masts=exposed.filter(p=>!p.portal)
  assert.equal(masts.length,125)
  assert.equal(masts.flatMap(p=>p.arms).length,174)
  assert.equal(exposed.filter(p=>p.portal).flatMap(p=>p.arms).length,tunnels.length)
  assert.equal(coveredRuns.length,6)
  assert.equal(coveredRuns.flat().length,153)
  const endpoints=new Set(arms)
  for(const r of coveredRuns){
    assert(endpoints.has(r[0])&&endpoints.has(r.at(-1)))
    for(const [i,a] of r.entries()){
      const p=a.line.path.at(a.s)
      close(length(a.contact,offset(p,0,highWire,a.stagger)),0)
      if(i)assert(length(a.contact,r[i-1].contact)<74)
    }
  }
  assert.equal(wiring.size,14)
  for(const id of feeds){
    const cut=cuts.find(c=>c.id===id),c=circuits.find(q=>q.id===cut.line)
    const cable=wiring.get('W-'+id)
    const [x,y,z]=pos(c.path.at(cut.start))
    close(length(cable.route[0],[x,y-6,z]),0)
    const segments=cable.route.slice(1).map((v,i)=>length(v,cable.route[i]))
    close(cable.length,110+segments.reduce((a,b)=>a+b))
  }
})

test('Both truck pivots and all drawbars follow the 3D rail through grade changes in both orientations',()=>{
  const r=new Railway(room)
  for(const c of circuits.slice(0,2))for(const m of room.stock.slice(0,5))for(const dir of [-1,1]){
    const t=r.make(c.id,m.id,dir)
    for(let s=0;s<c.path.length;s+=19.71){
      t.s=s
      const state=cars(t)
      for(const [i,car] of state.entries()){
        const base=m.vehicles[i].pivot
        const [a,b]=car.bogies
        close(length(pos(a),pos(b)),base,2e-5)
        close(length(pos(a),offset(car.pose,base/2)),0,2e-5)
        close(length(pos(b),offset(car.pose,-base/2)),0,2e-5)
        close(a.y,c.path.at(car.s+dir*car.pitch).y)
        close(b.y,c.path.at(car.s-dir*car.pitch).y)
        if(i)close(length(carPin(car,1),carPin(state[i-1],-1)),2*pinInset,.00011)
      }
    }
  }
})

test('Four automatic services traverse every bore and bridge and return to a platform',()=>{
  const r=new Railway(room)
  const stopped=new Set(),seen=new Set(),decks=new Set(),lows={},highs={}
  for(let n=0;n<3000;n++){
    r.tick(.1)
    for(const [k,t] of r.trains){
      if(t.lastStop==='station'&&t.hold>1){
        assert.equal(t.v,0)
        close(t.s,t.route.stop.s,.00011)
        stopped.add(k)
      }
      if(isInside(t))for(const pair of t.route.tunnel)if(t.s>=pair[0]&&t.s<=pair[1])seen.add(pair)
      for(const bridge of spans)if(bridge.route===t.route&&t.s>=bridge.from&&t.s<=bridge.to)decks.add(bridge)
      const y=t.route.path.at(t.s).y
      lows[k]=Math.min(y,lows[k]??Infinity)
      highs[k]=Math.max(y,highs[k]??-Infinity)
    }
  }
  assert.equal(seen.size,6)
  assert.equal(stopped.size,4)
  assert.equal(decks.size,spans.length)
  for(const [i,c] of circuits.entries()){
    const t=r.trains.get(c.id)
    assert(Math.abs(t.travelled)>c.path.length)
    close(lows[c.id],data[i][1],1e-5);close(highs[c.id],data[i][2],1e-5)
    assert(lengthOf(t.stock)+12<=c.stop.length)
  }
})

test('Changing a consist respects occupation, grade radius, standstill and through running',()=>{
  const r=new Railway(room),a=r.active
  assert.equal(r.place('A','CROC'),'occupied')
  assert.equal(r.place('A','CROC',-1,true),'moving')
  assert.equal(r.reverse(),'moving')
  r.throttle(0)
  r.tick(6)
  assert.equal(a.v,0)
  assert.equal(r.reverse(),undefined)
  assert.equal(a.dir,-1)
  assert.equal(r.place('A','CROC',-1,true),undefined)
  close(r.active.s,a.s)
  assert.equal(r.check('C','CROC',true),'tooShort')
  assert.equal(r.remove('C'),undefined)
  assert.equal(r.place('C','CROC',1,false,true),undefined)
  close(r.active.s,r.route('C').stop.s)
  r.cruise()
  r.tick(180)
  assert(r.active.v>0&&!r.active.lastStop)
  assert.equal(r.trains.size,4)
})

test('Swiss album links board a specific vehicle without dispatching a duplicate',()=>{
  const before=structuredClone(room.traffic)
  for(const entry of room.catalogue.slice(0,6)){
    const {rail,view}=launch(room,new URLSearchParams('ride='+entry.id))
    const t=rail.active
    const starting=room.traffic.find(q=>q.stock===entry.stock)
    assert.equal(view,'window')
    assert.equal(rail.trains.size,4)
    assert.equal(t.entry,entry.id)
    assert.equal(t.stock.id,entry.stock)
    assert.equal(t.route.id,starting?.circuit??'A')
    assert.equal(t.dir,starting?.dir??1)
    if(starting)close(t.s,starting.center)
    assert.equal([...rail.trains.values()].filter(q=>q.stock.id===entry.stock).length,1)
    assert(canBoard(t.stock,t.chosenCar))
    assert(t.stock.vehicles[t.chosenCar].seat)
    assert.equal(t.chosenCar,canBoard(t.stock,entry.car)?entry.car:t.stock.window.car)
    assert(entry.sources.every(url=>url.startsWith('https://')))
  }
  const {rail}=launch(room,new URLSearchParams('ride=allegra&car=3&speed=29'))
  assert.equal(rail.active.chosenCar,2)
  assert.equal(rail.active.requested,29)
  assert.deepEqual(room.traffic,before)
})

test('The tracking camera reaches the narrow bore before the coupler in forward and reverse',()=>{
  const r=new Railway(room)
  for(const t of r.trains.values()){
    const path=t.route.path
    for(const [a,b] of t.route.tunnel)for(const end of [-1,1]){
      t.dir=t.orientation*end
      for(const side of [-1,1])for(const radius of [97,255,520,960]){
        const start=t.dir===1?a:b
        let previous
        for(let i=-610;i<=b-a+490;i+=4){
          t.s=start+t.dir*(i-lengthOf(t.stock)/2)
          const car=cars(t).at(end===1?0:-1)
          const lens=follow(t,car,end,side,radius,.68,.43)
          const {eye,aim,focus,fov,inside}=lens
          assert([...eye,...aim,focus,fov].every(Number.isFinite))
          assert(focus>0&&fov>=32&&fov<=43)
          if(previous)assert(length(eye,previous)<25)
          previous=eye
          if(i<0||i>b-a)continue
          close(inside,1)
          const near=path.project(eye[0],eye[2],eye[1])
          const rail=path.at(near.s)
          assert(Math.hypot(rail.x-eye[0],rail.z-eye[2])<13)
          assert(eye[1]-rail.y>12&&eye[1]-rail.y<26)
          assert(t.dir*diff(near.s-car.s,path.length)>car.length/2)
        }
      }
    }
  }
})

test('Every route-guide starting point hands control to the original four automatic services',()=>{
  const start=structuredClone(room.traffic)
  const ids=room.journeys.map(q=>q.id)
  assert.equal(new Set(ids).size,ids.length)
  for(const q of room.journeys){
    const {rail,view,side,desk}=launch(room,new URLSearchParams({journey:q.id}))
    assert.equal(desk,['driver','allegra','bernina'].includes(q.id))
    if(desk)assert(rail.active.stock.vehicles[0].desk)
    assert.equal(rail.selected,q.line)
    assert.equal(rail.trains.size,4)
    assert.equal(view,q.view)
    assert.equal(side,q.side)
    assert(['cab','window','follow'].includes(view)||room.shots.some(s=>s.id===view))
    for(const {stock,route} of rail.trains.values())assert(stock.minRadius<=route.path.minR)
    const t=rail.active,path=t.route.path,y=()=>path.at(t.s).y
    if(q.id==='ascent'){
      const first=y()
      rail.tick(7);assert(y()>first+12)
      rail.tick(11);assert(isInside(t,t.s))
      rail.tick(11);assert(!isInside(t,t.s))
      assert(y()>first+64)
    }
    if(['gallery','summit','meeting','allegra','bernina'].includes(q.id)){
      const start=t.s
      for(let i=0;i<400&&!t.hold;i++)rail.tick(1/20)
      assert.notEqual(t.s,start)
      close(t.s,t.route.stop.s,.1)
      assert.equal(t.v,0)
      assert.equal(t.lastStop,'station')
      rail.tick(7);assert(t.v>0)
    }
    if(q.id==='crocodile'){
      assert.equal(t.stock.id,'CROC')
      assert(lengthOf(t.stock)>t.route.stop.length)
      rail.tick(16);assert(t.v>0)
    }
  }
  const both=launch(room,new URLSearchParams('journey=meeting&ride=bb30'))
  assert.equal(launch(room,new URLSearchParams('journey=driver&view=cab')).desk,false)
  assert.equal(launch(room,new URLSearchParams('view=desk')).desk,true)
  assert.equal(both.rail.selected,'B')
  assert.equal(both.view,'window')
  const other=launch(minase,new URLSearchParams('journey=meeting'))
  assert.equal(other.rail.layout,minase)
  assert.equal(launch(room,new URLSearchParams('journey=error')).rail.layout,room)
  assert.deepEqual(room.traffic,start)
})
