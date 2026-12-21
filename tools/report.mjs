// Publish from the same loaded room as the user sees. Fail if the stock
// catalogue or the PDF and game disagree, e.g. an older dist after changes.
import assert from 'node:assert/strict'
import {writeFile,readFile,mkdir} from 'node:fs/promises'
import {join} from 'node:path'
import {openBrowser,save} from './browser.mjs'
import {parseQuoted} from './read-csv.mjs'
import {drawing} from './drawing.mjs'
import {room} from '../src/rooms/01/room.ts'
import {harness} from '../src/rooms/01/wiring.ts'
import {onPiece,deg,diff} from '../src/core/geometry.ts'
import {lengthOf,canBoard,Railway} from '../src/core/operation.ts'
import {Bill,idOf,units,categories,availability} from '../src/core/bill.ts'
import {carParts,lighting,passengers} from '../src/rooms/01/allocations.ts'
import {bufferAllowance} from '../src/render/trackbed.ts'

const base=process.argv[2]??'docs'
const dest=f=>join(base,f)
const write=(f,data)=>writeFile(dest(f),data)
const amount=x=>+x.toFixed(6)
const mapped=new Map(room.products.map(p=>[p.sku,p]))
const code=sku=>idOf(mapped.get(sku))
const round=x=>+x.toFixed(3)
const csv=rows=>'\ufeff'+rows.map(r=>r.map(s=>'"'+String(s??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
const segmentRows=[
  ['Route / 路徑','Path ID / 軌段','Installed ID / 實體編號','Code / 品號','Count / 件','Feature / 用途',
  's mm','x0 mm','z0 mm','y rail mm','Heading 0 °','x1 mm','z1 mm','Heading 1 °',
  'Length / 軌心長 mm','Radius mm','Sweep °','In tunnel / 洞內 mm','Buffer base extra / 車擋預留 mm']
]
const routes=[],physical=new Map()
for(const c of room.circuits){
  for(const path of [c.path,c.siding?.path].filter(Boolean)){
    const parts=path.pieces
    const tunnel=path.loop?c.tunnel:[]
    let hidden=0
    for(const p of parts){
      const id=p.shared?c.path.named('turnout').id:p.id
      const a=p.origin,b=onPiece(p,p.length)
      const inside=tunnel.reduce((n,[x,y])=>n+Math.max(0,Math.min(p.s+p.length,y)-Math.max(p.s,x)),0)
      hidden+=inside
      if(!p.shared){
        assert(!physical.has(id))
        physical.set(id,p)
      }else assert.equal(physical.get(id)?.sku,p.sku)
      segmentRows.push([path.id,p.id,id,p.sku,p.shared?0:1,p.name,amount(p.s),
        amount(a.x),amount(a.z),a.y,amount(a.a/deg),amount(b.x),amount(b.z),amount(b.a/deg),
        amount(p.length),p.radius||'',amount(p.sweep/deg),amount(inside),p.name==='buffer'?bufferAllowance:''])
    }
    routes.push({route:path.id,length:amount(path.length),minR:path.minR,segments:parts.length,
      physical:parts.filter(p=>!p.shared).length,hidden:round(hidden),railY:parts[0].origin.y,
      ...(path.loop?{gap:path.gap,angleError:Math.abs(diff(path.end.a-path.start.a)),platform:c.stop.length}:
      {end:path.end,divergence:amount(Math.abs(path.end.z-path.start.z))})})
  }
}
const cables=harness(room)
const cableRows=[
  ['ID','Item / 用途','Net / 淨長 mm','Slack / 含餘裕 mm','Credit / 抵扣 mm','SKU','Packs / 包','Reserve / 餘長 mm','Path / XYZ mm'],
  ...cables.map(({id,path,turnout,run,lead,extensions})=>[id,turnout?'道岔 / Turnout':'牽引 / Traction',round(run),round(run*1.1),lead,
    turnout?'24-841':'24-825',extensions,round(extensions*900+lead-run*1.1),path.map(p=>p.map(round).join(' ')).join('  →  ')])
]
function catalogue(){
  const md=['# 水瀨川車輛圖鑑  /  Minasegawa rolling stock','',
    '從遊戲的「圖鑑」選取車型。下表列出同一編組內的車廂，車序從編組基準端開始，換向後維持原車號。圖鑑的年份可能代表車型、塗裝或班次，依各頁內文為準。','',
    'Pick a page in the in-game album to place its train. Car indices run from the nominal first end even when reversing. Dates refer to the event in the caption, which may be a livery, a service or the introduction of a class.','',
    '動力編組與車廂分列。客座品號可能是改造底車，尺寸、車鉤及牽引力須複驗。列車單獨上線時的耗材與燈組見 [編組表](stock.csv)，與其他列車同時使用時以遊戲合併扣料的清單為準。','',
    'Guest items can be donor models. Check couplers, clearance and traction. The [stock sheet](stock.csv) shows each train alone. The live bill pools lighting and conversion materials across the table.','',
    '| 頁 Page | 車型 Vehicle | 年 Year | 編組 Set | 車序 Car |',
    '|---:|---|---|---|---:|']
  const pages=[],stockRows=[['編組 Set','名稱','Name','車序 Car','車號 / Type','類型 Model','縮尺 Scale',
    '車距 Pitch mm','寬 W mm','樞軸 Pivot mm','軸距 Wheelbase mm','軸數 Axles','座位 Seat','品號 Code','件 Unit count','來源 Source','額外用料 Material × qty']]
  const all=new Set()
  const rail=new Railway(room)
  rail.trains.clear()
  for(const m of room.stock){
    const parts=m.lengths.map((len,i)=>({...carParts(m,i),moving:true,key:m.id+'-'+i}))
    lighting(parts)
    for(const [i,p] of parts.entries()){
      const v=m.vehicles?.[i]
      if(passengers(m,i))p.materials.push({sku:'24-205',qty:passengers(m,i)})
      all.add(p.sku)
      for(const a of p.materials)all.add(a.sku)
      stockRows.push([m.id,...m.title,i+1,v?.code??m.id,v?.shell??m.id,'1:'+(m.scale??room.scale),
        p.length,p.width,v?.pivot??m.pivot,v?.shell==='pacific'?'9.12 + 12.12 × 2':v?.wheelbase??m.wheelbase,v?.shell==='pacific'?6:2*(v?.axles??2),+canBoard(m,i),
        code(p.sku),p.qty,mapped.get(p.sku).source,p.materials.map(a=>code(a.sku)+' × '+a.qty+' '+units[mapped.get(a.sku).unit][1]).join(' · ')])
    }
  }
  const section=(s,i)=>'['+s.replaceAll('|','\\|')+'](#page-'+i+')'
  for(const e of room.catalogue){
    const m=rail.model(e.stock)
    const assigned=m.vehicles?.[e.car]?.sku??m.sku
    const p=mapped.get(assigned)
    const no=String(e.id).padStart(2,'0')
    const seating=canBoard(m,e.car)?e.car:m.window.car
    const permission=room.circuits.map(c=>[c.id,rail.check(c.id,m.id,false,false),rail.check(c.id,m.id,false,true)])
    const routeNames=l=>permission.map(([id,stop,run])=>id+' '+(run?['不可放','unavailable']:stop?['通過','through']:['可停','stop'])[l]).join(' · ')
    md.push('| '+no+' | '+section(e.title.join(' / '),e.id)+' | '+e.year+' | '+m.id+' | '+(e.car+1)+' / '+m.lengths.length+' |')
    pages.push('<a id="page-'+e.id+'"></a>','','## '+no+'　'+e.title[0]+'  /  '+e.title[1],'',
      '**'+e.year+'　'+e.subtitle[0]+'**  ·  '+e.subtitle[1],'',e.story[0],'',e.story[1],'',
      '- '+m.title[0]+'　'+routeNames(0)+'　可從第 '+(seating+1)+' 車乘坐',
      '- '+m.title[1]+'　'+routeNames(1)+'　Board car '+(seating+1),
      '- '+m.detail.join('  /  '),
      '- '+m.lengths.length+' 輛 / cars　'+(m.estimated?'≈ ':'')+amount(lengthOf(m))+' mm　1∶'+(m.scale??room.scale)+'　['+p.maker+' '+idOf(p)+']('+p.source+')',
      '- [圖鑑 / Story](../dist/index.html?album='+e.id+') · [左窗 / Left window](../dist/index.html?ride='+e.id+'&side=left) · [右窗 / Right window](../dist/index.html?ride='+e.id+'&side=right)',
      '- '+e.sources.map((url,i)=>'[資料 '+(i+1)+' / Source '+(i+1)+']('+url+')').join(' · '),'')
  }
  return {markdown:md.concat('',pages).join('\n'),stockRows,all}
}
async function printPlans(browser){
  const sheets=[drawing(false),drawing(true)]
  await write('track-plan.svg',sheets[0])
  await write('access.svg',sheets[1])
  const proof=await browser.newPage({viewport:{width:1680,height:1188}})
  const css='@page{size:420mm 297mm;margin:0}html,body{margin:0;padding:0}svg{display:block;width:100%;height:auto}section{break-after:page}section:last-child{break-after:auto}'
  const html='<!doctype html><html lang="zh-TW"><head><meta charset="utf-8"><title>Minasegawa • N • 水瀨川 01</title><style>'+css+'</style></head><body>'+
    sheets.map(s=>'<section>'+s.slice(s.indexOf('<svg'))+'</section>').join('')+'</body></html>'
  await proof.setContent(html)
  await proof.evaluate(()=>document.fonts.ready)
  const faults=await proof.evaluate(()=>{
    const faults=[]
    for(const svg of document.querySelectorAll('svg')){
      const entries=Array.from(svg.querySelectorAll('text'),t=>[t.textContent,t.getBoundingClientRect()])
      for(const [i,[a,u]] of entries.entries()){
        if(u.x<1||u.right>innerWidth)faults.push('clipped '+a)
        for(const [b,v] of entries.slice(0,i)){
          if(Math.min(u.right,v.right)-Math.max(u.x,v.x)>1 && Math.min(u.bottom,v.bottom)-Math.max(u.y,v.y)>1.5)
            faults.push(a+' ↔ '+b)
        }
      }
    }
    return faults
  })
  assert.deepEqual(faults,[])
  await proof.pdf({path:dest('layout-A3.pdf'),printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false})
  await proof.close()
}

await mkdir(base,{recursive:true})
const r=await openBrowser(1440,900,process.env.URL||'dist/index.html')
try{
  await r.go('clean&freeze')
  const {items,totals,observed}=await r.page.evaluate(()=>{
    const {stage,bill,rail}=game
    return {items:stage.catalog.items,totals:{fixed:bill.fixedBoxes,stock:bill.trainBoxes},observed:{
      products:rail.layout.products,album:rail.layout.catalogue,stock:rail.layout.stock,traffic:rail.layout.traffic
    }}
  })
  assert.deepEqual(observed.products,room.products,'Rebuild dist before generating reports')
  assert.deepEqual(observed.album,room.catalogue)
  assert.deepEqual(observed.traffic,room.traffic)
  assert.deepEqual(observed.stock,room.stock)
  const bill=new Bill(room.products,items)
  assert.equal(bill.fixedBoxes,totals.fixed)
  assert.equal(bill.trainBoxes,totals.stock)
  const labels=new Set(items.map(t=>t.key))
  assert.equal(items.length,labels.size)
  for(const [id,piece] of physical){
    const item=items.find(t=>t.key===id)
    assert.equal(item?.sku,piece.sku,id)
    assert.equal(item.qty,1)
    const l=piece.length+(piece.name==='buffer'?bufferAllowance:0)
    const q=onPiece(piece,l/2)
    assert(Math.hypot(item.pos[0]-q.x,item.pos[1]-q.y,item.pos[2]-q.z)<1e-5)
    assert(Math.abs(diff(item.yaw-q.a))<1e-6)
  }
  const bins=new Map()
  for(const p of physical.values())bins.set(p.sku,(bins.get(p.sku)??0)+1)
  for(const [sku,k] of bins)assert.equal(bill.rows.get(sku)?.used,k)
  for(const p of room.products){
    assert(p.title.every(Boolean))
    if(p.availability!=='existing')for(const url of [p.source,p.outlet])assert(/^https?:\/\//.test(url),p.sku)
  }
  for(const [i,lang] of ['zh-TW','en'].entries()){
    const download=r.page.waitForEvent('download')
    await r.page.evaluate(l=>game.ui.parts.download(l),i)
    const file=await download
    const data=await readFile(await file.path(),'utf8')
    assert.equal(data,bill.csv(i),'Downloaded file should agree with source data')
    const table=parseQuoted(data)
    assert.equal(table.length,bill.total.length+1)
    assert.equal(table[0].length,22)
    await write('parts-'+lang+'.csv',data)
  }
  const examples=items.filter(s=>s.moving&&s.sku!=='24-205')
  const passengersExpected=room.traffic.reduce((n,{stock})=>{
    const m=room.stock.find(m=>m.id===stock)
    return n+m.lengths.reduce((a,_,i)=>a+passengers(m,i),0)
  },0)
  assert.equal(items.filter(s=>s.moving&&s.sku==='24-205').length,passengersExpected)
  assert.equal(examples.length,room.traffic.reduce((n,{stock})=>n+room.stock.find(m=>m.id===stock).lengths.length,0))
  const registry=[['場景實例 / Instance','主品號 / Primary','分攤品號 / Charged to','件數 / Quantity','Unit','規格 / Variant',
    'X mm','Y mm','Z mm','Angle °','W mm','H mm','D mm','移動 / Moving','備註','Notes',
    '主項索引 / Primary key','分攤索引 / Product key']]
  const ledger=new Map()
  for(const p of items){
    for(const a of [p,...p.materials??[]]){
      const v=mapped.get(a.sku)
      ledger.set(a.sku,(ledger.get(a.sku)??0)+a.qty)
      registry.push([p.key,code(p.sku),idOf(v),+a.qty.toFixed(9),units[v.unit][1],a.variant,
        ...p.pos.map(round),round(p.yaw/deg),...p.size.map(round),+!!p.moving,...p.note??['',''],p.sku,a.sku])
    }
  }
  for(const row of bill.total)assert(Math.abs(ledger.get(row.product.sku)-row.used)<1e-7)
  await write('placements.csv',csv(registry))
  const {markdown,stockRows,all}=catalogue()
  await write('catalogue.md',markdown)
  await write('stock.csv',csv(stockRows))
  await write('track-pieces.csv',csv(segmentRows))
  await write('cables.csv',csv(cableRows))
  const products=[['品牌 Maker','品號 / JAN','品名','Name','原廠品名 / Original','類別','Group','規格 Size','包裝','Contents','數量 Qty','單位 Unit','估算 Estimate',
    '地區 Market','日期 Checked','供貨','Supply','規格 Source','通路 Retailer','附註','Notes','分攤索引 / Product key']]
  for(const p of room.products){
    assert(bill.rows.get(p.sku)?.used>0||all.has(p.sku),'Unused SKU '+p.sku)
    products.push([p.maker,idOf(p),...p.title,p.ja,...categories[p.cat],p.size,...p.contents,p.pack,units[p.unit][1],+!!p.estimated,
      p.region,p.checked,...availability[p.availability],p.source,p.outlet,...p.note,p.sku])
  }
  await write('products.csv',csv(products))
  const keys=new Set(products.slice(1).map(row=>row.at(-1)))
  assert.equal(keys.size,room.products.length)
  for(const row of registry.slice(1))assert(keys.has(row.at(-2))&&keys.has(row.at(-1)))
  await printPlans(r.browser)
  assert.deepEqual(r.errors,[])
  const result={
    version:room.id,table:room.table,room:room.room,door:room.door,tracks:routes,stock:room.stock.length,
    seats:room.stock.reduce((s,m)=>s+m.lengths.filter((_,i)=>canBoard(m,i)).length,0),
    pages:room.catalogue.length,products:room.products.length,locations:items.length,billRows:bill.total.length,
    allocations:registry.length-1,physicalSections:physical.size,counts:Object.fromEntries(bins),
    tractionExt:cables.filter(t=>!t.turnout).reduce((a,t)=>a+t.extensions,0),
    turnoutExt:cables.filter(t=>t.turnout).reduce((a,t)=>a+t.extensions,0),
    totalPacks:totals,
    trainRows:bill.rolling.map(row=>({code:idOf(row.product),used:row.used,packs:row.packs,spare:row.spare})),
    supply:Object.fromEntries(Object.keys(availability).map(k=>[k,room.products.filter(p=>p.availability===k).length])),
    errors:r.errors
  }
  await save(dest('audit.json'),result)
  console.log(JSON.stringify(result))
}finally{await r.browser.close()}
