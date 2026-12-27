import {openBrowser,frames,save} from './browser.mjs'
import {languages,tr} from '../src/i18n/index.ts'
import {spaceLabels} from '../src/ui/space.ts'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import {strict as assert} from 'node:assert'

const out=process.argv[2]||'.work/space',base=process.env.URL||'dist/index.html'
await mkdir(out,{recursive:true})
const r=await openBrowser(1180,820,base),p=r.page
const log={languages:[],errors:r.errors,warnings:r.warnings}
const tap=async q=>{await p.locator(q+':visible').first().click();await frames(p,3)}
const value=k=>p.locator(`#space [data-space-key="${k}"]`)
const set=async(k,v)=>{await value(k).fill(String(v));await frames(p)}
const status=()=>p.locator('#space .spaceReadout').getAttribute('data-warn')
const close=async()=>{
  await p.keyboard.press('Escape')
  await p.waitForSelector('#space',{state:'detached'})
}
const name=k=>join(out,k+'.png')
const capture=async k=>{await frames(p);await p.screenshot({path:name(k)})}
const baseURL=base.endsWith('.html')?pathToFileURL(resolve(base)).href:base
try{
  await p.goto(baseURL+'?guide&room=02&space&lang=zh-TW&part=393')
  await p.waitForSelector('#space[open]')
  assert.equal(await p.evaluate(()=>!!window.game),false)
  assert.equal(await value('left').inputValue(),'491')
  assert((await p.locator('#space .spaceReadout').textContent()).includes('325.5 mm'))
  await capture('showroom')
  await p.locator('#space select').selectOption('01')
  assert.equal(await status(),'error')
  await capture('larger')
  await p.locator('#space select').selectOption('02')
  await set('aisle',500)
  assert.equal(await status(),'short')
  await set('reserve',0)
  await set('width',4400)
  await set('depth',3200)
  assert.equal(await status(),'no')
  assert.equal(await value('left').inputValue(),'676')
  await tap('#space [data-turn]')
  assert.equal(await status(),'short')
  await tap('#space [data-turn]')
  await set('back',400)
  assert.equal(await status(),'short')
  await p.locator('#space canvas').press('ArrowDown')
  assert.equal(await value('back').inputValue(),'410')
  await p.locator('#space canvas').press('Shift+ArrowUp')
  assert.equal(await value('back').inputValue(),'409')
  await set('reserve',4400)
  assert.equal(await status(),'error')
  assert(await p.locator('#space [data-export]').isDisabled())
  await set('reserve',165.5)
  await tap('#space [data-centre]')
  assert.equal(await value('left').inputValue(),'593.25')
  await capture('centered')
  const [download]=await Promise.all([p.waitForEvent('download'),tap('#space [data-export]')])
  assert.equal(download.suggestedFilename(),'N-02-4400x3200-180.png')
  await download.saveAs(name('4400'))
  const box=await p.locator('#space canvas').boundingBox()
  const x=box.x+box.width/2,y=box.y+box.height/2
  await p.mouse.move(x,y);await p.mouse.down()
  await p.mouse.move(x+169,y+50,{steps:12});await p.mouse.up()
  assert.equal(await status(),'error')
  await capture('overshoot')
  await tap('#space [data-restore]')
  await close()
  assert.equal(await p.evaluate(()=>guide.parts.sku),'393')
  for(const [i,[code]] of languages.entries()){
    await p.setViewportSize({width:568,height:320})
    await p.selectOption('#roomLanguage',code)
    await tap('#toolbar [data-rooms]')
    await tap('#rooms [data-space]')
    assert.equal(await p.locator('#spaceTitle').innerText(),tr(spaceLabels.title,i))
    const inspect=()=>p.locator('#space').evaluate(d=>{
      const bad=[d,...d.querySelectorAll('header,h2,main,aside,label,button,.spaceTools,.spaceReadout')]
        .filter(n=>n.scrollWidth>n.clientWidth+2)
        .map(n=>[n.tagName,n.className,n.scrollWidth,n.clientWidth])
      const c=d.querySelector('canvas')
      return {bad,w:c.clientWidth,h:c.clientHeight}
    })
    const narrow=await inspect()
    log.languages.push({code,narrow})
    if(i===9||i===7||i<2)await capture(code)
    assert.deepEqual(narrow.bad,[],code+' overflow '+JSON.stringify(narrow))
    assert(narrow.h>120&&narrow.w>195)
    await p.setViewportSize({width:844,height:390});await frames(p)
    const wide=await inspect()
    assert.deepEqual(wide.bad,[],code+' overflow '+JSON.stringify(wide))
    await close()
    await tap('#rooms [data-dismiss]')
  }
  await p.setViewportSize({width:1180,height:820})
  log.entry=await r.go('room=02&lang=en&quality=eco&space')
  assert(await p.evaluate(()=>game.rail.paused))
  await close()
  await p.waitForFunction(()=>!game.rail.paused&&game.rail.time>.19)
  await tap('#controller [data-do=pause]')
  const state=()=>p.evaluate(()=>[game.rail.time,game.rail.active.stock.id,game.rail.paused,game.rail.layout.id])
  const before=await state()
  await tap('#toolbar [data-do=rooms]')
  await tap('#rooms [data-space]')
  await p.locator('#space select').selectOption('01')
  await tap('#space [data-restore]')
  assert.equal(await value('left').inputValue(),'550')
  await close();await tap('#rooms [data-dismiss]')
  assert.deepEqual(await state(),before)
  log.preserved=before
  assert.deepEqual(r.errors,[])
  console.log('Comparison, dimensions, drag, keyboard, PNG, 10 languages and 3D restore OK')
}finally{
  await save(join(out,'test.json'),log)
  await r.browser.close()
}
