import {openBrowser,frames,measure,save} from './browser.mjs'
const {page,browser,info,errors,go}=await openBrowser(Number(process.env.W)||1440,Number(process.env.H)||900)
try{
  const load=await go('freeze&clean&'+(process.env.SCENE||'')),out={...await info(),load,views:{},errors}
  for(const id of (process.env.SHOTS||'station platform valley clifftop all fields street window tunnel').split(' ')){
    await page.evaluate(id=>{
      const {camera:c,rail,stage}=game
      if(id==='clifftop')c.frame({eye:[-2204,7,19],target:[-2112,-21,47],fov:48,aperture:.27},true)
      else if(id==='window')c.ride('window')
      else c.preset(id,true,true)
    },id)
    await frames(page,12)
    for(const mode of (process.env.MODES||'4').split(' ')){
    await page.evaluate(mode=>{
      const s=game.stage,t=s.renderTarget
      if(mode.includes('full'))s.materials.detail.enabled=false
      else s.materials.detail.enabled=true
      const aa=parseInt(mode)
      if(t.samples!==aa){t.dispose();t.samples=aa}
    },mode)
    await frames(page,4)
    const m=await measure(page,Number(process.env.N)||90)
    const detail=await page.evaluate(async ()=>{
      const s=game.stage,r=s.renderer,g=r.getContext()
      const ext=g.getExtension('EXT_disjoint_timer_query_webgl2')
      const original=r.render,renderBuffer=r.renderBufferDirect
      const results={},profiles={},queries=[]
      let pass='',record=false
      r.renderBufferDirect=function(camera,scene,geo,mat,mesh,group){
        if(record){
          const a=profiles[pass]??={},b=a[mesh.name||'post']??=[0,0]
          b[0]++;b[1]+=Math.min(geo.drawRange.count,geo.index?.count??geo.attributes.position.count)/3*(mesh.count??1)
        }
        return renderBuffer.call(this,camera,scene,geo,mat,mesh,group)
      }
      r.render=function(scene,camera){
        pass=scene===s.scene?(camera===s.camera?'main':camera===s.shadowCam?'shadow':'reflection'):
          scene===s.accumulation?'history':scene===s.defocus?'near':scene===s.fullscreen?'lens':'other'
        const q=ext&&g.createQuery()
        if(q)g.beginQuery(ext.TIME_ELAPSED_EXT,q)
        original.call(this,scene,camera)
        if(q){g.endQuery(ext.TIME_ELAPSED_EXT);queries.push([pass,q])}
      }
      for(let i=0;i<24;i++){record=i===2;await new Promise(requestAnimationFrame)}
      r.render=original;r.renderBufferDirect=renderBuffer
      for(let i=0;i<30&&queries.length;i++){
        if(g.getQueryParameter(queries.at(-1)[1],g.QUERY_RESULT_AVAILABLE))break
        await new Promise(requestAnimationFrame)
      }
      const disjoint=ext&&g.getParameter(ext.GPU_DISJOINT_EXT)
      for(const [p,q] of queries){
        if(!disjoint&&g.getQueryParameter(q,g.QUERY_RESULT_AVAILABLE)){
          (results[p]??=[]).push(g.getQueryParameter(q,g.QUERY_RESULT)/1e6)
        }
        g.deleteQuery(q)
      }
      const ms={}
      for(const [k,v] of Object.entries(results))ms[k]=+v.sort((a,b)=>a-b)[Math.floor(v.length/2)].toFixed(3)
      return {profiles,ms,disjoint}
    })
    out.views[process.env.MODES?id+'-'+mode:id]={...m,...detail}
    console.log(id,mode,m.fps,m.p95ms,m.calls,m.triangles,JSON.stringify(detail.ms))
    await save(process.argv[2]??'.work/profile.json',out)
    }
  }
}finally{await browser.close()}
