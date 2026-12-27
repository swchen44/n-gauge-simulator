// Verify the illustrated guide on disk, on loopback or on the game's Pages
// deployment. All destinations and embedded media stay within the build.
import {chromium} from 'playwright-core'
import {mkdir,mkdtemp,readFile,stat,writeFile} from 'node:fs/promises'
import {resolve,join,dirname} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {strict as assert} from 'node:assert'
import {save} from './browser.mjs'
import {journeys} from '../src/rooms/02/journeys.ts'
import {swiss} from '../src/rooms/02/stock.ts'
import {room} from '../src/rooms/02/room.ts'
import {lengthOf} from '../src/core/operation.ts'
import {launch} from '../src/core/launch.ts'
import '../docs/falkental/film.js'

const args=process.argv.slice(2).filter(k=>!k.startsWith('--'))
const portable=process.argv.includes('--pack')
const out=args[1]||(portable?'.work/falkental-qa/portable':'.work/falkental-qa/guide')
await mkdir(out,{recursive:true})
async function extract(){
  const {unzipSync}=await import('three/addons/libs/fflate.module.js')
  const {kit,packName}=await import('./alpine-pack.mjs')
  const data=await readFile(args[0]||'docs/'+packName)
  // Only import the phone helper from an exact copy of this checkout's kit.
  assert(data.equals(await kit()),'Rebuild the portable kit first')
  const tmp=await mkdtemp(join(out,'unpacked-'))
  for(const [name,bytes] of Object.entries(unzipSync(data))){
    assert(/^Falkental-02\/[a-zA-Z0-9_./-]+$/.test(name)&&!name.includes('..'))
    const file=join(tmp,name)
    await mkdir(dirname(file),{recursive:true})
    await writeFile(file,bytes,{flag:'wx'})
  }
  return join(tmp,'Falkental-02')
}
const folder=portable?await extract():null
const target=portable?join(folder,'falkental/index.html'):args[0]||'docs/falkental/index.html'
const url=/^https?:/.test(target)?new URL(target):pathToFileURL(resolve(target))
const local=url.protocol==='file:'
const published=url.href==='https://swchen44.github.io/n-gauge-simulator/falkental/'
assert(local||published||/^(127\.0\.0\.1|localhost)$/.test(url.hostname))
const play=portable||process.argv.includes('--play')
const b=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:[play?'--enable-gpu':'--disable-gpu']})
const report={url:url.href,errors:[],external:[],layouts:[],trips:[],panels:[],links:0,chapters:[],fits:[],stories:[]}
const p=await b.newPage({viewport:{width:1440,height:900}})
p.setDefaultTimeout(published?180000:22000)
if(portable)await p.context().setOffline(true)
const shot=(name,fullPage=false)=>p.screenshot({path:join(out,name+'.jpg'),quality:91,fullPage})
p.on('pageerror',e=>report.errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url()])})
p.on('request',r=>{
  const u=new URL(r.url())
  if(u.protocol.startsWith('http')&&u.origin!==url.origin)report.external.push(u.href)
})
async function exists(path){
  const u=new URL(path)
  u.hash='';u.search=''
  if(local)assert((await stat(fileURLToPath(u))).isFile(),u.href)
  else{
    assert.equal(u.origin,url.origin)
    const response=await fetch(u,{method:'HEAD'})
    assert.equal(response.status,200,u.href)
  }
}
async function checkFleet(lang){
  const rows=p.locator('#lineup button')
  assert.equal(await rows.count(),swiss.length)
  assert.equal(await p.locator('#cut-cars').getAttribute('href'),'trains-'+lang+'.pdf')
  const custom=['','0','-1','100000','188.9','189','317','329','354','355','367','543','554.9','555','99999']
  for(const choice of [...custom,...room.circuits]){
    if(typeof choice==='string')await p.fill('#length',choice)
    else await p.click('[data-track="'+choice.id+'"]')
    const length=typeof choice==='string'?Number(choice):choice.stop.length
    assert.equal(Number(await p.inputValue('#length')),length)
    const fits=await rows.evaluateAll(nodes=>nodes.map(n=>n.dataset.fit))
    assert.deepEqual(fits,swiss.map(m=>{
      if(length<1||length>99999)return 'unknown'
      return length<lengthOf(m)?'over':length<lengthOf(m)+12?'close':'stop'
    }),String(length)+' mm')
    report.fits.push({lang,length,fits})
  }
  await p.click('[data-track="C"]')
  for(const [i,train] of swiss.entries()){
    await rows.nth(i).click()
    const stories=room.catalogue.filter(s=>s.stock===train.id)
    for(const [j,entry] of stories.entries()){
      if(j)await p.click('#next-car')
      await p.locator('#roster img').evaluate(e=>{e.loading='eager';return e.decode()})
      const q=new URL(await p.locator('#roster .go').getAttribute('href'),url)
      assert.equal(q.searchParams.get('room'),'02')
      assert.equal(q.searchParams.get('lang'),lang)
      const index=new URL(await p.locator('#roster a[href*="album="]').getAttribute('href'),url)
      assert.equal(index.searchParams.get('album'),String(entry.id))
      const {rail}=launch(room,q.searchParams)
      assert.equal(rail.active.stock.id,train.id)
      if(entry.id===55)assert.equal(rail.active.chosenCar,1)
      assert.equal(await p.locator('#roster p').textContent(),entry.story[Number(lang==='en')])
      assert.equal(await p.locator('.model-ref b a').count(),train.custom?0:1)
      if(!train.custom)assert((await p.locator('.model-ref b a').textContent()).includes(train.sku))
      report.stories.push({lang,id:entry.id,train:train.id})
    }
  }
  await rows.nth(3).click()
}
try{
  const links=new Set(),targets=new Map()
  await p.goto(url.href)
  await p.waitForSelector('#trips a')
  for(const lang of ['zh-TW','en']){
    if(lang==='en')await p.click('#lang')
    assert.equal(await p.locator('html').getAttribute('lang'),lang==='en'?'en':'zh-Hant')
    const routes=await p.locator('#routes button').count()
    assert.equal(routes,5)
    await checkFleet(lang)
    for(const filter of ['A','B','C','D','*']){
      await p.click('[data-route="'+filter+'"]')
      const rows=await p.locator('#trips a').evaluateAll(els=>els.map(el=>new URL(el.href).searchParams.get('journey')))
      assert.deepEqual(rows.sort(),journeys.filter(r=>filter==='*'||r.line===filter).map(r=>r.id).sort())
    }
    await p.evaluate(async()=>{
      document.querySelectorAll('details').forEach(e=>{e.open=true})
      // The zoom dialog receives its source only when opened below.
      await Promise.all([...document.images].filter(img=>img.src||!img.closest('#proof')).map(async img=>{
        img.loading='eager'
        try{await img.decode()}catch{throw Error('Cannot decode '+img.outerHTML.slice(0,230))}
      }))
      await document.fonts.ready
    })
    for(const [w,h] of [[1440,900],[1180,820],[844,390],[780,360],[568,320],[390,844],[320,740]]){
      await p.setViewportSize({width:w,height:h})
      const issues=await p.evaluate(()=>{
        const nodes=document.querySelectorAll('a,button,img,h1,h2,h3,p,strong,small,figure,summary')
        const issues=Array.from(nodes).filter(e=>{
          const r=e.getBoundingClientRect()
          return r.width&&(r.left<-.51||r.right>innerWidth+.51||e.clientWidth&&e.scrollWidth>e.clientWidth+2)
        }).map(e=>e.outerHTML.slice(0,125))
        if(innerWidth>innerHeight)for(const e of document.querySelectorAll('.fare a')){
          const r=e.getBoundingClientRect()
          if(r.height<44||r.bottom+scrollY>innerHeight+1)issues.push('First screen '+e.textContent)
        }
        return issues
      })
      report.layouts.push({lang,w,h,issues})
      assert.deepEqual(issues,[],lang+' '+w+'px '+issues.join(', '))
      if([1440,844,568,390].includes(w)){
        await p.evaluate(()=>scrollTo(0,0))
        await shot(lang+'-'+w)
      }
    }
    await p.setViewportSize({width:1280,height:800})
    await p.locator('#fleet').screenshot({path:join(out,lang+'-fleet.jpg')})
    const anchors=await p.evaluate(()=>[...document.links].map(a=>a.href))
    for(const raw of anchors){
      const u=new URL(raw)
      if(u.origin!==url.origin||u.protocol!==url.protocol)continue
      if(u.searchParams.has('room'))assert.equal(u.searchParams.get('lang'),lang)
      u.search='';u.hash='';links.add(u.href)
    }
    const cards=await p.locator('#contact button').count()
    assert.equal(cards,18)
    for(let i=0;i<cards;i++){
      await p.locator('#contact button').nth(i).click()
      await p.locator('#photo').evaluate(e=>e.decode())
      const id=await p.locator('#visit').getAttribute('href')
      assert(id.includes('room=02')&&id.includes('lang='+lang),id)
    }
    await p.click('#zoom')
    await p.waitForSelector('#proof[open]')
    await p.keyboard.press('ArrowRight')
    assert((await p.locator('#proof img').getAttribute('src')).endsWith('all.webp'))
    await p.keyboard.press('Escape')
    await p.click('#part-zoom')
    assert((await p.locator('#proof img').getAttribute('src')).endsWith('bridge-'+lang+'.webp'))
    await p.click('#close')
    for(let j=0;j<3;j++){
      await p.click('[data-study="'+j+'"][data-step="0"]')
      await p.click('#next')
      await p.click('#next')
      await p.locator('#proof img').evaluate(e=>e.decode())
      assert((await p.locator('#proof img').getAttribute('src')).endsWith('-2.webp'))
      await p.click('#close')
    }
    const list=await p.locator('#examples a').evaluateAll(els=>els.map(e=>e.href))
    for(const q of list)targets.set(new URL(q).searchParams.get('part'),q)
    const id=lang==='en'?'driver':'heidi'
    report.trips.push(await p.locator('#trips a[href*="journey='+id+'"]').getAttribute('href'))
    const chapters=p.locator('#chapters button')
    assert.equal(await chapters.count(),globalThis.falkentalFilm.length)
    await p.waitForFunction(()=>document.querySelector('video').readyState>=1)
    const jumps=await p.locator('#chapters a').evaluateAll(nodes=>nodes.map(n=>n.href))
    assert.equal(jumps.length,globalThis.falkentalFilm.length)
    const target=new URL(report.trips.at(-1),url)
    for(const [i,[t,query]] of globalThis.falkentalFilm.entries()){
      target.search='room=02&'+query+'&lang='+lang
      assert.equal(jumps[i],target.href)
      await chapters.nth(i).click()
      await p.waitForFunction(t=>{
        const v=document.querySelector('video')
        return !v.seeking&&!v.paused&&v.currentTime>t+.05&&v.currentTime<t+1.4
      },t)
      await p.evaluate(()=>document.querySelector('video').pause())
      assert.equal(await p.locator('#chapters [aria-current=true] button').getAttribute('data-clip'),String(i))
      report.chapters.push({lang,t,query})
    }
    report.duration=await p.locator('video').evaluate(e=>e.duration)
    assert(Math.abs(report.duration-122)<.1)
    await p.evaluate(()=>scrollTo(0,0))
    if(lang==='zh-TW')await shot('guide',true)
  }
  for(const href of links)await exists(href)
  report.links=links.size
  const game=new URL(report.trips[0],url)
  game.search=''
  const player=local?await readFile(fileURLToPath(game)):Buffer.from(await (await fetch(game)).arrayBuffer())
  assert(player.equals(await readFile('dist/index.html')),'Guide opens a different build')
  for(const [key,q] of targets){
    await p.goto(q)
    await p.waitForFunction(()=>window.guide?.parts?.item)
    const actual=await p.evaluate(()=>guide.parts.item.key)
    report.panels.push({key,actual})
    assert.equal(actual,key)
  }
  assert.equal(targets.size,4)
  if(play)for(const href of report.trips){
    await p.goto(new URL(href,url).href)
    await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.2,null,{timeout:60000})
    const [room,id,view,gl]=await p.evaluate(()=>[game.rail.layout.id,game.rail.active.stock.id,game.camera.view,game.stage.renderer.getContext().getError()])
    assert.deepEqual([room,id,view,gl],href.includes('heidi')?['02','HEIDI','steam',0]:['02','GEX','cab',0])
    await shot('play-'+id)
  }
  if(portable){
    await p.goto(pathToFileURL(join(folder,'index.html')).href)
    await p.waitForSelector('#entrance')
    await p.click('#entrance [data-visit="02"]')
    await p.waitForFunction(()=>window.game?.ready)
    report.entrance=await p.evaluate(()=>[game.rail.layout.id,game.rail.active.stock.id])
    assert.deepEqual(report.entrance,['02','GEX'])
    await p.goto(pathToFileURL(join(folder,'Falkental.html')).href)
    await p.waitForFunction(()=>window.game?.ready&&game.rail.time>.2,null,{timeout:60000})
    assert.equal(new URL(p.url()).search,'?room=02')
    assert.equal(await p.evaluate(()=>game.rail.layout.id),'02')
    await shot('entry')
    const {servePhone}=await import(pathToFileURL(join(folder,'Phone.mjs')).href)
    const server=await servePhone({address:'127.0.0.1',port:0})
    try{
      const scan=await (await fetch(server.qr+'?room=02')).text()
      const urls=await p.evaluate(html=>{
        const qr=new DOMParser().parseFromString(html,'text/html')
        return ['link','guideLink'].map(id=>qr.getElementById(id).href)
      },scan)
      assert.deepEqual(urls,[server.origin+'?room=02',server.origin+'?guide&room=02'])
      assert(Buffer.from(await (await fetch(server.origin+'?room=02')).arrayBuffer()).equals(player))
      assert.equal((await fetch(server.origin+'README.txt')).status,404)
      report.portable={entry:'02',phone:'loopback',bytes:player.length}
    }finally{server.close()}
  }
  assert.deepEqual(report.external,[])
  assert.deepEqual(report.errors,[])
  console.log(report.layouts.length,'layouts,',report.links,'local paths,',report.panels.length,'lookup targets,',
    report.fits.length,'platform comparisons,',report.stories.length,'stories and',report.duration,'s of film')
}finally{
  await save(join(out,'report.json'),report)
  await b.close()
}
