import {openBrowser,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const out=process.argv[2]||'docs/photos'
await mkdir(out,{recursive:true})
const r=await openBrowser(1920,1200,process.env.URL||'dist/index.html'),p=r.page
const report={shots:[]}
const click=selector=>p.locator(selector).first().click()
const button=name=>click('[data-do="'+name+'"]')
async function record(name,hud=false){
  await frames(p,24)
  const meta=await p.evaluate(()=>{
    const {stage:s,rail:r,camera:c,ui:u}=game
    return {ui:!document.getElementById('ui').hidden,lang:document.documentElement.lang,drawer:u.panel,
      picked:u.panel==='parts'?u.parts.item?.key:null,view:c.view,side:c.mode==='window'?c.side:undefined,
      eye:s.camera.position.toArray(),target:s.aim.toArray(),aperture:s.aperture,focus:s.focus,fov:s.camera.fov,night:s.night,
      selected:r.selected,traffic:[...r.trains.values()].map(t=>[t.route.id,t.stock.id,t.s,t.dir,t.chosenCar]),
      passenger:c.rider&&{x:c.rider.x,y:c.rider.y,z:c.rider.z,look:c.look,tilt:c.tilt,zoom:c.followZoom},
      t:r.time,pause:r.paused,webgl:s.renderer.getContext().getError()}
  })
  assert.equal(meta.ui,hud,name);assert(meta.pause);assert.equal(meta.webgl,0)
  await p.screenshot({path:join(out,name+'.png')})
  report.shots.push({name,...meta})
  console.log(name)
  return meta
}
const shot=async id=>{
  await p.evaluate(id=>game.camera.preset(id,true,true),id)
  return record(id)
}
try{
  report.start=await r.go('clean&freeze')
  report.environment=await r.info()
  for(const id of ['station','platform','street','night','opposite','all','power','fields','produce','switch',
    'wagashi','entrance','gate','heritage','creek','top'])await shot(id)
  for(const side of [1,-1]){
    await p.evaluate(side=>game.camera.ride('window',side),side)
    await record(side===1?'window-right':'window-left')
  }
  await p.evaluate(()=>{
    game.camera.preset('station',true,true)
    game.ui.hide(false)
    game.ui.open('collection',game.rail.layout.catalogue.find(x=>x.stock==='CT273').id)
  })
  await record('catalogue-zh-TW',true)
  await click('[data-lang="1"]')
  await record('catalogue-en',true)
  await click('[data-lang="0"]')
  await button('close')
  await p.evaluate(()=>{
    const {ui,rail:r}=game
    ui.hide(true)
    r.active.s=r.active.route.stop.s-42
  })
  await shot('farewell')
  await p.evaluate(()=>{
    const r=game.rail
    const t=r.active
    t.s=t.route.tunnel[0][0]+405
  })
  await shot('tunnel')
  await p.evaluate(()=>{
    const t=game.rail.active;t.s+=99
    game.camera.ride('cab')
  })
  await record('cab')
  await p.evaluate(()=>{
    const t=game.rail.active
    t.s=t.route.path.pieces.find(q=>q.id==='A-022').s+112+358
  })
  await shot('bend')
  await p.evaluate(()=>{
    const {rail:r}=game
    const issue=r.place('C','313',1)
    if(issue)throw Error(issue)
    for(const t of r.trains.values()){
      const [a,b]=t.route.tunnel[0]
      t.s=(a+b)/2+({A:17,B:-42,C:0})[t.route.id]
    }
    r.selected='A'
  })
  await shot('service')
  await p.evaluate(()=>{
    const {rail:r}=game
    const a=r.active
    a.s=a.route.path.named('crossing').s+62+432+34
    const c=r.trains.get('C')
    c.s=c.route.path.named('truss').s+144
    // Approach with the gate already lowered, as during a run.
    r.updateCrossings(0,a)
  })
  await shot('crossing')
  await p.evaluate(()=>{
    const {rail:r}=game
    r.active.v=0
    r.remove('A')
    if(r.place('B','383',1,true))throw Error('B')
    const b=r.active
    b.s=b.route.path.named('girder2').s+79-432
  })
  await shot('bridge')
  await shot('valley')
  await p.evaluate(()=>game.ui.hide(false))
  await frames(p,4)
  const hit=await p.evaluate(()=>{
    const {stage:s,rail:r}=game
    const truss=r.route('C').path
    for(const at of [129,87,41,220,165,53,104,112,178]){
      const a=truss.at(truss.named('truss').s+at)
      for(const y of [-6,-5,23,34,2]){
        const point=s.aim.clone().set(a.x,a.y+y,a.z).project(s.camera)
        const x=Math.round((point.x+1)*innerWidth/2),v=Math.round((1-point.y)*innerHeight/2)
        if(s.pick(x,v)?.sku==='20-430')return [x,v]
      }
    }
  })
  assert(hit,'visible truss beam')
  report.beam=hit
  await p.mouse.click(...hit)
  await p.waitForFunction(()=>game.ui.parts.sku==='20-430'&&game.stage.selected===1)
  const zh=await record('parts-zh-TW',true)
  await click('[data-lang="1"]')
  const en=await record('parts-en',true)
  for(const k of ['eye','target','traffic','drawer','picked','selected','night'])assert.deepEqual(zh[k],en[k])
  assert.equal(zh.picked,'C-040')
  assert.equal(zh.lang,'zh-TW');assert.equal(en.lang,'en')
  await button('close')
  await p.evaluate(()=>{
    const {rail:r,ui}=game;ui.hide(true)
    if(r.place('B','CT273',1,true))throw Error('CT273')
    const t=r.active
    t.s=t.route.path.named('girder2').s+51-t.stock.lengths.reduce((a,b)=>a+b)/2
  })
  await record('valley-ct273')
  await p.evaluate(()=>{
    const {rail:r,camera:c}=game
    r.selected='C';c.ride('window',1)
  })
  await record('high-window')
  for(const [name,id,car] of [['aisle','383',2],['observation','383',1],['vestibule','313',1]]){
    await r.go('clean&freeze&lang=zh-TW&time=12:00&ride='+id+'&car='+car+'&aisle')
    await p.evaluate(name=>{
      const c=game.camera
      if(name==='aisle')c.tilt-=.105
      if(name==='observation'){c.step(200,0);c.tilt-=.122;c.followZoom=.88}
      if(name==='vestibule'){c.step(21.5,0);c.look+=Math.PI/2;c.tilt-=.068}
    },name)
    const meta=await record(name)
    assert.equal(meta.passenger.z,0)
  }
  assert.deepEqual(r.errors,[])
}catch(e){
  await p.screenshot({path:join(out,'failure.png')})
  report.failure=String(e);throw e
}finally{
  await save(join(out,'captures.json'),{...report,errors:r.errors,warnings:r.warnings})
  await r.browser.close()
}
