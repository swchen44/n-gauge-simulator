import {openBrowser,frames} from './browser.mjs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// Place the two London trains on the bridge for a gameplay still.
async function london(page,bridge){
  await page.evaluate(bridge=>{
    const {rail:r,stage,camera,fleet,london}=game
    r.paused=true;london.autoFollow=false
    r.trains.get('A').s=bridge?2032:610
    r.trains.get('B').s=bridge?2522:1004
    fleet.update(r)
    camera.preset(bridge?'meeting':'station',true)
    camera.illuminate(true)
    stage.pausedFrame.invalidate()
  },bridge)
}
// Raise the aim for the title art so both crops leave the cab and stalls clear.
async function maeklong(r,cover=false){
  await r.go('room=08&view=romhub&clean&freeze&quality=high&time=11:30')
  await r.page.evaluate(cover=>{
    const {rail,stage,studio,camera,fleet}=game
    studio.flow=false;studio.minute=690
    rail.active.s=605
    fleet.update(rail)
    camera.example({id:'market-cover',name:['',''],eye:[-909.3,10.46,548],
      target:[-978.3,cover?19.11:12.18,548],fov:41,aperture:.136,frameAspect:1.7,panorama:true},true)
    camera.illuminate(true);stage.pausedFrame.invalidate()
  },cover)
}
async function ofoten(r){
  await r.go('room=07&clean&freeze&quality=high&time=18:50')
  await r.page.evaluate(()=>{
    const {rail,stage,studio,camera,fleet}=game
    studio.flow=false;studio.minute=1130
    rail.active.s=585;rail.trains.get('B').s=3496
    fleet.update(rail)
    rail.layout.shots.push({id:'polar',name:['',''],eye:[-946,33,727],target:[-1216,48,639],
      fov:35,aperture:.2,frameAspect:1.7,panorama:true})
    camera.preset('polar',true);rail.layout.shots.pop()
    camera.illuminate(true);stage.pausedFrame.invalidate()
  })
}


async function redMesa(p){
  await p.evaluate(()=>{
    const {rail:r,stage,camera:c,fleet}=game
    r.active.s=3013;r.trains.get('B').s=7800
    fleet.update(r)
    r.layout.shots.push({id:'mesa',name:['',''],eye:[1872,19,873],target:[1685,27,698],
      fov:38,aperture:.19,frameAspect:1.7,panorama:true})
    c.preset('mesa',true);r.layout.shots.pop()
    c.illuminate(true);stage.pausedFrame.invalidate()
  })
}
export async function coverPhoto(path){
  const r=await openBrowser(1920,1200,process.env.URL||'dist/index.html')
  try{
    await maeklong(r,true)
    await frames(r.page,24)
    await r.page.screenshot({path})
    assert.deepEqual(r.errors,[])
  }finally{await r.browser.close()}
}

// Render directly at listing size. The distribution keeps full device resolution.
export async function listingPhotos(out,width=960){
  const file=process.env.URL||'dist/index.html'
  const r=await openBrowser(width,width*9/16,file),p=r.page
  async function shot(name){
    await frames(p,24)
    assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
    const img=await p.screenshot({path:join(out,name+'.png')})
    console.log('Screenshot',name,width,img.length)
  }
  try{
    const entrance=/^https?:/.test(file)?new URL(file):pathToFileURL(file)
    entrance.searchParams.set('lang','zh-TW')
    await p.setViewportSize({width:1600,height:900})
    await p.goto(entrance.href)
    await p.waitForSelector('#entrance')
    await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
    await p.screenshot({path:'docs/photos/rooms.jpg',quality:92})
    assert.equal(await p.locator('#entrance [data-visit]').count(),8)
    await p.setViewportSize({width,height:width*9/16})
    await maeklong(r)
    await shot('maeklong')
    await ofoten(r)
    await shot('ofoten')
    await r.go('room=06&clean&freeze&quality=high&time=16:41')
    await redMesa(p)
    await shot('red-mesa')
    await r.go('room=05&clean&freeze&quality=high&time=12:43')
    await london(p,true)
    await shot('thames')
    await r.go('room=04&clean&freeze&quality=high&time=11:00')
    await p.evaluate(()=>{
      const {rail,stage,camera,fleet,tide}=game
      rail.trains.get('A').s=2316
      rail.trains.get('B').s=3712
      tide.setLevel(.58);fleet.update(rail)
      camera.example({id:'sylt',name:['',''],eye:[948,112,529],target:[662,30,121],fov:28,aperture:.244},true)
      camera.illuminate(true);stage.pausedFrame.invalidate()
    })
    await shot('sylt')
    await r.go('freeze&lang=en&view=valley&quality=high&part=20-430')
    await p.waitForFunction(()=>game.ui.parts.sku==='20-430')
    await shot('parts-en')
    await r.go('room=02&clean&freeze&time=daytime&quality=high')
    {
      await p.evaluate(({id,seconds})=>{
        const {stage,rail,ui}=game
        ui.journey(id)
        rail.paused=false
        if(seconds)rail.tick(seconds)
        rail.paused=true
        stage.pausedFrame.invalidate()
      },{id:'viaduct',seconds:1.75})
      await shot('viaduct')
    }
    await r.go('room=03&stop=fenqihu&view=fenqihu&clean&freeze&quality=high&time=08:51')
    await p.evaluate(()=>{
      const {camera,studio,stage}=game
      studio.minute=studio.dawn+10
      camera.preset('sunrise',true)
      camera.illuminate(true)
      stage.pausedFrame.invalidate()
    })
    await shot('sunrise')
    assert.deepEqual(r.errors,[])
  }finally{await r.browser.close()}
}
