// Offline smoke and integration tests. No server, host SDK or account needed.
// Set URL to use the dev server during iteration.
import {openBrowser,frames,save} from './browser.mjs'
import {mkdir,readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/05/room.ts'
import {academy,london} from '../src/rooms/05/tracks.ts'
import {cutCSV} from '../src/rooms/05/schedule.ts'
import {languages} from '../src/i18n/index.ts'
import plan from '../src/rooms/05/plan.generated.json' with {type:'json'}
import {opening} from '../src/core/opening.ts'

// Work on the actual batched meshes. The signed distance of this rounded
// rectangular centreline increases monotonically out from (0,-202.5).
// Checking the nearest and farthest points of each world-space box catches
// overhangs such as a semaphore arm that crosses the centre of the track.
// Rail fittings are intended to touch the train. This is a conservative
// screen of scenery instances, not a certificate for full-size construction.
function clearances(){
  const {stage:s}=game
  const failures=[],closest={}
  let checked=0
  const radii=game.rail.layout.circuits.map(c=>c.path.minR)
  const sign=(x,z)=>Math.hypot(Math.max(0,Math.abs(x)-1975),Math.max(0,Math.abs(z+202.5)-292.5))
  const min=(x0,z0,x1,z1)=>{
    const x=Math.max(x0,Math.min(x1,0)),z=Math.max(z0,Math.min(z1,-202.5))
    const inner=sign(x,z)
    const outer=sign(Math.max(Math.abs(x0),Math.abs(x1)),Math.max(Math.abs(z0+202.5),Math.abs(z1+202.5))-202.5)
    return Math.min(...radii.map(r=>Math.max(0,inner-r,r-outer)))
  }
  s.scene.updateMatrixWorld()
  for(const root of [s.fixed,s.sceneryMotion])root.traverse(o=>{
    if(!o.isInstancedMesh)return
    const {geometry:g}=o
    if(!g.boundingBox)g.computeBoundingBox()
    const box=g.boundingBox.clone(),matrix=o.matrixWorld.clone()
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld)
      box.copy(g.boundingBox).applyMatrix4(matrix)
      const {min:a,max:b}=box
      if(b.y<.21||a.y>30)continue
      const index=g.attributes.iTag.getX(i)-1,part=s.catalog.items[index]
      if(!part||['bc-joint','SL-300F','bc-feed'].includes(part.sku))continue
      checked++
      const d=min(a.x,a.z,b.x,b.z)
      if(d>18)continue
      const row=[part.key,Number(d.toFixed(3)),o.name,...[a.x,a.y,a.z,b.x,b.y,b.z].map(v=>Math.round(v*100)/100)]
      if(!closest[part.sku]||d<closest[part.sku][1])closest[part.sku]=row
      if(d<15)failures.push(row)
    }
  })
  return {checked,closest,failures}
}
const dir=process.argv[2]||'.work/room05/check'
const base=process.env.URL||'dist/index.html'
const origin=base.endsWith('html')?pathToFileURL(resolve(base)).href:base
const report={checks:[],screens:[],ticks:[]}
await mkdir(dir,{recursive:true})
const b=await openBrowser(1280,720,base,{hasTouch:true}),p=b.page
p.setDefaultTimeout(12000)
const check=label=>{report.checks.push(label);console.log('✓',label)}
const go=async args=>{await b.go(args);await p.waitForSelector('#bellDock');await frames(p,4)}
const shot=async name=>{
  await frames(p,4)
  await p.screenshot({path:dir+'/'+name+'.jpg',quality:92})
  report.screens.push(name)
  assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0,name)
  assert.deepEqual(b.errors,[])
}
const tap=name=>p.locator('[data-bell="'+name+'"]').first().tap()
const control=key=>p.locator('[data-do="'+key+'"]:visible').first()
const roofVisible=()=>p.evaluate(()=>{
  const s=game.stage,g=s.sceneryLids.getObjectByName('bc-shed')
  return !!(s.sceneryLids.visible&&g?.visible&&g.children.length&&!game.ground.state.roofOpen)
})
const switchLine=async route=>{
  await p.locator('#controller [data-train="'+route+'"]').tap()
  await p.waitForFunction(id=>game.rail.selected===id,route)
  await frames(p,3)
}
const state=()=>p.evaluate(()=>[game.rail.layout.id,game.rail.active.stock.id,game.camera.view,game.studio.minute,game.rail.paused])
const pose=()=>p.evaluate(()=>{
  const s=game.stage
  return {aim:s.aim.toArray(),eye:s.camera.position.toArray(),range:s.aim.distanceTo(s.camera.position),view:game.camera.view,fov:s.camera.fov}
})
async function touchCamera(){
  // Dispatch actual contacts through Chrome's input layer on the 844 × 390 viewport.
  const cdp=await p.context().newCDPSession(p)
  const touch=(type,xy)=>cdp.send('Input.dispatchTouchEvent',{
    type,touchPoints:xy.map(([x,y],id)=>({x,y,id:id+1}))
  })
  const drag=async(from,to)=>{
    await touch('touchStart',from)
    for(let t=1;t<=10;t++)await touch('touchMove',from.map((pt,i)=>pt.map((x,j)=>x+(to[i][j]-x)*t/10)))
    await touch('touchEnd',[])
    await frames(p,3)
  }
  try{
    const begin=await pose()
    await drag([[215,170],[625,170]],[[331,170],[515,170]])
    const far=await pose()
    assert.ok(far.range>begin.range*1.4)
    await drag([[331,170],[515,170]],[[410,194],[594,194]])
    assert.notDeepEqual((await pose()).aim,far.aim)
    await p.keyboard.press('v')
    await p.waitForFunction(()=>game.camera.mode==='window'&&!game.camera.transition)
    const yaw=()=>p.evaluate(()=>game.camera.look)
    const angle=await yaw()
    for(let i=0;i<6;i++)await drag([[115,170]],[[700,170]])
    assert.ok((await yaw())-angle>=4*Math.PI)
    const seat=await pose()
    await drag([[340,170],[480,170]],[[220,170],[619,170]])
    assert.ok((await pose()).fov<seat.fov)
  }finally{await cdp.detach()}
}
const start=async name=>{
  await p.evaluate(n=>{
    game.ui.journey(n)
    game.rail.paused=true
  },name)
  await frames(p,3)
}
async function until(leg,elapsed=0){
  const info=await p.evaluate(({leg,elapsed})=>{
    const {rail:r,london:q,camera:c,fleet}=game
    r.paused=false
    let frames=0
    for(;frames<3600;frames++){
      const story=q.story
      if(!story||story.leg===leg&&story.seconds>=elapsed-.0001)break
      r.tick(1/60);q.update(1/60)
    }
    r.paused=true;fleet.update(r);c.illuminate(true);c.update(0)
    c.stage.pausedFrame.invalidate()
    return {leg:q.story?.leg,s:r.active.s,hold:r.active.hold,time:r.time,view:c.view,side:c.side,directing:q.directing,minute:c.displayMinute}
  },{leg,elapsed:leg==='signal'?elapsed:-1})
  report.ticks.push(info)
  assert.equal(info.leg,leg,JSON.stringify(info))
  await frames(p,6)
  return info
}
async function change(id){
  await p.evaluate(room=>game.ui.changeRoom(room),id)
  await p.waitForFunction(id=>window.game?.ready&&game.rail.layout.id===id,id,{timeout:50000})
  await frames(p,3)
}
try{
  if(base.endsWith('html'))await p.context().setOffline(true)
  await go('room=05&quality=high&freeze=1&lang=zh-TW&time=14:05')
  report.environment=await b.info()
  const initial=await state()
  assert.deepEqual(initial.slice(0,3),['05','STAR','station'])
  assert.equal(await p.evaluate(()=>game.rail.active.s),london)
  const records=await p.evaluate(()=>game.stage.catalog.items.map(q=>q.key))
  assert.deepEqual(records,opening(plan.items).map(p=>p.key))
  assert.deepEqual(await p.evaluate(()=>[...game.rail.trains.values()].map(t=>[t.stock.id,t.dir])),[['STAR',1],['POST',-1]])
  assert.ok(await roofVisible())
  await shot('station')
  report.clearance=await p.evaluate(clearances)
  assert.ok(report.clearance.checked>10000)
  assert.deepEqual(report.clearance.failures,[])
  check('Both 30 × 30 mm rail corridors clear the scenery and moving exhibits')
  await tap('lift')
  await p.waitForFunction(()=>game.ground.state.roofOpen)
  assert.equal((await pose()).view,'roof')
  assert.equal(await roofVisible(),false)
  await shot('lifted')
  await tap('lift')
  await p.waitForFunction(()=>!game.ground.state.roofOpen)
  assert.ok(await roofVisible())
  check('Train shed lifts independently, installed and paper locations match')
  await tap('trips')
  await p.locator('#excursions [data-trip="meet"]').tap()
  await p.waitForFunction(()=>game.rail.selected==='B'&&game.camera.view==='meeting')
  const pass=await p.evaluate(()=>{
    const {rail:r,london,camera,fleet}=game
    r.paused=false
    while(r.time<2.71){r.tick(1/60);london.update(1/60)}
    r.paused=true;fleet.update(r);camera.update(0);game.stage.pausedFrame.invalidate()
    return [...r.trains.values()].map(t=>[t.s,t.v,t.dir])
  })
  assert.ok(Math.abs(pass[0][0]+285-(pass[1][0]-212))<9)
  assert.ok(pass[0][1]>0&&pass[1][1]>0&&pass[0][2]===-pass[1][2])
  await shot('meet')
  assert.equal(await p.evaluate(()=>game.stage.moving.getObjectByName('steam-plumes').count),50)
  await tap('meet')
  await p.waitForFunction(()=>game.rail.time<2&&game.rail.selected==='B')
  await p.evaluate(()=>{game.rail.paused=true})
  await tap('return')
  assert.deepEqual(await state(),initial)
  check('Both steam engines cross on the Thames bridge, replay and restore the original pair')
  await tap('star')
  await p.evaluate(()=>{game.rail.paused=true})
  assert.ok((await until('departure')).directing)
  await p.mouse.move(682,391)
  await p.mouse.wheel(0,665)
  await frames(p,10)
  assert.equal(await p.evaluate(()=>game.london.directing),false)
  const view=await pose()
  const free=await until('arches')
  assert.equal(free.view,view.view)
  await tap('direct')
  await p.waitForFunction(()=>game.london.directing&&game.camera.view==='arches')
  assert.equal((await until('wheel')).side,-1)
  await shot('wheel')
  const at=await until('signal',4.42)
  assert.ok(at.hold>2.9&&at.hold<3.35&&at.side===1&&at.view==='window')
  assert.equal(at.s,2498)
  const punched=await p.evaluate(()=>{
    const pane=document.querySelector('#starPane'),seal=pane.querySelector('i'),card=pane.querySelector('svg')
    return !pane.hidden&&pane.classList.contains('punched')&&card.style.left===seal.style.left&&
      Math.abs(parseFloat(card.style.top)-parseFloat(seal.style.top))<1&&Number(card.style.opacity)>.9
  })
  assert.ok(punched,'The perforation follows the reflection')
  await shot('signal')
  await p.keyboard.press('q')
  await p.waitForFunction(()=>game.camera.side===-1&&document.querySelector('#starPane').hidden)
  await tap('direct')
  await p.waitForFunction(()=>game.london.directing&&game.camera.side===1)
  await p.setViewportSize({width:844,height:390})
  await shot('phone-signal')
  await switchLine('B')
  assert.deepEqual(await p.evaluate(()=>[game.rail.active.stock.id,game.london.story.leg,game.london.directing,document.querySelector('#starPane').hidden]),['POST','signal',false,true])
  await p.keyboard.press('l')
  assert.deepEqual(await p.evaluate(()=>[...game.rail.trains.values()].map(t=>t.headlights)),[true,false])
  await tap('direct')
  await p.waitForFunction(()=>game.rail.selected==='A'&&game.london.directing&&!document.querySelector('#starPane').hidden)
  check('Switching to the mail coach keeps the other booked stop and lights independent')
  await until('constellation')
  await shot('tunnel')
  await until('arrival')
  const done=await until('arrived')
  assert.equal(done.s,academy)
  assert.equal(done.view,'cloister')
  assert.ok(done.hold>5.8)
  await shot('arrival')
  await tap('return')
  assert.deepEqual(await state(),initial)
  check('Manual view, guided return, seat change, projected ticket, platform call and original timetable')
  for(const [i,kind] of ['square','street','college'].entries()){
    await tap('walk')
    await tap(kind)
    await p.waitForFunction(()=>game.london.outing)
    for(const v of [.23,.88,1]){
      await p.evaluate(v=>{
        const o=game.london.outing
        o.playing=false;o.seek(v);o.render(0)
      },v)
      if(v===1||kind==='street'&&v===.23)await shot('walk-'+i+'-'+v)
    }
    await p.tap('[data-foot=return]')
    assert.equal(await p.evaluate(()=>!!game.london.outing),false)
    assert.deepEqual(await state(),initial)
  }
  check('Three walks through the square, under the viaduct and into the college')

  for(const [id,stock] of [['stoker','FINCH'],['mail','POST'],['riverseat','STAR']]){
    await start(id)
    assert.equal((await state())[1],stock)
    if(id==='mail'){
      assert.equal(await p.evaluate(()=>game.bill.rows.get('bc-mail').used),1)
      assert.ok(await p.evaluate(()=>game.camera.displayMinute>1000))
    }
    if(id==='stoker'){
      assert.equal(await p.evaluate(()=>game.bill.rows.get('bc-tank').used),1)
      assert.equal((await pose()).view,'cab')
    }
    await shot('journey-'+id)
    await tap('return')
    assert.deepEqual(await state(),initial)
  }
  const switches=()=>p.evaluate(()=>[game.rail.active.headlights,game.rail.active.interior])
  const before=await switches()
  for(const key of ['l','i'])await p.keyboard.press(key)
  assert.deepEqual(await switches(),before.map(v=>!v))
  for(const key of ['l','i'])await p.keyboard.press(key)
  await p.keyboard.press('j')
  await p.keyboard.press('v')
  await p.waitForFunction(()=>game.camera.mode==='window')
  await p.keyboard.press('e')
  await p.waitForFunction(()=>game.camera.side===1)
  await p.keyboard.press('q')
  await p.waitForFunction(()=>game.camera.side===-1)
  check('Three stock swaps, cab, both window seats, lighting and whistle shortcut')
  await p.setViewportSize({width:1280,height:720})
  await p.keyboard.press('1')
  await p.waitForFunction(()=>game.camera.view==='station'&&!game.camera.transition)
  await p.keyboard.press('f')
  await p.waitForFunction(()=>game.camera.mode==='follow'&&!game.ground.state.roofOpen)
  assert.ok(await roofVisible())
  await shot('under-shed')
  await p.mouse.move(630,340)
  await p.mouse.wheel(0,620)
  await p.waitForFunction(()=>game.camera.mode==='orbit'&&!game.camera.view)
  await p.evaluate(()=>{
    // Look back at the station from the outbound viaduct after leaving
    // follow mode. Previously the roof stayed hidden throughout the lap.
    const {camera:c,stage:s,rail:r,fleet}=game
    c.cancelMotion();r.active.s=2498;fleet.update(r)
    c.fov=31;s.camera.position.set(98,214,539);s.aim.set(-1250,0,517)
    s.pausedFrame.invalidate()
  })
  await shot('departed')
  assert.ok(await roofVisible())
  await p.evaluate(()=>{game.rail.active.s=610;game.fleet.update(game.rail)})
  check('Following a departing train and pulling back leave the glazed canopy in place')
  await p.keyboard.press('1')
  await p.waitForFunction(()=>game.camera.view==='station'&&!game.camera.transition&&!game.ground.state.roofOpen)
  const first=await pose()
  await p.mouse.move(642,312)
  await p.mouse.wheel(0,2431)
  await p.waitForFunction(r=>game.stage.camera.position.distanceTo(game.stage.aim)>r*1.7,first.range)
  const away=await pose()
  await p.mouse.down({button:'right'});await p.mouse.move(781,364,{steps:7});await p.mouse.up({button:'right'})
  const pan=await pose()
  assert.notDeepEqual(pan.aim,away.aim)
  await p.mouse.down();await p.mouse.move(523,276,{steps:8});await p.mouse.up()
  assert.notDeepEqual((await pose()).eye,pan.eye)
  await p.keyboard.press('5')
  await p.waitForFunction(()=>game.camera.view==='all'&&!game.camera.transition)
  await shot('all')
  await p.keyboard.press('6')
  await p.waitForFunction(()=>game.camera.view==='top'&&!game.camera.transition)
  const top=await pose()
  await p.keyboard.down('Minus')
  await p.waitForFunction(r=>game.stage.camera.position.distanceTo(game.stage.aim)>r+104,top.range)
  await p.keyboard.up('Minus')
  const far=await pose()
  report.camera=[first.range,away.range,top.range,far.range]
  await shot('top')
  check('Orbit, pan, overhead view and keyboard pullback')
  await p.evaluate(()=>{
    game.ui.open('parts')
    game.ui.parts.openAt('bc-goods')
  })
  await p.waitForSelector('[data-mark=one]')
  assert.equal(await p.evaluate(()=>game.ui.parts.current.used),13)
  for(const mode of ['one','off','all']){
    await p.locator('[data-mark='+mode+']').first().click()
    assert.equal(await p.evaluate(()=>game.ui.parts.locator.marks),mode)
  }
  await control('next').click()
  await p.waitForFunction(()=>game.ui.parts.index===1)
  await shot('goods')
  await p.evaluate(()=>game.ui.parts.openAt('SL-300F'))
  const event=p.waitForEvent('download')
  await control('cuts').click()
  const file=await event
  assert.match(file.suggestedFilename(),/PECO-SL-300F/)
  const text=await readFile(await file.path(),'utf8')
  assert.equal(text.replace(/^\uFEFF/,'').trim(),cutCSV(0).replace(/^\uFEFF/,'').trim())
  await p.evaluate(()=>game.ui.parts.browse('I5'))
  const field=p.locator('#areaSheet .areaField')
  await field.waitFor()
  assert.equal(await field.locator('[data-cell]').count(),50)
  for(const width of [1280,844,568]){
    await p.setViewportSize({width,height:width===1280?720:width===844?390:320})
    await frames(p,4)
    const area=await field.boundingBox(),full=await field.locator('[data-cell=I4]').boundingBox()
    const short=await field.locator('[data-cell=I5]').boundingBox()
    assert.ok(Math.abs(area.width/area.height-5000/2200)<.01)
    assert.ok(Math.abs(full.width-full.height)<.3)
    assert.ok(Math.abs(short.width*.4-short.height)<.3)
    assert.match(await p.locator('#areaSheet .areaHelp b').textContent(),/2000–2200 mm/)
  }
  await p.locator('#areaSheet [data-enlarge]').click()
  await frames(p,4)
  const box=await field.boundingBox(),image=await field.locator('img').boundingBox()
  assert.ok(Math.abs(box.y+box.height-image.y-image.height)<.41)
  await shot('front-edge')
  await p.click('[data-map-close]')
  await p.setViewportSize({width:1280,height:720})
  await p.evaluate(()=>game.ui.open(''))
  check('All / one / no markers, changing locations and the real exported PECO cut list')
  await start('timeball')
  const bookmark=await until('signal',2.8)
  await change('01')
  assert.equal(await p.locator('#starPane,#bellDock').count(),0)
  await change('05')
  await p.waitForFunction(()=>!!game.london.story)
  assert.equal(await p.evaluate(()=>game.london.story.leg),bookmark.leg)
  assert.equal(await p.evaluate(()=>game.rail.active.s),bookmark.s)
  assert.equal(await p.locator('#starPane').count(),1)
  await tap('return')
  assert.equal((await state())[1],'STAR')
  check('Room switching removes the ticket, then restores the same running trip')
  for(const [width,height] of [[1024,768],[844,390],[568,320]]){
    await p.setViewportSize({width,height})
    for(const [code] of languages){
      await p.selectOption('#roomLanguage',code)
      await frames(p,2)
      const problem=await p.evaluate(()=>{
        const el=document.querySelector('#bellDock'),r=el.getBoundingClientRect()
        const bad=[...el.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+2)
        return r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||bad.length>0
      })
      assert.equal(problem,false,width+' '+code)
    }
    await shot('menu-'+width)
  }
  await p.setViewportSize({width:390,height:844})
  await p.waitForSelector('#rotate[open]')
  await p.setViewportSize({width:844,height:390})
  await p.waitForSelector('#rotate[open]',{state:'hidden'})
  check('Landscape gate and ten interface languages')
  await go('room=05&quality=eco&lang=zh-TW')
  await p.evaluate(()=>{game.rail.active.s=945})
  await p.waitForFunction(()=>game.camera.mode==='follow')
  await p.mouse.move(472,233);await p.mouse.wheel(0,534)
  await p.waitForFunction(()=>game.camera.mode==='orbit')
  await p.evaluate(()=>{game.rail.active.s=1680})
  await frames(p,6)
  assert.equal((await pose()).view,'')
  assert.ok(await roofVisible())
  check('Opening follows the departing train once, without taking control back')
  await go('room=05&lang=zh-TW')
  await touchCamera()
  check('Two-finger table pan and zoom, two complete turns and pinch zoom from the window')
  await go('journey=star&quality=eco&lang=zh-TW')
  await p.waitForFunction(()=>game.rail.time>.5)
  assert.equal(await p.evaluate(()=>game.london.story.leg),'departure')
  await shot('eco')
  await start('return')
  await p.goto(origin+'?guide&room=05&part=bc-signal&lang=zh-TW')
  await p.waitForFunction(()=>window.guide?.parts?.item)
  assert.deepEqual(await p.evaluate(()=>[!!window.game,guide.parts.sku,guide.parts.current.used]),[false,'bc-signal',4])
  await p.screenshot({path:dir+'/paper.jpg',quality:91})
  await p.goto(origin+'?part=bc-pier&guide&lang=ja')
  await p.waitForFunction(()=>window.guide?.parts?.item)
  assert.deepEqual(await p.evaluate(()=>[guide.parts.sku,document.documentElement.lang]),['bc-pier','ja'])
  assert.equal(room.id,'05')
  check('Low-cost profile, direct trip, no-WebGL inspection and part-only links')
  assert.deepEqual(b.errors,[])
}catch(error){
  await p.screenshot({path:dir+'/failure.jpg',quality:94}).catch(()=>{})
  throw error
}finally{
  report.errors=b.errors;report.warnings=b.warnings.slice(0,3)
  await save(dir+'/report.json',report)
  await b.browser.close()
}
