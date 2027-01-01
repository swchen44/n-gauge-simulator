// Offline and dev-server walkthrough of the western layout.
// Set URL to a local HTTP origin when iterating or build dist/index.html first.
import {openBrowser,frames,save} from './browser.mjs'
import {mkdir,readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/06/room.ts'
import {opening} from '../src/core/opening.ts'
import {Bill} from '../src/core/bill.ts'
import {languages} from '../src/i18n/index.ts'
import plan from '../src/rooms/06/plan.generated.json' with {type:'json'}

// Nearest distance from each instance box to the rounded rectangular
// centrelines. Sweep across both rays of the box to catch a thin object
// spanning a rail even if both of its ends fall outside the loading gauge.
function clearances(){
  const s=game.stage
  let checked=0
  const near={},bad=[]
  function distance(a,b,p){
    const ring=(x,z)=>Math.hypot(Math.max(0,x-1984-p),Math.max(0,z-248-p))
    const r0=ring(Math.max(0,a.x,-b.x),Math.max(0,a.z,-b.z))
    const r1=ring(Math.max(-a.x,b.x),Math.max(-a.z,b.z))
    return Math.max(0,r0-481,481-r1)
  }
  s.scene.updateMatrixWorld()
  const seen=new Set()
  for(const root of [s.fixed,s.sceneryLids,s.sceneryMotion])root.traverse(node=>{
    if(!node.isInstancedMesh||seen.has(node))return
    seen.add(node)
    const g=node.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    const box=g.boundingBox.clone(),m=node.matrixWorld.clone()
    for(let i=0;i<node.count;i++){
      node.getMatrixAt(i,m);m.premultiply(node.matrixWorld)
      box.copy(g.boundingBox).applyMatrix4(m)
      const {min:a,max:b}=box
      if(b.y<.35||a.y>36)continue
      const part=s.catalog.items[g.attributes.iTag.getX(i)-1]
      if(!part||part.moving||part.sku.startsWith('20-')||part.sku==='24-818')continue
      checked++
      const d=Math.min(distance(a,b,0),distance(a,b,62))
      if(d>24)continue
      const row=[part.key,+d.toFixed(3),...[a.x,a.y,a.z,b.x,b.y,b.z].map(v=>+v.toFixed(2))]
      if(!near[part.sku]||d<near[part.sku][1])near[part.sku]=row
      if(d<14)bad.push(row)
    }
  })
  return {checked,near,bad}
}

const base=process.env.URL||'dist/index.html'
const origin=base.endsWith('html')?pathToFileURL(resolve(base)).href:base
const dir=process.argv[2]||'.work/room06/check'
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
const ticket=()=>p.evaluate(()=>{
  const t=document.querySelector('.mesaTicket')
  return [game.camera.displayMinute,game.rail.active.stock.id,game.rail.selected,
    game.rail.active.chosenCar,game.camera.mode,t?.classList.contains('arrived')??false]
})
const time=async seconds=>{
  await p.evaluate(seconds=>{
    const {rail:r,camera:c,western:w,stage:s}=game
    r.paused=false
    r.tick(seconds-r.time)
    r.paused=true
    w.update();c.update(.02);c.illuminate(true)
    s.pausedFrame.invalidate()
  },seconds)
  await frames(p,3)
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
  report.start=await b.go('room=06&quality=high&freeze=1&lang=zh-TW&time=14:05')
  report.device=await b.info()
  await atView('depot')
  await shot('station')
  const cs=report.clearance=await p.evaluate(clearances)
  assert.ok(cs.checked>20000)
  assert.deepEqual(cs.bad,[])
  check('Static models near both curves, the platforms and the bridge clear a 14 mm half-width')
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
  const early=await p.evaluate(()=>{
    const {rail:r,stage:s}=game
    const dial=s.moving.children.find(n=>n.position.x===-278&&n.position.z===1113)
    const handle=s.moving.children.find(n=>n.position.x===-342&&n.position.z===1120)
    window.voltage=()=>[dial.rotation.y,handle.rotation.y]
    const early=window.voltage()
    r.reverse()
    return early
  })
  await frames(p)
  const back=await p.evaluate(()=>window.voltage())
  assert.equal(early[1],-back[1])
  await p.evaluate(()=>{game.rail.reverse();game.rail.throttle(40)})
  await time(5)
  const moving=await p.evaluate(()=>window.voltage())
  assert.ok(moving[0]<early[0])
  await p.evaluate(()=>{
    const {rail:r}=game
    r.active.v=0;r.active.s=r.active.route.stop.s;r.active.travelled=0
    r.active.hold=7;r.active.auto=true;r.time=0
  })
  check('The live and printed inventory agree and the physical SX dial and reverse lever follow the train')
  await click('#mesaDock [data-mesa=sunset]')
  await p.waitForSelector('.mesaTicket')
  await time(8)
  assert.deepEqual((await ticket()).map((v,i)=>i?v:Math.round(v)),[1043,'CHIEF','A',6,'window',false])
  await time(50)
  await shot('sundown')
  await time(147)
  const end=await ticket()
  assert.equal(Math.round(end[0]),1182)
  assert.equal(end[5],true)
  await shot('gallup')
  await click('#mesaDock [data-do=return]')
  assert.deepEqual(await p.evaluate(()=>[game.rail.paused,game.rail.time,game.camera.displayMinute]),[true,0,845])
  for(const j of room.journeys.slice(1)){
    await click('#mesaDock [data-do=journeys]')
    await click('[data-trip="'+j.id+'"]')
    await p.waitForFunction(q=>game.rail.selected===q.line&&game.rail.active.stock.id===q.stock,
      {line:j.line,stock:j.starts[0].stock})
    await p.evaluate(()=>game.rail.paused=true)
    await frames(p,3)
    assert.equal((await pose()).mode,j.view==='arroyo'?'orbit':j.view)
    if(j.car!==undefined)assert.equal((await ticket())[3],j.car)
    await shot(j.id)
    if(j.id==='steelmeet'){
      await time(8)
      assert.equal((await pose()).mode,'follow')
    }
    if(j.id==='northern')assert.equal(await p.evaluate(()=>game.bill.rows.get('nm-northern').used),1)
    if(j.id==='hilevel')assert.equal(await p.evaluate(()=>game.bill.rows.get('nm-hi').used),6)
    await click('#mesaDock [data-do=return]')
    await atView('depot')
    assert.equal((await ticket())[1],'CHIEF')
  }
  check('All ten journey buttons, the sunset ticket, temporary consists and return to a fixed clock')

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
  await atView('depot')
  assert.equal(await p.evaluate(()=>game.stage.below),false)
  check('Wheel zoom, two mouse buttons, overhead keyboard pullback and under-table view')

  await p.evaluate(()=>{game.ui.open('parts');game.ui.parts.openAt('24-825')})
  await p.waitForSelector('[data-mark=one]')
  assert.equal(await p.evaluate(()=>game.ui.parts.current.used),4)
  for(const mode of ['one','off','all']){
    await click('[data-mark='+mode+']')
    assert.equal(await p.evaluate(()=>game.ui.parts.locator.marks),mode)
  }
  const pins=[]
  for(let i=0;i<4;i++){
    pins.push(await p.evaluate(()=>game.ui.parts.item.key))
    if(i===1)await shot('plug')
    if(i<3)await click('[data-do=next]')
  }
  assert.equal(new Set(pins).size,4)
  const csv=p.waitForEvent('download')
  await click('[data-do=download]')
  const download=await csv
  assert.match(download.suggestedFilename(),/^N-06-.*\.csv$/)
  const content=await readFile(await download.path(),'utf8')
  const offline=new Bill(room.products,records).csv(0)
  assert.ok(content===offline,'Live CSV differs from opening inventory')
  await download.saveAs(dir+'/N-06-zh-TW.csv')
  await p.evaluate(()=>game.ui.open(''))
  check('Four selectable extension plugs, marker modes and the actual UTF-8 download agree with the snapshot')
  await click('[data-do=collection]')
  await click('[data-entry="608"]')
  await click('[data-place="A"]')
  await p.waitForFunction(()=>game.rail.active.stock.id==='CAPITAN')
  assert.deepEqual(await p.evaluate(()=>['106-083','nm-hi','nm-van'].map(k=>game.bill.rows.get(k).used)),[0,6,1])
  await click('[data-do=collection]')
  await click('[data-entry="607"]')
  await click('[data-board="B"]')
  await p.waitForFunction(()=>game.rail.selected==='B'&&game.camera.mode==='window')
  assert.equal((await ticket())[3],11)
  await shot('board')
  check('Album swap to El Capitan and boarding the original opposing freight from the album')

  await p.setViewportSize({width:844,height:390})
  await b.go('room=06&quality=eco&lang=zh-TW')
  await time(16)
  assert.equal((await pose()).mode,'follow')
  await p.mouse.move(444,155);await p.mouse.wheel(0,873)
  await p.waitForFunction(()=>game.camera.mode==='orbit')
  await time(31)
  assert.equal((await pose()).mode,'orbit')
  await p.keyboard.press('1')
  await atView('depot')
  await phone()
  check('The one-time automatic follow releases on input, then touch supports pan, pinch and two full turns')

  await p.locator('#mesaDock [data-mesa=sunset]').tap()
  await p.waitForSelector('.mesaTicket')
  await time(41)
  for(const [width,height] of [[844,390],[568,320],[1024,768],[1440,900]]){
    await p.setViewportSize({width,height})
    await frames(p,5)
    await shot('travel-'+width)
    const errors=await p.evaluate(count=>{
      const errors=[]
      for(let i=0;i<count;i++){
        game.ui.language(i);game.western.update()
        for(const e of document.querySelectorAll('#mesaDock button')){
          const d=e.getBoundingClientRect()
          const hit=document.elementFromPoint(d.x+d.width/2,d.y+d.height/2)
          if(!d.width||d.right>innerWidth+1||d.y<0||d.bottom>innerHeight+1||!e.contains(hit))errors.push([i,e.innerText,hit?.id])
        }
      }
      game.ui.language(0)
      return errors
    },languages.length)
    assert.deepEqual(errors,[],'Travel toolbar clipped at '+width+' '+JSON.stringify(errors))
  }
  await p.evaluate(()=>{game.ui.settings.tab='clock';game.ui.open('settings')})
  await frames(p,4)
  assert.ok(await p.evaluate(()=>game.camera.sceneMinute===undefined))
  check('The journey controls stay usable on phone, tablet and desktop in ten languages and release the studio clock')
  await b.go('journey=sundown&quality=eco&lang=en&freeze&time=09:23')
  assert.equal((await ticket())[0],563)
  await click('#mesaDock [data-do=return]')
  await atView('depot')
  await p.goto(origin+'?guide&part=nm-bridge&lang=ja')
  await p.waitForFunction(()=>window.guide?.parts?.item)
  assert.deepEqual(await p.evaluate(()=>[!!window.game,guide.parts.sku,guide.parts.current.used]),[false,'nm-bridge',3])
  await shot('guide')
  check('Direct trip links honour the chosen hour and the no-WebGL plan opens with a western part')
  assert.deepEqual(b.errors,[])
}finally{
  if(b.errors.length)report.errors=b.errors
  try{await shot('last')}catch{}
  await save(dir+'/result.json',report)
  await b.browser.close()
}
