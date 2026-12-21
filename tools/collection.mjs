import {openBrowser,frames,measure,save} from './browser.mjs'
import {mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const folder=process.argv[2]||'.work/drive'
const run=await openBrowser(1440,900),p=run.page
const result={actions:[],entries:[],sounds:[],errors:run.errors,warnings:run.warnings}
const info=(action,data=true)=>{
  console.log(action,JSON.stringify(data));result.actions.push({action,data})
}
const click=selector=>p.locator(selector).first().click()
const button=id=>click('[data-do="'+id+'"]')
const press=c=>p.keyboard.press(c)
const choose=id=>click('[data-entry="'+id+'"]')
const snap=name=>p.screenshot({path:join(folder,name+'.png')})
const count=()=>p.locator('.trainCard').count()
p.setDefaultTimeout(9000)
p.setDefaultNavigationTimeout(45000)
async function hear(){
  return await p.evaluate(async()=>{
    const {sound}=game
    if(!sound.ctx)throw Error('Audio context was not created')
    const {analyser:a,ctx:c}=sound
    const time=c.currentTime
    // Read samples from the real output after the dynamics compressor.
    // The railway is paused so the only input is the preview.
    const data=new Float32Array(a.fftSize),spec=new Float32Array(a.frequencyBinCount)
    a.smoothingTimeConstant=.28
    let peak=0,avg=0,bin=0,max=-300
    do{
      await new Promise(requestAnimationFrame)
      if(a){
        a.getFloatTimeDomainData(data)
        a.getFloatFrequencyData(spec)
        let total=0
        for(const n of data){peak=Math.max(peak,Math.abs(n));total+=n*n}
        avg=Math.max(avg,Math.sqrt(total/data.length))
        for(let i=0;i<spec.length;i++)if(spec[i]>max){max=spec[i];bin=i}
      }
    }while(c.currentTime-time<.29)
    const w=sound.whistle
    return {peak:+peak.toFixed(4),rms:+avg.toFixed(4),type:w.family,
      firstPipe:+w.hz.toFixed(1),loudestBin:Math.round(bin*c.sampleRate/a.fftSize)}
  })
}
async function seat(i,car,dir){
  await press(dir<0?'q':'e')
  await frames(p,3)
  const info=await p.evaluate(()=>{
    const {camera:c,rail:r,stage:s,fleet:f}=game,t=r.active,idx=t.chosenCar
    const at=f.models.get(r.selected).state[idx].pose
    const dot=v=>-(v.x-at.x)*Math.sin(at.a)+(v.z-at.z)*Math.cos(at.a)
    const sign=t.orientation*t.dir
    return {mode:c.mode,side:c.side,seat:idx,from:+(dot(s.camera.position)*sign).toFixed(3),
      to:+(dot(s.aim)*sign).toFixed(3),selected:Number(document.querySelector('#carSelect').value),
      pressed:Number(document.querySelector('[data-side][aria-pressed=true]').dataset.side)}
  })
  assert.equal(info.seat,car);assert.equal(info.selected,car);assert.equal(info.side,dir)
  assert.equal(info.mode,'window');assert.equal(info.pressed,dir)
  assert.ok(info.from*dir>2&&info.from*dir<9&&info.to*dir>40,'camera '+i+' '+JSON.stringify(info))
  return info.from
}
async function catalogue(l){
  await click('[data-lang="'+l+'"]')
  await button('collection')
  assert.equal(await count(),53)
  const all=await p.evaluate(()=>game.rail.layout.catalogue.map(e=>{
    const m=game.rail.model(e.stock)
    return {id:e.id,car:e.car,title:e.title,sku:m.vehicles?.[e.car]?.sku??m.sku,
      seat:m.vehicles&&!m.vehicles[e.car].seat?m.window.car:e.car,stock:e.stock,count:m.lengths.length}
  }))
  const find=p.locator('#searchTrain')
  await find.fill('蒸汽女王');assert.equal(await count(),1)
  await choose(5)
  await button('listen');await p.waitForFunction(()=>game.sound.enabled&&game.sound.events.horns>0)
  const first=await hear()
  assert.equal(first.type,'steam');assert.ok(first.rms>.001)
  await snap('album-'+(l?'en':'zh'))
  await click('[data-album="star"]')
  await find.fill('')
  await click('[data-album="starred"]')
  assert.equal(await count(),1)
  await click('[data-album="starred"]')
  await click('[data-album="star"]')
  await find.fill('10-1969')
  assert.equal(await count(),2)
  await find.fill('')
  await p.selectOption('#collectionRegion','TW')
  const taiwan=await count()
  assert.ok(taiwan>=20)
  await p.selectOption('#collectionType','coach')
  const cars=await count()
  assert.ok(cars>4&&cars<taiwan)
  await p.selectOption('#collectionType','all')
  await p.selectOption('#collectionRegion','allRegions')
  await click('[data-album=years]')
  assert.equal(await p.locator('.trainCard').first().getAttribute('data-entry'),'5')
  await choose(40)
  await click('[data-photo="40"]')
  await p.waitForSelector('dialog[open]')
  await press('Escape')
  await p.waitForSelector('dialog[open]',{state:'hidden'})
  assert.equal(await p.evaluate(()=>game.ui.panel),'collection')
  await click('[data-lang="'+(1-l)+'"]')
  assert.equal(await p.evaluate(()=>game.ui.album.current.id),40)
  await click('[data-lang="'+l+'"]')
  await click('[data-album=years]')
  await button('close')
  info('filters, shortlist, source language, picture and horn',{l,taiwan,cars,first})
  return all
}
async function allEntries(entries,l){
  const played=new Set()
  for(const e of entries){
    await button('collection')
    await choose(e.id)
    assert.equal(await p.locator('.caption h3').innerText(),e.title[l])
    const scan=await p.evaluate(()=>{
      const el=document.querySelector('.print img')
      return {matches:document.querySelectorAll('.trainCard[aria-pressed=true]').length,
        text:document.querySelector('.story p').innerText.length,width:el.naturalWidth}
    })
    assert.equal(scan.width,640);assert.equal(scan.matches,1);assert.ok(scan.text>=40)
    if(!l&&!played.has(e.stock)){
      const prior=await p.evaluate(()=>game.sound.events.horns)
      await button('listen')
      await p.waitForFunction(x=>game.sound.events.horns>x,prior)
      const data=await hear()
      assert.ok(data.rms>.001&&data.peak<.98)
      played.add(e.stock)
      result.sounds.push({stock:e.stock,...data})
    }
    const board=await p.locator('[data-board=C]').count()
    await click(board?'[data-board=C]':'[data-place=C]')
    await frames(p,3)
    const state=await p.evaluate(()=>{
      const {rail:r,stage:s,fleet,bill}=game,t=r.active,b=fleet.models.get(r.selected)
      return {id:t.entry,train:t.stock.id,n:b.items.length,car:t.chosenCar,selected:r.selected,at:game.ui.panel,
        sku:b.items.map(x=>x.sku),slots:s.motion.size,gl:s.renderer.getContext().getError(),
        packs:bill.trainBoxes}
    })
    assert.equal(state.at,'');assert.equal(state.selected,'C')
    assert.equal(state.id,e.id);assert.equal(state.train,e.stock);assert.equal(state.n,e.count)
    assert.equal(state.gl,0);assert.equal(state.sku[e.car],e.sku)
    assert.equal(state.car,e.seat);assert.ok(state.packs>0);assert.equal(state.slots,8+e.count)
    const left=await seat(e.id,e.seat,-1),right=await seat(e.id,e.seat,1)
    assert.equal(left,-right)
    if(e.id===40){
      await frames(p,8)
      await snap('window-'+(l?'en':'zh'))
      await p.selectOption('#carSelect','11')
      await seat(e.id,11,1)
      await press(']')
      await seat(e.id,0,1)
    }
    result.entries.push({lang:l?'en':'zh-TW',id:e.id,model:e.stock,cars:state.n,seat:e.seat+1,sku:e.sku,left,right})
    if(e.id%10===0||e.id===entries.length)console.log('read, place and board',l,e.id)
  }
}
try{
  await mkdir(folder,{recursive:true})
  result.startup=await run.go('freeze')
  result.device=await run.info()
  for(const l of [0,1])await allEntries(await catalogue(l),l)
  assert.equal(new Set(result.sounds.map(q=>q.type)).size,10)
  assert.equal(new Set(result.sounds.map(q=>q.type+'-'+q.firstPipe)).size,31)
  await p.keyboard.down('j')
  await p.waitForFunction(()=>game.sound.whistle.until-game.sound.ctx.currentTime>4.5)
  await p.keyboard.up('j')
  await p.waitForFunction(()=>game.sound.whistle.until-game.sound.ctx.currentTime<1)
  info('hold and release')
  assert.deepEqual(run.errors,[])
}finally{
  await save(join(folder,'collection.json'),result)
  await run.browser.close()
}
