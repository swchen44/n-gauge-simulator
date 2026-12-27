// Observe a full-size, unaccelerated run from the player controls. The
// requestAnimationFrame observer never rewrites train, camera or clock data.
import {strict as assert} from 'node:assert'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {openBrowser,frames,save} from './browser.mjs'
import {spans} from '../src/rooms/02/tracks.ts'

const out=process.argv[2]||'.work/alpine-drive',only=process.argv.slice(3)
const decks=spans.map(({route,id,from,to})=>({id,from,to,line:route.id}))
const run=await openBrowser(1440,900),p=run.page
await mkdir(out,{recursive:true})
p.setDefaultTimeout(9000)
const report={runs:{}}
const click=q=>p.locator(q).first().click(),button=k=>click(`[data-do="${k}"]`)
const key=k=>p.keyboard.press(k)
const wait=async(t)=>p.waitForFunction(t=>game.rail.time>=t,t,{timeout:45000})
const select=id=>click(`[data-train="${id}"]`)
async function shot(lang,k){
  await frames(p,3)
  await p.screenshot({path:join(out,lang+'-'+k+'.png')})
  console.log(lang,k,await p.evaluate(()=>[game.ui.lang,game.rail.selected,game.camera.view,+game.rail.time.toFixed(2)]))
}
async function camera(id){
  await button('camera')
  await click(`[data-view="${id}"][aria-pressed]`)
  await p.waitForFunction(id=>game.camera.view===id&&!game.camera.transition,id)
}

function observe(decks){
  const {rail:r,sound}=game
  const trains=Array.from(r.trains.values())
  const o=window.runLog={events:{},signals:{},faults:[],trains:{},meetings:[],frames:0,audio:{},longestFrame:0}
  const mark=k=>o.events[k]??=+r.time.toFixed(3)
  const fail=text=>{if(o.faults.length<8)o.faults.push({at:r.time,text})}
  for(const t of trains){
    const {route:c}=t
    o.trains[c.id]={name:t.stock.id,length:c.path.length,start:t.travelled,direction:t.dir,traversed:0,minimum:1e3,maximum:-1e3,
      climb:0,descent:0,stops:[],lap:0,maxSpeed:0}
    o.signals[c.id]=[]
  }
  let close=false,last=0
  function sample(now){
    requestAnimationFrame(sample)
    if(r.paused||o.done){last=0;return}
    if(last)o.longestFrame=Math.max(o.longestFrame,now-last)
    last=now
    o.frames++
    for(const t of trains){
      const {route:c,s}=t,path=c.path,p=path.at(s),id=c.id
      const v=o.trains[id],value=Math.tan(p.incline??0)*t.dir*100
      if(![p.x,p.y,p.z,p.a,s,t.v,t.travelled].every(Number.isFinite))fail('Invalid pose on '+id)
      if(t.v>2)mark(id+' started')
      if(value>1.8)mark(id+' climbs')
      if(value< -1.8)mark(id+' descends')
      v.minimum=Math.min(v.minimum,p.y)
      v.maximum=Math.max(v.maximum,p.y)
      v.climb=Math.max(v.climb,value)
      v.descent=Math.min(v.descent,value)
      v.maxSpeed=Math.max(v.maxSpeed,t.v)
      if(t.dir!==v.direction)fail('Unexpected reversal on '+id)
      v.traversed=(t.travelled-v.start)*v.direction
      v.lap=t.laps
      for(const q of decks)if(q.line===id&&s>=q.from&&s<q.to)mark(q.id)
      for(const [i,[a,b]] of c.tunnel.entries())if(a<=s&&s<=b)mark(id+' tunnel '+(i+1))
      if(t.lastStop==='station'&&t.hold>0){
        const error=Math.abs(c.stop.s-s)
        if(error>.025||t.v!==0)fail('Station braking on '+id)
        if(!v.stops.length||v.stops.at(-1).lap!==t.laps)
          v.stops.push({lap:t.laps,at:r.time,position:s,speed:t.v,error})
      }
      for(const signal of c.signals??[]){
        if(t.dir!==signal.dir)continue
        const aspect=r.aspect(c,signal.s,signal.dir)
        if(!o.signals[id].includes(aspect))o.signals[id].push(aspect)
      }
    }
    const [,,c,d]=trains,pc=c.route.path.at(c.s),pd=d.route.path.at(d.s)
    const distance=Math.hypot(pc.x-pd.x,pc.z-pd.z)
    if(distance<112&&c.dir!==d.dir){
      if(!close)o.meetings.push({at:r.time,gap:Infinity})
      close=true
      const q=o.meetings.at(-1)
      if(q.gap>distance)Object.assign(q,{gap:distance,x:pc.x,z:pc.z,nearest:r.time})
    }else close=false
    o.audio={...sound.events}
    o.time=r.time
  }
  requestAnimationFrame(sample)
}
async function drive(lang,l){
  const timer=await run.go('freeze&quality=high&room=02')
  await click(`[data-lang="${l}"]`)
  assert.equal(await p.evaluate(()=>game.ui.lang),l)
  if(!await p.evaluate(()=>game.sound.enabled))await button('mute')
  await p.waitForFunction(()=>game.sound.enabled)
  await p.evaluate(observe,decks)
  await camera('timber')
  await button('pause')
  await key('j')
  await shot(lang,'western')
  await camera('arch')
  await wait(6.25);await shot(lang,'bridge')
  await key('c')
  await wait(14.3);await shot(lang,'cab')
  await wait(17.34);await shot(lang,'tunnel')
  await select('B');await key('j');await camera('belvedere')
  await wait(23.5);await shot(lang,'summit')
  await select('C');await key('j');await key('f')
  await wait(31.38);await shot(lang,'valley')
  await select('D');await key('j');await key('v')
  await wait(35.08);await shot(lang,'windows')
  await select('A');await camera('gallery')
  await wait(54.87);await shot(lang,'arrive')
  await key('q');await wait(57.4);await shot(lang,'lobby')
  await key('e');await wait(65.59);await shot(lang,'arcade')
  await key('f');await wait(78.89);await shot(lang,'ascent')
  await select('C');await key('f');await wait(88.37);await shot(lang,'opposite')
  await camera('mill');await wait(100.83);await shot(lang,'mill')
  await camera('station');await wait(109.72);await shot(lang,'return')
  await select('D');await key('c')
  await wait(122.94);await shot(lang,'pass')
  await wait(125.1);await camera('steam')
  await wait(130.87);await shot(lang,'steam')
  await select('A');await key('c');await wait(140);await shot(lang,'plateau')
  await camera('arcade')
  await wait(159.22);await shot(lang,'back')
  await wait(162);await button('pause')
  const log=await p.evaluate(()=>{window.runLog.done=true;return {...window.runLog,gl:game.stage.renderer.getContext().getError()}})
  report.runs[lang]={timer,...log}
  await save(join(out,'drive.json'),report)
  assert.deepEqual(log.faults,[])
  assert.equal(log.gl,0)
  for(const [id,t] of Object.entries(log.trains)){
    assert(log.events[id+' started']>=0)
    assert(t.traversed>=t.length,'Full run on '+id)
    assert(t.stops.length>0&&t.stops.at(-1).error<.01,'Return on '+id)
    assert(log.signals[id].includes('green')&&log.signals[id].includes('red'),'Aspects on '+id)
  }
  for(const k of decks)assert(log.events[k.id]>=0,k.id)
  for(const k of ['A climbs','B climbs','A descends','B descends','A tunnel 1','A tunnel 2','A tunnel 3','B tunnel 1','C tunnel 1','D tunnel 1'])assert(log.events[k]>0,k)
  assert(log.meetings.length>=3)
  assert(log.trains.A.maximum-log.trains.A.minimum>113)
  assert(log.trains.B.maximum-log.trains.B.minimum>25)
  for(const k of ['doorOpen','doorClose','joints','bridgeFrames','steel','wood','stone','tunnelFrames','exhaust'])assert(log.audio[k]>0,k)
  assert.equal(log.audio.bridgeFrames,log.audio.steel+log.audio.wood+log.audio.stone)
  assert(log.audio.horns>=4)
  assert.deepEqual(run.errors,[])
}
try{
  for(const [l,lang] of ['zh-TW','en'].entries())if(!only.length||only.includes(lang))await drive(lang,l)
}catch(e){
  report.failure=String(e)
  report.observer=await p.evaluate(()=>window.runLog)
  await shot('error','drive')
  throw e
}finally{
  Object.assign(report,{info:await run.info(),errors:run.errors,warnings:run.warnings})
  await save(join(out,'drive.json'),report)
  await run.browser.close()
}
