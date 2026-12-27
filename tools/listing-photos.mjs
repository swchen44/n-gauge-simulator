import {openBrowser,frames} from './browser.mjs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// Both title formats use the same live view of the Glacier Express.
export async function coverPhoto(path){
  const r=await openBrowser(1920,1200,process.env.URL||'dist/index.html')
  try{
    await r.go('room=02&journey=trestle&clean&freeze&quality=high&time=daytime')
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
    entrance.searchParams.set('lang','en')
    await p.goto(entrance.href)
    await p.waitForSelector('#entrance')
    await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
    await p.screenshot({path:join(out,'rooms.png')})
    await r.go('freeze&clean&quality=high&time=12:00')
    await shot('station')
    await r.go('freeze&lang=en&view=valley&quality=high&part=20-430')
    await p.waitForFunction(()=>game.ui.parts.sku==='20-430')
    await shot('parts-en')
    await r.go('clean&freeze&time=12:00&quality=high&ride=383&aisle&car=2')
    await p.evaluate(()=>{game.camera.tilt-=.105})
    await shot('aisle')
    await r.go('room=02&clean&freeze&time=daytime&quality=high')
    await shot('terraces')
    for(const [id,seconds] of [['viaduct',1.75],['driver',0],['heidi',5.15]]){
      await p.evaluate(({id,seconds})=>{
        const {stage,rail,ui}=game
        ui.journey(id)
        rail.paused=false
        if(seconds)rail.tick(seconds)
        rail.paused=true
        stage.pausedFrame.invalidate()
      },{id,seconds})
      await shot(id)
    }
    assert.deepEqual(r.errors,[])
  }finally{await r.browser.close()}
}
