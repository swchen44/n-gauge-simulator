// Operate the published controls at real speed. The observer only reads the
// running layout and records the actual frames drawn, including switch locks.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {openBrowser,frames,save} from './browser.mjs'
const output=process.argv[2]??'.work/drive'
await mkdir(output,{recursive:true})
const run=await openBrowser(),p=run.page
const report={languages:{}}
const lang=process.argv[3]
const click=q=>p.locator(q).first().click({timeout:6000})
const button=a=>click('[data-do="'+a+'"]')
const key=a=>p.keyboard.press(a)
const wait=(fn,ms=35000)=>p.waitForFunction(fn,null,{timeout:ms})
const start=Date.now()
const picture=async name=>{
  const fn=join(output,name+'.png')
  await p.screenshot({path:fn})
  console.log(name,Math.round((Date.now()-start)/1000)+'s')
}
async function camera(id){
  await button('camera')
  await click('[data-view="'+id+'"][aria-pressed]')
  await wait(()=>!game.camera.transition,5000)
}
function observe(){
  const {rail:r,sound}=game
  const trains=[...r.trains.values()]
  const o=window.journey={frames:0,encounters:[],events:{},faults:[],signal:{},gateCovered:0,stations:{},maxGap:0}
  let previous=performance.now(),near=false,closed=false
  const round=n=>Math.round(n*100)/100,half=t=>t.stock.lengths.reduce((a,b)=>a+b,0)*.5
  const mark=k=>o.events[k]??=round(r.time)
  const fail=e=>{if(o.faults.length<10)o.faults.push([round(r.time),e])}
  function frame(now){
    requestAnimationFrame(frame)
    if(r.paused){previous=now;return}
    o.frames++
    o.maxGap=Math.max(o.maxGap,round(now-previous))
    previous=now
    const cross=r.crossings[0]
    if(cross.alarm)mark('warning')
    if(cross.gate===1){mark('gate down');closed=true}
    if(closed&&cross.gate===0)mark('gate cleared')
    for(const t of trains){
      const c=t.route,s=t.s,id=c.id
      if(t.v>15)mark(id+' depart')
      if(!t.onSpur&&Math.abs(s-c.crossings[0])<half(t)+20){
        if(cross.gate<1||!cross.alarm)fail('train entered open crossing')
        o.gateCovered++
        mark(id+' crossing')
      }
      if(!t.onSpur&&c.tunnel.some(([a,b])=>s>=a&&s<=b))mark(id+' tunnel')
      if(!t.onSpur){
        const section=c.path.named(id==='C'?'truss':'girder1')
        if(s>=section.s&&s<section.s+(id==='C'?section.length:248))mark(id+' bridge')
      }
      if(t.lastStop==='station'&&t.hold>0&&t.laps>0&&!o.stations[id]){
        mark(id+' return')
        o.stations[id]={laps:t.laps,centre:round(s),error:round(s-c.stop.s),speed:t.v}
      }
      if(t.onSpur){
        if(!r.locked(id)||!r.points.get(id))fail('released under train')
        mark(id+' locked')
        if(t.lastStop==='buffer'&&t.hold>0&&t.v===0){
          mark(id+' buffer')
          const j=c.siding
          o.bufferGap=round(j.path.length-(s-j.joint)*j.sign-half(t))
        }
        if(t.dir!==c.siding.sign)mark(id+' backing')
      }else if(o.events[id+' backing']&&!r.locked(id)&&!r.points.get(id))mark(id+' released')
      for(const dir of [-1,1]){
        const colour=r.aspect(c,c.stop.s+dir*(id==='C'?278:733),dir)
        o.signal[id+dir]??=[]
        if(!o.signal[id+dir].includes(colour))o.signal[id+dir].push(colour)
      }
    }
    const [a,b]=trains,p=a.route.path.at(a.s),q=b.route.path.at(b.s)
    const distance=Math.hypot(p.x-q.x,p.z-q.z)
    if(a.dir!==b.dir&&!a.onSpur&&!b.onSpur&&a.v>4&&b.v>4&&distance<90){
      if(!near)o.encounters.push({time:round(r.time),x:round(p.x),z:round(p.z),gap:round(distance)})
      near=true
    }else near=false
    o.audio={...sound.events}
    o.time=round(r.time)
  }
  requestAnimationFrame(frame)
}
async function ride(l){
  const language=l?'en':'zh-TW'
  await run.go('freeze')
  await click('[data-lang="'+l+'"]')
  await button('collection')
  await click('[data-stock="313"]')
  await click('[data-dir="1"]')
  await click('[data-place="C"]')
  await button('auto')
  await click('[data-train="A"]')
  await button('mute')
  await camera('crossing')
  await p.evaluate(observe)
  await button('pause')
  await wait(()=>journey.events['A crossing'])
  await picture(language+'-crossing')
  await key('q')
  await key('j')
  await wait(()=>journey.events['gate cleared'])
  await key('e')
  await key('c')
  await wait(()=>journey.events['A bridge'])
  await picture(language+'-girders')
  await click('[data-train="C"]')
  await key('q')
  await wait(()=>journey.events['C tunnel'])
  await picture(language+'-gallery')
  await click('[data-train="B"]')
  await key('f')
  await wait(()=>journey.events['B tunnel'])
  await wait(()=>journey.encounters.length,70000)
  await picture(language+'-meet')
  await click('[data-train="A"]')
  await camera('tunnel')
  await wait(()=>journey.events['A tunnel'])
  await wait(()=>{const t=game.rail.active;return t.s<t.route.tunnel[0][0]+346})
  await picture(language+'-portal')
  await camera('bridge')
  await wait(()=>journey.events['C bridge'])
  await wait(()=>{const t=game.rail.trains.get('C');return t.s>=t.route.path.named('truss').s+87})
  await picture(language+'-truss')
  await camera('opposite')
  await wait(()=>journey.events['A return'],44000)
  await picture(language+'-return')
  await button('map')
  await click('[data-point="A"]')
  assert.equal(await p.evaluate(()=>game.rail.points.get('A')),true)
  await button('close')
  await click('[data-train="C"]')
  await key('v')
  await wait(()=>journey.events['C return'],56000)
  await click('[data-train="B"]')
  await wait(()=>journey.events['B return'],54000)
  await click('[data-train="A"]')
  await camera('switch')
  await button('map')
  await wait(()=>journey.events['A locked'],105000)
  await wait(()=>document.querySelector('[data-point=A]').dataset.status==='lockedon')
  await click('[data-point=A]')
  assert.equal(await p.evaluate(()=>game.rail.points.get('A')),true)
  await wait(()=>{const t=game.rail.active;return t.route.siding.joint-t.s>-326})
  await picture(language+'-lock')
  await key('f')
  await wait(()=>journey.events['A buffer'])
  await picture(language+'-buffer')
  await wait(()=>journey.events['A backing'])
  await camera('switch')
  await wait(()=>journey.events['A released'])
  await frames(p,8)
  await button('pause')
  const log=report.languages[language]=await p.evaluate(()=>journey)
  await save(join(output,'drive.json'),report)
  console.log(language,JSON.stringify(log))
  assert.equal(log.bufferGap,55)
  assert.equal(log.faults.length,0)
  assert.ok(log.encounters.length&&log.gateCovered>100)
  for(const id of ['A','B','C']){
    for(const label of ['depart','bridge','tunnel','return'])assert.ok(log.events[id+' '+label])
    assert.equal(log.stations[id].error,0)
    assert.equal(log.stations[id].speed,0)
    assert.ok(log.signal[id+'1'].length===3||log.signal[id+'-1'].length===3)
  }
  for(const k of ['doorOpen','doorClose','joints','bridgeFrames','tunnelFrames','bells','horns'])assert.ok(log.audio[k]>0,k)
  assert.deepEqual(run.errors,[])
}
try{
  for(const l of [0,1])if(lang===undefined||Number(lang)===l)await ride(l)
}catch(e){
  await picture('failure')
  report.failure=String(e)
  report.observer=await p.evaluate(()=>window.journey)
  throw e
}finally{
  Object.assign(report,{environment:await run.info(),errors:run.errors,warnings:run.warnings})
  await save(join(output,'drive.json'),report)
  await run.browser.close()
}
