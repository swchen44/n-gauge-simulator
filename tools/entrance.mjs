// The room menu must work before a graphics context exists, including
// with PlayDrop's corner controls or on a machine without WebGL.
import {chromium,webkit} from 'playwright-core'
import {readFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {languages} from '../src/i18n/index.ts'
import {save} from './browser.mjs'

const args=process.argv.slice(2),dir=args.find(arg=>!arg.startsWith('--'))||'.work/entrance'
const safari=args.includes('--webkit')
const page=resolve(process.env.URL||'dist/index.html')
const url=pathToFileURL(page).href
const report={sha256:createHash('sha256').update(await readFile(page)).digest('hex'),
  engine:safari?'WebKit':'Chrome',layouts:0,issues:[],errors:[],opened:[]}
await mkdir(dir,{recursive:true})
const b=await (safari?webkit:chromium).launch(safari?{headless:true}:
  {channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu']})
async function prepare(fallback=false){
  const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true})
  p.setDefaultTimeout(40000)
  p.on('pageerror',e=>report.errors.push(e.message))
  p.on('request',r=>{if(/^https?:/.test(r.url()))report.errors.push(r.url())})
  await p.context().setOffline(true)
  await p.addInitScript(disabled=>{
    window.contexts=0
    const native=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...a){
      if(type.startsWith('webgl')){
        contexts++
        if(disabled)return null
      }
      return native.call(this,type,...a)
    }
  },fallback)
  return p
}
const waitMenu=async p=>{
  await p.waitForSelector('#entrance')
  await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  const initial=await p.evaluate(()=>[!!window.game,!!window.guide,window.contexts,
    [...document.querySelectorAll('#entrance [data-visit] img')].map(n=>n.naturalWidth)])
  assert.deepEqual(initial,[false,false,0,Array(8).fill(1246)])
}
const portrait=async(p,width,height)=>p.setViewportSize({width,height})
try{
  const p=await prepare()
  const shot=name=>p.screenshot({path:join(dir,name+'.jpg'),quality:93})
  await p.goto(url+'?lang=zh-TW')
  await waitMenu(p)
  await shot('home')
  for(const [w,h] of [[1440,900],[1366,768],[1024,768],[932,430],[844,390],[812,375],[740,360],[667,375],[640,360],[568,320],[480,270]]){
    await portrait(p,w,h)
    for(const [code] of languages){
      await p.selectOption('#roomLanguage',code)
      const result=await p.evaluate(code=>{
        const e=document.getElementById('entrance')
        const marker=document.querySelector('#roomLanguage')
        const violations=[]
        if(document.documentElement.lang!==code||marker.value!==code)violations.push('lang')
        for(const hosted of [true,false]){
          const left=hosted?64:0,right=hosted?96:0
          for(const [key,w] of [['left',left],['right',right]])e.style.setProperty('--host-'+key,w+'px')
          const within=sel=>e.querySelector(sel).getBoundingClientRect()
          if(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)violations.push([hosted,'overflow',e.scrollWidth,e.scrollHeight])
          if(within('.entryLanguage').right>innerWidth-right+1||within('.maker').left<left-1)
            violations.push([hosted,'blocked corner'])
          const fit=within('[data-space]'),brand=within('.maker')
          if(fit.top<brand.bottom&&fit.left<brand.right)violations.push([hosted,'tablet controls overlap',fit.left-brand.right])
          for(const sel of ['[data-visit]','.roomCaption strong','.roomSpec','.roomCountry','.maker','h1']){
            for(const node of e.querySelectorAll(sel)){
              const r=node.getBoundingClientRect()
              if(node.scrollWidth>node.clientWidth+1||r.bottom>innerHeight+.5||r.left<-.5||r.right>innerWidth+.5)
                violations.push([hosted,sel,node.textContent.trim().slice(0,32),node.clientWidth,node.scrollWidth])
            }
          }
        }
        return violations
      },code)
      if(result.length)report.issues.push({w,h,code,result})
      report.layouts+=2
      if([1024,844,568].includes(w)&&['zh-TW','de','ja'].includes(code))await shot(w+'-'+code)
    }
  }
  assert.equal(await p.evaluate(()=>contexts),0)
  await portrait(p,844,390)
  await p.selectOption('#roomLanguage','fr')
  await p.tap('#entrance [data-space]')
  await p.selectOption('#space select','02')
  await p.selectOption('#space select','03')
  await p.selectOption('#space select','04')
  await p.selectOption('#space select','05')
  for(const id of ['06','07','08'])await p.selectOption('#space select',id)
  await p.tap('#space [data-dismiss]')
  await waitMenu(p)
  await portrait(p,390,844)
  await p.waitForSelector('#rotate[open]')
  await p.keyboard.press('1')
  assert.equal(await p.evaluate(()=>contexts),0)
  await portrait(p,844,390)
  await p.waitForSelector('#rotate[open]',{state:'hidden'})
  await p.tap('#entrance [data-visit="02"]')
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.1)
  const state=()=>p.evaluate(()=>[game.rail.layout.id,game.rail.active.stock.id,game.studio.speed,
    document.documentElement.lang,game.stage.renderer.getContext().getError()])
  assert.deepEqual(await state(),['02','GEX',60,'fr',0])
  assert.equal(new URL(p.url()).searchParams.has('room'),false)
  await shot('entered-02')
  report.opened.push(await state())
  await p.reload()
  await waitMenu(p)
  assert.equal(await p.inputValue('#roomLanguage'),'fr')
  await p.keyboard.press('ArrowLeft')
  await p.keyboard.press('Enter')
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.1)
  assert.deepEqual(await state(),['01','383',60,'fr',0])
  report.opened.push(await state())
  await p.reload()
  await waitMenu(p)
  await p.keyboard.press('3')
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.1)
  assert.deepEqual(await state(),['03','ALISHAN',60,'fr',0])
  await shot('entered-03')
  report.opened.push(await state())
  await p.reload()
  await waitMenu(p)
  await p.keyboard.press('4')
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.1)
  assert.deepEqual(await state(),['04','SYLT',60,'fr',0])
  await shot('entered-04')
  report.opened.push(await state())
  await p.reload()
  await waitMenu(p)
  await p.keyboard.press('5')
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.1)
  assert.deepEqual(await state(),['05','STAR',60,'fr',0])
  await shot('entered-05')
  report.opened.push(await state())
  await p.reload()
  await waitMenu(p)
  await p.keyboard.press('6')
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.1)
  assert.deepEqual(await state(),['06','CHIEF',60,'fr',0])
  await shot('entered-06')
  report.opened.push(await state())
  await p.reload()
  await waitMenu(p)
  await p.keyboard.press('7')
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.1)
  assert.deepEqual(await state(),['07','ARCTIC',60,'fr',0])
  await shot('entered-07')
  report.opened.push(await state())
  await p.reload()
  await waitMenu(p)
  await p.keyboard.press('8')
  await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.1)
  assert.deepEqual(await state(),['08','NKF',60,'fr',0])
  await shot('entered-08')
  report.opened.push(await state())
  await p.close()
  const fallback=await prepare(true)
  await portrait(fallback,390,844)
  await fallback.goto(url)
  await fallback.waitForSelector('#rotate[open]')
  assert.equal(await fallback.locator('#entrance').count(),0)
  await portrait(fallback,844,390)
  await waitMenu(fallback)
  await fallback.tap('[data-visit="02"]')
  await fallback.waitForFunction(()=>window.guide?.bill)
  assert.deepEqual(await fallback.evaluate(()=>[document.title.includes('02')||document.querySelector('#toolbar').innerText.includes('02'),guide.failed,!!window.game]),[true,true,false])
  await fallback.reload()
  await waitMenu(fallback)
  await fallback.keyboard.press('1')
  await fallback.waitForFunction(()=>window.guide?.bill)
  assert.equal(await fallback.evaluate(()=>document.querySelector('#toolbar').innerText.includes('01')),true)
  await fallback.reload()
  await waitMenu(fallback)
  await fallback.tap('[data-visit="03"]')
  await fallback.waitForFunction(()=>window.guide?.bill)
  assert.deepEqual(await fallback.evaluate(()=>[guide.bill.rows.get('giant').locations.length,guide.failed,!!window.game]),[36,true,false])
  await fallback.reload()
  await waitMenu(fallback)
  await fallback.tap('[data-visit="04"]')
  await fallback.waitForFunction(()=>window.guide?.bill)
  assert.deepEqual(await fallback.evaluate(()=>[guide.bill.rows.get('fr-ramp').locations.length,guide.failed,!!window.game]),[2,true,false])
  await fallback.reload()
  await waitMenu(fallback)
  await fallback.tap('[data-visit="05"]')
  await fallback.waitForFunction(()=>window.guide?.bill)
  assert.deepEqual(await fallback.evaluate(()=>[guide.bill.rows.get('bc-goods').locations.length,guide.failed,!!window.game]),[13,true,false])
  await fallback.reload()
  await waitMenu(fallback)
  await fallback.tap('[data-visit="06"]')
  await fallback.waitForFunction(()=>window.guide?.bill)
  assert.deepEqual(await fallback.evaluate(()=>[guide.bill.rows.get('20-160').locations.length,guide.failed,!!window.game]),[48,true,false])
  await fallback.reload()
  await waitMenu(fallback)
  await fallback.tap('[data-visit="07"]')
  await fallback.waitForFunction(()=>window.guide?.bill)
  assert.deepEqual(await fallback.evaluate(()=>[guide.bill.rows.get('of-f050').locations.length,guide.failed,!!window.game]),[24,true,false])
  await fallback.reload()
  await waitMenu(fallback)
  await fallback.tap('[data-visit="08"]')
  await fallback.waitForFunction(()=>window.guide?.bill)
  assert.deepEqual(await fallback.evaluate(()=>[guide.bill.rows.get('mk-stall').locations.length,guide.failed,!!window.game]),[54,true,false])
  report.fallback=true
  assert.deepEqual(report.errors,[])
  assert.equal(report.issues.length,0,JSON.stringify(report.issues.slice(0,4)))
  console.log(report.engine,report.layouts,'menu layouts, eight selections, refresh, language, rotation, floor plan and 2D fallback passed')
}finally{
  await b.close()
  await save(join(dir,'report.json'),report)
}
