import { openBrowser,frames,save } from './browser.mjs'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const dir=process.argv[2]||'.work/studio'
await mkdir(dir,{recursive:true})
const r=await openBrowser(1366,768),p=r.page
const actions=[],profiles=[],table=[]
const select=async(attr,value)=>p.locator('[data-'+attr+'="'+value+'"]').first().click()
const snap=async name=>{await frames(p);await p.screenshot({path:join(dir,name+'.jpg'),quality:92})}
const losses=[]
p.on('console',m=>{if(m.text().includes('Context Lost'))losses.push(m.text())})
const gl=async()=>{
  const state=await p.evaluate(()=>{
    const {studio:u,stage:s,plan,rail:r,camera:c}=game
    const gl=s.renderer.getContext()
    return {minute:u.minute,night:s.night,lights:s.uniform.uLamp.value,beam:s.uniform.uBeams.value,view:c.lensName,
      profile:plan.profile,size:[gl.drawingBufferWidth,gl.drawingBufferHeight],samples:s.renderTarget.samples,
      fps:+plan.fps.toFixed(1),near:s.nearTarget.width,far:s.farTarget.width,stats:s.sceneStats,
      focus:s.focusDistance,aperture:s.lensAperture,cap:plan.limit,rail:r.time,
      gl:gl.getError(),lost:gl.isContextLost()}
  })
  assert.equal(state.lost,false);assert.equal(state.gl,0)
  return state
}
const settle=async()=>{await p.waitForFunction(()=>!game.camera.transition);await frames(p,6)}
try{
  p.setDefaultTimeout(12500);p.setDefaultNavigationTimeout(50000)
  const start=await r.go('settings=clock&freeze')
  const info=await r.info()
  for(const [phase,m] of Object.entries({sunrise:330,daytime:720,sunset:1080,twilight:1125,midnight:1260})){
    await select('phase',phase)
    await p.waitForFunction(()=>Math.abs(game.stage.night-game.studio.light().night)<.001)
    await p.waitForTimeout(600)
    const sample=await gl();assert.equal(sample.minute,m)
    table.push({phase,...sample})
    await snap(phase)
    console.log(phase,sample.minute,sample.night)
  }
  await select('lamp','offLamp');await p.waitForFunction(()=>game.stage.uniform.uLamp.value===0)
  assert((await gl()).beam>0)
  await snap('street-lights-off')
  await select('lamp','onLamp');await p.waitForFunction(()=>game.stage.uniform.uLamp.value===1)
  await p.locator('.schedule summary').click()
  await p.locator('[data-tune=dawn]').fill('06:20')
  await p.locator('[data-tune=set]').fill('17:45')
  await select('phase','sunrise')
  assert.equal((await gl()).minute,380)
  await select('phase','twilight')
  assert.equal((await gl()).minute,1110)
  await p.locator('[data-tune=noon]').fill('12:40')
  await p.locator('[data-tune=dusk]').fill('18:10')
  await p.locator('[data-tune=nightAt]').fill('20:50')
  await snap('custom-schedule')
  for(const [k,v] of Object.entries({sunrise:380,daytime:760,sunset:1065,twilight:1090,midnight:1250})){
    await select('phase',k)
    assert.equal((await gl()).minute,v)
  }
  await p.locator('#control-ceiling').fill('62')
  await p.waitForFunction(()=>Math.abs(game.stage.uniform.uCeiling.value.x-.62)<.001)
  await snap('ceiling')
  await p.locator('#roomTime').fill('13:35')
  assert.equal((await gl()).minute,815)
  await p.locator('#control-brightness').fill('68')
  await p.locator('#control-warmth').fill('-25')
  await p.locator('#control-volume').fill('55')
  const room=()=>p.evaluate(()=>{const s=game.studio;return [s.brightness,s.warmth,s.volume,s.dawn,s.noon,s.set,s.at('twilight'),s.nightAt,s.ceiling,s.lights,s.flow,s.speed]})
  const saved=[68,-25,55,380,760,1065,1090,1250,62,'onLamp',false,360]
  for(const rate of [1,60,120,240,360]){
    await select('speed',rate)
    assert.deepEqual((await room()).slice(-2),[true,rate])
    assert.equal((await gl()).minute,815)
  }
  await select('flow',0)
  assert.deepEqual(await room(),saved)
  actions.push('room and schedule')
  await select('room-tab','display')
  await select('do','pause')
  for(const quality of ['eco','balanced','high','balanced','eco','autoQuality']){
    await select('quality',quality)
    await frames(p,6)
    const before=await gl()
    await p.waitForTimeout(2250)
    const state=await gl()
    assert(state.rail>before.rail)
    if(quality!=='autoQuality')assert.equal(state.profile,quality)
    assert.equal(state.far,{eco:1024,balanced:2048,high:4096}[state.profile])
    profiles.push({quality,...state})
    await snap('graphics-'+quality)
    console.log(quality,state.profile,state.size,state.stats,state.fps)
  }
  for(const cap of [24,30,60]){
    await select('cap',cap)
    await p.waitForTimeout(2300)
    const state=await gl()
    assert.equal(state.cap,cap)
    assert(state.fps<=cap+2)
    profiles.push({cap,...state})
  }
  await select('do','pause')
  await select('room-tab','depth')
  await p.selectOption('#lensView','platform')
  await settle()
  await select('strength',0)
  assert.equal((await gl()).aperture,0)
  await snap('sharp')
  await select('strength',180)
  assert((await gl()).aperture>4)
  await snap('shallow')
  await select('room','meter')
  await p.mouse.click(488,348)
  await p.waitForFunction(()=>!!game.studio.scenes.platform?.focus)
  const focus=(await gl()).focus
  assert(focus>1&&focus<10000)
  await snap('tap-focus')
  await p.selectOption('#lensView','station')
  await settle()
  assert(Math.abs((await gl()).aperture-.9)<1e-6)
  await select('scope','allViews');await select('strength',50)
  assert(Math.abs((await gl()).aperture-.45)<1e-6)
  await p.selectOption('#lensView','platform');await settle()
  assert.equal((await gl()).focus,focus)
  assert((await gl()).aperture>4)
  await select('scope','focusHere');await select('lang',1)
  await snap('depth-en')
  actions.push('custom, defaults, meter and language')
  await r.go('settings=depth&freeze&view=platform')
  assert.equal((await gl()).focus,focus)
  assert.deepEqual(await room(),saved)
  await select('scope','allViews')
  assert(await p.locator('[data-local-note]').isVisible())
  await select('scope','focusHere')
  await p.selectOption('#lensView','street');await settle()
  await select('strength',0);assert.equal((await gl()).aperture,0)
  assert.equal(await p.locator('[data-lens]').count(),2)
  await select('lens','platform');await settle()
  assert.equal((await gl()).focus,focus)
  await select('reset-lens','street')
  assert.equal(await p.locator('[data-lens]').count(),1)
  assert.equal((await gl()).focus,focus)
  await select('room','autoFocus');assert.equal((await gl()).focus,166)
  await select('room','resetLens');assert.equal((await gl()).aperture,2.35*.5)
  actions.push('reload and reset')
  assert.deepEqual(losses,[]);assert.deepEqual(r.errors,[])
  await save(join(dir,'studio.json'),{start,info,actions,table,profiles,focus,warnings:r.warnings})
}finally{
  await save(join(dir,'trace.json'),{actions,table,profiles,errors:r.errors,warnings:r.warnings,losses})
  await r.browser.close()
}
