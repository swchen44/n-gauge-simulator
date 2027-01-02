// Offline player and tabletop build notes. This script never publishes.
import {zipSync,unzipSync} from 'three/addons/libs/fflate.module.js'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {openBrowser} from './browser.mjs'
import {portablePhone} from './portable-phone.mjs'

const folder='Red-Mesa-06',files=new Map()
for(const name of ['index.html','Red-Mesa-06.pdf','N-06-zh-TW.csv','N-06-positions-zh-TW.csv','N-06-track-zh-TW.csv']){
  files.set(name,await readFile('dist/'+name))
}
const shortcuts=[
  ['Red-Mesa','美國西部','Red Mesa',''],
  ['Sundown','紅岩落日','Sunset from the dome','journey=sundown'],
  ['Steel-Bridge','鋼橋會車','Meet on the bridge','journey=steelmeet'],
  ['Mesa-Parts','配件與平面圖','Illustrated parts guide','guide']
]
for(const [id,zh,en,arg] of shortcuts){
  const link='index.html?room=06'+(arg?'&amp;'+arg:'')
  const data=Buffer.from(`<!doctype html><html lang="zh-TW"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>06 · ${zh} · ${en}</title><meta http-equiv="refresh" content="0;url=${link}">
<a href="${link}">${zh} · ${en}</a></html>\n`)
  files.set(id+'.html',data)
  await writeFile('dist/'+id+'.html',data)
}
files.set('Phone.mjs',await portablePhone())
const notes=`美國西部・超級酋長號　　N Gauge Simulator　　06

完整解壓縮到同一資料夾，開啟 Red-Mesa.html。也可從 index.html 按 6。
Sundown.html 搭乘 17:15 發車的超級酋長號，從第 7 車看紅岩日落。
Steel-Bridge.html 在乾河谷看兩列車交會。Mesa-Parts.html 直接開平面圖。
遊戲可以離線使用，只有史料與產品連結需要連線。

點 A 切換西行客車，點 B 控制反向貨車。按 F 跟車，V 看窗外，Q、E 換側。
W、A、S、D 在車內走動。按 5 看全景，6 看俯視。滾輪縮放，右鍵拖曳平移。
手機請橫放。用雙指縮放和平移。較慢的裝置可在設定改用省電畫質。
「西部之旅」有十段體驗。「結束旅程」會回到先前的編組、車速與鏡位。

Red-Mesa-06.pdf 是兩頁 A4 隨行手冊。桌面圖比例為 1∶20，列印請選實際大小並量 50 mm 校準尺。
N-06-zh-TW.csv 是進房時的開場用量。換車後可在配件圖鑑另存新的 CSV。
N-06-positions-zh-TW.csv 是每個模型的參考點，軌段標示中點，車上物件隨列車移動。
N-06-track-zh-TW.csv 依鋪設順序列出各段起點。兩線從前側左端向右鋪，角度朝右為零、朝後為負。
平面位置從左後角起算。世界座標原點在桌面中心，Y 為相對軌頂的高度，單位 mm。
nm- 開頭是自製代碼。請在購買前核對產品規格、供貨、車鉤、淨空和轉彎半徑。

Extract all files together, then open Red-Mesa.html. Open index.html for the eight-room menu.
Sundown.html starts the sunset run. Steel-Bridge.html starts the two-train crossing.
Mesa-Parts.html opens the illustrated plan without WebGL. External references require a network.
The game supports ten languages. The printed guide and supplied estimates use Traditional Chinese.
Choose a language in the player and export the current parts list again to save a localised copy.

手機分享（自選）　｜　Optional local Wi-Fi sharing
安裝 Node.js 後在資料夾執行 node Phone.mjs --mesa。電腦開啟終端機列出的掃碼頁。
同網路的裝置可讀取遊戲。按 Ctrl+C 停止分享。
Run node Phone.mjs --mesa and open the printed QR page on this computer.
Devices on your local network can load the game until you press Ctrl+C.
`
files.set('README.txt',Buffer.from('\ufeff'+notes.replaceAll('\n','\r\n')))
const archive=zipSync(Object.fromEntries([...files].map(([name,data])=>[folder+'/'+name,[data,{
  level:name.endsWith('.pdf')?0:6,mtime:new Date(2027,0,1)
}]])))
const expanded=unzipSync(archive)
assert.equal(Object.keys(expanded).length,files.size)
for(const [name,data] of files)assert.ok(data.equals(expanded[folder+'/'+name]),name)
await writeFile('dist/'+folder+'.zip',archive)
console.log(folder+'.zip',files.size,'files verified,',archive.length,'bytes')

if(process.argv.includes('--play')){
  const root=resolve('.work/room06/extracted')
  await mkdir(root,{recursive:true})
  for(const name of files.keys())await writeFile(resolve(root,name),expanded[folder+'/'+name])
  const {browser,page,errors}=await openBrowser(1024,576)
  try{
    await page.context().setOffline(true)
    const remote=[]
    page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())})
    for(const [id,,,arg] of shortcuts){
      await page.goto(pathToFileURL(resolve(root,id+'.html')).href)
      if(arg==='guide'){
        await page.waitForFunction(()=>window.guide?.parts)
        assert.equal(await page.evaluate(()=>!!window.game),false)
      }else{
        await page.waitForFunction(()=>window.game?.ready&&game.rail.time>.1,null,{timeout:45000})
        assert.equal(await page.evaluate(()=>game.rail.layout.id),'06')
        assert.equal(await page.evaluate(()=>game.camera.view),id==='Red-Mesa'?'depot':id==='Sundown'?'window':'arroyo')
      }
    }
    assert.deepEqual(remote,[])
    assert.deepEqual(errors,[])
    console.log('Four extracted shortcuts verified offline')
  }finally{await browser.close()}
  const {servePhone}=await import(pathToFileURL(resolve(root,'Phone.mjs')).href)
  const server=await servePhone({address:'127.0.0.1',port:0})
  try{
    const html=await (await fetch(server.qr+'?room=06')).text()
    assert.ok(html.includes('id="link" href="'+server.origin+'?room=06"'))
    assert.ok(html.includes('id="guideLink" href="'+server.origin+'?guide&amp;room=06"'))
    const game=await fetch(server.origin+'?room=06')
    assert.ok(files.get('index.html').equals(Buffer.from(await game.arrayBuffer())))
    console.log('The packaged QR helper serves the same offline HTML on loopback')
  }finally{server.close()}
}
