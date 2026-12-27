// Build a self-contained second-room kit from local files only.
// Keep the tested player byte-for-byte identical across the two readers.
import {readFile,writeFile,readdir} from 'node:fs/promises'
import {extname,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import {zipSync,unzipSync} from 'three/addons/libs/fflate.module.js'
import {strict as assert} from 'node:assert'

export const packName='falkental-02.zip'
const directory='docs/falkental/',prefix='Falkental-02/'
const bilingual=['bents.pdf','trains.pdf','estimate.xlsx','parts.csv','shopping.csv','cuts.csv','piers.csv',
  'risers.csv','roadbeds.csv','roadbeds.svg','trestles.csv','stock-122.csv','stock-81203.csv','stock-MBT08.csv','stock-250-01-25.csv']
const essentials=['index.html','guide.js','film.js','fleet.js','guide.css','falkental.mp4','atlas.html','track-plan.svg','layout-A3.pdf',
  'placements.csv','feeds.csv','spans.csv','portals.csv','parts-A5.pdf',
  ...bilingual.flatMap(f=>['en','zh-TW'].map(tag=>f.replace('.','-'+tag+'.')))]
export async function readGuide(publishedPack){
  // Code-only builds can retrieve the generated supplements from the
  // released kit. Keep the reader, scripts, images and tables in this checkout.
  const supplement=path=>path==='atlas.html'||/\.(pdf|mp4|xlsx)$/.test(path)
  const assets=publishedPack&&unzipSync(publishedPack,{filter:f=>
    f.name.startsWith(prefix+'falkental/')&&supplement(f.name.slice((prefix+'falkental/').length))})
  const files=new Map()
  const images=(await readdir(directory+'images')).filter(f=>/^[a-zA-Z0-9-]+\.webp$/.test(f)).sort()
  assert(images.length>=35,'Run the capture and plate commands first')
  for(const path of [...essentials,...images.map(k=>'images/'+k)]){
    const fromPack=assets&&supplement(path)
    let data=fromPack?assets[prefix+'falkental/'+path]:await readFile(directory+path)
    assert.ok(data,'Missing supplement '+path)
    if(fromPack)data=Buffer.from(data)
    assert.ok(data.length>64,path)
    if(path==='index.html'||path==='guide.js')data=Buffer.from(data.toString('utf8').replaceAll('../../dist/index.html','../index.html'))
    files.set('falkental/'+path,data)
  }
  return files
}
const start='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>鷹谷 · Falkental 02</title><meta http-equiv="refresh" content="0;url=index.html?room=02"><a href="index.html?room=02">鷹谷山線 · Play</a></html>\n'
const intro=`鷹谷　｜　Falkental　02

請先完整解壓縮。開啟 Falkental.html 進入鷹谷，開啟 falkental/index.html 看導覽、影片、圖面與估價表。
index.html 內有兩間模型室。遊戲可完全離線運作，參考來源和商品網頁需要連線。
在「山線之旅」裡選一段上車。按 H 隱藏或顯示介面。點配件可查其他位置、用量和材料。
在導覽的「列車試擺」輸入月台長度。印 falkental/trains-zh-TW.pdf，選實際大小，先量兩把標尺。
按編組和次序剪下各輛，箭頭朝左，首尾相接。紙樣只比較直線長度，請用實品確認轉彎餘量。
家中試擺使用整塊底板的外接矩形。走道、檢修、供電、列車相容性及零件供貨請另行確認。
遊戲內儲存依瀏覽器位置而異。換裝置或搬移資料夾前請先匯出庫存。

Extract the whole folder. Open Falkental.html to play. Open falkental/index.html for the illustrated guide,
on-board film, track atlas and estimates. The standalone index.html includes both rooms. References and
product links require internet access. Press H to toggle the controls. Pick a journey or click a bridge
to trace its materials. Export inventory before moving the game or switching devices.
Compare train lengths under Trains. Print falkental/trains-en.pdf at actual size, check both rulers and
cut out the vehicles. Join in numerical order, arrows left. Check overhang on bends with real stock.
The floor plan reserves the full rectangular board. Check access, service, electrical compatibility,
physical train clearances and actual supplier availability before ordering.

手機或平板請橫放。下列操作會在區域網路分享遊戲。 / Use landscape on a phone or tablet.
Optional local Wi-Fi sharing requires Node.js on the computer. From this folder run

  node Phone.mjs --alpine

電腦開啟 http://127.0.0.1:5183/phone?room=02，手機掃碼。按 Ctrl+C 停止分享。
Open that address on the computer, scan with your phone, then press Ctrl+C to stop sharing.
`
export async function kit(guide=undefined){
  const files=new Map(guide??await readGuide())
  files.set('index.html',await readFile('dist/index.html'))
  files.set('Falkental.html',Buffer.from(start))
  const mit=await readFile('node_modules/three/LICENSE','utf8')
  const notice=mit.replace(/^Copyright [^\n]+$/m,'Copyright © 2009 Kazuhiko Arase (QR Code Generator for JavaScript)')
  const script=await build({entryPoints:['tools/phone.mjs'],bundle:true,platform:'node',format:'esm',write:false,charset:'utf8',
    define:{__PORTABLE_GAME__:'true'},banner:{js:'/* '+notice+' */'}})
  files.set('Phone.mjs',Buffer.from(script.outputFiles[0].contents))
  files.set('README.txt',Buffer.from('\uFEFF'+intro.replaceAll('\n','\r\n')))
  const stamp=new Date('2026-12-27T12:00:00')
  const bytes=Buffer.from(zipSync(Object.fromEntries([...files].map(([f,v])=>[prefix+f,[v,{
    level:['.pdf','.webp','.mp4','.xlsx'].includes(extname(f))?0:7,mtime:stamp}]]))))
  const zip=unzipSync(bytes)
  for(const [f,v] of files)assert(Buffer.from(zip[prefix+f]).equals(v),f)
  console.log('Verified',files.size,'offline files,',bytes.length,'bytes')
  return bytes
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  await writeFile(process.argv[2]||'docs/'+packName,await kit())
}
