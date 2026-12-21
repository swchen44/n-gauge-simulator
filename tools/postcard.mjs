import {openBrowser,frames,save} from './browser.mjs'
import {readFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const out=process.argv[2]||'.work/postcard'
await mkdir(out,{recursive:true})
const r=await openBrowser(),p=r.page,report={downloads:[],layouts:[]}
p.setDefaultTimeout(6000)
const click=q=>p.locator(q).first().click()
const press=k=>p.keyboard.press(k)
const snap=k=>p.screenshot({path:join(out,k+'.png')})
const form=async name=>{
  await p.waitForSelector('#souvenir[open]')
  await frames(p,2)
  const status=await p.evaluate(()=>{
    const s=document.querySelector('#souvenir'),c=s.querySelector('canvas'),b=c.getBoundingClientRect()
    const ok=[s,c,...s.querySelectorAll('button')].every(e=>{
      const b=e.getBoundingClientRect()
      return b.x>=-1&&b.y>=-1&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1&&e.scrollWidth<=e.clientWidth+2
    })
    return {w:innerWidth,h:innerHeight,ok,cw:c.width,ch:c.height,show:[b.width,b.height],ratio:(c.width/c.height)/(b.width/b.height)}
  })
  report.layouts.push({name,...status})
  console.log(name,status)
  await snap(name)
  assert(status.ok)
  assert(Math.abs(status.ratio-1)<.016)
}
async function download(id){
  const ready=p.waitForEvent('download')
  await click('[data-save]')
  const file=await ready
  const path=join(out,id+'.png')
  await file.saveAs(path)
  const img=await readFile(path)
  assert.equal(img.toString('ascii',1,4),'PNG')
  const dimensions=[img.readUInt32BE(16),img.readUInt32BE(20)]
  assert.deepEqual(dimensions,await p.evaluate(()=>{const c=document.querySelector('#souvenir canvas');return [c.width,c.height]}))
  report.downloads.push({id,name:file.suggestedFilename(),dimensions,bytes:img.length})
}
try{
  report.start=await r.go('view=opposite&freeze')
  await click('[data-do=camera]')
  await click('[data-do=photo]')
  await p.locator('#souvenir input').fill('夏天，從水瀨川出發')
  await form('print-zh')
  await download('card')
  await click('[data-kind=photo]')
  await form('plain-zh')
  await download('photo')
  await click('[data-kind=postcard]')
  assert.equal(await p.locator('#souvenir input').inputValue(),'夏天，從水瀨川出發')
  await press('Escape')
  await click('[data-lang="1"]')
  await press('e')
  await press('h')
  await press('p')
  await frames(p,8)
  const start=await p.evaluate(()=>game.rail.active.s)
  await press('k')
  await form('window-en')
  const shot=await p.evaluate(()=>document.querySelector('#souvenir canvas').toDataURL().length)
  await download('window')
  assert((await p.evaluate(()=>game.rail.active.s))<start)
  assert.equal(shot,await p.evaluate(()=>document.querySelector('#souvenir canvas').toDataURL().length))
  await click('#souvenir .dismiss')
  assert(await p.evaluate(()=>game.ui.hidden))
  await press('h')
  for(const [width,height] of [[844,390],[640,360],[568,320],[1024,768],[1920,1080]]){
    await p.setViewportSize({width,height})
    await frames(p,9)
    await press('k')
    await form('print-'+width)
    await click('#souvenir .dismiss')
  }
  assert.deepEqual(r.errors,[])
} catch(e){
  await snap('failure');report.failure=String(e)
  throw e
} finally{
  await save(join(out,'postcard.json'),{...report,environment:await r.info(),errors:r.errors,warnings:r.warnings})
  await r.browser.close()
}
