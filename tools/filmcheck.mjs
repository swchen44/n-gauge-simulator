import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {save,frames} from './browser.mjs'
import assert from 'node:assert/strict'
import {languages} from '../src/i18n/index.ts'
const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
const report={runs:[],errors:[]}
try{
  for(const host of [false,true]){
    const page=await b.newPage({viewport:host?{width:1400,height:878}:{width:390,height:844}})
    page.on('pageerror',e=>report.errors.push(String(e)))
    page.on('console',e=>{if(e.type()==='error')report.errors.push(e.text())})
    const url=host?'http://127.0.0.1:5181/docs/journey.html':pathToFileURL(resolve('docs/journey.html')).href
    if(!host)await page.context().setOffline(true)
    const run={kind:host?'http':'file',cuts:[]}
    report.runs.push(run)
    await page.goto(url+'?lang=zh-TW')
    await page.waitForFunction(()=>document.querySelector('video').readyState>=1)
    run.duration=await page.locator('video').evaluate(v=>v.duration)
    assert.ok(run.duration>95&&run.duration<97)
    for(const i of [0,1,2,3,4,5,7,8,6]){
      const q=page.locator('#chapters button').nth(i)
      await q.click({timeout:3000})
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking&&v.readyState>=2&&!v.paused},null,{timeout:4000})
      await frames(page,6)
      const state=await page.evaluate(()=>[document.querySelector('#current').innerText,document.querySelector('video').currentTime,document.documentElement.scrollWidth-innerWidth,document.querySelector('#seat').search])
      if(state[2]>1)throw Error('Width '+state[2])
      run.cuts.push(state)
    }
    await page.locator('video').evaluate(v=>v.pause())
    run.translations=[]
    for(const [code] of languages){
      await page.selectOption('#language',code)
      const state=await page.evaluate(()=>({
        lang:document.documentElement.lang,title:document.title,current:document.querySelector('#current').textContent,
        width:document.documentElement.scrollWidth-innerWidth,chapter:document.querySelector('[aria-current="true"]')?.innerText,
        seat:document.querySelector('#seat').search,chapters:document.querySelectorAll('#chapters button').length
      }))
      assert.equal(state.lang,code);assert.ok(state.width<=1,code)
      assert.equal(state.chapters,9);assert.ok(state.chapter?.includes(state.current))
      assert.ok(state.seat.includes('lang='+code)&&state.seat.includes('side=right'))
      run.translations.push(state)
    }
    await page.selectOption('#language','en')
    await page.locator('video').evaluate(v=>v.play())
    await page.waitForFunction(()=>document.querySelector('video').currentTime>=55.3)
    await page.locator('video').evaluate(v=>v.pause())
    assert.ok(await page.locator('#seat').evaluate(el=>el.href.includes('lang=en')&&el.href.includes('side=right')))
    await page.screenshot({path:'docs/evidence/film-'+run.kind+'.png',fullPage:true})
    await page.locator('#seat').click()
    if(!host){
      // Reading the programme in portrait is fine. Rotate before boarding.
      await page.waitForSelector('#rotate[open]',{timeout:5000})
      run.rotate=await page.locator('#rotateTitle').textContent()
      assert.match(run.rotate,/landscape/i)
      await page.setViewportSize({width:844,height:390})
      await page.waitForSelector('#rotate[open]',{state:'hidden'})
    }
    await page.waitForFunction(()=>window.game?.ready,null,{timeout:35000})
    run.seat=await page.evaluate(()=>[game.rail.active.stock.id,game.camera.mode,game.camera.side,document.documentElement.lang])
    assert.deepEqual(run.seat,['313','window',1,'en'])
    console.log(run.kind,run.duration,run.cuts.length,run.seat)
    await page.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  await b.close()
  await save('docs/evidence/filmcheck.json',report)
}
