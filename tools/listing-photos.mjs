import {openBrowser,frames} from './browser.mjs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// Both title formats use the same live view of the red train at Shenmu.
export async function coverPhoto(path){
  const r=await openBrowser(1920,1200,process.env.URL||'dist/index.html')
  try{
    await r.go('room=03&stop=shenmu&view=shenmu&clean&freeze&quality=high&time=10:15')
    await r.page.evaluate(()=>{
      game.camera.example({id:'cover',name:['',''],eye:[1002,579,-491],target:[1148,557,-572],fov:27,aperture:.224},true)
      game.stage.pausedFrame.invalidate()
    })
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
    await r.go('room=02&clean&freeze&time=daytime&quality=high')
    for(const [id,seconds] of [['viaduct',1.75],['driver',0]]){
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
    await r.go('room=03&stop=fenqihu&view=fenqihu&clean&freeze&quality=high&time=08:51')
    await shot('fenqihu')
    await p.evaluate(()=>{
      const {camera,rail,fleet,stage}=game
      rail.active.s=11147
      fleet.update(rail)
      camera.preset('valley',true)
      stage.pausedFrame.invalidate()
    })
    await shot('canyon')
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
