import {openBrowser,frames,save} from './browser.mjs'
import assert from 'node:assert/strict'
import {languages} from '../src/i18n/index.ts'
import {mkdir} from 'node:fs/promises'

const dest='.work/room04/ui',widths=[[1440,900],[1280,720],[1024,768],[932,430],[844,390],[768,374],[667,375],[568,320],[480,270]]
const report={count:0,errors:[]}
await mkdir(dest,{recursive:true})
const {go,browser,page:p,errors}=await openBrowser(1440,900,process.env.URL||'dist/index.html',{hasTouch:true})
try{
  await go('room=04&freeze&lang=zh-TW&quality=eco')
  for(const phase of ['main','open','ride','inside','past']){
    await p.evaluate(s=>{
      const {rail:r,ui,camera:c,coast}=game
      if(s==='open')coast.action('toggle')
      if(s==='ride')ui.journey('shuttle')
      if(s==='inside')coast.action('window')
      if(s==='past')ui.journey('opening')
      r.paused=true
      c.update(.1);coast.update(0)
    },phase)
    for(const [width,height] of widths){
      await p.setViewportSize({width,height});await frames(p,3)
      const issues=await p.evaluate(n=>{
        const {ui,coast}=game,problems=[]
        const dock=document.querySelector('#tideDock')
        for(let lang=0;lang<n;lang++){
          ui.language(lang)
          coast.paint()
          const box=dock.getBoundingClientRect()
          const out=msg=>problems.push([document.documentElement.lang,msg])
          if(box.width<=1||box.left<0||box.top<0||box.right>innerWidth+1||box.bottom>innerHeight+1)out('dock bounds')
          if(dock.scrollWidth>dock.clientWidth+1)out('overflow '+(dock.scrollWidth-dock.clientWidth))
          for(const el of dock.querySelectorAll('[data-sea]')){
            if(!el.offsetWidth)continue
            if(el.scrollWidth>el.clientWidth+2)out(el.dataset.sea+' clipped')
          }
          for(const el of document.querySelectorAll('#controller,#seatBar,#hillViews,#toolbar button,#toolbar select')){
            const r=el.getBoundingClientRect()
            if(Math.min(r.bottom,box.bottom)-Math.max(r.top,box.top)>2&&Math.min(r.right,box.right)-Math.max(r.left,box.left)>2)
              out((el.id||el.dataset.do||el.tagName)+' collision')
          }
        }
        return problems
      },languages.length)
      report.count+=languages.length
      if(issues.length)report.errors.push({phase,width,issues})
      if([568,844,1024].includes(width)){
        await frames(p,2)
        await p.screenshot({path:dest+'/'+phase+width+'.jpg',quality:90})
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log(report.count+' language, view and size combinations. Groups with issues',report.errors.length)
  assert.equal(report.errors.length,0,JSON.stringify(report.errors.slice(0,2)).slice(0,368))
}finally{
  await save(dest+'/report.json',report)
  await browser.close()
}
