// Build the fallback guide from the actual opening scene, in one operation:
// an orthographic photograph and the *same* installed parts (including shared
// materials). No prices or guessed replacement packaging are introduced.
import {openBrowser} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const r=await openBrowser(1440,900),p=r.page
const id=process.argv.includes('--maeklong')?'08':process.argv.includes('--ofoten')?'07':process.argv.includes('--mesa')?'06':process.argv.includes('--london')?'05':process.argv.includes('--sylt')?'04':process.argv.includes('--alishan')?'03':process.argv.includes('--alpine')?'02':'01'
const serviceView=id!=='01',dir=serviceView?'.work/room'+id:'.work'
await mkdir(dir,{recursive:true})
try{
  await r.go('room='+id+'&view=top&freeze&quality=high&time=daytime')
  const data=await p.evaluate(()=>{
    const {stage:s,rail,bill}=game,c=s.camera
    const [w,,d]=rail.layout.table
    const width=2880,height=Math.round(width*d/w)
    s.resize(width,height,1)
    c.position.set(0,4000,0);c.up.set(0,0,-1)
    s.aim.set(0,0,0);c.lookAt(s.aim);c.updateMatrixWorld()
    c.near=1;c.far=10000
    c.projectionMatrix.makeOrthographic(-w/2,w/2,d/2,-d/2,c.near,c.far)
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
    s.focus=4000;s.aperture=0;s.temporal=false;s.blurring=0
    s.frame(rail.time)
    const photo=s.renderer.domElement.toDataURL('image/webp',.86)
    let service
    if(rail.layout.id!=='01'){
      // The same vertical projection is used for covered tracks and
      // removable scenery. The paper view needs no GL context at all.
      s.serviceView(true)
      s.frame(rail.time)
      service=s.renderer.domElement.toDataURL('image/webp',.78)
    }
    s.serviceView(false,true)
    s.frame(rail.time)
    const bench=s.renderer.domElement.toDataURL('image/webp',.9)
    const fix=n=>Number(n.toFixed(4))
    const items=s.catalog.items.map((p,i)=>{
      if(p.id!==i+1)throw Error('Unexpected registry order')
      const name=p.key===p.sku+'@'+p.id?'':p.key
      const a=[p.sku,name,...p.pos.map(fix),...p.size.map(fix),+p.yaw.toFixed(7),p.qty]
      if(p.moving||p.underCover||p.materials||p.variant||p.note){
        a.push((p.moving?1:0)+(p.underCover?2:0))
        if(p.materials||p.variant||p.note)a.push(p.materials??null)
        if(p.variant||p.note)a.push(p.variant??null)
        if(p.note)a.push(p.note)
      }
      return a
    })
    return {photo,bench,service,items,bill:bill.csv(1),error:s.renderer.getContext().getError()}
  })
  assert.equal(data.error,0);assert.equal(r.errors.length,0)
  assert(data.photo.startsWith('data:image/webp,')||data.photo.startsWith('data:image/webp;base64,'))
  const path=process.argv.slice(2).find(s=>!s.startsWith('--'))||'src/rooms/'+id+'/plan.generated.json'
  assert(data.bench.startsWith('data:image/webp;base64,')&&data.bench!==data.photo)
  if(serviceView)assert(data.service.startsWith('data:image/webp;base64,')&&data.service!==data.photo)
  const json=JSON.stringify({photo:data.photo,bench:data.bench,service:data.service,items:JSON.stringify(data.items)})
  await writeFile(path,json+'\n')
  await writeFile(dir+'/tabletop-default.csv',data.bill)
  await writeFile(dir+'/tabletop.webp',Buffer.from(data.photo.split(',')[1],'base64'))
  await writeFile(dir+'/bench.webp',Buffer.from(data.bench.split(',')[1],'base64'))
  if(serviceView)await writeFile(dir+'/service.webp',Buffer.from(data.service.split(',')[1],'base64'))
  console.log('Launch catalogue',data.items.length,Buffer.byteLength(json),'bytes',data.photo.length)
}finally{await r.browser.close()}
