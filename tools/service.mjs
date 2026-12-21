import {openBrowser,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const out=process.argv[2]||'.work/service',r=await openBrowser(),p=r.page
await mkdir(out,{recursive:true})
const button=a=>p.locator('[data-do="'+a+'"]').first().click()
const image=name=>p.screenshot({path:join(out,name+'.png')})
const settle=async()=>{
  await p.waitForFunction(()=>!game.camera.transition)
  await frames(p,10)
}
const view=async name=>{
  await button('camera')
  await p.locator('[data-view="'+name+'"][aria-pressed]').click()
  await settle()
}
const probe=async key=>p.evaluate(k=>{
  const {stage:s}=game
  const part=s.catalog.items.find(x=>x.key===k)
  const q=s.aim.clone().set(...part.pos).project(s.camera)
  const point=[Math.round((q.x+1)*innerWidth/2),Math.round((1-q.y)*innerHeight/2)]
  return {point,key:s.pick(...point)?.key,lifted:!s.sceneryLids.visible,underCover:part.underCover}
},key)
const report={}
try{
  await r.go('freeze')
  await view('service')
  const key='A-024'
  report.underCover=await p.evaluate(()=>game.stage.catalog.items.filter(x=>x.underCover).map(x=>x.key))
  await image('open')
  report.picked=await probe(key)
  assert.equal(report.picked.lifted,true)
  assert.equal(report.picked.key,key)
  assert.equal(report.picked.underCover,true)
  await p.mouse.click(...report.picked.point)
  await p.waitForFunction(()=>game.ui.parts.item?.key==='A-024',null,{timeout:3700})
  assert.equal(await p.evaluate(()=>game.ui.parts.sku),'20-000')
  await button('close')
  await view('tunnel')
  assert.equal(await p.evaluate(()=>game.stage.sceneryLids.visible),true)
  await button('parts')
  await p.locator('#find').fill('20-000')
  await p.locator('[data-sku="20-000"]').click()
  const n=await p.evaluate(()=>game.ui.parts.current.locations.findIndex(p=>p.key==='A-024'))
  assert(n>0)
  for(let i=0;i<n;i++)await button('next')
  await settle()
  report.located=await probe(key)
  assert.equal(report.located.key,key)
  assert.equal(report.located.lifted,true)
  await image('find-covered-rail')
  await p.locator('#find').fill('a-024')
  await p.locator('#find').press('Enter')
  await settle()
  assert.equal(await p.evaluate(()=>game.ui.parts.item.key),key)
  const map=await p.locator('#mini').boundingBox()
  await p.mouse.click(map.x+map.width*.27,map.y+map.height*.876)
  await settle()
  report.map=await p.evaluate(()=>({key:game.ui.parts.item.key,restored:game.stage.sceneryLids.visible}))
  assert.notEqual(report.map.key,key)
  assert(report.map.restored)
  await p.locator('#find').fill(key)
  await p.locator('#find').press('Enter')
  await settle()
  assert.equal((await probe(key)).lifted,true)
  await button('camera')
  await p.locator('[data-ride="window"]').click()
  await settle()
  report.restored=await p.evaluate(()=>game.stage.sceneryLids.visible)
  assert.equal(report.restored,true)
  await view('service')
  await view('station')
  assert.equal(await p.evaluate(()=>game.stage.sceneryLids.visible),true)
  assert.deepEqual(r.errors,[])
  console.log(report)
}catch(e){
  await image('failure')
  report.failure=String(e)
  throw e
}finally{
  await save(join(out,'service.json'),{...report,environment:await r.info(),errors:r.errors,warnings:r.warnings})
  await r.browser.close()
}
