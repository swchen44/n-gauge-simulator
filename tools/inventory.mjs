// No public listener or account. The two first tabs share an origin, then
// a fresh phone context must explicitly accept the transferred counts.
import {strict as assert} from 'node:assert'
import {mkdir,readFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {openBrowser,save} from './browser.mjs'
import {servePhone} from './phone.mjs'
const dir=process.argv[2]||'.work/inventory'
await mkdir(dir,{recursive:true})
const game=resolve(process.env.URL||'dist/index.html')
const server=await servePhone({port:0,game})
const r=await openBrowser(1320,860,server.origin),p=r.page
const report={shared:[],validated:[],errors:r.errors}
const guide=async(context,sku='20-000')=>{
  const q=await context.newPage()
  q.setDefaultTimeout(11000)
  q.on('pageerror',e=>r.errors.push(e.message))
  await q.goto(server.origin+'?guide&part='+sku)
  await q.waitForFunction(()=>window.guide?.parts?.item)
  await q.click('[data-site-tab=buyTab]')
  return q
}
const owned=async q=>{
  await q.click('[data-do=backParts]')
  await q.click('[data-filter-parts=onlyOwned]')
}
const upload=async(q,path)=>{
  const picker=q.waitForEvent('filechooser')
  await q.click('[data-do=loadCount]')
  await (await picker).setFiles(path)
  await q.waitForFunction(()=>document.querySelector('#stockSheet p')?.textContent)
}
const snap=async(q,id)=>q.screenshot({path:join(dir,id+'.jpg'),quality:91})
try{
  p.setDefaultTimeout(12000)
  await r.go('freeze&quality=eco&part=20-000')
  await p.click('[data-site-tab=buyTab]')
  const second=await guide(p.context())
  await second.fill('#owned','1')
  await p.waitForFunction(()=>document.getElementById('owned')?.value==='1')
  await p.click('details.looseStock summary')
  await p.fill('[data-loose]','2')
  await second.waitForFunction(()=>document.querySelector('[data-loose]').value==='2')
  await p.click('[data-do=orderSheet]')
  await p.fill('#orderFind','20-000')
  for(const n of [24,2,1]){
    await second.fill('#owned',String(n))
    await p.waitForFunction(n=>document.querySelectorAll('#orderLines article').length===Number(n!==24)&&
      (!document.querySelector('.orderQty b')||Number.parseInt(document.querySelector('.orderQty b').textContent)===23-n),n)
    report.shared.push([n,await p.locator('#orderSheet footer b').textContent()])
  }
  await p.click('[data-order-close]')
  await second.click('[data-do=backParts]')
  await second.click('[data-sku="23-135"]')
  const places=await second.locator('.locations button').allTextContents()
  assert.match(places[0],/左端/);assert.match(places[1],/右端/)
  await second.click('[data-site-tab=buyTab]')
  await second.click('details.looseStock summary')
  await second.fill('[data-loose=left]','2')
  await p.waitForFunction(()=>game.ui.parts.cupboard.loose(game.bill.rows.get('23-135').product,'left')===2)
  await owned(p)
  const pending=p.waitForEvent('download')
  await p.click('[data-do=saveCount]')
  const download=await pending,path=join(dir,download.suggestedFilename())
  await download.saveAs(path)
  assert.equal(download.suggestedFilename(),'N-01-stock.json')
  const file=JSON.parse(await readFile(path,'utf8'))
  assert.equal(file.products.length,2)
  await snap(p,'stock')
  const phone=await r.browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
  const mobile=await guide(phone)
  assert.equal(await mobile.inputValue('#owned'),'0')
  await mobile.fill('#owned','3')
  await owned(mobile)
  await upload(mobile,path)
  const sel=sku=>mobile.locator('[data-stock-item="'+sku+'"]')
  assert(!await sel('20-000').isChecked())
  assert(await sel('23-135').isChecked())
  await snap(mobile,'review')
  const secondPhone=await guide(phone)
  await secondPhone.fill('#owned','4')
  await mobile.waitForFunction(()=>guide.parts.cupboard.get('20-000')===4)
  await mobile.click('[data-apply-changes]')
  assert.match(await mobile.locator('#stockSheet p').innerText(),/重新核對/)
  await mobile.click('[data-apply-changes]')
  await mobile.waitForFunction(()=>!document.querySelector('#stockSheet'))
  const counts=()=>mobile.evaluate(()=>JSON.parse(guide.parts.cupboard.serialize()))
  assert.deepEqual(await counts(),{'20-000':4,_loose:{'23-135:left':2}})
  await mobile.click('[data-lang="1"]')
  await upload(mobile,path)
  await mobile.setViewportSize({width:568,height:320})
  await sel('20-000').check()
  await snap(mobile,'replace')
  assert.equal(await mobile.evaluate(()=>[...document.querySelectorAll('#stockSheet, #stockSheet label, #stockSheet footer')].some(n=>n.scrollWidth>n.clientWidth+1)),false)
  await mobile.click('[data-apply-changes]')
  const expected={'20-000':1,_loose:{'20-000':2,'23-135:left':2}}
  assert.deepEqual(await counts(),expected)
  for(const value of [path,{name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"format":""}')}]) {
    await upload(mobile,value)
    const message=await mobile.locator('#stockSheet p').innerText()
    assert.match(message,typeof value==='string'?/already match/:/JSON file/)
    assert(!await mobile.isVisible('[data-apply-changes]'))
    await mobile.click('#stockSheet header button')
    assert.deepEqual(await counts(),expected)
    report.validated.push(message)
  }
  await mobile.reload()
  await mobile.waitForFunction(()=>window.guide?.parts)
  assert.deepEqual(await counts(),expected)
  report.restored=await counts()
  assert.deepEqual(r.errors,[])
  console.log(report)
}finally{
  await save(join(dir,'inventory.json'),report)
  await r.browser.close()
  server.close()
}
