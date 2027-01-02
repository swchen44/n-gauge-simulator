// Everything except external reference links also works from a local file.
import {zipSync,unzipSync} from 'three/addons/libs/fflate.module.js'
import {readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {portablePhone} from './portable-phone.mjs'
const prefix='Sylt-04/',files=new Map()
for(const name of ['index.html','Sylt-04.pdf','N-04-zh-TW.csv','N-04-positions-zh-TW.csv']){
  files.set(name,await readFile('dist/'+name))
}
const links=[
  ['Sylt','敘爾特・北海潮汐鐵道','Sylt railway',''],
  ['Shuttle','開車上火車','Drive aboard','journey=shuttle'],
  ['1927','海堤通車日','Opening day','journey=opening'],
  ['Parts','平面配件圖鑑','2D parts guide','guide']
]
for(const [id,zh,en,query] of links){
  const target='index.html?room=04'+(query?'&amp;'+query:'')
  const data=Buffer.from(`<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>04 · ${zh} · ${en}</title>
<meta http-equiv="refresh" content="0;url=${target}">
<a href="${target}">${zh} · ${en}</a></html>\n`)
  await writeFile('dist/'+id+'.html',data)
  files.set(id+'.html',data)
}
files.set('Phone.mjs',await portablePhone())
const guide=`敘爾特　｜　北海潮汐鐵道　｜　N Gauge Simulator　04

請先完整解壓縮。用電腦瀏覽器開啟 Sylt.html 即可試玩。遊戲可以離線執行，實景和原廠資料需連網。
想先搭一趟車，可直接開 Shuttle.html。點「看海」或「看前方」換方向，按「車外」跟著車走。
開啟 1927.html 看迎車人群與蒸汽列車。結束旅程後會回到原本的編組。
在右下角按潮位，拖動滑桿或設定隨時間變化。選「看潮溝」觀察海水淹沒泥灘。
電腦上按 5 看全景、6 俯視、F 跟車、V 坐車窗邊、M 開聲音、J 鳴笛，L 和 I 控制頭燈與車內燈。
拖曳環繞，按住右鍵拖曳平移，滾輪拉近或退後。手機橫放，單指環繞，雙指平移與縮放。

開啟 index.html 選八間房。電腦較慢時可在設定選省電畫質，或開 Parts.html 直接查看平面圖。
Sylt-04.pdf 為兩頁 A4 橫式手帖，第二頁圖面比例 1∶20，原尺寸列印可用尺校準。
N-04-zh-TW.csv 為預設編組的估算用料。N-04-positions-zh-TW.csv 為開場位置和方格。
位置表的座標是模型參考點，車上物件會隨列車移動。附加材料的用量已併入用料表。
自製件以 fr- 開頭。下單前請核對產品規格、相容性、供貨和實體走行間隙。
海堤長度、車站位置與編組經過壓縮。實體造景可擇一潮位製作。遊戲潮位僅供觀景。

Extract the whole folder and open Sylt.html in a desktop browser. Only external links need an internet connection.
Open Shuttle.html for the yellow car, 1927.html for opening day, Parts.html for the flat plan or index.html for the room menu.
Choose a language in the player. Open the tide control to set the water level or link it to the clock.
Use 5 for a wide view, 6 for overhead, F to follow, V to board, M for sound and J for the horn.
The two-page guide and both CSVs are in Traditional Chinese. Export another language from the parts panel.
Model distances are compressed. Check fit and stock before purchasing. Tides are illustrative.

選用的區域網路分享　｜　Optional local Wi-Fi sharing
在裝有 Node.js 的電腦上，從解壓後的資料夾執行以下指令。
From the extracted folder on a computer with Node.js, run

  node Phone.mjs --sylt

電腦開啟終端機顯示的掃碼頁。同一 Wi-Fi 的手機掃碼後橫放。能連到此位址的裝置都能開啟遊戲。
Open the scan page shown in the terminal. Scan from your phone on the same Wi-Fi and turn it to landscape.
Devices that can reach the local address can open the player.
在終端機按 Ctrl+C 停止分享。Press Ctrl+C to stop.
`
files.set('README.txt',Buffer.from('\ufeff'+guide.replaceAll('\n','\r\n')))
const archive=zipSync(Object.fromEntries([...files].map(([name,data])=>[prefix+name,[data,{
  level:name.endsWith('.pdf')?0:6,mtime:new Date('2026-12-29T00:00:00')
}]])))
const expanded=unzipSync(archive)
assert.equal(Object.keys(expanded).length,files.size)
for(const [name,data] of files)assert(data.equals(expanded[prefix+name]),name)
await writeFile('dist/Sylt-04.zip',archive)
console.log('Sylt-04.zip',files.size,'files verified,',archive.length,'bytes')
