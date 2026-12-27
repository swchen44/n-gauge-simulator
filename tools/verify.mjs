// Run Chrome test cases serially, so one performance sample cannot
// compete for the GPU with a different camera or a second renderer.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { strict as assert } from 'node:assert'

const alpine=process.argv.includes('--alpine')
const [out=alpine?'.work/falkental-qa':'.work/checks',...only]=process.argv.slice(2).filter(k=>k!=='--alpine')
await mkdir(out,{recursive:true})
const tests=alpine?[
  ['clearances','sweep.json','--alpine'],['alpine-ground','ground.json','--strict','--motion'],
  ['alpine-camera','camera.json'],['alpine-lining','linings.json','--strict'],
  ['alpine-cabin','cabin.json'],['alpine-wire','wire.json'],['alpine-print','print'],
  ['alpine-roster','roster'],
  ['lighting','lighting','--alpine'],['motion','motion','--alpine'],['trails','trails','--alpine'],
  ['sizes','sizes','--alpine'],['recovery','recovery','--alpine'],['efficiency','efficiency','--alpine'],['alpine-check','interactions'],
  ['space'],['shadows'],['alpine-journeys','journeys'],['alpine-desk','desk'],['alpine-drive','driving']
]:[
  ['clearances','sweep.json'],['landcheck','ground.json'],['plots','plots.json'],['wirecheck','wire.json'],
  ['lighting','final-lighting'],['motion','final-motion'],['trails'],['detail','final-detail'],['efficiency'],
  ['atlas'],['areas'],['shopping'],['inventory'],['studio'],['clockcheck'],['paused'],['recovery'],['lights'],['cabin'],['tilt'],['service'],['sizes'],['boarding','touch'],['postcard'],
  ['links'],['play'],['collection'],['walking'],['locales'],['windows','left','--left'],['windows','right'],['drive']
]
const summary={build:process.env.VERIFY_PAGE||'dist/index.html',room:alpine?'02':'01',node:process.version,checks:[]}
const buildId=async()=>createHash('sha256').update(await readFile(summary.build)).digest('hex')
if(!/^https?:\/\//i.test(summary.build))summary.sha256=await buildId()
const result=async name=>JSON.parse(await readFile(join(out,name),'utf8'))
const empty=(list,what)=>assert.equal(list.length,0,what)
async function evaluate(name,folder){
  if(name==='clearances'){
    const r=await result(folder)
    empty(r.hits,'swept volume');empty(r.outsideTable,'table bounds')
  }
  if(name==='wirecheck'){
    const data=await result(folder)
    assert(data.minimumVerticalAllowance>0)
    for(const p of Object.values(data.paths))for(const c of Object.values(p.collectors)){
      assert(c.margin>0);assert.equal(c.missed,0)
    }
  }
  if(name==='landcheck'){
    const r=await result(folder)
    assert.equal(r.townAndFarms.fail,0)
    empty(r.trees.above,'tree roots');empty(r.vehicleOrigins.errors,'road vehicles')
  }
  if(name==='plots'){
    const r=await result(folder)
    empty(r.collisions,'footprints');empty(r.centres,'plantings and furniture')
  }
  if(name==='sizes'){
    const r=await result(join(folder,'layout.json'))
    empty(r.errors,'browser');empty(r.failures,'overflow')
  }
  if(name==='lighting'||name==='motion'){
    const r=await result(join(folder,name==='lighting'?'performance.json':'motion.json'))
    empty(r.errors,'browser')
    if(name==='motion')for(const method of [r.spatial,r.temporal])
      for(const crop of method.subpixel)assert(crop.rms>0,'No image in motion crop')
  }
  if(name==='alpine-check'){
    const r=await result(join(folder,'check.json'))
    empty(r.errors,'browser')
    for(const lang of ['zh-TW','en'])assert.equal(r.passes.filter(p=>p.lang===lang).length,5)
  }
  if(name==='windows'){
    const r=await result(join(folder,'positions.json'))
    assert.equal(r.stats.length,135)
    for(const p of r.stats)assert(p.visible.some(k=>k&&!k.startsWith('A-')),p.id+' '+(p.i+1))
  }
}
for(const [name,folder=name,...args] of tests){
  if(only.length&&!only.includes(name)&&!only.includes(folder))continue
  const start=Date.now()
  console.log('Starting',name,folder)
  const item={name,folder}
  try{
    const code=await new Promise((done,fail)=>{
      const task=spawn(process.execPath,['tools/'+name+'.mjs',join(out,folder),...args],{
        stdio:'inherit',env:{...process.env,URL:summary.build}
      })
      task.on('error',fail);task.on('exit',done)
    })
    assert.equal(code,0,'exit status')
    await evaluate(name,folder)
    if(summary.sha256)assert.equal(await buildId(),summary.sha256,'Build changed during verification')
    item.status='ok'
  }catch(e){
    item.status='failed';item.error=String(e)
    console.error(name,item.error)
    process.exitCode=1
  }
  item.seconds=(Date.now()-start)/1000
  console.log('Finished',folder,item.status,item.seconds)
  summary.checks.push(item)
  const file=only.length?'partial.json':'suite.json'
  await writeFile(join(out,file),JSON.stringify(summary,null,2)+'\n')
}
assert(summary.checks.length,'Unknown test group')
