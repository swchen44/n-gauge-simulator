import {openBrowser,frames} from './browser.mjs'
import {join} from 'node:path'
import assert from 'node:assert/strict'

// Use the room's high-resolution river view as the two title backgrounds.
export async function coverPhoto(path){
  const r=await openBrowser(1920,1200,process.env.URL||'dist/index.html')
  try{
    await r.go('clean&freeze')
    await r.page.evaluate(()=>game.camera.preset('opposite',true,true))
    await frames(r.page,24)
    await r.page.screenshot({path})
    assert.deepEqual(r.errors,[])
  }finally{await r.browser.close()}
}

// Render directly at listing size. The distribution keeps full device resolution.
export async function listingPhotos(out,width=960){
  const r=await openBrowser(width,width*9/16,process.env.URL||'dist/index.html'),p=r.page
  async function shot(name){
    await frames(p,24)
    assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
    const img=await p.screenshot({path:join(out,name+'.png')})
    console.log('Screenshot',name,width,img.length)
  }
  try{
    await r.go('freeze&clean&quality=high&time=12:00')
    await shot('station')
    await p.evaluate(()=>game.camera.preset('night',true,true))
    await shot('night')
    await p.evaluate(()=>{
      const {camera,rail}=game
      camera.preset('valley',true,true)
      const error=rail.place('B','CT273',1,true)
      if(error)throw Error(error)
      const t=rail.active
      t.s=t.route.path.named('girder2').s+51-t.stock.lengths.reduce((a,b)=>a+b)/2
    })
    await shot('valley-ct273')
    await r.go('freeze&lang=en&view=valley&quality=high&part=20-430')
    await p.waitForFunction(()=>game.ui.parts.sku==='20-430')
    await shot('parts-en')
    for(const car of [2,1]){
      await r.go('clean&freeze&time=12:00&quality=high&ride=383&aisle&car='+car)
      await p.evaluate(n=>{
        const c=game.camera
        if(n===2)c.tilt-=.105
        else{c.step(200,0);c.tilt-=.122;c.followZoom=.88}
      },car)
      await shot(car===2?'aisle':'observation')
    }
    assert.deepEqual(r.errors,[])
  }finally{await r.browser.close()}
}
