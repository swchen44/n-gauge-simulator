// Capture the railway's own title cards and live game views. No external
// art is downloaded. The optional MP4 is cut from the eight recorded journeys.
import {chromium} from 'playwright-core'
import {mkdir,readFile,writeFile,stat} from 'node:fs/promises'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {crest} from '../src/ui/marks.ts'
import {listingPhotos,coverPhoto} from './listing-photos.mjs'
import {photoPaths} from './web-assets.mjs'
import assert from 'node:assert/strict'

const out=resolve('.work/playdrop/listing')
const project=resolve('.work/playdrop')
await mkdir(out,{recursive:true})
await coverPhoto('.work/playdrop-cover.png')
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
try{
  const p=await browser.newPage()
  await p.context().setOffline(true)
  const capture=async (name,w,h,body)=>{
    await p.setViewportSize({width:w,height:h})
    const path=join(out,name+'.png')
    const page=resolve('.work/playdrop-title.html')
    await writeFile(page,'<!doctype html><meta charset="utf-8">'+body)
    await p.goto(pathToFileURL(page).href)
    await p.evaluate(async()=>{
      await document.fonts.ready
      await Promise.all([...document.images].map(el=>el.decode()))
    })
    await p.screenshot({path})
    console.log(name,w,h)
  }
  await capture('icon',512,512,`<style>
    body{margin:0;width:100vw;height:100vh;display:grid;place-items:center;color:#ffda93;
      background:radial-gradient(ellipse at 34% 13%,#246253 0%,#113d36 53%,#07231f 100%)}
    svg{width:89vw;height:89vh;filter:drop-shadow(0 4px 0 #0004)}
    svg circle[fill]{fill:#ff884c}
  </style>${crest}`)
  const card=`
    <style>
    html{background:#153f36;color:#fff9ed}
    body{margin:0;overflow:hidden}
    img,aside{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 56%}
    aside{background:linear-gradient(180deg,#061d1bda 0%,#0c252396 21%,#08181500 51%,#0b1b140c 80%,#13170f60 100%)}
    .title{position:absolute;left:6.5%;right:5%;top:8%}
    .brand{display:flex;gap:19px;align-items:center;font:600 24px "Segoe UI",sans-serif;letter-spacing:.19em;color:#ffe4a6}
    svg{height:58px;width:58px}
    .rail{height:2px;width:132px;background:#ffe4a6;position:relative;margin-right:10px}
    .rail::before{position:absolute;right:0;content:'';border-radius:50%;width:15px;height:15px;background:#ff8c4d;top:-6px}
    h1{font:600 7.5vw/.93 Georgia,serif;margin:12px 0;letter-spacing:-.05em;text-shadow:0 3px 20px #17241a77}
    @media(orientation:portrait){
      img{object-position:50% 50%}
      .title{left:8%;top:11%}
      .brand{font-size:2.9vw;letter-spacing:.13em;gap:14px}
      svg{width:7vw;height:7vw}.rail{width:11vw}
      h1{font-size:16vw;max-width:83vw;margin-top:36px}
      aside{background:linear-gradient(180deg,#051c18de 0%,#142b28b0 30%,#0000 51%,#0d211e38 100%)}
    }
    </style>
    <img alt="" src="playdrop-cover.png">
    <aside></aside>
    <div class="title">
      <div class="brand">${crest} N SCALE <span class="rail"></span> EIGHT RAILWAYS</div>
      <h1>n-gauge-<wbr>simulator</h1>
    </div>
  `
  await capture('landscape',1440,810,card)
  await capture('portrait',900,1600,card)
}finally{await browser.close()}

await listingPhotos(out)

const catalogue=JSON.parse(await readFile('release/playdrop.json','utf8'))
const app=catalogue.apps[0]
const trailer=join(out,'journey.mp4')
if(!process.argv.includes('--stills')){
  // Individual audio fades avoid abrupt cuts in the synthesized train sounds.
  // Film index, first second, duration. Start at Mae Klong, then visit all eight tables.
  const cuts=[[7,.65,5.8],[7,7.25,4.5],[6,4.2,5.3],[5,5.1,4.5],[4,6.1,5.4],[3,30.5,4.3],
    [0,1,4],[1,11.3,4.2],[2,105.6,5.6],[6,31.2,5.5],[7,45.15,4.55],[7,55.15,4.6]]
  const filters=cuts.flatMap(([film,start,duration],i)=>[
    `[${film}:v]trim=start=${start}:duration=${duration},setpts=PTS-STARTPTS,fps=30,scale=1280:720:flags=lanczos,setsar=1[v${i}]`,
    `[${film}:a]atrim=start=${start}:duration=${duration},asetpts=PTS-STARTPTS,afade=t=in:d=0.09,afade=t=out:st=${duration-.16}:d=0.15[a${i}]`
  ])
  filters.push(cuts.map((_,i)=>`[v${i}][a${i}]`).join('')+'concat=n='+cuts.length+':v=1:a=1[v][a]')
  execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y','-i','docs/minasegawa.mp4','-i','docs/falkental/falkental.mp4','-i','dist/Alishan-03.mp4',
    '-i','dist/Sylt-04.mp4','-i','dist/Bellcourt-05.mp4','-i','dist/Red-Mesa-06.mp4','-i','dist/Ofoten-07.mp4','-i','dist/Mae-Klong-08.mp4',
    '-filter_complex',filters.join(';'),
    '-map','[v]','-map','[a]','-c:v','libx264','-crf','20','-threads','5','-pix_fmt','yuv420p','-movflags','+faststart','-c:a','aac','-b:a','128k','-map_metadata','-1','-map_chapters','-1',trailer])
}else delete app.listing.videosLandscape
const web=await readFile(join(project,'index.html'),'utf8')
const photos=photoPaths(web)
assert.ok(photos.length&&Buffer.byteLength(web)<14*1024*1024,'Rebuild the PlayDrop entry and photos')
const all=['index.html',...photos,...Object.values(app.listing).flat()]
assert.ok(all.length+3<=512,'Allow for the catalogue and both directories')
let size=0
for(const name of all){
  const bytes=(await stat(join(project,name))).size
  assert.ok(bytes>0&&bytes<50*1024*1024,name)
  if([app.listing.heroLandscape,app.listing.heroPortrait].includes(name))
    assert.ok(bytes<=2_000_000,'Keep the PlayDrop hero PNG under 2 MB: '+name)
  size+=bytes
}
assert.ok(size<=200*1024*1024)
await writeFile(join(project,'catalogue.json'),JSON.stringify(catalogue,null,2)+'\n')
console.log(all.length,'game and listing files,',size,'bytes')
