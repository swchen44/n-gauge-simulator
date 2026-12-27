// Room 02 additions to mobile.mjs. CDP's multi-touch events reach the same
// pointer-capture path as a real gesture. Device speed cannot be inferred here.
import {strict as assert} from 'node:assert'
import {frames} from './browser.mjs'
import {journeys} from '../src/rooms/02/journeys.ts'

export async function gestures({p,w,h,record,tap,check,snap}){
  const session=await p.context().newCDPSession(p)
  const read=()=>p.evaluate(()=>{
    const c=game.camera,a=c.rider
    return {x:a.x,y:a.y,z:a.z,yaw:c.look*180/Math.PI,fov:game.stage.camera.fov,s:game.rail.active.s}
  })
  const event=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
  async function drag(at,n=9){
    await event('touchStart',at(0))
    for(let i=1;i<=n;i++)await event('touchMove',at(i/n))
    await event('touchEnd',[])
    await frames(p,3)
  }
  try{
    const start=await read(),x=w*.5,y=h*.45
    for(let i=0;i<6;i++)await drag(t=>[[w*(.19+.62*t),y]])
    const spin=await read()
    assert(Math.abs(spin.yaw-start.yaw)>=720,JSON.stringify(spin))
    await tap('[data-side="1"]')
    await drag(t=>[[x-54*(1+t),y],[x+54*(1+t),y]])
    const near=await read()
    assert(near.fov<start.fov-5)
    await drag(t=>[[x-60+76*t,y+t*37],[x+60+76*t,y+t*37]])
    const pan=await read()
    assert(Math.abs(pan.x-near.x)+Math.abs(pan.y-near.y)+Math.abs(pan.z-near.z)>.52)
    await drag(t=>[[x-117+78*t,y],[x+117-78*t,y]])
    const far=await read()
    assert(far.fov>near.fov+12)
    assert.equal(far.s,start.s)
    await snap('fingers')
    await tap('[data-side="1"]')
    const back=await read()
    assert.deepEqual(back,start)
    record.gestures={start,spin,near,pan,far,back}
    check('touch yaw over two revolutions, pinch both ways, slide and reset')
  }finally{await session.detach()}
}

export async function alpineParts({p,disable,tap,steady,check,snap,record}){
  const desk=()=>p.evaluate(()=>{
    const a=window.guide?.parts??game.ui.parts
    return [a.sku,a.index,a.locator.mode,a.current?.locations.length,a.locator.marks]
  })
  const idle=async()=>{if(!disable)await steady()}
  const select=async sku=>{
    if(!(await p.locator('#find').isVisible()))await tap('[data-do=backParts]')
    await p.fill('#find',sku)
    await tap(`[data-sku="${sku}"]`)
    await idle()
    assert.equal((await desk())[0],sku)
  }
  await select('393')
  assert.equal((await desk())[3],348)
  await tap('[data-frame=overview]')
  await idle()
  await snap('pins')
  for(const m of ['one','off','all']){
    await tap(`[data-mark="${m}"]`)
    assert.equal((await desk())[4],m)
  }
  await tap('[data-do=showList]')
  await tap('[data-location="6"]')
  await idle()
  record.selection=await desk()
  assert.deepEqual(record.selection.slice(0,3),['393',6,'above'])
  await snap('above')
  await tap('[data-do=nearby]')
  await tap('#areaSheet [data-layer=bench]')
  await tap('#areaSheet [data-cell=E4]')
  assert.equal(await p.locator('#areaSheet [data-area-sku]').count(),3)
  await snap('bench')
  await tap('#areaSheet [data-layer=deck]')
  await tap('#areaSheet [data-do=template]')
  await tap('#templates [data-line=A]')
  await tap('#templates [data-base="1"]')
  await p.selectOption('#templates select','25')
  await tap('#templates [data-step="1"]')
  assert.equal(await p.inputValue('#templates select'),'26')
  await tap('#templates [data-zoom]')
  assert(await p.locator('.tileSample .enlarged').isVisible())
  await snap('feet')
  await tap('#templates [data-dismiss]')
  await tap('#areaSheet [data-map-close]')
  check('348 insulators, marks, overhead view, service grid, template and zoom')
  await select('2500')
  await tap('[data-do=template]')
  assert.equal(await p.locator('#templates select option').count(),128)
  await snap('cuts')
  await tap('#templates [data-dismiss]')
  await select('6006')
  await tap('[data-site-tab=buyTab]')
  await tap('[data-count-pack="1"]')
  await tap('.looseStock summary')
  await p.fill('input[data-loose]','4')
  await snap('owned')
  await tap('[data-do=card]')
  await tap('#fieldCard img')
  assert.equal(await p.locator('#fieldCard.expanded').count(),1)
  await snap('lights')
  await tap('#fieldCard button')
  await tap('[data-do=orderSheet]')
  await p.fill('#orderFind','6006')
  assert.equal(await p.locator('#orderLines article').count(),1)
  await snap('order')
  await tap('[data-order-at="6006"]')
  await idle()
  await tap('[data-site-tab=buyTab]')
  assert.equal(await p.inputValue('#owned'),'1')
  check('full-size cut tile, stock, part card and shopping list')
}

export async function alpineRooms({p,disable,tap,steady,check,snap,record}){
  const compare=async()=>{
    await tap('#rooms [data-space]')
    assert((await p.locator('#space .spaceReadout').textContent()).includes('325.5 mm'))
    await p.locator('#space [data-space-key=aisle]').fill('500')
    const status=()=>p.locator('#space .spaceReadout').getAttribute('data-warn')
    assert.equal(await status(),'short')
    await tap('#space [data-turn]')
    await snap('space')
    await p.locator('#space select').selectOption('01')
    assert.equal(await status(),'error')
    await p.locator('#space select').selectOption('02')
    await tap('#space [data-restore]')
    assert.equal(await status(),'no')
    await tap('#space [data-dismiss]')
    check('compare both model tables against one room, rotate and restore')
  }
  if(disable){
    for(const which of ['01','02']){
      await tap('#toolbar [data-rooms]')
      if(which==='01')await compare()
      await p.locator(`[data-visit="${which}"]`).tap()
      await p.waitForFunction(k=>window.guide?.parts?.rail.layout.id===k,which)
      assert.equal(await p.evaluate(()=>!!window.game),false)
    }
    check('round trip through both 2D guides without a 3D renderer')
    return
  }
  const camera=()=>tap('#toolbar [data-do=camera]')
  const state=()=>p.evaluate(()=>[game.rail.active.stock.id,game.rail.active.s,game.rail.paused,game.studio.minute])
  await tap('[data-do=close]')
  await steady()
  const original=await state()
  assert.equal(original[2],true)
  await camera()
  await tap('[data-do=journeys]')
  await snap('trips')
  assert.deepEqual(await p.locator('#excursions section [data-trip]').evaluateAll(nodes=>
    nodes.map(button=>button.dataset.trip)),journeys.map(j=>j.id))
  await tap('#excursions [data-trip=snowline]')
  await p.waitForFunction(()=>game.camera.mode==='window'&&!game.rail.paused&&game.rail.active.v>0)
  await snap('snowline')
  await camera()
  await tap('[data-do=return]')
  assert.deepEqual((await state()).slice(0,3),original.slice(0,3))
  check('start the panoramic carriage journey and restore paused trains')
  await p.evaluate(()=>{window.firstRenderer=game.stage.renderer})
  record.swaps=[]
  for(const which of ['01','02']){
    await camera()
    await tap('#drawer [data-do=rooms]')
    if(which==='01'){await snap('door');await compare()}
    await tap(`#rooms [data-visit="${which}"]`)
    await p.waitForFunction(k=>window.game?.ready&&game.rail.layout.id===k,which,{timeout:60000})
    await steady()
    assert.equal(await p.locator('#layout').getAttribute('aria-label'),(await p.title()).split(' ｜ N ')[0]+' 1:150')
    const swap=await p.evaluate(()=>{
      const {renderer:r}=game.stage
      return {gl:r.getContext().getError(),same:r===window.firstRenderer,room:game.rail.layout.id,
        paused:game.rail.paused,canvases:document.querySelectorAll('#layout').length}
    })
    assert.deepEqual(swap,{gl:0,same:true,room:which,paused:true,canvases:1})
    record.swaps.push(swap)
    await snap('room-'+which)
  }
  assert.deepEqual((await state()).slice(0,3),original.slice(0,3))
  check('switch rooms twice, preserve the renderer and parked train positions')
}
