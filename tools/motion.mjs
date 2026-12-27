import {openBrowser,frames,measure,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const alpine=process.argv.includes('--alpine')
const dir=process.argv.slice(2).find(a=>!a.startsWith('--'))||'.work/motion'
await mkdir(dir,{recursive:true})
const run=await openBrowser(1440,900),p=run.page
try{
  await run.go('freeze&clean&quality=high&room='+(alpine?'02':'01'))
  const report={environment:await run.info()}
  for(const temporal of [false,true]){
    const name=temporal?'temporal':'spatial'
    // The subpixel motion test uses a single synchronous, deterministic
    // sequence. It is separate from wall-clock frame measurements below.
    const sample=await p.evaluate(temporal=>{
      const {stage:s,rail:r,camera}=game,c=s.camera
      s.temporal=temporal;s.jitter=0;s.savedFrame=false
      const gl=s.renderer.getContext()
      camera.preset('station',true,true)
      r.paused=true
      for(const flow of r.layout.traffic){
        const t=r.trains.get(flow.circuit)
        Object.assign(t,{s:flow.center,dir:flow.dir,v:flow.speed,requested:t.route.speed,hold:flow.hold})
      }
      r.time=0;game.fleet.update(r)
      const zones=r.layout.id==='02'?[[117,360,222,112],[641,214,329,125],[953,582,300,140]]
        :[[100,442,215,92],[467,348,371,109],[833,541,275,121]]
      const buffers=zones.map(([,,w,h])=>new Uint8Array(w*h*4))
      const base=c.projectionMatrix.elements[8]
      const data=zones.map(()=>[])
      for(let i=-20;i<49;i++){
        const shift=Math.max(i,0)*.125
        c.projectionMatrix.elements[8]=base+2*shift/s.width
        s.frame(0,i!==-20)
        if(i<0)continue
        zones.forEach(([x,y,w,h],k)=>{
          const b=buffers[k]
          gl.readPixels(x,s.height-y-h,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b)
          const lum=new Float32Array((w-12)*h)
          for(let j=0;j<h;j++)for(let u=8;u<w-4;u++){
            const v=u-shift,a=(Math.floor(v)+j*w)*4,beta=v-Math.floor(v)
            lum[(w-12)*j+u-8]=(.25*b[a]+.6*b[a+1]+.15*b[a+2])*(1-beta)+(.25*b[a+4]+.6*b[a+5]+.15*b[a+6])*beta
          }
          data[k].push(lum)
        })
      }
      c.projectionMatrix.elements[8]=base
      return data.map((list,k)=>{
        let d=0,n=0,total=0,count=0
        for(let i=1;i<list.length;i++){
          const a=list[i],b=list[i-1]
          for(let j=0;j<a.length;j++){
            const f=Math.abs(a[j]-b[j])
            d+=f*f;n++;total+=f;count+=Number(f>10)
          }
        }
        return {crop:zones[k],rms:+Math.sqrt(d/n).toFixed(3),meanAbsolute:+(total/n).toFixed(3),above10pct:+(count/n*100).toFixed(4)}
      })
    },temporal)
    await frames(p,20)
    await p.screenshot({path:join(dir,name+'.png')})
    await p.evaluate(()=>game.rail.paused=false)
    await frames(p,12)
    const results={temporal,subpixel:sample,performance:await measure(p,240)}
    report[name]=results
    console.log(name,JSON.stringify(results))
  }
  report.errors=run.errors;report.warnings=run.warnings
  await save(join(dir,'motion.json'),report)
}finally{await run.browser.close()}
