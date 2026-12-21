import {openBrowser,save} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {join} from 'node:path'
import {mkdir} from 'node:fs/promises'

const dir=process.argv[2]||'.work/paused'
await mkdir(dir,{recursive:true})
const r=await openBrowser(1200,750),p=r.page
p.setDefaultTimeout(11000)
const report={idle:{},inputs:[]}
const status=()=>p.evaluate(()=>{
  const {rail,stage:s}=game
  const {submitted,skipped,held}=s.pausedFrame
  return {submitted,skipped,held,draws:s.draws,rail:rail.time,profile:s.profile,now:performance.now()}
})
const wait=()=>p.waitForFunction(()=>game.stage.pausedFrame.held)
const shot=()=>p.screenshot({clip:{x:318,y:125,width:400,height:425}})
async function idle(name){
  await wait()
  const a=await status(),picture=await shot()
  await p.waitForTimeout(1230)
  const b=await status(),second=await shot()
  const sample=report.idle[name]={ms:Math.round(b.now-a.now),skipped:b.skipped-a.skipped,
    submitted:b.submitted-a.submitted,draws:b.draws-a.draws,bytes:picture.length,same:picture.equals(second)}
  assert.equal(sample.submitted,0,name)
  assert.equal(sample.draws,0,name)
  assert(sample.skipped>5&&sample.same&&sample.bytes>20000,name+' '+JSON.stringify(sample))
  assert.equal(b.rail,a.rail)
  return picture
}
async function check(name,act){
  await wait()
  const {draws}=await status()
  await act()
  await p.waitForFunction(n=>game.stage.draws>n,draws)
  await wait()
  const now=await status()
  report.inputs.push({name,frames:now.draws-draws})
}
const click=s=>p.locator(s).first().click()
try{
  await r.go('freeze&quality=eco&night')
  const start=await idle('eco')
  await check('headlights',()=>click('[data-do=headlights]'))
  await check('interior',()=>click('[data-do=interior]'))
  assert(!start.equals(await shot()))
  await check('daylight',()=>p.evaluate(()=>{game.camera.night=0}))
  await check('platform',()=>p.evaluate(()=>game.camera.preset('platform')))
  await check('focus',()=>p.evaluate(()=>{game.studio.blur=0}))
  await check('stock',()=>p.evaluate(()=>{game.rail.place('C','CT273',1,false,true)}))
  assert.equal(await p.evaluate(()=>game.rail.trains.get('C')?.stock.id),'CT273')
  await check('table',()=>p.evaluate(()=>{game.ui.open('parts');game.ui.parts.openAt('20-000')}))
  await check('selection',()=>click('.pinModes [data-mark=one]'))
  await check('hide',()=>click('.pinToggle'))
  await check('resize',()=>p.setViewportSize({width:1290,height:765}))
  await idle('atlas')
  await p.screenshot({path:join(dir,'paused.jpg'),quality:89})
  await check('close',()=>click('#drawer [data-do=close]'))
  await click('#toolbar [data-do=settings]')
  await click('[data-room-tab=display]')
  for(const name of ['balanced','high']){
    await check(name,()=>click('[data-quality="'+name+'"]'))
    await idle(name)
    await p.waitForFunction(()=>document.querySelector('[data-live=fps]')?.textContent==='畫面靜止')
  }
  await click('[data-do=pause]')
  await p.waitForFunction(()=>!game.rail.paused&&game.rail.time>.6)
  report.playing=await status()
  assert.equal(report.playing.held,false)
  assert.deepEqual(r.errors,[])
  console.log(report)
}finally{
  await save(join(dir,'paused.json'),{...report,errors:r.errors})
  await r.browser.close()
}
