// Build a static project site. This command never changes a Git ref or
// credentials. It refuses an occupied output directory to avoid stale files.
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
import {dirname,extname,join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {marked} from 'marked'
import {unzipSync,zipSync} from 'three/addons/libs/fflate.module.js'

const prefix='Minasegawa-01/'
const site='https://swchen44.github.io/n-gauge-simulator/'
const repo='https://github.com/swchen44/n-gauge-simulator'
const args=process.argv.slice(2)
const reuse=args.includes('--published-pack')
const zipName='minasegawa-01.zip',film='minasegawa.mp4'
const output=resolve(args.find(a=>!a.startsWith('--'))||'.work/pages')
await mkdir(output,{recursive:true})
assert.equal((await readdir(output)).length,0,'Choose an empty staging folder')
const read=key=>readFile('docs/'+key,'utf8')
async function published(key){
  const response=await fetch(new URL(key,site),{redirect:'error',signal:AbortSignal.timeout(180000)})
  if(!response.ok)throw Error('Cannot retrieve public '+key+' ('+response.status+')')
  return Buffer.from(await response.arrayBuffer())
}
const game=await readFile('dist/index.html')
const bytes=reuse?await published(zipName):await readFile('docs/'+zipName)
const tree=unzipSync(bytes)
const key=prefix+'index.html'
assert.ok(tree[key]&&tree[prefix+'Album.html']&&tree[prefix+'Guide.html'],'Missing travel pack entries')
const current=Buffer.from(tree[key]).equals(game)
if(!reuse)assert.ok(current,'Rebuild the travel pack for this player with npm run pack')
const publicFiles=new Map()
for(const [full,buf] of Object.entries(tree)){
  assert.ok(full.startsWith(prefix))
  const path=full.slice(prefix.length)
  assert.ok(/^[a-zA-Z0-9][a-zA-Z0-9_.\-/]*$/.test(path)&&!path.split('/').some(p=>p==='..'||p===''||p==='.'),'Invalid pack path')
  if(path==='Phone.mjs'||path==='README.txt')continue
  assert.match(extname(path),/^\.(html|css|js|json|csv|svg|png|webp|pdf|xlsx)$/)
  publicFiles.set(path,Buffer.from(buf))
}
publicFiles.set('index.html',game)
tree[key]=game
// Match the offline pack's per-file levels and timestamps when the
// player changes. Two builds from the same archive must give the same ZIP.
const updatedArchive=()=>zipSync(Object.fromEntries(Object.entries(tree).map(([file,b])=>[file,[b,{
  level:['.pdf','.webp','.png'].includes(extname(file))?0:7,
  mtime:new Date('2026-12-20T12:00:00')
}]])))
publicFiles.set(zipName,current?bytes:updatedArchive())
publicFiles.set('.nojekyll','')
publicFiles.set('robots.txt','User-agent: *\nAllow: /\n')
const docLinks='<a href="https://www.playdrop.ai/@swchen/n-gauge-simulator">PlayDrop ↗</a><a href="plan/">開發計畫 · Roadmap</a><a href="'+repo+'">GitHub ↗</a>'
const filmLink='<a href="journey.html">行車實錄 · Watch</a>'
const packLink='<a href="'+zipName+'">隨行包 · ZIP</a>'
for(const file of ['Album.html','Guide.html','catalogue.html','engineering.html']){
  const html=publicFiles.get(file).toString('utf8')
  const extra=(file==='Album.html'?filmLink+packLink:'')+docLinks
  publicFiles.set(file,html.replace('</footer>',extra+'</footer>'))
}
let recording
if(reuse)recording=await published(film)
else{
  const target=resolve('.work/distribution/'+film)
  try{recording=await readFile(target)}
  catch(err){
    if(err.code!=='ENOENT')throw err
    await mkdir(dirname(target),{recursive:true})
    execFileSync('ffmpeg',['-nostdin','-loglevel','error','-i','docs/'+film,'-vf','scale=1280:-2:flags=lanczos',
      '-c:v','libx264','-crf','22','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart',target])
    recording=await readFile(target)
  }
}
publicFiles.set(film,recording)
const programme=(await read('journey.html')).replace('<body>','<body data-travel>')
  .replaceAll('href="index.html','href="Album.html')
  .replaceAll('../dist/index.html','index.html')
  .replaceAll('1920 × 1080','1280 × 720')
  .replace('</footer>',docLinks+'</footer>')
publicFiles.set('journey.html',programme)
const md=await read('ROADMAP.md')
const plan=marked.parse(md)
  .replace('<table>','<div class="scroll"><table>').replace('</table>','</table></div>')
  .replaceAll(site,'../')
publicFiles.set('plan/index.html',`<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>水瀨川開發計畫 · n-gauge-simulator</title>
<link rel="stylesheet" href="../book.css">
<style>
header .wrap{gap:15px;flex-wrap:wrap;justify-content:space-between}
.rail{height:clamp(145px,24vw,305px);object-fit:cover;object-position:50% 53%;border-radius:3px}
.paper h1{font-size:clamp(26px,5vw,46px);line-height:1.32}.paper .scroll{overflow-x:auto}
.paper td:first-child{min-width:125px}.paper th{white-space:nowrap}.paper footer{flex-wrap:wrap}
</style>
</head>
<body><header><div class="wrap"><a class="brand" href="../Album.html">水瀨川 <span>MINASEGAWA / 01</span></a>
<a class="cta" href="../">開始運轉 · Play ↗</a></div></header>
<main class="paper">
<a href="../?ride=383&amp;car=1&amp;aisle"><img class="rail" src="../photos/farewell.webp" alt="383 系駛過水瀨川站月台"></a>
${plan}
<footer><a href="../journey.html">行車實錄 · Watch</a><a href="../Guide.html">操作 · Guide</a><a href="../${zipName}">ZIP ↓</a><a href="${repo}">GitHub ↗</a></footer></main>
</body></html>
`)
for(const [name,content] of publicFiles){
  const path=join(output,name)
  await mkdir(dirname(path),{recursive:true})
  await writeFile(path,content)
}
console.log('Staged',publicFiles.size,'files in',output)
console.log('Player',game.length,'bytes. Travel pack',publicFiles.get(zipName).length,'bytes.')
