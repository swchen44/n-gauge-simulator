// Exercise opening a layout when an embedded browser withholds the first
// animation callbacks. No application hooks or second time base are needed.
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {readFile,mkdir} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {openBrowser,save,frames} from './browser.mjs'
import {room as first} from '../src/rooms/01/room.ts'
import {room as third} from '../src/rooms/03/room.ts'
import {room as second} from '../src/rooms/02/room.ts'
import {room as fourth} from '../src/rooms/04/room.ts'
import {room as fifth} from '../src/rooms/05/room.ts'
import {room as eighth} from '../src/rooms/08/room.ts'
import {room as seventh} from '../src/rooms/07/room.ts'
import {room as sixth} from '../src/rooms/06/room.ts'

const page=resolve(process.argv[3]||'dist/index.html')
const out=process.argv[2]||'.work/arrival'
await mkdir(out,{recursive:true})
const report={sha256:createHash('sha256').update(await readFile(page)).digest('hex'),trials:[]}
async function verify(room,hidden){
  const run=await openBrowser(1005,929),p=run.page
  const url=pathToFileURL(page)
  url.search=new URLSearchParams({room:room.id,clean:'',flow:'60',time:'daytime',quality:'eco',
    lang:hidden?'zh-TW':'en',speed:'9',...(room===second?{journey:'heidi'}:{})})
  const title=room.title[hidden?0:1]+' 1:'+room.scale
  try{
    await p.addInitScript(({hidden})=>{
      const raf=requestAnimationFrame.bind(window),cancel=cancelAnimationFrame.bind(window)
      const list=new Map()
      let seq=0
      for(const [key,value] of [['hidden',hidden],['visibilityState',hidden?'hidden':'visible']])
        Object.defineProperty(document,key,{value,configurable:true})
      let holding=true
      // Some browser utilities capture these references before navigation
      // completes. Once released, callers using either reference must run.
      window.requestAnimationFrame=fn=>{
        if(!holding)return raf(fn)
        list.set(++seq,fn)
        return seq
      }
      window.cancelAnimationFrame=id=>holding?list.delete(id):cancel(id)
      window.openings=[]
      new MutationObserver(rows=>{
        for(const row of rows)for(const el of row.addedNodes){
          if(el.id==='arrival')openings.push(document.getElementById('layout').getAttribute('aria-label'))
        }
      }).observe(document,{childList:true,subtree:true})
      window.reveal=()=>{
        holding=false
        delete document.hidden
        delete document.visibilityState
        if(hidden)document.dispatchEvent(new Event('visibilitychange'))
        window.requestAnimationFrame=raf
        window.cancelAnimationFrame=cancel
        list.forEach(fn=>raf(fn))
        list.clear()
      }
    },{hidden})
    await p.goto(url.href)
    const snapshot=()=>p.evaluate(()=>{
      const {rail:r,stage:s,studio,ui}=game
      return {room:r.layout.id,id:r.active.stock.id,s:r.active.s,t:r.time,minute:studio.minute,
        drawn:s.draws,paused:r.paused,hidden:ui.hidden,opening:openings,
        label:s.renderer.domElement.getAttribute('aria-label'),cover:!!document.getElementById('arrival'),
        canvases:document.querySelectorAll('#layout').length,gl:s.renderer.getContext().getError()}
    })
    // Poll with timers because animation callbacks are deliberately unavailable.
    await p.waitForFunction(()=>window.game?.ready,null,{polling:90,timeout:60000})
    const start=await snapshot(),elapsed=await p.evaluate(()=>Math.round(performance.now()))
    assert.equal(start.room,room.id)
    assert.equal(start.id,room===second?'HEIDI':room.traffic[0].stock)
    assert.equal(start.label,title)
    assert.deepEqual(start.opening,[title])
    assert.equal(start.canvases,1)
    assert.equal(start.cover,false)
    assert.equal(start.hidden,true)
    assert.equal(start.paused,false)
    assert.equal(start.t,0)
    assert(start.drawn>0)
    assert.equal(start.gl,0)
    const name=room.id+(hidden?'-hidden':'-withheld')
    await p.screenshot({path:join(out,name+'.jpg'),quality:93})
    await p.waitForTimeout(650)
    assert.deepEqual(await snapshot(),start)
    await p.evaluate(()=>reveal())
    await frames(p,3)
    await p.waitForFunction(()=>game.rail.time>.32,null,{polling:75,timeout:5000})
    const live=await snapshot()
    assert.equal(live.gl,0)
    assert(live.t<2&&live.drawn>start.drawn&&live.s!==start.s)
    assert(Math.abs(live.minute-start.minute-live.t)<.25)
    assert.deepEqual(live.opening,[title])
    assert.deepEqual(run.errors,[])
    console.log(name,title,elapsed+' ms,',start.t,'to',live.t,'s')
    report.trials.push({name,elapsed,start,live})
    await save(join(out,'report.json'),report)
  }finally{await run.browser.close()}
}
for(const room of [first,second,third,fourth,fifth,sixth,seventh,eighth])for(const hidden of [false,true])await verify(room,hidden)
