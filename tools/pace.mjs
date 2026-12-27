// Production settings, actual running trains, no frame limiter override or screenshots.
import assert from 'node:assert/strict'
import {openBrowser,frames,save} from './browser.mjs'
const out=process.argv[2]??'.work/pace.json'
const run=await openBrowser(1920,1200,'dist/index.html'),p=run.page
const data={cases:[],warmupFrames:24,intervals:300}
const snapshot=()=>p.evaluate(()=>{
  const {rail:r,camera:c,stage:s,ui}=game
  const time=+r.time.toFixed(3)
  const trains=[...r.trains.values()].map(t=>[t.route.id,t.stock.id,+t.v.toFixed(1),+t.s.toFixed(2)])
  return {time,trains,camera:c.view,dark:s.night,side:c.side,ui:!ui.hidden,webgl:s.renderer.getContext().getError()}
})
async function test(name){
  await frames(p,data.warmupFrames)
  const start=await snapshot()
  const numbers=await p.evaluate(async n=>{
    const elapsed=[]
    let a=await new Promise(requestAnimationFrame)
    for(let i=0;i<n;i++){
      const b=await new Promise(requestAnimationFrame)
      elapsed.push(b-a)
      a=b
    }
    const round=x=>+x.toFixed(3)
    elapsed.sort((a,b)=>a-b)
    const percentile=f=>round(elapsed[Math.ceil(n*f)-1])
    return {fps:round(1000*n/elapsed.reduce((x,y)=>x+y)),p50:percentile(.5),p95:percentile(.95),
      p99:percentile(.99),max:percentile(1),above34:elapsed.filter(x=>x>34).length}
  },data.intervals)
  const end=await snapshot()
  console.log(name,JSON.stringify(numbers))
  assert.ok(end.time>start.time)
  assert.ok(end.trains.some((t,i)=>t[3]!==start.trains[i][3]))
  assert.equal(start.webgl+end.webgl,0)
  data.cases.push({name,start,end,...numbers})
}
try{
  data.load=await run.go('room=01')
  data.environment=await run.info()
  await test('station-ui')
  // Direct camera cuts exclude the transition. No cursor or panel movements during a sample.
  for(const id of ['night','all','fields','window-left','window-right','cab','follow','valley','opposite']){
    await p.evaluate(key=>{
      const {camera:c,stage:s,ui}=game
      ui.hide(true)
      if(key.startsWith('window'))c.ride('window',key.endsWith('left')?-1:1)
      else if(key==='follow'||key==='cab')c.ride(key,1)
      else c.preset(key,true,true)
    },id)
    await test(id)
  }
  data.longLoad=await run.go('ride=EMU3000&car=12&night&side=left')
  await test('emu3000-night-window-ui')
  data.errors=run.errors;data.warnings=run.warnings
  await save(out,data)
  assert.deepEqual(data.errors,[])
}finally{await run.browser.close()}
