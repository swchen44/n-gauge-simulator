// The A5 field guide uses the same opening ledger as the floor plan.
// Its cross references use physical assemblies, including shared stock.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import qrcode from 'qrcode-generator'
import {save} from './browser.mjs'
import {room} from '../src/rooms/02/room.ts'
import {relatedSites} from '../src/rooms/02/assemblies.ts'
import {width,depth,circuits,installed} from '../src/rooms/02/tracks.ts'
import photos from '../src/rooms/02/parts.generated.json' with {type:'json'}
import plan from '../src/rooms/02/plan.generated.json' with {type:'json'}
import {opening} from '../src/core/opening.ts'
import {Bill,categories,idOf,availability,regions} from '../src/core/bill.ts'
import {square,squares,zone,onWall} from '../src/core/locations.ts'
import {readable} from '../src/core/purchase.ts'

const folder='.work/falkental-field',out=process.argv[2]||'docs/falkental/parts-A5.pdf'
await mkdir(folder,{recursive:true})
const cover=process.argv[3]||'docs/falkental/images/viaduct.webp'
const coverSrc='data:image/'+(cover.endsWith('.png')?'png':'webp')+';base64,'+(await readFile(cover)).toString('base64')
const items=opening(plan.items),bill=new Bill(room.products,items)
const adjacency=relatedSites(items)
const sorted=Object.keys(categories).flatMap(k=>bill.total.filter(r=>r.product.cat===k))
const bought=sorted.filter(r=>r.product.pack),own=sorted.filter(r=>!r.product.pack)
const rows=[...bought,...own]
assert.deepEqual([rows.length,bought.length,bill.fixedBoxes,bill.trainBoxes],[113,65,454,9])
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pair=([a,b])=>a===b?esc(a):esc(a)+' · '+esc(b)
const code=p=>p.pack?esc(idOf(p)):'—'
const loc=(x,d=1)=>String(+x.toFixed(d))
const tag=i=>String(i).padStart(3,'0')
const caption=(p,n)=>{
  const value=readable(n,p.unit,0)
  const english=readable(n,p.unit,1).unit
  return esc(value.quantity+' '+value.unit+(english===value.unit?'':' / '+english))
}
const pages=[],expected=[]
const add=(id,cls,html)=>pages.push(`<section id="${id}" class="${cls}">${html}</section>`)
const head=(text,target='list1')=>`<header><a href="#${target}">鷹谷　/　清單 · Index</a><span>${esc(text)}</span><i>FALKENTAL 02</i></header>`
const foot=(text='開場配置　/　Opening layout')=>`<footer><a href="#read">說明 · Notes</a><a href="#map">位置圖 · Map</a><span>${esc(text)}</span><b>${tag(pages.length+1)} ／ 124</b></footer>`
const note=(i,h,a,b)=>`<div class="item"><span>${i}</span><div><strong>${h}</strong><p>${a}</p><small>${b}</small></div></div>`
const qr=(label,url)=>{
  if(!url)return ''
  const code=qrcode(0,'M'),href=new URL(url).href
  assert(href.startsWith('https:')||href.startsWith('http:'))
  code.addData(href)
  code.make()
  return `<a href="${esc(href)}">${code.createSvgTag({cellSize:2,margin:8,scalable:true})}${label} ↗</a>`
}
const factor=480/width
const point=([x,z])=>[loc(240+x*factor,2),loc(120+z*factor,2)].join(',')
const tracks=circuits.map(({path,color})=>{
  const points=Array.from({length:Math.ceil(path.length/18)},(_,k)=>{
    const {x,z}=path.at(k*18)
    return point([x,z])
  })
  return `<polygon points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="1.7" stroke-opacity=".67"/>`
}).join('')
const grid=Array.from({length:8},(_,j)=>`<text x="${30+j*60}" y="-6">${String.fromCharCode(65+j)}</text>${!j?'':`<path d="M${j*60} 0v240" stroke="#b4bbae"/>`}`).join('')+
  Array.from({length:4},(_,i)=>`<text x="-10" y="${i*60+36}">${i+1}</text>${!i?'':`<path d="M0 ${i*60}h480" stroke="#b4bbae"/>`}`).join('')
const top=`<polygon points="${room.outline.map(point).join(' ')}" fill="#e1e8d9" stroke="#476e60" stroke-width="2"/>`
function map(sites=[]){
  const grouped=squares(sites,width,depth)
  let layer=''
  if(sites[0]&&onWall(sites[0]))layer='<path d="M34 0H416" stroke="#b94824" stroke-width="5"/><text class="count" x="235" y="32">壁掛 · BACK WALL</text>'
  else if(sites.length>75){
    for(const [cell,marks] of grouped){
      const x=(cell.charCodeAt(0)-65)*60+30,y=(Number(cell[1])-1)*60+30
      layer+=`<rect x="${x-22}" y="${y-16}" width="44" height="31" fill="#fff9e4"/><text class="count" x="${x}" y="${y+7}">${marks.length}</text>`
    }
  }else{
    for(const {pos:[x,,z]} of sites)layer+=`<circle cx="${loc(240+x*factor)}" cy="${loc(120+z*factor)}" r="4" fill="#b14422" stroke="white" stroke-width=".8"/>`
    if(sites[0]){
      const [x,,z]=sites[0].pos
      layer+=`<circle cx="${loc(240+x*factor)}" cy="${loc(120+z*factor)}" r="8.3" fill="none" stroke="#0c342e" stroke-width="3.5"/>`
    }
  }
  return `<svg class="map" viewBox="-23 -24 516 278" xmlns="http://www.w3.org/2000/svg"><rect width="480" height="240" fill="#f3efdf" stroke="#939d8b"/>${top}${grid}${tracks}${layer}</svg>`
}
const index=new Map(rows.map((r,j)=>[r.product.sku,j]))
function neighbours({locations,product:p}){
  const targets=new Set()
  const link=sku=>{if(sku!==p.sku&&index.has(sku))targets.add(index.get(sku))}
  for(const q of locations)for(const m of q.materials??[])link(m.sku)
  for(const q of locations)link(q.sku)
  for(const q of locations)for(const other of adjacency.get(q.key)??[])link(other.sku)
  const refs=[...targets].slice(0,5)
  if(!refs.length)return ''
  return `<div class="related"><b>相關頁 · See</b>${refs.map(j=>`<a href="#part${j+1}">${tag(j+10)} · ${esc(rows[j].product.pack?idOf(rows[j].product):rows[j].product.title[0])}</a>`).join('')}</div>`
}
const reference=t=>`<div class="location"><span>首處 · First location</span><b>${square(t,width,depth)}　${esc(zone(t,0,width))}</b>${esc(zone(t,1,width))}
  <strong>${esc(t.key)}</strong>${onWall(t)?'後牆，桌外 · Off table':`距左 · X　${loc(t.pos[0]+width*.5)} mm<br>距後 · Z　${loc(t.pos[2]+depth*.5)} mm`}<br>高程 · Y　${loc(t.pos[1])} mm</div>`

add('cover','cover',`<img alt="雙層橋 · Two levels" src="${coverSrc}"><div>
  <div class="kicker">FALKENTAL　　/　　N 02　　/　　1 ∶ 150　　/　　9 mm</div>
  <h1>鷹谷配件圖鑑</h1><p>Parts of Falkental · A field guide</p>
  <nav><a href="#list1">採購 · Buy ↗</a><a href="#list5">自製 · Make ↗</a><a href="#map">位置 · Map ↗</a><a href="#record">試裝 · Fit ↗</a></nav>
  <aside>開場配置　·　65 項市售　　47 項自製　　1 項自備<br>Opening layout　 /　 113 illustrated entries　 /　 4 trains</aside></div>`)
add('read','read',head('使用方式 · Before buying')+`<div class="heading"><h2>帶一張清單去店裡</h2>
  <div class="kicker">CHECK THE REAL OBJECT BEFORE ORDERING</div></div>
  <div class="box"><div><b>65</b>市售品項<br><small>Retail lines</small></div>
  <div><b>${bill.fixedBoxes}</b>固定場景包數<br><small>Fixed layout packs</small></div>
  <div><b>+ ${bill.trainBoxes}</b>開場列車追加包數<br><small>With opening trains</small></div></div>`+
  note(1,'先印需要的幾頁 · Print the checklist','第 3 至 6 頁是採購單，第 7 至 9 頁是手作與自備清單。點品名或頁碼看卡片。','Print pages 3–6 for the shop or 7–9 for the workshop. Select a name or page number to open its card.')+
  note(2,'算包數 · Count packs','390 號架線柱共 125 根，每包 5 根。零庫存要 25 包。已有 2 包與 5 根散件，還需 22 包。','For 125 masts in packs of five, start with 25 packs. Subtract two owned packs and five loose pieces to get 22 packs.')+
  note(3,'同一物件多種材料 · Shared supplies','一座排架可能用四種木條。「相關頁」帶你看已列入的材料。這些數量只計一次。','One bent can use four sizes of strip. Follow the page links to find supplies already in the total. Count them once.')+
  note(4,'查供貨 · Verify availability','掃碼或點圖看原廠和通路。日期為查核日。圖片為模型室預覽，盒內數量須按包裝確認。','Scan or tap the codes for sources. Availability can change after the check date. Pictures show the simulator. Confirm the box contents.')+
  note(5,'先試裝 · Test first','車輛與庫存有變動時，請從遊戲重算。製作前先印第 124 頁，帶著尺寸試鋪一段彎道。','Recalculate in the game after a change of train or stock. Use page 124 to record a physical trial of the tightest curve.')+foot())
const breaks=[0,17,34,51,65,81,97,113]
for(let i=0;i<7;i++){
  const shop=i<4,begin=breaks[i],end=breaks[i+1]
  const entries=rows.slice(begin,end).map(({product:p,used,packs},j)=>{
    const n=j+begin
    return `<div class="r"><i></i>
      <a href="#part${n+1}"><strong class="code">${shop?code(p):esc(p.sku)}</strong><small>${shop?esc(p.maker):p.availability==='existing'?'自備 · Existing':'自製 · Make'}</small></a>
      <a href="#part${n+1}"><strong>${esc(p.title[0])}</strong><small>${esc(p.title[1])}</small></a>
      <span class="qty">${caption(p,used)}</span><em>${shop?packs:'—'}</em><span> </span>
      <a href="#part${n+1}"><b>${tag(n+10)}</b></a></div>`
  }).join('')
  add('list'+(i+1),'index',head('清單 · Checklist　'+(i+1)+' / 7','read')+`<div class="heading"><h2>${shop?'採購核對　·　Buy':'手作與自備　·　Make'}</h2>
    <b>${tag(begin+10)} — ${tag(end+9)}</b></div>
    <div class="list"><div class="r cap"><i></i><span>${shop?'品號 · Code':'場景鍵 · Key'}</span><span>品名 · Part</span>
    <span>用量 Used</span><span>包 Packs</span><span>備註 Note</span><span>頁 Pg</span></div>${entries}</div>
    <p class="footnote">${shop?'假設庫存為零。請先扣除家中已有數量。 · Before shopping, deduct any stock you own.':'場景鍵只供查找。自製項目需依實品調整。 · Keys identify parts in the simulator. Check dimensions before making.'}</p>
    <div class="next"><a href="#list1">01　採購 · Buy</a><a href="#list5">02　自製 · Make</a><a href="#record">03　試裝記錄 · Fit</a></div>`+foot())
}

for(const [j,r] of rows.entries()){
  const {product:p,locations,used,packs,spare,details}=r
  const retail=!!p.pack,hand=p.availability==='handmade'
  const site=locations[0],intro=p.intro??p.note
  const variants=details.map(d=>d.name.join(' · ')+' '+d.used+'/'+d.spare).join('　')
  const note=p.allowance?'彎道與鋸路另留 '+loc(p.allowance*1000,2)+' mm · Extra rail and saw cuts':variants
  const extra=note?`<p class="detail"><strong>${variants?'用 / 餘 · Use / Left':'預留 · Extra'}</strong><span>${esc(note)}</span></p>`:''
  const fact=(label,value)=>`<div><small>${label}</small><b>${value}</b></div>`
  const related=neighbours(r)
  const list='list'+breaks.findIndex(v=>v>j)
  const item=retail?code(p):esc(p.sku)
  const key=retail?'':hand?'自製 · Make':'自備 · Existing'
  const titles=[esc(p.title[0]),esc(p.title[1])]
  const links=[...new Set([p.source,p.outlet].filter(Boolean).map(v=>new URL(v).href))]
  assert(photos[p.sku]?.startsWith('data:image/webp;base64,'),p.sku)
  expected.push({page:10+j,code:retail?idOf(p):p.sku,sku:p.sku,title:p.title[0],packs,used,sites:locations.length,links})
  add('part'+(j+1),'card',head(categories[p.cat].join(' · '),list)+`
    <article class="hero"><img src="${photos[p.sku]}" alt="${titles[0]}">
      <div><div class="sku">${esc(p.maker)}　${item}</div><h2>${titles[0]}</h2><p class="en">${titles[1]}</p>
      <p class="original">${retail?esc(p.ja):key+'　/　場景鍵 · Key'}</p></div></article>
    <div class="facts">${fact('用量 · Used',caption(p,used))}${fact('每包 · Per pack',retail?caption(p,p.pack):'—')}
      ${fact('整包數 · Packs',retail?packs:key)}${fact('餘料 · Surplus',retail?caption(p,spare):'—')}</div>
    <div class="intro"><p>${esc(intro[0])}</p><small>${esc(intro[1])}</small></div>
    <div class="specs"><p><strong>規格 · Size</strong><span>${esc(p.size)}</span></p>
      <p><strong>內容 · Contents</strong><span>${pair(p.contents)}</span></p>${extra}</div>
    <div class="site"><div><h3>${locations.length>75?'每格處數 · Sites per square':'位置 · Locations'}　 /　 ${locations.length}</h3>${map(locations)}</div>${reference(site)}</div>
    ${related}
    <div class="sources"><div class="market">
      <small>${pair(regions[p.region])}${p.checked?'　/　'+esc(p.checked):''}</small>
      <strong>${esc(availability[p.availability][0])}</strong>${esc(availability[p.availability][1])}
      ${p.estimated?'<div class="flag">估量或待試裝 · Estimate or trial fit</div>':''}</div>
      ${qr('規格 · Source',links[0])}${qr('通路 · Retailer',links[1])}
      ${!retail?'<a class="trial" href="#record">試裝記錄 · Fit ↗</a>':''}</div>`+foot('模型預覽　/　Digital model'))
}
add('map','reference',head('位置索引 · Grid')+`<div class="heading"><h2>從左後角找到配件</h2><div class="kicker">3048 × 1524 mm　/　381 mm SQUARES</div></div>
  ${map()}
  <div class="key">${circuits.map(c=>`<div style="border-color:${c.color}"><b>${c.id} · ${esc(c.name[0])}</b><br>${esc(c.name[1])}<br>R${c.path.minR}　${loc(installed(c.path)/1000,3)} m</div>`).join('')}</div>
  <p>從操作側俯視，站前在左下方。X 往右，Z 往前。Y 相對於山谷線軌頂，單位為 mm。壁掛物的位置在桌外。</p>
  <small>Look down from the operating side. The station is at bottom left. X runs right, Z towards you. Y is relative to valley railhead. Wall items are off the table.</small>
  <p>橘點是位置，深色圈標出首處。超過 75 處改用方格統計。標記處數與包裝數分開計算。車輛採開場位置。</p>
  <small>Orange points mark sites. The ring highlights the first. Above 75 sites the diagram gives counts by square. Each train is at its opening position.</small>
  <p>點 App 中的「從地圖找配件」，選方格後查看同格物件。同樣的平面位置可有洞內、山頂與桌下三種高度。</p>
  <small>Use Find parts on the map in the app to compare objects in the same square. Compare heights where the same point spans different levels.</small>
  <div class="readmore"><a class="ref" href="#list1">採購 · Buy</a><a class="ref" href="#list5">自製 · Make</a><a class="ref" href="#record">試裝記錄 · Fit</a></div>`+foot())
add('record','record',head('現場記錄 · Field notes')+`<div class="heading"><h2>我的模型桌</h2><div class="kicker">MEASURE TWICE　 /　 REPEAT A SHEET FOR EACH TEST</div></div>
  <p>先量門扇、走道、窗台與桌板，確認伸手可及範圍。挑一段含變坡的彎道，讓最長的車輛慢速雙向通過。印製紙樣另量 100 mm 標尺。</p>
  <small>Allow for doors, paths, window sills, service reach and the board. Run your longest vehicle both ways through a curve and a change of grade. Check the 100 mm ruler on each template.</small>
  ${['日期與地點　/　Date and place','室內寬、深　/　Clear width and depth','桌板、門寬　/　Board and door width','最窄處、檢修方向　/　Narrowest aisle and access side','物件編號、位置　/　Site ID and square','廠牌、品號、車號　/　Make, product and fleet number','售價、幣種、每包數量　/　Price, currency and pack size','實品長、寬、高　/　Length, width and height','曲線半徑、坡度　/　Curve radius and gradient','月台、洞口、集電弓淨空　/　Platform, tunnel and pantograph margins','實測結果與修改　/　Result and next adjustment'].map(v=>`<div>${v}</div>`).join('')}`+foot('試排　/　Physical trial'))
assert.equal(pages.length,124)
const css=await readFile('tools/parts-print.css','utf8')+await readFile('tools/alpine-field.css','utf8')
const file=resolve(folder,'proof.html')
await writeFile(file,`<!doctype html><html lang="zh-TW"><meta charset="utf-8"><title>鷹谷配件圖鑑 · Parts of Falkental</title><style>${css}</style><body>${pages.join('')}</body></html>`)
await save(folder+'/expected.json',expected)
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',args:['--disable-gpu'],headless:true})
try{
  const p=await browser.newPage({viewport:{width:880,height:980}})
  await p.context().setOffline(true)
  await p.goto(pathToFileURL(file).href)
  const report=await p.evaluate(async()=>{
    await document.fonts.ready
    // Chromium can embed JPEG streams directly in the PDF. Keep the
    // native dimensions and leave the vector maps, codes and text alone.
    const sheet=document.createElement('canvas')
    const ctx=sheet.getContext('2d')
    for(const img of document.images){
      await img.decode()
      sheet.width=img.naturalWidth
      sheet.height=img.naturalHeight
      ctx.drawImage(img,0,0)
      img.src=sheet.toDataURL('image/jpeg',.936)
      await img.decode()
    }
    const issues=[],section=document.querySelectorAll('section')
    const rect=e=>e.getBoundingClientRect()
    for(const sheet of section){
      const sources=sheet.querySelector('.sources')
      if(sources){
        const content=sources.previousElementSibling
        const gap=()=>rect(sources).top-rect(content).bottom
        if(gap()<9)sheet.classList.add('dense')
        if(gap()<6)sheet.classList.add('compact')
        if(gap()<3)issues.push([sheet.id,'overlap',gap()])
      }
      for(const el of sheet.querySelectorAll('.list a>*,.facts b,.hero .sku,.list .qty')){
        let size=parseFloat(getComputedStyle(el).fontSize)
        while(el.scrollWidth>el.clientWidth+1&&size>8){size-=.25;el.style.fontSize=size+'px'}
      }
      if(sheet.scrollHeight>sheet.clientHeight+1||sheet.scrollWidth>sheet.clientWidth+1)issues.push([sheet.id,'overflow'])
      for(const el of sheet.querySelectorAll('.list a>*,.hero>div,.facts b,.location,.sources a,.qty,header,footer,.related')){
        if(el.clientWidth&&el.scrollWidth>el.clientWidth+1)issues.push([sheet.id,el.innerText,el.scrollWidth-el.clientWidth])
      }
      const footer=sheet.querySelector('footer')
      if(footer&&rect(sheet).bottom-rect(footer).bottom<24)issues.push([sheet.id,'footer'])
    }
    for(const el of document.querySelectorAll('a[href^="#"]'))if(!document.querySelector(el.hash))issues.push(el.hash)
    return {pages:section.length,internal:document.querySelectorAll('a[href^="#"]').length,
      codes:document.querySelectorAll('.sources svg').length,issues}
  })
  await save(folder+'/layout.json',report)
  console.log(JSON.stringify(report).slice(0,900))
  for(const n of ['cover','read','list1','list5','map','record',...['2500','N3088','bent','272533','alpenbild','10-1273'].map(id=>'part'+(index.get(id)+1))])
    await p.locator('#'+n).screenshot({path:folder+'/'+n+'.png'})
  assert.deepEqual(report.issues,[])
  await p.pdf({path:out,printBackground:true,preferCSSPageSize:true,tagged:true,outline:true})
  console.log(out)
}finally{
  await browser.close()
}
