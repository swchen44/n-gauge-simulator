// Compare identical cameras on the low-power profile. No interpolation,
// previous frames, synthetic visibility masks or changes to the scene.
import {openBrowser,frames,save} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {join} from 'node:path'
const dir=process.argv[2]||'.work/efficiency'
const r=await openBrowser(844,390)
const report={views:{}},p=r.page
try{
  const cdp=await p.context().newCDPSession(p)
  report.bootstrap=await r.go('freeze&quality=eco')
  report.start=await cdp.send('Runtime.getHeapUsage')
  report.info=await r.info()
  await cdp.send('HeapProfiler.collectGarbage')
  report.settled=await cdp.send('Runtime.getHeapUsage')
  report.mesh=await p.evaluate(()=>{
    let bytes=0,triangles=0,instances=0
    const seen=new Set()
    game.stage.scene.traverse(node=>{
      if(!node.isMesh)return
      const g=node.geometry
      for(const attribute of [g.index,node.instanceMatrix,...Object.values(g.attributes)])if(attribute&&!seen.has(attribute)){
        bytes+=attribute.array.byteLength;seen.add(attribute)
      }
      instances+=node.count??1
      const n=g.userData.fullCount??g.index?.count??g.attributes.position.count
      triangles+=n*(node.count??1)/3
    })
    return {triangles,bytes,instances,heights:game.ground.heights.length}
  })
  assert.equal(report.mesh.heights,164472)
  assert(report.mesh.bytes<96*1024**2)
  const ids=await p.evaluate(()=>game.rail.layout.shots.map(q=>q.id).concat('window','cab','follow'))
  for(const id of ids){
    const row=await p.evaluate(id=>{
      const {camera,stage:s}=game,r=s.renderer,g=r.getContext()
      s.still.enabled=false
      if(['window','cab','follow'].includes(id))camera.ride(id,1)
      else camera.preset(id,true,true)
      camera.update(0)
      s.frame(0)
      const w=g.drawingBufferWidth,h=g.drawingBufferHeight
      const capture=enabled=>{
        s.tiles.enabled=enabled
        s.frame(0,true)
        const data=new Uint8Array(w*h*4)
        g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,data)
        return {...s.sceneStats,data}
      }
      const {data:a,...before}=capture(false)
      const {data:b,...after}=capture(true)
      let max=0,diff=0,count=0
      for(let i=0;i<a.length;i++){
        const delta=Math.abs(a[i]-b[i])
        if(delta)count++
        max=Math.max(max,delta)
        diff+=delta
      }
      return {before,after,max,count,mean:diff/a.length,gl:g.getError()}
    },id)
    report.views[id]=row
    console.log(id,row.before.triangles,row.after.triangles,row.max,row.count)
    assert.equal(row.gl,0)
    assert(row.after.triangles<=row.before.triangles)
    assert(row.mean<.001&&row.max<=4,id+' clipping changed visible surfaces')
  }
  await p.evaluate(()=>{game.stage.still.enabled=true;game.camera.preset('station',true,true)})
  await frames(p,7)
  report.withBackground=await p.evaluate(()=>game.stage.sceneStats)
  assert(report.withBackground.triangles<report.views.station.after.triangles)
  assert.deepEqual(r.errors,[])
}finally{
  await save(join(dir,'efficiency.json'),{...report,errors:r.errors,warnings:r.warnings})
  await r.browser.close()
}
