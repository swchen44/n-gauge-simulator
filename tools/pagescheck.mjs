// Check a deployed site with a fresh, signed-out browser profile.
import {chromium} from 'playwright-core'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {join} from 'node:path'
const root=new URL(process.argv[2]||'https://swchen44.github.io/n-gauge-simulator/')
const folder=process.argv[3]||'.work/live'
const local=process.argv[4]||'dist/index.html'
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu']})
const result={site:root.href,steps:[],errors:[],blocked:[]}
try{
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  p.setDefaultTimeout(65000)
  p.setDefaultNavigationTimeout(180000)
  const shot=(file)=>p.screenshot({path:join(folder,file+'.jpg'),quality:90})
  p.on('response',r=>{if(r.status()>=400)result.errors.push([r.status(),r.url()])})
  p.on('pageerror',e=>result.errors.push(e.message))
  p.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ABORTED'))result.blocked.push(r.url())})
  // The five-room HTML exceeds the default inspector cache. Keep the
  // actual navigation response so slow connections need only one download.
  const built=await readFile(local)
  const network=await p.context().newCDPSession(p)
  const limit=built.length*2
  await network.send('Network.enable',{maxResourceBufferSize:limit,maxTotalBufferSize:limit*2})
  const documents=new Map()
  network.on('Network.responseReceived',r=>{
    if(r.type==='Document')documents.set(r.response.url,r.requestId)
  })
  const response=await p.goto(root.href)
  assert.equal(response.status(),200)
  const requestId=documents.get(response.url())
  const retained=requestId&&await network.send('Network.getResponseBody',{requestId}).catch(()=>null)
  await network.detach()
  const served=retained?Buffer.from(retained.body,retained.base64Encoded?'base64':'utf8'):await response.body().catch(async error=>{
    if(!error.message.includes('evicted from inspector cache'))throw error
    const copy=await p.request.get(response.url(),{timeout:180000})
    assert.equal(copy.status(),200)
    for(const header of ['etag','last-modified']){
      const value=response.headers()[header]
      if(value)assert.equal(copy.headers()[header],value)
    }
    result.readback='HTTP'
    return copy.body()
  })
  result.readback=retained?'Chrome':result.readback||'Playwright'
  assert.ok(served.equals(built),'Deployed HTML differs from built player')
  await p.waitForSelector('#entrance')
  assert.deepEqual(await p.locator('#entrance [data-visit]').evaluateAll(rooms=>rooms.map(r=>r.dataset.visit)),['01','02','03','04','05'])
  assert.ok(await p.evaluate(()=>!window.game&&!window.guide))
  await shot('rooms')
  await p.locator('#entrance [data-visit="01"]').click()
  result.steps.push('Choose Minasegawa from four photos')
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>1.3)
  result.player=await p.evaluate(()=>[game.rail.active.stock.id,game.studio.speed,game.stage.renderer.getContext().getError(),game.rail.time])
  assert.deepEqual(result.player.slice(0,3),['383',60,0])
  await shot('trains')
  result.steps.push('Drive from root')
  await p.locator('#toolbar [data-do=rooms]').click()
  await p.locator('#rooms [data-visit="03"]').click()
  await p.waitForFunction(()=>window.game?.ready&&game.rail.layout.id==='03')
  await p.keyboard.press('5')
  await p.waitForFunction(()=>game.camera.view==='all'&&!game.camera.transition)
  await shot('alishan')
  await p.keyboard.press('6')
  await p.waitForFunction(()=>game.camera.view==='top'&&!game.camera.transition)
  const range=await p.evaluate(()=>game.stage.camera.position.distanceTo(game.stage.aim))
  await p.mouse.move(711,388)
  await p.mouse.wheel(0,260)
  await p.waitForFunction(d=>game.stage.camera.position.distanceTo(game.stage.aim)>d+100,range)
  await p.keyboard.press('f')
  await p.waitForFunction(()=>game.camera.mode==='follow')
  assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
  result.steps.push('Switch to Alishan, view the whole mountain, pull back from overhead and follow the train')
  await p.goto(new URL('?room=04&journey=shuttle&lang=de',root).href)
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.2)
  assert.deepEqual(await p.evaluate(()=>[game.rail.layout.id,game.rail.active.stock.id,!!game.tide]),['04','SYLT',true])
  await p.click('[data-sea=toggle]')
  await p.click('[data-sea=low]')
  assert.equal(await p.evaluate(()=>game.tide.level),0)
  result.steps.push('Open the Sylt shuttle and expose the tidal flats')
  await p.goto(new URL('?room=05&journey=star&lang=zh-TW',root).href)
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.2)
  assert.deepEqual(await p.evaluate(()=>[game.rail.layout.id,game.rail.active.stock.id,!!game.london.story]),['05','STAR',true])
  await p.click('[data-bell=return]')
  await p.click('[data-bell=lift]')
  await p.waitForFunction(()=>game.ground.state.roofOpen)
  result.steps.push('Enter Bellcourt, return from the Tidemere Star and lift the roof')
  await p.goto(new URL('Album.html?lang=ja#trains/52',root).href)
  await p.waitForSelector('#aisle')
  assert.equal(await p.locator('#roster button').count(),53)
  await p.selectOption('#whichSeat','1')
  await p.selectOption('#language','de')
  await p.locator('#aisle').click()
  await p.waitForFunction(()=>window.game?.ready)
  const seat=await p.evaluate(()=>[document.documentElement.lang,game.rail.active.stock.id,game.camera.mode,game.rail.active.chosenCar+1,game.camera.rider.z])
  assert.deepEqual(seat,['de','383','window',2,0])
  await shot('aisle')
  result.steps.push('Board from translated album')
  await p.goto(new URL('?guide&area=F4&lang=en',root).href)
  await p.waitForSelector('#areaSheet[open]')
  assert.equal(await p.locator('[data-area-sku]').count(),29)
  result.steps.push('2D parts guide')
  await p.setViewportSize({width:390,height:844})
  await p.goto(new URL('plan/',root).href)
  assert.equal(await p.locator('main h1').count(),1)
  assert.equal(await p.locator('a[href="https://www.playdrop.ai/@swchen/n-gauge-simulator"]').count(),1)
  assert.equal(await p.locator('a[href$="/blob/main/CONTRIBUTING.md"]').count(),1)
  assert.equal(await p.locator('.plan-links a').count(),4)
  for(const width of [320,375,390]){
    await p.setViewportSize({width,height:844})
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&
      [...document.querySelectorAll('.plan-links a,main h1 span,main h2 span')].every(el=>
        el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth)), 'Plan layout at '+width)
  }
  await shot('plan')
  result.steps.push('Phone roadmap')
  await p.goto(new URL('journey.html?lang=fr',root).href)
  await p.waitForFunction(()=>document.querySelector('video').readyState>=1)
  assert.equal(await p.locator('#chapters button').count(),9)
  await p.locator('#chapters button').nth(6).click()
  await p.waitForFunction(()=>document.querySelector('video').currentTime>53)
  const play=await p.locator('#seat').evaluate(a=>a.href)
  assert.ok(play.startsWith(new URL('index.html',root).href+'?lang=fr')&&play.includes('ride=313'))
  result.steps.push('Play video and verify right-window destination')
  assert.deepEqual(result.errors,[])
  assert.deepEqual(result.blocked,[])
  console.log(result)
}finally{
  await browser.close()
  await writeFile(join(folder,'check.json'),JSON.stringify(result,null,2)+'\n')
}
