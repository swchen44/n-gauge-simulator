// Offline player and tabletop build notes. This script never publishes.
import {zipSync,unzipSync} from 'three/addons/libs/fflate.module.js'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import {openBrowser} from './browser.mjs'
import {portablePhone} from './portable-phone.mjs'

const folder='Ofoten-07',files=new Map()
for(const name of ['index.html','Ofoten-07.pdf','N-07-zh-TW.csv','N-07-positions-zh-TW.csv','N-07-track-zh-TW.csv',
  'N-07-profile-zh-TW.csv','N-07-feeders-zh-TW.csv']){
  files.set(name,await readFile('dist/'+name))
}
const shortcuts=[
  ['Ofoten','極光雪國鐵道','Ofoten','', 'narvik'],
  ['Aurora','追光列車','Beyond the snow shed','journey=aurora','window'],
  ['Katterat','卡特拉特山中站','Katterat station','journey=firelight','katterat'],
  ['Boardwalk','下車散步','Aurora walk','walk=aurorawalk','walk'],
  ['Fjord','峽灣鋼橋會車','Meet over the fjord','journey=fjordmeet','rombak'],
  ['Blizzard','迎向風雪的駕駛室','Cab in a snowstorm','journey=snowcab','cab'],
  ['IORE','礦列入港','IORE to Narvik','journey=oreport','cab'],
  ['Ore-68','68 節鐵礦列車','68 ore wagons','journey=malmbanan','all'],
  ['Midnight-Sun','午夜太陽','Midnight sun','journey=midnightsun','window'],
  ['Narvik','藍調時刻','Blue hour','journey=polarblue','narvik'],
  ['Ofoten-Parts','配件與平面圖','Illustrated parts guide','guide','plan']
]
for(const [id,zh,en,arg] of shortcuts){
  const link='index.html?room=07'+(arg?'&amp;'+arg:'')
  const data=Buffer.from(`<!doctype html><html lang="zh-TW"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>07 · ${zh} · ${en}</title><meta http-equiv="refresh" content="0;url=${link}">
<a href="${link}">${zh} · ${en}</a></html>\n`)
  files.set(id+'.html',data)
  await writeFile('dist/'+id+'.html',data)
}
files.set('Phone.mjs',await portablePhone())
const notes=`極光雪國鐵道　　N Gauge Simulator　　07

請解壓縮整個資料夾，開啟 Ofoten.html，或用 index.html 進入八房選單。
第一次搭車建議開 Aurora.html。坐在第二車看極光，抵站後按「已到站・前往營火」。
要直接散步，開 Boardwalk.html。點「坐進車廂」繼續乘車。
手機或平板請橫放，拖曳環看，雙指移動或縮放。舊裝置可在設定選擇節能畫質。
滑鼠滾輪縮放，右鍵平移。按 V 到窗邊，Q、E 換側，W、A、S、D 在車廂移動。
按 5 看全景，6 看俯視圖。點 B 可控制反向礦列，從「雪景與礦列」改變編組。
想先看配件可開 Ofoten-Parts.html，平面圖不需要 WebGL。
遊戲可離線使用，只有開啟外部史料與產品頁時需要連線。

${shortcuts.map(([name,zh,en])=>name+'.html　　'+zh+'　/　'+en).join('\n')}

Ofoten-07.pdf　　乘車導覽及 1∶20 桌面圖。A4 橫式以原尺寸列印，先量 50 mm 校準尺。
N-07-zh-TW.csv　　開場配件用量，含 24 節礦車。更換編組後可在遊戲內重新匯出。
N-07-positions-zh-TW.csv　　安裝參考點。移動物件列開場位置。
N-07-track-zh-TW.csv　　PECO SL-300F 預切分配，26 支裁成 27 段。
N-07-profile-zh-TW.csv　　高程與坡度。沿軌每 50 mm、坡度轉折、接縫、洞口及各橋墩列點。
N-07-feeders-zh-TW.csv　　兩圈各 4 路，表中列出成對的饋電線長度，預留一成。
圖上左後角為起算點，X 向右，Z 向前。軌頂高程 Y 以納爾維克為零。
位置表同時列出桌面中心座標與距左、後緣的距離。自製件與施工用量為估算。
軌道與橋墩請試排，牽引、車體淨空與配電需用實物核對。

Extract the complete folder and open Ofoten.html. Open index.html for all eight rooms.
Aurora.html starts on board. At Katterat choose the walk to the fire, then take a window seat.
Ofoten-Parts.html opens the illustrated plan without WebGL. All shortcuts work offline.
The guide and included CSVs use Traditional Chinese. Choose a language in the player for localised exports.
The model compresses the real railway. Verify radii, grades, wiring and haulage on a test section first.

手機分享（自選）　｜　Optional Wi-Fi sharing
如已安裝 Node.js，在本資料夾執行 node Phone.mjs --ofoten，使用電腦開啟終端機列出的掃碼頁。
同網路裝置可讀取遊戲。按 Ctrl+C 停止分享。
Run node Phone.mjs --ofoten in this folder and open the printed QR page on the computer.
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
  const root=resolve('.work/room07/extracted')
  await mkdir(root,{recursive:true})
  for(const name of files.keys())await writeFile(resolve(root,name),expanded[folder+'/'+name])
  const {browser,page,errors}=await openBrowser(1024,576)
  try{
    await page.context().setOffline(true)
    const remote=[]
    page.on('request',r=>{if(/^https?:/.test(r.url()))remote.push(r.url())})
    for(const [id,,,arg,view] of shortcuts){
      await page.goto(pathToFileURL(resolve(root,id+'.html')).href)
      await page.waitForURL(/index\.html\?room=07/)
      if(arg==='guide'){
        await page.waitForFunction(()=>window.guide?.parts)
        assert.equal(await page.evaluate(()=>!!window.game),false)
      }else{
        await page.waitForFunction(()=>window.game?.ready&&(game.rail.time>.1||game.polar?.outing),null,{timeout:45000})
        assert.equal(await page.evaluate(()=>game.rail.layout.id),'07')
        if(view==='walk'){
          await page.waitForSelector('#footpath')
          assert.ok(await page.evaluate(()=>game.polar.outing&&game.rail.paused))
        }else assert.equal(await page.evaluate(()=>game.camera.view),view)
        if(id==='Ore-68')assert.equal(await page.evaluate(()=>game.bill.rows.get('of-f050').used),68)
        if(id==='Midnight-Sun')assert.equal(await page.evaluate(()=>game.ground.climate.summer),true)
      }
    }
    assert.deepEqual(remote,[])
    assert.deepEqual(errors,[])
    console.log(shortcuts.length,'extracted shortcuts verified offline')
  }finally{await browser.close()}
  const {servePhone}=await import(pathToFileURL(resolve(root,'Phone.mjs')).href)
  const server=await servePhone({address:'127.0.0.1',port:0})
  try{
    const html=await (await fetch(server.qr+'?room=07')).text()
    assert.ok(html.includes('id="link" href="'+server.origin+'?room=07"'))
    assert.ok(html.includes('id="guideLink" href="'+server.origin+'?guide&amp;room=07"'))
    const game=await fetch(server.origin+'?room=07')
    assert.ok(files.get('index.html').equals(Buffer.from(await game.arrayBuffer())))
    console.log('The packaged QR helper serves the same offline HTML on loopback')
  }finally{server.close()}
}
