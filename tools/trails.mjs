import {openBrowser,save} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const alpine=process.argv.includes('--alpine')
const dir=process.argv.slice(2).find(a=>!a.startsWith('--'))||'.work/trails'
await mkdir(dir,{recursive:true})
const run=await openBrowser(),p=run.page
try{
  await run.go('freeze&quality=high&clean&'+(alpine?'room=02&view=station':'room=01&view=platform'))
  const report=await p.evaluate(alpine=>{
    const {stage:s,rail:r,fleet:f}=game
    const gl=s.renderer.getContext(),[x,y,w,h]=alpine?[460,168,840,254]:[406,279,864,229]
    const a=r.trains.get(alpine?'C':'A')
    const {center}=r.layout.traffic.find(flow=>flow.circuit===a.route.id)
    const cases=[]
    // Read in the same task that draws. When paused, later rAF callbacks
    // can see a discarded drawing buffer after the last converged frame.
    function grab(){
      const data=new Uint8Array(w*h*4)
      gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
      if(gl.getError()!==gl.NO_ERROR)throw Error('Could not read station pixels')
      let light=0
      for(let i=0;i<data.length;i+=4)light+=.25*data[i]+.6*data[i+1]+.15*data[i+2]
      const mean=+(light/(w*h)).toFixed(3)
      if(!(mean>1&&mean<254))throw Error('Empty exposure')
      return {data,mean}
    }
    function diff(u,v){
      let total=0,count=0,n=0,large=0
      for(let k=0;k<u.length;k+=4){
        const d=Math.abs(.25*(u[k]-v[k])+.6*(u[k+1]-v[k+1])+.15*(u[k+2]-v[k+2]))
        total+=d*d;count+=Number(d>10);large+=Number(d>25);n++
      }
      return {rms:+Math.sqrt(total/n).toFixed(3),above10pct:+(count/n*100).toFixed(3),above25pct:+(large/n*100).toFixed(3)}
    }
    r.paused=true
    for(const speed of alpine?[12,24,36,40]:[12,40,85,120]){
      const mm=speed*1000000/3600/r.layout.scale/60
      s.jitter=0;s.savedFrame=false
      for(let j=23;j>=0;j--){
        a.s=center-a.dir*mm*j;a.travelled=-a.dir*mm*j;a.v=speed
        f.update(r)
        s.frame(0,false)
      }
      const rolling=grab()
      // Three whole cycles of the eight offsets, with the same final pose,
      // running gear phase, projection, exposure and static shadow.
      for(let j=0;j<24;j++)s.frame(0,true)
      const settled=grab()
      cases.push({speed,mmPerFrame:+mm.toFixed(4),light:[rolling.mean,settled.mean],...diff(rolling.data,settled.data)})
    }
    return cases
  },alpine)
  const result={environment:await run.info(),report,errors:run.errors,warnings:run.warnings}
  await save(join(dir,'trails.json'),result)
  console.log(JSON.stringify(report))
  assert.deepEqual(run.errors,[])
  assert(report.every(r=>r.rms>0&&r.above25pct<10),'Unstable temporal image')
}finally{await run.browser.close()}
