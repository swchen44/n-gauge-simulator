// Intercept only the official SDK request. No PlayDrop account is required.
// This test exercises the built file in a real browser with a local test host.
import {chromium} from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'.work/host-check'
await mkdir(folder,{recursive:true})
const src=pathToFileURL(resolve('.work/playdrop/index.html')).href
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--enable-gpu']})
const record={sizes:[],errors:[]}
const stub=`
const events={}
const host={
  isPaused:true,audioAllowed:false,language:'ja',readyCount:0,
  ready(){this.readyCount++},error(msg){throw Error(msg)},
  reservedCorners:{topLeft:{width:64,height:56},topRight:{width:96,height:56}}
}
window.fakeHost=host
for(const name of ['Pause','Resume','AudioAllowedChange','AudioPolicyChange','ReservedCornersChange']){
  host['on'+name]=fn=>{events[name]=fn;return ()=>delete events[name]}
}
host.emit=(name,x)=>events[name](x)
const connect=AudioNode.prototype.connect
AudioNode.prototype.connect=function(target,...args){
  if(target instanceof AudioDestinationNode)host.gate=this
  return connect.call(this,target,...args)
}
window.playdrop={init:async()=>({host})}`
try{
  const p=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true})
  p.setDefaultTimeout(25000)
  p.on('pageerror',e=>record.errors.push(e.message))
  const shot=name=>p.screenshot({path:join(folder,name+'.jpg'),quality:88})
  await p.route('https://assets.playdrop.ai/sdk/playdrop.js',r=>r.fulfill({contentType:'text/javascript',body:stub}))
  const emit=(n,x)=>p.evaluate(([n,x])=>fakeHost.emit(n,x),[n,x])
  await p.goto(src+'?ride=383&car=2&aisle')
  await p.waitForFunction(()=>window.game?.ready)
  assert.deepEqual(await p.evaluate(()=>[fakeHost.readyCount,game.rail.time,document.documentElement.lang]),[1,0,'ja'])
  await emit('Resume')
  await p.waitForFunction(()=>game.rail.time>.8)
  await p.keyboard.press('j')
  await p.waitForFunction(()=>game.sound.events.horns>0)
  const gain=()=>p.evaluate(()=>fakeHost.gate.gain.value)
  assert.equal(await gain(),0)
  await emit('AudioAllowedChange',true)
  assert.equal(await gain(),1)
  await emit('AudioPolicyChange',{enabled:true,volume:.5})
  assert.equal(await gain(),.5)
  await emit('Pause','host_overlay')
  const sample=()=>p.evaluate(()=>[game.rail.time,game.studio.minute,game.rail.active.s])
  const before=await sample()
  await p.waitForTimeout(1020)
  assert.deepEqual(await sample(),before)
  assert.equal(await gain(),0)
  await emit('Resume','host_overlay')
  await p.waitForFunction(t=>game.rail.time>t,before[0])
  const after=await sample()
  assert.ok(after[1]-before[1]<.5)
  assert.equal(await gain(),.5)
  await emit('AudioAllowedChange',false)
  assert.equal(await gain(),0)
  await p.keyboard.press('p')
  await emit('Pause')
  await emit('Resume')
  assert.ok(await p.evaluate(()=>game.rail.paused))
  record.pause={before,after,muted:true,manualPauseKept:true}
  for(const [width,height] of [[1440,900],[1366,1024],[1280,800],[1180,820],[1024,768],[932,430],[844,390],[812,375],[768,374],[740,360],[667,375],[640,360],[568,320]]){
    await p.setViewportSize({width,height})
    for(const lang of ['zh-TW','en','zh-CN','es','fr','pt','it','de','ru','ja']){
      await p.selectOption('#roomLanguage',lang)
      const r=await p.evaluate(()=>{
        const bar=document.getElementById('toolbar')
        const b=[...bar.querySelectorAll('button,.locale')].filter(el=>el.offsetWidth).map(el=>el.getBoundingClientRect())
        return {min:Math.round(Math.min(...b.map(r=>r.left))),max:Math.round(innerWidth-Math.max(...b.map(r=>r.right))),
          scroll:bar.scrollWidth-bar.clientWidth,lang:document.documentElement.lang}
      })
      record.sizes.push({width,height,...r})
      if(r.lang!==lang||r.min<64||r.max<96||r.scroll>2)record.errors.push({width,height,lang,...r})
    }
    await shot('width-'+width)
  }
  await emit('ReservedCornersChange',{topLeft:{width:0,height:0},topRight:{width:0,height:0}})
  assert.ok(await p.evaluate(()=>document.getElementById('toolbar').getBoundingClientRect().left<64))
  await p.setViewportSize({width:390,height:844})
  await p.waitForSelector('#rotate[open]')
  await p.setViewportSize({width:844,height:390})
  await p.waitForSelector('#rotate[open]',{state:'hidden'})
  assert.equal(await p.evaluate(()=>fakeHost.readyCount),1)
  await p.goto(src+'?guide&lang=zh-Hans&part=20-000')
  await p.waitForFunction(()=>window.guide?.bill&&fakeHost.readyCount===1)
  assert.deepEqual(await p.evaluate(()=>[document.documentElement.lang,guide.parts.current.used]),['zh-CN',94])
  assert.deepEqual(record.errors,[])
  console.log('Host lifecycle, volume, language, 2D guide and',record.sizes.length,'landscape layouts passed')
}finally{
  await writeFile(join(folder,'report.json'),JSON.stringify(record,null,2)+'\n')
  await browser.close()
}
