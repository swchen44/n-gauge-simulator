// Recreate the Falkental plates in one instance of the offline player.
// All camera positions and train starts below are also in the visitor UI.
import {openBrowser,frames,save} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {mkdir,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join} from 'node:path'

const dir=process.argv[2]||'.work/falkental-qa/photos'
await mkdir(dir,{recursive:true})
const file=process.env.URL||'dist/index.html'
const sha256=/^https?:/.test(file)?null:createHash('sha256').update(await readFile(file)).digest('hex')
const run=await openBrowser(1920,1080,file),p=run.page
const report={sha256,shots:[],errors:run.errors,warnings:run.warnings}
try{
  report.start=await run.go('room=02&clean&freeze&quality=high&time=daytime&lang=zh-TW')
  report.environment=await run.info()
  async function capture(id,view=id,journey='',sec=0,time='daytime'){
    await p.evaluate(({view,journey,sec,time})=>{
      const {stage,rail,ui,camera,studio}=game
      if(journey)ui.journey(journey)
      rail.paused=false
      if(sec)rail.tick(sec)
      rail.paused=true
      if(view)camera.preset(view,true,true)
      studio.query(new URLSearchParams({time}))
      camera.illuminate(true)
      stage.pausedFrame.invalidate()
    },{view,journey,sec,time})
    await frames(p,24)
    const meta=await p.evaluate(()=>{
      const {stage:s,rail:r,camera:c,studio}=game
      return {room:r.layout.id,ui:!document.querySelector('#ui').hidden,view:c.view,
        eye:s.camera.position.toArray(),target:s.aim.toArray(),fov:s.camera.fov,aperture:s.aperture,focus:s.focus,
        minute:studio.minute,night:s.night,selected:r.selected,traffic:[...r.trains.values()].map(t=>[t.route.id,t.stock.id,t.s,t.dir,t.chosenCar]),
        t:r.time,pause:r.paused,webgl:s.renderer.getContext().getError()}
    })
    assert.equal(meta.room,'02')
    assert(!meta.ui&&meta.pause)
    assert.equal(meta.webgl,0)
    const link='room=02&'+[journey&&'journey='+journey,view&&'view='+view,time!=='daytime'&&'time='+time].filter(Boolean).join('&')
    await p.screenshot({path:join(dir,id+'.png')})
    report.shots.push({id,link,sec,...meta})
    console.log(id,meta.view,Math.round(meta.minute))
  }
  for(const id of ['terraces','all','aisle','valley','station','platform','porter','street','square','cheese','ibex','castle','wheel','controls','service','top'])await capture(id)
  await capture('night','night','',0,'midnight')
  for(const [journey,sec] of Object.entries({ascent:4,trestle:0,waterfall:0,viaduct:1.75,portal:2,tunnel:2.2,driver:0,allegra:0,gallery:5,
    arcade:3.25,snowline:5.4,summit:5,bernina:4,meeting:4,ravine:1.75,crocodile:0,heidi:5.15}))
    await capture(journey,'',journey,sec)
  await capture('lamps','station','meeting',4,'twilight')
  assert.deepEqual(run.errors,[])
}finally{
  await save(join(dir,'photos.json'),report)
  await run.browser.close()
}
