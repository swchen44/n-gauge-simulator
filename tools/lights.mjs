import {openBrowser,frames,measure,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'.work/lights'
const run=await openBrowser(),p=run.page
const record={differences:[],stress:[]}
const click=a=>p.locator('[data-do="'+a+'"]').first().click()
const compare=async (name,head,cabin,minimum)=>{
  await frames(p,21)
  const status=await p.evaluate(()=>{
    const {stage:s,rail:r,fleet}=game
    const active=r.active,model=fleet.models.get(r.selected)
    s.frame(r.time)
    const cvs=document.createElement('canvas')
    cvs.width=innerWidth;cvs.height=innerHeight
    const ctx=cvs.getContext('2d')
    ctx.drawImage(s.renderer.domElement,0,0)
    const data=ctx.getImageData(0,0,cvs.width,cvs.height).data
    let changed=0,peak=0,amount=0
    const prev=window.lastLights
    if(prev)for(let i=0;i<data.length;i+=4){
      const d=Math.max(Math.abs(data[i]-prev[i]),Math.abs(data[i+1]-prev[i+1]),Math.abs(data[i+2]-prev[i+2]))
      if(d>=25)changed++
      amount+=d
      peak=Math.max(peak,d)
    }
    window.lastLights=data
    return {changed,peak,amount,head:active.headlights,cabin:active.interior,
      activeCars:model.parts.map(q=>s.uniform.uCabin.value[q.slot]),beams:s.uniform.uBeams.value,
      adjacent:fleet.models.get('B').parts.map(q=>s.uniform.uCabin.value[q.slot])}
  })
  console.log(name,status.changed,status.peak)
  record.differences.push({name,...status})
  await p.screenshot({path:join(folder,name+'.png')})
  assert.ok(status.changed>=minimum,name)
  assert.equal(status.head,head);assert.equal(status.cabin,cabin)
  assert.equal(status.beams,head?2:1)
  assert.ok(status.activeCars.every(b=>b===+cabin))
  assert.ok(status.adjacent.every(b=>b===1))
}
try{
  await mkdir(folder,{recursive:true})
  record.startup=await run.go('view=platform&freeze')
  record.device=await run.info()
  await click('moon')
  await p.waitForFunction(()=>game.stage.night===1)
  await compare('01-lit',true,true,0)
  await p.keyboard.press('l')
  await compare('02-no-headlight',false,true,30)
  await p.keyboard.press('i')
  await compare('03-off',false,false,500)
  await click('headlights')
  await compare('04-headlight',true,false,30)
  await click('interior')
  await compare('05-lit',true,true,500)
  await p.evaluate(()=>{
    const {rail:r}=game
    const t=r.active
    t.v=0;t.hold=0
    r.throttle(0)
    if(r.reverse())throw Error('Stopped reversal failed')
  })
  await compare('06-red-markers',true,true,30)
  await p.evaluate(()=>game.camera.ride('window',1))
  await compare('07-seat-light',true,true,0)
  await click('interior')
  await compare('08-seat-dark',true,false,3000)
  await p.evaluate(()=>{
    const {rail:r,camera:c}=game
    c.preset('station',true,true)
    for(const [id,dir] of [['A',-1],['B',1],['C',1]]){
      const e=r.place(id,'EMU3000',dir,r.trains.has(id),true)
      if(e)throw Error(e)
      r.active.s=r.active.route.stop.s
      r.throttle(120)
      r.active.v=120
    }
    r.selected='A';r.paused=false
  })
  for(const view of ['station','window','all']){
    if(view!=='station')await p.evaluate(view=>{
      if(view==='window')game.camera.ride('window',-1)
      else game.camera.preset(view,true,true)
    },view)
    await frames(p,24)
    const count=await p.evaluate(()=>{
      const {rail:r,stage:s,fleet}=game
      return {trains:[...r.trains.values()].map(q=>[q.route.id,q.v,q.s]),
        slots:s.motion.size,models:fleet.models.size,beams:s.uniform.uBeams.value,
        gl:s.renderer.getContext().getError()}
    })
    assert.deepEqual([count.slots,count.models,count.beams,count.gl],[36,3,3,0])
    const fps=await measure(p,180)
    console.log(view,fps)
    record.stress.push({view,count,fps})
    await p.screenshot({path:join(folder,'stress-'+view+'.png')})
  }
  assert.deepEqual(run.errors,[])
}finally{
  await save(join(folder,'lights.json'),{...record,warnings:run.warnings,errors:run.errors})
  await run.browser.close()
}
