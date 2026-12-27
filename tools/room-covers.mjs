// Photograph the model tables for the switcher and the trains for the entrance.
import {openBrowser,frames} from './browser.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await openBrowser(1120,560),p=b.page
try{
  await b.go('room=01&freeze&quality=high&time=daytime&view=station')
  const portraits={}
  for(const [id,shot] of [['01','station'],['02','terraces']]){
    if(id==='02')await p.evaluate(()=>game.ui.changeRoom('02'))
    await p.waitForFunction(id=>game.ready&&game.rail.layout.id===id,id)
    await p.evaluate(shot=>game.camera.preset(shot,true,true),shot)
    await frames(p,9)
    portraits[id]=await p.evaluate(()=>{
      const {stage:s,rail}=game
      const source=s.photograph(rail.time)
      const frame=document.createElement('canvas')
      frame.width=640;frame.height=320
      const g=frame.getContext('2d')
      g.imageSmoothingQuality='high'
      g.drawImage(source,0,0,frame.width,frame.height)
      if(s.renderer.getContext().getError())throw Error('Could not render room cover')
      return frame.toDataURL('image/webp',.81)
    })
    assert(portraits[id].length>4000)
  }
  await p.setViewportSize({width:1424,height:896})
  portraits.entrance={}
  for(const [id,scene] of [['01','view=opposite'],['02','journey=viaduct']]){
    await b.go('room='+id+'&clean&freeze&quality=high&time=daytime&'+scene)
    if(id==='02')await p.evaluate(()=>{
      const {rail,stage}=game
      rail.paused=false
      rail.tick(1.75)
      rail.paused=true
      stage.pausedFrame.invalidate()
    })
    await frames(p,12)
    portraits.entrance[id]=await p.evaluate(()=>{
      const {stage,rail}=game
      const source=stage.photograph(rail.time)
      const frame=document.createElement('canvas')
      frame.width=1246;frame.height=784
      const g=frame.getContext('2d')
      g.imageSmoothingQuality='high'
      g.drawImage(source,0,0,frame.width,frame.height)
      if(stage.renderer.getContext().getError())throw Error('Could not render entrance photo')
      return frame.toDataURL('image/webp',.89)
    })
    assert(portraits.entrance[id].length>14000)
  }
  assert.equal(b.errors.length,0)
  await writeFile('src/ui/room-covers.generated.json',JSON.stringify(portraits)+'\n')
  console.log('Room covers',Object.keys(portraits),JSON.stringify(portraits).length)
}finally{await b.browser.close()}
