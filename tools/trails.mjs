import {openBrowser,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const dir=process.argv[2]||'.work/trails'
await mkdir(dir,{recursive:true})
const run=await openBrowser(),p=run.page
try{
  await run.go('freeze&view=platform&clean')
  const report=await p.evaluate(async()=>{
    const {stage:s,rail:r,fleet:f}=game
    const next=()=>new Promise(ok=>requestAnimationFrame(ok))
    const gl=s.renderer.getContext(),x=406,y=279,w=864,h=229
    const camera=game.camera
    const a=r.active
    const cases=[]
    function grab(){
      const data=new Uint8Array(w*h*4)
      gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
      return data
    }
    function diff(u,v){
      let total=0,count=0,n=0,large=0
      for(let k=0;k<u.length;k+=4){
        const d=Math.abs(.25*(u[k]-v[k])+.6*(u[k+1]-v[k+1])+.15*(u[k+2]-v[k+2]))
        total+=d*d;count+=Number(d>10);large+=Number(d>25);n++
      }
      return {rms:+Math.sqrt(total/n).toFixed(3),above10pct:+(count/n*100).toFixed(3),above25pct:+(large/n*100).toFixed(3)}
    }
    for(const speed of [12,40,85,120]){
      r.paused=true
      const mm=speed*1000000/3600/150/60
      const center=r.layout.traffic[0].center
      for(let j=22;j>=0;j--){
        a.s=center+mm*j;a.travelled=-mm*(22-j);a.v=speed
        f.update(r)
        await next()
      }
      const rolling=grab()
      for(let j=0;j<25;j++)await next()
      const settled=grab()
      cases.push({speed,mmPerFrame:+mm.toFixed(4),...diff(rolling,settled)})
    }
    return cases
  })
  const result={environment:await run.info(),report,errors:run.errors,warnings:run.warnings}
  await save(join(dir,'trails.json'),result)
  console.log(JSON.stringify(report))
}finally{await run.browser.close()}
