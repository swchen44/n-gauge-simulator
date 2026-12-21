// Run without a network connection. An optional second argument checks the
// same links on the localhost preview server and opens a seat from the book.
import {chromium} from 'playwright-core'
import {mkdir,stat,readFile} from 'node:fs/promises'
import {join,resolve,relative} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {save} from './browser.mjs'
import {languages,tr} from '../src/i18n/index.ts'
import {room} from '../src/rooms/01/room.ts'
const out=process.argv[2]||'.work/book'
const host=process.argv[3]
if(host)assert.match(host,/^http:\/\/127\.0\.0\.1:\d+$/)
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
const book=pathToFileURL(resolve('docs/index.html')).href
const page=await browser.newPage({viewport:{width:1440,height:930},deviceScaleFactor:1})
const session={browser:browser.version(),runs:[],articles:[],errors:[],broken:[],overflows:[]}
const links=new Set()
page.on('pageerror',e=>session.errors.push(String(e)))
page.on('console',message=>{if(message.type()==='error')session.errors.push(message.text())})
page.on('console',message=>{if(message.text().startsWith('Missing caption'))session.errors.push(message.text())})
async function inspect(name){
  const data=await page.evaluate(()=>{
    const wide=document.documentElement.scrollWidth>innerWidth+1
    const hrefs=[...document.querySelectorAll('[href],[src]')].map(e=>e.href||e.src)
    const errors=[]
    for(const b of document.querySelectorAll('header a,button,.letter a,.article a,.card b,.buy,.doc,.paper code')){
      if(!b.offsetWidth)continue
      if(b.scrollWidth>b.clientWidth+2&&b.clientWidth>0)errors.push(b.innerText.slice(0,36))
    }
    return {wide,hrefs,errors}
  })
  if(data.wide||data.errors.length)session.overflows.push({name,wide:data.wide,buttons:data.errors})
  for(const l of data.hrefs)if(l?.startsWith?.('file:'))links.add(l)
}
const shot=name=>page.screenshot({path:join(out,name+'.png')})
const click=q=>page.locator(q).first().click({timeout:3000})
const nav=key=>click('nav a[href="#'+key+'"]')
async function run(width,height,start,exhaustive=false){
  const label=width+'-'+start
  await page.setViewportSize({width,height})
  await page.goto(book+'?lang='+start+'#gallery/station')
  await page.waitForFunction(()=>document.getElementById('film').children.length===35)
  assert.deepEqual(await page.locator('#language option').allTextContents(),languages.map(x=>x[1]))
  const report={width,height,start}
  session.runs.push(report)
  assert.equal(await page.locator('html').getAttribute('lang'),start)
  await inspect(label+'-gallery')
  if(exhaustive||width===390)await shot(label+'-gallery')
  await click('#prev');assert.match(page.url(),/#gallery\/parts-en$/)
  await click('#next');assert.match(page.url(),/#gallery\/station$/)
  const album=await page.evaluate(async ({exhaustive,start})=>{
    const seen=new Set(),links=[]
    for(const b of document.getElementById('film').children){
      b.click()
      const img=document.querySelector('#hero')
      if(exhaustive){
        await img.decode()
        if(img.naturalWidth!==1920||img.naturalHeight!==1200)throw Error('Size '+img.src)
      }
      if(!img.alt||!document.getElementById('caption').textContent)throw Error('Missing caption')
      if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Photograph width '+start+' '+img.alt)
      const a=document.querySelector('#go')
      if(new URL(a.href).searchParams.get('lang')!==start)throw Error('Wrong language')
      seen.add(img.src)
      links.push(img.src,a.href)
    }
    return {n:seen.size,links}
  },{exhaustive,start})
  report.photographs=album.n
  assert.equal(album.n,35)
  for(const l of album.links)links.add(l)
  await nav('trains')
  await page.waitForSelector('#story a.buy')
  assert.equal(await page.locator('#story p').textContent(),tr(room.catalogue[4].story,languages.findIndex(x=>x[0]===start)))
  await inspect(label+'-trains')
  if(exhaustive||width===390)await shot(label+'-trains')
  await click('#soundSample')
  await page.waitForFunction(()=>typeof audition!=='undefined'&&audition?.whistle&&audition.ctx?.state==='running',null,{timeout:4000})
  report.whistle=await page.evaluate(async()=>{
    const a=audition.analyser,b=new Float32Array(a.fftSize)
    await new Promise(done=>setTimeout(done,215))
    a.getFloatTimeDomainData(b)
    return {type:audition.whistle.family,hz:+audition.whistle.hz.toFixed(1),peak:+Math.max(...b).toFixed(4)}
  })
  assert.equal(report.whistle.type,'steam');assert.ok(report.whistle.peak>0.002)
  const fleet=await page.evaluate(async ({exhaustive,start})=>{
    const forms=new Set(),seats=new Set(),links=[],buttons=document.querySelectorAll('button.card')
    let last=''
    for(const b of buttons){
      b.click()
      const id=b.dataset.id,root=document.querySelector('#story'),ct=root.querySelector('p').textContent
      const model=exhibit.pages.find(x=>x.id===Number(id))
      if(!ct||ct===last||ct!==BookUI.phrase(model.story))throw Error('Caption mismatch '+id)
      if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Story width '+start+' '+id)
      last=ct
      const img=document.querySelector('#vehicle img')
      if(exhaustive){
        await img.decode()
        if(!img.naturalWidth)throw Error('Photo '+id)
      }
      const a=[...root.querySelectorAll('.buy')]
      if(!root.querySelector('#soundSample').innerText.includes(BookUI.phrase(model.tone)))throw Error('Horn caption '+id)
      if(a.length!==3)throw Error('Actions '+id)
      for(const [i,x] of a.entries()){
        const u=new URL(x.href)
        const key=i===2?'album':'ride'
        if(u.searchParams.get(key)!==id||u.searchParams.get('lang')!==start||
           i<2&&u.searchParams.get('side')!==['left','right'][i])throw Error('Action '+id)
        links.push(x.href)
      }
      forms.add(model.stock)
      const select=document.getElementById('whichSeat')
      if(Number(select.value)!==model.seat)throw Error('Default car '+id)
      for(const option of select.options){
        select.value=option.value
        select.dispatchEvent(new Event('change'))
        const car=Number(option.value)+1
        const walk=new URL(document.getElementById('aisle').href)
        if(!walk.searchParams.has('aisle')||walk.searchParams.get('lang')!==start||
           walk.searchParams.get('ride')!==id||Number(walk.searchParams.get('car'))!==car)throw Error('Aisle link '+id+' car '+car)
        links.push(walk.href)
        seats.add(model.stock+'-'+car)
        for(const a of root.querySelectorAll('a.seat')){
          const u=new URL(a.href),photo=a.querySelector('img')
          if(Number(u.searchParams.get('car'))!==car||!photo.src.endsWith('/'+u.searchParams.get('side')+'/'+model.stock+'-'+car+'.webp'))throw Error('Seat '+id+' car '+car)
          if(exhaustive)await photo.decode()
          links.push(photo.src,a.href)
        }
      }
      select.value=String(model.seat);select.dispatchEvent(new Event('change'))
      links.push(img.src)
      if(document.documentElement.scrollWidth>innerWidth+1)throw Error('Wide '+id)
    }
    return {entries:buttons.length,forms:forms.size,seats:seats.size,links}
  },{exhaustive,start})
  for(const l of fleet.links)links.add(l)
  report.stories=fleet.entries;report.formations=fleet.forms
  report.seats=fleet.seats;assert.equal(report.seats,135)
  assert.equal(report.stories,53);assert.equal(report.formations,31)
  const query=page.locator('#query')
  await query.fill('CT273')
  assert.equal(await page.locator('button.card').count(),1)
  await query.fill('XXDoesNotExist')
  assert.equal(await page.locator('button.card').count(),0)
  assert.ok(!await page.locator('#story').isVisible())
  await query.fill('')
  await click('button.card[data-id="34"]')
  await page.locator('#whichSeat').selectOption('3')
  const changed=start==='en'?'zh-TW':'en'
  await page.selectOption('#language',changed)
  assert.equal(await page.locator('#whichSeat').inputValue(),'3')
  assert.match(page.url(),/#trains\/34$/)
  assert.equal(await page.locator('html').getAttribute('lang'),changed)
  await page.reload()
  assert.equal(await page.locator('html').getAttribute('lang'),changed)
  assert.match(page.url(),/#trains\/34$/)
  await page.selectOption('#language',start)
  await nav('study')
  const cases=await page.evaluate(async exhaustive=>{
    const $=id=>document.getElementById(id)
    const links=[]
    let n=0
    for(let i=0;i<5;i++){
      $('views').children[i].click()
      for(let j=0;j<3;j++){
        $('steps').children[j].click()
        const a=$('before'),b=$('after'),ref=$('reference')
        if(exhaustive)await Promise.all([a.decode(),b.decode(),ref.decode()])
        if(a.src===b.src||!$('finding').textContent)throw Error('Pass '+i+' '+j)
        const pairs=[[0,2],[0,1],[1,2]][j]
        if(!a.src.includes('/r'+pairs[0]+'/')||!b.src.includes('/r'+pairs[1]+'/'))throw Error('Pair '+i)
        links.push(a.src,b.src,ref.src)
        $('cut').value=30;$('cut').dispatchEvent(new Event('input'))
        if($('bar').style.left!=='30%')throw Error('Slider')
        n++
      }
    }
    $('views').children[2].click()
    $('steps').children[0].click()
    return {n,links}
  },exhaustive)
  report.pairs=cases.n
  for(const l of cases.links)links.add(l)
  await inspect(label+'-study')
  if(exhaustive||width===390)await shot(label+'-study')
  await nav('plans')
  await inspect(label+'-plans')
    assert.equal(await page.locator('.workLinks a').count(),12)
    assert.equal(await page.locator('.workLinks a[href*="area="]').count(),3)
    assert.equal(await page.locator('.workLinks a[href*="sample=1"]').count(),1)
  for(const anchor of await page.locator('.workLinks a').all()){
    const url=new URL(await anchor.getAttribute('href'),page.url())
    assert.equal(url.searchParams.get('lang'),start)
    links.add(url.href)
  }
  report.documents=await page.locator('a.doc').count()
  if(exhaustive||width===390)await shot(label+'-plans')
  console.log(JSON.stringify(report))
}
try{
  await mkdir(out,{recursive:true})
  await run(1440,930,'zh-TW',true)
  await run(1280,800,'en')
  await run(390,844,'zh-TW')
  await run(320,640,'en')
  for(const [l,[code]] of languages.entries()){
    if(l<2)continue
    await run(320,640,code)
    await page.setViewportSize({width:1100,height:750})
    for(const tab of ['gallery','trains','plans','study']){
      await nav(tab)
      await inspect('1100-'+code+'-'+tab)
      if((tab==='trains'&&code==='ja')||(tab==='gallery'&&code==='es'))await shot(code+'-'+tab)
    }
  }
  session.languages=languages.map(x=>x[0])
  await page.goto(book+'?lang=de#trains/48')
  await page.waitForSelector('#story a.buy')
  const query=page.locator('#query')
  await query.fill('Stromabnehmerwagen')
  assert.equal(await page.locator('button.card').count(),1)
  await page.selectOption('#language','ja')
  assert.equal(await page.locator('button.card').count(),1)
  assert.match(page.url(),/#trains\/48$/)
  await page.setViewportSize({width:320,height:640})
  for(const doc of ['guide','research','engineering','comparison','catalogue','validation']){
    await page.goto(new URL(doc+'.html',book).href)
    await inspect(doc+'-mobile')
    await page.setViewportSize({width:1400,height:920})
    await inspect(doc+'-desktop')
    if(doc==='engineering')await shot(doc)
    session.articles.push({doc,links:await page.locator('a').count()})
    await page.setViewportSize({width:320,height:640})
  }
  const files=new Map()
  for(const l of links){
    const u=new URL(l)
    const file=fileURLToPath(u),name=relative('.',file).replaceAll('\\','/')
    if(!files.has(name))files.set(name,file)
    if(/^#(page-\d+|english)$/.test(u.hash)){
      const body=await readFile(file,'utf8')
      if(!body.includes('id="'+u.hash.slice(1)+'"'))session.broken.push(name+u.hash)
    }
  }
  session.links=links.size;session.files=files.size
  for(const [name,file] of files){
    const ok=await stat(file).catch(()=>null)
    if(!ok?.isFile())session.broken.push(name)
    else if(host){
      const resp=await fetch(new URL('/'+name,host),{method:'HEAD'})
      if(!resp.ok)session.broken.push('HTTP '+resp.status+' '+name)
    }
  }
  console.log('Checked',links.size,'links to',files.size,'files',session.broken,session.errors)
  if(host){
    await page.setViewportSize({width:1440,height:900})
    await page.goto(host+'/docs/index.html?lang=en#trains/34')
    await click('#story .buy')
    await page.waitForFunction(()=>window.game?.ready,null,{timeout:35000})
    session.httpRide=await page.evaluate(()=>[document.documentElement.lang,game.camera.view,game.camera.side,game.rail.active.stock.id,game.rail.active.chosenCar])
    assert.deepEqual(session.httpRide,['en','window',-1,'SHAN',2])
  }
  assert.deepEqual(session.errors,[])
  assert.deepEqual(session.overflows,[])
  assert.deepEqual(session.broken,[])
}finally{
  await save(join(out,'book.json'),session)
  await browser.close()
}
