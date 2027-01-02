// Exercise the playable Thai room, its 2D fallback and the cut list from one build.
import {openBrowser,frames,save} from './browser.mjs'
import {mkdir,readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/08/room.ts'
import {opening} from '../src/core/opening.ts'
import {Bill} from '../src/core/bill.ts'
import {languages} from '../src/i18n/index.ts'
import plan from '../src/rooms/08/plan.generated.json' with {type:'json'}

import {cutCSV,profileCSV,feederCSV} from '../src/rooms/08/schedule.ts'
import {departures} from '../src/rooms/08/experience.ts'
import {a,b as east} from '../src/rooms/08/tracks.ts'

function clearances(){
  const {stage:s,rail:r}=game
  let checked=0
  const near={},bad=[],seen=new Set()
  s.scene.updateMatrixWorld()
  // Tests a world-space box against the closest part of each route. Long
  // structures and spans are sampled along the track as well as at centre.
  const samples=r.layout.circuits.map(c=>{
    const cells=new Map()
    for(let u=0;u<c.path.length;u+=2){
      const q=c.path.at(u),key=Math.floor(q.x/64)*1000+Math.floor(q.z/64)
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push(q)
    }
    return cells
  })
  for(const root of [s.fixed,s.sceneryLids,s.sceneryMotion])root.traverse(node=>{
    if(!node.isInstancedMesh||seen.has(node))return
    seen.add(node)
    const g=node.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    const box=g.boundingBox.clone(),m=node.matrixWorld.clone()
    for(let i=0;i<node.count;i++){
      const part=s.catalog.items[g.attributes.iTag.getX(i)-1]
      if(!part||part.moving||['SL-300F','mk-joint','mk-feed'].includes(part.sku))continue
      node.getMatrixAt(i,m);m.premultiply(node.matrixWorld)
      box.copy(g.boundingBox).applyMatrix4(m)
      const {min:a,max:b}=box
      if(b.y<.35||a.y>133)continue
      checked++
      let d=24
      for(let x=Math.floor((a.x-24)/64);x<=Math.floor((b.x+24)/64);x++)
        for(let z=Math.floor((a.z-24)/64);z<=Math.floor((b.z+24)/64);z++)
          for(const line of samples)for(const p of line.get(x*1000+z)??[]){
            if(b.y<p.y+.35||a.y>p.y+33)continue
            d=Math.min(d,Math.hypot(Math.max(0,a.x-p.x,p.x-b.x),Math.max(0,a.z-p.z,p.z-b.z)))
          }
      if(d>=24)continue
      const row=[part.key,+d.toFixed(3),node.name,...[a.x,a.y,a.z,b.x,b.y,b.z].map(v=>+v.toFixed(2))]
      if(!near[part.sku]||d<near[part.sku][1])near[part.sku]=row
      const straight=part.sku==='mk-station'||part.sku==='mk-span'||part.sku==='mk-crate'
      const limit=straight?(part.sku==='mk-span'&&b.y<1.1?8:11.05):14.5
      if(d<limit)bad.push(row)
    }
  })
  return {checked,near,bad}
}
const base=process.env.URL||'dist/index.html'
const origin=base.endsWith('html')?pathToFileURL(resolve(base)).href:base
const dir=process.argv[2]||'.work/room08/check'
await mkdir(dir,{recursive:true})
const b=await openBrowser(1440,900,base,{hasTouch:true}),p=b.page
p.setDefaultTimeout(10500)
const report={checks:[],shots:[]}
const check=text=>{report.checks.push(text);console.log('✓',text)}
const shot=async name=>{
  await frames(p,4)
  await p.screenshot({path:dir+'/'+name+'.jpg',quality:88})
  report.shots.push(name)
}
const pose=()=>p.evaluate(()=>{
  const {stage:s,camera:c}=game
  return {eye:s.camera.position.toArray(),aim:s.aim.toArray(),fov:s.camera.fov,
    range:s.aim.distanceTo(s.camera.position),view:c.view,mode:c.mode,look:c.look}
})
const atView=async v=>p.waitForFunction(v=>game.camera.view===v&&!game.camera.transition,v)
const click=sel=>p.locator(sel+':visible').first().click()
const market=key=>click('[data-market="'+key+'"]')
const ticket=()=>p.evaluate(()=>{
  const {camera:c,rail:r}=game
  return [c.displayMinute,r.active.stock.id,r.selected,r.active.chosenCar,c.mode,c.atDesk]
})
const advance=async seconds=>{
  await p.evaluate(seconds=>{
    const {rail:r,camera:c,delta:w,stage:s}=game
    r.paused=false
    for(let i=0;i<seconds*10;i++){
      r.tick(.1)
      w.update(.1)
    }
    r.paused=true
    c.update(.02);c.illuminate(true)
    s.pausedFrame.invalidate()
  },seconds)
  await frames(p,4)
}
// Measure the moving cab in its own coordinates. The floor and frame used
// to show through the yellow panel on alternate frames beside the coupler.
async function checkNose(){
  const {stage,rail,fleet}=game,source=stage.renderer.domElement
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
  canvas.width=source.width;canvas.height=source.height
  const {body}=fleet.models.get('A').parts[0]
  const front=rail.active.stock.vehicles[0].length/2-2.91
  function paint(y,z){
    const point=body.localToWorld(body.position.clone().set(front,y,z)).project(stage.camera)
    const [r,,b]=ctx.getImageData((1+point.x)*canvas.width/2,(1-point.y)*canvas.height/2,1,1).data
    return r-b
  }
  const misses=[]
  for(let i=0;i<40;i++){
    rail.paused=false;rail.tick(.1);rail.paused=true
    stage.pausedFrame.invalidate()
    // The eco limiter can skip a callback. Only read a freshly rendered frame.
    const serial=stage.draws
    do{await new Promise(requestAnimationFrame)}while(stage.draws===serial)
    ctx.drawImage(source,0,0)
    for(const z of [-5.68,-3.55,3.55,5.68]){
      const reference=paint(10.15,z)
      for(const y of [7.77,8.33]){
        const signal=paint(y,z)
        if(reference<36||signal<reference*.45)misses.push({i,y,z,signal,reference})
      }
    }
  }
  return misses
}
const phone=async()=>{
  const cdp=await p.context().newCDPSession(p)
  const touch=(type,xy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:xy.map(([x,y],i)=>({x,y,id:i+1}))})
  async function drag(from,to){
    await touch('touchStart',from)
    for(let t=1;t<=10;t++)await touch('touchMove',from.map((pt,i)=>pt.map((x,j)=>x+(to[i][j]-x)*t/10)))
    await touch('touchEnd',[])
    await frames(p,4)
  }
  try{
    const start=await pose()
    await drag([[215,170],[625,170]],[[331,170],[515,170]])
    const far=await pose()
    assert.ok(far.range>start.range*1.4)
    await drag([[331,170],[515,170]],[[410,194],[594,194]])
    assert.notDeepEqual((await pose()).aim,far.aim)
    await p.keyboard.press('v')
    await p.waitForFunction(()=>game.camera.mode==='window'&&!game.camera.transition)
    const seat=await pose()
    for(let i=0;i<6;i++)await drag([[115,170]],[[700,170]])
    assert.ok(Math.abs((await pose()).look-seat.look)>4*Math.PI)
    await drag([[340,170],[480,170]],[[220,170],[619,170]])
    assert.ok((await pose()).fov<seat.fov)
  }finally{await cdp.detach()}
}

try{
  report.start=await b.go('room=08&quality=high&freeze=1&lang=zh-TW&time=14:05')
  report.device=await b.info()
  await atView('romhub')
  await shot('station')
  const folded=()=>p.locator('.marketStatus output').innerText()
  assert.notEqual(await folded(),'27 / 27')
  await market('lock')
  await p.waitForFunction(()=>document.querySelector('.marketStatus output').textContent==='27 / 27')
  await frames(p,4)
  const cs=report.clearance=await p.evaluate(clearances)
  assert.ok(cs.checked>60000)
  assert.deepEqual(cs.bad,[])
  await market('lock')
  await frames(p,5)
  assert.notEqual(await folded(),'27 / 27')
  check('Both tracks, bridge walks, platforms, rolled awnings, stowed carts and foliage have clearance')
  const records=opening(plan.items)
  const live=await p.evaluate(()=>game.bill.records.map(({key,sku,qty,pos})=>[key,sku,qty,pos]))
  assert.equal(live.length,records.length)
  for(const [i,[key,sku,qty,pos]] of live.entries()){
    const part=records[i]
    assert.equal(key,part.key)
    assert.equal(sku,part.sku)
    assert.ok(Math.abs(qty-part.qty)<.0001)
    if(!part.moving)assert.ok(pos.every((x,j)=>Math.abs(x-part.pos[j])<.02),key)
  }
  check('The launch plan has the same anchors and material quantities as the 3D layout')
  await p.evaluate(()=>{game.ui.open('parts');game.ui.parts.openAt('mk-feed')})
  await p.waitForSelector('[data-mark=one]')
  assert.equal(await p.evaluate(()=>game.ui.parts.current.locations.length),6)
  for(const mode of ['one','off','all']){
    await click('[data-mark='+mode+']')
    assert.equal(await p.evaluate(()=>game.ui.parts.locator.marks),mode)
  }
  const pins=[]
  for(let i=0;i<6;i++){
    pins.push(await p.evaluate(()=>game.ui.parts.item.key))
    if(i===1)await shot('plug')
    if(i<5)await click('[data-do=next]')
  }
  assert.equal(new Set(pins).size,6)
  const csv=p.waitForEvent('download')
  await click('[data-do=download]')
  const download=await csv
  assert.match(download.suggestedFilename(),/^N-08-.*\.csv$/)
  const content=await readFile(await download.path(),'utf8')
  const offline=new Bill(room.products,records).csv(0)
  assert.ok(content===offline,'Live CSV differs from opening inventory')
  await download.saveAs(dir+'/N-08-zh-TW.csv')
  async function checkFile(action,kind,content){
    const event=p.waitForEvent('download')
    await click('[data-do='+action+']')
    const file=await event
    assert.equal(file.suggestedFilename(),'N-08-'+kind+'-zh-TW.csv')
    assert.equal(await readFile(await file.path(),'utf8'),content)
  }
  await checkFile('marketFeeds','feeders',feederCSV(0))
  await p.evaluate(()=>game.ui.parts.openAt('SL-300F'))
  await checkFile('marketGrade','profile',profileCSV(0))
  const table=p.waitForEvent('download')
  await click('[data-do=cuts]')
  const file=await table
  assert.equal(file.suggestedFilename(),'N-08-PECO-SL-300F-zh-TW.csv')
  assert.equal(await readFile(await file.path(),'utf8'),cutCSV(0))
  check('Feeder pins and all mark modes. Live inventory, feeder, cut and profile exports match offline data')
  await p.evaluate(()=>game.ui.parts.openAt('mk-stall'))
  assert.equal(await p.evaluate(()=>game.ui.parts.current.used),54)
  await p.evaluate(()=>game.ui.parts.visit(53,'above'))
  await atView('parts-top')
  assert.equal(await p.evaluate(()=>game.ui.parts.item.key),'MK-S27R')
  await shot('last-stall')
  await p.evaluate(()=>game.ui.parts.openAt('mk-launch'))
  await click('[data-frame=solo]')
  await atView('inspect')
  const ferryPos=await pose()
  await advance(12)
  const mid=await pose()
  assert.ok(mid.aim[0]-ferryPos.aim[0]>65)
  assert.ok(await p.evaluate(()=>Math.abs(game.stage.aim.x-game.ui.parts.item.pos[0])<.1))
  await shot('launch')
  check('Last of 54 stalls and live tracking of the moving ferry')
  await p.evaluate(()=>{game.ui.open('');game.camera.preset('romhub',true)})
  await p.mouse.move(642,312)
  const start=await pose()
  await p.mouse.wheel(0,2431)
  await p.waitForFunction(r=>game.stage.camera.position.distanceTo(game.stage.aim)>r*1.7,start.range)
  const away=await pose()
  await p.mouse.down({button:'right'});await p.mouse.move(781,364,{steps:7});await p.mouse.up({button:'right'})
  const pan=await pose()
  assert.notDeepEqual(pan.aim,away.aim)
  await p.mouse.down();await p.mouse.move(523,276,{steps:8});await p.mouse.up()
  assert.notDeepEqual((await pose()).eye,pan.eye)
  await p.keyboard.press('5')
  await atView('all')
  await shot('table')
  await p.keyboard.press('6')
  await atView('top')
  const top=await pose()
  await p.keyboard.down('Minus')
  try{await p.waitForFunction(r=>game.stage.camera.position.distanceTo(game.stage.aim)>r+104,top.range)}
  finally{await p.keyboard.up('Minus')}
  report.range=[start.range,away.range,top.range,(await pose()).range]
  await p.evaluate(()=>game.camera.preset('service',true))
  assert.ok(await p.evaluate(()=>game.stage.below))
  await shot('cables')
  await p.keyboard.press('1')
  await atView('romhub')
  assert.equal(await p.evaluate(()=>game.stage.below),false)
  check('Wheel zoom, two mouse buttons, overhead keyboard pullback and under-table view')
  for(const j of room.journeys){
    await click('#marketDock [data-do=journeys]')
    await click('[data-trip="'+j.id+'"]')
    await p.waitForFunction(q=>game.rail.selected===q.line&&game.rail.active.stock.id===q.stock,
      {line:j.line,stock:j.starts[0].stock})
    await p.evaluate(()=>game.rail.paused=true)
    await frames(p,5)
    const tk=await ticket()
    assert.equal(tk[4],['window','cab'].includes(j.view)?j.view:'orbit',j.id)
    if(j.car!==undefined)assert.equal(tk[3],j.car)
    if(j.desk)assert.equal(tk[5],true)
    assert.ok(Math.abs(tk[0]-departures[j.id])<3,j.id+' departure '+tk[0])
    if(j.id==='umbrella'){
      const start=await pose()
      await advance(2)
      const misses=await p.evaluate(checkNose)
      assert.deepEqual(misses.slice(0,4),[],'Paint lost beside the coupler '+JSON.stringify(misses[0]))
      check('Yellow cab paint covers the floor and frame at both sides of the coupler for 40 moving frames')
      assert.ok((await pose()).eye[0]>start.eye[0]+100)
      assert.ok(await p.evaluate(()=>game.rail.active.v<=16))
      await shot('train')
      await advance(21)
      await atView('folds')
      await advance(17)
      assert.equal(await folded(),'0 / 27')
    }
    await shot(j.id)
    await click('#marketDock [data-do=return]')
    await atView('romhub')
    assert.equal((await ticket())[1],'NKF')
    assert.equal((await ticket())[0],845)
    assert.equal(await p.evaluate(()=>game.rail.paused),true)
  }
  check('Nine journeys with timed light, cab and window seats, tracking, roll-up and reopening')
  await click('[data-do=collection]')
  await click('[data-entry="803"]')
  await shot('album')
  await click('[data-entry="806"]')
  await click('[data-place="A"]')
  assert.equal(await p.evaluate(()=>game.rail.active.requested),0)
  await advance(3)
  assert.equal(await p.evaluate(()=>game.rail.active.v),0)
  await click('[data-place="A"]')
  await p.waitForFunction(()=>game.rail.active.stock.id==='PLA')
  assert.equal(await p.evaluate(()=>game.bill.rows.get('mk-tide').used),3)
  await click('[data-do=collection]')
  await click('[data-entry="804"]')
  await click('[data-board="B"]')
  await p.waitForFunction(()=>game.rail.selected==='B'&&game.camera.mode==='window')
  assert.equal((await ticket())[3],0)
  await shot('board')
  check('Album swap to the blue weekend special and boarding the opposite bank')
  await p.setViewportSize({width:844,height:390})
  await b.go('room=08&quality=eco&lang=zh-TW&freeze')
  await phone()
  check('Two-finger pan and pinch, then two complete turns inside the saloon')
  await p.keyboard.press('1')
  await atView('romhub')
  await p.evaluate(()=>game.rail.paused=true)
  const original=await p.evaluate(()=>[...game.rail.trains.values()].map(t=>[t.s,t.v,t.requested]))
  await market('walk')
  await p.locator('#footpath input').fill('215')
  await shot('walk')
  await click('[data-foot=return]')
  assert.deepEqual(await p.evaluate(()=>[...game.rail.trains.values()].map(t=>[t.s,t.v,t.requested])),original)
  for(const [dest,where] of [['B',east.pier],['A',a.pier]]){
    await market('boat')
    await p.locator('#footpath input').fill('500')
    await shot('ferry-'+dest)
    await p.locator('#footpath input').fill('997')
    await click('[data-foot=board]')
    await p.waitForFunction(key=>game.rail.selected===key&&game.camera.mode==='window',dest)
    assert.ok(await p.evaluate(s=>Math.abs(game.rail.active.s-s)<1,where))
    await p.evaluate(()=>game.rail.paused=true)
  }
  check('Leaving a walk restores both trains. Ferry transfer boards the correct one in both directions')
  await market('ride')
  await p.waitForSelector('#marketDock [data-do=return]')
  await p.evaluate(()=>game.rail.paused=true)
  report.display=[]
  for(const [width,height] of [[844,390],[667,375],[568,320],[1024,768],[1440,900]]){
    await p.setViewportSize({width,height})
    await frames(p,5)
    await shot('travel-'+width)
    const issues=await p.evaluate(count=>{
      const errors=[]
      for(let i=0;i<count;i++){
        game.ui.language(i);game.delta.update(0)
        const menu=document.querySelector('#marketDock')
        for(const node of menu.querySelectorAll('button,.marketRow,.marketStatus')){
          const r=node.getBoundingClientRect()
          if(r.width===0||r.height===0||r.x<0||r.right>innerWidth+1||r.y<0||r.bottom>innerHeight||node.scrollWidth>node.clientWidth+2)
            errors.push([i,node.className||node.innerText,r.x,r.y,r.right,r.bottom,node.clientWidth,node.scrollWidth])
        }
      }
      game.ui.language(0);game.delta.update(0)
      return errors
    },languages.length)
    if(issues.length)report.display.push({width,height,issues})
  }
  assert.deepEqual(report.display,[])
  await p.evaluate(()=>{game.ui.settings.tab='clock';game.ui.open('settings')})
  await frames(p,4)
  assert.ok(await p.evaluate(()=>game.camera.sceneMinute===undefined))
  check('Phone, tablet and desktop controls in ten languages and release of the studio clock')
  await p.evaluate(()=>{
    const {ui,rail}=game
    ui.open('')
    rail.trains.get('B').v=0
    rail.remove('B')
    ui.syncTrains()
  })
  await market('boat')
  await p.waitForSelector('#footpath')
  assert.equal(await p.locator('#footpath [data-foot=board]').isVisible(),false)
  await click('[data-foot=return]')
  await p.waitForFunction(()=>!game.delta.outing)
  assert.deepEqual(await p.evaluate(()=>[...game.rail.trains.keys()]),['A'])
  check('A ferry may cross with no train on the other bank and the board action stays hidden')
  await b.go('journey=fruitride&quality=eco&lang=en&freeze&time=09:23')
  assert.equal((await ticket())[0],563)
  await click('#marketDock [data-do=return]')
  await atView('romhub')
  await b.go('walk=ferry&time=21:00&quality=eco&lang=ja')
  await p.waitForSelector('#footpath')
  assert.equal((await ticket())[0],1260)
  await click('[data-foot=return]')
  await p.waitForFunction(()=>!game.delta.outing)
  await p.goto(origin+'?guide&part=mk-stall&lang=ja')
  await p.waitForFunction(()=>window.guide?.parts?.item)
  assert.deepEqual(await p.evaluate(()=>[!!window.game,guide.parts.sku,guide.parts.current.used]),[false,'mk-stall',54])
  await shot('guide')
  check('Shared trip and walk links honour the supplied clock and the paper guide opens without WebGL')
  assert.deepEqual(b.errors,[])
}finally{
  if(b.errors.length)report.errors=b.errors
  try{await shot('last')}catch{}
  await save(dir+'/result.json',report)
  await b.browser.close()
}
