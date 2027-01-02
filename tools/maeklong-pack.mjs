// Offline player and tabletop build notes. This script never publishes.
import {zipSync,unzipSync} from 'three/addons/libs/fflate.module.js'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {openBrowser} from './browser.mjs'
import {portablePhone} from './portable-phone.mjs'

const folder='Mae-Klong-08',files=new Map()
for(const name of ['index.html','Mae-Klong-08.pdf','N-08-zh-TW.csv','N-08-positions-zh-TW.csv','N-08-track-zh-TW.csv',
  'N-08-profile-zh-TW.csv','N-08-feeders-zh-TW.csv']){
  files.set(name,await readFile('dist/'+name))
}
const shortcuts=[
  ['Mae-Klong','美功鐵道市場','Mae Klong Railway Market','', 'romhub'],
  ['Folding-Market','11:30 收傘看火車','Folding market','journey=umbrella','romhub'],
  ['Fruit-Stalls','第二車的水果攤','Fruit stalls by the window','journey=fruitride','window'],
  ['Morning-Cab','晨光裡的駕駛室','Morning in the cab','journey=firstlight','cab'],
  ['Canal','椰林船市','Canal market','journey=coconut','palmcanal'],
  ['Salt-Pans','水藍號穿越鹽田','Pla at the salt pans','journey=saltwind','saltpans'],
  ['Two-Banks','兩岸的接力','Two trains and a boat','journey=boatmail','thachin'],
  ['Last-Car','尾車回望','Last car','journey=lastmarket','window'],
  ['Maha-Chai','馬哈猜清晨魚市','Maha Chai at dawn','journey=fishdock','mahachai'],
  ['Lanterns','夜市亮燈','Evening lanterns','journey=lanternboat','maeklong'],
  ['Market-Walk','逛市場','Walk through the market','walk=stallwalk','walk'],
  ['Ferry','塔欽河渡船','Cross the Tha Chin','walk=ferry','walk'],
  ['Mae-Klong-Parts','配件與平面圖','Illustrated parts guide','guide','plan']
]
for(const [id,zh,en,arg] of shortcuts){
  const link='index.html?room=08'+(arg?'&amp;'+arg:'')
  const data=Buffer.from(`<!doctype html><html lang="zh-TW"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>08 · ${zh} · ${en}</title><meta http-equiv="refresh" content="0;url=${link}">
<a href="${link}">${zh} · ${en}</a></html>\n`)
  files.set(id+'.html',data)
  await writeFile('dist/'+id+'.html',data)
}
files.set('Phone.mjs',await portablePhone())
const notes=`泰國・美功鐵道市場　　N Gauge Simulator　　08

請先解壓縮整個資料夾。開啟 Mae-Klong.html 進入第八房，或開 index.html 看八間房。
按「重播收傘」，看 1227 號在兩排攤販之間通過。左上方顯示已收棚的對數。
按「逛市場」可暫停兩線時間表，拖曳環看或拉動進度條。按「回到列車」恢復。
選 A 線按「搭渡船」從班廉往馬哈猜。按「轉乘對岸列車」換到 B 線，反向也能搭。
手機或平板請橫放。雙指平移或縮放。舊裝置可在設定選擇節能畫質。
滑鼠滾輪縮放，右鍵平移。按 V 到窗邊，Q、E 換側，W、A、S、D 在車廂移動。
按 5 看兩岸全景，6 看俯視圖。美功之旅有九段行程，按「結束旅程」還原先前的車況。
開啟 Mae-Klong-Parts.html 可直接查看平面圖，不需要 WebGL。
只有開啟外部史料與產品頁時才需要連線。

${shortcuts.map(([name,zh,en])=>name+'.html　　'+zh+'　/　'+en).join('\n')}

Mae-Klong-08.pdf　　乘車導覽及 1∶20 桌面圖。A4 橫式以原尺寸列印，先量 50 mm 校準尺。
N-08-zh-TW.csv　　開場配件用量。更換編組後可在遊戲內重新匯出。
N-08-positions-zh-TW.csv　　安裝參考點，活動攤車、渡船與列車以開場位置為準。
N-08-track-zh-TW.csv　　PECO SL-300F 預切分配。13 支裁成 14 段，A-01 和 A-09 共用一支。
N-08-profile-zh-TW.csv　　兩圈都是平路。每 50 mm、車站、棚架、接縫與橋端列點。
N-08-feeders-zh-TW.csv　　兩圈各 3 路。表中列出成對的饋電線長度，預留一成。
圖上左後角為起算點，X 向右，Z 向前，軌頂高程 Y 為零。
位置表同時列出桌面中心座標與距左、後緣的距離。
泰國原型為米軌。模型以 9 mm 軌道搭配約 1∶150 造景，站距與兩岸環線經過改編。
mk- 開頭為自製件代碼。配件數量、活動棚架與配線請用實物試排並核對尺寸。

Extract the whole folder. Open Mae-Klong.html for room 08 or index.html for all eight rooms.
Try Folding-Market.html, then take a walk or board the ferry. Choose the train on the far bank to transfer.
Mae-Klong-Parts.html opens the illustrated plan without WebGL. All shortcuts work offline.
The PDF and CSVs use Traditional Chinese. Select a language in the player for localised exports.
The layout compresses two metre-gauge branches onto separate 9 mm loops. The mk- codes are workshop drawings.
Check clearances, the moving awnings and the material estimates on a test section.

手機分享（自選）　｜　Optional Wi-Fi sharing
如已安裝 Node.js，在本資料夾執行 node Phone.mjs --maeklong，使用電腦開啟終端機列出的掃碼頁。
同網路裝置可讀取遊戲。按 Ctrl+C 停止分享。
Run node Phone.mjs --maeklong in this folder and open the printed QR page on the computer.
Devices on your local network can load the game until you press Ctrl+C.
`
files.set('README.txt',Buffer.from('\ufeff'+notes.replaceAll('\n','\r\n')))
const archive=zipSync(Object.fromEntries([...files].map(([name,data])=>[folder+'/'+name,[data,{
  level:name.endsWith('.pdf')?0:6,mtime:new Date(2027,0,2)
}]])))
const expanded=unzipSync(archive)
assert.equal(Object.keys(expanded).length,files.size)
for(const [name,data] of files)assert.ok(data.equals(expanded[folder+'/'+name]),name)
await writeFile('dist/'+folder+'.zip',archive)
console.log(folder+'.zip',files.size,'files verified,',archive.length,'bytes')

if(process.argv.includes('--play')){
  const root=resolve('.work/room08/extracted')
  await mkdir(root,{recursive:true})
  for(const name of files.keys())await writeFile(resolve(root,name),expanded[folder+'/'+name])
  const {browser,page,errors}=await openBrowser(1024,576)
  try{
    await page.context().setOffline(true)
    const remote=[]
    page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())})
    for(const [id,,,arg,view] of shortcuts){
      await page.goto(pathToFileURL(resolve(root,id+'.html')).href)
      await page.waitForURL(/index\.html\?room=08/)
      if(arg==='guide'){
        await page.waitForFunction(()=>window.guide?.parts)
        assert.equal(await page.evaluate(()=>!!window.game),false)
      }else{
        await page.waitForFunction(()=>window.game?.ready&&(game.rail.time>.1||game.delta?.outing),null,{timeout:45000})
        assert.equal(await page.evaluate(()=>game.rail.layout.id),'08')
        if(view==='walk'){
          await page.waitForSelector('#footpath')
          assert.ok(await page.evaluate(()=>game.delta.outing&&game.rail.paused))
        }else assert.equal(await page.evaluate(()=>game.camera.view),view)
        if(id==='Salt-Pans')assert.equal(await page.evaluate(()=>game.bill.rows.get('mk-tide').used),3)
        if(id==='Maha-Chai')assert.equal(await page.evaluate(()=>game.rail.selected),'B')
        if(view==='walk')assert.equal(await page.evaluate(()=>game.delta.outing.path.kind),arg.slice(5))
      }
    }
    assert.deepEqual(remote,[])
    assert.deepEqual(errors,[])
    console.log(shortcuts.length,'extracted shortcuts verified offline')
  }finally{await browser.close()}
  const {servePhone}=await import(pathToFileURL(resolve(root,'Phone.mjs')).href)
  const server=await servePhone({address:'127.0.0.1',port:0})
  try{
    const html=await (await fetch(server.qr+'?room=08')).text()
    assert.ok(html.includes('id="link" href="'+server.origin+'?room=08"'))
    assert.ok(html.includes('id="guideLink" href="'+server.origin+'?guide&amp;room=08"'))
    const game=await fetch(server.origin+'?room=08')
    assert.ok(files.get('index.html').equals(Buffer.from(await game.arrayBuffer())))
    console.log('The packaged QR helper serves the same offline HTML on loopback')
  }finally{server.close()}
}
