import {openBrowser,frames,save} from './browser.mjs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const out=process.argv[2]||'.work/areas',base=process.env.URL||'dist/index.html'
await mkdir(out,{recursive:true})
const paperOnly=process.argv.includes('--guide')
const r=await openBrowser(1440,900,base),p=r.page,report={guide:[],room:[],files:[]}
p.setDefaultTimeout(12500)
const click=q=>p.locator(q).first().click()
const go=q=>p.goto((base.endsWith('html')?pathToFileURL(resolve(base)).href:base)+'?'+q)
async function done(){
  await p.waitForFunction(()=>!window.game?.camera.transition)
  await frames(p,9)
}
async function snap(id){
  await done()
  await p.screenshot({path:join(out,id+'.jpg'),quality:92})
}
const state=()=>p.evaluate(()=>{
  const parts=window.guide?.parts||game.ui.parts,site=parts.item
  return [parts.sku,site?.key,parts.locator.area,parts.locator.mode,parts.locator.group?.length,
    parts.locator.groups.flatMap(g=>g.members).length]
})
const size=()=>p.locator('[data-area-sku]').count()
async function sheet(rows,area){
  const [item]=await Promise.all([p.waitForEvent('download'),click('[data-map-csv]')])
  const file=item.suggestedFilename()
  assert(file.includes(area))
  await item.saveAs(join(out,file))
  const lines=(await readFile(join(out,file),'utf8')).trim().split('\r\n').map(s=>s.slice(1,-1).split('","'))
  assert.equal(lines.length,rows+1)
  for(const cols of lines)assert.equal(cols.length,19)
  report.files.push({file,rows})
  return lines
}
try{
  await go('guide&area=f4&lang=en')
  await p.waitForSelector('#areaSheet[open]')
  assert.equal(await size(),29)
  const lines=await sheet(29,'deck-F4')
  assert.deepEqual(lines.find(v=>v[4]==='20-000').slice(7,12),['2','2','pcs','0','94'])
  assert.equal(lines.find(v=>v[4]==='20-000')[13],'24')
  await p.selectOption('.areaStatus select','town')
  await snap('town-en')
  await click('[data-enlarge]')
  await snap('zoom-en')
  await click('[data-wide]')
  await click('[data-area-sku="23-476"]')
  await done()
  assert.deepEqual((await state()).slice(0,5),['23-476','23-476@2341','F4','above',1])
  await click('[data-do=nearby]')
  assert.equal(await size(),29)
  await click('[data-cell=F4]')
  await p.keyboard.press('ArrowDown')
  assert.equal(await p.locator('[data-cell=F5]').getAttribute('aria-pressed'),'true')
  await click('[data-layer=bench]')
  assert.equal(await size(),6)
  await snap('bench-en')
  await click('[data-area-sku="22-018BK"]')
  await done()
  assert.deepEqual((await state()).slice(2,5),['F5','range',2])
  await click('[data-do=nearby]')
  await click('[data-layer=shared]')
  assert.equal(await size(),9)
  await sheet(9,'shared')
  await click('[data-area-sku="T1345"]')
  await done()
  assert.equal((await state())[3],'overview')
  await click('[data-do=nearby]')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#areaSheet',{state:'detached'})
  assert.equal((await state())[0],'T1345')
  report.guide.push('area link, category, local CSV, arrow keys, mixed layers, zero-quantity and shared sites, keyboard dismissal')
  await go('guide&area=A3&lang=zh-TW')
  await p.waitForSelector('#areaSheet[open]')
  for(const [width,height] of [[568,320],[667,375],[844,390],[1024,768],[1440,900]]){
    await p.setViewportSize({width,height})
    const check=await p.evaluate(()=>{
      const root=document.querySelector('#areaSheet'),fail=[]
      for(const el of [root,...root.querySelectorAll('button, .areaList, .areaTable, .areaStatus, .areaHelp')]){
        if(el.offsetWidth&&el.scrollWidth>el.clientWidth+2)fail.push(el.className+el.innerText.slice(0,34))
      }
      return fail
    })
    assert.deepEqual(check,[],width+' wide')
  }
  const crops=await p.evaluate(()=>{
    const dialog=document.getElementById('areaSheet'),toggle=dialog.querySelector('[data-enlarge]')
    const errors=[]
    for(const layer of ['deck','bench']){
      dialog.querySelector('[data-layer='+layer+']').click()
      for(const [i,b] of [...dialog.querySelectorAll('[data-cell]')].entries()){
        b.click()
        toggle.click()
        const image=dialog.querySelector('picture img').getBoundingClientRect()
        const frame=dialog.querySelector('picture').getBoundingClientRect()
        errors.push(Math.abs(image.x+(i%10)*image.width/10-frame.x),Math.abs(image.y+Math.floor(i/10)*image.height/5-frame.y),
          Math.abs(image.width/10-frame.width),Math.abs(image.height/5-frame.height))
        toggle.click()
      }
    }
    return {crops:errors.length/4,maxErrorCSSpx:Math.max(...errors)}
  })
  report.guide.push(crops)
  assert(crops.maxErrorCSSpx<.3)
  if(!paperOnly){
    await r.go('area=F4&freeze&lang=zh-TW')
    await p.waitForSelector('#areaSheet[open]')
    await snap('area')
    await click('[data-layer=bench]')
    await click('[data-cell=F5]')
    await click('[data-area-sku="24-825"]')
    await done()
    assert.deepEqual((await state()).slice(2,5),['F5','range',4])
    await snap('wires')
    await click('[data-do=nearby]')
    await click('[data-layer=deck]')
    await click('[data-cell=A3]')
    assert.equal(await size(),18)
    await p.selectOption('.areaStatus select','bridge')
    await snap('valley')
    await click('[data-area-sku="20-430"]')
    await done()
    assert.deepEqual((await state()).slice(0,5),['20-430','C-040','A3','above',1])
    await snap('bridge')
    await click('[data-do=backParts]')
    await click('[data-do=byArea]')
    await click('[data-cell=F4]')
    await click('[data-area-sku="20-000"]')
    await done()
    assert.deepEqual((await state()).slice(2),['F4','range',2,2])
    await click('[data-site-tab=buyTab]')
    await p.fill('#owned','1')
    await click('details.looseStock summary')
    await p.fill('[data-loose]','2')
    await click('[data-site-tab=siteTab]')
    await click('[data-do=nearby]')
    const packs=await sheet(29,'deck-F4')
    assert.equal(packs.find(v=>v[4]==='20-000')[13],'22')
    await click('[data-layer=deck]')
    await p.selectOption('.areaStatus select','town')
    await click('[data-enlarge]')
    await snap('shops')
    await click('[data-area-sku="23-476"]')
    await done()
    await click('[data-frame=inspect]')
    await done()
    await snap('shop')
    report.room.push('F4 local straight count, closed and loose stock, cable run, bridge, shop, zoom')
  }
  assert.deepEqual(r.errors,[])
  report.errors=r.errors
  report.warnings=r.warnings
  console.log('Map check',JSON.stringify(report))
  await save(join(out,'areas.json'),report)
}finally{await r.browser.close()}
