// Check a deployed site with a fresh, signed-out browser profile.
import {chromium} from 'playwright-core'
import {webPlayer} from './web-assets.mjs'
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
  // The seven-room HTML exceeds the default inspector cache. Keep the
  // actual navigation response so slow connections need only one download.
  const built=Buffer.from((await webPlayer(await readFile(local))).entry)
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
  assert.deepEqual(await p.locator('#entrance [data-visit]').evaluateAll(rooms=>rooms.map(r=>r.dataset.visit)),['01','02','03','04','05','06','07'])
  assert.ok(await p.evaluate(()=>!window.game&&!window.guide))
  await shot('rooms')
  await p.locator('#entrance [data-visit="01"]').click()
  result.steps.push('Choose Minasegawa from seven photos')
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
  await p.goto(new URL('?room=06&journey=sundown&lang=zh-TW',root).href)
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.2)
  await p.waitForSelector('.mesaTicket')
  assert.deepEqual(await p.evaluate(()=>[game.rail.layout.id,game.rail.active.stock.id,game.rail.active.chosenCar,game.camera.mode]),['06','CHIEF',6,'window'])
  await shot('red-mesa')
  await p.click('#mesaDock [data-do=return]')
  await p.waitForFunction(()=>game.camera.view==='depot')
  assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
  await p.goto(new URL('?guide&room=06&part=24-825&lang=en',root).href)
  await p.waitForFunction(()=>window.guide?.parts?.item)
  assert.deepEqual(await p.evaluate(()=>[guide.parts.sku,guide.parts.current.used]),['24-825',4])
  result.steps.push('Board the Super Chief dome, return to the depot and find all four extensions in the guide')
  await p.goto(new URL('?journey=aurora&lang=zh-TW',root).href)
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.2)
  await p.waitForSelector('#polarDock [data-do=return]')
  assert.deepEqual(await p.evaluate(()=>[game.rail.layout.id,game.rail.active.stock.id,game.rail.active.chosenCar,game.camera.mode]),['07','ARCTIC',1,'window'])
  await shot('ofoten')
  await p.click('#polarDock [data-do=return]')
  await p.waitForFunction(()=>game.camera.view==='narvik')
  await p.click('#polarDock [data-polar=walk]')
  await p.waitForSelector('#footpath')
  assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
  await shot('katterat')
  await p.goto(new URL('?guide&room=07&part=of-feed&lang=en',root).href)
  await p.waitForFunction(()=>window.guide?.parts?.item)
  assert.deepEqual(await p.evaluate(()=>[guide.parts.sku,guide.parts.current.locations.length,
    guide.parts.current.used.toFixed(2)]),['of-feed',8,'26.12'])
  const map=await p.evaluate(async()=>{
    const sheet=guide.rig.photo
    await sheet.decode()
    return [sheet.getAttribute('src'),sheet.naturalWidth]
  })
  assert.match(map[0],/^rail-photos\/[0-9a-f]{32}\.webp$/)
  assert.ok(map[1]>1000)
  result.steps.push('Board the Arctic Train, walk from Katterat and locate all eight feeders')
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
  for(const file of ['red-mesa-06.mp4','red-mesa-06.pdf','red-mesa-06.zip','red-mesa-parts.csv','red-mesa-positions.csv','red-mesa-track.csv',
    'ofoten-07.mp4','ofoten-07.pdf','ofoten-07.zip','ofoten-parts.csv','ofoten-positions.csv','ofoten-track.csv','ofoten-profile.csv','ofoten-feeders.csv']){
    const link=p.locator('a[href="../'+file+'"]').first()
    const url=await link.evaluate(a=>a.href)
    assert.equal(url,new URL(file,root).href)
    const download=await p.request.head(url)
    assert.ok(download.ok(),file+' '+download.status())
  }
  await shot('plan')
  result.steps.push('Phone roadmap')
  await p.goto(new URL('journey.html?lang=fr',root).href)
  await p.waitForFunction(()=>document.querySelector('video').readyState>=1)
  for(const room of ['03','04','05','06','07']){
    const link=p.locator('footer a[href$="?room='+room+'"]')
    assert.equal(await link.evaluate(a=>a.href),new URL('?room='+room,root).href)
  }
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
