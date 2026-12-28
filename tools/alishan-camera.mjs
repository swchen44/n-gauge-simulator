// Reproduce the first manual gesture after automatic tracking starts.
// A changing FOV alone cannot pass the movement and projection assertions.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {openBrowser,frames,save} from './browser.mjs'

const out=process.argv[2]||'.work/room03/camera'
await mkdir(out,{recursive:true})
const b=await openBrowser(1280,720,process.env.URL||'dist/index.html',{hasTouch:true}),p=b.page
p.setDefaultTimeout(9500)
const report={views:{},errors:b.errors}
const pos=async name=>{
  await frames(p)
  const data=await p.evaluate(()=>{
    const {camera:c,stage:s,rail:r}=game,eye=s.camera.position,dir=eye.clone().sub(s.aim)
    const distance=dir.length(),[w,,d]=r.layout.table
    let clip=0
    for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])for(const y of [-255,882]){
      const q=eye.clone().set(x,y,z).project(s.camera)
      clip=Math.max(clip,Math.abs(q.x),Math.abs(q.y))
    }
    const throttle=r.active.requested
    return {mode:c.mode,view:c.view,throttle,station:r.active.s,eye:eye.toArray(),aim:s.aim.toArray(),
      dir:dir.normalize().toArray(),distance,clip,fov:s.camera.fov,gl:s.renderer.getContext().getError()}
  })
  assert.equal(data.gl,0)
  if(name){
    report.views[name]=data
    await p.screenshot({path:out+'/'+name+'.jpg',quality:89})
  }
  return data
}
const gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const same=(a,b)=>assert(gap(a,b)<.001,JSON.stringify([a,b]))
async function hold(code,ms=200){
  await p.keyboard.down(code);await p.waitForTimeout(ms);await p.keyboard.up(code)
}
async function drag(dx,dy,button='left'){
  await p.mouse.move(569,280);await p.mouse.down({button})
  await p.mouse.move(569+dx,280+dy,{steps:10});await p.mouse.up({button})
}
async function wheel(n=1,amount=420){
  const {width,height}=p.viewportSize()
  await p.mouse.move(width/2,height/2)
  for(let i=0;i<n;i++){await p.mouse.wheel(0,amount);await frames(p,2)}
  await p.waitForFunction(()=>game.camera.wheelGoal===undefined)
  await frames(p)
}
const arrived=view=>p.waitForFunction(v=>game.camera.view===v&&!game.camera.transition,view)
async function jump(key,view){
  await p.keyboard.press(key)
  await arrived(view)
}
async function fingers(start,end,delta=0){
  const session=await p.context().newCDPSession(p)
  const move=(type,t)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:t===null?[]:
    [-1,1].map((side,id)=>({id:id+1,x:400+side*(start+(end-start)*t)+delta*t,y:185}))})
  await move('touchStart',0)
  for(let i=1;i<=9;i++)await move('touchMove',i/9)
  await move('touchEnd',null)
  await session.detach();await frames(p)
}
try{
  await b.go('room=03&lang=zh-TW&quality=balanced&pace=6')
  report.device=await b.info()
  await p.waitForFunction(()=>game.camera.mode==='follow'&&game.rail.active.s>415)
  await p.keyboard.press('p')
  const first=await pos('following')
  assert.equal(first.mode,'follow')
  await wheel(3)
  const middle=await pos('back')
  assert.equal(middle.mode,'orbit')
  assert(middle.distance>1000&&middle.distance<2000)
  same(middle.aim,first.aim);same(middle.dir,first.dir)
  assert.equal(middle.fov,first.fov)
  await wheel(8)
  const far=await pos('far')
  same(far.aim,first.aim);same(far.dir,first.dir)
  assert(far.distance>7660&&far.clip<.9)
  await p.keyboard.press('p');await p.waitForTimeout(450)
  const running=await pos()
  same(running.eye,far.eye);same(running.aim,far.aim)
  assert(running.station>far.station)
  await p.keyboard.press('p')
  await wheel(1,-200)
  assert((await pos()).distance<far.distance*.88)
  console.log('Pullback',Math.round(first.distance),'→',Math.round(middle.distance),'→',Math.round(far.distance),'mm, fixed aim, direction and field of view')

  await jump('f','follow')
  const before=await pos()
  await drag(-125,32,'right')
  const right=await pos()
  same(before.dir,right.dir);assert(gap(before.aim,right.aim)>18)
  await p.keyboard.down('Shift');await drag(-55,-75);await p.keyboard.up('Shift')
  const shifted=await pos()
  same(right.dir,shifted.dir);assert(gap(right.aim,shifted.aim)>10)
  await drag(182,205)
  const orbited=await pos()
  same(shifted.aim,orbited.aim)
  assert(gap(orbited.dir,shifted.dir)>.35&&Math.abs(shifted.distance-orbited.distance)<.01)
  await p.mouse.move(472,310);await p.mouse.down()
  await p.mouse.move(505,310);await p.mouse.wheel(0,300)
  await p.mouse.move(642,246,{steps:12});await p.mouse.up()
  await p.waitForFunction(()=>game.camera.wheelGoal===undefined)
  const combined=await pos()
  assert(gap(combined.dir,orbited.dir)>.16&&combined.distance>orbited.distance*1.42)
  same(combined.aim,orbited.aim)
  await jump('f','follow');await hold('Minus')
  const minus=await pos()
  assert.equal(minus.mode,'orbit');assert(minus.distance>before.distance*1.15)
  await hold('Equal',116)
  assert((await pos()).distance<minus.distance)
  await hold('d',155)
  assert(gap((await pos()).aim,minus.aim)>7)

  await p.locator('#hillViews [data-quick=all]').click();await arrived('all')
  const all=await pos('whole')
  assert(all.clip<.93&&await p.locator('#controller.compact').isVisible())
  await jump('6','top')
  const top=await pos('top')
  assert(top.dir[1]>.99999&&top.clip<.93)
  await drag(225,0)
  const turn=await pos()
  const heading=v=>Math.atan2(v.dir[0],v.dir[2])
  assert(Math.abs(heading(top)-heading(turn))>.84)
  assert(turn.dir[1]>.99999&&Math.abs(top.distance-turn.distance)<.01)
  await p.keyboard.down('Shift');await hold('ArrowDown',260);await hold('ArrowRight',180);await p.keyboard.up('Shift')
  const tilt=await pos('tilted')
  assert(tilt.dir[1]<.99&&Math.abs(heading(turn)-heading(tilt))>.08)
  assert.equal(tilt.throttle,top.throttle)
  await p.keyboard.press('ArrowDown')
  assert((await pos()).throttle<top.throttle)
  await hold('w',165);assert(gap((await pos()).aim,top.aim)>80)
  await wheel(6);assert((await pos()).clip<.9)
  await p.locator('#hillViews [data-quick=follow]').click();await arrived('follow')
  assert.equal(await p.locator('#controller.compact').count(),0)
  console.log('Mouse pan, orbit, keyboard, throttle, overhead rotation and rejoining follow passed')

  await p.evaluate(()=>{
    const {rail:r,camera:c,fleet:f}=game,t=r.active
    const [a,b]=t.route.tunnel[3]
    t.s=(a+b)/2;t.leg=0;t.orientation=1;f.update(r);c.ride('follow',-1)
    game.stage.pausedFrame.invalidate()
  })
  const tunnel=await pos('tunnel')
  assert(tunnel.distance<100)
  await wheel(1,245)
  const outside=await pos('past-portal')
  assert(outside.distance>tunnel.distance+50)
  assert(await p.evaluate(()=>{const e=game.stage.camera.position;return e.y>game.ground.solid(e.x,e.z)+10}))
  await wheel(13)
  const exit=await pos('out-of-tunnel')
  assert(exit.distance>=7659&&exit.clip<.91)
  same(exit.aim,tunnel.aim)
  for(const [key,mode] of [['c','cab'],['v','window']]){
    await jump(key,mode)
    const ride=await pos()
    await wheel(1,120)
    const after=await pos()
    assert.equal(after.mode,mode);assert(after.fov>ride.fov)
  }

  for(const [width,height] of [[1024,768],[844,390],[568,320]]){
    await p.setViewportSize({width,height});await frames(p)
    for(const id of ['all','top']){
      await p.locator('#toolbar [data-do=camera]').tap()
      await p.locator('#drawer [data-view='+id+']').tap()
      await arrived(id)
      const pose=await pos(id+width)
      assert(pose.clip<.93)
      await wheel(1,80)
      const pulled=await pos()
      assert(pulled.distance>pose.distance&&Math.abs(pose.fov-pulled.fov)<.001)
      same(pose.aim,pulled.aim)
    }
    if(width===844){
      await jump('f','follow')
      const seated=await pos()
      await fingers(106,38)
      await p.waitForFunction(()=>game.camera.wheelGoal===undefined)
      const pinch=await pos()
      assert.equal(pinch.mode,'orbit')
      assert(pinch.distance>seated.distance*2)
      await fingers(68,68,63)
      const pan=await pos()
      assert(gap(pan.aim,pinch.aim)>8&&Math.abs(pan.distance-pinch.distance)<.1,JSON.stringify({pinch,pan}))
      assert(await p.evaluate(()=>game.camera.wheelGoal===undefined))
      await fingers(40,120)
      assert((await pos()).distance<pan.distance*.5)
    }
  }
  await p.setViewportSize({width:1024,height:768})
  await frames(p)
  const presetCheck=await p.evaluate(()=>{
    const {stage:s,camera:c,rail:r}=game
    const failures=[]
    const shell=()=>s.roomSet.children.map(g=>g.visible).join()
    for(const shot of r.layout.shots){
      c.preset(shot.id,true)
      const fov=s.camera.fov,aperture=s.aperture,sky=shell()
      const range=s.camera.position.distanceTo(s.aim)
      c.orbit(6,0);c.project()
      c.zoom(1.08);c.project()
      if(fov!==s.camera.fov||s.aperture>aperture+.001||sky!==shell()
        ||Math.abs(s.camera.position.distanceTo(s.aim)/range-1.08)>.001)failures.push(shot.id)
      c.zoom(1000);c.project()
      const [w,,d]=r.layout.table
      for(const x of [-w/2,w/2])for(const z of [-d/2,d/2])for(const y of [-255,882]){
        const q=s.aim.clone().set(x,y,z).project(s.camera)
        if(Math.max(Math.abs(q.x),Math.abs(q.y))>.89||q.z>=1)failures.push(shot.id)
      }
    }
    return {count:r.layout.shots.length,failures}
  })
  assert.deepEqual(presetCheck.failures,[])
  console.log('Initial orbit, uninterrupted background and full pullback passed for',presetCheck.count,'presets')
  assert.deepEqual(b.errors,[])
  console.log('Tunnel pullback, passenger and cab controls, tablet optics and touch gestures passed')
}finally{
  await save(out+'/results.json',report)
  await b.browser.close()
}
