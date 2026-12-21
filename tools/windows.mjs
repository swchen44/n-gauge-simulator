import {openBrowser,frames,save} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'.work/windows'
const ids=process.argv.slice(3).filter(x=>x!=='--left')
const side=process.argv.includes('--left')?-1:1
const run=await openBrowser(844,504),p=run.page
const stats=[]
try{
  await mkdir(folder,{recursive:true})
  await run.go('freeze&clean')
  const lineup=await p.evaluate(()=>{
    game.rail.trains.clear()
    return game.rail.layout.stock.map(m=>m.id)
  })
  for(const id of lineup){
    if(ids.length&&!ids.includes(id))continue
    const seats=await p.evaluate(id=>{
      const {rail:r}=game
      if(r.trains.size)r.remove('A')
      const issue=r.place('A',id,-1,false,true)
      if(issue)throw Error(issue)
      const m=r.active.stock
      return m.lengths.map((_,i)=>i).filter(i=>!m.vehicles||m.vehicles[i].seat||i===m.window.car)
    },id)
    for(const i of seats){
      await p.evaluate(i=>{
        const {rail:r}=game,t=r.active,m=t.stock
        t.s=t.route.stop.s-124+m.lengths.reduce((a,b)=>a+b,0)/2-m.lengths.slice(0,i).reduce((a,b)=>a+b,0)-m.lengths[i]/2
        t.chosenCar=i
      },i)
      await frames(p,2)
      await p.evaluate(side=>game.camera.ride('window',side),side)
      await frames(p,5)
      const {x,y,z,width,webp,slot,visible,inside}=await p.evaluate(()=>{
        const {stage:s,rail:r}=game
        s.frame(0)
        const buffer=document.createElement('canvas')
        buffer.width=508;buffer.height=304
        const g=buffer.getContext('2d')
        g.drawImage(s.renderer.domElement,0,0,508,304)
        const color=g.getImageData(0,0,508,304).data
        const width=new Set()
        // At the test position, the station name sign is white. A solid
        // bulkhead in front of it is easier to find by a contact sheet.
        for(let j=0;j<color.length;j+=4)if(color[j]>156&&color[j+1]>153&&color[j+2]>128)width.add(j/4%508)
        const slot=s.cabin.slot
        const inside=game.camera.side
        const visible=[]
        for(const px of [.35,.5,.65]){
          const part=s.pick(Math.round(s.width*px),Math.round(s.height*.5))
          visible.push(part?.key)
        }
        return {slot,visible,inside,x:s.camera.position.x,y:s.camera.position.y,z:s.camera.position.z,width:width.size,webp:buffer.toDataURL('image/webp',.9)}
      })
      assert.equal(inside,side);assert(slot>0)
      stats.push({id,i,x,y,z,width,visible,slot})
      await writeFile(join(folder,id+'-'+(i+1)+'.webp'),Buffer.from(webp.split(',')[1],'base64'))
    }
    console.log(id,seats.length,'views')
  }
  await save(join(folder,'positions.json'),{side,stats,errors:run.errors,warnings:run.warnings})
  assert.equal(run.errors.length,0)
}finally{await run.browser.close()}
