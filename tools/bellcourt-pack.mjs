import {zipSync,unzipSync} from 'three/addons/libs/fflate.module.js'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'
import {portablePhone} from './portable-phone.mjs'
import {openBrowser} from './browser.mjs'

const prefix='Bellcourt-05/',files=new Map()
for(const name of ['index.html','London-05.pdf','N-05-zh-TW.csv','N-05-positions-zh-TW.csv','N-05-PECO-SL-300F-zh-TW.csv']){
  files.set(name,await readFile('dist/'+name))
}
const links=[
  ['London','倫敦鐘庭','London Bellcourt',''],
  ['Tidemere-Star','一點鐘，往魔法學院','Tidemere Star','journey=star'],
  ['Thames-Crossing','泰晤士橋上會車','Passing on the Thames','journey=meet'],
  ['Bakers-Yard','麵包巷散步','Baker’s Yard','walk=street'],
  ['Bellcourt-Parts','平面配件圖鑑','Parts guide','guide&amp;part=SL-300F']
]
for(const [slug,zh,en,extra] of links){
  const name=slug+'.html',target='index.html?room=05'+(extra?'&amp;'+extra:'')
  const data=Buffer.from(`<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>05 · ${zh} · ${en}</title><meta http-equiv="refresh" content="0;url=${target}">
<a href="${target}">${zh} · ${en}</a></html>\n`)
  await writeFile('dist/'+name,data)
  files.set(name,data)
}
files.set('Phone.mjs',await portablePhone())
const guide=`倫敦・鐘庭與星潮號　｜　N Gauge Simulator　05

完整解壓縮後，開啟 London.html 進入鐘庭總站。
點 A 控制內環星潮號，點 B 控制外環子午郵車。按 F 跟車時玻璃棚會保留。
Thames-Crossing.html 可重播兩列車在泰晤士鐵橋交會。
用 Tidemere-Star.html 直接試乘。左窗看大摩天輪，右窗等紅球落下。
Bakers-Yard.html 從麵包巷出發，穿過九孔橋。散步選單還有廣場和學院柱廊。
開啟 index.html 可以選擇八間模型室。電腦鍵盤按 5 選倫敦。
遊戲可離線執行，只有外部史料、產品連結需要連網。

5 看全景　6 俯視　F 跟車　V 看車窗　Q、E 換側　M 音效　J 鳴笛　L 頭燈　I 車內燈
拖曳環繞，右鍵拖曳平移，滾輪拉近或退後。手機橫放，雙指平移與縮放。
按「跟隨導覽」回到當下的鏡位，「結束旅程」會恢復先前的編組。
舊裝置可在設定調低畫質，或開啟 Bellcourt-Parts.html 直接使用平面圖鑑。

London-05.pdf 是兩頁 A4 橫式手冊。第二頁圖幅 1∶20，原尺寸列印後請量 50 mm 校準尺。
N-05-zh-TW.csv 是開場編組的估算表，改放其他列車後可以在遊戲內重新匯出。
N-05-positions-zh-TW.csv 為開場參考點。距左、後緣的數字與圖面一致，世界座標則從桌面中央及軌頂計。
N-05-PECO-SL-300F-zh-TW.csv 列出 A、B 兩條主線與 D1、D2 展示軌的裁切順序。用量包含外軌增量及每段 1 mm 鋸路。
bc- 是自製代碼。實作前請核對原廠規格、車鉤、轉彎淨空、供貨和供電方式。

Extract the whole folder, then open London.html. Choose Tidemere-Star.html for a guided trip or
Bakers-Yard.html for a walk. Thames-Crossing.html shows the two trains passing on the bridge.
Select A or B to drive the Star or the Mail. Open Bellcourt-Parts.html for the illustrated plan without 3D graphics.
The PDF and three CSVs use Traditional Chinese. The player and parts exports support ten languages.
Open index.html for all eight rooms. Only external reference links require an internet connection.

區域網路分享（選用）　／　Optional Wi-Fi sharing
電腦裝有 Node.js 時，可從解壓後的資料夾執行以下指令。
With Node.js installed, run this from the extracted folder.

  node Phone.mjs --london

電腦打開終端機列出的掃碼頁，同一網路的手機掃碼後橫放。可連到此位址的裝置都能開啟遊戲。
Open the QR page printed in the terminal. Devices on the same network can access the game.
在終端機按 Ctrl+C 即可停止分享。Press Ctrl+C to stop.
`
files.set('README.txt',Buffer.from('\ufeff'+guide.replaceAll('\n','\r\n')))
const archive=zipSync(Object.fromEntries([...files].map(([name,data])=>[prefix+name,[data,{
  level:name.endsWith('.pdf')?0:6,mtime:new Date('2026-12-29T00:00:00')
}]])))
const expanded=unzipSync(archive)
assert.equal(Object.keys(expanded).length,files.size)
for(const [name,data] of files)assert(data.equals(expanded[prefix+name]),name)
await writeFile('dist/Bellcourt-05.zip',archive)
console.log('Bellcourt-05.zip',files.size,'files verified,',archive.length,'bytes')

if(process.argv.includes('--play')){
  const root=resolve('.work/room05/extracted')
  await mkdir(root,{recursive:true})
  for(const name of files.keys())await writeFile(resolve(root,name),expanded[prefix+name])
  const {browser,page,errors}=await openBrowser(1024,576)
  try{
    await page.context().setOffline(true)
    const requests=[]
    page.on('request',request=>{if(/^https?:/.test(request.url()))requests.push(request.url())})
    const go=name=>page.goto(pathToFileURL(resolve(root,name+'.html')).href)
    await go('London')
    await page.waitForFunction(()=>window.game?.ready&&game.rail.time>.2,null,{timeout:45000})
    assert.deepEqual(await page.evaluate(()=>[game.rail.layout.id,!!game.london.story,!!game.london.outing]),['05',false,false])
    await go('Thames-Crossing')
    await page.waitForFunction(()=>window.game?.ready&&game.rail.time>.2,null,{timeout:45000})
    assert.deepEqual(await page.evaluate(()=>[game.rail.active.stock.id,game.rail.selected,game.rail.trains.size,game.camera.view]),['POST','B',2,'meeting'])
    await go('Bakers-Yard')
    await page.waitForFunction(()=>window.game?.ready&&game.london.outing?.path.kind==='street',null,{timeout:45000})
    await go('Tidemere-Star')
    await page.waitForFunction(()=>window.game?.ready&&game.london.story&&game.rail.time>.2,null,{timeout:45000})
    assert.equal(await page.evaluate(()=>game.rail.layout.id),'05')
    await go('Bellcourt-Parts')
    await page.waitForFunction(()=>window.guide?.parts.sku==='SL-300F')
    assert.equal(await page.evaluate(()=>guide.parts.current.packs),29)
    assert.deepEqual(errors,[])
    assert.deepEqual(requests,[])
    console.log('All five extracted shortcuts work without a network')
  }finally{await browser.close()}
  const {servePhone}=await import(pathToFileURL(resolve(root,'Phone.mjs')).href)
  const server=await servePhone({address:'127.0.0.1',port:0})
  try{
    const html=await (await fetch(server.qr+'?room=05')).text()
    assert.ok(html.includes('id="link" href="'+server.origin+'?room=05"'))
    assert.ok(html.includes('id="guideLink" href="'+server.origin+'?guide&amp;room=05"'))
    const file=await fetch(server.origin+'?room=05')
    assert.ok(files.get('index.html').equals(Buffer.from(await file.arrayBuffer())))
    console.log('Packaged phone helper links to Room 05 and serves the same game on loopback')
  }finally{server.close()}
}
