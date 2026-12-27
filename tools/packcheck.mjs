// Exercise the actual delivery archive with all HTTP requests disabled.
import {unzipSync} from 'three/addons/libs/fflate.module.js'
import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises'
import {resolve,dirname,sep,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {openBrowser,frames,save} from './browser.mjs'

const dir=process.argv[2]||'.work/unplugged'
await mkdir('.work',{recursive:true})
await mkdir(dir,{recursive:true})
const pack=await readFile('docs/minasegawa-01.zip')
const tree=unzipSync(pack)
const dest=resolve(await mkdtemp('.work/pack-'))
const base=join(dest,'Minasegawa-01')
for(const [name,bytes] of Object.entries(tree)){
  const file=resolve(dest,name)
  assert.ok(file.startsWith(base+sep))
  await mkdir(dirname(file),{recursive:true})
  await writeFile(file,bytes)
}
const gamePath=join(base,'index.html')
assert.ok((await readFile(gamePath)).equals(await readFile('dist/index.html')))
const run=await openBrowser(1440,900,gamePath),p=run.page
const info={bytes:pack.byteLength,files:Object.keys(tree).length,sameGame:true,external:[],errors:run.errors,warnings:run.warnings}
try{
  // Importing the optional helper must never publish anything. Bind it to
  // an ephemeral loopback port, then check its default path in the archive.
  const {servePhone}=await import(pathToFileURL(join(base,'Phone.mjs')).href)
  const server=await servePhone({port:0})
  try{
    const response=await fetch(server.origin)
    assert.equal(response.status,200)
    assert.ok(Buffer.from(await response.arrayBuffer()).equals(await readFile(gamePath)))
    const qr=await (await fetch(server.qr)).text()
    assert.ok(qr.includes('href="'+server.origin+'?guide"'))
    info.loopback=true
  }finally{server.close()}
  await p.context().setOffline(true)
  p.on('request',req=>{if(/^https?:/.test(req.url()))info.external.push(req.url())})
  const root=pathToFileURL(base+sep).href
  await p.goto(root+'index.html')
  await p.waitForSelector('#entrance')
  await p.locator('#entrance [data-visit="01"]').click()
  await p.waitForFunction(()=>window.game?.ready)
  info.entrance=await p.evaluate(()=>[game.rail.layout.id,game.rail.active.stock.id])
  assert.deepEqual(info.entrance,['01','383'])
  await p.goto(root+'Guide.html')
  info.online=await p.evaluate(()=>navigator.onLine)
  assert.equal(info.online,false)
  await p.locator('a[href="catalogue.html"]').first().click()
  await p.waitForSelector('h1')
  info.plates=await p.locator('.plates').count()
  assert.equal(info.plates,53)
  await p.locator('a[href="#page-5"]').click()
  await p.waitForFunction(()=>location.hash==='#page-5')
  const block=p.locator('.plates').nth(4)
  await block.scrollIntoViewIfNeeded()
  await block.evaluate(node=>Promise.all([...node.querySelectorAll('img')].map(i=>i.decode())))
  await p.screenshot({path:join(dir,'page.png')})
  await block.locator('a').last().click()
  await p.waitForFunction(()=>window.game?.ready,null,{timeout:35000})
  await frames(p,12)
  info.device=await run.info()
  info.seat=await p.evaluate(()=>[game.rail.active.stock.id,game.rail.active.chosenCar+1,game.camera.view,game.camera.side])
  assert.deepEqual(info.seat,['CT273',3,'window',1])
  await p.keyboard.press('q')
  await p.keyboard.press('j')
  await p.waitForFunction(()=>game.sound.events.horns>0)
  await p.keyboard.press('i')
  await p.keyboard.press('l')
  await frames(p,12)
  info.ride=await p.evaluate(()=>({side:game.camera.side,horns:game.sound.events.horns,voice:game.sound.whistle.family,
     lamps:[game.rail.active.headlights,game.rail.active.interior],webgl:game.stage.renderer.getContext().getError(),
     speed:game.rail.active.v,time:game.rail.time}))
  assert.equal(info.ride.side,-1);assert.equal(info.ride.voice,'steam');assert.equal(info.ride.webgl,0)
  assert.deepEqual(info.ride.lamps,[false,false])
  await p.screenshot({path:join(dir,'seat.png')})
  await run.go('view=opposite&clean&speed=18')
  await frames(p,14)
  info.last=await p.evaluate(()=>({hud:!game.ui.hidden,camera:game.camera.view,requested:game.rail.active.requested,model:game.rail.active.stock.id}))
  assert.deepEqual(info.last,{hud:false,camera:'opposite',requested:18,model:'383'})
  await p.screenshot({path:join(dir,'pass.png')})
  // Navigate the multilingual collection from the extracted guide. Force
  // image decoding for every car, not only the default car of each entry.
  await p.goto(root+'Guide.html')
  await p.locator('a[href="Album.html"]').first().click()
  await p.waitForSelector('#film button')
  info.album=await p.evaluate(async root=>{
    const $=id=>document.getElementById(id)
    const links=new Set(),windows=new Set(),photos=new Set()
    const player=link=>{
      const u=new URL(link.href)
      if(u.pathname!==new URL(root+'index.html').pathname||u.searchParams.get('lang')!==document.documentElement.lang)
        throw Error('Unexpected player '+link.href)
      links.add(link.href)
    }
    for(const b of $('film').children){
      b.click()
      const picture=$('hero')
      await picture.decode()
      if(picture.naturalWidth!==1920||picture.naturalHeight!==1200)throw Error(picture.src)
      photos.add(picture.src)
      player($('go'))
    }
    document.querySelector('nav a[href="#plans"]').click()
    const docs=[...document.querySelectorAll('#papers .doc')].map(a=>a.getAttribute('href'))
    for(const a of document.querySelectorAll('.workLinks a'))player(a)
    document.querySelector('nav a[href="#trains"]').click()
    const cards=document.querySelectorAll('button.card')
    for(const card of cards){
      card.click()
      const which=$('whichSeat')
      for(const option of which.options){
        which.value=option.value
        which.dispatchEvent(new Event('change'))
        for(const a of document.querySelectorAll('#windows a')){
          const img=a.querySelector('img')
          await img.decode()
          windows.add(img.src)
          player(a)
        }
        player($('aisle'))
      }
    }
    return {photos:photos.size,windows:windows.size,stories:cards.length,playerLinks:links.size,docs,
      languages:Array.from($('language').options,o=>o.value)}
  },root)
  const {photos,windows,stories,languages,docs}=info.album
  assert.deepEqual([photos,windows,stories,languages.length],[35,270,53,10])
  assert.ok(docs.includes('Guide.html')&&docs.includes('minasegawa-parts.pdf')&&docs.includes('estimate-en.xlsx'))
  for(const path of docs)assert.ok(tree['Minasegawa-01/'+path],path)
  await p.locator('button.card[data-id="52"]').click()
  await p.selectOption('#whichSeat','1')
  for(const code of languages){
    await p.selectOption('#language',code)
    const link=new URL(await p.locator('#aisle').evaluate(a=>a.href))
    assert.equal(link.searchParams.get('lang'),code)
    assert.equal(link.searchParams.get('car'),'2')
  }
  await p.selectOption('#language','ja')
  await p.screenshot({path:join(dir,'album.jpg'),quality:89})
  await p.locator('#windows .seat').first().click()
  await p.waitForFunction(()=>window.game?.ready,null,{timeout:35000})
  info.album.seat=await p.evaluate(()=>[game.rail.active.stock.id,game.rail.active.chosenCar+1,game.camera.side,document.documentElement.lang])
  assert.deepEqual(info.album.seat,['383',2,-1,'ja'])
  await p.goto(root+'Album.html?lang=ru#gallery/observation')
  await p.locator('#go').click()
  await p.waitForFunction(()=>window.game?.ready,null,{timeout:35000})
  await frames(p,5)
  info.aisle=await p.evaluate(()=>({
    car:game.rail.active.chosenCar+1,view:game.camera.view,
    lang:document.documentElement.lang, centred:game.camera.rider.z===0,
    expanded:document.querySelector('[data-walk=toggle]').getAttribute('aria-expanded'),
    clock:game.studio.speed,flow:game.studio.flow
  }))
  assert.deepEqual(info.aisle,{car:1,view:'window',lang:'ru',centred:true,expanded:'true',clock:60,flow:true})
  await p.screenshot({path:join(dir,'aisle.jpg'),quality:89})
  await p.keyboard.press('0')
  assert.notEqual(await p.evaluate(()=>game.camera.rider.z),0)
  await p.goto(root+'index.html?guide&part=20-000')
  await p.waitForSelector('#surveyPins .mapPin')
  info.parts=await p.evaluate(()=>[guide.bill.total.length,guide.parts.current.used,guide.parts.current.packs])
  assert.deepEqual(info.parts,[81,94,24])
  await p.locator('[data-site-tab=buyTab]').click()
  await p.locator('[data-do=card]').click()
  await p.waitForSelector('#fieldCard img')
  await p.waitForFunction(()=>document.querySelector('#fieldCard img').naturalWidth===1200)
  await p.screenshot({path:join(dir,'card.jpg'),quality:89})
  await p.goto(root+'index.html?guide&area=F4')
  await p.waitForSelector('#areaSheet[open]')
  info.area=await p.locator('[data-area-sku]').count()
  assert.equal(info.area,29)
  await p.locator('[data-enlarge]').click()
  await p.locator('[data-area-sku="23-476"]').click()
  await p.waitForSelector('#surveyPins .mapPin')
  info.shop=await p.evaluate(()=>[guide.parts.sku,guide.parts.item.key,guide.parts.locator.area])
  assert.deepEqual(info.shop,['23-476','23-476@2341','F4'])
  await p.screenshot({path:join(dir,'shop.jpg'),quality:89})
  assert.deepEqual(run.errors,[]);assert.deepEqual(info.external,[])
  console.log(JSON.stringify(info))
}finally{
  await save(join(dir,'offline.json'),info)
  await run.browser.close()
}
