import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {openBrowser,frames,save} from './browser.mjs'
const out=process.argv[2]||'.work/links',r=await openBrowser(),p=r.page
await mkdir(out,{recursive:true})
const report={}
try{
  for(const [name,query,expected] of [
    ['window','view=window&side=left&car=2',['window',-1,'1',null,false,78]],
    ['other','view=window&side=right&car=5&night',['window',1,'4',null,false,78]],
    ['album','album=CT273',['station',1,null,'CT273',false,78]],
    ['across','view=opposite&clean&speed=18',['opposite',1,null,null,true,18]],
    ['steam','ride=CT273&side=right',['window',1,'2',null,false,76]],
    ['coach','ride=34&side=left&lang=en',['window',-1,'2',null,false,78]],
    ['long','ride=EMU3000&car=12&side=right&night&lang=zh-TW',['window',1,'11',null,false,78]]
  ]){
    const timing=await r.go(query)
    await frames(p,10)
    const data=await p.evaluate(()=>[game.camera.view,game.camera.side,document.querySelector('#carSelect')?.value??null,
      game.ui.panel==='collection'?game.ui.album.stock:null,game.ui.hidden,game.rail.active.requested])
    const requested=new URLSearchParams(query).get('lang')
    const lang=await p.evaluate(()=>document.documentElement.lang)
    report[name]={query,timing,data,lang}
    if(requested)assert.equal(lang,requested)
    assert.deepEqual(data,expected)
    await p.screenshot({path:join(out,name+'.png')})
  }
  await p.locator('[data-lang="1"]').click()
  assert.equal(new URL(p.url()).searchParams.get('lang'),'en')
  await p.reload()
  await p.waitForFunction(()=>window.game?.ready)
  report.reloaded=await p.evaluate(()=>[document.documentElement.lang,game.camera.view,game.rail.active.stock.id,game.rail.active.chosenCar,game.stage.night])
  assert.deepEqual(report.reloaded,['en','window','EMU3000',11,1])
  assert.deepEqual(r.errors,[])
  console.log(report)
}finally{
  await save(join(out,'links.json'),{...report,environment:await r.info(),errors:r.errors,warnings:r.warnings})
  await r.browser.close()
}
