import {strict as assert} from 'node:assert'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {openBrowser,frames,save} from './browser.mjs'
import {journeys} from '../src/rooms/02/journeys.ts'

const out=process.argv[2]??'.work/alpine-journeys'
await mkdir(out,{recursive:true})
const run=await openBrowser(Number(process.env.W)||1280,Number(process.env.H)||768)
const {page:p}=run
const pageTimes={ascent:[4,10,16,24,29],gallery:[2,5,10,13],arcade:[1.4,3.25,6,9],snowline:[2.7,5.4,8.1,10.8],meeting:[2,4,7,11],heidi:[2,4.8,6,8],portal:[1.4,3,5],summit:[2,5,10]}
const results=[]
pageTimes.allegra=[2,4.65,6.6,8.4,10,13,16,20]
pageTimes.bernina=[2,4,6,8,13,17,23,29]
const capture=process.argv.includes('--prints'),prints={}
const only=process.argv.slice(3).filter(k=>k!=='--prints')
const book='src/rooms/02/journeys.generated.json'
const keep={ascent:1,trestle:0,waterfall:0,viaduct:1,portal:0,tunnel:1,driver:0,gallery:2,
  allegra:0,arcade:0,snowline:2,summit:2,bernina:2,meeting:2,ravine:0,crocodile:0,heidi:0}
try{
  for(const {id,line,view,side} of journeys){
    if(only.length&&!only.includes(id))continue
    const timing=await run.go('room=02&journey='+id+'&time=daytime&quality=high&clean&freeze')
    let time=0
    const states=[]
    for(const [j,sec] of [0,...(pageTimes[id]??[1.75,3.5])].entries()){
      if(sec)await p.evaluate(dt=>{
        const {rail,stage}=window.game
        rail.paused=false
        rail.tick(dt)
        rail.paused=true
        stage.pausedFrame.invalidate()
      },sec-time)
      time=sec
      await frames(p,6)
      const state=await p.evaluate(()=>{
        const {rail,camera,stage}=window.game,t=rail.active
        const {y,incline}=t.route.path.at(t.s)
        return {line:rail.selected,stock:t.stock.id,view:camera.view,side:camera.side,at:t.s,height:y,
          grade:Math.tan(incline??0)*100,speed:t.v,hold:t.hold,last:t.lastStop,gl:stage.renderer.getContext().getError()}
      })
      assert.equal(state.line,line)
      assert.equal(state.view,view)
      assert.equal(state.gl,0)
      assert.equal(await p.evaluate(()=>game.camera.atDesk),['driver','allegra','bernina'].includes(id))
      if(side)assert.equal(state.side,side)
      if(id==='ascent'&&j>0&&j<4)assert(state.height>states.at(-1).height)
      if(id==='snowline'){
        assert.equal(state.speed,8)
        assert(Math.abs(state.at-(5472.18+40*j))<.1)
      }
      states.push({...state,sec})
      await p.screenshot({path:join(out,id+'-'+j+'.png')})
      if(capture&&j===(keep[id]??0)){
        prints[id]=await p.evaluate(()=>{
          const scene=game.stage.photograph(game.rail.time),frame=document.createElement('canvas')
          frame.width=344;frame.height=187
          const g=frame.getContext('2d'),k=Math.max(frame.width/scene.width,frame.height/scene.height)
          const w=scene.width*k,h=scene.height*k
          g.imageSmoothingQuality='high'
          g.drawImage(scene,(frame.width-w)*.5,(frame.height-h)*.5,w,h)
          return frame.toDataURL('image/webp',.767)
        })
        assert(prints[id].length>2600)
      }
    }
    if(['gallery','meeting','summit','allegra','bernina'].includes(id))assert(states.some(s=>s.last==='station'&&s.hold>0),id)
    if(id==='heidi')assert(states.at(-1).speed>0)
    results.push({id,timing,states})
    console.log(id,states[0].stock,states.map(s=>Math.round(s.speed)).join(' '))
  }
  await save(join(out,'results.json'),{info:await run.info(),results,errors:run.errors,warnings:run.warnings})
  assert.deepEqual(run.errors,[])
  assert.equal(results.length,only.length||journeys.length)
  if(capture){
    const prev=only.length?JSON.parse(await readFile(book,'utf8')):{}
    const pictures=Object.fromEntries(journeys.map(({id})=>[id,prints[id]??prev[id]]))
    assert(Object.values(pictures).every(pic=>pic?.startsWith('data:image/webp;base64,')))
    await writeFile(book,JSON.stringify(pictures)+'\n')
  }
}finally{await run.browser.close()}
