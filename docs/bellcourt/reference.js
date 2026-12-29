import {count,length,plan as P,trainLength,stops,letter} from './layout.js'
export const sources={
  "station": "https://www.networkrail.co.uk/who-we-are/our-history/iconic-infrastructure/the-history-of-london-st-pancras-international-station",
  "house": "https://historicengland.org.uk/listing/the-list/list-entry/1121892",
  "wheel": "https://historicengland.org.uk/images-books/photos/item/CC97/01619",
  "museum": "https://www.londonmuseum.org.uk/collections/v/object-295788/great-wheel-at-earls-court-exhibition/",
  "bell": "https://www.parliament.uk/about/living-heritage/building/palace/big-ben/building-clock-tower/key-dates-/",
  "ball": "https://www.rmg.co.uk/royal-observatory/attractions/greenwich-time-ball",
  "academy": "https://historicengland.org.uk/listing/the-list/list-entry/1047070",
  "loco": "https://collection.sciencemuseumgroup.org.uk/objects/co205731/south-eastern-chatham-railway-class-d-4-4-0-steam-locomotive-no-737",
  "n": "https://ngaugesociety.org/aboutus/what-is-n-gauge",
  "rail": "https://peco-uk.com/products/sl300f-peco-streamline-n-flex-track-c55-w-sleeper-tie",
  "arch": "https://www.metcalfemodels.com/product/pn980-n-scale-railway-arches/",
  "homes": "https://www.metcalfemodels.com/product/pn174-n-scale-low-relief-red-brick-terraced-house-fronts/",
  "eye": "https://www.londoneye.com/about-us/history/"
}
const link=(key,label)=>`<a href="${sources[key]}" rel="noopener noreferrer" target="_blank">${label}</a>`
export const anchors=[
  [link('station','聖潘克拉斯車站'),'借用紅磚旅館與單跨玻璃拱棚的組合。把入口移到高架鐵路一側，讓列車能穿站。'],
  [link('loco','1901 年的 737 號'),'參考英國東南與查塔姆鐵路 D 型蒸汽機車的 4‑4‑0 輪式。星潮號的金星徽記是虛構的。'],
  [link('house','魯佩爾街的排屋'),'倫敦南岸的磚房、上下拉窗和門楣小窗提供尺度。街口保留四間店面和兩排矮鐵欄。'],
  [link('bell','西敏宮大鐘塔'),'大笨鐘指塔裡的報時大鐘。橋欄壓在視線下，讓乘客同時望見鐘面與船隻。'],
  [link('ball','格林威治報時球'),'真球在 12:55 升到一半，12:58 到頂，13:00 落下。將它移到虛構河岸，讓倒影接續故事。'],
  [link('academy','牛津的拉德克利夫天文台'),'從八角石造塔樓出發，加入綠銅穹頂、黃銅行星儀和臨湖車站。校名與地點都是創作。']
]
export const material=[
  ['主線','PECO SL-300F',count+' 支起','rail','每支 914 mm。以中心線長度估下限，展示軌、外軌、裁切及備料另算。'],
  ['總站內','獨立展示軌','2 段','','每段 924 mm，兩端加車擋。若和主線同用 SL-300F，總計至少 16 支，未含損耗。'],
  ['磚拱街','Metcalfe PN980','1 包候選','arch','一包 8 片拱下店面，需另作承重橋身。須先核對自製橋孔寬高。'],
  ['遠景住宅','Metcalfe PN174','4 戶／包','homes','僅供後排紅磚立面選用。近街要看見側、背面與屋頂，另製全厚房。'],
  ['星潮號','英式 4-4-0','1 機 1 煤水車','loco','原型館藏資料。預留 122 mm，需實測底盤、輪距與連結器。'],
  ['客車','柚木隔間客車','4 節','','每節預留 112 mm 含車鉤，先用紙板測最內外側掃掠。'],
  ['兩站','總站、學院站','各 1 組','','可拆拱棚、站前旅館、階梯與學院均自製。先測手能否取出脫軌車。'],
  ['河岸','鐘塔、摩天輪、報時所','各 1 組','','地標採縮景。摩天輪與報時球先做靜態件，動力機構另行試作。'],
  ['星拱','可開頂短隧道','1 座','','直線段長 270 mm。入口、內壁及電線均需以最寬車測通過。']
]
export const materialCSV=()=>[['地點','項目','初估','備註','參考'],...material.map(([loc,part,n,key,comment])=>[loc,part,n,comment,sources[key]||''])]
  .map(row=>row.map(cell=>'"'+cell.replaceAll('"','""')+'"').join(',')).join('\r\n')
export function partsTable(){
  return `<table><thead><tr><th>地點</th><th>選件／自製</th><th>初估用量</th><th>採購前核對</th></tr></thead>
  <tbody>${material.map(([loc,part,n,key,comment])=>`<tr><td>${loc}</td><td>${key?link(key,part):part}</td><td>${n}</td><td>${comment}</td></tr>`).join('')}</tbody></table>`
}

// The centreline, platforms and station footprints share dimensions with
// the model. Decorative trees and lettering are diagrammatic.
export function drawing(){
  const w=P.width,h=P.depth
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const track=`x="${P.start-P.radius}" y="${P.rear}" width="${P.end-P.start+2*P.radius}" height="${P.front-P.rear}" rx="${P.radius}"`
  const block=(x,y,w,h,c='#bb8662')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#776643" stroke-width="4"/>`
  const ticks=stops.map((s,i)=>{
    const [x,y]=s.point
    const [tx,ty,name]=[[984,2035,'站前廣場'],[1032,1240,'鐘庭總站'],[2050,2040,'磚拱街'],[2820,1180,'泰晤士河'],[3260,2035,'報時所'],[4050,1030,'學院站']][i]
    return `<g class="pin" data-visit="${i}" role="button" tabindex="0" aria-label="在模型上看${s.name}">
      <path d="M${x} ${y}L${tx} ${ty}" fill="none" stroke="#7c4026" stroke-width="9"/>
      <circle cx="${x}" cy="${y}" r="20" fill="#a34227" stroke="#fff5cd" stroke-width="5"/>
      <rect x="${tx-272}" y="${ty-77}" width="544" height="154" rx="13" stroke="#ebd69e" stroke-width="6" fill="#123d35"/>
      <text x="${tx}" y="${ty+28}" font-size="75" font-weight="bold" fill="#fff5d8">${letter(i+1)} ${name}</text>
    </g>`
  }).join('')
  const roads=many(4,i=>block([484,1703,2105,2413][i]-32,574,65,1619,'#c9b698'))
  const city=many(4,row=>[764,1190,1523,1830,2311].map(x=>{
    const z=[548,776,970,1274][row]
    if(x===1830&&z<980||x===2311&&z===970)return ''
    const n=x===1190?10:6
    return many(n,i=>block(x+(i-n*.5)*36.5,z-51,35,51))
  }).join(''))
  return `<svg class="layout" xmlns="http://www.w3.org/2000/svg" viewBox="-56 -90 5112 2410" text-anchor="middle" font-size="60" role="group" aria-label="五公尺乘二點二公尺模型桌，正面從左至右。點地點看立體配置。">
    <defs>
      <pattern id="grain" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.6" fill="#81633b" opacity=".25"/></pattern>
    </defs>
    <rect x="-19" y="-19" width="5038" height="2238" rx="28" fill="#e9dfc6" stroke="#564733" stroke-width="16"/>
    <rect width="${w}" height="${h}" fill="url(#grain)"/>
    <rect x="2510" width="660" height="2200" fill="#91b7b0"/>
    <rect x="3519" y="1720" width="962" height="480" fill="#77a49e"/>
    <path d="M3490 360h980v1170h-980z M3220 790h218v790h-218z" fill="#b8c299"/>
    ${many(29,i=>`<circle cx="${572+i*63}" cy="${313+Math.sin(i*3)*31}" r="62" fill="#9caa78" stroke="#6a8257" stroke-width="5"/>`)}
    ${roads}${city}
    ${[1,-1].map(side=>[[1841,7],[1490,4],[1216,5],[850,6]].map(([z,n])=>many(n,i=>block(2105+side*67-25,z+(i-n/2)*36.5,50,35))).join('')).join('')}
    ${block(179,1954,2322,113,'#cfba99')}
    ${block(610,1402,1060,325,'#adbeaf')}${block(721,1717,780,104,'#994a38')}
    ${block(2212,826,311,137)}${block(2476,993,54,54,'#894e35')}
    ${block(2510,1078,660,62,'#82926e')}${block(2510,1618,660,44,'#426960')}
    ${block(3250,1449,270,382,'#7b9366')}${block(3074,1783,420,163,'#dbcca6')}
    <circle cx="3130" cy="1848" r="47" fill="#9f3724"/>
    <circle cx="1794" cy="705" r="204" fill="none" stroke="#8c7759" stroke-dasharray="13 15" stroke-width="6"/>
    <path d="M1590 707h408" stroke="#754e3c" stroke-width="16"/>
    <g fill="#3e493d">
      <text x="1794" y="607">大摩天輪</text><text x="2354" y="761">西敏宮</text>
      <text x="2838" y="786">泰晤士河</text><text x="4000" y="2010" fill="#133c3b">星潮湖</text>
      <text x="2820" y="382" fill="#15342b">← 後方回程線</text>
    </g>
    ${block(3619,730,775,118,'#cdac7b')}${block(3606,1215,779,62,'#cdac7b')}
    <circle cx="4004" cy="812" r="129" fill="#427767" stroke="#695838" stroke-width="7"/>
    ${block(4117,1335,106,220,'#efe4c2')}${block(3729,1478,309,86,'#74998b')}
    ${[1510,1545].map(y=>`<path d="M678 ${y}h924" stroke="#8e6957" stroke-width="11"/>`).join('')}
    ${block(660,1659,950,61,'#fbf3d9')}${block(3620,1566,800,57,'#fbf3d9')}
    <g fill="none"><rect ${track} stroke="#e8c575" stroke-width="42"/>
      <rect ${track} stroke="#29392e" stroke-width="23"/><rect ${track} stroke="#f1c764" stroke-width="6"/>
      <path d="M1820 1623l34 17-34 17M2642 1623l34 17-34 17M3690 1623l34 17-34 17" stroke="#fcf6d4" stroke-width="9"/></g>
    ${ticks}
    <path d="M91 2110v-44m0 22h500m0-22v44" fill="none" stroke="#413829" stroke-width="11"/>
    <text x="341" y="2023" fill="#423824">500 mm</text>
    <text x="2500" y="2302" fill="#77694f">觀賞側　·　5,000 mm　·　行車方向 →</text>
  </svg>`
}

const title=(small,label)=>`<div class="eyebrow">${small}</div><h2>${label}</h2>`
const wheel=`1905 年的倫敦已有${link('wheel','伯爵宮大摩天輪')}。它的鐵輪輻和箱形車廂能穿過屋頂的縫隙入鏡。${link('eye','倫敦眼')}要到 2000 年才開放。`
export const notes=[
  ['先讓旅客記住車站','站前大鐘、拱棚端牆的鐘、街上排屋的煙囪，讓兩個高度都能辨認出同一座城市。'],
  ['讓列車從頭頂開過','九個橋孔留正中一孔通行。街心到拱頂約 44.6 mm，步行視點離路面約 12 mm。'],
  ['用一秒鐘進入魔法世界','報時所幫人校準懷錶，倒影卻朝反方向走。最後在湖邊找到與車票同形的星。'],
  ['實作前先試一小段','先搭一孔橋、兩戶排屋和一節客車，試看車窗和店招。全桌深 2.2 m，中央檢修需另留通道或可拆模組。']
]
function pair([a,b]){return `<div><h3>${a}</h3><p>${b}</p></div>`}
export const measurements=[
  ['英國 N 規',link('n','1∶148 · 9 mm')],
  ['模型桌','5,000 × 2,200 mm'],
  ['主線全長',(length/1000).toFixed(3)+' m'],
  ['四段彎道','R'+P.radius+' mm'],
  ['一列六件',trainLength+' mm'],
  ['兩站月台','950 / 800 mm']
]
export const checked=`列車停在月台正中，鐘庭站前後各餘 190 mm，學院站各餘 115 mm。用寬 22 mm 的車體估算，沿線每隔約 1 mm 抽查，離桌邊最近約 62 mm。車身高度內，固定場景包圍盒距軌道中心最近 17.5 mm。車鉤、月台間隙與供電待實測。`
export const measure=()=>`<dl class="dimensions">${measurements.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`
export const links=()=>`<div class="refs">${anchors.map(pair).join('')}</div>`
export function design(){
  return `<div class="planHead">
      <div>${title('LAYOUT STUDY　 /　 01','把倫敦與星潮湖放在同一張桌上')}</div>
      <button id="print" class="outline">列印圖冊</button>
    </div>
    <div class="planBody">
      <div><div class="mapScroll">${drawing()}</div><p class="fine">點圖上的地名可跳到 3D 視角。主線依尺寸繪製，地標採縮景，樹木與建築輪廓從簡。</p></div>
      <div class="planText"><h3>一條環線，兩座車站</h3>
        <p>列車沿正面向右行駛，穿過鐘庭、磚拱街和河橋。星拱把城市藏起來，另一端就是學院站。試乘在此停車，後方保留回程線。</p>
        ${measure()}<p>${checked}</p>
      </div>
    </div>
    <section class="block">${title('REVIEW　 /　 02','這趟旅程，值得留下什麼')}
      <div class="choices">${notes.map(pair).join('')}</div>
      <div class="decision"><strong>審查結論</strong><p>保留 1905 年、總站拱棚與整條步行街。先試做「月台 → 橋下 → 右車窗」三段視角。街景若被擋住，優先挪動招牌與路燈。桌面尚需分段設計和實車測試，暫緩整批採購。</p></div>
    </section>
    <section class="block">${title('FIELD NOTES　 /　 03','倫敦的真實細節')}
      <p>${wheel} ${link('museum','倫敦博物館的藏品')}也留下了它的模樣。</p>
      ${links()}
      <p class="fine">鐘庭站、星潮號與魔法學院皆為原創。沿線將不同街區和城市剪接在一起，地點及表定時刻供故事使用。概念圖中的字樣、鐘面和軌道細節以設計圖為準。</p>
    </section>
    <section class="block">
      <div class="planHead"><div>${title('WORKSHOP　 /　 04','模型配件與試作清單')}</div><button id="download" class="outline">下載 CSV</button></div>
      <p>主線以中心線估料。兩條站內展示軌沒有接入主線。下表的套件是選型參考，購買前要先試量。</p>
      <div class="mapScroll">${partsTable()}</div>
    </section>
    <footer><a href="#album">回旅程圖冊</a><a href="#model">開啟 3D 模型桌 →</a></footer>`
}
export function technicalPages(){
  return [
    ['桌面配置','N GAUGE　/　1∶148',`<div class="planBody"><div>${drawing()}<p class="fine">主線依毫米尺寸繪製。上方為回程，下方為觀賞側。站內平行的兩條展示軌各自獨立。</p></div>
    <div class="planText">${measure()}<p>${checked}</p></div></div><div class="choices">${notes.map(pair).join('')}</div>`],
    ['年代與建築取材','HISTORICAL NOTES',`<p>${wheel} ${link('museum','倫敦博物館藏品')}中也能找到它的模樣。</p>${links()}
    <div class="decision"><strong>審查建議</strong><p>主角留給大車站。街道、河橋與報時球各有一個觀看角度，兩處地標保留遠景尺度。建議先試作月台、橋下、右車窗，再確認全桌的分段方式。</p></div>`],
    ['配件與試作清單','WORKSHOP',`<p>主線採中心線估算。商品名與原型名可點選查看出處。裝配公差、最小半徑、供電和採購量仍需打樣。</p>${partsTable()}`]
  ]
}
