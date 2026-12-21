// Switch languages inside the bundled player, including the WebGL-free
// parts view. Verify the downloaded bytes in addition to the labels.
import {openBrowser,frames,save} from './browser.mjs'
import {mkdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {languages,tr,codeOf} from '../src/i18n/index.ts'
import {rates} from '../src/core/studio.ts'
import {messages} from '../src/ui/text.ts'
import {room} from '../src/rooms/01/room.ts'
import {uses} from '../src/rooms/01/uses.ts'

const dir=process.argv[2]||'.work/locales'
await mkdir(dir,{recursive:true})
const run=await openBrowser(1280,800),p=run.page
const archive=room.catalogue.find(e=>e.stock==='CT273')
const track=room.products.find(e=>e.sku==='20-000')
const report={codes:languages.map(q=>q[0]),archive:[],export:[],parts:[],settings:[],window:[],guide:[],overflows:[]}
p.setDefaultTimeout(11000)
const shot=name=>p.screenshot({path:join(dir,name+'.jpg'),quality:91})
const click=q=>p.locator(q).click()
const text=q=>p.locator(q).textContent()
const open=tab=>click('#toolbar [data-do='+tab+']')
const ids=[...languages.keys()]
const select=async l=>{
  const code=codeOf(l)
  await p.selectOption('#roomLanguage',code)
  await frames(p,2)
  const status=await p.evaluate(()=>[document.documentElement.lang,document.getElementById('roomLanguage').value,
    localStorage.getItem('layout.language'),new URL(location.href).searchParams.get('lang')])
  assert.deepEqual(status,[code,code,code,code])
  assert.equal(await p.locator('#roomLanguage').getAttribute('aria-label'),tr(['語言','Language'],l))
}
const check=async (step,l)=>{
  const problems=await p.evaluate(()=>{
    const issues=[]
    for(const e of document.querySelectorAll('#toolbar,#drawer,.page,.dispatch,.memoir,.partHead,.partDetail,.counts,.productHead,.pinModes,.spotFilters,.partSwitch,.settingsBody,.settingsTabs,.dayPhases,.rates,.walkViews,#walkControls,#seatBar,.seatLine,button,.direction,.site,.where,.sounding')){
      if(!e.getClientRects().length||e.closest('[hidden]')||getComputedStyle(e).visibility==='hidden')continue
      if(e.scrollWidth>e.clientWidth+2)issues.push([e.id||e.className||e.tagName,'width',e.scrollWidth-e.clientWidth,e.textContent.trim().slice(0,35)])
    }
    if(/\b(?:undefined|NaN)\b|�/.test(document.body.innerText))issues.push(['text'])
    return issues
  })
  if(problems.length)report.overflows.push({step,code:codeOf(l),problems})
}
try{
  await run.go('album=CT273&freeze&lang=ja')
  report.environment=await run.info()
  assert.equal(await p.locator('#roomLanguage option').count(),ids.length)
  assert.deepEqual(await p.locator('#roomLanguage option').allTextContents(),languages.map(v=>v[1]))
  for(const l of ids){
    await select(l)
    const code=codeOf(l)
    assert.equal(await text('.story p'),tr(archive.story,l))
    assert.equal(await text('.caption h3'),tr(archive.title,l))
    assert.equal(await p.evaluate(()=>game.ui.album.current.id),archive.id)
    assert.equal(await p.locator('[data-album=star]').getAttribute('aria-label'),tr(messages.addFavourite,l))
    assert.equal(await p.locator('#toolbar [data-do=parts]').getAttribute('aria-label'),tr(messages.parts,l))
    await check('album',l)
    await shot(code+'-album')
    await p.fill('#searchTrain',tr(archive.title,l))
    assert.equal(await p.locator('[data-entry="'+archive.id+'"]').count(),1)
    await p.fill('#searchTrain','')
    report.archive.push(code)
  }
  await open('parts')
  for(const l of ids){
    await select(l)
    await p.fill('#find',tr(track.title,l))
    assert.equal(await p.locator('[data-sku="20-000"]').count(),1)
    const [dl]=await Promise.all([p.waitForEvent('download'),click('[data-do=download]')])
    const actual=await readFile(await dl.path(),'utf8')
    assert.equal(dl.suggestedFilename(),'N-01-'+codeOf(l)+'.csv')
    assert.equal(actual,await p.evaluate(l=>game.bill.csv(l),l))
    assert(actual.includes(tr(track.contents,l)))
    report.export.push({file:dl.suggestedFilename(),bytes:Buffer.byteLength(actual)})
    await dl.delete()
  }
  await p.fill('#find','20-000')
  await click('[data-sku="20-000"]')
  await click('[data-do=next]')
  await click('[data-mark=one]')
  const selected=()=>p.evaluate(()=>{
    const a=window.guide?.parts??game.ui.parts
    return [a.sku,a.index,a.item.key,a.current.locations.length,a.locator.marks]
  })
  const ref=await selected()
  assert.deepEqual([ref[0],ref[1],ref[3],ref[4]],['20-000',1,94,'one'])
  for(const l of ids){
    await select(l)
    assert.deepEqual(await selected(),ref)
    assert.equal(await text('.productHead h3'),tr(track.title,l))
    assert.equal(await text('.productHead p'),tr(uses[track.sku],l))
    assert.equal(await text('.partAddress b'),ref[2])
    await check('parts',l)
    await shot(codeOf(l)+'-parts')
    report.parts.push({code:codeOf(l),selection:await selected()})
  }
  await open('settings')
  for(const l of ids){
    await select(l)
    assert.deepEqual(await p.locator('.rates [data-speed]').allTextContents(),rates.map(n=>n+'×'))
    assert.equal(await p.evaluate(()=>game.studio.speed),60)
    assert.equal(await p.locator('.rates').getAttribute('aria-label'),tr(messages.flowRate,l))
    await check('settings',l)
    report.settings.push(codeOf(l))
  }
  await p.setViewportSize({width:844,height:390})
  await run.go('ride=383&car=2&lang=es&quality=eco')
  assert.equal(await p.locator('#roomLanguage').inputValue(),'es')
  await click('[data-walk=toggle]')
  await click('[data-walk=centre]')
  await click('[data-step=up]')
  await click('[data-walk=in]')
  const seat=()=>p.evaluate(()=>{
    const c=game.camera
    return [c.mode,c.side,c.rider.x,c.rider.y,c.rider.z,c.look,c.followZoom,c.rider.seat.car]
  })
  const before=await seat()
  const position=await p.evaluate(()=>game.rail.active.s)
  for(const l of ids){
    await select(l)
    assert.deepEqual(await seat(),before)
    assert.equal(await text('.walkViews strong'),tr(messages.walkMode,l))
    await check('walk',l)
    report.window.push(codeOf(l))
  }
  assert.notEqual(position,await p.evaluate(()=>game.rail.active.s))
  await p.reload()
  await p.waitForFunction(()=>window.game?.ready)
  assert.equal(await p.locator('#roomLanguage').inputValue(),'ru')
  await run.go('part=20-000&freeze')
  assert.equal(await p.locator('#roomLanguage').inputValue(),'ru')
  const url=new URL(p.url())
  url.search='?guide&part=20-040&lang=pt-BR'
  await p.goto(url.href)
  await p.waitForFunction(()=>window.guide?.bill)
  assert.equal(await p.locator('#roomLanguage').inputValue(),'pt')
  const initial=await selected()
  for(const l of ids){
    await select(l)
    assert.deepEqual(await selected(),initial)
    await check('guide',l)
    await click('[data-site-tab=infoTab]')
    const note=room.products.find(p=>p.sku===initial[0]).note
    assert((await text('.partDetail')).includes(tr(note,l)))
    await check('about',l)
    await click('[data-site-tab=buyTab]')
    await check('purchase',l)
    await click('[data-site-tab=siteTab]')
    if(l===2||l===7)await shot(codeOf(l)+'-guide')
    report.guide.push(codeOf(l))
  }
  assert.deepEqual(run.errors,[])
  if(report.overflows.length)throw Error('Clipped controls in '+report.overflows.length+' states, see locales.json')
  console.log(ids.length,'locales in 3D and 2D, live train, stories, inventory, positions, CSV downloads, clock and passenger controls')
}catch(e){
  report.failure=e.message.slice(0,650)
  await shot('failure')
  throw e
}finally{
  await save(join(dir,'locales.json'),{...report,errors:run.errors,warnings:run.warnings})
  await run.browser.close()
}
