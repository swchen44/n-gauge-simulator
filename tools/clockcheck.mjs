// One full, real minute. Count room minutes against the RAF timestamps that
// drove the simulation. There is no synthetic clock or accelerated test loop.
import { openBrowser,save } from './browser.mjs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
const dir=process.argv[2]||'.work/clock'
const run=await openBrowser(1024,600),p=run.page
try{
  p.setDefaultTimeout(12000)
  await run.go('settings=clock&time=17:30&quality=eco')
  assert.deepEqual(await p.locator('[data-speed]').evaluateAll(nodes=>nodes.map(b=>Number(b.dataset.speed))),[1,60,120,240,360])
  await p.locator('[data-flow="1"]').click()
  assert.equal(await p.locator('[data-speed="60"]').getAttribute('aria-pressed'),'true')
  const data=await p.evaluate(async()=>{
    const {studio:s,times,rail,stage,plan}=game
    const read=()=>({stamp:times.at(-1),minute:s.minute,route:rail.active.route.id,
      moving:rail.time,loop:performance.now(),hits:stage.still.hits,builds:stage.still.builds,
      triangles:stage.sceneStats.triangles,fps:plan.fps,night:stage.night})
    const start=read(),samples=[]
    let n=1
    for(;;){
      await new Promise(requestAnimationFrame)
      if(times.at(-1)-start.stamp<5000*n)continue
      samples.push(read())
      if(n++===12)break
    }
    const finish=samples.at(-1)
    const elapsed=(finish.stamp-start.stamp)/1000
    const advanced=(finish.minute-start.minute+1440)%1440
    return {start,samples,elapsed,advanced,ratio:60*advanced/elapsed,errors:stage.renderer.getContext().getError()}
  })
  data.gpu=(await run.info()).gpu
  console.log('Real seconds',data.elapsed,'Room minutes',data.advanced,'Effective speed',data.ratio)
  assert(Math.abs(data.ratio-60)<.00001)
  assert(data.elapsed>=60);assert(data.advanced>=59.999)
  assert(data.samples.at(-1).night>data.start.night)
  assert(data.samples.at(-1).moving>data.start.moving)
  assert.equal(data.errors,0)
  await p.locator('[data-flow="0"]').click()
  const stopped=await p.evaluate(()=>game.studio.minute)
  await p.waitForTimeout(1250)
  assert.equal(await p.evaluate(()=>game.studio.minute),stopped)
  assert.deepEqual(run.errors,[])
  await save(join(dir,'actual-minute.json'),{...data,warnings:run.warnings})
}finally{await run.browser.close()}
