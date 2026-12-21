// Build the A5 buying companion from the exact opening bill used in the app.
import {chromium} from 'playwright-core'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import qrcode from 'qrcode-generator'
import {save} from './browser.mjs'
import {room} from '../src/rooms/01/room.ts'
import {uses} from '../src/rooms/01/uses.ts'
import {cableSegments} from '../src/rooms/01/wiring.ts'
import photos from '../src/rooms/01/parts.generated.json' with {type:'json'}
import plan from '../src/rooms/01/plan.generated.json' with {type:'json'}
import {opening} from '../src/core/opening.ts'
import {Bill,categories,idOf,availability,regions} from '../src/core/bill.ts'
import {readable} from '../src/core/purchase.ts'
import {square,squares,zone} from '../src/core/locations.ts'

const out=process.argv[2]||'docs/minasegawa-parts.pdf',dir='.work/parts-print'
await mkdir(dir,{recursive:true})
const bill=new Bill(room.products,opening(plan.items))
const index=Object.keys(categories).flatMap(cat=>bill.total.filter(r=>r.product.cat===cat&&r.product.pack))
const rows=[...index,...bill.total.filter(r=>!r.product.pack)]
assert.equal(index.length,80)
assert.equal(rows.length,81)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=n=>String(n).padStart(2,'0')
const code=p=>esc(idOf(p)||(p.pack?'按尺寸 · By size':'自備 · Existing'))
const caption=(p,n,lang)=>{const a=readable(n,p.unit,lang);return esc(a.quantity+' '+a.unit)}
const pages=[]
const add=(id,cls,content)=>pages.push(`<section id="${id}" class="${cls}">${content}</section>`)
const head=(name,target='list1')=>`<header><a href="#${target}">水瀨川　/　清單 · Index</a><span>${esc(name)}</span><i>MINASEGAWA  01</i></header>`
const foot=(label='開場配置　/　Opening layout')=>`<footer><a href="#read">讀圖說明 · Notes</a><span>${esc(label)}</span><b>${num(pages.length+1)}　/　88</b></footer>`
const joins=(pair)=>pair[0]===pair[1]?esc(pair[0]):esc(pair[0])+' · '+esc(pair[1])
const reference=part=>`<div class="location"><span>第一處 · First location</span>
  <b>${square(part)}　${esc(zone(part,0))}</b>${esc(zone(part,1))}
  <strong>${esc(part.key)}</strong>
  距左緣 · Left　${+((part.pos[0]+2500).toFixed(1))} mm<br>
  距後緣 · Back　${+((part.pos[2]+1250).toFixed(1))} mm</div>`
function diagram(locations=[]){
  const at=(x,z)=>[(x+2500)/10,(z+1250)/10].map(n=>n.toFixed(2)).join(',')
  const lines=room.circuits.flatMap(c=>[c.path,c.siding?.path].filter(Boolean).map(path=>
    `<polyline points="${path.samples(18).map(p=>at(p.x,p.z)).join(' ')}" fill="none" stroke="#93a194" stroke-width="1.9"/>`)).join('')
  const origin=locations[0],cell=origin?square(origin):''
  const rectangle=cell?`<rect x="${(cell.charCodeAt(0)-65)*50}" y="${(Number(cell[1])-1)*50}" width="50" height="50" fill="#f9d79f"/>`:''
  const grid=Array.from({length:10},(_,i)=>`<text x="${25+i*50}" y="-7">${String.fromCharCode(i+65)}</text>
      <path d="M${i*50} 0v250" stroke="#bcc2af"/>`).join('')+
    Array.from({length:5},(_,i)=>`<text x="-11" y="${30+50*i}">${i+1}</text><path d="M0 ${i*50}h500" stroke="#bcc2af"/>`).join('')
  const cables=cableSegments(room)
  const path=locations.map(part=>{
    const cable=cables.get(part.key)
    if(!cable)return ''
    return `<polyline points="${cable.route.map(([x,,z])=>at(x,z)).join(' ')}" stroke="${cable.turnout?'#b55128':'#1a718b'}" stroke-width="2.1" fill="none"/>`
  }).join('')
  const dots=locations.length>140?[...squares(locations)].map(([k,a])=>
    `<text class="count" x="${(k.charCodeAt(0)-64.5)*50}" y="${(Number(k[1])-.5)*50+6}">${a.length}</text>`).join(''):
    locations.map(({pos:[x,,z]})=>`<circle cx="${x/10+250}" cy="${z/10+125}" r="2.94" fill="#b7522a"/>`).join('')
  const pin=origin&&locations.length<=140?`<circle cx="${origin.pos[0]/10+250}" cy="${origin.pos[2]/10+125}" r="6.8" stroke="#103730" stroke-width="3" fill="none"/>`:''
  return `<svg class="map" role="img" aria-label="位置圖 · Locations" viewBox="-22 -23 529 279" xmlns="http://www.w3.org/2000/svg">
    <rect width="500" height="250" fill="#eef0e2" stroke="#7a907f"/>${rectangle}${grid}${lines}${path}${dots}${pin}</svg>`
}
function qr(label,url){
  if(!url)return ''
  const q=qrcode(0,'M')
  const link=new URL(url).href
  q.addData(link);q.make()
  return `<a href="${esc(link)}">${q.createSvgTag({cellSize:2,margin:8,scalable:true})}${label} ↗</a>`
}
add('cover','cover',`<img src="../../docs/photos/station.png" alt="水瀨川站 · Minasegawa"><div>
  <div class="kicker">日本山城・溪谷驛前　　N  01　/　1 ∶ 150</div>
  <h1>水瀨川配件圖鑑</h1><p>Parts of Minasegawa · A field guide</p>
  <nav><a href="#list1">採購清單 · Index ↗</a><a href="#part1">配件卡 · Parts ↗</a><a href="#map">桌面圖 · Map ↗</a></nav>
  <aside>開場配置　·　81 項　·　383 系與 313 系<br>Opening layout　/　81 entries　/　383 &amp; 313 series</aside></div>`)
function note(n,h,zh,en){
  return `<div class="item"><span>${num(n)}</span><div><strong>${h}</strong><p>${zh}</p><small>${en}</small></div></div>`
}
add('read','read',head('開始前 · Before buying')+`<div class="heading"><h2>帶著清單去看實物</h2>
  <div class="kicker">CHECK THE MODEL BEFORE ORDERING</div></div>
  <div class="box"><div><b>${index.length}</b>待核對品項<br><small>Supply entries</small></div>
  <div><b>${bill.fixedBoxes}</b>固定造景包數<br><small>Fixed layout packs</small></div>
  <div><b>+ ${bill.trainBoxes}</b>在軌列車追加包數<br><small>Additional train packs</small></div></div>`+
  note(1,'先找品號 · Find the product','點選品名或頁碼看卡片。圖片來自模擬場景，包裝內容請看原廠說明。','Tap a name or page in the index. Illustrations show the digital layout. Check the actual contents with the maker.')+
  note(2,'扣除庫存 · Allow for stock','20-000 用 94 段，每包 4 段，需 24 包，餘 2 段。若已有 1 整包，另有 2 段散件，還要買 22 包。組合包按各款分開扣抵。','For 94 straights in packs of four, buy 24 packs. One pack plus two loose pieces reduces the order to 22. Count each kit variant separately.')+
  note(3,'先看位置 · Check the map','每格 50 公分，從左後角起算。橘底是第一處。密集品項按格列數量。在 App 選「從地圖找配件」查看同格用料。','Squares measure 50 cm from the back left. The first is shaded. Dense groups show counts. Use Find parts on the map in the app to look up a square.')+
  note(4,'查來源與貨況 · Check sources','點選或掃描圖碼開啟規格和通路。日期是資料查核日，供貨會變動。「估量」包含裁切耗損、改造或待試裝的用料。','Tap or scan a code for the specification or seller. The date is a past check. Availability changes. Estimates may include offcuts and conversions.')+
  note(5,'換車後重算 · After changing trains','本冊採開場列車，假設沒有庫存。自備的房間在第 87 頁。換車後可在 App 登記整包及散件，按「待購」選擇品項，列印個人清單。','This guide assumes the opening trains and no stock. See page 87 for the room. After a swap, enter stock and tap To buy to print a personal list.')+foot())
for(let i=0;i<4;i++){
  const first=i*20
  const list=index.slice(first,first+20).map(({product:p,packs,used},j)=>{
    const k=j+first+1
    return `<div class="r"><i></i>
      <a href="#part${k}"><strong class="code">${code(p)}</strong><small>${esc(p.maker)}</small></a>
      <a href="#part${k}"><strong>${esc(p.title[0])}</strong><small>${esc(p.title[1])}</small></a>
      <span class="qty">${caption(p,used,0)}</span><em>${packs}</em><span>　　　 </span><a href="#part${k}"><b>${num(k+6)}</b></a></div>`
  }).join('')
  add('list'+(i+1),'index',head('清單 · Checklist　'+(i+1)+' / 4','read')+`<div class="heading"><h2>核對品號與整包數</h2>
    <b>${num(first+1)} — ${num(first+20)}</b></div>
    <div class="list"><div class="r cap"><i></i><span>品號 · Code</span><span>品名 · Part</span>
    <span>用量 Used</span><span>包 Packs</span><span>待購 Buy</span><span>頁 Pg</span></div>${list}</div>
    <p class="footnote">在「待購」填入扣除家中整包後的數量。購齊時可勾選。　·　Enter packs still needed. Tick when ready.</p>`+
    foot('清單　'+(i+1)+' / 4　·　Opening quantities'))
}
const expected=[]
for(const [j,row] of rows.entries()){
  const {product:p,used,packs,spare,locations,details}=row
  const n=j+1,target=p.pack?'list'+(Math.floor(j/20)+1):'read'
  const fact=(label,value)=>`<div><small>${label}</small><b>${value}</b></div>`
  const fill=p.pack?caption(p,p.pack,0):'—'
  const extra=details.map(d=>d.name[0]+' '+d.used+' / '+d.spare).join('　')
  const count=locations.length>140?'每格處數 · Counts per square':'位置 · Locations'
  const assembly=['land','power'].includes(p.cat)||['wire','shed','greenhouse'].includes(p.sku)
  const figure=assembly?'裝設示意 · As fitted':'模型預覽 · Model illustration'
  // The two tracks look level with each other in the map. State the separate
  // piers on the printed bridge card as well as on the workshop stock sheet.
  const intro=p.sku==='20-461'?p.note:uses[p.sku]
  expected.push({page:n+6,code:idOf(p),sku:p.sku,title:p.title[0],packs,used,sites:locations.length,links:[p.source,p.outlet].filter(Boolean).map(s=>new URL(s).href)})
  add('part'+n,'card',head(categories[p.cat].join(' · '),target)+`<article class="hero">
    <img src="${photos[p.sku]}" alt="${esc(p.title[0])}">
    <div><div class="sku">${esc(p.maker)}　${code(p)}</div><h2>${esc(p.title[0])}</h2>
      <p class="en">${esc(p.title[1])}</p><p class="original" lang="ja">${esc(p.ja)}</p></div></article>
    <div class="facts">${fact('用量 · Used',caption(p,used,0))}${fact('每包 · Per pack',fill)}
      ${fact('整包數 · Packs',p.pack?packs:'自備')}${fact('餘料 · Surplus',p.pack?caption(p,spare,0):'—')}</div>
    <div class="intro"><p>${esc(intro[0])}</p><small>${esc(intro[1])}</small></div>
    <div class="specs">
      <p><strong>規格 · Size</strong><span>${esc(p.size)}</span></p>
      <p><strong>內容 · Contents</strong><span>${joins(p.contents)}</span></p>
      ${extra?`<p><strong>用 / 餘 · Use / Left</strong><span>${esc(extra)}</span></p>`:''}
    </div>
    <div class="site"><div><h3>${count}　·　${locations.length}</h3>${diagram(locations)}</div>${reference(locations[0])}</div>
    <div class="sources">
      <div class="market"><small>${joins(regions[p.region])}　·　${p.checked}</small>
      <strong>${esc(availability[p.availability][0])}</strong>${esc(availability[p.availability][1])}
      ${p.estimated?'<div class="flag">估量或待試裝 · Estimate or trial fit</div>':''}</div>
      ${qr('規格 · Source',p.source)}${qr('通路 · Retailer',p.outlet)}
    </div>`+foot(figure))
}
add('map','reference',head('桌面索引 · Grid reference')+`<div class="heading"><h2>從左後角找回位置</h2><div class="kicker">5,000 × 2,500 mm　/　500 mm SQUARES</div></div>
  ${diagram()}
  <p>車站在下方，溪谷在左、隧道在右。每格寬和深各 50 公分。</p>
  <small>The station is at the bottom, the gorge to the left and the tunnels to the right. Squares are 50 cm.</small>
  <p>同一地點可能同時使用多種材料。一種材料也可能是按體積或面積計量，標記處數和包數分開計算。</p>
  <small>One point can use several materials. Some supplies are measured by area or volume. A marker count is independent of the number of packs.</small>
  <p>位置是模型的參考點。請先在家量好桌面、檢修空間、淨空與配線。裁切、鑽孔或改裝前，依實物核對尺寸及供電規格。</p>
  <small>Check the physical table, access, clearance and wiring. Use the actual parts and power specifications for cutting, drilling and conversions.</small>
  <p>App 的「採購」頁能匯出每一種配件的完整位置 CSV，包含方格、此處用量和距離。車輛的數值隨列車移動。</p>
  <small>In the app, Buy exports all locations of a part with grid references, usage and offsets. Vehicle coordinates change as trains move.</small>
  <div class="readmore"><a class="ref" href="#list1">清單 · Checklist ↗</a>
    <a class="ref" href="#part1">第一件 · First part ↗</a>
    <a class="ref" href="#part81">房間 · Room ↗</a></div>`+foot())
assert.equal(pages.length,88)
const css=await readFile('tools/parts-print.css','utf8')
const file=resolve(dir,'proof.html')
await writeFile(file,`<!doctype html><html lang="zh-TW"><meta charset="utf-8">
<title>水瀨川配件圖鑑 · Parts of Minasegawa</title><style>${css}</style><body>${pages.join('')}</body></html>`)
await save(dir+'/expected.json',expected)
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
try{
  const p=await browser.newPage({viewport:{width:880,height:980},deviceScaleFactor:1})
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(file).href)
  await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].map(i=>i.decode()))
    for(const sheet of document.querySelectorAll('.card')){
      const a=sheet.querySelector('.sources'),b=sheet.querySelector('.site')
      if(a.getBoundingClientRect().top-b.getBoundingClientRect().bottom<8)sheet.classList.add('dense')
    }
    for(const e of document.querySelectorAll('.list a>*,.facts b,.hero .sku')){
      let size=parseFloat(getComputedStyle(e).fontSize)
      while(e.scrollWidth>e.clientWidth+1&&size>8){size-=.25;e.style.fontSize=size+'px'}
    }
  })
  const report=await p.evaluate(()=>{
    const issues=[],widths=[],gaps=[]
    for(const sheet of document.querySelectorAll('section')){
      const box=sheet.getBoundingClientRect(),foot=sheet.querySelector('footer')
      if(sheet.scrollHeight>sheet.clientHeight+1||sheet.scrollWidth>sheet.clientWidth+1)issues.push([sheet.id,'overflow'])
      if(foot){
        const distance=box.bottom-foot.getBoundingClientRect().bottom
        if(distance<24)issues.push([sheet.id,'bottom',distance])
      }
      const supply=sheet.querySelector('.sources')
      if(supply){
        const gap=supply.getBoundingClientRect().top-sheet.querySelector('.site').getBoundingClientRect().bottom
        if(gap<4)issues.push([sheet.id,'sources',gap])
        gaps.push(gap)
      }
      for(const e of sheet.querySelectorAll('.list a>*,.hero>div,.facts b,.location,.sources a,header,footer')){
        if(e.clientWidth&&e.scrollWidth>e.clientWidth+1)widths.push([sheet.id,e.innerText,e.scrollWidth-e.clientWidth])
      }
    }
    return {pages:document.querySelectorAll('section').length,photos:document.images.length,
      links:document.querySelectorAll('a[href^=http]').length,minimumGap:Math.min(...gaps),widths,issues}
  })
  console.log(JSON.stringify(report).slice(0,1900))
  await save(dir+'/report.json',report)
  for(const id of ['cover','read','list1','list4','part1','part25','part51','part81','map']){
    await p.locator('#'+id).screenshot({path:dir+'/'+id+'.png'})
  }
  assert.deepEqual(report.issues,[])
  assert.deepEqual(report.widths,[])
  await p.pdf({path:out,printBackground:true,preferCSSPageSize:true,tagged:true,outline:true})
  console.log(out)
}finally{await browser.close()}
