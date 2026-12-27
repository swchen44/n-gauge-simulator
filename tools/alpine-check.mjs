// Exercise the actual controls. The in-page calls below observe state or
// project a physical location onto the screen. Changes come from user input.
import {strict as assert} from 'node:assert'
import {mkdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {openBrowser,frames,save} from './browser.mjs'
import {parseQuoted} from './read-csv.mjs'
import {cutCSV,riserCSV,pierCSV,bedCSV} from '../src/rooms/02/schedule.ts'
import {lindenCSV} from '../src/rooms/02/bent-drawing.ts'
import {stockCSV} from '../src/rooms/02/cut-stock.ts'
import {Bill} from '../src/core/bill.ts'
import {opening} from '../src/core/opening.ts'
import {room} from '../src/rooms/02/room.ts'
import snapshot from '../src/rooms/02/plan.generated.json' with {type:'json'}
const dir=process.argv[2]||'.work/falkental-check',wanted=process.argv.slice(3)
await mkdir(dir,{recursive:true})
const report={passes:[],steps:[]}
const b=await openBrowser(1440,900),p=b.page
p.setDefaultTimeout(9000)
p.setDefaultNavigationTimeout(65000)
const key=k=>p.keyboard.press(k)
const wait=(fn,arg)=>p.waitForFunction(fn,arg,{timeout:18000})
const click=q=>p.locator(q).first().click()
const act=k=>click(`[data-do="${k}"]`)
const pick=(k,v)=>click(`[data-${k}="${v}"]`)
const train=id=>pick('train',id)
const seat=()=>p.evaluate(()=>{
  const r=game.rail.active,c=game.camera,a=c.rider
  return {x:a?.x,y:a?.y,z:a?.z,mode:c.mode,side:c.side,yaw:c.look*180/Math.PI,fov:game.stage.camera.fov,s:r.s,train:r.stock.id}
})
const active=()=>p.evaluate(()=>{
  const {s,stock,v,dir,route,interior,headlights}=game.rail.active
  return {s,v,dir,stock:stock.id,line:route.id,interior,headlights,boxes:game.bill.trainBoxes}
})
const note=(name,x)=>{report.steps.push({lang,name,x});console.log(lang,name,JSON.stringify(x)?.slice(0,180))}
const shot=async k=>{await frames(p,4);await p.screenshot({path:join(dir,lang+'-'+k+'.png')})}
const transition=async()=>{await wait(()=>!game.camera.transition);await frames(p,4)}
let lang
async function camera(id){
  await act('camera')
  await click(`[data-view="${id}"][aria-pressed]`)
  await wait(id=>game.camera.view===id,id)
  await transition()
}
async function aim(id,piece,ds=0,dy=0,side=0){
  return p.evaluate(([id,name,ds,dy,off])=>{
    const {stage,rail}=game,r=rail.route(id).path
    const here=r.named(name),p=r.at(here.s+here.length*.5+ds)
    const v=stage.aim.clone().set(p.x-off*Math.sin(p.a),p.y+dy,p.z+off*Math.cos(p.a)).project(stage.camera)
    return [Math.round(innerWidth*(v.x+1)/2),Math.round(innerHeight*(1-v.y)/2)]
  },[id,piece,ds,dy,side])
}
async function file(k){
  const pending=p.waitForEvent('download')
  await act(k)
  const download=await pending
  const data=await readFile(await download.path(),'utf8')
  const rows=parseQuoted(data)
  note(k+' CSV',[download.suggestedFilename(),rows.length-1,rows[0].length])
  await download.saveAs(join(dir,download.suggestedFilename()))
  return rows
}
async function select(sku,query=sku){
  await p.locator('#find').fill(query)
  await pick('sku',sku)
  await wait(k=>game.ui.parts.sku===k,sku)
  await transition()
}
async function bill(l){
  const [header,...rows]=await file('download')
  assert.equal(header.length,22)
  assert.equal(header[0],l?'Scope':'範圍')
  const goal=await p.evaluate(()=>game.bill.total.map(r=>[r.product.number??r.product.sku,r.used,r.packs,r.spare,r.locations.length]))
  assert.equal(goal.length,rows.length)
  for(const [i,q] of goal.entries()){
    assert.equal(rows[i][3],q[0])
    for(const [j,k] of [7,11,12,21].entries())assert(Math.abs(+rows[i][k]-q[j+1])<.000006)
  }
  const flex=rows.find(q=>q[3]==='2500')
  assert.equal(+flex[11],37)
  assert.equal(+flex[12],.4861)
  return rows
}
function moveState(){
  return {s:game.rail.active.s,cam:game.stage.camera.position.toArray(),selection:game.ui.parts.sku,index:game.ui.parts.index,
    id:game.rail.active.stock.id,auto:game.rail.active.auto}
}
async function parts(l){
  await camera('arch')
  const xy=await aim('A','iron',0,-8.4,14.1)
  await p.mouse.click(...xy)
  await frames(p,4)
  const bridge=await p.evaluate(moveState)
  note('physical bridge click',{xy,hit:bridge.selection})
  assert.equal(bridge.selection,'eisen')
  await pick('site-tab','infoTab')
  await shot('bridge')
  await pick('lang',1-l)
  await shot('switch')
  assert.deepEqual(await p.evaluate(moveState),bridge)
  await pick('lang',l)
  assert.equal((await bill(l)).length,113)
  await act('pause')
  await pick('lang',1-l)
  await frames(p,9)
  const live=await p.evaluate(moveState)
  assert(live.s>bridge.s)
  assert.deepEqual({...live,s:bridge.s},bridge)
  await pick('lang',l)
  await act('pause')
  note('live language switch',live)
  await select('23-245A')
  await act('inspect');await transition()
  await shot('filisur')
  assert.equal(await p.evaluate(()=>game.ui.parts.item.key),'B-cafe')
  await select('393')
  await pick('frame','overview');await transition()
  await shot('pins')
  for(const mode of ['one','off','all']){
    await click(`.pinModes [data-mark="${mode}"]`)
    await frames(p,4)
    const log=await p.evaluate(()=>{
      const a=game.ui.parts
      return [a.locator.marks,a.current.locations.length,a.locator.pins.querySelectorAll('button').length]
    })
    note('pin mode',log)
    assert.equal(log[0],mode)
    assert.equal(log[1],348)
    assert(mode==='off'?log[2]===0:mode==='one'?log[2]===1:log[2]>1&&log[2]<log[1])
  }
  await act('showList')
  await pick('location',6)
  await transition()
  const place=await p.evaluate(()=>[game.ui.parts.index,game.ui.parts.locator.mode,game.ui.parts.item.key])
  note('choice from location list',place)
  assert.deepEqual(place.slice(0,2),[6,'above'])
  await shot('location')
  await act('inspect');await transition();await shot('insulator')
  await select('2500')
  assert.deepEqual(await file('cuts'),parseQuoted(cutCSV(l)))
  await act('template')
  assert(await p.locator('#templates[open] [data-line=A]').isVisible())
  await shot('template')
  await key('Escape')
  await p.locator('#templates').waitFor({state:'detached'})
  await select('riser')
  assert.deepEqual(await file('risers'),parseQuoted(riserCSV(l)))
  const openingBill=new Bill(room.products,opening(snapshot.items))
  for(const sku of ['MBT08','122','81203','250-01-25']){
    await select(sku)
    assert.deepEqual(await file('stockCut'),parseQuoted(stockCSV(openingBill.rows.get(sku),l)))
  }
  await select('6006')
  await pick('site-tab','buyTab')
  await p.fill('#owned','1')
  await click('.looseStock summary')
  await p.fill('input[data-loose]','4')
  const shopping=await file('shopping')
  assert.equal(shopping.length,66)
  assert.deepEqual(shopping.find(q=>q[2]==='6006').slice(8,12),['6','1','4','0'])
  await p.fill('input[data-loose]','0')
  await p.fill('#owned','0')
  await act('close')
  await transition()
  await act('pause')
}

async function assemblies(l){
  const state=()=>p.evaluate(()=>{
    const a=game.ui.parts
    return [a.sku,a.item.key,a.locator.mode,a.locator.marks,game.stage.sceneryLids.visible]
  })
  const goto=async (site,sku,open=true,mode='inspect')=>{
    const node=p.locator(`.assembly [data-site="${site}"][data-related="${sku}"]`)
    const box=node.locator('..')
    if(await box.getAttribute('open')===null)await box.locator('summary').click()
    await node.click()
    await transition()
    assert.deepEqual(await state(),[sku,site,mode,'one',open])
    note('linked part',await state())
  }
  await act('parts')
  await select('180629')
  await act('inspect');await transition()
  await shot('motor')
  await goto('Alte-Muehle','mill')
  await p.locator('.assembly').first().scrollIntoViewIfNeeded()
  await shot('mill')
  await goto('Miller','24-205')
  await shot('miller')
  await goto('Antrieb','180629',false)
  await goto('Alte-Muehle','mill')
  await goto('Muehlbach-1','C1212')
  await goto('Muehlbach-1-Ufer','rock')
  await shot('outflow')
  await goto('Muehlbach-1','C1212')
  await goto('Alte-Muehle','mill')
  await goto('Alte-Muehle','6006',true,'above')
  assert.equal(await p.evaluate(()=>game.ui.parts.current.locations.length),36)
  await goto('Alte-Muehle','mill')
  await pick('site-tab','buyTab')
  await p.locator('.assembly').last().scrollIntoViewIfNeeded()
  await shot('mill-supplies')
  await goto('Alte-Muehle','stripwood',true,'above')
  await select('C1212','Sturzbach')
  await goto('Talbach-1','C1212')
  await goto('Sturzbach','C1212')
  await shot('cascade')
  await select('393')
  await goto('390-2','390')
  await goto('393-A-2-2','393')
  await shot('matching-arm')
  await select('2539')
  await goto('W-A-02','harness')
  await goto('Terminal-A','terminal')
  await goto('Throttle-A','22-018BK')
  await goto('Adapter-A','22-082')
  await shot('matching-controller')
  await select('mouth','Portal-1')
  await goto('Bore-1','vault')
  await goto('Portal-2','mouth')
  await shot('portal-2')
  await select('eisen','Span-Falkenschlucht')
  await goto('Base-Falkenschlucht','plinth',false)
  assert.deepEqual(await file('piers'),parseQuoted(pierCSV(l)))
  await shot('footings')
  await act('template')
  await shot('bridge-template')
  await key('Escape')
  await p.locator('#templates').waitFor({state:'detached'})
  await goto('Span-Falkenschlucht','eisen')
  await shot('span')
  await goto('L-A02','rib',false)
  await shot('roadbed')
  await goto('L-A02','5190648',false,'above')
  assert.deepEqual(await file('beds'),parseQuoted(bedCSV(l)))
  await act('patterns')
  await p.selectOption('#templates select','L-A17')
  await shot('cutting')
  await click('#templates [data-position]')
  await p.locator('#templates').waitFor({state:'detached'})
  await transition()
  assert.deepEqual(await state(),['5190648','L-A17','above','one',false])
  await shot('position')
  await goto('W-A-08','harness')
  await goto('L-A17','rib',false)
  await goto('R-A50','riser',false)
  await shot('riser')
  await select('N3088','Bag-F3-1')
  await goto('Cart-F3','gepaeck')
  await goto('Staff-F3','24-204')
  await shot('porter')
  await goto('Bag-F3-2','N3088')
  await shot('luggage')
  await select('bent','BT-S5-07')
  await goto('Span-Talbach I','talbach')
  await goto('BT-S5-09','bent')
  assert.deepEqual(await file('linden'),parseQuoted(lindenCSV(l)))
  await act('bents')
  await p.selectOption('#templates select','BT-S5-05')
  await shot('bent')
  await click('#templates [data-position]')
  await p.locator('#templates').waitFor({state:'detached'})
  await transition()
  assert.deepEqual(await state(),['bent','BT-S5-05','inspect','one',true])
  await shot('timberwork')
  await goto('BT-S5-05','322-3250',true,'above')
  await shot('timber-stock')
  await act('close')
  await transition()
}

const tasks=Object.entries({
  parts,
  assemblies,
  drive:async l=>control(l),
  cabin:async l=>windowTest(l),
  settings:async l=>settings(l)
})
try{
  for(const [l,k] of ['zh-TW','en'].entries()){
    if(wanted.includes('zh-TW')&&l||wanted.includes('en')&&!l)continue
    lang=k
    note('startup',await b.go('room=02&quality=high&freeze'))
    await pick('lang',l)
    await p.reload()
    await wait(()=>window.game?.ready&&game.rail.layout.id==='02')
    await frames(p,6)
    assert.equal(await p.evaluate(()=>document.documentElement.lang),k)
    for(const [name,fn] of tasks){
      if(wanted.some(t=>tasks.some(([n])=>n===t))&&!wanted.includes(name))continue
      note('begin',name)
      await fn(l)
      assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
      assert.deepEqual(b.errors,[])
      report.passes.push({lang,name})
      note('passed',name)
    }
  }
}catch(e){
  await shot('failure')
  const state=await p.evaluate(()=>({selection:game.ui.parts.sku,mode:game.ui.panel,camera:game.camera.view,
    desk:game.ui.desk.folded,time:game.rail.time,paused:game.rail.paused,body:document.body.innerText.slice(-640)}))
  report.failure={reason:String(e),state}
  console.log(state)
  throw e
}finally{
  await save(join(dir,'check.json'),{...report,info:await b.info(),errors:b.errors,warnings:b.warnings})
  await b.browser.close()
}

async function drop(model,dest){
  const item=p.locator(`[data-stock="${model}"]`)
  await item.scrollIntoViewIfNeeded()
  const {x,y,width,height}=await item.boundingBox()
  await p.mouse.move(x+width/2,y+height/2)
  await p.mouse.down()
  await p.mouse.move(...dest,{steps:14})
  const clue=await p.locator('#dropNote').innerText()
  await p.mouse.up()
  await frames(p,4)
  note('drag to '+dest.join(' '),clue)
  return clue
}
async function stop(){
  await act('brake')
  await wait(()=>game.rail.active.v===0)
}
async function rolling(){
  if(await p.evaluate(()=>game.rail.paused))await act('pause')
}
async function control(l){
  await rolling()
  await train('A')
  if(!await p.evaluate(()=>game.sound.enabled))await act('mute')
  await wait(()=>game.sound.enabled)
  await act('headlights');await act('interior')
  assert.equal((await active()).headlights,false)
  assert.equal((await active()).interior,false)
  await key('l');await key('i')
  const awake=await active()
  assert(awake.interior&&awake.headlights)
  await key('j')
  await act('reverse')
  assert.equal((await active()).dir,1)
  await stop()
  const start=await active()
  await act('reverse')
  assert.equal((await active()).dir,-1)
  await act('collection')
  await pick('stock','CROC')
  await pick('dir',-1)
  const short=await p.locator('[data-place="B"]').locator('..').locator('..').innerText()
  assert.match(short,l?/Too long to stop/:/超出月台/)
  await shot('crocodile')
  await pick('place','A')
  const changed=await active()
  note('stationary swap',changed)
  assert.equal(changed.stock,'CROC')
  assert.equal(changed.dir,-1)
  assert.equal(start.s,changed.s)
  const q=await p.locator('#dial').boundingBox()
  await p.mouse.move(q.x+q.width*.5,q.y+q.height*.5);await p.mouse.down()
  await p.mouse.move(q.x+q.width*.5,q.y-18,{steps:8});await p.mouse.up()
  await wait(()=>game.rail.active.v>6)
  assert((await active()).s<start.s)
  await key('j')
  await stop()
  await act('reverse')
  await camera('arch')
  await act('collection')
  const screen=await aim('A','iron')
  const occupied=await drop('GEX',screen)
  assert.match(occupied,l?/occupied/:/已有列車/)
  assert.equal((await active()).stock,'CROC')
  await pick('store','A')
  assert.equal(await p.evaluate(()=>game.rail.trains.size),3)
  await drop('GEX',screen)
  await wait(()=>game.rail.active.stock.id==='GEX')
  assert.equal(await p.evaluate(()=>game.rail.trains.size),4)
  const ds=await p.evaluate(()=>{
    const t=game.rail.active,a=t.route.path.named('iron')
    return t.s-a.s-a.length/2
  })
  assert(Math.abs(ds)<4,'Drop distance '+ds)
  note('new placement error',ds)
  await act('auto')
  await wait(()=>game.rail.active.v>4)
  await shot('departure')
  const sound=await p.evaluate(()=>{
    const a=game.sound.analyser,v=new Float32Array(a.fftSize)
    a.getFloatTimeDomainData(v)
    return {peak:Math.max(...v.map(Math.abs)),state:game.sound.ctx.state,...game.sound.events}
  })
  note('motor, joints, horns',sound)
  assert(sound.peak>0&&sound.horns>=2&&sound.joints>0)
  await train('B')
  await stop()
  await act('collection');await pick('store','B')
  await pick('stock','CROC')
  assert.match(await p.locator('[data-place="B"]').innerText(),l?/Pass only/:/僅通過/)
  await pick('place','B')
  assert.equal((await active()).stock,'CROC')
  await act('auto')
  await wait(()=>game.rail.active.v>12)
  assert.equal(await p.evaluate(()=>game.rail.active.door),0)
  await act('parts')
  const rows=await bill(l)
  assert.equal(rows.find(r=>r[3]==='10-1987')?.[11],'1')
  await act('close')
  await stop();await act('collection');await pick('stock','BB30');await pick('place','B')
  await act('auto');await train('A')
  await act('pause')
}

async function dragSeat(button,dx,dy){
  await p.mouse.move(345,390);await p.mouse.down({button})
  await p.mouse.move(345+dx,390+dy,{steps:9})
  await p.mouse.up({button});await frames(p,3)
}
async function windowTest(){
  if(!await p.evaluate(()=>game.rail.paused))await act('pause')
  await train('D')
  await key('q');await transition()
  const d=await seat()
  assert.equal(d.train,'ALLEGRA')
  await shot('allegra-left')
  await key('e');await transition()
  await shot('allegra-right')
  await train('A')
  await key('q');await transition()
  const first=await seat()
  assert.equal(first.mode,'window')
  assert.equal(first.train,'GEX')
  await shot('window')
  for(let i=0;i<4;i++){
    await dragSeat('left',760,0)
    const current=await seat()
    assert(Math.abs(current.yaw-first.yaw-180*(i+1))<.01)
    if(i===0)await shot('saloon')
  }
  const turn=await seat()
  await dragSeat('right',-177,65)
  const pan=await seat()
  note('seat move',{turn,pan})
  assert(Math.abs(pan.x-turn.x)>.6&&Math.abs(pan.y-turn.y)>.28)
  await p.mouse.wheel(0,-385);await frames(p,7)
  const close=await seat()
  assert(close.fov<pan.fov)
  await p.mouse.wheel(0,490);await p.mouse.wheel(0,490);await frames(p,7)
  const wide=await seat()
  assert(wide.fov>pan.fov)
  await key('0');await transition()
  if(await p.locator('[data-walk=toggle]').getAttribute('aria-expanded')!=='true')await pick('walk','toggle')
  await pick('walk','centre')
  const aisle=await seat()
  assert.equal(aisle.z,0)
  await p.keyboard.down('w');await p.waitForTimeout(598);await p.keyboard.up('w')
  const step=await seat()
  assert(Math.abs(step.x-aisle.x)>2)
  await shot('walk')
  note('turn, pan, field of view and walk',{turn:turn.yaw,panX:pan.x,panY:pan.y,fov:[wide.fov,close.fov],step:step.x-aisle.x})
  await key('g')
  await key('e');await transition()
  assert.equal((await seat()).side,-first.side)
  await key('f');await transition()
  assert.equal((await seat()).mode,'follow')
  await key('c');await transition()
  assert.equal((await seat()).mode,'cab')
  await camera('station')
}

async function settings(){
  if(!await p.evaluate(()=>game.rail.paused))await act('pause')
  await camera('station')
  await act('settings')
  await pick('room-tab','clock')
  const rates=await p.locator('[data-speed]').evaluateAll(a=>a.map(q=>Number(q.dataset.speed)))
  assert.deepEqual(rates,[1,60,120,240,360])
  assert.equal(await p.evaluate(()=>game.studio.speed),60)
  for(const k of ['sunrise','daytime','sunset','twilight','midnight']){
    await pick('phase',k);await frames(p,5)
    assert(await p.evaluate(k=>Math.abs(game.studio.minute-game.studio.at(k))<.01,k))
  }
  await pick('flow',0)
  await shot('clock')
  await act('pause')
  const minute=await p.evaluate(()=>game.studio.minute)
  await frames(p,11)
  assert.equal(await p.evaluate(()=>game.studio.minute),minute)
  await pick('flow',1)
  for(const rate of rates){
    await pick('speed',rate)
    const check=await p.evaluate(async()=>{
      const {studio:s}=game
      const a=await new Promise(requestAnimationFrame),m=s.minute
      for(let i=0;i<6;i++)await new Promise(requestAnimationFrame)
      const b=await new Promise(requestAnimationFrame)
      return [s.speed,s.minute-m,(b-a)*s.speed/60000]
    })
    assert.equal(check[0],rate)
    assert(check[1]>0&&Math.abs(check[1]-check[2])<Math.max(.0008,check[2]*.26),JSON.stringify(check))
  }
  await pick('speed',60);await pick('phase','daytime')
  await act('pause')
  await pick('room-tab','depth')
  await pick('scope','focusHere')
  await pick('strength',180)
  assert.equal(await p.evaluate(()=>game.studio.depth(game.camera.lensName).strength),180)
  await shot('lens')
  await pick('room','resetLens')
  await pick('room-tab','display')
  await pick('quality','eco');await frames(p,6)
  await pick('cap',24)
  await shot('quality')
  assert.deepEqual(await p.evaluate(()=>[game.studio.quality,game.studio.cap]),['eco',24])
  await pick('cap',0);await pick('quality','high')
  await act('close')
  note('clock speeds and controls',rates)
}
