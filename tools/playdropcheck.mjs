// Intercept only the official SDK request. No PlayDrop account is required.
// This test exercises the built file in a real browser with a local test host.
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'.work/host-check'
await mkdir(folder,{recursive:true})
const src=pathToFileURL(resolve('.work/playdrop/index.html')).href
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu']})
const record={sizes:[],errors:[]}
const stub=`
const events={}
const host={
  isPaused:true,audioAllowed:false,language:'ja',readyCount:0,
  ready(){this.readyCount++},error(msg){throw Error(msg)},
  reservedCorners:{topLeft:{width:64,height:56},topRight:{width:96,height:56}}
}
window.fakeHost=host
for(const name of ['Pause','Resume','AudioAllowedChange','AudioPolicyChange','ReservedCornersChange']){
  host['on'+name]=fn=>{events[name]=fn;return ()=>delete events[name]}
}
host.emit=(name,x)=>events[name](x)
const connect=AudioNode.prototype.connect
AudioNode.prototype.connect=function(target,...args){
  if(target instanceof AudioDestinationNode)host.gate=this
  return connect.call(this,target,...args)
}
window.playdrop={init:async()=>({host})}`
try{
  const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true})
  p.setDefaultTimeout(25000)
  p.on('pageerror',e=>record.errors.push(e.message))
  const shot=name=>p.screenshot({path:join(folder,name+'.jpg'),quality:88})
  await p.route('https://assets.playdrop.ai/sdk/playdrop.js',r=>r.fulfill({contentType:'text/javascript',body:stub}))
  const emit=(n,x)=>p.evaluate(([n,x])=>fakeHost.emit(n,x),[n,x])
  const requests=[]
  p.on('request',r=>{if(r.url().includes('/rail-photos/'))requests.push(r.url())})
  await p.goto(src)
  await p.waitForSelector('#entrance')
  const covers=p.locator('#entrance [data-visit] img')
  assert.equal(await covers.count(),8)
  await covers.evaluateAll(photos=>Promise.all(photos.map(photo=>photo.decode())))
  assert.deepEqual(requests,[],'The opening menu should not request gallery or map files')
  assert.deepEqual(await p.evaluate(()=>[fakeHost.readyCount,!!window.game,document.documentElement.lang]),[1,false,'ja'])
  await emit('Resume')
  await p.locator('#entrance [data-visit="02"]').tap()
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.2)
  record.entrance=await p.evaluate(()=>[fakeHost.readyCount,game.rail.layout.id,game.rail.active.stock.id])
  assert.deepEqual(record.entrance,[1,'02','GEX'])
  await p.goto(src+'?ride=383&car=2&aisle')
  await p.waitForFunction(()=>window.game?.ready)
  assert.deepEqual(await p.evaluate(()=>[fakeHost.readyCount,game.rail.time,document.documentElement.lang]),[1,0,'ja'])
  await emit('Resume')
  await p.waitForFunction(()=>game.rail.time>.8)
  await p.keyboard.press('j')
  await p.waitForFunction(()=>game.sound.events.horns>0)
  const gain=()=>p.evaluate(()=>fakeHost.gate.gain.value)
  assert.equal(await gain(),0)
  await emit('AudioAllowedChange',true)
  assert.equal(await gain(),1)
  await emit('AudioPolicyChange',{enabled:true,volume:.5})
  assert.equal(await gain(),.5)
  await emit('Pause','host_overlay')
  const sample=()=>p.evaluate(()=>[game.rail.time,game.studio.minute,game.rail.active.s])
  const before=await sample()
  await p.waitForTimeout(1020)
  assert.deepEqual(await sample(),before)
  assert.equal(await gain(),0)
  await emit('Resume','host_overlay')
  await p.waitForFunction(t=>game.rail.time>t,before[0])
  const after=await sample()
  assert.ok(after[1]-before[1]<.5)
  assert.equal(await gain(),.5)
  await emit('AudioAllowedChange',false)
  assert.equal(await gain(),0)
  await p.keyboard.press('p')
  await emit('Pause')
  await emit('Resume')
  assert.ok(await p.evaluate(()=>game.rail.paused))
  record.pause={before,after,muted:true,manualPauseKept:true}
  async function visit(id){
    await p.locator('#toolbar [data-do=rooms]').click()
    await p.locator('[data-visit="'+id+'"]').click()
    await p.waitForFunction(id=>window.game?.ready&&game.rail.layout.id===id,id)
    assert.equal(await p.evaluate(()=>fakeHost.readyCount),1)
  }
  const parked=await sample()
  await p.evaluate(()=>{window.firstRenderer=game.stage.renderer})
  for(const room of ['01','02','03','04','05','06','07','08']){
    if(room==='02'){
      await p.setViewportSize({width:1440,height:900})
      await visit(room)
      assert.deepEqual(await p.evaluate(()=>[game.rail.paused,game.rail.active.stock.id,game.stage.renderer===firstRenderer]),[true,'GEX',true])
      await emit('AudioAllowedChange',true)
      assert.equal(await gain(),.5)
      await p.keyboard.press('p')
      await p.waitForFunction(()=>game.rail.time>.3)
      await emit('Pause')
      const onSlope=await sample()
      await p.waitForTimeout(500)
      assert.deepEqual(await sample(),onSlope)
      assert.equal(await gain(),0)
      await emit('Resume')
      await p.waitForFunction(t=>game.rail.time>t,onSlope[0])
      assert.equal(await gain(),.5)
      await p.keyboard.press('p')
      record.alpine={onSlope,after:await sample(),readyOnce:true}
    }
    if(room==='03'){
      await p.setViewportSize({width:1440,height:900})
      await visit(room)
      assert.deepEqual(await p.evaluate(()=>[game.rail.paused,game.rail.active.stock.id,game.stage.renderer===firstRenderer]),[true,'ALISHAN',true])
      await p.tap('[data-hill=sunrise]')
      await p.waitForFunction(()=>game.mountain.outing.progress>.025)
      await emit('Pause')
      const progress=await p.evaluate(()=>game.mountain.outing.progress)
      await p.waitForTimeout(300)
      assert.equal(await p.evaluate(()=>game.mountain.outing.progress),progress)
      await emit('Resume')
      await p.waitForFunction(n=>game.mountain.outing.progress>n,progress)
      const clearOfCorners=async selector=>{
        const covered=await p.evaluate(s=>[...document.querySelectorAll(s)]
          .filter(e=>e.offsetWidth)
          .filter(e=>{
            const r=e.getBoundingClientRect()
            return r.top<56&&(r.left<64||r.right>innerWidth-96)
          }).map(e=>e.outerHTML.slice(0,75)),selector)
        assert.deepEqual(covered,[])
      }
      for(const [width,height] of [[1440,900],[1024,768],[844,390],[568,320]]){
        await p.setViewportSize({width,height})
        await clearOfCorners('#footpath header>*')
        await shot('walk-'+width)
      }
      await p.tap('[data-foot=return]')
      assert(await p.evaluate(()=>game.rail.paused&&!game.mountain.outing))
      await p.tap('[data-hill=choose]')
      for(const [width,height] of [[568,320],[844,390],[1024,768],[1440,900]]){
        await p.setViewportSize({width,height})
        await clearOfCorners('#stations header>*,#stations [data-walk]')
        await shot('station-'+width)
      }
      await p.tap('[data-hill=close]')
      record.alishan={progress,readyOnce:true}
    }
    if(room==='04'){
      await p.setViewportSize({width:1024,height:768})
      await visit(room)
      assert.deepEqual(await p.evaluate(()=>[game.rail.active.stock.id,game.stage.renderer===firstRenderer]),['SYLT',true])
      await p.tap('[data-sea=toggle]')
      await p.tap('[data-sea=low]')
      assert.equal(await p.evaluate(()=>game.tide.level),0)
      await p.tap('[data-sea=toggle]')
      record.sylt={lowTide:true,readyOnce:true}
    }
    if(room==='05'){
      await p.setViewportSize({width:1024,height:768})
      await visit(room)
      assert.deepEqual(await p.evaluate(()=>[game.rail.active.stock.id,game.stage.renderer===firstRenderer]),['STAR',true])
      await p.tap('[data-bell=star]')
      await p.waitForFunction(()=>game.london.story&&game.rail.time>.1)
      await emit('Pause')
      const pausedAt=await p.evaluate(()=>game.rail.time)
      await p.waitForTimeout(350)
      assert.equal(await p.evaluate(()=>game.rail.time),pausedAt)
      await emit('Resume')
      await p.waitForFunction(at=>game.rail.time>at,pausedAt)
      await p.tap('[data-bell=return]')
      record.bellcourt={signalTrip:true,readyOnce:true}
    }
    if(room==='06'){
      await p.setViewportSize({width:844,height:390})
      await visit(room)
      await p.tap('#mesaDock [data-mesa=sunset]')
      await p.waitForSelector('.mesaTicket')
      assert.equal(await p.evaluate(()=>game.rail.active.stock.id),'CHIEF')
      await emit('Pause')
      const at=await p.evaluate(()=>game.camera.displayMinute)
      await p.waitForTimeout(250)
      assert.equal(await p.evaluate(()=>game.camera.displayMinute),at)
      await emit('Resume')
      await p.waitForFunction(t=>game.camera.displayMinute>t,at)
      await p.tap('#mesaDock [data-do=return]')
      record.mesa={sundown:true}
    }
    if(room==='07'){
      await p.setViewportSize({width:844,height:390})
      await visit(room)
      assert.equal(await p.evaluate(()=>game.stage.renderer===firstRenderer),true)
      await p.tap('[data-polar=settings]')
      await p.tap('[data-polar="68"]')
      await p.waitForFunction(()=>game.bill.rows.get('of-f050').used===68)
      await p.tap('[data-polar=hide]')
      await p.tap('[data-polar=walk]')
      await p.waitForFunction(()=>game.polar.outing?.progress>.02)
      await emit('Pause')
      const at=await p.evaluate(()=>game.polar.outing.progress)
      await p.waitForTimeout(300)
      assert.equal(await p.evaluate(()=>game.polar.outing.progress),at)
      await emit('Resume')
      await p.waitForFunction(t=>game.polar.outing.progress>t,at)
      await p.tap('[data-foot=return]')
      await p.tap('#polarDock [data-do=return]')
      assert.equal(await p.evaluate(()=>game.bill.rows.get('of-f050').used),68)
      record.ofoten={rake:68,walk:true}
    }
    if(room==='08'){
      await p.setViewportSize({width:844,height:390})
      await visit(room)
      assert.deepEqual(await p.evaluate(()=>[game.stage.renderer===firstRenderer,game.bill.rows.get('mk-stall').used]),[true,54])
      await p.tap('[data-market=boat]')
      await p.waitForFunction(()=>game.delta.outing?.progress>.02)
      await emit('Pause')
      const at=await p.evaluate(()=>game.delta.outing.progress)
      await p.waitForTimeout(300)
      assert.equal(await p.evaluate(()=>game.delta.outing.progress),at)
      await emit('Resume')
      await p.waitForFunction(t=>game.delta.outing.progress>t,at)
      await p.tap('[data-foot=board]')
      await p.waitForFunction(()=>game.rail.selected==='B'&&game.camera.mode==='window')
      await p.keyboard.press('1')
      await p.keyboard.press('p')
      record.maeklong={stalls:54,transfer:'A → B'}
    }
    for(const [width,height] of [[1440,900],[1366,1024],[1280,800],[1180,820],[1024,768],[932,430],[844,390],[812,375],[768,374],[740,360],[667,375],[640,360],[568,320]]){
    await p.setViewportSize({width,height})
    for(const lang of ['zh-TW','en','zh-CN','es','fr','pt','it','de','ru','ja']){
      await p.selectOption('#roomLanguage',lang)
      const r=await p.evaluate(()=>{
        const bar=document.getElementById('toolbar')
        const b=[...bar.querySelectorAll('button,.locale')].filter(el=>el.offsetWidth).map(el=>el.getBoundingClientRect())
        return {min:Math.round(Math.min(...b.map(r=>r.left))),max:Math.round(innerWidth-Math.max(...b.map(r=>r.right))),
          scroll:bar.scrollWidth-bar.clientWidth,lang:document.documentElement.lang}
      })
      record.sizes.push({room,width,height,...r})
      if(r.lang!==lang||r.min<64||r.max<96||r.scroll>2)record.errors.push({room,width,height,lang,...r})
    }
    await shot(room+'-width-'+width)
    }
  }
  await p.setViewportSize({width:1280,height:800})
  await visit('01')
  assert.equal((await sample())[2],parked[2])
  assert.deepEqual(await p.evaluate(()=>[!!game.stage.weather,game.stage.uniform.uArctic.value.toArray(),game.stage.servicePlane]),[false,[0,0,0,0],-258.25])
  await visit('02')
  assert.equal((await sample())[2],record.alpine.after[2])
  await emit('ReservedCornersChange',{topLeft:{width:0,height:0},topRight:{width:0,height:0}})
  assert.ok(await p.evaluate(()=>document.getElementById('toolbar').getBoundingClientRect().left<64))
  await p.setViewportSize({width:390,height:844})
  await p.waitForSelector('#rotate[open]')
  await p.setViewportSize({width:844,height:390})
  await p.waitForSelector('#rotate[open]',{state:'hidden'})
  assert.equal(await p.evaluate(()=>fakeHost.readyCount),1)
  // The hosted document still has the room 01 entrance URL. A context
  // failure must nevertheless offer the current room's selected item.
  await p.locator('#toolbar [data-do=parts]').click()
  await p.fill('#find','180629')
  await p.locator('[data-sku="180629"]').first().click()
  await p.evaluate(()=>game.stage.renderer.getContext().getExtension('WEBGL_lose_context').loseContext())
  await p.click('[data-retry=paper]')
  await p.waitForFunction(()=>window.guide?.parts.item&&fakeHost.readyCount===1)
  assert.deepEqual(await p.evaluate(()=>[guide.parts.sku,guide.parts.current.used,!!window.game]),['180629',1,false])
  await p.locator('.assembly [data-site="Alte-Muehle"][data-related="mill"]').click()
  assert.equal(await p.evaluate(()=>guide.parts.item.key),'Alte-Muehle')
  record.alpine.recovered='180629 → Alte-Muehle'
  await p.goto(src+'?guide&lang=zh-Hans&part=20-000')
  await p.waitForFunction(()=>window.guide?.bill&&fakeHost.readyCount===1)
  assert.deepEqual(await p.evaluate(()=>[document.documentElement.lang,guide.parts.current.used]),['zh-CN',94])
  const map=await p.evaluate(async()=>{
    const sheet=guide.rig.photo
    await sheet.decode()
    return [sheet.getAttribute('src'),sheet.naturalWidth]
  })
  assert.match(map[0],/^rail-photos\/[0-9a-f]{32}\.webp$/)
  assert.ok(map[1]>1000)
  assert.ok(requests.length>0)
  await p.goto(src+'?guide&part=mk-stall&lang=zh-TW')
  await p.waitForFunction(()=>window.guide?.parts?.item&&fakeHost.readyCount===1)
  assert.deepEqual(await p.evaluate(async()=>{
    await guide.rig.photo.decode()
    return [guide.parts.current.used,guide.rig.photo.naturalWidth>1500,!!window.game]
  }),[54,true,false])
  assert.deepEqual(record.errors,[])
  console.log('Host lifecycle, volume, language, 2D guide and',record.sizes.length,'landscape layouts passed')
}finally{
  await writeFile(join(folder,'report.json'),JSON.stringify(record,null,2)+'\n')
  await browser.close()
}
