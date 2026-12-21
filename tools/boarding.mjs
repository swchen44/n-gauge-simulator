import {openBrowser,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const dir=process.argv[2]||'.work/boarding'
await mkdir(dir,{recursive:true})
// Chrome touch events at phone CSS dimensions. This is layout and touch
// emulation only, not a measurement of a phone's browser or graphics chip.
const run=await openBrowser(844,390,undefined,{hasTouch:true}),p=run.page
const results=[]
const tap=async selector=>{await p.locator(selector).first().tap();await frames(p,3)}
const choose=async id=>await tap('[data-entry="'+id+'"]')
const shot=async name=>p.screenshot({path:join(dir,name+'.png')})
const board=async()=>tap('[data-album=jump]')
const inspect=async car=>{
  assert.equal(await p.locator('#seatChoice').inputValue(),String(car-1))
  assert.equal(await p.locator('[data-reserve][aria-pressed=true]').getAttribute('data-reserve'),String(car-1))
  assert.equal(await p.evaluate(()=>game.ui.album.seat),car-1)
}
try{
  p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(45000)
  await run.go('freeze')
  for(const [w,h,l] of [[844,390,0],[568,320,1],[640,360,0],[1024,768,1],[915,650,1],[1440,900,0]]){
    const compact=w<916
    await p.setViewportSize({width:w,height:h})
    await tap('[data-lang="'+l+'"]')
    await tap('[data-do=collection]')
    await p.fill('#searchTrain','')
    await p.selectOption('#collectionRegion','allRegions')
    if(w<625){
      await tap('[data-album=sort]')
      await shot('order-'+w)
    }
    await choose(5)
    if(compact)await board()
    assert.equal(await p.locator('[data-reserve]:disabled').count(),2)
    await tap('[data-reserve="4"]')
    await inspect(5)
    await shot('reserve-'+w)
    await p.selectOption('#seatChoice','5')
    await inspect(6)
    await tap('[data-lang="'+(1-l)+'"]')
    await inspect(6)
    await tap('[data-place=C]')
    await p.waitForFunction(()=>game.ui.panel===''&&game.rail.active.stock.id==='CT273')
    assert.equal(await p.evaluate(()=>game.rail.active.chosenCar),5)
    await tap('[data-do=collection]')
    await inspect(6)
    if(compact)await board()
    await tap('[data-board=C]')
    await p.waitForFunction(()=>game.camera.mode==='window')
    await tap('[data-side="-1"]')
    assert.equal(await p.locator('#carSelect').inputValue(),'5')
    assert.equal(await p.evaluate(()=>game.camera.side),-1)
    await tap('[data-side="1"]')
    assert.equal(await p.evaluate(()=>game.camera.side),1)
    await shot('window-'+w)
    if(w===844||w===1024){
      await p.setViewportSize({width:h,height:w})
      await p.waitForFunction(()=>game.orientation.blocked)
      await shot('portrait-'+w)
      assert(await p.locator('#rotate').isVisible())
      assert(await p.evaluate(()=>game.sound.blocked))
      await p.setViewportSize({width:w,height:h})
      await p.waitForFunction(()=>!game.orientation.blocked)
      assert.equal(await p.evaluate(()=>game.camera.mode),'window')
      assert.equal(await p.locator('#carSelect').inputValue(),'5')
      assert.equal(await p.evaluate(()=>game.camera.side),1)
      assert(await p.evaluate(()=>game.rail.paused))
    }
    await tap('[data-do=collection]')
    if(compact)await board()
    await tap('[data-store=C]')
    await tap('[data-do=close]')
    results.push([w,h,l])
    console.log('Touch, reserve, place, reopen, board, left, right, store',w,h)
  }
  assert.deepEqual(run.errors,[])
}finally{
  await save(join(dir,'touch.json'),{results,errors:run.errors,warnings:run.warnings})
  await run.browser.close()
}
