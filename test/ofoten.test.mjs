import {test} from 'node:test'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/07/room.ts'
import {roads,width,depth,blank,boards,cuts,allowance,total,narvik,mountain,feeders,wiring,bridgeLength} from '../src/rooms/07/tracks.ts'
import {cutCSV,byCut,cutNote,stakes,profileCSV,feederCSV,profileTitle,feederTitle} from '../src/rooms/07/schedule.ts'
import {TableGrid} from '../src/core/locations.ts'
import {departures,changeRake,atKatterat} from '../src/rooms/07/experience.ts'
import {ArcticWalk} from '../src/rooms/07/walk.ts'
import {sizes,oreId} from '../src/rooms/07/stock.ts'
import {relief} from '../src/rooms/07/land.ts'
import {Bill} from '../src/core/bill.ts'
import {Cupboard} from '../src/core/purchase.ts'
import {opening} from '../src/core/opening.ts'
import {Railway,cars,carPin,lengthOf,canBoard} from '../src/core/operation.ts'
import {pos,mod} from '../src/core/geometry.ts'
import {destination,launch,startJourney,currentJourney,returnFromJourney} from '../src/core/launch.ts'
import {lexicon,tr,languages} from '../src/i18n/index.ts'
import album from '../src/rooms/07/album.generated.json' with {type:'json'}
import journeys from '../src/rooms/07/journeys.generated.json' with {type:'json'}
import parts from '../src/rooms/07/parts.generated.json' with {type:'json'}
import cover from '../src/rooms/07/cover.generated.json' with {type:'json'}
import plan from '../src/rooms/07/plan.generated.json' with {type:'json'}

const items=opening(plan.items),bill=new Bill(room.products,items)

const rooms=await Promise.all(['01','02','03','04','05','06','07'].map(async id=>(await import('../src/rooms/'+id+'/room.ts')).room))
const close=(a,b,tol=1e-5)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b)
const mm=(a,b)=>Math.hypot(...a.map((v,j)=>v-b[j]))
const params=s=>new URLSearchParams(s)

test('Ofoten · PECO cutting list, per-blank waste, wiring and plan addresses',()=>{
  const grid=new TableGrid(room.table)
  assert.equal(grid.cols,11)
  assert.equal(grid.rows,5)
  const anchor=sku=>items.find(q=>q.sku===sku)
  assert.equal(grid.zone(anchor('of-narvik'),1),'Narvik station')
  assert.equal(grid.zone(anchor('of-katterat'),1),'Katterat station')
  assert.equal(grid.zone(anchor('of-ship'),1),'Narvik harbour')
  assert.equal(grid.zone(anchor('of-deck'),1),'Aurora terrace')
  assert.equal(grid.zone(anchor('of-truss'),1),'Rombak fjord')
  for(const [l] of languages.entries()){
    const csv=cutCSV(l)
    assert.doesNotMatch(csv,/undefined|NaN|�/)
    assert.equal(csv.trim().split('\n').length,cuts.length+1)
  }
  const rows=cutCSV(1).trim().split(/\r?\n/).slice(1).map(row=>row.slice(1,-1).split('","'))
  assert.deepEqual(rows.flatMap(r=>r[9]?[r[9]]:[]).sort(),feeders.map(f=>f.id).sort())
  assert.equal(rows.length,byCut.size)
  for(const [i,r] of rows.entries()){
    const [id,stock,key,centre,outer,kerf,pre,spare]=r,cut=byCut.get(key)
    assert.equal(cut.stock,+id)
    assert.equal(+stock,blank)
    close(+centre,cut.length,.001)
    close(+outer+1,+pre,.001)
    assert.equal(+kerf,1)
    close(+pre,cut.length+cut.allow,.001)
    if(rows[i+1]?.[0]===id)assert.equal(spare,'')
    else close(+spare,boards[+id-1].remaining,.001)
    for(const [i,s] of [cut.start,cut.end].entries()){
      const p=cut.line.at(s),n=12+i*5
      close(+r[n],p.x+width/2,.001)
      close(+r[n+1],p.z+depth/2,.001)
      close(+r[n+2],p.y,.001)
      close(+r[n+4],100*Math.tan(p.incline??0),.001)
    }
  }
})
test('Ofoten · board heights, piers and feeder estimates share the same reference points',()=>{
  const levels=roads.map(stakes)
  assert.equal(profileCSV(0).trim().split('\n').length,levels.flat().length+1)
  for(const [i,samples] of levels.entries()){
    close(samples[0].s,0)
    close(samples.at(-1).s,roads[i].path.length)
    for(const [j,q] of samples.entries()){
      if(j)assert.ok(q.s>samples[j-1].s&&q.s<=samples[j-1].s+50.001)
      assert.ok(q.cut.start<=q.s&&q.cut.end>=q.s)
      if(q.mark.startsWith('OF-P')){
        const p=items.find(t=>t.key===q.mark).pos
        close(q.point.x,p[0],.001)
        close(q.point.z,p[2],.001)
      }
    }
    for(const value of roads[i].levels)assert.ok(samples.some(t=>t.s===value))
    assert.equal(samples.filter(q=>q.mark.startsWith('OF-P')).length,4)
  }
  const lengths=feederCSV(0).trim().split(/\r?\n/).slice(1)
  assert.equal(lengths.length,8)
  for(const [i,row] of lengths.entries()){
    const values=row.slice(1,-1).split('","')
    assert.equal(values[1],feeders[i].id)
    assert.equal(+values[7],Math.ceil(feeders[i].length*1.1))
  }
})
test('Ofoten · continuous graded circuits and clear right of way on the model',()=>{
  assert.deepEqual(room.table,[5400,955,2480])
  assert.equal(room.scale,160)
  assert.equal(room.gauge,9)
  for(const [i,{path,k}] of roads.entries()){
    close(mm(pos(path.at(0)),pos(path.at(path.length-.0001))),0,.001)
    let grade=0,apart=Infinity
    for(let s=0;s<path.length;s+=2.51){
      const p=path.at(s)
      assert.ok(Math.abs(p.x)+24<width/2&&Math.abs(p.z)+24<depth/2)
      const other=roads[1-i].path.project(p.x,p.z)
      apart=Math.min(apart,other.d)
      grade=Math.max(grade,Math.abs(Math.tan(p.incline)))
      assert.ok(relief(p.x,p.z)<p.y-5,'track buried at '+i+' '+s)
    }
    assert.ok(grade>.01&&grade<.025)
    assert.ok(apart>=53.999&&path.minR>=461)
    close(path.at(k).y,i?53:98)
    close(path.at(k).incline,0)
    close(path.at(narvik).y,0)
  }
})
test('Ofoten · 27 joint-free sections on 26 individual lengths of flex track',()=>{
  assert.equal(boards.length,26)
  assert.equal(cuts.length,27)
  assert.equal(boards.at(-1).list.map(q=>q.id).join('+'),'A-010+B-013')
  assert.equal(new Set(boards.flatMap(q=>q.list)).size,cuts.length)
  for(const b of boards){
    assert.ok(b.used<=blank)
    close(b.list.reduce((n,c)=>n+c.outer+1,0),b.used)
    close(b.used+b.remaining,blank)
  }
  close(boards.reduce((n,b)=>n+b.used,0),total+allowance)
  for(const road of roads){
    let s=0
    for(const c of road.cuts){
      close(c.start,s)
      assert.ok(!road.route.tunnel.some(([a,b])=>s>=a&&s<=b))
      assert.ok(s<road.bridge||s>road.bridge+bridgeLength)
      assert.ok(c.outer>=c.end-c.start)
      const pick=items.find(p=>p.key===c.id)
      close(mm(pick.pos,pos(c.path.at((c.start+c.end)/2))),0,.001)
      assert.ok(pick.note[1].includes('#'+c.stockNo+' · '))
      s=c.end
    }
    close(s,road.path.length)
  }
  const rails=bill.rows.get('SL-300F')
  close(rails.used,total/1000)
  assert.equal(rails.packs,boards.length)
  assert.equal(bill.rows.get('of-joint').used,2*cuts.length)
  const stock=new Cupboard()
  stock.set('SL-300F',4)
  assert.equal(stock.remaining(rails),22)
})
test('Ofoten · length changes preserve both locomotive positions in either direction',()=>{
  const r=new Railway(room)
  const a=r.active
  for(const direction of [-1,1])for(const n of sizes){
    const b=r.trains.get('B')
    b.dir=direction
    const before=cars(b)
    assert.equal(changeRake(r,n),true)
    const after=cars(r.trains.get('B'))
    assert.equal(after.length,n+2)
    for(let i=0;i<2;i++)close(mm(pos(after[i].pose),pos(before[i].pose)),0,.001)
    assert.equal(r.active,a)
    assert.equal(changeRake(r,n),false)
    assert.equal(r.trains.get('B').stock.id,oreId(n))
  }
  close(lengthOf(r.trains.get('B').stock),4687.5)
  assert.ok(canBoard(r.trains.get('B').stock,0))
  assert.ok(!canBoard(r.trains.get('B').stock,2))
})
test('Ofoten · the full train negotiates the S bend, grades and both bores',()=>{
  const {rail:r}=launch(room,params('ore=68'))
  for(const train of r.trains.values()){
    let pinError=0
    for(let s=0;s<train.route.path.length;s+=13.77){
      train.s=s
      const state=cars(train)
      for(let j=0;j<state.length;j++){
        const c=state[j]
        for(const p of c.bogies)assert.ok(train.route.path.project(p.x,p.z).d<.001)
        if(j)pinError=Math.max(pinError,Math.abs(mm(carPin(state[j-1],-1),carPin(c,1))-13.2))
      }
    }
    assert.ok(pinError<.05,'drawbar error '+pinError)
  }
})
test('Ofoten · scheduled calls, return ticket, ore links and train selection',()=>{
  for(const arg of ['walk=aurorawalk','part=of-narvik','ride=IORE68','ore=12','album=701','journey=aurora','view=rombak'])
    assert.equal(destination(params(arg),rooms),room,arg)
  for(const n of sizes){
    const {rail:r}=launch(room,params('ride='+oreId(n)))
    assert.equal(r.selected,'B')
    assert.equal(r.active.stock.id,oreId(n))
    assert.equal(r.trains.get('A').stock.id,'ARCTIC')
  }
  const r=new Railway(room),base=r.trains
  for(const {id} of room.journeys){
    const frame=startJourney(r,id)
    assert.equal(currentJourney(r),id)
    assert.ok(departures[id]>=0&&departures[id]<1440)
    assert.ok(['cab','window'].includes(frame.view)||room.shots.some(q=>q.id===frame.view))
    if(id==='aurora'){
      let calls=[],stopped=false
      for(let n=0;n<2200;n++){
        r.tick(.1)
        if(r.active.hold&&!stopped)calls.push(atKatterat(r)?'K':r.active.s===narvik?'N':'?')
        stopped=!!r.active.hold
        assert.equal(r.trains.get('B').hold,0)
      }
      assert.deepEqual(calls,['K','N'])
    }
    assert.ok(returnFromJourney(r))
    assert.equal(r.trains,base)
  }
})
test('Ofoten · continuous boardwalk, clear viewpoints and individually wired rail feeds',()=>{
  const walk=new ArcticWalk()
  let old=walk.frame(0)
  for(let j=1;j<=1000;j++){
    const p=walk.frame(j/1000)
    assert.ok(mm(p.eye,old.eye)<.52)
    assert.ok(mm(p.target,old.target)<12)
    assert.ok(p.eye[1]>relief(p.eye[0],p.eye[2]))
    old=p
  }
  assert.ok(old.target[1]>old.eye[1]+30&&old.target[2]<old.eye[2]-80)
  for(const q of room.shots.filter(q=>!q.below)){
    for(let j=0;j<95;j++){
      const [x,y,z]=q.eye.map((v,i)=>v+(q.target[i]-v)*j/100)
      if(Math.abs(x)<width/2&&Math.abs(z)<depth/2)assert.ok(y>relief(x,z),q.id+' '+j)
    }
  }
  assert.equal(feeders.length,8)
  for(const f of feeders){
    close(mm(items.find(p=>p.key===f.id).pos,wiring.get(f.id).anchor),0,.001)
    assert.ok(f.route.length>=4&&f.length>0)
  }
  close(bill.rows.get('of-feed').used,feeders.reduce((s,f)=>s+f.length*.0011,0))
})
test('Ofoten · offline photographs, unique pins, complete stock and all ten languages',()=>{
  assert.equal(new Set(items.map(i=>i.key)).size,items.length)
  assert.equal(items.filter(i=>i.moving).length,29)
  assert.equal(bill.rows.get('of-f050').used,24)
  assert.equal(bill.rows.get('of-lok').used,2)
  assert.equal(bill.rows.get('of-guest').locations.length,bill.rows.get('of-guest').used)
  assert.equal(bill.rows.get('25087').packs,Math.ceil(bill.rows.get('25087').used/7))
  assert.ok(items.every(i=>bill.rows.has(i.sku)))
  assert.ok(room.products.filter(p=>p.availability==='handmade').every(p=>!p.pack&&!p.outlet))
  for(const [set,ids] of [[parts,room.products.map(p=>p.sku)],[journeys,room.journeys.map(j=>j.id)],[album,room.catalogue.map(e=>String(e.id))]])
    assert.deepEqual(Object.keys(set).sort(),ids.sort())
  for(const image of [cover.entry,cover.card,plan.photo,plan.bench,plan.service,...Object.values(parts),...Object.values(album),...Object.values(journeys)])
    assert.ok(image.startsWith('data:image/webp;base64,UklGR')&&image.length>400)
  const localized=p=>{
    if(!p?.[1]||p[0]===p[1])return
    assert.equal(lexicon[p[1]]?.length,8,p[1])
    for(let k=0;k<languages.length;k++)assert.ok(tr(p,k)?.trim())
  }
  localized(room.title)
  localized(cutNote)
  localized(profileTitle)
  localized(feederTitle)
  room.circuits.forEach(c=>[c.name,c.stop.title,...c.otherStops.map(s=>s.title)].forEach(localized))
  room.shots.forEach(q=>localized(q.name))
  room.journeys.forEach(q=>localized(q.title))
  room.stock.forEach(v=>[v.title,v.detail].forEach(localized))
  room.signs.forEach(([,zh,en])=>localized([zh,en]))
  room.catalogue.forEach(e=>[e.title,e.subtitle,e.story].forEach(localized))
  room.products.forEach(p=>[p.title,p.contents,p.intro,p.note].forEach(localized))
  for(let l=0;l<languages.length;l++)assert.doesNotMatch(bill.csv(l),/undefined|NaN|�/)
})
