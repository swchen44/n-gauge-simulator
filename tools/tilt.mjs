import {openBrowser,frames,save} from './browser.mjs'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
const out=process.argv[2]||'.work/bank',r=await openBrowser(),p=r.page
await mkdir(out,{recursive:true})
const report={cases:[]}
try{
  await r.go('freeze&view=bend&clean')
  const tilt=await p.evaluate(()=>{
    const t=game.rail.active
    t.s=t.route.path.pieces.find(q=>q.id==='A-022').s+112+(864-148)/2
    t.chosenCar=0
    return t.stock.tilt
  })
  for(const [mode,bank] of [['bend',false],['bend',true],['cab',false],['cab',true],['window',true]]){
    const name=mode+(bank?'-tilting':'-fixed')
    await p.evaluate(({bank,tilt,mode})=>{
      const {rail:r,camera:c}=game
      r.active.stock.tilt=bank?tilt:undefined
      if(mode!=='bend')c.ride(mode,1)
    },{bank,tilt,mode})
    await frames(p,21)
    const data=await p.evaluate(()=>{
      const {stage:s,fleet}=game
      const model=fleet.models.get('A'),car=model.state[0],actor=model.parts[0]
      const vertical=frame=>frame.matrixWorld.elements.slice(4,7)
      const up=vertical(actor.body)
      return {car:car.pose,roll:car.roll*180/Math.PI,s:car.s,camera:s.camera.up.toArray(),up,
        gear:actor.trucks.map(a=>vertical(a.group)),at:actor.body.localToWorld(actor.body.position.clone().set(0,car.axis,0)).toArray(),
        secondary:fleet.models.get('B').state.map(a=>a.roll)}
    })
    const {up,camera,car}=data
    assert.deepEqual(data.gear,[[0,1,0],[0,1,0]])
    assert(Math.abs(data.at[0]-car.x)<.00001&&Math.abs(data.at[2]-car.z)<.00001)
    assert(data.secondary.every(q=>q===0))
    if(bank)assert(data.roll>1.7&&data.roll<1.75)
    else assert.equal(data.roll,0)
    if(mode!=='bend')assert(up.every((v,i)=>Math.abs(v-camera[i])<.00001))
    await p.screenshot({path:join(out,name+'.png')})
    report.cases.push({name,...data})
    console.log(name,data.roll)
  }
  assert.deepEqual(r.errors,[])
}finally{
  await save(join(out,'tilt.json'),{...report,environment:await r.info(),errors:r.errors,warnings:r.warnings})
  await r.browser.close()
}
