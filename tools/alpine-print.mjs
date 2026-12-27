// Exercise the printing controls and capture real PDF pages without sending
// jobs to a printer. Use alpine-rulers.py for independent vector measurements.
import {openBrowser,frames,save} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {mkdir,readFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {a4,columns,tileName} from '../src/rooms/02/template.ts'
import {stockSVG} from '../src/rooms/02/patterns.ts'
import {bedCSV} from '../src/rooms/02/schedule.ts'
import {bentByKey} from '../src/rooms/02/carpentry.ts'
import {bentA4,lindenCSV} from '../src/rooms/02/bent-drawing.ts'

const output=process.argv[2]||'.work/alpine-print'
await mkdir(output,{recursive:true})
const b=await openBrowser(1438,852),p=b.page
const url=process.env.URL||'dist/index.html'
const player=/^https?:/.test(url)?url:pathToFileURL(resolve(url)).href
p.setDefaultTimeout(18000)
const report={layouts:[],downloads:[],pages:[]}
async function checkMark(key){
  const [item,pin,dx,dy]=await p.evaluate(()=>{
    const point=document.querySelector('#surveyPins .mapPin.active')
    const rect=document.querySelector('#surveyPins').getBoundingClientRect()
    const b=point.getBoundingClientRect()
    return [guide.parts.item.key,point.dataset.where,
      (b.left+b.right-rect.left-rect.right)/2,(b.top+b.bottom-rect.top-rect.bottom)/2]
  })
  assert.deepEqual([item,pin],[key,key])
  assert(Math.max(Math.abs(dx),Math.abs(dy))<1,`${key}: pin is off by ${dx}, ${dy} CSS pixels`)
}
try{
  await p.addInitScript(()=>window.print=()=>window.sent=(window.sent||0)+1)
  for(const [lang,key,width,height] of [['zh-TW','A-01',1438,852],['ru','R-A15',844,390],['fr','J-C-06',568,320]]){
    await p.setViewportSize({width,height})
    await p.goto(player+'?room=02&lang='+lang+'&guide&part='+key)
    await p.waitForFunction(()=>window.guide?.parts.item)
    await p.locator('[data-do=template]').first().click()
    await p.waitForSelector('#templates[open]')
    const shot=async id=>{
      await frames(p)
      await p.screenshot({path:join(output,lang+'-'+id+'.png')})
    }
    await shot('initial')
    const layout=await p.evaluate(()=>{
      const root=document.querySelector('#templates')
      return {columns:root.querySelector('select').options.length,over:[...root.querySelectorAll('header,footer,nav,button')].filter(
        e=>e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2).map(e=>e.textContent.trim())}
    })
    assert.equal(layout.columns,128)
    assert.deepEqual(layout.over,[])
    report.layouts.push({width,height,lang,key,...layout})
    if(lang==='zh-TW'){
      await p.locator('[data-line=""]').click()
      const select=i=>p.selectOption('#templates select',String(i))
      let calls=0
      const pdf=async(name,n)=>{
        await p.locator('[data-print="'+n+'"]').click()
        assert.deepEqual(await p.evaluate(()=>[window.sent,document.querySelectorAll('#tilePrint>div').length]),[++calls,n])
        const data=await p.pdf({path:join(output,name+'.pdf'),preferCSSPageSize:true,printBackground:true})
        const sheets=(data.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length
        assert.equal(sheets,n)
        report.pages.push({name,sheets,size:data.length})
      }
      const svg=async(i,base)=>{
        const pending=p.waitForEvent('download')
        await p.locator('#templates [data-svg]').click()
        const download=await pending
        const q={col:i%columns,row:Math.floor(i/columns)},expected=a4(q,{line:'',base},0)
        const name=download.suggestedFilename()
        assert(name.includes(tileName(q)))
        assert.equal(await readFile(await download.path(),'utf8'),expected)
        await download.saveAs(join(output,name))
        report.downloads.push(name)
      }
      await select(22);await svg(22,false)
      await select(21);await shot('busy')
      await pdf('single',1);await pdf('four',4)
      await p.locator('[data-base="1"]').click()
      await select(25);await svg(25,true)
      await pdf('base',1);await shot('base')
      await p.locator('[data-zoom]').click()
      await shot('zoom')
    }
    await p.keyboard.press('Escape')
    await p.waitForSelector('#templates',{state:'detached'})
    assert.equal(await p.locator('#tilePrint').count(),0)
    assert.equal(await p.evaluate(()=>guide.parts.item.key),key)
    await p.locator('[data-do=nearby]').click()
    await shot('area')
    await p.locator('#areaSheet [data-do=template]').click()
    await p.waitForSelector('#templates[open]')
    await shot('from-area')
    await p.goto(player+'?room=02&lang='+lang+'&guide&part=L-B03')
    await p.waitForFunction(()=>window.guide?.parts.item?.key==='L-B03')
    const exportFile=async(selector,expected)=>{
      const pending=p.waitForEvent('download')
      await p.locator(selector).click()
      const download=await pending
      const name=download.suggestedFilename()
      assert.equal(await readFile(await download.path(),'utf8'),expected)
      await download.saveAs(join(output,name))
      report.downloads.push(name)
    }
    if(lang==='zh-TW')await exportFile('[data-do=beds]',bedCSV(0))
    await p.locator('[data-do=patterns]').click()
    await p.waitForSelector('#templates[open]')
    await shot('pattern')
    assert.equal(await p.locator('#templates select option').count(),63)
    assert.equal(await p.locator('[data-blank]').count(),63)
    assert.equal(await p.inputValue('#templates select'),'L-B03')
    await p.locator('#templates [data-blank="L-A17"]').click()
    assert.equal(await p.locator('.paperPages button').count(),3)
    await p.locator('.paperPages button').nth(1).click()
    assert.match(await p.textContent('.tileSample svg'),/A4\s+2 \/ 3/)
    await shot('strip')
    const excess=await p.evaluate(()=>[...document.querySelectorAll('#templates :is(header,footer,nav,button)')]
      .filter(e=>e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2).map(q=>q.textContent.trim()))
    assert.deepEqual(excess,[])
    if(lang==='zh-TW'){
      await exportFile('#templates [data-svg]',stockSVG(0))
      await p.locator('#templates [data-print=all]').click()
      assert.equal(await p.locator('#tilePrint>div').count(),3)
      const data=await p.pdf({path:join(output,'strip.pdf'),preferCSSPageSize:true,printBackground:true})
      const sheets=(data.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length
      assert.equal(sheets,3)
      report.pages.push({name:'strip',sheets,size:data.length})
    }
    await p.locator('[data-position]').click()
    await p.waitForSelector('#templates',{state:'detached'})
    await checkMark('L-A17')
    await shot('locate-strip')
    await p.goto(player+'?room=02&lang='+lang+'&guide&part=BT-S5-07')
    await p.waitForFunction(()=>window.guide?.parts.item?.key==='BT-S5-07')
    if(lang==='zh-TW')await exportFile('[data-do=linden]',lindenCSV(0))
    await p.locator('[data-do=bents]').click()
    await p.waitForSelector('#templates[open]')
    const selected=async id=>assert.equal(await p.inputValue('#templates select'),'BT-'+id)
    await selected('S5-07')
    await shot('bent')
    if(lang==='zh-TW'){
      await exportFile('#templates [data-svg]',bentA4(bentByKey.get('BT-S5-07')))
      await p.locator('#templates [data-print=span]').click()
      assert.equal(await p.locator('#tilePrint>div').count(),13)
      const data=await p.pdf({path:join(output,'bent.pdf'),preferCSSPageSize:true,printBackground:true})
      const sheets=(data.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length
      assert.equal(sheets,13)
      report.pages.push({name:'bent',sheets,size:data.length})
    }
    await p.locator('#templates [data-span="S1"]').click()
    await selected('S1-13')
    assert.equal(await p.locator('#templates [data-stand]').count(),25)
    await p.locator('#templates [data-stand="BT-S1-06"]').click()
    await selected('S1-06')
    await p.locator('#templates [data-step="1"]').click()
    await selected('S1-07')
    await p.locator('#templates [data-span="S6"]').click()
    await selected('S6-07')
    await p.selectOption('#templates select','BT-S6-09')
    assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#templates :is(header,footer,nav,button)')]
      .filter(e=>e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2).map(q=>q.textContent.trim())),[])
    await p.locator('[data-position]').click()
    await p.waitForSelector('#templates',{state:'detached'})
    await checkMark('BT-S6-09')
    await shot('locate-bent')
  }
  assert.deepEqual(b.errors,[])
  console.log(report)
}finally{
  await save(join(output,'print.json'),{...report,errors:b.errors,warnings:b.warnings})
  await b.browser.close()
}
