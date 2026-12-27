// Touch and browser-engine checks, using an ephemeral loopback listener.
// These results do not measure an iOS device or its GPU.
import {chromium,webkit} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {join} from 'node:path'
import {mkdir,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {servePhone} from './phone.mjs'
import {frames,save} from './browser.mjs'
import {Bill} from '../src/core/bill.ts'
import {opening} from '../src/core/opening.ts'
import {languages,languageOf,tr} from '../src/i18n/index.ts'
import {gestures,alpineParts,alpineRooms} from './alpine-touch.mjs'

const dir=process.argv[2]||'.work/landscape',subset=process.argv.slice(3).filter(k=>k!=='--alpine')
const alpine=process.argv.includes('--alpine'),which=alpine?'02':'01'
const {room}=await import('../src/rooms/'+which+'/room.ts')
const {default:plan}=await import('../src/rooms/'+which+'/plan.generated.json',{with:{type:'json'}})
await mkdir(dir,{recursive:true})
const gamePage=process.env.URL||'dist/index.html'
const sha256=createHash('sha256').update(await readFile(gamePage)).digest('hex')
const {origin,qr,close}=await servePhone({port:0,game:gamePage})
const results=[]
const snapshot=(p,id)=>p.screenshot({path:join(dir,id+'.jpg'),quality:90,scale:'css'})
async function trial(kind,w,h,dpr,disable=false){
  const wk=kind==='webkit',id=kind+'-'+w+(disable?'-2d':'')
  const browser=await (wk?webkit:chromium).launch(wk?{headless:true}:{
    headless:true,channel:process.env.BROWSER||'chrome',args:[disable?'--disable-webgl':'--enable-gpu']})
  const portrait={width:h,height:w},wide={width:w,height:h}
  const p=await browser.newPage({viewport:portrait,deviceScaleFactor:dpr,isMobile:true,hasTouch:true})
  const record={id,w,h,dpr,sha256,room:which,version:browser.version(),checks:[],errors:[],warnings:[]}
  results.push(record)
  p.on('pageerror',e=>record.errors.push(e.message))
  p.on('console',m=>{
    if(m.type()==='error')record.errors.push(m.text().slice(0,400))
    if(m.type()==='warning'&&!record.warnings.includes(m.text()))record.warnings.push(m.text().slice(0,400))
  })
  p.setDefaultTimeout(wk?32000:18000)
  p.setDefaultNavigationTimeout(70000)
  await p.addInitScript(()=>{
    window.sampleTouches=0
    document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')window.sampleTouches++},true)
  })
  const tap=async q=>{await p.locator(q+':visible').first().tap();await frames(p,3)}
  const snap=async name=>{await frames(p,4);await snapshot(p,id+'-'+name)}
  const check=s=>{record.checks.push(s);console.log(id,s)}
  const timing=()=>p.evaluate(()=>[game.studio.minute,game.rail.time,game.rail.paused,game.sound.blocked])
  const steady=async()=>{await p.waitForFunction(()=>!game.camera.transition);await frames(p,5)}
  try{
    if(disable){
      await p.goto(qr)
      assert.equal(await p.locator('#link').getAttribute('href'),origin+'?room=01')
      if(alpine){
        // This link replaces the document. Wait on the new QR page before
        // running any frame-based checks in its execution context.
        await p.locator('nav [href="?room=02"]').tap()
        await p.waitForURL(url=>url.searchParams.get('room')==='02')
        await p.waitForSelector('nav [href="?room=02"][aria-current=true]')
        assert.equal(await p.locator('#link').getAttribute('href'),origin+'?room=02')
        assert.equal(await p.locator('#guideLink').getAttribute('href'),origin+'?guide&room=02')
      }
      await p.locator('#gameCode svg').screenshot({path:join(dir,'phone-qr.png')})
      await snapshot(p,'qr-local')
      await tap('summary')
      await p.locator('#guideCode svg').screenshot({path:join(dir,'guide-qr.png')})
      await save(join(dir,'qr.json'),{origin,game:await p.locator('#link').getAttribute('href'),guide:await p.locator('#guideLink').getAttribute('href')})
    }
    await p.goto(origin+'?room='+which+'&time=17:30&flow=60&lang='+(w>900?'en':'zh-TW'))
    await p.waitForSelector('#rotate[open]')
    assert(await p.evaluate(()=>!window.game&&!window.guide))
    await snap('rotate')
    await p.setViewportSize(wide)
    if(alpine&&!disable&&w===844){
      await p.waitForSelector('#arrival [role=progressbar]')
      assert.equal(await p.locator('#layout').getAttribute('aria-label'),tr(room.title,0)+' 1:'+room.scale)
      await p.setViewportSize(portrait)
      await p.waitForSelector('#rotate[open]')
      await p.waitForTimeout(420)
      assert.equal(await p.evaluate(()=>!!window.game?.ready),false)
      await p.setViewportSize(wide)
      check('rotation during assembly')
    }
    await p.waitForFunction(()=>window.game?.ready||window.guide?.bill,null,{timeout:90000})
    const meta=record.meta=await p.evaluate(()=>({
      view:[innerWidth,innerHeight],touch:navigator.maxTouchPoints,coarse:matchMedia('(pointer:coarse)').matches,ua:navigator.userAgent,
      mode:window.game?.plan.profile||'2d',ratio:window.game?.stage.ratio
    }))
    assert.deepEqual(meta.view,[w,h])
    assert(meta.touch>0||meta.coarse)
    if(disable){
      assert.equal(meta.mode,'2d')
      assert(await p.evaluate(()=>guide.failed))
      assert((await p.locator('#layout').getAttribute('aria-label')).startsWith(tr(room.title,0)))
      const bill=new Bill(room.products,opening(plan.items))
      assert.equal(await p.evaluate(()=>guide.bill.csv(1)),bill.csv(1))
      await snap('fallback')
      check('no WebGL2, 2D bill, QR')
    }else{
      assert(['eco','balanced'].includes(meta.mode))
      if(h<=500)assert.equal(meta.mode,'eco')
      await steady()
      await snap('drive')
      check('booted in landscape '+meta.mode)
      const paused=await timing()
      await tap('#controller [data-do=pause]')
      assert.equal((await timing())[2],true)
      if(h<=550)await tap('[data-do=fold]')
      const lights=()=>p.evaluate(()=>[game.rail.active.headlights,game.rail.active.interior])
      const before=await lights()
      await tap('[data-do=headlights]');await tap('[data-do=interior]')
      assert.deepEqual(await lights(),before.map(x=>!x))
      await tap('[data-do=headlights]');await tap('[data-do=interior]')
      await tap('[data-do=board]')
      await tap('[data-side="-1"]')
      assert.equal(await p.evaluate(()=>game.camera.side),-1)
      await snap('left')
      await tap('[data-side="1"]')
      assert.equal(await p.evaluate(()=>game.camera.side),1)
      await snap('right')
      if(alpine&&!wk)await gestures({p,w,h,record,tap,check,snap})
      const rider=()=>p.evaluate(()=>[game.camera.rider.x,game.camera.rider.z,game.stage.camera.fov])
      const atWindow=await rider()
      await tap('[data-walk=toggle]')
      await tap('[data-walk=centre]')
      const inAisle=await rider()
      assert.equal(inAisle[1],0)
      await tap('[data-step=up]')
      assert(Math.abs((await rider())[0]-inAisle[0])>.05)
      await tap('[data-walk=in]')
      assert((await rider())[2]<inAisle[2])
      await snap('aisle')
      const zoomed=await rider(),original=await p.inputValue('#roomLanguage')
      record.languages=[]
      for(const [code] of languages){
        await p.selectOption('#roomLanguage',code)
        await frames(p,2)
        assert.equal(await p.locator('#layout').getAttribute('aria-label'),tr(room.title,languageOf(code))+' 1:'+room.scale)
        const result=await p.evaluate(()=>{
          const controls=[...document.querySelectorAll('#seatBar button,#carSelect')]
          const blocked=controls.filter(b=>{
            const r=b.getBoundingClientRect()
            return r.width<1||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||
              b.tagName==='BUTTON'&&b.scrollWidth>b.clientWidth+2
          }).map(b=>b.id||b.title)
          return {code:document.documentElement.lang,blocked}
        })
        assert.deepEqual(result,{code,blocked:[]})
        assert.deepEqual(await rider(),zoomed)
        if(code===(w>900?'ru':'ja'))await snap('aisle-'+code)
        record.languages.push(code)
      }
      await p.selectOption('#roomLanguage',original)
      check('10 languages, visible walk controls and stable viewpoint')
      await tap('[data-walk=seat]')
      await steady()
      assert.deepEqual(await rider(),atWindow)
      await tap('[data-walk=toggle]')
      check('touch walk, zoom and seat reset')
      await tap('#controller [data-do=pause]')
      await p.waitForFunction(m=>game.studio.minute>m,paused[0])
      const seat=await p.locator('#carSelect').inputValue()
      await p.setViewportSize(portrait)
      await p.waitForSelector('#rotate[open]')
      const frozen=await timing()
      assert.equal(frozen[3],true);assert.equal(frozen[2],false)
      await p.waitForTimeout(460)
      assert.deepEqual(await timing(),frozen)
      await p.setViewportSize(wide)
      await p.waitForFunction(m=>!game.orientation.blocked&&game.studio.minute>m,frozen[0])
      assert.equal((await timing())[3],false)
      assert.equal(await p.locator('#carSelect').inputValue(),seat)
      assert.equal(await p.evaluate(()=>game.camera.side),1)
      await tap('#controller [data-do=pause]')
      await tap('[data-do=leave]')
      await tap('#toolbar [data-do=parts]')
      check('lights, pause, seats, active clock and rotation')
    }
    if(alpine){
      await alpineParts({p,w,disable,tap,steady,check,snap,record})
      // The paper guide navigates on a room change, resetting its counter.
      if(disable)record.priorTouches=await p.evaluate(()=>window.sampleTouches)
      await alpineRooms({p,w,disable,tap,steady,check,snap,record})
    }else{
    await tap('[data-do=byArea]')
    assert.equal(await p.locator('[data-area-sku]').count(),29)
    await tap('[data-layer=bench]')
    await tap('[data-cell=F5]')
    assert.equal(await p.locator('[data-area-sku]').count(),6)
    await snap('area-bench')
    await tap('[data-layer=deck]')
    await tap('[data-cell=F4]')
    await p.selectOption('.areaStatus select','town')
    await snap('area')
    await tap('[data-enlarge]')
    await snap('area-zoom')
    await tap('[data-area-sku="23-476"]')
    if(!disable)await steady()
    assert.equal(await p.evaluate(()=>(window.guide?.parts||game.ui.parts).sku),'23-476')
    assert.equal(await p.locator('#find').getAttribute('placeholder'),w>900?'Search':'搜尋')
    if(!disable&&w>900)assert.equal(await p.locator('[data-frame=inspect]').getAttribute('aria-label'),'Zoom')
    await tap('[data-do=nearby]')
    assert.equal(await p.locator('[data-cell=F4]').getAttribute('aria-pressed'),'true')
    await tap('[data-map-close]')
    await tap('[data-do=backParts]')
    check('square map, under table, zoom, locate, nearby')
    await tap('[data-sku="20-000"]')
    if(!disable)await steady()
    const pins=()=>p.evaluate(()=>(window.guide?.parts||game.ui.parts).locator.groups.flatMap(g=>g.members).length)
    await snap('pins')
    assert.equal(await pins(),94)
    await tap('[data-do=partition]')
    await p.waitForSelector('[data-grid-cell]')
    await snap('grid')
    await tap('[data-grid-cell]')
    if(!disable)await steady()
    await tap('[data-location]')
    if(!disable)await steady()
    await snap('locate')
    await tap('[data-site-tab=buyTab]')
    await tap('[data-count-pack="1"]')
    assert.equal(await p.locator('#owned').inputValue(),'1')
    await tap('[data-do=card]')
    await p.waitForSelector('#fieldCard img')
    await tap('#fieldCard img')
    await snap('card')
    assert(await p.locator('#fieldCard.expanded').count())
    await tap('#fieldCard button')
    await tap('.looseStock summary')
    await p.fill('input[data-loose]','2')
    assert.equal(await p.locator('.buyPlan [data-remaining]').textContent(),'22')
    await tap('[data-do=orderSheet]')
    await p.fill('#orderFind','20-000')
    assert.equal(await p.locator('#orderLines article').count(),1)
    await tap('#markResults')
    assert(await p.isDisabled('[data-order-print]'))
    await tap('#markResults')
    await snap('order')
    await tap('[data-order-at="20-000"]')
    if(!disable)await steady()
    assert.equal(await pins(),94)
    await tap('[data-do=backParts]')
    await tap('[data-filter-parts=onlyOwned]')
    const filePromise=p.waitForEvent('download')
    await tap('[data-do=saveCount]')
    const file=await filePromise
    assert.equal(file.suggestedFilename(),'N-01-stock.json')
    const chooser=p.waitForEvent('filechooser')
    await tap('[data-do=loadCount]')
    await (await chooser).setFiles(await file.path())
    await p.waitForFunction(()=>document.querySelector('#stockSheet p')?.textContent)
    assert.match(await p.locator('#stockSheet p').textContent(),w>900?/already match/:/相符/)
    await tap('#stockSheet header button')
    check('Local inventory export and identical import via file chooser')
    await tap('[data-filter-parts=allItems]')
    await tap('[data-sku="24-825"]')
    if(!disable)await steady()
    await p.waitForSelector('#wireRoutes:visible')
    await snap('wiring')
    await tap('.pinToggle')
    await p.waitForSelector('#wireRoutes',{state:'hidden'})
    check('94 pins, grid, location, packs, loose stock, order sheet, card and wiring')
    await tap('[data-do=backParts]')
    await tap('[data-sku="T1345"]')
    await tap('[data-do=examples]')
    if(!disable)await steady()
    await p.waitForFunction(()=>(window.guide?.parts||game.ui.parts).locator.groups.flatMap(g=>g.members).length===3)
    await tap('[data-location="1"]')
    if(!disable){await steady();await tap('[data-frame=inspect]');await steady()}
    await snap('finish')
    const sample=await p.evaluate(()=>{
      const parts=window.guide?.parts||game.ui.parts
      return {n:parts.index,shot:parts.item.example?.target,ledger:parts.bill.rows.get('T1345').locations.length}
    })
    assert.deepEqual(sample,{n:1,shot:[-2329,-7.3,-446],ledger:1})
    check('Three surface examples, one charged area')
    }
    if(!disable){
      await tap('[data-do=settings]')
      await tap('[data-room-tab=display]')
      await tap('[data-quality=eco]')
      await tap('[data-cap="24"]')
      await snap('graphics')
      await tap('[data-room-tab=depth]')
      await p.selectOption('#lensView','station');await steady()
      await tap('[data-strength="180"]')
      await tap('[data-room=meter]')
      await p.touchscreen.tap(Math.round(w*.33),Math.round(h*.5))
      await p.waitForFunction(()=>game.studio.scenes.station?.focus>0)
      await snap('focus')
      record.end=await p.evaluate(()=>{
        const {stage:s,plan:a,studio}=game,g=s.renderer.getContext()
        return {error:g.getError(),lost:g.isContextLost(),fps:a.fps,limit:a.limit,profile:a.profile,
          buffer:[g.drawingBufferWidth,g.drawingBufferHeight],focus:studio.scenes.station}
      })
      assert.equal(record.end.limit,24);assert.equal(record.end.profile,'eco')
      assert.equal(record.end.error,0);assert(!record.end.lost)
      check('quality, cap and metering')
    }
    record.touchEvents=(record.priorTouches||0)+await p.evaluate(()=>window.sampleTouches)
    assert(record.touchEvents>=8)
    assert.deepEqual(record.errors,[])
    record.ok=true
  }finally{
    await save(join(dir,'mobile.json'),results)
    await browser.close()
  }
}
try{
  if(!subset.length||subset.includes('fallback'))await trial('chrome',844,390,2,true)
  for(const engine of ['chrome','webkit']){
    if(subset.length&&!subset.includes(engine))continue
    await trial(engine,844,390,3)
    await trial(engine,alpine?1180:1024,alpine?820:768,2)
  }
}finally{close()}
