import {test} from 'node:test'
import assert from 'node:assert/strict'
import {offset} from '../src/core/geometry.ts'
import {follow} from '../src/core/chase.ts'
import {Railway,cars,carPin,pinInset,lengthOf,windowAt,canBoard} from '../src/core/operation.ts'
import {destination,launch,startJourney,returnFromJourney,currentJourney} from '../src/core/launch.ts'
import {Bill} from '../src/core/bill.ts'
import {opening} from '../src/core/opening.ts'
import {languages,tr,lexicon} from '../src/i18n/index.ts'
import {room as valley} from '../src/rooms/01/room.ts'
import {room as alps} from '../src/rooms/02/room.ts'
import {room as forest} from '../src/rooms/03/room.ts'
import {room as sylt} from '../src/rooms/04/room.ts'
import {room} from '../src/rooms/05/room.ts'
import {cuts,boards,railTotal,trim,stockLength,roads,railSKU,world,london,academy,mast,feeders,tunnel,spacing,feedAt,chain} from '../src/rooms/05/tracks.ts'
import {timeBall} from '../src/rooms/05/diorama.ts'
import {legs,Passage} from '../src/rooms/05/passage.ts'
import {LondonWalk} from '../src/rooms/05/walk.ts'
import {wiring} from '../src/rooms/05/wiring.ts'
import album from '../src/rooms/05/album.generated.json' with {type:'json'}
import cover from '../src/rooms/05/cover.generated.json' with {type:'json'}
import plan from '../src/rooms/05/plan.generated.json' with {type:'json'}
import parts from '../src/rooms/05/parts.generated.json' with {type:'json'}
import trips from '../src/rooms/05/journeys.generated.json' with {type:'json'}

const layouts=[valley,alps,forest,sylt,room],items=opening(plan.items)
const bill=new Bill(room.products,items),get=sku=>bill.rows.get(sku)
const [c,outer]=room.circuits,path=c.path
const close=(a,b,tol=.00001)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`)
const trip=id=>launch(room,new URLSearchParams({journey:id}))

test('Bellcourt is selectable in the five-room entrance and via a vehicle, outing, trip or kit',()=>{
  const dest=query=>destination(new URLSearchParams(query),layouts)?.id
  assert.equal(dest('lang=de'),undefined)
  for(const q of ['room=5','room=05','album=502','part=SL-300F','part=bc-pier','view=greatwheel',
    'walk=square','walk=street','walk=college',...room.journeys.map(j=>'journey='+j.id),
    ...room.stock.map(q=>'ride='+q.id)])assert.equal(dest(q),'05',q)
  assert.equal(dest('room=03&walk=street'),'03')
  assert.equal(dest('walk=grove'),'03')
  assert.equal(dest('tide=25'),'04')
  for(const q of room.journeys)assert.equal(currentJourney(trip(q.id).rail),q.id)
  for(const s of room.stock){
    const {rail:r,view}=launch(room,new URLSearchParams({ride:s.id}))
    assert.equal(r.trains.size,2)
    assert.equal(r.selected,s.id==='POST'?'B':'A')
    assert.equal(new Set([...r.trains.values()].map(t=>t.stock.id)).size,2)
    assert.equal(r.active.stock,s)
    assert.equal(view,'window')
    assert.equal(windowAt(r.active).car,s.window.car)
    assert.equal(canBoard(s,0),false)
  }
})

test('All three sets clear both platforms, the tunnel, the display roads and the closed curves',()=>{
  assert.equal(room.scale,148)
  assert.equal(room.gauge,9)
  close(path.minR,450)
  close(path.length,2*3950+2*585+2*Math.PI*450)
  assert.equal(path.loop,true)
  assert.deepEqual(world(1135,64,1640),[-1365,0,540])
  close(path.at(academy).x,1520)
  close(path.at(mast).x,630)
  close(tunnel[1]-tunnel[0],270)
  for(const r of roads){
    assert.equal(r.loop,false)
    close(r.length,924)
    assert.ok(Math.abs(path.at(london).z-r.at(1).z)>70)
  }
  close(outer.path.minR,486)
  close(outer.path.length,path.length+2*Math.PI*spacing)
  for(const side of room.circuits){
    assert.equal(side.path.loop,true)
    close(side.path.gap,0)
    const other=side===c?outer:c
    for(const {x,z} of side.path.samples(4.5)){
      close(other.path.project(x,z).d,spacing)
      assert.ok(2500-Math.abs(x)>38&&1100-Math.abs(z)>38)
    }
    close(side.path.at(academy).z,side.path.at(london).z)
  }
  for(const side of room.circuits)for(const stock of room.stock){
    const path=side.path
    assert.ok(stock.minRadius<=path.minR)
    assert.ok(stock.vehicles.every(v=>v.width<=20))
    for(const stop of [side.stop,...side.otherStops])assert.ok(lengthOf(stock)+12<=stop.length)
    const t=new Railway(room,[{...room.traffic.find(q=>q.circuit===side.id),stock:stock.id}]).active
    for(let s=0;s<path.length;s+=21.5){
      t.s=s
      const set=cars(t)
      for(const [i,car] of set.entries()){
        const {x,y,z}=car.pose
        assert.ok(Math.abs(x)<2462&&Math.abs(z)<982)
        close(y,0)
        // The ends swing outwards on a bend and body centres swing in.
        for(const u of [-car.length/2,0,car.length/2])for(const sign of [-1,1]){
          const [x,,z]=offset(car.pose,u,0,stock.vehicles[i].width/2*sign)
          assert.ok(path.project(x,z).d<15)
        }
        if(!i)continue
        const a=carPin(set[i-1],-1),b=carPin(car,1)
        close(Math.hypot(...a.map((v,j)=>v-b[j])),2*pinInset,.00015)
      }
    }
  }
})

test('Cut list accounts for every rail, each outer curve, kerf, offcut, insulated display line and feeder',()=>{
  assert.equal(cuts.length,32)
  assert.equal(boards.length,29)
  for(const path of [c.path,outer.path,...roads]){
    let s=0
    for(const q of cuts.filter(k=>k.path===path)){
      close(s,q.start)
      assert.ok(q.outer>=q.end-q.start)
      const item=get(railSKU).locations.find(p=>p.key===q.id)
      close(item.qty*1000,q.end-q.start)
      assert.ok(item.underCover||path.loop)
      s=q.end
    }
    close(s,path.length)
  }
  close(trim,32+4*Math.PI*4.775)
  for(const b of boards){
    assert.ok(b.remaining>=0)
    close(b.used+b.remaining,stockLength)
  }
  assert.equal(boards.filter(b=>b.list.length===2).length,3)
  close(get(railSKU).used,railTotal/1000)
  assert.equal(get(railSKU).packs,29)
  assert.equal(get('bc-joint').used,22)
  assert.equal(get('bc-buffer').used,4)
  assert.equal(get('bc-feed').used,8)
  assert.equal(get('bc-lead').locations.length,8)
  close(feeders[2].at.x,get('bc-backbridge').locations[0].pos[0])
  close(feeders[2].at.z-spacing/2,get('bc-backbridge').locations[0].pos[2])
  close(feeders[6].at.x,feeders[2].at.x+110)
  close(feeders[6].at.z,feeders[2].at.z-spacing)
  let length=0
  for(const {id,s,path} of feeders){
    assert.ok(id.startsWith('F-'+path.id))
    assert.equal(feedAt(path,s)?.id,id)
    assert.ok(cuts.some(q=>q.path===path&&q.start===s))
    const wire=wiring.get(id)
    assert.equal(wire,wiring.get('X-'+id))
    assert.equal(get('bc-feed').locations.find(p=>p.key===id).underCover,true)
    close(wire.anchor[0],path.at(s).x)
    close(wire.anchor[2],path.at(s).z)
    length+=wire.length
  }
  close(get('bc-lead').used,length*1.1/1000)
})

test('Two independent controllers, opposing locomotives and simultaneous station calls',()=>{
  const r=new Railway(room),a=r.trains.get('A'),b=r.trains.get('B')
  assert.deepEqual([a.stock.id,b.stock.id,a.dir,b.dir,a.orientation,b.orientation],['STAR','POST',1,-1,1,-1])
  const start=cars(b)[0]
  r.tick(1)
  assert.ok(cars(b)[0].pose.x<start.pose.x)
  assert.equal(a.s,london)
  const stops={A:[],B:[]}
  let shared=false
  for(let i=1;i<2400;i++){
    const old=[a.hold,b.hold]
    r.tick(.1)
    for(const [j,t] of [a,b].entries()){
      if(t.hold>old[j]){
        assert.equal(t.v,0)
        stops[t.route.id].push(Math.round(t.s))
      }
    }
    if(a.hold>0&&b.hold>0&&a.s===london&&b.s===london)shared=true
  }
  assert.ok(a.laps&&b.laps)
  assert.ok(shared,'Both trains should call at Bellcourt together at the start')
  assert.deepEqual(stops.A.slice(0,3),[academy,london,academy])
  assert.deepEqual(stops.B.slice(0,3),[london,academy,london])
  r.selected='B';r.throttle(0);r.tick(5)
  assert.equal(b.v,0)
  assert.equal(a.auto,true)
  assert.equal(a.requested,c.speed)
  const stopped=b.s,passed=a.travelled
  r.tick(10)
  assert.equal(b.s,stopped)
  assert.ok(a.travelled>passed)
  assert.equal(r.remove('B'),undefined)
  assert.equal(r.place('B','FINCH',-1),undefined)
  assert.equal(r.trains.get('B').orientation,-1)
  assert.equal(r.trains.get('A'),a)
})

test('The Thames encounter and the one o’clock tour meet over the correct bridges',()=>{
  for(const [id,x,start,end] of [['meet',2840,2.5,3],['star',2050,12.4,13.3]]){
    const {rail:r}=trip(id)
    const a=r.trains.get('A'),b=r.trains.get('B')
    assert.equal(r.trains.size,2)
    assert.equal(r.selected,id==='meet'?'B':'A')
    const pos=()=>[a.s+lengthOf(a.stock)/2,b.s-lengthOf(b.stock)/2]
    for(let i=0;i<1000&&pos()[0]<pos()[1];i++)r.tick(1/60)
    assert.ok(r.time>start&&r.time<end,id+' '+r.time)
    close(pos()[0],chain(x),15)
    close(pos()[1],pos()[0],4)
    assert.ok(a.v>0&&b.v>0)
    assert.ok(a.dir!==b.dir)
    if(id==='star'){
      r.tick(12)
      assert.ok(b.s<1300,'Mail clears the sight line to the time ball')
    }
  }
})

test('Chase lenses stay below the glass trusses and above the stock on either line',()=>{
  const r=new Railway(room)
  for(const t of r.trains.values()){
    const [begin,end]=t.route.shed
    for(const side of [1,-1])for(let nose=begin;nose<=end;nose+=8){
      t.s=nose-t.dir*lengthOf(t.stock)/2
      const lead=cars(t)[0],shot=follow(t,lead,1,side,255,.68,.43)
      assert.ok(shot.eye[1]>32&&shot.eye[1]<76)
      // The hotel clocks are 28 mm out from road B and level with the lens.
      const centre=t.route.path.at(nose).z
      assert.ok(Math.abs(shot.eye[2]-centre)<=18,'Lens reaches platform furniture on '+t.route.id)
    }
  }
})

test('On both approaches the follow camera clears the semaphore posts and their moving arms',()=>{
  const r=new Railway(room),installed=get('bc-signal').locations
  assert.equal(installed.length,4)
  for(const c of room.circuits)for(const q of c.signals){
    const {x,z}=c.path.at(q.s)
    const post=z+q.side*22
    assert.ok(installed.some(p=>Math.abs(p.pos[0]-x)<.01&&Math.abs(p.pos[2]-post)<.01),q.id)
    // The arm swings away from the running road. Include its lens on
    // the track side and the ladder at the back of the post.
    for(const t of r.trains.values())for(const side of [-1,1])for(let d=-200;d<=200;d++){
      t.s=q.s-t.dir*lengthOf(t.stock)/2+d
      const {eye}=follow(t,cars(t)[0],1,side,255,.68,.43)
      const lateral=(eye[2]-post)*q.side
      const gap=Math.hypot(Math.max(0,Math.abs(eye[0]-x)-5),Math.max(0,eye[1]-43),Math.max(0,-4.5-lateral,lateral-13.5))
      assert.ok(gap>4,q.id+' blocks the camera on '+t.route.id+' at '+t.s)
    }
  }
})

test('Regular service visits both stations in either direction without a second stop on departure',()=>{
  for(const dir of [1,-1]){
    const r=new Railway(room),t=r.active
    if(dir<0)r.reverse()
    t.hold=0
    let prev=0
    const calls=[]
    for(let i=0;i<4000&&calls.length<3;i++){
      r.tick(.1)
      if(t.hold>prev){
        calls.push(t.s)
        assert.equal(t.v,0)
        assert.equal(t.lastStop,'station')
        assert.equal(r.aspect(c,t.s,dir),'red')
      }
      prev=t.hold
    }
    assert.equal(calls.length,3)
    ;[academy,london,academy].forEach((v,i)=>close(v,calls[i]))
    assert.equal(t.dir,dir)
    assert.ok(t.laps>=1)
  }
})

test('The event aligns the first passenger window with the mast, at any frame rate and with no doors opening',()=>{
  for(const dt of [1/120,1/60,1/30,.1]){
    const {rail:r}=trip('star'),t=r.active,story=new Passage(t)
    const seen=new Set(),times=[],minutes=[]
    let bell=0,paused=false
    while(!story.finished&&r.time<61){
      r.tick(dt)
      story.update(t,dt)
      if(story.leg==='arrived'){close(t.v,0);close(t.s,academy);assert.equal(t.lastStop,'station')}
      seen.add(story.leg)
      if(story.ring)bell++
      minutes.push(story.minute(1110))
      if(story.seconds>=0&&story.seconds<7.41){
        times.push(t.hold)
        assert.equal(t.door,0)
        close(t.v,0)
        close(cars(t)[windowAt(t).car].pose.x,world(3130,0,0)[0])
        assert.ok(story.ball>=0&&story.ball<=1)
        if(story.seconds>1.1)close(story.ball,1)
        if(!paused){
          paused=true
          const at=story.seconds
          r.paused=true;r.tick(3);story.update(t,0)
          close(story.seconds,at);r.paused=false
        }
      }
    }
    assert.deepEqual([...seen],legs)
    assert.equal(bell,1)
    assert.ok(times.length*dt>7.35)
    assert.equal(story.finished,true)
    assert.equal(t.callAt,undefined)
    assert.ok(r.time>52&&r.time<54)
    close(t.s,academy)
    assert.ok(minutes.every((m,i)=>!i||minutes[i-1]<=m))
  }
})

test('Leaving a journey restores the original consist and an interrupted passage releases its temporary call',()=>{
  const r=new Railway(room),t=r.active
  r.tick(20)
  const state={...t},second=r.trains.get('B'),mailState={...second},time=r.time
  for(const id of ['mail','star','timeball']){
    assert.ok(startJourney(r,id))
    assert.equal(currentJourney(r),id)
  }
  const pass=new Passage(r.active)
  pass.update(r.active,0)
  assert.equal(pass.leg,'right')
  r.throttle(0)
  pass.update(r.active,.04)
  assert.equal(pass.finished,true)
  assert.equal(r.active.callAt,undefined)
  assert.ok(returnFromJourney(r))
  assert.equal(r.active,t)
  assert.deepEqual(t,state)
  assert.equal(r.trains.get('B'),second)
  assert.deepEqual(second,mailState)
  close(r.time,time)
  assert.equal(currentJourney(r),undefined)
  assert.equal(returnFromJourney(r),false)
})

test('The one o’clock ball has two raising signals and a one-second drop independent of the journey',()=>{
  for(const [m,v] of [[0,1],[774,1],[776,.5],[779,0],[780,0],[780+.5/60,.25],[781,1],[1439,1]])close(timeBall(m),v)
})

test('Each walk can be scrubbed or reversed, never loses its bearings and keeps its eyes above the steps',()=>{
  for(const kind of ['street','square','college']){
    const w=new LondonWalk(kind)
    assert.ok(w.length>300&&w.duration>=20)
    for(let i=0;i<=400;i++){
      const frame=w.frame(i/400),back=w.frame(i/400,Math.PI*4)
      const {eye,target}=frame
      assert.ok([...eye,...target].every(Number.isFinite))
      close(Math.hypot(...target.map((v,j)=>v-eye[j])),72)
      back.target.forEach((v,j)=>close(v,target[j]))
      if(i){
        const prev=w.frame((i-1)/400)
        assert.ok(Math.hypot(...prev.eye.map((v,j)=>v-eye[j]))<3)
        assert.ok(Math.hypot(...prev.target.map((v,j)=>v-target[j]))<13)
      }
      if(kind==='street')assert.ok(Math.abs(eye[0]+395)<1.2)
      else if(kind==='college')assert.ok(eye[1]>18)
    }
    if(kind==='square'){
      const {eye,target}=w.frame(1)
      assert.ok(target[2]>eye[2]&&target[1]<eye[1])
    }
  }
})

test('Paper plans, launch inventory, gallery and illustrated parts list describe the same models',()=>{
  assert.ok(items.length>=1500)
  assert.equal(new Set(items.map(p=>p.key)).size,items.length)
  const counts={'bc-signal':4,'bc-footbridge':1,'bc-goods':13,'bc-arches':1,'bc-archshop':8,'bc-backbridge':1,
    'bc-wheel':1,'bc-riser':10,'bc-hotel':1,'bc-school':1,'bc-stars':1,'bc-garden':1,
    'bc-portal':1,'bc-wharf':13,'bc-pier':1,'bc-engine':2,'bc-tender':2,'bc-coach':6,'bc-tank':0,'bc-mail':1}
  for(const [id,n] of Object.entries(counts))assert.equal(get(id).locations.length,n,id)
  assert.equal(get('bc-time').locations[0].pos[0],world(3130,0,0)[0])
  assert.equal(get('bc-portal').locations[0].pos[2],path.at(tunnel[0]).z+spacing/2)
  close(get('water').used,(962*480+660*2200)/1000)
  assert.ok(get('bc-tree').locations.length>400)
  assert.equal(get('bc-home').locations.length,318)
  for(const part of room.products){
    if(part.sku.startsWith('bc-')){
      assert.equal(part.pack,0)
      assert.equal(part.availability,'handmade')
      assert.equal(get(part.sku).packs,0)
    }
  }
  assert.deepEqual(Object.keys(parts).sort(),room.products.map(q=>q.sku).sort())
  assert.deepEqual(Object.keys(album).sort(),room.catalogue.map(q=>String(q.id)).sort())
  assert.deepEqual(Object.keys(trips).sort(),room.journeys.map(q=>q.id).sort())
  assert.equal(new Set([plan.bench,plan.photo,plan.service]).size,3)
  for(const pic of [cover.entry,cover.card,plan.bench,plan.photo,plan.service,...Object.values(parts),...Object.values(album),...Object.values(trips)]){
    assert.ok(pic.startsWith('data:image/webp;base64,UklGR')&&pic.length>400)
  }
})

test('The ten languages cover the new room, its stations, catalogue, workshop and walks',()=>{
  const translated=pair=>{
    if(!pair||!pair[1]||pair[0]===pair[1])return
    assert.equal(lexicon[pair[1]]?.length,8,pair[1])
    languages.forEach((_,i)=>assert.ok(tr(pair,i).trim(),pair[1]))
  }
  translated(room.title)
  for(const q of room.circuits)[q.name,q.stop.title,...q.otherStops.map(s=>s.title)].forEach(translated)
  room.shots.forEach(s=>translated(s.name))
  room.journeys.forEach(j=>translated(j.title))
  room.stock.forEach(m=>[m.title,m.detail,m.facts].forEach(translated))
  room.products.forEach(p=>[p.title,p.intro,p.note,p.contents].forEach(translated))
  room.catalogue.forEach(q=>[q.title,q.subtitle,q.story].forEach(translated))
  for(const [,zh,en] of room.signs)translated([zh,en])
  languages.forEach((_,i)=>assert.doesNotMatch(bill.csv(i),/undefined|NaN|�/))
})
