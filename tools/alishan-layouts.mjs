// Keep the journey controls usable in all ten languages. Long stories can
// scroll independently of the list and the buttons for boarding the train.
import {openBrowser,frames,save} from './browser.mjs'
import {languages} from '../src/i18n/index.ts'
import {strict as assert} from 'node:assert'
import {mkdir} from 'node:fs/promises'
const folder=process.argv[2]||'.work/room03/layouts'
await mkdir(folder,{recursive:true})
const b=await openBrowser(1024,768,process.env.URL||'dist/index.html',{hasTouch:true}),p=b.page
const report={issues:[],layouts:0,stations:0}
try{
  await b.go('room=03&lang=zh-TW&freeze&quality=eco')
  for(const [w,h] of [[1366,768],[1180,820],[1024,768],[932,430],[844,390],[740,360],[667,375],[568,320]]){
    await p.setViewportSize({width:w,height:h})
    await frames(p,3)
    for(const [i,[locale]] of languages.entries()){
      const result=await p.evaluate(index=>{
        const issues=new Set()
        const {ui,mountain:m}=game
        ui.language(index)
        const el=s=>document.querySelector(s)
        const visible=(e)=>!!(e&&e.offsetWidth&&e.offsetHeight)
        const overlaps=(s,t)=>{
          const a=el(s),b=el(t)
          if(!visible(a)||!visible(b))return
          const x=a.getBoundingClientRect(),y=b.getBoundingClientRect()
          if(Math.min(x.right,y.right)>Math.max(x.left,y.left)+1&&Math.min(x.bottom,y.bottom)>Math.max(x.top,y.top)+1)
            issues.add(s+' touches '+t)
        }
        const fit=(selector,container='body')=>{
          const b=el(container).getBoundingClientRect()
          for(const e of document.querySelectorAll(selector)){
            if(!visible(e))continue
            const r=e.getBoundingClientRect()
            if((e.clientWidth&&e.scrollWidth>e.clientWidth+2)||r.left<b.left-1||r.right>b.right+1||r.top< -1||r.bottom>innerHeight+1){
              issues.add(selector+' > '+e.textContent.trim().slice(0,25)+' '+Math.ceil(r.width)+' / '+e.scrollWidth)
            }
          }
        }
        const t=game.rail.active
        for(const q of t.route.stations){
          t.s=q.s;t.dir=1;t.v=0;t.hold=q.dwell
          m.updateAt=0
          m.update(0)
          fit('#hillDock button')
          fit('#hillViews button')
          overlaps('#hillDock','#controller')
          overlaps('#hillViews','#controller')
          overlaps('#hillViews','#hillDock')
          ui.root.classList.add('hill-wide')
          fit('#hillDock button')
          overlaps('#hillDock','#controller')
          overlaps('#hillViews','#hillDock')
          ui.root.classList.remove('hill-wide')
        }
        el('[data-hill=choose]').click()
        fit('#stations header')
        const calls=Array.from(document.querySelectorAll('[data-stop]'))
        for(const stop of calls){
          stop.click()
          fit('.visit-at button,.train-leg button,.stop-photo button','#stations')
          fit('.station-page','#stations')
          overlaps('.stop-photo h3','.stop-photo button')
          overlaps('.stop-photo small','.stop-photo button')
        }
        const list=el('.call-list')
        if(list.scrollWidth>list.clientWidth+1)issues.add('station list overflows by '+(list.scrollWidth-list.clientWidth))
        el('[data-hill=close]').click()
        for(const kind of ['grove','sunrise']){
          m.startWalk(kind)
          const visit=m.outing
          const test=()=>{
            visit.render(0)
            fit('#footpath header,#footpath footer,.walk-buttons')
            fit('#footpath button')
            overlaps('.walk-time','[data-foot=hide]')
          }
          test()
          visit.slider.value='1000';visit.slider.dispatchEvent(new Event('input'))
          test()
          el('[data-foot=return]').click()
        }
        m.update(0)
        fit('#hillDock button')
        overlaps('#hillDock','#controller')
        return {issues:[...issues],stations:calls.length}
      },i)
      report.stations+=result.stations
      report.layouts++
      if(result.issues.length)report.issues.push({w,h,locale,issues:result.issues})
      if([568,844,1024].includes(w)&&['zh-TW','ru','de'].includes(locale)){
        await frames(p)
        await p.screenshot({path:folder+'/'+w+'-'+locale+'.jpg',quality:89})
      }
    }
  }
  assert.deepEqual(b.errors,[])
  assert.equal(report.stations,report.layouts*22)
  assert.equal(report.issues.length,0,JSON.stringify(report.issues.slice(0,3)))
  console.log(report.layouts+' station guide and walking layouts, '+report.stations+' station panels passed')
}finally{await save(folder+'/results.json',report);await b.browser.close()}
