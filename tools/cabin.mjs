import {openBrowser,frames,measure,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const out=process.argv[2]||'.work/cabin'
await mkdir(out,{recursive:true})
const r=await openBrowser(),p=r.page,report={positions:[],glass:[]}
const button=name=>p.locator('[data-do="'+name+'"]').first().click()
const key=k=>p.keyboard.press(k)
const snap=name=>p.screenshot({path:join(out,name+'.png')})
const inspect=async id=>{
  await p.locator('#find').fill(id)
  await p.locator('#find').press('Enter')
  // A survey move takes 590 ms. Count settled frames only after the camera
  // has arrived so a 60 Hz display and a capped phone check the same pose.
  await p.waitForFunction(()=>!game.camera.transition)
  await frames(p,4)
  assert.equal(await p.evaluate(()=>game.ui.parts.item?.key),id)
}
const marks=async()=>{
  const shot=await p.evaluate(()=>{
    const {stage:s,rail:r,ui:u,bill}=game,item=u.parts.item
    const row=bill.rows.get('24-205')
    const dx=s.aim.x-item.pos[0],dz=s.aim.z-item.pos[2]
    return {id:item.key,sku:item.sku,pos:item.pos,offset:Math.hypot(dx,dz),s:r.active.s,figures:row.used,packs:row.packs}
  })
  report.positions.push(shot)
  assert(shot.offset<.001)
  assert.equal(shot.figures,60);assert.equal(shot.packs,10)
}
async function comparison(name,mirror){
  await p.evaluate(enabled=>game.stage.cabin.enabled=enabled,mirror)
  await frames(p,32)
  const observation=await p.evaluate(()=>{
    const {stage:s,rail:r}=game
    s.frame(r.time)
    const cvs=document.createElement('canvas')
    cvs.width=600;cvs.height=375
    const ctx=cvs.getContext('2d')
    ctx.drawImage(s.renderer.domElement,0,0,cvs.width,cvs.height)
    const data=ctx.getImageData(114,70,372,213).data
    let delta=0,bright=0,changed=0
    for(let i=0;i<data.length;i+=4){
      const d=Math.max(...[0,1,2].map(j=>Math.abs(data[i+j]-(window.prevWindow?.[i+j]??0))))
      if(d>9)changed++
      delta+=d;bright+=data[i+1]
    }
    window.prevWindow=data
    return {meanDelta:delta*4/data.length,bright:bright*4/data.length,changed,
      slot:s.uniform.uGlassIndex.value,cover:s.uniform.uDarkBore.value,interior:r.active.interior,
      side:game.camera.side,sky:s.night}
  })
  report.glass.push({name,...observation})
  if(mirror)assert(observation.slot>0)
  else assert.equal(observation.slot,0)
  await snap(name)
  return observation
}
try{
  report.start=await r.go('freeze&view=platform')
  report.environment=await r.info()
  await button('parts')
  await inspect('A-383-5')
  await marks()
  await snap('car-6')
  await button('moon')
  await p.waitForFunction(()=>game.stage.night===1)
  await inspect('A-383-1-seat1-1')
  await marks()
  await snap('passenger')
  await button('pause')
  await frames(p,21)
  await marks()
  assert(report.positions.at(-1).s<report.positions.at(-2).s)
  await button('pause')
  await p.locator('#find').press('Escape')
  if(await p.evaluate(()=>game.ui.panel))await button('close')
  await key('e')
  await key('h')
  await p.evaluate(()=>{const a=game.rail.active;a.s=2034;a.chosenCar=1})
  await comparison('night-a',false)
  const night=await comparison('night-b',true)
  assert(night.changed>1200)
  await p.evaluate(()=>{
    game.camera.night=game.stage.night=0
    const a=game.rail.active;a.s=a.route.tunnel[0][0]+455
  })
  await comparison('tunnel-a',false)
  const bore=await comparison('tunnel-b',true)
  assert.equal(bore.cover,1)
  assert(bore.meanDelta>night.meanDelta)
  await key('i')
  const dark=await comparison('tunnel-unlit',true)
  assert.equal(dark.interior,false)
  assert(dark.changed>3000)
  await key('i')
  await key('q')
  const left=await comparison('tunnel-left',true)
  assert.equal(left.side,-1);assert.equal(left.interior,true)
  await key('p')
  report.windowRun=await measure(p,180)
  await key('e')
  report.windowRunOther=await measure(p,180)
  await key('f')
  await frames(p,5)
  assert.equal(await p.evaluate(()=>game.stage.uniform.uGlassIndex.value),0)
  await p.evaluate(()=>{
    const {rail:r}=game
    r.active.v=0
    if(r.place('A','313',-1,true))throw Error('swap failed')
  })
  await frames(p)
  const data=await p.evaluate(()=>{
    const {bill,stage:s}=game,row=bill.rows.get('24-205')
    return [row.used,row.packs,row.locations.filter(x=>x.moving&&x.key.startsWith('A-383')).length,s.renderer.getContext().getError()]
  })
  report.swapped=data
  assert.deepEqual(data,[42,7,0,0])
  assert.deepEqual(r.errors,[])
  console.log(report)
}catch(e){
  await snap('failure');report.failure=String(e)
  throw e
}finally{
  await save(join(out,'cabin.json'),{...report,errors:r.errors,warnings:r.warnings})
  await r.browser.close()
}
