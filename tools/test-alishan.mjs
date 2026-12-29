// Run against the local, self-contained player, or set URL to the dev server.
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {openBrowser,frames,save} from './browser.mjs'
import {room} from '../src/rooms/03/room.ts'
import {site} from '../src/rooms/03/tracks.ts'
import {cutCSV} from '../src/rooms/03/schedule.ts'

const out=process.argv[2]||'.work/alishan/play'
const url=process.env.URL||'dist/index.html'
const base=url.endsWith('html')?pathToFileURL(resolve(url)).href:url
await mkdir(out,{recursive:true})
const {page:p,go,errors,warnings,info,browser}=await openBrowser(1340,756,url,{hasTouch:true})
p.setDefaultTimeout(8200)
const report={profiles:{},errors,warnings,extraRequests:[]}
p.on('request',r=>{
  if(base.startsWith('file:')&&/^https?:/.test(r.url()))report.extraRequests.push(r.url())
})
const snap=async key=>{
  await frames(p,4)
  await p.screenshot({path:out+'/'+key+'.jpg',quality:92})
}
const tap=async sel=>{
  await p.locator(sel+':visible').first().tap()
  await frames(p,2)
}
const waitRoom=async id=>{
  await p.waitForFunction(id=>window.game?.ready&&game.rail.layout.id===id,id,{timeout:60000})
  await frames(p,3)
  assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
}
const speed=async n=>{
  await tap('[data-hill=pace]')
  assert.equal(await p.evaluate(()=>game.mountain.speed),n)
}
const choose=async id=>{
  await tap('[data-hill=choose]')
  assert.equal(await p.locator('#stations [data-stop]').count(),22)
  assert(await p.evaluate(()=>game.rail.paused))
  await tap('[data-stop="'+id+'"]')
  assert((await p.locator('#stations h3').textContent()).includes(site(id).title[0]))
  assert(await p.evaluate(()=>document.querySelector('#stations img').naturalWidth>0))
}
const roomIds=panel=>p.locator(panel+' [data-visit]').evaluateAll(buttons=>buttons.map(b=>b.dataset.visit))
let entranceIds
const goRoom=async id=>{
  await tap('[data-do=rooms]')
  assert.deepEqual(await roomIds('#rooms'),entranceIds)
  await tap('#rooms [data-visit="'+id+'"]')
  await waitRoom(id)
}
const at=async (id,dir,mode)=>{
  const expected=site(id).s
  const result=await p.evaluate(()=>{const {rail:r,camera:c}=game;return [r.active.s,r.active.dir,c.mode]})
  assert.deepEqual(result,[expected,dir,mode])
}
const part=async sku=>{
  await p.goto(base+'?lang=zh-TW&room=03&guide=1&part='+sku)
  await p.waitForFunction(sku=>window.guide?.parts.sku===sku,sku)
  assert(!await p.evaluate(()=>!!window.game))
  await tap('[data-site-tab=siteTab]')
}
const clock=()=>p.evaluate(()=>{const {minute,flow,rate,dawn}=game.studio;return {minute,flow,rate,dawn}})
const stopped=()=>p.evaluate(()=>game.rail.paused)
const seek=progress=>p.locator('#footpath input').evaluate((node,v)=>{
  node.value=String(v)
  node.dispatchEvent(new Event('input',{bubbles:true}))
},progress)
const direct=async (id,params)=>{
  report.profiles[id]=await go(params+'&lang=zh-TW&quality=eco')
  await waitRoom('03')
  await snap(id)
}
try{
  await p.goto(base+'?lang=zh-TW&quality=eco')
  await p.waitForSelector('#entrance [data-visit="03"]')
  entranceIds=await roomIds('#entrance')
  assert(entranceIds.includes('04'))
  await snap('menu')
  await tap('#entrance [data-visit="03"]')
  await waitRoom('03')
  report.device=await info()
  await snap('arrival')
  await at('chiayi',1,'orbit')
  assert.equal(await p.evaluate(()=>game.bill.rows.size),room.products.length)
  await speed(3)
  await speed(6)
  await p.waitForFunction(()=>game.camera.mode==='follow'&&game.rail.active.s>382)
  await speed(1)
  await choose('fenqihu')
  await snap('station')
  await tap('#stations [data-ride=window]')
  await at('fenqihu',1,'window')
  assert.deepEqual(await p.evaluate(()=>[game.camera.side,game.rail.active.chosenCar]),[1,2])
  await snap('lunch')
  await choose('zhushan')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#stations',{state:'hidden'})
  assert(!await stopped())
  await choose('alishan')
  await tap('#stations [data-leg="-1"]')
  await tap('#stations [data-ride=cab]')
  await at('alishan',-1,'cab')
  await snap('cab')
  console.log('Entry, departure, pace, station guide, selected seat and downhill cab passed')
  await p.setViewportSize({width:844,height:390})
  await choose('zhushan')
  await snap('phone')
  const before=await clock()
  await tap('[data-walk=sunrise]')
  await p.waitForSelector('#footpath[open]')
  assert(await stopped())
  await tap('[data-foot=sound]')
  await p.waitForFunction(()=>game.sound.enabled&&game.sound.trail&&game.stage.uniform.uWalkTime.value>.2)
  const peak=()=>p.evaluate(()=>{
    const a=game.sound.analyser,v=new Float32Array(a.fftSize)
    a.getFloatTimeDomainData(v)
    return Math.max(...v.map(Math.abs))
  })
  await p.waitForTimeout(420)
  assert(await peak()>.0001)
  await tap('[data-foot=pause]')
  assert(!await p.evaluate(()=>game.mountain.outing.playing))
  const sky=await p.evaluate(()=>game.stage.uniform.uWalkTime.value)
  await p.waitForTimeout(420)
  assert.equal(await p.evaluate(()=>game.stage.uniform.uWalkTime.value),sky)
  assert(await peak()<.0001)
  await p.keyboard.press('m')
  await p.waitForFunction(()=>!game.sound.enabled&&!game.sound.trail)
  await seek(395)
  await snap('steps')
  assert.equal(await p.evaluate(()=>game.mountain.outing.progress),.395)
  await p.mouse.move(450,168)
  await p.mouse.down()
  await p.mouse.move(280,177,{steps:8})
  await p.mouse.up()
  assert(await p.evaluate(()=>Math.abs(game.mountain.outing.yaw)>.3))
  await tap('[data-foot=centre]')
  assert.equal(await p.evaluate(()=>game.mountain.outing.yaw),0)
  await tap('[data-foot=skip]')
  assert.equal(await p.evaluate(()=>game.mountain.outing.progress),1)
  await snap('terrace')
  await p.evaluate(()=>game.mountain.outing.render(13))
  await snap('dawn')
  assert(await p.evaluate(()=>game.mountain.outing.time>5))
  await tap('[data-foot=watch]')
  assert(await p.evaluate(()=>game.mountain.outing.time<-5))
  await tap('[data-foot=hide]')
  assert(await p.locator('#footpath.quiet').count())
  await p.touchscreen.tap(137,146)
  assert(!await p.locator('#footpath.quiet').count())
  assert.deepEqual(await clock(),before)
  await tap('[data-foot=descend]')
  await at('zhushan',-1,'follow')
  assert.equal(await p.evaluate(()=>game.stage.uniform.uWalkTime.value),0)
  assert(!await stopped())
  await snap('downhill')
  await tap('[data-hill=grove]')
  await tap('[data-foot=sound]')
  await p.waitForFunction(()=>game.sound.enabled&&game.sound.trail)
  await seek(520)
  await snap('grove')
  await seek(1000)
  await tap('[data-foot=walk]')
  assert(await p.evaluate(()=>game.mountain.outing.progress<.1&&game.mountain.outing.playing))
  await tap('[data-foot=climb]')
  await at('shenmu',1,'follow')
  assert(await p.evaluate(()=>game.sound.enabled&&!game.sound.trail))
  await snap('uphill')
  console.log('Phone terrace, time, rotation, replay, boardwalk and both return trains passed')

  await p.setViewportSize({width:1340,height:756})
  await p.evaluate(()=>{game.rail.paused=true})
  const parked=await p.evaluate(()=>game.rail.active.s)
  await goRoom('01')
  assert.equal(await p.locator('#stations,#hillDock,#footpath').count(),0)
  await goRoom('03')
  assert.equal(await p.evaluate(()=>game.rail.active.s),parked)
  assert(await stopped())
  assert.equal(await p.locator('#hillDock').count(),1)
  await direct('connection','stop=fenqihu&direction=down&view=window&pace=3&freeze')
  await at('fenqihu',-1,'window')
  assert.deepEqual(await p.evaluate(()=>[game.camera.side,game.mountain.speed]),[-1,3])
  await direct('sunrise','journey=sunrise&time=13:30&freeze')
  assert.equal(await p.evaluate(()=>game.mountain.outing.path.kind),'sunrise')
  const frozen=await clock()
  await tap('[data-foot=skip]')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#footpath',{state:'detached'})
  assert.deepEqual(await clock(),frozen)
  assert(await stopped())
  await p.waitForSelector('#hillDock.terminus')
  await tap('[data-hill=down]')
  await at('zhushan',-1,'follow')
  await direct('trail','walk=grove&freeze')
  assert.equal(await p.evaluate(()=>game.mountain.outing.path.kind),'grove')
  await tap('[data-foot=return]')
  assert.equal(await p.evaluate(()=>game.rail.active.s),site('shenmu').s)
  assert(await stopped())
  console.log('Room switching, deep links and restoring the saved lighting passed')
  await part('giant')
  assert.equal(await p.evaluate(()=>guide.bill.rows.get('giant').locations.length),36)
  for(const mode of ['off','one','all']){
    const sel='[data-mark='+mode+']'
    await tap(sel)
    assert.equal(await p.locator(sel).first().getAttribute('aria-pressed'),'true')
  }
  await tap('[data-do=showList]')
  await tap('[data-location="11"]')
  assert.equal(await p.evaluate(()=>guide.parts.item.key),'CYP-12')
  await tap('[data-do=inspect]')
  await snap('locations')
  await part('2500')
  const filePromise=p.waitForEvent('download')
  await tap('[data-do=cuts]')
  const download=await filePromise
  assert.equal(download.suggestedFilename(),'N-03-Atlas-2500-zh-TW.csv')
  assert.equal(await readFile(await download.path(),'utf8'),cutCSV(0))
  await snap('cuts')
  assert.deepEqual(errors,[])
  assert.deepEqual(report.extraRequests,[])
  console.log('Offline parts map, 36 cypresses and 52 CSV rows passed')
}catch(e){
  await p.screenshot({path:out+'/failure.jpg',quality:94}).catch(()=>{})
  throw e
}finally{
  await save(out+'/check.json',report)
  await browser.close()
}
