// Offline and dev-server walkthrough of the Arctic layout.
// Set URL to a local HTTP origin when iterating or build dist/index.html first.
import {openBrowser,frames,save} from './browser.mjs'
import {mkdir,readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/07/room.ts'
import {opening} from '../src/core/opening.ts'
import {Bill} from '../src/core/bill.ts'
import {languages} from '../src/i18n/index.ts'
import plan from '../src/rooms/07/plan.generated.json' with {type:'json'}

import {cutCSV,profileCSV,feederCSV} from '../src/rooms/07/schedule.ts'
import {mountain} from '../src/rooms/07/tracks.ts'
function clearances(){
  const {stage:s,rail:r,ground}=game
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
      if(!part||part.moving||['SL-300F','of-joint','of-feed','of-wire'].includes(part.sku))continue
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
            // Use the deck's own top plane for sloping stringers. A long span's
            // bounding box rises above rail height at the lower end of a grade.
            const e=m.elements,h=Math.hypot(e[4],e[5],e[6])
            if(node.name==='box'&&e[5]>.97*h){
              const plane=e[4]*(p.x-e[12])+e[5]*(p.y+.35-e[13])+e[6]*(p.z-e[14])
              if(plane>h*h*.5+14*Math.hypot(e[4],e[6]))continue
            }
            d=Math.min(d,Math.hypot(Math.max(0,a.x-p.x,p.x-b.x),Math.max(0,a.z-p.z,p.z-b.z)))
          }
      if(d>=24)continue
      const row=[part.key,+d.toFixed(3),node.name,...[a.x,a.y,a.z,b.x,b.y,b.z].map(v=>+v.toFixed(2))]
      if(!near[part.sku]||d<near[part.sku][1])near[part.sku]=row
      if(d<14)bad.push(row)
    }
  })
  let terrain=-Infinity
  for(const line of samples)for(const points of line.values())for(const q of points)for(const k of [-14,14]){
    const y=ground.height(q.x-Math.sin(q.a)*k,q.z+Math.cos(q.a)*k)
    terrain=Math.max(terrain,y-q.y)
  }
  return {checked,near,bad,terrain}
}
const base=process.env.URL||'dist/index.html'
const origin=base.endsWith('html')?pathToFileURL(resolve(base)).href:base
const dir=process.argv[2]||'.work/room07/check'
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
const polar=key=>click('[data-polar="'+key+'"]')
const ticket=()=>p.evaluate(()=>{
  const {camera:c,rail:r,ground}=game
  return [c.displayMinute,r.active.stock.id,r.selected,r.active.chosenCar,c.mode,ground.climate.summer,c.atDesk]
})
const advance=async seconds=>{
  await p.evaluate(seconds=>{
    const {rail:r,camera:c,polar:w,stage:s}=game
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
  report.start=await b.go('room=07&quality=high&freeze=1&lang=zh-TW&time=14:05')
  report.device=await b.info()
  await atView('narvik')
  await shot('station')
  const cs=report.clearance=await p.evaluate(clearances)
  assert.ok(cs.checked>17500&&cs.terrain< -4)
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
  check('The launch plan has the same anchors and material quantities as the 3D layout')
  await p.evaluate(()=>{game.ui.open('parts');game.ui.parts.openAt('of-feed')})
  await p.waitForSelector('[data-mark=one]')
  assert.equal(await p.evaluate(()=>game.ui.parts.current.locations.length),8)
  for(const mode of ['one','off','all']){
    await click('[data-mark='+mode+']')
    assert.equal(await p.evaluate(()=>game.ui.parts.locator.marks),mode)
  }
  const pins=[]
  for(let i=0;i<8;i++){
    pins.push(await p.evaluate(()=>game.ui.parts.item.key))
    if(i===1)await shot('plug')
    if(i<7)await click('[data-do=next]')
  }
  assert.equal(new Set(pins).size,8)
  const csv=p.waitForEvent('download')
  await click('[data-do=download]')
  const download=await csv
  assert.match(download.suggestedFilename(),/^N-07-.*\.csv$/)
  const content=await readFile(await download.path(),'utf8')
  const offline=new Bill(room.products,records).csv(0)
  assert.ok(content===offline,'Live CSV differs from opening inventory')
  await download.saveAs(dir+'/N-07-zh-TW.csv')
    async function checkFile(action,kind,content){
    const event=p.waitForEvent('download')
    await click('[data-do='+action+']')
    const file=await event
    assert.equal(file.suggestedFilename(),'N-07-'+kind+'-zh-TW.csv')
    assert.equal(await readFile(await file.path(),'utf8'),content)
  }
  await checkFile('polarFeeds','feeders',feederCSV(0))
  await p.evaluate(()=>game.ui.parts.openAt('SL-300F'))
  await checkFile('polarGrade','profile',profileCSV(0))
  const table=p.waitForEvent('download')
  await click('[data-do=cuts]')
  const file=await table
  assert.equal(file.suggestedFilename(),'N-07-PECO-SL-300F-zh-TW.csv')
  assert.equal(await readFile(await file.path(),'utf8'),cutCSV(0))
  await p.evaluate(()=>game.ui.parts.browse())
  await click('[data-cell=K5]')
  const cell=await p.evaluate(()=>{
    const k=document.querySelector('[data-cell=K5]').getBoundingClientRect()
    const a=document.querySelector('[data-cell=A1]').getBoundingClientRect()
    return [document.querySelector('.areaHelp b').innerText,k.width/a.width,k.height/a.height,document.querySelector('.areaField img').src.length]
  })
  assert.match(cell[0],/5000–5400.*2000–2480/)
  assert.ok(Math.abs(cell[1]-.8)<.006&&Math.abs(cell[2]-.96)<.006)
  assert.equal(cell[3],plan.photo.length)
  await shot('grid')
  await click('[data-map-close]')
  await p.evaluate(()=>{game.ui.open('');game.camera.preset('narvik',true)})
  check('Eight feeder pins, all marker modes, stock and cut downloads, partial grid cells and the correct plan')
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
  await atView('narvik')
  assert.equal(await p.evaluate(()=>game.stage.below),false)
  check('Wheel zoom, two mouse buttons, overhead keyboard pullback and under-table view')

  await polar('settings')
  for(const n of [12,36,68,24]){
    await polar(n)
    await frames(p,3)
    const metrics=await p.evaluate(()=>{
      const {bill,fleet,stage:s}=game,list=fleet.models.get('B').state
      return [bill.rows.get('of-f050').used,list.length,s.motion.size,s.catalog.items.filter(t=>t.moving&&t.qty>0).length,
        list[0].pose.x,list[0].pose.z]
    })
    assert.deepEqual(metrics.slice(0,4),[n,n+2,5,n+5])
    if(!report.nose)report.nose=metrics.slice(4)
    assert.ok(report.nose.every((v,j)=>Math.abs(metrics[4+j]-v)<.001))
    const order=await p.evaluate(()=>game.bill.rows.get('of-f050').locations.map(t=>Number(t.key.split('-').at(-1))))
    assert.deepEqual(order,Array.from({length:n},(_,i)=>i+2))
    if(n===68)await shot('long')
  }
  for(const phase of ['clear','heavy','storm','light']){
    await polar(phase)
    await frames(p,3)
    assert.deepEqual(await p.evaluate(()=>[game.ground.climate.snow,game.stage.weather.visible]),[phase,phase!=='clear'])
  }
  await polar('sky')
  assert.equal(await p.evaluate(()=>game.ground.climate.aurora),false)
  await polar('summer')
  await frames(p,4)
  assert.deepEqual(await p.evaluate(()=>[game.ground.climate.summer,game.stage.weather.visible,game.camera.displayMinute]),[true,false,15])
  await shot('summer')
  await polar('winter');await polar('sky');await polar('time');await polar('hide')
  check('Hopper count and motion reuse, locomotive position, four snow densities, the midnight sun and winter sky')
  await p.evaluate(()=>game.camera.preset('narvik',true))
  for(const j of room.journeys){
    await click('#polarDock [data-do=journeys]')
    await click('[data-trip="'+j.id+'"]')
    await p.waitForFunction(q=>game.rail.selected===q.line&&game.rail.active.stock.id===q.stock,
      {line:j.line,stock:j.starts[0].stock})
    await p.evaluate(()=>game.rail.paused=true)
    await frames(p,5)
    const tk=await ticket()
    assert.equal(tk[4],['window','cab'].includes(j.view)?j.view:'orbit',j.id)
    if(j.car!==undefined)assert.equal(tk[3],j.car)
    if(j.desk)assert.equal(tk[6],true)
    assert.equal(tk[5],j.id==='midnightsun')
    if(j.id==='aurora'){
      assert.ok(await p.evaluate(()=>game.stage.uniform.uArctic.value.z<.3))
      await shot('before')
      await advance(10)
      assert.equal(await p.evaluate(()=>game.stage.uniform.uArctic.value.z),1)
    }
    await shot(j.id)
    if(j.id==='aurora'){
      await advance(84)
      assert.ok(await p.evaluate(s=>{
        const t=game.rail.active
        return Math.abs(t.s-s)<1&&t.v===0&&t.hold>9&&t.door>.8
      },mountain))
      await click('#polarDock .atStop')
      await p.waitForSelector('#footpath')
      assert.equal(await p.getAttribute('[data-foot=skip]','aria-label'),'極光觀景台')
      await click('[data-foot=skip]')
      await shot('terrace')
      await click('[data-foot=walk]')
      await click('[data-foot=pause]')
      const slider=p.locator('#footpath input[type=range]')
      await slider.fill('540')
      await shot('campfire')
      await click('[data-foot=board]')
      await p.waitForFunction(()=>!game.rail.paused&&game.camera.mode==='window'&&!game.polar.outing)
    }
    await click('#polarDock [data-do=return]')
    await atView('narvik')
    assert.equal((await ticket())[1],'ARCTIC')
    assert.equal((await ticket())[0],845)
    assert.equal(await p.evaluate(()=>game.rail.paused),true)
  }
  check('All eight trips, first aurora, station stop, walking, reboarding and restoration of the room clock')
  await click('[data-do=collection]')
  await click('[data-entry="708"]')
  await shot('album68')
  await click('[data-entry="704"]')
  await click('[data-place="A"]')
  await p.waitForFunction(()=>game.rail.active.stock.id==='FJELL')
  assert.equal(await p.evaluate(()=>game.bill.rows.get('of-red').used),3)
  await click('[data-do=collection]')
  await click('[data-entry="706"]')
  await click('[data-board="B"]')
  await p.waitForFunction(()=>game.rail.selected==='B'&&game.camera.mode==='window')
  assert.equal((await ticket())[3],0)
  await shot('board')
  check('Album swap to the summer livery and boarding the opposing IORE')
  await p.setViewportSize({width:844,height:390})
  await b.go('room=07&quality=eco&lang=zh-TW&freeze')
  await phone()
  check('Two-finger pan, pinch and two complete turns inside the saloon')
  await p.locator('[data-polar=ride]').tap()
  await p.waitForSelector('#polarDock [data-do=return]')
  await p.evaluate(()=>game.rail.paused=true)
  for(const [width,height] of [[844,390],[568,320],[1024,768],[1440,900]]){
    await p.setViewportSize({width,height})
    await frames(p,5)
    await shot('travel-'+width)
    await polar('settings')
    if(width===568){
      await p.tap('[data-polar="68"]')
      await frames(p,4)
      await shot('phone-68')
      const length=p.locator('.polarTray [aria-live]')
      assert.match(await length.innerText(),/4,687\.5/)
      const box=await length.boundingBox()
      assert.ok(box.y>=0&&box.y+box.height<=height)
    }
    const errors=await p.evaluate(count=>{
      const errors=[]
      for(let i=0;i<count;i++){
        game.ui.language(i);game.polar.update(0)
        const menu=document.querySelector('.polarTray')
        if(menu.scrollWidth>menu.clientWidth+1)errors.push([i,'overflow',menu.scrollWidth,menu.clientWidth])
        for(const e of document.querySelectorAll('#polarDock button')){
          if(e.closest('.polarTray'))e.scrollIntoView({block:'nearest'})
          const d=e.getBoundingClientRect()
          const hit=document.elementFromPoint(d.x+d.width/2,d.y+d.height/2)
          if(!d.width||d.right>innerWidth+1||d.y<0||d.bottom>innerHeight+1||!e.contains(hit))errors.push([i,e.innerText,hit?.id])
        }
      }
      game.ui.language(0)
      return errors
    },languages.length)
    assert.deepEqual(errors,[],'Travel toolbar clipped at '+width+' '+JSON.stringify(errors))
    await polar('hide')
  }
  await p.evaluate(()=>{game.ui.settings.tab='clock';game.ui.open('settings')})
  await frames(p,4)
  assert.ok(await p.evaluate(()=>game.camera.sceneMinute===undefined))
  check('Phone, tablet and desktop controls in ten languages and release of the studio clock')
  await b.go('journey=aurora&quality=eco&lang=en&freeze&time=09:23')
  assert.equal((await ticket())[0],563)
  await click('#polarDock [data-do=return]')
  await atView('narvik')
  await b.go('walk=aurorawalk&time=21:00&quality=eco&lang=ja')
  await p.waitForSelector('#footpath')
  assert.equal((await ticket())[0],1260)
  await click('[data-foot=return]')
  await p.waitForFunction(()=>!game.polar.outing)
  await p.goto(origin+'?guide&part=of-truss&lang=ja')
  await p.waitForFunction(()=>window.guide?.parts?.item)
  assert.deepEqual(await p.evaluate(()=>[!!window.game,guide.parts.sku,guide.parts.current.used]),[false,'of-truss',6])
  await shot('guide')
  check('Shared trip and walk links honour the supplied clock and the paper guide opens without WebGL')
  assert.deepEqual(b.errors,[])
}finally{
  if(b.errors.length)report.errors=b.errors
  try{await shot('last')}catch{}
  await save(dir+'/result.json',report)
  await b.browser.close()
}
