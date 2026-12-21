// Run against a fresh browser so saved stock and custom camera choices
// cannot mask errors in an opening bill.
import {openBrowser,frames,save} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {mkdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {Bill} from '../src/core/bill.ts'
import {room} from '../src/rooms/01/room.ts'
import {opening} from '../src/core/opening.ts'
import plan from '../src/rooms/01/plan.generated.json' with {type:'json'}
const out=process.argv[2]||'.work/parts'
await mkdir(out,{recursive:true})
const r=await openBrowser(1440,900),p=r.page,report={steps:[],downloads:[]}
p.setDefaultTimeout(11500)
const click=async q=>p.locator(q).first().click()
const done=async()=>{await p.waitForFunction(()=>!game.camera.transition);await frames(p,9)}
const snap=async file=>{await done();await p.screenshot({path:join(out,file+'.jpg'),quality:91})}
const count=async()=>p.evaluate(()=>game.ui.parts.locator.groups.flatMap(x=>x.members).length)
const work=async action=>click('[data-do="'+action+'"]')
const view=async id=>{await click('[data-frame="'+id+'"]');await done()}
const mark=async id=>{await click('.pinModes [data-mark="'+id+'"]');await done()}
const focus=async()=>p.evaluate(()=>game.ui.parts.item?.key)
const search=async value=>{
  const field=p.locator('#find')
  await field.fill(value)
  await field.press('Enter');await done()
}
async function download(q){
  const pending=p.waitForEvent('download')
  await click(q)
  const file=await pending,name=file.suggestedFilename()
  const path=join(out,name)
  await file.saveAs(path)
  const bytes=await readFile(path)
  report.downloads.push({name,bytes:bytes.length})
  return {name,bytes}
}
const pass=name=>{console.log(name);report.steps.push(name)}
try{
  report.start=await r.go('view=station&freeze&quality=high&part=20-000&lang=zh-TW')
  const bill=new Bill(room.products,opening(plan.items))
  for(const l of [0,1])assert.equal(await p.evaluate(l=>game.bill.csv(l),l),bill.csv(l))
  await snap('atlas')
  assert.equal(await count(),94)
  await mark('one');assert.equal(await count(),1)
  await mark('off');assert.equal(await count(),0)
  assert.equal(await p.evaluate(()=>game.stage.selected),0)
  await click('.pinToggle');await done()
  assert.equal(await count(),94)
  const group=await p.locator('.mapPin.cluster').first().getAttribute('data-count')
  assert(Number(group)>1)
  await click('.mapPin.cluster');await done()
  assert.equal(await p.locator('#spotCount').innerText(),group)
  await click('[data-location]');await done()
  assert.equal(await p.evaluate(()=>game.ui.parts.locator.mode),'above')
  await click('[data-do=showAll]');await done()
  assert.equal(await count(),94)
  await p.fill('#spotQuery','A-024');await p.locator('#spotQuery').press('Enter');await done()
  assert.equal(await focus(),'A-024')
  await view('solo')
  assert(await p.evaluate(()=>game.stage.isolate===game.ui.parts.item.id))
  await work('inspect');await done()
  assert(!(await p.locator('.pinModes [data-mark=all]').isDisabled()))
  assert.equal(await p.evaluate(()=>game.stage.isolate),0)
  await click('#mini',{position:{x:20,y:15}});await done()
  assert.equal(await p.evaluate(()=>game.ui.parts.locator.mode),'above')
  await search('Ａ－０２４')
  assert.equal(await focus(),'A-024')
  assert.equal(await p.evaluate(()=>game.ui.parts.locator.mode),'above')
  await work('close')
  assert.equal(await p.evaluate(()=>game.camera.view),'station')
  pass('clusters, selected pin, clear, jump, isolate and restore')
  await work('parts')
  await search('ＦＣ１８３')
  assert.equal(await count(),2998)
  await work('partition');await snap('squares')
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('[data-grid-cell] b')].reduce((n,b)=>n+Number(b.textContent),0)),2998)
  await click('[data-grid-cell="C2"]');await snap('region')
  assert.equal(await p.locator('#spotCount').innerText(),'26')
  await click('[data-sheet-page="1"]')
  const firstKey=await p.locator('[data-location] span small').first().innerText()
  await click('[data-location]');await done()
  assert.equal(await focus(),firstKey)
  await p.selectOption('#areaChoice','');await done()
  assert.equal(await count(),2998)
  await p.selectOption('#areaChoice','C2');await done()
  assert.equal(await p.locator('#spotCount').innerText(),'26')
  const first=await focus()
  await work('previous');await done()
  assert.equal(await p.locator('[data-do=showList]').textContent(),'26 / 26')
  assert.match(await p.locator('#address').innerText(),/^C2/)
  await work('next');await done()
  assert.equal(await focus(),first)
  assert.equal(await p.locator('[data-do=showList]').textContent(),'1 / 26')
  await work('showAll')
  await search('22-018BK');await view('above');await snap('bench')
  const hit=await p.evaluate(()=>{
    const s=game.stage,rect=document.querySelector('#surveyRect').getBoundingClientRect()
    return [s.below,s.pick(rect.left+rect.width/2,rect.top+rect.height/2)?.key]
  })
  assert.deepEqual(hit,[true,await focus()])
  const rect=await p.locator('#surveyRect').boundingBox()
  await mark('off')
  await p.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2)
  await done()
  assert.equal(await focus(),hit[1])
  assert.equal(await p.evaluate(()=>game.ui.parts.locator.mode),'above')
  assert.equal(await p.evaluate(()=>game.stage.below),true)
  await search('24-825');await view('above');await snap('cables')
  assert(await p.locator('#wireRoutes').isVisible())
  await mark('off');assert(await p.locator('#wireRoutes').isHidden())
  await mark('all')
  await work('close')
  assert(!(await p.evaluate(()=>game.stage.below)))
  pass('2,998 locations by grid, table section and selectable wiring')
  await work('parts')
  await search('２０－０００')
  await click('[data-site-tab=buyTab]')
  await click('[data-count-pack="1"]')
  assert.equal(await p.locator('#cartTotal').textContent(),'561')
  assert.equal(await p.locator('.buyPlan [data-remaining]').textContent(),'23')
  assert.equal(await p.locator('.supplyInfo a[href]').count(),2)
  await snap('purchase')
  const file=await download('[data-do=shopping]')
  assert.equal(file.name,'N-01-shopping-zh-TW.csv')
  const lines=file.bytes.toString().trim().split('\r\n')
  assert.equal(lines.length,81)
  assert.equal(lines[0].split('","').length,23)
  assert.match(lines.find(l=>l.includes('"20-000"')),/"24","1","23","2","94"/)
  const full=await download('[data-do=download]')
  assert.equal(full.bytes.toString(),bill.csv(0))
  const placements=await download('[data-do=placements]')
  assert.equal(placements.name,'N-01-20-000-locations-zh-TW.csv')
  assert.equal(placements.bytes.toString().trim().split('\r\n').length,95)
  await work('card');await p.waitForSelector('#fieldCard[open] img');await snap('field-card')
  await p.locator('#fieldCard img').focus();await p.keyboard.press('Enter')
  assert(await p.locator('#fieldCard.expanded').count())
  await p.keyboard.press('Space')
  assert.equal(await p.locator('#fieldCard.expanded').count(),0)
  const card=await download('#fieldCard a')
  assert.equal(card.name,'N-01-20-000-zh-TW.png')
  assert.deepEqual([card.bytes.readUInt32BE(16),card.bytes.readUInt32BE(20)],[1200,1698])
  await p.keyboard.press('Escape')
  await p.waitForSelector('#fieldCard',{state:'detached'})
  await work('backParts')
  await p.fill('#find','')
  await click('[data-filter-parts=onlyOwned]')
  assert.equal(await p.locator('[data-sku]').count(),1)
  await click('[data-lang="1"]')
  assert((await p.locator('[data-sku]').first().innerText()).includes('20-000'))
  await r.go('freeze&quality=eco&part=A-024')
  assert.equal(await focus(),'A-024')
  await click('[data-site-tab=buyTab]')
  assert.equal(await p.locator('#owned').inputValue(),'1')
  await click('.looseStock summary')
  await p.fill('[data-loose]','2')
  assert.equal(await p.locator('.buyPlan [data-remaining]').textContent(),'22')
  await p.fill('[data-loose]','0')
  assert.equal(await p.locator('.buyPlan [data-remaining]').textContent(),'23')
  await p.fill('#owned','24')
  assert.equal(await p.locator('.buyPlan [data-remaining]').textContent(),'0')
  await work('stay')
  assert.deepEqual(await p.evaluate(()=>[game.camera.view,!!game.camera.gate,game.ui.panel,game.stage.selected]),['parts-top',false,'',0])
  pass('stock, three CSV exports, card, keyboard, language, deep link and keep view')
  await work('parts')
  await search('23-058-1')
  await click('[data-site-tab=buyTab]')
  await click('.looseStock summary')
  await p.fill('[data-loose=long]','3')
  assert.equal(await p.locator('.buyPlan [data-remaining]').textContent(),'8')
  await p.fill('[data-loose=short]','2')
  assert.equal(await p.locator('.buyPlan [data-remaining]').textContent(),'7')
  await snap('matching-parts')
  await search('24-818')
  const feed=await p.evaluate(()=>{
    const parts=game.ui.parts,results=[]
    for(let j=0;j<parts.current.locations.length;j++){
      parts.index=j
      parts.locator.frame('above',true)
      game.camera.update(0)
      parts.update(true,performance.now()+500)
      const {x,y,z}=game.camera.atMap
      const point=parts.item.pos
      results.push({key:parts.item.key,error:Math.hypot(x-point[0],y-point[1],z-point[2]),
        at:[document.querySelector('#fromLeft').textContent,document.querySelector('#fromBack').textContent],
        expected:[(2500+point[0]).toFixed(1)+' mm',(1250+point[2]).toFixed(1)+' mm']})
    }
    return results
  })
  assert.equal(feed.length,6)
  for(const f of feed){assert(f.error<.001);assert.deepEqual(f.at,f.expected)}
  report.feed=feed
  await view('inspect');await snap('joiners')
  pass('loose stock, component limits and six rail feed datums')
  await search('T1345')
  await work('examples');await snap('turf-map')
  assert.equal(await count(),3)
  await click('[data-location="1"]');await done()
  await view('inspect');await snap('turf')
  assert.equal(await p.evaluate(()=>game.ui.parts.index),1)
  await work('next');await done()
  assert.deepEqual(await p.evaluate(()=>game.stage.aim.toArray()),[1741,-7.3,-974])
  const markerX=()=>p.locator('#surveyPins .active').evaluate(b=>b.getBoundingClientRect().left)
  const beforePan=await markerX()
  await p.evaluate(()=>game.camera.pan(53,0))
  await done()
  assert(Math.abs((await markerX())-beforePan-53)<1.6)
  await mark('off')
  assert.equal(await count(),0)
  await click('[data-site-tab=buyTab]')
  const area=await download('[data-do=placements]')
  assert.equal(area.bytes.toString().trim().split('\r\n').length,2)
  await click('[data-site-tab=siteTab]');await work('examples');await done()
  assert.equal(await p.evaluate(()=>game.ui.parts.current.locations.length),1)
  await search('24-410')
  await work('inspect');await snap('fibres')
  assert.equal(await p.evaluate(()=>game.ui.parts.current.locations.length),3)
  assert.deepEqual(await p.evaluate(()=>game.stage.aim.toArray()),[422,2.5,1137])
  for(const id of ['T1345','24-410','24-383','foam','ground']){
    const result=await p.evaluate(id=>{
      const {ui,bill,camera,stage}=game,p=ui.parts
      p.select(id);p.rows(true)
      p.act({do:'examples'})
      const positions=[]
      for(let i=0;i<p.current.locations.length;i++){
        p.index=i;p.locator.frame('inspect',true);camera.update(0)
        positions.push({i,at:stage.aim.toArray(),expected:p.item.pos})
      }
      return {count:bill.rows.get(id).locations.length,positions,measured:bill.rows.get(id).used,display:p.current.used}
    },id)
    assert.equal(result.count,1)
    assert.equal(result.measured,result.display)
    assert.equal(result.positions.length,3)
    for(const s of result.positions)assert.deepEqual(s.at,s.expected)
  }
  pass('15 finish previews preserve measured areas and CSV amounts')
  // Check every visible row, including hosts of shared consumables. Project
  // real positions through the same camera used by the clickable markers.
  report.audit=await p.evaluate(()=>{
    const {ui,bill,stage,camera}=game,parts=ui.parts,loc=parts.locator,all=[]
    const covered=new Set()
    stage.scene.traverse(node=>{
      const attrs=node.geometry?.attributes
      if(!attrs?.iTag)return
      for(let i=0;i<attrs.iTag.count;i++){
        if(![24,32].includes(attrs.iLook?.getW(i)))covered.add(attrs.iTag.getX(i))
      }
    })
    const absent=stage.catalog.items.filter(it=>!covered.has(it.id)).map(it=>it.key)
    for(const row of bill.total){
      const sku=row.product.sku
      parts.select(sku);parts.rows(true)
      loc.frame('overview',true)
      camera.update(0);loc.tick(performance.now()+2500)
      const indexes=new Set(loc.groups.flatMap(x=>x.members))
      const seenKeys=new Set(row.locations.map(x=>x.key))
      const alloc=row.locations.reduce((n,it)=>n+(it.sku===sku?it.qty:it.materials?.find(a=>a.sku===sku)?.qty??0),0)
      loc.frame('above',true)
      camera.update(0);loc.tick(performance.now()+3000)
      all.push({sku,name:row.product.title[0],records:row.locations.length,unique:seenKeys.size,
        used:row.used,alloc,placed:indexes.size,seen:loc.groups.some(x=>x.members.includes(0)),
        linked:!!row.product.source&&!!row.product.outlet})
    }
    return {all,registry:stage.catalog.items.length,absent}
  })
  const {all,registry,absent}=report.audit
  assert.equal(registry,7584);assert.equal(all.length,81);assert.deepEqual(absent,[])
  assert.equal(all.reduce((n,x)=>n+x.records,0),8004)
  for(const x of all){
    assert.equal(x.placed,x.records,x.sku)
    assert.equal(x.unique,x.records,x.sku)
    assert(x.seen&&Math.abs(x.alloc-x.used)<1e-6,x.sku)
    if(x.sku!=='shell')assert(x.linked,x.sku)
  }
  assert.deepEqual(r.errors,[])
  assert.equal(await p.evaluate(()=>game.stage.renderer.getContext().getError()),0)
  pass('7,584 rendered objects, 81 SKUs, 8,004 material placements')
}finally{
  await save(join(out,'atlas.json'),{...report,errors:r.errors,warnings:r.warnings})
  await r.browser.close()
}
