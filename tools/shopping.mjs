import {openBrowser,frames,save} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {mkdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'

const dir=process.argv[2]||'.work/shopping'
await mkdir(dir,{recursive:true})
const r=await openBrowser(1440,960)
const {page:p}=r
const details={fit:[]}
p.setDefaultTimeout(14000)
const snap=async name=>{await frames(p,5);await p.screenshot({path:join(dir,name+'.jpg'),quality:91})}
const open=()=>p.click('[data-do=orderSheet]')
const check=async ([width,height])=>{
  await p.setViewportSize({width,height});await frames(p,4)
  const size=await p.evaluate(()=>{
    const g=document.querySelector('#orderSheet')
    const footer=g.querySelector('footer').getBoundingClientRect()
    const items=g.querySelector('#orderLines')
    const clipped=[g,items,...g.querySelectorAll('header,footer,.orderFilters,article')].some(e=>e.clientWidth<e.scrollWidth-1)
    return {width:innerWidth,height:innerHeight,clipped,body:items.clientHeight,bottom:footer.bottom,items:items.children.length}
  })
  details.fit.push(size)
  assert(!size.clipped&&size.bottom<=height&&size.body>=90,JSON.stringify(size))
}
try{
  await r.go('freeze&part=20-000&quality=eco')
  await p.click('[data-site-tab=buyTab]')
  await p.fill('#owned','1')
  await p.click('.looseStock summary')
  await p.fill('input[data-loose]','2')
  await p.evaluate(()=>{window.print=()=>{window.dispatchEvent(new Event('beforeprint'))}})
  await open()
  await check([1440,960])
  assert.equal(await p.locator('#orderLines article').count(),80)
  assert.match(await p.locator('#orderSheet footer b').innerText(),/80.+560/)
  assert.match(await p.locator('#orderLines .orderQty b').first().textContent(),/^22 /)
  await snap('list')
  await p.click('[data-order-print]')
  await p.pdf({path:join(dir,'all.pdf'),format:'A4',margin:{top:'11mm',bottom:'11mm',right:'9mm',left:'9mm'}})
  assert.equal(await p.locator('#paperOrder tbody tr').count(),80)
  await p.selectOption('#orderCategory','rails')
  await p.fill('#orderFind','２０－００')
  assert.equal(await p.locator('#orderLines article').count(),1)
  assert.equal(await p.locator('[data-include="20-000"]').isChecked(),true)
  await p.click('#markResults')
  assert.equal(await p.isDisabled('[data-order-csv]'),true)
  await p.fill('#orderFind','')
  assert.equal(await p.evaluate(()=>document.querySelector('#markResults').indeterminate),true)
  await p.click('#markResults')
  assert.equal(await p.isChecked('[data-include="20-000"]'),true)
  await p.click('[data-include="20-010"]')
  const count=await p.locator('#orderLines input:checked').count()
  assert(count>3)
  const pending=p.waitForEvent('download')
  await p.click('[data-order-csv]')
  const dl=await pending
  const file=dl.suggestedFilename()
  assert.equal(file,'N-01-selected-zh-TW.csv')
  await dl.saveAs(join(dir,file))
  const lines=(await readFile(join(dir,file),'utf8')).trim().split('\r\n')
  assert.equal(lines.length,count+1)
  assert(!lines.find(row=>row.includes('"20-010"')))
  assert.match(lines.find(row=>row.includes('"20-000"')),/"24","1","22","0","94"/)
  await p.click('[data-order-print]')
  await p.pdf({path:join(dir,'track.pdf'),format:'A5',margin:{top:'9mm',bottom:'9mm',right:'7mm',left:'7mm'}})
  assert.equal(await p.locator('#paperOrder tbody tr').count(),count)
  await p.click('[data-order-reset]');await p.click('[data-estimates]')
  const estimates=await p.locator('#orderLines article').count()
  assert(estimates>0&&estimates<80)
  assert.equal(await p.locator('#orderLines .orderQty small').count(),estimates)
  await p.click('[data-order-reset]')
  await p.click('[data-order-at="20-430"]')
  await p.waitForFunction(()=>!game.camera.transition)
  assert.deepEqual(await p.evaluate(()=>[game.ui.parts.sku,game.ui.parts.locator.mode,game.ui.parts.cupboard.total(game.bill.total)]),['20-430','overview',560])
  await p.click('[data-lang="1"]');await open()
  assert.equal(await p.isChecked('[data-include="20-010"]'),false)
  for(const size of [[1024,768],[844,390],[736,414],[667,375],[568,320]]){
    await check(size);await snap('en-'+size[0])
  }
  await p.keyboard.press('Escape')
  // Native Escape closes the dialog immediately. The close event that
  // retires its nodes arrives in a later browser task.
  await p.locator('#orderSheet').waitFor({state:'detached',timeout:2000})
  assert.equal(await p.evaluate(()=>game.ui.panel),'parts')
  assert.equal(await p.locator('#orderSheet').count(),0)
  assert.equal(await p.locator('#paperOrder').count(),0)
  details.checkedTrack=count
  details.estimated=estimates
  details.errors=r.errors;details.warnings=r.warnings
  assert.deepEqual(r.errors,[])
  console.log(JSON.stringify(details))
}finally{
  await save(join(dir,'shopping.json'),details)
  await r.browser.close()
}
