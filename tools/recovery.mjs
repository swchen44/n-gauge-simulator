// Ask Chrome to release just this page's WebGL2 context. The independent 2D
// catalogue must remain usable even when restoration never arrives.
import {openBrowser,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {strict as assert} from 'node:assert'

const alpine=process.argv.includes('--alpine')
const dir=process.argv.slice(2).find(a=>!a.startsWith('--'))||(alpine?'.work/alpine-recovery':'.work/recovery')
await mkdir(dir,{recursive:true})
const r=await openBrowser(1050,660),p=r.page,details={}
const state=()=>p.evaluate(()=>({time:game.rail.time,clock:game.studio.minute,paused:game.rail.paused,view:game.camera.view,
  service:game.rail.active?.stock.id,blocked:game.sound.blocked,sku:game.ui.parts.sku}))
const photo=()=>p.evaluate(()=>{
  const target=game.stage.photograph(game.rail.time),g=target.getContext('2d')
  const pixels=g.getImageData(0,0,target.width,target.height).data
  const sample=[]
  for(let j=0;j<pixels.length;j+=4*643)sample.push(pixels[j],pixels[j+1],pixels[j+2])
  return sample
})
async function loss(){
  await p.evaluate(()=>{
    const g=game.stage.renderer.getContext()
    window.restoreGraphics=g.getExtension('WEBGL_lose_context')
    if(!window.restoreGraphics)throw Error('Chrome context-loss simulation unavailable')
    window.restoreGraphics.loseContext()
  })
  await p.waitForSelector('#warning[open]')
  const frozen=await state()
  assert(frozen.blocked)
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#warning button:visible').count(),3)
  await p.waitForTimeout(495)
  assert.deepEqual(await state(),frozen)
  return frozen
}
async function recover(){
  await p.evaluate(()=>window.restoreGraphics.restoreContext())
  await p.waitForSelector('#warning',{state:'detached'})
  await frames(p,18)
  const resumed=await state()
  assert.equal(resumed.blocked,false)
  assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
  return resumed
}
try{
  await r.go('freeze&quality=eco&time=18:15&'+(alpine?'room=02&part=393':'part=20-000'))
  await p.waitForFunction(()=>!game.camera.transition)
  await frames(p,8)
  const before=await photo()
  details.paused=await loss()
  await p.screenshot({path:join(dir,'interrupted.jpg')})
  const restored=details.restored=await recover()
  const after=await photo()
  assert.deepEqual({...details.paused,blocked:false},restored)
  assert.equal(before.length,after.length)
  assert.equal(await p.evaluate(()=>game.ui.parts.locator.groups.flatMap(x=>x.members).length),alpine?348:94)
  const delta=before.map((v,i)=>Math.abs(v-after[i]))
  details.image={samples:before.length,meanDifference:delta.reduce((s,i)=>s+i,0)/delta.length,
    maxDifference:Math.max(...delta),range:Math.max(...after)-Math.min(...after)}
  assert(details.image.meanDifference<2&&details.image.range>80,JSON.stringify(details.image))
  await p.screenshot({path:join(dir,'restored.jpg')})
  await r.go('quality=balanced&flow=360&time=17:05&'+(alpine?'room=02&journey=snowline':'ride=CT273&side=left'))
  await p.waitForFunction(()=>game.rail.time>.65)
  details.running=await loss()
  details.resumed=await recover()
  assert.equal(details.running.view,'window')
  assert.equal(details.resumed.view,'window')
  assert.equal(details.resumed.service,alpine?'GEX':'CT273')
  assert(details.resumed.time>details.running.time&&details.resumed.clock>details.running.clock)
  await p.screenshot({path:join(dir,'carriage.jpg')})
  await p.click('[data-do=parts]')
  const pick=alpine?'180629':'20-010'
  if(alpine)await p.fill('#find',pick)
  await p.click('[data-sku="'+pick+'"]')
  await p.waitForFunction(()=>!game.camera.transition)
  await loss()
  await p.click('[data-retry=paper]')
  await p.waitForFunction(()=>window.guide?.parts.item)
  details.fallback=await p.evaluate(()=>[guide.parts.sku,guide.parts.current.used,!!window.game])
  assert.equal(details.fallback[0],pick)
  assert.equal(details.fallback[2],false)
  await p.screenshot({path:join(dir,'fallback.jpg')})
  assert.deepEqual(r.errors,[])
  console.log(JSON.stringify(details))
}finally{
  await save(join(dir,'recovery.json'),{...details,errors:r.errors,warnings:r.warnings})
  await r.browser.close()
}
