// Exercise the assembled room, including the links between the renderer,
// journey controller, real Web Audio graph, paper guide and parts drawer.
import {openBrowser,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=process.argv[2]||'.work/room04/play'
await mkdir(dir,{recursive:true})
const b=await openBrowser(1280,720,process.env.URL||'dist/index.html'),p=b.page
p.setDefaultTimeout(28000)
const report={stages:[],checks:[],journeys:[],parts:[]}
function checkPaint(){
  const {stage:s,camera:c}=game
  const previous=c.view
  const {width,height}=s.renderer.domElement
  const pan=Math.round(width*.2)
  // Look square-on at each physical plane. Move the eye sideways by
  // exactly one fifth of a frame and match the same painted points.
  function photo(x,y,z,plane,span,time=0){
    const fov=360/Math.PI*Math.atan(.5*span/Math.abs(z-plane))
    c.example({id:'paint',eye:[x,y,z],target:[x,y,plane],fov,aperture:0},true)
    if(plane>1000)s.panorama(true)
    const image=s.photograph(time)
    return image.getContext('2d').getImageData(0,0,width,height).data
  }
  function compare(a,b,shift){
    let screen=0,world=0,count=0
    for(let y=30;y<height-30;y+=5)for(let x=35;x<width-35-shift;x+=5){
      for(let k=0;k<3;k++){
        const i=(x+y*width)*4+k
        screen+=Math.abs(a[i]-b[i])
        world+=Math.abs(a[i+shift*4]-b[i])
        count++
      }
    }
    return {screen:screen/count,world:world/count}
  }
  const output={}
  for(const [name,y,z,plane,span] of [
    ['wall',890,640,-1542,1010],['backdrop',208,120,-529,234],['surround',274,0,1335,396]
  ]){
    const offset=.5*pan*span/height*Math.sign(z-plane)
    output[name]=compare(photo(-offset,y,z,plane,span),photo(offset,y,z,plane,span),pan)
  }
  // Below the waterline in a permanently submerged channel, surface
  // waves must no longer draw animated stripes down the vertical cut.
  const edge=time=>photo(146,game.tide.y-11,925,750,17,time)
  const a=edge(0),pixel=4*(Math.floor(height/2)*width+Math.floor(width/2))
  output.cut={drift:compare(a,edge(3),0).screen,blue:a[pixel+2]-a[pixel]}
  c.preset(previous,true)
  s.pausedFrame.invalidate()
  return output
}
const shot=async key=>{
  await frames(p,5)
  await p.screenshot({path:dir+'/'+key+'.jpg',quality:93})
}
const tap=key=>p.locator('[data-sea="'+key+'"]').first().click({timeout:4600})
const step=async(s,must,seconds)=>{
  // Integrate with the same 60 Hz vehicle steps without waiting for the
  // wall clock. The browser paints actual frames after every checkpoint.
  const state=await p.evaluate(seconds=>{
    const {rail:r,coast,camera:c,stage}=game
    r.paused=false
    for(let u=0;u<seconds-1e-7;u+=.05){r.tick(Math.min(seconds-u,.05));coast.update(0)}
    r.paused=true;stage.pausedFrame.invalidate()
    const q=coast.here
    return {phase:q?.phase,view:c.view,s:r.active.s,v:r.active.v,loading:r.active.loading,dist:q?.pose?.x}
  },seconds)
  report.stages.push(state)
  assert.equal(state.phase,must,s+' '+JSON.stringify(state))
  assert.equal(!!state.loading,must!=='cross',s)
  await shot('car-'+s)
}
const go=async(args)=>{
  const timing=await b.go(args)
  assert.equal(await p.evaluate(()=>game.rail.layout.id),'04')
  return timing
}
const gl=async()=>{
  assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
  assert.deepEqual(b.errors,[])
}
const check=label=>{report.checks.push(label);console.log(label)}
try{
  report.timing=await go('room=04&freeze&lang=zh-TW&quality=high')
  report.gpu=await b.info()
  await shot('arrival')
  report.paint=await p.evaluate(checkPaint)
  for(const panel of ['wall','backdrop','surround']){
    const {world,screen}=report.paint[panel]
    // Lens shading changes slightly between the centre and the edges.
    assert.ok(world<5&&world*2<screen,panel+' '+JSON.stringify({world,screen}))
  }
  assert.ok(report.paint.cut.drift<.5&&report.paint.cut.blue>20,JSON.stringify(report.paint.cut))
  await gl();check('Fixed wall, backscene and passenger skies and a quiet tidal cross section')
  await p.evaluate(()=>game.ui.open('map'))
  await shot('map')
  assert.equal(await p.locator('.seaMap button').count(),5)
  await p.locator('.seaMap [data-view=beacon]').click()
  assert.equal(await p.evaluate(()=>game.camera.view),'beacon')
  await p.evaluate(()=>game.camera.preset('station',true))
  check('Live map landmarks and camera navigation')
  await tap('toggle');await tap('low')
  assert.equal(await p.evaluate(()=>game.tide.y),-44)
  await tap('view');await frames(p,30);await shot('ebb')
  await tap('toggle');await tap('high')
  assert.equal(await p.evaluate(()=>game.tide.y),-25)
  await shot('flood')
  await p.locator('#tideDock input').fill('37')
  assert.equal(await p.evaluate(()=>Math.round(game.tide.level*100)),37)
  await tap('auto');await tap('toggle')
  assert.equal(await p.evaluate(()=>game.tide.auto),true)
  check('Tide presets, range and automatic tide')
  const mine=await p.evaluate(()=>[game.rail.active.s,game.rail.paused,game.camera.view])
  await tap('shuttle')
  await step('road','load',0)
  await step('ramp','load',5.3)
  assert.equal(await p.locator('#reverse').isDisabled(),true)
  await step('ready','ready',4.4)
  await step('sea','cross',12.1)
  assert.equal(await p.evaluate(()=>game.camera.mode),'window')
  assert.equal(await p.locator('#reverse').isDisabled(),false)
  await tap('forward');await shot('forward')
  assert.ok(Math.cos(await p.evaluate(()=>game.camera.look))<.63)
  await tap('side')
  assert.ok(Math.cos(await p.evaluate(()=>game.camera.look))>.93)
  await tap('outside');await shot('alongside')
  assert.equal(await p.evaluate(()=>game.camera.mode),'follow')
  await step('exit','unload',16.3)
  await step('island','landed',10)
  await tap('shuttle');await step('again','load',0)
  await tap('return')
  assert.deepEqual(await p.evaluate(()=>[game.rail.active.s,game.rail.paused,game.camera.view]),mine)
  await gl();check('Drive aboard, cross, drive off, replay and restore')
  await tap('opening')
  await p.evaluate(()=>{
    const {rail:r}=game
    r.paused=true;r.active.s=657
  })
  await shot('opening')
  assert.deepEqual(await p.evaluate(()=>[game.rail.trains.size,game.rail.active.stock.id,game.bill.rows.get('781081').used]),[1,'DEICH27',1])
  await tap('return')
  for(const [id,code] of [['auto','BLAU'],['yellow','SYLT'],['watt','WATTIC'],['deich','SYLT']]){
    const info=await p.evaluate(id=>{
      const {ui,rail:r,bill}=game
      ui.journey(id);r.paused=true
      return [id,r.active.stock.id,r.active.chosenCar,bill.rows.get('fr-van')?.used??0]
    },id)
    report.journeys.push(info)
    assert.equal(info[1],code)
    if(id==='auto')assert.equal(info[3],2)
    await shot('trip-'+id)
    await p.evaluate(()=>game.ui.journey('return'))
  }
  await gl();check('Six timetables and change of rolling stock counts')
  await p.evaluate(()=>game.tide.seek('high'))
  const level=()=>p.evaluate(()=>[game.tide.y,game.bill.rows.get('water').locations[0].pos[1]])
  for(const sku of ['fr-light','fr-gull','fr-fest','fr-wind','fr-ramp','N33251','066952','24-818','20-132']){
    const state=await p.evaluate(sku=>{
      const {ui,rail:r,bill}=game
      r.paused=true
      ui.open('parts')
      ui.parts.openAt(sku)
      const row=bill.rows.get(sku)
      return {sku:ui.parts.sku,qty:row.used,count:row.locations.length,keys:new Set(row.locations.map(p=>p.key)).size}
    },sku)
    report.parts.push(state)
    assert.equal(state.sku,sku)
    assert.ok(state.count>0)
    assert.equal(state.keys,state.count)
    await p.evaluate(()=>game.ui.parts.locator.frame('overview',true))
    await shot('part-'+sku)
    assert.equal(await p.evaluate(()=>game.stage.inspection?.sku),sku)
    if(sku==='fr-gull'||sku==='fr-fest'||sku==='24-818'){
      if(sku==='24-818'){
        assert.equal(await p.evaluate(()=>game.stage.sceneryLids.visible),false)
        await p.evaluate(()=>game.ui.parts.move(1))
        assert.equal(await p.evaluate(()=>game.stage.inspection?.key),'F-A2')
      }
      await p.evaluate(()=>{
        const q=game.ui.parts.locator
        q.frame('above',true)
        q.setMarks('off')
      })
      await frames(p,3)
      assert.equal(await p.evaluate(()=>game.stage.selected),0)
      if(sku==='fr-gull')assert.deepEqual(await level(),[-25,-44])
      await p.evaluate(()=>{
        const q=game.ui.parts.locator
        q.setMarks('one')
        q.frame('inspect',true)
      })
      await shot('detail-'+sku)
      assert.equal(await p.evaluate(()=>game.stage.selected),1)
    }
    await p.evaluate(()=>game.ui.open(''))
    await frames(p,3)
    assert.equal(await p.evaluate(()=>!!game.stage.inspection),false)
    assert.deepEqual(await level(),[-25,-25])
  }
  await gl();check('Parts inventory and unique location keys')
  await p.evaluate(()=>{
    const {rail:r,camera:c,stage}=game
    r.paused=true;r.active.s=1642;c.preset('station',true)
    stage.pausedFrame.invalidate()
  })
  const canvas=p.locator('canvas').first()
  const rect=await canvas.boundingBox()
  assert.ok(rect)
  const distance=()=>p.evaluate(()=>game.stage.camera.position.distanceTo(game.stage.aim))
  const start=await distance()
  await p.mouse.move(613,340)
  await p.mouse.wheel(0,2600)
  await p.waitForTimeout(571)
  const pulled=await distance()
  assert.ok(pulled>start*1.7,'wheel pullback '+start+' -> '+pulled)
  await p.mouse.down({button:'right'})
  await p.mouse.move(748,265,{steps:9});await p.mouse.up({button:'right'})
  await p.mouse.down();await p.mouse.move(503,365,{steps:9});await p.mouse.up()
  await shot('pan-and-rotate')
  await p.keyboard.press('5');await p.waitForTimeout(1241)
  assert.equal(await p.evaluate(()=>game.camera.view),'all')
  await shot('all')
  await p.keyboard.press('6');await p.waitForTimeout(1241)
  assert.equal(await p.evaluate(()=>game.camera.view),'top')
  await shot('top')
  const top=await distance()
  await p.keyboard.down('Minus');await p.waitForTimeout(560);await p.keyboard.up('Minus')
  await p.waitForTimeout(314)
  const back=await distance()
  report.camera={start,pulled,top,back}
  assert.ok(back>top+100,'keyboard pullback '+top+' -> '+back)
  await shot('overhead-back')
  check('Orbit, pan, wide and overhead views and wheel and keyboard pullback')
  await p.evaluate(async()=>{
    const {camera:c,rail:r,sound}=game
    c.preset('station',true)
    r.paused=false
    await sound.set(true)
  })
  await p.waitForFunction(()=>game.sound.sea?.calls>0,null,{timeout:17035})
  const sample=()=>p.evaluate(()=>{
    const {analyser:a,master,events,sea,ctx}=game.sound
    const values=new Float32Array(a.fftSize);a.getFloatTimeDomainData(values)
    return {rms:Math.sqrt(values.reduce((s,x)=>s+x*x,0)/values.length),
      master:master.gain.value,sea:sea?.channels.length??0,horns:events.horns,state:ctx.state}
  })
  await p.keyboard.press('j');await p.waitForTimeout(184)
  const live=await sample()
  assert.equal(live.state,'running');assert.ok(live.rms>.0001)
  assert.equal(live.sea,3);assert.ok(live.horns>0)
  await p.evaluate(()=>game.rail.paused=true)
  await p.waitForTimeout(832)
  const paused=await sample();assert.ok(paused.master<.0001)
  await p.evaluate(()=>game.sound.set(false))
  const muted=await sample();assert.equal(muted.state,'suspended');assert.equal(muted.sea,0)
  report.audio={live,paused,muted}
  await p.evaluate(async()=>{
    const {sound,rail:r,stage}=game
    window.renderer=stage.renderer;window.playback=sound;r.paused=false
    await sound.set(true)
  })
  await p.waitForFunction(()=>!!game.sound.sea)
  await gl();check('Sea ambience, horn, pause and mute')
  for(const i of ['01','04']){
    await p.evaluate(id=>game.ui.changeRoom(id),i)
    await p.waitForFunction(id=>window.game?.ready&&game.rail.layout.id===id,i)
    assert.equal(await p.evaluate(()=>game.stage.renderer===renderer),true)
    if(i==='01')assert.equal(await p.evaluate(()=>!!playback.sea),false)
    else assert.equal(await p.locator('#tideDock').count(),1)
    await gl()
  }
  check('One WebGL context, no residual wave audio, clean re-entry')
  await go('journey=opening&freeze&lang=de&tide=low')
  assert.deepEqual(await p.evaluate(()=>[game.rail.active.stock.id,game.tide.y,game.rail.trains.size]),['DEICH27',-44,1])
  await tap('return')
  assert.equal(await p.evaluate(()=>game.rail.active.stock.id),'SYLT')
  await go('ride=WATTIC&car=4&lang=ja&tide=high&freeze')
  assert.deepEqual(await p.evaluate(()=>[game.rail.selected,game.camera.mode,game.rail.active.chosenCar,game.tide.y]),['B','window',3,-25])
  await shot('coach')
  await gl();check('Standalone opening and Intercity seat links')
  await go('room=04&quality=eco&lang=zh-TW')
  await p.evaluate(()=>{game.rail.active.s=2262})
  await p.waitForFunction(()=>game.camera.mode==='follow',null,{timeout:4200})
  await shot('auto-follow')
  await p.evaluate(()=>game.ui.journey('opening'))
  await p.mouse.move(571,283)
  await p.mouse.wheel(0,702)
  await frames(p,4)
  await p.evaluate(()=>{game.rail.active.s=801})
  await frames(p,5)
  assert.equal(await p.evaluate(()=>game.camera.mode),'orbit')
  await gl();check('Follow after the opening shot and respect manual camera input')
  await p.evaluate(()=>{
    game.ui.open('parts')
    game.ui.parts.browse('F2')
  })
  const field=p.locator('#areaSheet .areaField')
  await field.waitFor()
  assert.equal(await field.locator('[data-cell]').count(),30)
  for(const [width,height] of [[1280,720],[844,390],[568,320]]){
    await p.setViewportSize({width,height})
    await frames(p,3)
    const cell=await field.locator('[data-cell=F2]').boundingBox()
    assert.ok(cell&&Math.abs(cell.width-cell.height)<.5,'square cells at '+width)
    await shot('grid-'+width)
  }
  await p.locator('[data-enlarge]').first().click()
  const frame=await field.boundingBox()
  assert.ok(frame&&Math.abs(frame.width-2*frame.height)<1)
  await gl();check('Ten by three map grid and magnification')
}finally{
  report.errors=b.errors;report.warnings=b.warnings.slice(0,3)
  await save(dir+'/report.json',report)
  await b.browser.close()
}
