// Run after build.mjs --pdf. No web access or production simulator needed.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {stops} from './layout.js'
import {materialCSV} from './reference.js'

const local=new URL('../../dist/Bellcourt-05.html',import.meta.url)
const captures=fileURLToPath(new URL('../../.work/room05/check/',import.meta.url))
await mkdir(captures,{recursive:true})
const location=process.argv[2]||local.href
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu']})
const errors=[]
const page=await browser.newPage({viewport:{width:1366,height:768}})
page.setDefaultTimeout(10000)
const shot=async name=>page.screenshot({path:join(captures,name+'.jpg'),quality:87})
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
page.on('request',req=>{
  if(req.url().startsWith('http')&&new URL(req.url()).origin!==new URL(location).origin)errors.push('External '+req.url())
})
const sync=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
const click=async sel=>{await page.locator(sel).click();await sync()}
const pane=id=>click('[data-page="'+id+'"]')
const camera=id=>click('[data-mode="'+id+'"]')
const scrub=async n=>{
  await page.locator('#seek').evaluate((s,value)=>{
    s.value=String(value)
    s.dispatchEvent(new Event('input',{bubbles:true}))
  },n)
  await sync()
}
const text=sel=>page.locator(sel).textContent()
const active=()=>text('#camera')
async function sweep(){
  assert(await page.locator('#nowebgl').isHidden())
  await camera('table')
  assert.equal(await active(),'模型桌全景')
  await shot('board')
  const area=await page.locator('#viewport').boundingBox()
  await page.mouse.move(area.x+area.width*.5,area.y+area.height*.5)
  await page.mouse.wheel(0,82)
  await sync()
  assert.equal(await active(),'自由視角')
  await camera('roof')
  assert.equal(await text('[data-mode=roof]'),'蓋回拱棚')
  await camera('table')
  await camera('roof')
  assert.equal(await text('[data-mode=roof]'),'掀開拱棚')
  for(const b of ['viaduct','wheel','river','steps'])await camera(b)
  await camera('street')
  await page.keyboard.press('w')
  await sync()
  assert(+await page.locator('#seek').inputValue()>0)
  await scrub(452)
  await shot('underpass')
  await scrub(1000)
  assert.equal(await text('#position'),'100%')
  await camera('right')
  await scrub(657)
  for(const sel of ['.ticket','#reflection']){
    assert(await page.locator(sel).isVisible(),sel)
  }
  const delta=await page.evaluate(()=>{
    const bounds=sel=>document.querySelector(sel).getBoundingClientRect()
    const a=bounds('.ticket'),b=bounds('#reflection')
    return Math.hypot(a.x+a.width*.8125-b.x-b.width*.5,a.y+a.height*.5-b.y-b.height*.5)
  })
  assert(delta<1,'Ticket and reflection must agree to one CSS pixel')
  await shot('ticket')
  await camera('left')
  assert(await page.locator('#reflection').isHidden())
  assert(await page.locator('.ticket').isHidden())
  await scrub(755)
  await shot('tunnel')
  await camera('replay')
  await page.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-pressed')==='false',null,{timeout:30000})
  assert(await page.locator('#reflection').isHidden())
  await click('#start')
  await click('#play')
  const paused=await page.locator('#seek').inputValue()
  await sync()
  assert.equal(await page.locator('#seek').inputValue(),paused)
  await click('#play')
  await page.waitForFunction(()=>document.querySelector('#seek').value==='1000'&&document.querySelector('#play').textContent==='重播',null,{timeout:120000})
  assert.equal(await text('#moment'),stops[5].label)
  await shot('arrival')
}

try{
  await page.goto(location)
  assert.equal(await text('#story h2'),stops[1].label)
  assert.equal(await page.locator('#album [data-stop] img').evaluateAll(img=>img.filter(i=>i.complete&&i.naturalWidth===1672).length),6)
  await shot('first')
  await click('#plate')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await text('#story h2'),stops[0].label)
  await page.keyboard.press('Escape')
  for(const [i,s] of stops.entries()){
    await click('#album [data-stop="'+i+'"]')
    assert.equal(await text('#story h2'),s.label)
    await click('#look')
    assert(await page.locator('#model').isVisible())
    await shot(s.id)
    await pane('album')
  }
  await pane('study')
  const file=page.waitForEvent('download')
  await click('#download')
  assert.equal((await readFile(await (await file).path(),'utf8')).trim(),materialCSV().trim())
  await click('#study [data-visit="4"] rect')
  assert.equal(await active(),'紅球報時所')
  await sweep()
  for(const [width,height] of [[1366,768],[1024,768],[844,390],[667,375],[390,844]]){
    await page.setViewportSize({width,height})
    for(const view of ['album','model','study']){
      await pane(view)
      if(view==='model')await camera('street')
      assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1),view+' overflow at '+width)
      if(height<500&&view!=='study'){
        const b=await page.locator('#'+view+' .stops').boundingBox()
        assert(b.y+b.height<=height+1,view+' controls below '+height)
      }
      if(width===844)await shot(view+'-phone')
    }
  }
  await page.emulateMedia({media:'print'})
  assert.equal(await page.locator('.sheet').count(),9)
  const pdf=await readFile(new URL('Bellcourt-05.pdf',local),'latin1')
  assert.equal(pdf.match(/\/Type \/Page\b/g)?.length,9)
  assert.deepEqual(errors,[])
  console.log('OK · 6 scenes, magnifier, plan, street, orbit, cutaway, ticket, replay, start to arrival, 5 viewports, CSV, 9 pages')
}finally{await browser.close()}
