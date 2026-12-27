import {openBrowser,frames,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {languages} from '../src/i18n/index.ts'
const alpine=process.argv.includes('--alpine')
const dir=process.argv.slice(2).find(a=>!a.startsWith('--'))||(alpine?'.work/room02/sizes':'.work/sizes')
await mkdir(dir,{recursive:true})
const run=await openBrowser(),p=run.page
const tests=[]
const screens=[[568,320],[640,360],[667,375],[720,480],[736,414],[780,360],[812,375],[844,390],[896,414],
  [915,650],[940,600],[960,540],[1024,768],[1180,820],[1194,834],[1240,768],[1280,800],[1366,768],[1440,900],[1920,1080]]
const panels=['','camera','map','parts','collection','help','settings']
try{
  await run.go(alpine?'room=02&freeze':'freeze')
  for(const [width,height] of screens){
    await p.setViewportSize({width,height})
    await frames(p,2)
    for(const l of languages.keys())for(const which of panels){
      const result=await p.evaluate(([l,which])=>{
        const ui=game.ui
        if(ui.lang!==l)ui.language(l)
        ui.open(which)
        const fail=[]
        const selector='#toolbar, #toolbar>*, #controller, #controller header, #state, #drawer, .navGroup, .speed, .switches, .accessories, .memoir, .dispatch, .direction, .destination, .folio, .story, .page, button, .partHead, .drawerBody, .rows'
        for(const elem of document.querySelectorAll(selector)){
          if(!elem.offsetWidth||getComputedStyle(elem).visibility==='hidden')continue
          const r=elem.getBoundingClientRect()
          if(elem.matches('.direction,.sounding,.caption,.reservation')){
            for(const child of elem.children){
              if(!child.getClientRects().length)continue
              const c=child.getBoundingClientRect()
              if(c.left<r.left-1||c.right>r.right+1)fail.push('outside .'+elem.className+' '+child.textContent.slice(0,30))
            }
          }
          if((r.left< -1||r.right>innerWidth+1)&&!(elem.matches('.trainCard')&&getComputedStyle(elem.parentNode).display==='flex'))fail.push('position '+elem.tagName+' '+(elem.id||elem.textContent.slice(0,15)))
          if(elem.scrollWidth>elem.clientWidth+2)fail.push('width '+elem.tagName+' '+(elem.id||elem.textContent.slice(0,15))+' +'+(elem.scrollWidth-elem.clientWidth))
        }
        if(which) {
          const d=document.querySelector('#drawer').getBoundingClientRect()
          if(d.bottom>innerHeight+1)fail.push('below screen')
          const desk=document.querySelector('#controller')
          const box=desk.getBoundingClientRect()
          if(getComputedStyle(desk).visibility==='visible'&&box.width&&box.right>d.left&&box.top<d.bottom)fail.push('controller under '+which)
        }
        return fail
      },[l,which])
      if(result.length)tests.push({width,height,l,which,result})
      if([844,640].includes(width)&&['','collection','parts'].includes(which)&&(l<2||width===844)){
        await frames(p,1)
        await p.screenshot({path:join(dir,width+'-'+l+'-'+(which||'start')+'.png')})
      }
    }
  }
  await p.evaluate(()=>{game.ui.open('');game.camera.ride('window',1);game.ui.walk.toggle()})
  for(const [width,height] of screens){
    await p.setViewportSize({width,height})
    await frames(p,2)
    for(const l of languages.keys()){
      const result=await p.evaluate(l=>{
        const {ui}=game
        ui.desk.folded=innerHeight<=550
        ui.language(l)
        const fail=[]
        const elements=document.querySelectorAll('#seatBar, #walkControls, .seatLine, .walkViews, .walkViews strong, #seatBar button, #carSelect')
        for(const e of elements){
          const r=e.getBoundingClientRect(),label=e.dataset.step||e.dataset.walk||e.dataset.side||e.id||e.className
          if(!e.offsetWidth||r.top<0||r.left<0||r.right>innerWidth+1||r.bottom>innerHeight+1)fail.push(label+' outside')
          if(!e.matches('select')&&e.scrollWidth>e.clientWidth+2)fail.push(label+' width '+(e.scrollWidth-e.clientWidth))
          if(e.matches('select,button')&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))fail.push(label+' covered')
        }
        const desk=document.querySelector('#controller').getBoundingClientRect()
        for(const sel of ['.seatLine','#walkControls']){
          const r=document.querySelector(sel).getBoundingClientRect()
          if(desk.right>r.left&&desk.top<r.bottom)fail.push('controller under '+sel)
        }
        return fail
      },l)
      if(result.length)tests.push({width,height,l,which:'walk',result})
      if([568,667,844,1024,1280].includes(width)&&[0,7,9].includes(l)){
        await frames(p,1)
        await p.screenshot({path:join(dir,width+'-'+l+'-walk.jpg'),quality:90})
      }
    }
  }
  const summary=[...new Set(tests.flatMap(i=>i.result.map(r=>i.width+' '+r)))]
  console.log('Issues',tests.length,[...summary].slice(0,35))
  await save(join(dir,'layout.json'),{screens:screens.length,languages:languages.map(x=>x[0]),states:screens.length*(panels.length+1)*languages.length,failures:tests,errors:run.errors,warnings:run.warnings})
}finally{await run.browser.close()}
