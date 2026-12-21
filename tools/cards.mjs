// The photographs in the album are taken inside the operable room. No
// downloads, external illustrations or runtime network access are involved.
import {openBrowser,frames,save} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'.work/cards',publish=process.argv.includes('--publish')
const mode=process.argv.includes('--ride')?'ride':process.argv.includes('--side')?'side':'portrait'
const windowSide=process.argv.includes('--left')?-1:1
const items=process.argv.filter(s=>/^\d+$/.test(s)).map(Number)
await mkdir(folder,{recursive:true})
const run=await openBrowser(928,510),p=run.page
try{
  await run.go('freeze&clean')
  const record=await p.evaluate(()=>{
    const r=game.rail
    r.trains.clear()
    return {cards:r.layout.catalogue.map(({id,car,stock})=>({id,car,stock}))}
  })
  const images={}
  for(const e of record.cards){
    if(items.length&&!items.includes(e.id))continue
    const data=await p.evaluate(({e,mode})=>{
      const {rail:r,stage:s,camera:c}=game
      const m=r.model(e.stock),L=m.lengths.reduce((a,b)=>a+b,0),len=m.lengths[e.car]
      if(r.trains.has('A'))r.remove('A')
      const problem=r.place('A',m.id,-1,false,true)
      if(problem)throw Error(e.stock+' '+problem)
      const train=r.active
      const side=e.car>0||mode==='side'
      let front=side?-164-len*.5:-182
      let fov=26,aperture=1.29
      if(m.id==='CT273'&&!side)aperture=1.65
      if(e.car===0&&mode!=='side'&&len<=70)front=-141
      const center=front+(m.id==='CT273'&&!side?59:len*.5)
      train.s=train.route.stop.s+front+L*.5-m.lengths.slice(0,e.car).reduce((a,b)=>a+b,0)
      train.entry=e.id
      if(m.vehicles?.[e.car].seat)train.chosenCar=e.car
      const z=train.route.path.at(train.route.stop.s).z
      c.preset('station',true,true)
      const h=side?Math.max(85,Math.min(157,len*1.12)):Math.max(86,Math.min(171.1,len*1.34))
      const eye=side?[center-h*.447,15+h*.22,z+h*1.17]:[front-h*.673,13+h*.287,z+h*.854]
      const target=[side?center:front+Math.min(len*.452,h*.33),13.62,z]
      const river=[3,6,12,16,18,21,24,26,28,31,37,48,50,51].includes(e.id)
      if(mode==='portrait'&&[8,15,20,23,25,27,39,40,45,49].includes(e.id)){c.night=.64;s.night=.64}
      if(mode==='portrait'&&side&&!river){
        // Keep the lens on the railway side of the woodland walk. Slightly
        // vary elevation and rake so consecutive pages show different details.
        const rake=e.id%3===1?.441:e.id%3===2?-.308:.218
        eye[0]=center-h*rake
        eye[1]=13.62+h*(e.id%2?.285:.191)
        eye[2]=z+h*.774
        fov=38.2
        aperture=.493
        const at=new Map([[35,-850],[41,-850],[44,-854]]).get(e.id)
        if(at!==undefined){
          // Across the table looking south, at the edge of the farms.
          const t=train.route.path.project(at,-1007).s
          const here=train.route.path.at(t)
          train.s+=t-train.route.stop.s-center
          for(const a of [eye,target]){
            a[0]=here.x-(a[0]-center)
            a[2]=here.z-(a[2]-z)
          }
          eye[1]+=9.31
        }
      }
      if(mode==='portrait'&&river){
        const path=train.route.path,at=path.named('girder1').s
        const z0=path.at(at).z,x0=path.at(at).x
        const advance=len>98?(side?188-len*.5:168):57-(center-front)
        train.s+=at-train.route.stop.s-front+advance
        for(const a of [eye,target]){
          const x=a[0]
          a[0]=x0-(a[2]-z)
          a[2]=z0+advance+(x-front)
        }
        eye[1]+=6
      }
      const focus=Math.hypot(eye[0]-target[0]-(river?-3.1:side?0:-len*.187),eye[1]-target[1],eye[2]-target[2]-(river?(side?0:-len*.187):3.1))
      c.frame({eye,target,fov,focus,aperture},true)
      return {eye,target,focus,aperture}
    },{e,mode})
    await frames(p,5)
    if(mode==='ride')await p.evaluate(side=>{
      const c=game.camera
      c.mode='orbit';c.ride('window',side)
    },windowSide)
    await frames(p,11)
    const result=await p.evaluate(({e})=>{
      const {stage:s,rail:r,fleet,bill}=game
      const model=fleet.models.get('A')
      const canvas=document.createElement('canvas')
      canvas.width=640;canvas.height=352
      s.frame(0)
      const ctx=canvas.getContext('2d')
      ctx.drawImage(s.renderer.domElement,0,0,640,352)
      return {stock:model.train.stock.id,car:r.active.chosenCar,slots:s.motion.size,balance:bill.trainBoxes,
        ids:model.items.map(q=>[q.key,q.sku]),letterRow:s.catalog.letters.y,
        gl:s.renderer.getContext().getError(),geometries:s.renderer.info.memory.geometries,
        picture:canvas.toDataURL('image/webp',.898)}
    },{e})
    const {picture,...logged}=result
    assert.equal(result.stock,e.stock)
    assert.equal(logged.gl,0)
    assert.ok(logged.balance>0)
    assert.equal(logged.ids.length,logged.slots)
    assert.ok(logged.ids[e.car])
    e.shot={...data,...logged}
    images[e.id]=picture
    await writeFile(join(folder,e.id+'.webp'),Buffer.from(picture.split(',')[1],'base64'))
    console.log(e.id,e.stock,e.car,result.letterRow,result.geometries)
  }
  if(publish){
    assert.equal(Object.keys(images).length,record.cards.length)
    assert.equal(mode,'portrait')
    await writeFile('src/rooms/01/album.generated.json',JSON.stringify(images)+'\n')
  }
  await save(join(folder,'index.json'),{...record,errors:run.errors,warnings:run.warnings})
  assert.equal(run.errors.length,0)
}finally{await run.browser.close()}
