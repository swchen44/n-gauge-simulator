import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Studio,minutes,phases,rates,timeText } from '../src/core/studio.ts'
import { PerformancePlan,recommended,ratioFor,budgets } from '../src/core/quality.ts'

const desktop={touch:false,mobile:false,cores:12,memory:16,width:1440,height:900}
const phone={...desktop,touch:true,mobile:true,width:844,height:390}
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<tolerance,a+' vs '+b)

test('fresh rooms run at 60× and old clocks keep their time and pause mode',()=>{
  assert.deepEqual(rates,[1,60,120,240,360])
  const room=new Studio()
  assert.equal(room.speed,60)
  assert.equal(room.flow,true)
  room.advance(60)
  assert.equal(timeText(room.minute),'13:00')
  for(const speed of [5,10,20,50]){
    const saved=new Studio(JSON.stringify({minute:1037,flow:false,speed,quality:'eco',ceiling:76}))
    assert.deepEqual([saved.minute,saved.flow,saved.speed,saved.quality,saved.ceiling],[1037,false,60,'eco',76])
    saved.query(new URLSearchParams('time=17:30&flow='+speed))
    assert.deepEqual([saved.minute,saved.flow,saved.speed],[1050,true,60])
  }
  for(const speed of rates){
    room.query(new URLSearchParams('time=05:00&flow='+speed))
    room.advance(86400/speed)
    close(room.minute,300)
    assert.equal(new Studio(room.serialize()).speed,speed)
  }
  room.query(new URLSearchParams('flow=0'))
  assert.equal(room.flow,false)
})

test('the room clock uses actual time in every gear, wraps midnight and respects pause',()=>{
  assert.equal(minutes('06:07'),367)
  assert.equal(minutes('7:01'),421)
  for(const s of [null,'','23:60','-3','24:00','00:0','sunset'])assert.equal(minutes(s),undefined)
  assert.equal(timeText(-1),'23:59')
  assert.equal(timeText(1440),'00:00')
  for(const speed of rates){
    const s=new Studio()
    s.speed=speed;s.minute=1439;s.flow=false
    s.advance(600);assert.equal(s.minute,1439)
    s.flow=true
    s.advance(50,true);s.advance(-1);s.advance(Infinity)
    assert.equal(s.minute,1439)
    for(let i=0;i<3600;i++)s.advance(1/60)
    close(Math.min(Math.abs(s.minute-(speed-1)),Math.abs(s.minute-1440-(speed-1))),0)
    assert.equal(timeText(s.minute),timeText(speed-1))
    s.advance(60*1440)
    assert.equal(timeText(s.minute),timeText(speed-1))
  }
})

test('the five daily cues stay ordered even when the endpoints move',()=>{
  const s=new Studio()
  assert.deepEqual(phases.map(p=>s.at(p)),[330,720,1080,1125,1260])
  s.seek('18:45')
  s.schedule('sunset',1050)
  assert.equal(s.minute,1095)
  s.schedule('twilight',1070);s.schedule('midnight',1130)
  assert.equal(s.minute,1070)
  for(const p of phases){
    s.minute=s.at(p)
    assert.equal(s.light().phase,p)
  }
  for(const a of [0,370,1439])for(const b of [0,1100,1439]){
    s.schedule('sunrise',a);s.schedule('sunset',b)
    for(const p of ['daytime','twilight','midnight'])s.schedule(p,a)
    const points=phases.map(p=>s.at(p))
    assert(points.every((x,i)=>x>=0&&x<=1439&&(!i||x>points[i-1])))
    let prev
    for(let m=0;m<1440;m++){
      s.minute=m
      const v=s.light()
      assert(v.glow>=0&&v.glow<=1)
      assert([...v.sun,...v.direct,...v.sky].every(Number.isFinite))
      if(prev)assert(Math.abs(v.night-prev.night)<.04)
      prev=v
    }
    s.minute=s.at('daytime');assert.equal(s.light().night,0)
    s.minute=s.at('midnight');assert.equal(s.light().night,1)
  }
})

test('ceiling light, town lights, time and exposure can be set independently',()=>{
  const s=new Studio()
  s.query(new URLSearchParams('quality=eco&time=sunset&flow=240&dof=70'))
  assert.deepEqual([s.quality,s.minute,s.flow,s.speed,s.blur],['eco',1080,true,240,70])
  const night=s.light().night
  s.ceiling=73;s.brightness=140;s.warmth=-57;s.lights='offLamp'
  const x=s.light()
  assert.deepEqual([x.night,x.brightness,x.ceiling,x.warmth,x.glow,x.unlit],[night,1.4,.73,-.57,0,true])
  s.lights='onLamp';assert.equal(s.light().glow,1)
  s.lights='autoLamp';assert.equal(s.light().glow,night)
})

test('per-shot aperture and distance survive reopening and do not change the defaults',()=>{
  const a=new Studio()
  a.scenes.platform={strength:180,focus:123.25}
  a.scenes.window={strength:0}
  a.blur=50;a.ceiling=55;a.noon=801;a.nightAt=1300
  a.schedule('sunset',1060);a.schedule('twilight',1100)
  a.quality='balanced';a.cap=24;a.volume=31
  const b=new Studio(a.serialize())
  assert.deepEqual(JSON.parse(b.serialize()),JSON.parse(a.serialize()))
  assert.deepEqual(b.depth('platform'),{strength:180,focus:123.25})
  assert.deepEqual(b.depth('window'),{strength:0})
  assert.equal(b.depth('station').strength,50)
  delete b.scenes.window
  assert.equal(b.depth('window').strength,50)
  const damaged=new Studio('{"speed":900,"quality":"broken","minute":-100,"scenes":{"__proto__":{"strength":3},"cab":{"strength":999,"focus":-1}}}')
  assert.equal(damaged.speed,60);assert.equal(damaged.quality,'autoQuality')
  assert.deepEqual(Object.keys(damaged.scenes),['cab'])
  assert.deepEqual(damaged.depth('cab'),{strength:240,focus:1})
  assert.equal(new Studio('{').minute,720)
})

test('automatic profiles respect the hardware and only step down after sustained slow frames',()=>{
  assert.equal(recommended(phone),'eco')
  assert.equal(recommended({...phone,width:1024,height:768}),'balanced')
  assert.equal(recommended({...desktop,cores:2}),'eco')
  assert.equal(recommended(desktop),'high')
  const p=new PerformancePlan('autoQuality',0,desktop)
  p.reset()
  let now=1
  const sample=(frames,hz)=>{for(let i=0;i<frames;i++){p.sample(now);now+=1000/hz}}
  sample(72,20);assert.equal(p.profile,'high')
  sample(120,60);assert.equal(p.profile,'high')
  sample(80,16);assert.equal(p.profile,'balanced')
  sample(150,15);assert.equal(p.profile,'eco')
  p.select('high');sample(150,10);assert.equal(p.profile,'high')
  p.select('autoQuality');p.assess(2048);assert.equal(p.profile,'eco')
  for(const q of ['eco','balanced','high']){
    const ratio=ratioFor(q,3840,2160,3,2048)
    assert(3840*ratio<=2048)
    assert(3840*2160*ratio**2<=budgets[q].pixels+.001)
  }
})

test('24/30/60 fps limits keep fractional deadlines across 60, 90 and 120 Hz displays',()=>{
  for(const hz of [60,90,120])for(const cap of [24,30,60]){
    const plan=new PerformancePlan('eco',cap,phone)
    let rendered=0
    for(let i=0;i<hz*10;i++)if(plan.due(i*1000/hz))rendered++
    assert(Math.abs(rendered-cap*10)<=1,[hz,cap,rendered].join('/'))
  }
})

test('Lens overrides belong to the visited table, including legacy saved shots with matching names',()=>{
  const a=new Studio('{"minute":1215,"scenes":{"platform":{"strength":140,"focus":212}}}')
  a.useRoom('02')
  assert.deepEqual(a.depth('platform'),{strength:100})
  a.scenes.platform={strength:170,focus:381}
  a.useRoom('01')
  assert.deepEqual(a.depth('platform'),{strength:140,focus:212})
  const b=new Studio(a.serialize())
  b.useRoom('02')
  assert.deepEqual(b.depth('platform'),{strength:170,focus:381})
  assert.equal(b.minute,1215)
  delete b.scenes.platform
  b.useRoom('01')
  assert.equal(b.depth('platform').focus,212)
  b.useRoom('02')
  assert.equal(b.depth('platform').focus,undefined)
})
