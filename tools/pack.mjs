// Portable player, multilingual reader, workshop drawings and bills.
import {travelAlbum} from './travel.mjs'
import {zipSync,unzipSync,strToU8} from 'three/addons/libs/fflate.module.js'
import {readFile,writeFile} from 'node:fs/promises'
import {extname} from 'node:path'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
const from='docs/'
const output='minasegawa-01.zip'
const contents={}
const put=(name,buf)=>{contents[name]=typeof buf==='string'?strToU8(buf):new Uint8Array(buf)}
const include=async name=>put(name,await readFile(from+name))
const read=async name=>readFile(from+name,'utf8')
put('index.html',await readFile('dist/index.html'))
const mit=await readFile('node_modules/three/LICENSE','utf8')
const notice=mit.replace(/^Copyright [^\n]+$/m,'Copyright © 2009 Kazuhiko Arase (QR Code Generator for JavaScript)')
const helper=await build({entryPoints:['tools/phone.mjs'],bundle:true,platform:'node',format:'esm',write:false,
  charset:'utf8',define:{__PORTABLE_GAME__:'true'},banner:{js:'/* '+notice+' */'}})
put('Phone.mjs',helper.outputFiles[0].contents)
const files=['book.css','minasegawa-album.pdf','minasegawa-parts.pdf','layout-A3.pdf','track-plan.svg','access.svg',
  'parts-en.csv','parts-zh-TW.csv','estimate-zh-TW.xlsx','estimate-en.xlsx','cables.csv','placements.csv','products.csv','stock.csv','track-pieces.csv',
  'audit.json','evidence/sweep.json','evidence/margins.json','evidence/wire.json','photos/station.png']
await Promise.all(files.map(include))

const footer='<footer><a href="Guide.html">操作指南 · Guide</a><a href="Album.html#trains">選車上座 · Board</a><a href="catalogue.html">車輛圖鑑 · Trains</a>'+
  '<a href="engineering.html">尺寸與材料 · Workshop</a><a href="index.html">開始運轉 · Play ↗</a></footer></main></html>'
for(const name of ['guide','catalogue','engineering']){
  let content=(await read(name+'.html')).split('<footer id="source">')[0]
  content=content.replace('<a class="brand" href="index.html">','<a class="brand" href="Guide.html">')
    .replaceAll('../dist/index.html','index.html')
    .replaceAll('../reference/documents/shinano_383.pdf','https://www.ngauge.jp/wp-content/uploads/2023/06/10-1781_383kei.pdf')
    .replaceAll('dist/index.html','index.html')
    .replace(/<a href="(?:\.\.\/src\/[^"]+|research\.html|validation\.html|TESTING\.md|DEVELOPMENT\.md)"[^>]*>([^<]+)<\/a>/g,'$1')
  if(name==='guide'){
    content=content.split('<h2>開發與重現')[0]
    content=content.replace(/<h2>圖面、用料與證據<\/h2>[\s\S]*?<p><strong>購買前請留意/,
      '<h2>圖面與用料</h2><ul><li><a href="catalogue.html">53 篇故事與乘車連結</a> · <a href="minasegawa-album.pdf">A5 雙語圖鑑</a></li>'+
      '<li><a href="layout-A3.pdf">兩頁 A3 圖</a> · <a href="engineering.html">實物假設與試裝順序</a></li>'+
      '<li><a href="parts-zh-TW.csv">開場材料表</a> · <a href="placements.csv">位置清冊</a> · <a href="products.csv">供貨來源</a></li></ul>'+
      '<p><strong>購買前請留意')
      .replace('<a href="index.html">打開寫真集</a>','<a href="Album.html">打開寫真集</a>')
      .replace('<a href="index.html?lang=en">Photo book</a>','<a href="Album.html?lang=en">Photo book</a>')
      .replace('　·　<a href="minasegawa-01.zip">隨行包</a>','')
      .replace(' · <a href="minasegawa-01.zip">Travel pack</a>','')
      .replace('and test results','and <a href="engineering.html#english">workshop notes</a>')
  }
  if(name==='engineering')content=content.replace(' · 供貨考證','').replace('　·　供貨考證','')
  if(name==='catalogue'){
    const sources=[...new Set([...content.matchAll(/src="([^"]+\.webp)"/g)].map(m=>m[1]))]
    await Promise.all(sources.map(include))
    assert.ok(sources.length>=140)
  }
  put(name==='guide'?'Guide.html':name+'.html',content+footer)
}
await travelAlbum({read,include,put,contents})
const text='水瀨川站　｜　Minasegawa　·　01\r\n\r\n'+
  '先解壓縮再開啟 index.html 進入遊戲。只玩遊戲可以單獨複製這個檔案。\r\n'+
  '右上角有十種語言。點窗邊和 360°，按住方向鍵走動。0 回座位。\r\n'+
  '點時鐘可固定時間或更改倍率。預設 60 倍，現實 1 分鐘等於模型室 1 小時。\r\n'+
  'Album.html 有十種語言。從寫真集上車，或聽過鳴笛再選車廂、左右窗或走道。\r\n'+
  'Guide.html 是中英文操作指南。catalogue.html 可對照中英文車史。\r\n'+
  '要在同一個 Wi-Fi 橫向遊玩，請在已安裝 Node.js 的電腦進入此資料夾，執行 node Phone.mjs。\r\n'+
  '在電腦開 http://127.0.0.1:5183/phone 讓手機掃碼。按 Ctrl+C 停止區網分享。\r\n'+
  'minasegawa-album.pdf 是 60 頁圖鑑，layout-A3.pdf 是附尺寸的兩頁桌面圖。\r\n'+
  'minasegawa-parts.pdf 是 88 頁開場配件圖鑑，清單可印第 3 至 6 頁。\r\n'+
  'estimate-zh-TW.xlsx 可填庫存、單一幣別與報價，以開場配置計算。\r\n'+
  '在配件圖鑑按「從地圖找配件」，試試 F4 商店街、A3 朱橋或 F5 桌下配線。\r\n'+
  '配件圖鑑選「有庫存」匯出及匯入庫存檔，選「待購」勾選和列印個人清單。\r\n'+
  '材料與供貨有估算及缺貨，請按 engineering.html 複核尺寸、電力和施工。\r\n\r\n'+
  'Extract the folder before opening index.html. The game runs offline on its own.\r\n'+
  'Choose a language at the top right. Tap Window and 360° to walk. Press 0 to return to your seat.\r\n'+
  'Use the clock to freeze time or change its rate. At the default 60×, one real minute is a model hour.\r\n'+
  'Open Album.html for ten languages. Choose a photograph or listen to a horn and pick a car, window or aisle.\r\n'+
  'Guide.html has the controls. The bilingual train stories are in catalogue.html.\r\n'+
  'For phones on the same Wi-Fi, run node Phone.mjs in this folder on a computer with Node.js.\r\n'+
  'Open http://127.0.0.1:5183/phone on that computer, scan and rotate. Ctrl+C stops LAN sharing.\r\n'+
  'The PDFs include 60 pages of train stories and two A3 workshop drawings.\r\n'+
  'minasegawa-parts.pdf covers the initial parts in 88 pages. Print pages 3 to 6 as a checklist.\r\n'+
  'Use estimate-en.xlsx to enter stock and quotes in one currency for the opening layout.\r\n'+
  'In Parts, choose Find parts on the map. Try F4 for the shops, A3 for the truss or F5 for the wiring.\r\n'+
  'Use Parts > Owned to transfer stock and To buy to select and print your shopping list.\r\n'+
  'Check all dimensions, power and supply before building. See engineering.html.\r\n'
put('README.txt','\uFEFF'+text)
let links=0
for(const file of ['Guide.html','Album.html','catalogue.html','engineering.html']){
  const html=new TextDecoder().decode(contents[file])
  for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const target=match[1].split(/[?#]/)[0]
    if(!target||/^https?:/.test(target))continue
    assert.ok(contents[target],file+' requires '+target)
    links++
  }
}
const list=Object.entries(contents).sort(([a],[b])=>a.localeCompare(b))
const packed=zipSync(Object.fromEntries(list.map(([file,bytes])=>['Minasegawa-01/'+file,[bytes,{
  level:['.pdf','.webp','.png'].includes(extname(file))?0:7,mtime:new Date('2026-12-20T12:00:00')}]])))
const check=unzipSync(packed)
for(const [name,bytes] of list)assert.ok(Buffer.from(check['Minasegawa-01/'+name]).equals(bytes),name)
await writeFile(from+output,packed)
console.log(output,packed.length,'bytes',list.length,'files',links,'local links. All archived bytes verified.')
