// Build a static project site. This command never changes a Git ref or
// credentials. It refuses an occupied output directory to avoid stale files.
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
import {dirname,extname,join,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {portablePhone} from './portable-phone.mjs'
import {webPlayer} from './web-assets.mjs'
import {marked} from 'marked'
import {unzipSync} from 'three/addons/libs/fflate.module.js'
import {travelZip} from './travel-zip.mjs'
import {kit,packName,readGuide} from './alpine-pack.mjs'

const prefix='Minasegawa-01/'
const site='https://swchen44.github.io/n-gauge-simulator/'
const repo='https://github.com/swchen44/n-gauge-simulator'
const args=process.argv.slice(2)
const reuse=args.includes('--published-pack')
const local=args.includes('--local-pack')
assert(!(reuse&&local),'Choose one source for the Room 01 album')
const zipName='minasegawa-01.zip',film='minasegawa.mp4'
const output=resolve(args.find(a=>!a.startsWith('--'))||'.work/pages')
await mkdir(output,{recursive:true})
assert.equal((await readdir(output)).length,0,'Choose an empty staging folder')
const read=key=>readFile('docs/'+key,'utf8')
async function published(key){
  console.log('Downloading',key,'from GitHub Pages')
  const response=await fetch(new URL(key,site),{redirect:'error',signal:AbortSignal.timeout(600000)})
  if(!response.ok)throw Error('Cannot retrieve public '+key+' ('+response.status+')')
  return Buffer.from(await response.arrayBuffer())
}
const game=await readFile('dist/index.html')
const bytes=reuse?await published(zipName):await readFile('docs/'+zipName)
const tree=unzipSync(bytes)
const key=prefix+'index.html'
assert.ok(tree[key]&&tree[prefix+'Album.html']&&tree[prefix+'Guide.html'],'Missing travel pack entries')
const phone=await portablePhone()
const current=Buffer.from(tree[key]).equals(game)&&phone.equals(tree[prefix+'Phone.mjs'])
if(!reuse&&!local)assert.ok(current,'Rebuild the travel pack for this player with npm run pack')
const publicFiles=new Map()
for(const [full,buf] of Object.entries(tree)){
  assert.ok(full.startsWith(prefix))
  const path=full.slice(prefix.length)
  assert.ok(/^[a-zA-Z0-9][a-zA-Z0-9_.\-/]*$/.test(path)&&!path.split('/').some(p=>p==='..'||p===''||p==='.'),'Invalid pack path')
  if(path==='Phone.mjs'||path==='README.txt')continue
  assert.match(extname(path),/^\.(html|css|js|json|csv|svg|png|webp|pdf|xlsx)$/)
  publicFiles.set(path,Buffer.from(buf))
}
const web=await webPlayer(game)
publicFiles.set('index.html',web.entry)
for(const [path,bytes] of web.files)publicFiles.set(path,bytes)
tree[key]=game
tree[prefix+'Phone.mjs']=phone
// Match the offline pack's per-file levels and timestamps when the
// player changes. Two builds from the same archive must give the same ZIP.
const updatedArchive=()=>travelZip(Object.entries(tree),'',new Date('2026-12-20T12:00:00'))
publicFiles.set(zipName,current?bytes:updatedArchive())
publicFiles.set('.nojekyll','')
publicFiles.set('robots.txt','User-agent: *\nAllow: /\n')
const alpineLink='<a href="falkental/">鷹谷 · Falkental 02</a>'
const forestLink='<a href="./?room=03">阿里山 · Alishan 03</a>'
const newRooms='<a href="./?room=08">美功 · Mae Klong 08</a><a href="./?room=07">極光 · Ofoten 07</a><a href="./?room=06">紅岩 · Red Mesa 06</a><a href="./?room=04">敘爾特 · Sylt 04</a><a href="./?room=05">鐘庭 · Bellcourt 05</a>'
const docLinks=newRooms+forestLink+alpineLink+'<a href="https://www.playdrop.ai/@swchen/n-gauge-simulator">PlayDrop ↗</a><a href="plan/">開發計畫 · Roadmap</a><a href="'+repo+'">GitHub ↗</a>'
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
publicFiles.set('photos/ofoten.webp',await readFile('docs/photos/ofoten.webp'))
publicFiles.set('photos/maeklong.webp',await readFile('docs/photos/maeklong.webp'))
const md=await read('ROADMAP.md')
// Keep the two halves of each bilingual heading and link together on phones.
const plan=marked.parse(md)
  .replace(/<(h[12])>([^<]+?) · ([^<]+)<\/\1>/g,
    '<$1><span>$2</span> <span lang="en">$3</span></$1>')
  .replace(/^(<h1>.*<\/h1>)\s*<p>(.*?)<\/p>/,(_,title,links)=>
    title+'<nav class="plan-links" aria-label="遊玩與協作">'+links.replaceAll('　·　','')+'</nav>')
  .replace('<table>','<div class="scroll"><table>').replace('</table>','</table></div>')
  .replaceAll(site,'../')
publicFiles.set('plan/index.html',`<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>模型鐵道開發計畫 · n-gauge-simulator</title>
<link rel="stylesheet" href="../book.css">
<style>
header .wrap{gap:12px;flex-wrap:wrap;justify-content:space-between;padding-block:12px}
.paper{margin-block:clamp(18px,3vw,42px)}
.paper .rail{display:block;margin:0 0 26px;height:clamp(146px,26vw,315px);object-fit:cover;object-position:50% 53%;border-radius:4px}
.paper h1,.paper h2{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 14px;line-height:1.26}
.paper h1{font-size:clamp(26px,6.7vw,44px);margin:0 0 20px}
.paper h2{margin-top:30px}
.paper h1 span,.paper h2 span{white-space:nowrap}
.paper [lang=en]{color:var(--muted);font:600 .65em/1.4 var(--ui);letter-spacing:.025em}
.plan-links{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-start}
.plan-links a{font-size:14px;line-height:1.4;display:flex;align-items:center;justify-content:center;
  padding:9px 14px;min-height:44px;white-space:nowrap;color:var(--dark);background:#e4ebe1;border:1px solid #cfdbd0;
  text-decoration:none;letter-spacing:normal;border-radius:4px}
.plan-links a:hover,.plan-links a:focus-visible{background:var(--dark);color:white}
.paper td:first-child{min-width:125px}.paper th{white-space:nowrap}
@media(max-width:620px){
  .plan-links{display:grid;grid-template-columns:1fr 1fr}
  .plan-links a{font-size:clamp(12px,3.6vw,14px);padding:8px 3px}
  .paper td:first-child{min-width:0;width:32%;vertical-align:top;font-weight:600}
  .paper td{padding:10px 6px}
  .paper h2{font-size:22px}
}
@media(max-width:370px){
  .paper h1,.paper h2{align-items:flex-start;flex-direction:column}
  header .cta{padding:9px 12px}
}
</style>
</head>
<body><header><div class="wrap"><a class="brand" href="../">模型鐵道 <span>N-GAUGE SIMULATOR</span></a>
<a class="cta" href="../">開始運轉 · Play ↗</a></div></header>
<main class="paper">
<a href="../?journey=umbrella"><img class="rail" src="../photos/maeklong.webp" alt="美功 1227 號駛過市場兩側的攤位"></a>
${plan}
<footer><a href="../?journey=umbrella">收傘市場 · Mae Klong 08</a><a href="../?journey=aurora">雪夜追光 · Ofoten 07</a><a href="../?room=06&amp;journey=sundown">紅岩落日 · Red Mesa 06</a><a href="../?room=05&journey=meet">橋上會車 · Bellcourt 05</a><a href="../?room=04">敘爾特 · Sylt 04</a><a href="../?room=03">阿里山 · Alishan 03</a>${alpineLink.replace('href="','href="../')}<a href="../journey.html">行車實錄 · Watch</a><a href="../Guide.html">操作 · Guide</a><a href="../${zipName}">ZIP ↓</a><a href="${repo}">GitHub ↗</a></footer></main>
</body></html>
`)
{
  const guide=await readGuide(reuse?await published(packName):undefined)
  const zip=await kit(guide)
  publicFiles.set(packName,zip)
  for(const [name,bytes] of guide){
    const file=name==='falkental/index.html'?bytes.toString('utf8')
      .replace('<!-- distribution -->','<a href="../'+packName+'" download>鷹谷隨行包 · ZIP ↓</a><a href="../Album.html">水瀨川 · Minasegawa 01</a>'):bytes
    publicFiles.set(name,file)
  }
}
// The Room 03 kit and the single files must come from the same build.
const alishan=await readFile('dist/Alishan-03.zip')
const extracts=[
  ['Alishan-03.pdf','alishan-03.pdf'],
  ['N-03-zh-TW.csv','alishan-parts.csv'],['N-03-Atlas-2500-zh-TW.csv','alishan-track.csv']
]
const guide=unzipSync(alishan)
assert.ok(game.equals(guide['Alishan-03/index.html']),'Run npm run alishan:pack to refresh the player')
assert.ok(phone.equals(guide['Alishan-03/Phone.mjs']),'Run npm run alishan:pack to refresh local sharing')
for(const [name,path] of extracts){
  const data=guide['Alishan-03/'+name]
  assert.ok(data?.length,name)
  publicFiles.set(path,data)
}
publicFiles.set('alishan-03.zip',alishan)
const climb='alishan-03.mp4'
if(reuse)publicFiles.set(climb,await published(climb))
else{
  // Retain the chapter markers and stereo track in the web copy.
  const directory=resolve('.work/distribution')
  await mkdir(directory,{recursive:true})
  const target=join(directory,climb)
  execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-i','dist/Alishan-03.mp4',
    '-map','0:v:0','-map','0:a:0','-map_chapters','0','-vf','scale=1280:-2:flags=lanczos',
    '-c:v','libx264','-crf','20','-threads','6','-pix_fmt','yuv420p',
    '-c:a','copy','-movflags','+faststart',target])
  publicFiles.set(climb,await readFile(target))
}
// Keep each full player inside its kit and expose small plans separately.
for(const [name,files] of [
  ['Sylt-04',{'Sylt-04.pdf':'sylt-04.pdf','N-04-zh-TW.csv':'sylt-parts.csv','N-04-positions-zh-TW.csv':'sylt-positions.csv'}],
  ['Bellcourt-05',{'London-05.pdf':'bellcourt-05.pdf','N-05-zh-TW.csv':'bellcourt-parts.csv',
    'N-05-positions-zh-TW.csv':'bellcourt-positions.csv','N-05-PECO-SL-300F-zh-TW.csv':'bellcourt-track.csv'}],
  ['Red-Mesa-06',{'Red-Mesa-06.pdf':'red-mesa-06.pdf','N-06-zh-TW.csv':'red-mesa-parts.csv',
    'N-06-positions-zh-TW.csv':'red-mesa-positions.csv','N-06-track-zh-TW.csv':'red-mesa-track.csv'}],
  ['Ofoten-07',{'Ofoten-07.pdf':'ofoten-07.pdf','N-07-zh-TW.csv':'ofoten-parts.csv',
    'N-07-positions-zh-TW.csv':'ofoten-positions.csv','N-07-track-zh-TW.csv':'ofoten-track.csv',
    'N-07-profile-zh-TW.csv':'ofoten-profile.csv','N-07-feeders-zh-TW.csv':'ofoten-feeders.csv'}],
  ['Mae-Klong-08',{'Mae-Klong-08.pdf':'mae-klong-08.pdf','N-08-zh-TW.csv':'mae-klong-parts.csv',
    'N-08-positions-zh-TW.csv':'mae-klong-positions.csv','N-08-track-zh-TW.csv':'mae-klong-track.csv',
    'N-08-profile-zh-TW.csv':'mae-klong-profile.csv','N-08-feeders-zh-TW.csv':'mae-klong-feeders.csv'}]
]){
  const archive=await readFile('dist/'+name+'.zip'),tree=unzipSync(archive)
  assert.ok(game.equals(tree[name+'/index.html'])&&phone.equals(tree[name+'/Phone.mjs']),'Refresh the travel kits with npm run pages:kits')
  for(const [entry,url] of Object.entries(files)){
    const bytes=tree[name+'/'+entry]
    assert.ok(bytes?.length,entry)
    publicFiles.set(url,bytes)
  }
  const key=name.toLowerCase()
  publicFiles.set(key+'.zip',archive)
  const movie=key+'.mp4'
  publicFiles.set(movie,reuse?await published(movie):await readFile('dist/'+name+'.mp4'))
}
for(const [name,content] of publicFiles){
  assert.ok(content.length<100*1024*1024,'File too large for GitHub Pages: '+name)
  const path=join(output,name)
  await mkdir(dirname(path),{recursive:true})
  await writeFile(path,content)
}
console.log('Staged',publicFiles.size,'files in',output)
console.log('Web player',Buffer.byteLength(web.entry),'bytes with',web.files.size,'on-demand pictures. Travel pack',publicFiles.get(zipName).length,'bytes.')
