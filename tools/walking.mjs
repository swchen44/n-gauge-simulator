import {openBrowser,frames,save} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const dir=process.argv[2]||'.work/walking'
await mkdir(dir,{recursive:true})
const run=await openBrowser(1280,800),p=run.page
const report={steps:[]}
const read=async name=>{
  await frames(p,4)
  const state=await p.evaluate(()=>{
    const {camera:c,stage:s,rail:r}=game
    const a=c.rider
    return {mode:c.mode,x:a.x,y:a.y,z:a.z,car:a.seat.car,side:c.side,yaw:c.look*180/Math.PI,tilt:c.tilt,
      fov:s.camera.fov,pose:s.camera.position.toArray(),aim:s.aim.toArray(),route:r.active.s,
      gl:s.renderer.getContext().getError(),body:c.rider.room}
  })
  report.steps.push({name,...state})
  assert.equal(state.mode,'window')
  assert.equal(state.gl,0)
  assert([...state.pose,...state.aim].every(Number.isFinite))
  return state
}
const shot=name=>p.screenshot({path:join(dir,name+'.jpg'),quality:92})
const close=(a,b,tol=1e-4)=>assert(Math.abs(a-b)<tol,a+' vs '+b)
const drag=async(x,y,dx,dy,button='left')=>{
  await p.mouse.move(x,y)
  await p.mouse.down({button})
  await p.mouse.move(x+dx,y+dy,{steps:10})
  await p.mouse.up({button})
}
const walk=key=>p.locator('[data-walk='+key+']').click()
try{
  await run.go('ride=383&car=2&freeze')
  report.environment=await run.info()
  const start=await read('start')
  await shot('window')
  for(let i=1;i<=4;i++){
    await drag(202,349,760,0)
    const turn=await read('turn'+i)
    close(turn.yaw,i*180)
    if(i===1)await shot('inward')
    if(!(i%2))turn.aim.forEach((v,j)=>close(v,start.aim[j]))
  }
  await drag(500,600,0,-520)
  assert((await read('floor')).tilt< -1.48)
  await drag(500,175,0,555)
  await drag(500,175,0,555)
  assert((await read('ceiling')).tilt>1.6)
  await p.keyboard.press('0')
  await drag(502,310,100,55,'right')
  const pan=await read('pan')
  assert(Math.abs(pan.x-start.x)>.5&&Math.abs(pan.y-start.y)>.3)
  await p.mouse.wheel(0,-450)
  const zoom=await read('zoom')
  assert(zoom.fov<start.fov)
  await p.mouse.wheel(0,480);await p.mouse.wheel(0,480)
  assert((await read('wide')).fov>start.fov)
  await walk('toggle');await walk('centre')
  const aisle=await read('aisle')
  assert.equal(aisle.z,0)
  await shot('aisle')
  await p.keyboard.down('w')
  await p.waitForTimeout(520)
  await p.keyboard.up('w')
  const step=await read('walk')
  assert(step.x>aisle.x+2)
  await p.keyboard.down('a')
  await p.waitForTimeout(380)
  await p.keyboard.up('a')
  assert((await read('left')).z<-.4)
  await p.keyboard.press('g')
  await p.keyboard.press('p')
  const runA=await read('moving')
  await p.waitForTimeout(1150)
  const runB=await read('moving2')
  assert(runA.route!==runB.route)
  close(runA.x,runB.x)
  assert(Math.hypot(...runA.pose.map((x,i)=>x-runB.pose[i]))>1)
  await p.keyboard.press('p')
  await p.evaluate(()=>{game.rail.active.v=0})
  const parked=await read('parked')
  for(const key of ['reverse','original direction']){
    await p.keyboard.press('r')
    const now=await read(key)
    assert.equal(now.side,key==='reverse'?-parked.side:parked.side)
    assert.equal(await p.locator('[data-side="'+now.side+'"]').getAttribute('aria-pressed'),'true')
    for(const coord of ['x','y','z','fov','tilt'])close(now[coord],parked[coord])
    for(const field of ['pose','aim'])now[field].forEach((v,j)=>close(v,parked[field][j]))
  }
  await p.keyboard.press('q')
  const other=await read('side')
  close(other.z,-start.z)
  close(other.fov,start.fov)
  await p.keyboard.press(']')
  assert.equal((await read('next')).car,start.car+1)
  await p.setViewportSize({width:844,height:390})
  await walk('toggle');await walk('centre')
  const before=await read('compact')
  await p.locator('[data-step=up]').click({delay:480})
  assert((await read('touchpad')).x>before.x+1)
  await shot('pad')
  await walk('in');assert((await read('in')).fov<before.fov)
  await walk('out');close((await read('out')).fov,before.fov)
  await walk('seat')
  close((await read('reset')).yaw,0)
  await shot('compact')
  // Use the browser's input stack so pointer capture, contact order and
  // touch-action CSS are exercised along with the camera math.
  await walk('toggle')
  const cdp=await p.context().newCDPSession(p)
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5})
  const touch=(type,x0,x1,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:
    type==='touchEnd'?[]:[{id:0,x:x0,y},{id:1,x:x1,y}]})
  const initial=await read('before fingers')
  await touch('touchStart',242,382,134)
  for(let i=1;i<=8;i++)await touch('touchMove',242-i*8,382+i*8,134)
  const pinch=await read('pinch')
  assert(pinch.fov<initial.fov*.65)
  close(pinch.yaw,initial.yaw)
  for(let i=1;i<=8;i++)await touch('touchMove',178+i*9,446+i*9,134+i*5)
  await touch('touchEnd')
  const slide=await read('two-finger slide')
  assert(Math.abs(slide.x-pinch.x)>.8&&Math.abs(slide.y-pinch.y)>.3)
  close(slide.fov,pinch.fov,.08)
  close(slide.yaw,initial.yaw)
  assert.equal(await p.evaluate(()=>game.camera.contacts.size),0)
  await cdp.detach()
  await run.go('ride=383&car=1&aisle&lang=ja&freeze')
  const cab=await read('observation')
  assert.equal(cab.car,0);close(cab.z,0)
  assert.equal(await p.locator('[data-walk=toggle]').getAttribute('aria-expanded'),'true')
  await p.evaluate(()=>game.camera.step(200,0))
  const head=await read('cab glass')
  close(head.x,head.body.maxX)
  await shot('observation')
  await p.setViewportSize({width:1280,height:800})
  await run.go('ride=313&car=1&aisle&clean&freeze')
  const local=await read('local')
  assert.equal(local.car,0);close(local.z,0)
  await p.evaluate(()=>{const c=game.camera;c.step(21.5,0);c.look+=Math.PI/2})
  const side=await read('through the doors')
  close(local.x+21.5,side.x)
  await shot('vestibule')
  assert.deepEqual(run.errors,[])
  console.log(report.steps.length,'checks, 720°, pan, zoom, walking, seat reset')
}catch(e){
  await shot('failure');report.failure=String(e)
  throw e
}finally{
  await save(join(dir,'walking.json'),{...report,errors:run.errors,warnings:run.warnings})
  await run.browser.close()
}
