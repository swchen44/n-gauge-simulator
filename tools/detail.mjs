import assert from 'node:assert/strict'
import {openBrowser,measure,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const dir=process.argv[2]||'.work/detail'
await mkdir(dir,{recursive:true})
const run=await openBrowser(1440,900),p=run.page
try{
  await run.go('freeze&clean')
  const report={environment:await run.info(),views:{}}
  for(const view of ['all','station','valley','fields']){
    const scores=await p.evaluate(id=>{
      const {stage:s,camera}=game,c=s.camera
      camera.preset(id,true,true)
      const gl=s.renderer.getContext()
      const samples=[],counts=[],w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      for(const detail of [false,true]){
        s.materials.detail.enabled=detail
        s.savedFrame=false;s.jitter=0
        for(let i=0;i<15;i++)s.frame(0,i!==0)
        counts.push(s.sceneStats.triangles)
        const data=new Uint8Array(w*h*4)
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
        samples.push(data)
      }
      let d=0,n=0,squared=0
      const distribution=new Uint32Array(256)
      for(let j=0;j<samples[0].length;j+=4){
        for(let k=0;k<3;k++){
          const diff=Math.abs(samples[0][j+k]-samples[1][j+k])
          distribution[diff]++
          d+=diff;squared+=diff*diff;n++
        }
      }
      let p99=0,total=0
      for(let i=0;i<256;i++){total+=distribution[i];if(total>=n*.99){p99=i;break}}
      return {counts,mean:+(d/n).toFixed(4),rms:+Math.sqrt(squared/n).toFixed(3),p99,psnrDb:+(10*Math.log10(255**2*n/squared)).toFixed(2)}
    },view)
    console.log(view,scores)
    for(const enabled of [false,true]){
      const label=enabled?'adaptive':'full'
      await p.evaluate(enabled=>game.stage.materials.detail.enabled=enabled,enabled)
      await frames(p,18)
      if(view==='all')await p.screenshot({path:join(dir,label+'.png')})
      scores[label]=await measure(p,120)
    }
    report.views[view]=scores
  }
  report.tree=await p.evaluate(()=>{
    const {stage:s,camera:c}=game
    c.preset('all',true,true)
    const treeList=s.catalog.items.filter(i=>i.sku==='24-564'&&i.pos[0]<-1490&&i.pos[2]>403&&i.size[1]>49)
    const probe=(part)=>{
      for(const factor of [.63,.77,.53,.81,.39]){
        const v=s.aim.clone().fromArray(part.pos)
        v.y+=part.size[1]*factor
        v.project(s.camera)
        const point=[Math.round((v.x+1)*s.width*.5),Math.round((1-v.y)*s.height*.5)]
        const p=s.pick(...point)
        if(p?.id===part.id)return {point,sku:p.sku,key:p.key}
      }
    }
    for(const tree of treeList.slice(0,16)){
      c.preset('all',true,true)
      const whole=probe(tree)
      if(!whole)continue
      const [x,y,z]=tree.pos
      c.frame({eye:[x-98,y+66,z+111],target:[x,y+tree.size[1]*.63,z],fov:35,aperture:.6},true)
      const close=probe(tree)
      if(close)return {whole,close,pos:tree.pos}
    }
    return null
  })
  console.log(report.tree)
  report.webgl=await p.evaluate(()=>game.stage.renderer.getContext().getError())
  report.errors=run.errors;report.warnings=run.warnings
  await save(join(dir,'detail.json'),report)
  assert(report.tree&&report.tree.whole.key===report.tree.close.key)
  assert.equal(report.webgl,0);assert.equal(run.errors.length,0)
}finally{await run.browser.close()}
