import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {room} from '../src/rooms/01/room.ts'
import {messages} from '../src/ui/text.ts'
import {save} from './browser.mjs'

const pages=[]
const data=await readFile('docs/data.js','utf8')
const exhibit=JSON.parse(data.slice(data.indexOf('{')))
const output='docs/minasegawa-album.pdf'
const proof='.work/album'
await mkdir(proof,{recursive:true})
const css=await readFile('tools/album-print.css','utf8')
const region={DE:'德國　DE',TW:'臺灣　TW',JP:'日本　JP',workshop:'工房　STUDIO'}
const kind={engine:'機車　LOCOMOTIVE',coach:'客車　COACH',set:'列車組　TRAINSET',freight:'貨車　FREIGHT',service:'工程車　SERVICE'}
const num=n=>String(n).padStart(2,'0')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const img=(url,caption,cls='')=>`<img src="../../docs/${url}" alt="${esc(caption)}" class="${cls}">`
const still=(id,caption)=>img('photos/'+id+'.png',caption)
const page=(name,cls,content)=>pages.push(`<section class="sheet ${cls}" id="${name}">${content}</section>`)
const header=(subtitle,index='index1',key='水瀨川　/　目錄')=>`<div class="head">
  <a href="#${index}">${key}</a><span class="middle">MINASEGAWA　·　01</span><span>${subtitle}</span></div>`
const footer=(caption='日本山城・溪谷驛前',tag='N　/　9 mm')=>`<div class="foot">
  <span>${caption}</span><span>${tag}　　 <span class="number">${num(pages.length+1)}　/　60</span></span></div>`
const seal=`<svg class="seal" viewBox="0 0 128 128" aria-label="水瀬川駅">
<g stroke="currentColor" fill="none"><circle cx="64" cy="64" r="61" stroke-width="2.7"/>
<circle cx="64" cy="64" r="55" stroke-width=".9"/><g stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6">
<path d="M21 60 47 29 61 46 82 22 108 60 M38 40 48 43 51 36 M71 35 82 38 89 31 M24 68H104 M29 73H99"/>
<path d="M32 69V74 M43 69V74 M54 69V74 M65 69V74 M76 69V74 M87 69V74 M98 69V74"/></g></g>
<g text-anchor="middle" fill="currentColor"><text x="64" y="97" font-size="16" font-family="Yu Gothic,Microsoft JhengHei" font-weight="bold">水瀬川駅</text>
<text x="64" y="110" font-size="8.4" font-family="Consolas">N · 01</text></g></svg>`

page('cover','cover',`${still('station','水瀨川站的兩列車')}
  <div class="cover-caption"><div><div class="small">日本山城・溪谷驛前　　　ROOM 01　　　N　/　9 mm</div>
  <h1>水瀨川車輛圖鑑</h1><div class="english">The trains of Minasegawa　·　53 stories from a window seat</div>
  </div><a href="#index1">${seal}</a></div>`)
page('boarding','',header('上車　/　BOARDING')+`
<div class="lead"><div>${still('farewell','月台上揮手的人')}
<div class="ticket"><h3>車窗旁的按鍵　/　At the window</h3>
<div><b>Q　E</b>行進方向的左窗和右窗　/　Left and right windows</div>
<div><b>[　]</b>換車廂　/　Previous or next car</div>
<div><b>J　M</b>按住鳴笛、聲音開關　/　Hold horn, toggle sound</div>
<div><b>L　I</b>頭尾燈、車廂燈　/　Running lights, interior lights</div>
<div><b>H　K</b>收起介面、拍照　/　Hide controls, take a photo</div>
</div></div>
<div><div class="eyebrow">木曾谷　/　初夏</div><h2>一個靠窗的位子</h2>
<h3>A seat by the window</h3>
<p>信濃號開走前，月台盡頭有人舉起手。坐在窗邊，還能再看見他一會兒。等到列車繞過了溪谷，才發現那個身影只有十一毫米高。</p>
<p>水瀨川是虛構的車站。兩款常設列車和各地來訪的收藏車，在這裡共用一座月台。翻到喜歡的車，在遊戲的圖鑑輸入車名，選一節車廂上車。</p>
<p lang="en">Someone waves at the far end of the platform. Watch from your window as the Shinano leaves. Only on the way back from the valley do you realise the figure is just eleven millimetres tall.</p>
<p lang="en">Minasegawa is an imaginary station in the Kiso Valley. Look up a train by name in the game and choose a seat. The next two pages are a clickable index.</p>
</div></div>`+footer('水瀬川駅　→　杉峠　　模型室 01','53 / 31 / 135'))
for(const first of [true,false]){
  const list=exhibit.pages.slice(first?0:27,first?27:53)
  const links=list.map(e=>`<a href="#entry${e.id}"><small>${num(e.id)}</small><span><b>${esc(e.title[0])}</b>${esc(e.title[1])}</span></a>`).join('')
  page('index'+(first?1:2),'',header(first?'目錄　/　I':'目錄　/　II','cover','水瀨川　/　封面')+`
  <div class="tabs"><h2>車輛索引　<em>${first?'01 – 27':'28 – 53'}　/　Index</em></h2>
  <a href="#index${first?2:1}">${first?'下一頁　/　28 – 53　→':'←　01 – 27　/　上一頁'}</a></div>
  <div class="contents">${links}${first?'':'<a href="#after"><small>＋</small><span><b>溪谷與夜車</b>Along the line</span></a>'}</div>`
  +footer('點選車名跳到圖鑑頁　/　Select a train to turn to its page','INDEX'))
}
for(const e of exhibit.pages){
  const m=room.stock.find(t=>t.id===e.stock)
  const car=e.seat+1,idx=e.id<=27?'index1':'index2'
  const window=(side,label)=>`<div>${img('evidence/'+side+'/'+e.stock+'-'+car+'.webp',label)}<span>${label}</span></div>`
  const consist=m.lengths.map((length,i)=>`<i class="${e.seat===i?'chosen':''}" style="flex-grow:${length}">${i+1}</i>`).join('')
  const sources=e.sources.map((s,i)=>`<a href="${esc(s)}">REF ${i+1}</a>`).join('')
  const horn=messages[m.voice]
  const date=e.year==='—'?'':e.year+'　　 '
  const pos=e.crew?'乘務員座 / CREW':'第 '+car+' 車 / CAR '+num(car)
  const block=`<div class="plate"><figure>
  ${img('prints/n'+e.id+'.webp',e.title[0],'mainshot')}
  <figcaption class="caps"><span>${esc(m.id)}　·　${e.cars} 輛　/　${e.cars} ${e.cars===1?'car':'cars'}</span><span>${e.estimated?'≈ ':''}${e.length} mm</span></figcaption>
  <div class="twins">${window('left','左窗　/　LEFT')+window('right','右窗　/　RIGHT')}</div>
  <div class="strip"><div>${consist}</div><span>${pos}</span></div></figure>
  <div class="notes">
    <div class="copy"><div class="eyebrow">№ ${num(e.id)}　　 ${date}${region[e.region]}</div>
    <h2>${esc(e.title[0])}</h2><h3>${esc(e.title[1])}</h3>
    <p class="zh">${esc(e.story[0])}</p>
    <p lang="en" class="en">${esc(e.story[1])}</p></div>
    <div class="sub">
      <div class="between"><span>${horn[0]}</span><div class="links">${sources}</div></div>
      <span>${horn[1]}　·　${e.estimated?'估計車長 / est. length':'編組全長 / coupled length'}</span>
    </div>
  </div></div>`
  page('entry'+e.id,'entry',header(kind[e.kind],idx)+block+
    footer(esc(e.subtitle[0]),esc(e.subtitle[1])))
}
page('after','',header('溪谷　/　THE VALLEY')+`<div class="closing">
${still('valley','山線的朱色桁架與溪畔複線')}
<div class="between"><div><h2>隔著七十六毫米</h2><p>兩節的 313 系從朱橋過去。低處是兩條本線，橋下石灘把溪水分成兩股。三圈軌道其實都鋪在水平面上。</p></div>
<p lang="en">A two-car local crosses the red truss. Below, the water divides around a gravel bar. All three circuits are level. The high line is 76 mm above the other two, and the river lies another 91 mm below.</p>
</div></div>`+footer('溪谷驛前　/　朱橋','C-040　·　248 mm'))
page('remarks','',header('圖鑑凡例　/　FIELD NOTES')+`
<div class="lead"><div>${still('all','模型桌與展場')}
<div class="ticket"><h3>第 01 間　/　Room 01</h3>
<div>5,000 × 2,500 mm　　 12.5 m²　　 9 mm</div>
<div>月台　/　Platform　　A · B 992 mm　　C 372 mm</div>
<div>過長的列車通過短月台　/　Long trains pass through.</div>
<div>從電子版車輛目錄進入遊戲　/　Open Trains in the gallery.</div>
</div></div>
<div><div class="eyebrow">1 : 150　/　N</div><h2>讀圖的方法</h2>
<h3>Reading the plates</h3>
<p>深綠色車號是拍攝左右窗的位置。選機車、貨車時，在同列客車或乘務員座乘車。53 頁車輛共用 31 種編組，可選 135 個位置。</p>
<p>年份依內文指車型、班次或塗裝。工房車為創作，音色採合成。改造車尺寸為估值，採買前請另查規格。點 REF 可看來源。</p>
<p lang="en">The dark rectangle marks the car used for both views. A locomotive or wagon may offer a coach or crew seat. The 53 entries share 31 formations and 135 boarding positions.</p>
<p lang="en">Dates refer to a class, service or livery. Studio entries are fictional. Horns are synthesised. Check the dimensions of conversions. REF links open the sources.</p></div></div>`+footer('畫面取自同一座即時模型　/　All pictures from the running room','2026.12'))
page('back','back',`${still('night','入夜的月台與商店街')}<div class="between">
<div><h2>下一圈，還坐這一邊嗎？</h2><h3>Same side on the next lap?</h3></div>
<div class="micro"><a href="#index1">MINASEGAWA　/　01</a><br>水瀬川駅　·　2026.12</div></div>`)
assert.equal(pages.length,60)
const file=proof+'/proof.html'
await writeFile(file,`<!doctype html><html lang="zh-TW"><meta charset="utf-8">
<title>水瀨川車輛圖鑑　｜　The trains of Minasegawa</title><style>${css}</style>
<body>${pages.join('\n')}</body></html>`)
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true})
try{
  const p=await browser.newPage({viewport:{width:812,height:579},deviceScaleFactor:1.45})
  await p.goto(pathToFileURL(resolve(file)).href)
  // Chrome prints WebP and PNG as uncompressed RGB plus a deflate layer.
  // Supply a high-quality print stream for each photograph. Keep all
  // source pixels, selectable type, vector diagrams and linked contents.
  const urls=await p.evaluate(()=>[...document.images].map(img=>img.src))
  for(let i=0;i<urls.length;i+=12){
    const sources=await Promise.all(urls.slice(i,i+12).map(async url=>{
      const bytes=await readFile(fileURLToPath(url))
      return 'data:image/'+(url.endsWith('.png')?'png':'webp')+';base64,'+bytes.toString('base64')
    }))
    await p.evaluate(async ([i,sources])=>{
      const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{alpha:false})
      for(const [j,src] of sources.entries()){
        const img=new Image()
        img.src=src
        await img.decode()
        canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
        g.drawImage(img,0,0)
        document.images[i+j].src=canvas.toDataURL('image/jpeg',.96)
      }
    },[i,sources])
  }
  await p.evaluate(()=>document.fonts.ready.then(()=>Promise.all([...document.images].map(im=>im.decode()))))
  const report=await p.evaluate(()=>{
    const issues=[],widths=[],checks=[]
    const rect=el=>el.getBoundingClientRect()
    const inspect=(key,r)=>{checks.push(r);if(r<-.5)issues.push([key,r])}
    for(const sheet of document.querySelectorAll('.sheet')){
      const foot=sheet.querySelector('.foot')
      const main=sheet.querySelector('.copy')
      if(main){
        inspect(sheet.id+' gap',rect(sheet.querySelector('.sub')).top-rect(main).bottom)
        inspect(sheet.id+' image',rect(foot).top-rect(sheet.querySelector('.strip')).bottom)
      }else if(foot)inspect(sheet.id,rect(foot).top-rect(foot.previousElementSibling).bottom)
      for(const el of sheet.querySelectorAll('.notes h2,.head,.foot,.contents a,.strip,.ticket,.title,.eyebrow,.cover-caption')){
        if(el.scrollWidth>el.clientWidth+1)widths.push([sheet.id,el.innerText,el.scrollWidth-el.clientWidth])
      }
    }
    return {pages:document.querySelectorAll('.sheet').length,plates:document.querySelectorAll('.entry').length,images:document.images.length,
      contents:document.querySelectorAll('.contents a').length,references:document.querySelectorAll('.links a').length,
      minimumGapPx:+Math.min(...checks).toFixed(2),issues,widths}
  })
  console.log(JSON.stringify(report).slice(0,1700))
  for(const id of ['cover','boarding','index2','entry5','entry25','entry44','after','remarks','back'])
    await p.locator('#'+id).screenshot({path:proof+'/'+id+'.png',timeout:8000})
  await save('docs/evidence/album.json',report)
  assert.deepEqual(report.issues,[]);assert.deepEqual(report.widths,[])
  await p.pdf({path:output,printBackground:true,preferCSSPageSize:true,tagged:true,outline:true})
  console.log(output)
}finally{await browser.close()}
