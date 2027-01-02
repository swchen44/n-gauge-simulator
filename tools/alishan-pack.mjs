// Local travel kit. Keep the movie separate so a phone only receives the player.
import {readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {zipSync,unzipSync} from 'three/addons/libs/fflate.module.js'
import {portablePhone} from './portable-phone.mjs'

const prefix='Alishan-03/'
const files=new Map()
for(const name of ['index.html','Alishan-03.pdf','N-03-zh-TW.csv','N-03-Atlas-2500-zh-TW.csv']){
  files.set(name,await readFile('dist/'+name))
}
files.set('Phone.mjs',await portablePhone())
files.set('Alishan.html',Buffer.from(`<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>阿里山森林鐵路 · Alishan 03</title>
<meta http-equiv="refresh" content="0;url=index.html?room=03">
<a href="index.html?room=03">嘉義出發 · Depart Chiayi</a></html>\n`))
const guide=`阿里山森林鐵路　｜　N Gauge Simulator　03

請先完整解壓縮。用電腦瀏覽器開啟 Alishan.html，從嘉義搭紅色小火車上山。
想看八間房的照片選單，開啟 index.html。遊戲可以離線執行，實景參考與商店連結需連網。
點站名可選沿途各站，點 1× 可加速到 3× 和 6×。V 坐車窗邊，Q、E 看兩側，M 開聲音，J 鳴笛。
按 5 看全山、6 俯瞰全圖、F 恢復跟車。手機請點「鏡位」。左鍵拖曳環繞，右鍵拖曳或 WASD 平移。
滾輪或 +、− 前進與退後，Shift 加方向鍵轉動。觸控可單指轉動、雙指平移或捏合。
到神木站走巨木步道，到祝山下車走上階梯等日出。在觀日坪可以重播日出，也能搭車下山。

Alishan-03.pdf 為兩頁路線圖，按 A4 橫式原尺寸列印。兩份 CSV 是預設配置的用料與裁切表。
自製件以代號標示。下單或裁切前請先檢查實體車輪、車鉤與道岔的相容性。
真實旅程需在阿里山轉搭祝山線。這座桌上模型讓同一編組繼續上山，使用 9 mm 軌道。

Extract the whole folder. Open Alishan.html in a desktop browser for the climb from Chiayi.
Open index.html to choose any of the eight rooms. The game works offline. Web references require internet.
Select a station to board. Use M for audio, J for the horn, and V then Q or E for a window seat.
Press 5 for a wide view, 6 for overhead, or F to follow again. On a phone, tap Views.
Drag or use Shift and arrows to orbit. Right-drag or use WASD to pan. Scroll or press + or − to move in or out.
Get off at Shenmu for the cypresses or walk to the sunrise terrace at Zhushan.
The guide and two CSV files are in Traditional Chinese. Export other languages in the parts guide.

可選的區域網路分享　｜　Optional local Wi-Fi sharing
若要讓手機或平板透過相同 Wi-Fi 連到遊戲，電腦須有 Node.js。請在本資料夾執行
From this folder on a computer with Node.js run

  node Phone.mjs --alishan

電腦開啟終端機顯示的掃碼網址，手機掃碼後橫放。能連到此位址的同網路裝置也能開啟遊戲。
Open the scan page shown in the terminal, then scan with your phone in landscape.
Other devices that can reach this local address can load the game.
在終端機按 Ctrl+C 停止分享。Press Ctrl+C in the terminal to stop.
`
files.set('README.txt',Buffer.from('\uFEFF'+guide.replaceAll('\n','\r\n')))
const archive=zipSync(Object.fromEntries([...files].map(([name,bytes])=>[prefix+name,[bytes,{
  level:name.endsWith('.pdf')?0:6,mtime:new Date('2026-12-28T00:00:00')
}]])))
const readback=unzipSync(archive)
assert.equal(Object.keys(readback).length,files.size)
for(const [name,bytes] of files)assert(bytes.equals(readback[prefix+name]),name)
await writeFile('dist/Alishan-03.zip',archive)
console.log('Alishan-03.zip',files.size,'files verified,',archive.length,'bytes')
