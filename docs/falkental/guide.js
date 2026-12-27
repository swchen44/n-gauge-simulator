// Plain local script. No remote imports or fetch requests are needed when the guide opens from a ZIP.
'use strict'
const byId=id=>document.getElementById(id)
const search=new URLSearchParams(location.search)
let english=search.get('lang')==='en',route='*',selected=0,current=-1,deck=[],position=0
const say=(zh,en)=>english?en:zh
const path=name=>'images/'+name+'.webp'
const local=() => say('zh-TW','en')
const game=query=>'../../dist/index.html?room=02&'+query+'&lang='+local()
const image=(id,caption)=>`<img src="${path(id)}" alt="${caption}" loading="lazy" decoding="async">`
const tag=(label,kind)=>`<small>${kind}</small><strong>${label}</strong>`
const textNodes=Array.from(document.querySelectorAll('[data-en]'),e=>[e,e.textContent])
const pictures=Array.from(document.querySelectorAll('[data-alt]'),e=>[e,e.alt])
const playLinks=Array.from(document.querySelectorAll('[data-game]'),e=>[e,e.getAttribute('href')])
const routes=[
 ['*','全部','All','#153e37'],['A','螺旋登山線','Helix line','#993922'],['B','鐘堡高線','Castle line','#825817'],
 ['C','山谷外線','Outer valley','#225b7a'],['D','山谷內線','Inner valley','#276745']
]
const trips=[
 ['ascent','A','644','跟車爬上西嶺','Climb the western slope'],
 ['viaduct','B','30 + 644','雙層橋交會','Two trains, two levels'],
 ['heidi','C','11','海蒂號出發','Heidi pulls away'],
 ['allegra','D','3506','駕駛 3506 回鷹谷','Drive No. 3506 to Falkental'],
 ['trestle','A','644','駛過木棧橋','Across the trestle'],
 ['waterfall','A','644','窗邊看瀑布','A window by the falls'],
 ['portal','D','3506 + 11','雙洞口會車','At the twin portals'],
 ['tunnel','A','644','車頭看隧道','Into the tunnel'],
 ['driver','A','644','陪 644 號司機過橋','Beside the driver of No. 644'],
 ['summit','B','30','黃電車上山','Yellow train to the summit'],
 ['bernina','B','30','與 30 號一起穿越鐘堡山','Through the mountain on No. 30'],
 ['ravine','C','11 + 3506','溪谷雙橋','Over the ravine'],
 ['gallery','A','644','山腹月台進站','A station inside the mountain'],
 ['arcade','A','644','岩廊窗前的快車','An express behind the arches'],
 ['snowline','A','644','坐看五窗雪峰','Snow peaks from your seat'],
 ['meeting','D','3506 + 11','鷹谷站會車','A meeting at Falkental'],
 ['crocodile','C','415','鱷魚號過水磨坊','Crocodile by the mill']
]
const photos=[
 ['all','山線全景','The Alpine room'],['aisle','桌邊遠眺','End of the table'],['valley','四列車的早晨','A morning with four trains'],
 ['station','鷹谷站','Falkental station'],['platform','山谷月台','Valley platforms'],['porter','行李員的早班','The porter’s morning shift'],
 ['street','車站老街','Bahnhofplatz'],['square','老城早市','Market square'],['cheese','山地乳酪攤','Alpine cheese stall'],
 ['ibex','北山羊石泉','Ibex fountain'],['castle','鐘堡山巔','Castle summit'],['wheel','老磨坊水輪','The mill wheel'],
 ['controls','桌下控制盤','Controllers under the layout'],['service','拆開山體','Inside the mountain'],['top','俯瞰全圖','Overhead'],
 ['night','山村夜燈','Lights after dark'],['lamps','暮色中的會車','Blue hour at the station','journey=meeting&time=twilight'],
 ['terraces','三層山線','Three levels in the Alps']
]
const studies=[
 ['room','抽屜底下的光','Under the drawers','參考桌面正面與側面實拍，先調整層板、拉手和陰影，再退後半步，讓桌緣曲線、腳座和地板的距離看得出來。','The front and end views of the home layout helped set the framing. The second pass adds the drawer hardware and contact shadows. Stepping back reveals the clearance under the curved apron.'],
 ['yellow','看得出是哪一輛的車頭','Identifying No. 30','比對 30 號的照片與模型側視圖，重做三扇前窗、中央通道門、燈框、車側百葉與單座菱形集電弓，再靠近檢查木椅與司機。','The photographs and scale side view of No. 30 guided the rebuild of the three front windows, gangway door, lamps, louvres and single diamond pantograph. The last shot checks the driver and wooden seats.'],
 ['cart','月台上的一車行李','The porter’s load','參考 N3088 行李組。先分開皮箱、圓頂旅行箱和提袋，再讓手掌握住自製車把，補上輪框、鎖扣與行李標。','The N3088 set suggested different shapes for the cases, bags and domed trunks. The second study brings the hands to the handle and adds rims, clasps and labels to the model.']
]
function listTrips(){
  for(const el of byId('routes').children)el.setAttribute('aria-pressed',String(el.dataset.route===route))
  byId('trips').innerHTML=trips.filter(([,line])=>route==='*'||line===route).map(([id,line,number,zh,en])=>{
    const [,a,b,color]=routes.find(([key])=>key===line)
    return `<a class="tile" style="--route:${color}" href="${game('journey='+id)}">${image(id,'')}<i>${line}</i><div>${tag(say(zh,en),say(a,b)+'　/　'+number)}</div></a>`
  }).join('')
}
function preview(){
  const [key,zh,en,entry]=photos[selected],caption=say(zh,en)
  const el=byId('photo')
  el.src=path(key)
  el.alt=caption
  byId('zoom').setAttribute('aria-label',say('放大','Enlarge')+' '+caption)
  byId('caption').textContent=caption
  byId('frame').textContent=String(selected+1).padStart(2,'0')+'　/　'+photos.length
  byId('visit').href=game(entry||'view='+key)
  Array.from(byId('contact').children).forEach((b,i)=>b.setAttribute('aria-current',String(i===selected)))
}
const d=byId('proof')
function proof(set,index=0){
  deck=set
  position=(index+deck.length)%deck.length
  const [k,zh,en]=deck[position],photo=d.querySelector('img')
  photo.src=path(k)
  photo.alt=say(zh,en)
  d.querySelector('span').textContent=photo.alt
  byId('prev').hidden=byId('next').hidden=deck.length===1
  if(!d.open)d.showModal()
}
byId('prev').onclick=()=>proof(deck,position-1)
byId('next').onclick=()=>proof(deck,position+1)
byId('close').onclick=()=>d.close()
d.onclick=e=>{if(e.target===d)d.close()}
d.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();proof(deck,position+(e.key==='ArrowLeft'?-1:1))}
}
byId('zoom').onclick=()=>proof(photos,selected)
byId('part-zoom').onclick=()=>proof([['bridge-'+local(),'從鐵橋查配件','Tracing the iron bridge']])
byId('contact').onclick=e=>{
  const btn=e.target.closest('button')
  if(btn){selected=Number(btn.dataset.i);preview()}
}
byId('routes').onclick=e=>{
  if(e.target.dataset.route){route=e.target.dataset.route;listTrips()}
}
const {fleet,platforms,margin}=window.falkentalFleet
const measure=byId('length')
let chosenLine='C',chosenTrain=3,storyPage=0
const words=pair=>pair[english?1:0]
function measureTrains(){
  const mm=measure.valueAsNumber
  const valid=Number.isFinite(mm)&&measure.validity.valid
  measure.setAttribute('aria-invalid',String(!valid))
  const width=Math.max(...fleet.map(t=>t.length),valid?mm:0)
  const compare=t=>{
    if(!valid)return ['unknown','—']
    const difference=Math.round((mm-t.length)*10)/10
    if(difference<0)return ['over',say(`超出 ${-difference} mm`,`${-difference} mm over`)]
    if(difference<margin)return ['close',say(`餘 ${difference} mm，未達 ${margin} mm`,`${difference} mm spare, below ${margin} mm`)]
    return ['stop',say(`可停靠，餘 ${difference} mm`,`Stop · ${difference} mm spare`)]
  }
  const count=fleet.filter(t=>compare(t)[0]==='stop').length
  byId('length-help').textContent=valid?say(`${count} 組符合遊戲停靠長度`,`${count} of ${fleet.length} can stop in the game`):
    say('請輸入 1 至 99,999 mm，最多一位小數','Use 1–99,999 mm with up to one decimal')
  for(const el of byId('platforms').children)el.setAttribute('aria-pressed',String(chosenLine===el.dataset.track))
  byId('lineup').innerHTML=fleet.map((t,i)=>{
    const [fit,status]=compare(t)
    const cars=t.cars.map(c=>`<i style="width:${100*c.length/width}%;background:${c.colour}"></i>`).join('')
    return `<button data-train="${i}" data-fit="${fit}" aria-pressed="${chosenTrain===i}" aria-controls="roster">
      <span class="train-name"><b>${words(t.title)}</b> <span>≈ ${t.length} mm</span></span><strong>${status}</strong>
      <span aria-hidden="true" class="length-scale">${valid?`<span style="width:${100*mm/width}%"></span>`:''}${cars}</span></button>`
  }).join('')
}
function showTrain(){
  const t=fleet[chosenTrain],entry=t.stories[storyPage]
  const other=t.stories.length>1?t.stories[1-storyPage]:null
  const url=t.source?`<a href="${t.source}" rel="noopener">${t.ref} ↗</a>`:say('自製編組','Custom build')
  const refs=[...new Set(entry.sources)].filter(u=>u!==t.source).map(u=>
    `<a href="${u}" rel="noopener">${new URL(u).hostname.replace(/^www\./,'')} ↗</a>`).join('')
  const photo=entry.id===55?'snowline':t.journey
  const ride=game(entry.id===55?'ride=55':'journey='+t.journey)
  byId('roster').innerHTML=`<a href="${ride}">${image(photo,words(entry.title))}</a>
    <div><span class="eyebrow">N° ${entry.id}　/　${words(entry.title)}</span><h3>${words(entry.subtitle)}</h3>
    <p>${words(entry.story)}</p>
    <div class="train-links">
      <a class="go" href="${ride}">${say('試乘','Ride')} ${entry.id===55?entry.year:t.no}　→</a>
      <a href="${game('album='+entry.id)}">${say('遊戲圖鑑','In-game album')} ↗</a>
      ${other?`<button id="next-car">${words(other.title)} →</button>`:''}
    </div>
    <div class="model-ref"><b>${url}　·　${t.cars.length} ${say('輛','cars')}　·　≈ ${t.length} mm</b>
    <span>${t.cars.map(c=>c.code).join(' · ')}</span>
    <span>${words(t.note)}</span>
    <details><summary>${say('車史來源','History sources')}</summary><div class="references">${refs}</div></details>
    <a href="#lineup" class="back-trains">↑　${say('比較其他列車','Compare the other trains')}</a></div></div>`
}
function drawFleet(){
  byId('platforms').innerHTML=platforms.map(t=>`<button data-track="${t.id}" title="${words(t.name)}">${t.id}　${t.mm} mm</button>`).join('')
  byId('cut-cars').href='trains-'+local()+'.pdf'
  measureTrains()
  showTrain()
}
byId('platforms').onclick=e=>{
  const track=platforms.find(t=>t.id===e.target.dataset.track)
  if(!track)return
  chosenLine=track.id
  measure.value=track.mm
  measureTrains()
}
measure.oninput=()=>{chosenLine='';measureTrains()}
byId('lineup').onclick=e=>{
  const key=e.target.closest('[data-train]')
  if(!key)return
  chosenTrain=Number(key.dataset.train)
  storyPage=0
  for(const row of byId('lineup').children)row.setAttribute('aria-pressed',String(row===key))
  showTrain()
  if(matchMedia('(max-width: 860px)').matches)byId('roster').scrollIntoView({block:'start'})
}
byId('roster').onclick=e=>{
  if(!e.target.closest('#next-car'))return
  storyPage=1-storyPage
  showTrain()
  byId('next-car').focus({preventScroll:true})
}
function parts(){
  byId('part-photo').src=path('bridge-'+local())
  byId('examples').innerHTML=[
    ['Span-Falkenschlucht','鐵拱橋','Steel arch bridge','A 線的自製橋，查墩座與兩端高度','Check the abutments and end heights on line A'],
    ['BT-S5-07','塔爾溪第 7 排架','Talbach bent 07','看木條編號與 1∶1 圖','See the timbers on the full-size pattern'],
    ['L-A17','登山線第 17 段路基','Helix roadbed 17','找出 4 mm 夾板與支撐位置','Find the 4 mm plywood and its supports'],
    ['Cart-F3','月台行李組','Platform luggage','分清 N3088 與自製行李車','Separate N3088 from the handmade cart']
  ].map(([id,a,b,c,f])=>`<a href="${game('guide&part='+id)}">${say(a,b)}<small>${say(c,f)}</small></a>`).join('')
  const suffix=local()
  byId('documents').innerHTML=[
    ['parts-A5.pdf','PDF　/　124 × A5','隨身配件圖鑑','Illustrated parts guide'],
    ['layout-A3.pdf','PDF　/　8 × A3','附尺寸配置圖','Dimensioned track atlas'],
    ['estimate-'+suffix+'.xlsx','XLSX　/　113','庫存與估價試算','Stock and estimate'],
    ['parts-'+suffix+'.csv','CSV　/　113','開場零件表','Opening parts list'],
    ['bents-'+suffix+'.pdf','PDF　/　51 × A4','排架紙樣','Timber bent patterns'],
    ['roadbeds-'+suffix+'.svg','SVG　/　1∶1','路基排版','Plywood cutting layout'],
    ['track-plan.svg','SVG　/　A – D','四線軌道圖','Four circuits'],
    ['shopping-'+suffix+'.csv','CSV　/　65','採購清單','Shopping list'],
    ['placements.csv','CSV　/　11 370','用料位置','Material allocations']
  ].map(([file,type,a,b])=>`<a class="doc" href="${file}">${tag(say(a,b),type)}</a>`).join('')
  byId('ledger').innerHTML=[
    ['atlas.html','瀏覽配置圖','View the atlas'],['cuts','軌道裁切','Rail cuts'],
    ['roadbeds','路基','Roadbed'],['risers','支架','Risers'],['trestles','棧橋木料','Trestle timbers'],
    ['piers','墩座','Pier seats'],['feeds.csv','供電','Feeders'],
    ['spans.csv','橋面','Decks'],['portals.csv','洞口','Portals'],...['122','MBT08','81203','250-01-25'].map(k=>['stock-'+k,k,k])
  ].map(([key,a,b])=>`<a href="${key.includes('.')?key:key+'-'+suffix+'.csv'}">${say(a,b)} ↓</a>`).join('')
}
function showStudies(){
  const stage=[['初版','First model'],['細修一','Second study'],['細修二','Third study']]
  byId('studies').innerHTML=studies.map(([id,a,b,c,f],j)=>`<article class="study"><h3>${say(a,b)}</h3><p>${say(c,f)}</p>
    <div class="grid">${stage.map(([m,n],i)=>`<button data-study="${j}" data-step="${i}">${image(id+'-'+i,'')}<small>${say(m,n)}</small></button>`).join('')}</div></article>`).join('')
  byId('studies').onclick=e=>{
    const node=e.target.closest('button')
    if(!node)return
    const [id,a,b]=studies[+node.dataset.study]
    proof(stage.map(([m,n],i)=>[id+'-'+i,a+' · '+m,b+' · '+n]),Number(node.dataset.step))
  }
}
function instructions(){
  byId('controls').innerHTML=[
    ['駕駛與換向','Drive and reverse','F 跟車，C 車頭，Shift + C 進駕駛台。T 自動行駛，停車再按 R 換向，P 暫停，H 隱藏介面。','F follows the train. C puts you at the front. Shift + C opens the cab desk. T sets cruise. Stop before pressing R to reverse. P pauses, H hides the controls.'],
    ['從座位看出去','From your seat','按 V 到窗邊，Q、E 看左右，G 開走動面板。拖曳可連續轉頭，W A S D 平移，滾輪拉近，0 回座。','Press V at the window, Q or E for either side and G for movement. Drag to turn repeatedly, use W A S D to walk, scroll to zoom and press 0 to return.'],
    ['聲音和燈光','Sound and light','先點喇叭圖示開啟聲音，再按住 J 鳴笛。L 控制頭尾燈，I 控制車內燈。時鐘可固定或選 1、60、120、240、360 倍。','Enable audio with the speaker button, then hold J for the horn. L controls the head and tail lamps, I the interior. Fix the clock or run it at 1, 60, 120, 240 or 360×.'],
    ['橫向遊玩','Use landscape','手機和平板請橫放。點 360°，用單指轉頭，雙指平移或縮放。從設定調整效能和各鏡位的景深。','Turn a phone or tablet sideways. Tap 360°, drag with one finger to turn and use two fingers to pan or zoom. Settings controls performance and depth of field for each view.']
  ].map(([a,b,c,f])=>`<p><b>${say(a,b)}</b>${say(c,f)}</p>`).join('')
}
const video=document.querySelector('video')
function chapters(){
  current=-1
  byId('chapters').innerHTML=window.falkentalFilm.map(([at,query,a,b],i)=>{
    const stamp=String(Math.floor(at/60)).padStart(2,'0')+':'+String(at%60).padStart(2,'0')
    return `<div><button data-clip="${i}"><small>${stamp}</small>${say(a,b)}</button><a href="${game(query)}" aria-label="${say('進入','Play')} ${say(a,b)}">→</a></div>`
  }).join('')
  byId('chapters').onclick=e=>{
    const b=e.target.closest('button')
    if(b){video.currentTime=window.falkentalFilm[+b.dataset.clip][0];video.play().catch(()=>video.focus())}
  }
  updateFilm()
}
function updateFilm(){
  const k=window.falkentalFilm.filter(([at])=>video.currentTime>=at).length-1
  if(k===current)return
  Array.from(byId('chapters').children).forEach((b,i)=>b.setAttribute('aria-current',String(i===k)))
  current=k
}
video.ontimeupdate=updateFilm
function render(){
  document.documentElement.lang=say('zh-Hant','en')
  document.title=say('02　鷹谷・鐘堡山線　|　Falkental','Falkental · The castle line　|　02')
  byId('lang').textContent=say('English','繁體中文')
  byId('lang').lang=say('en','zh-Hant')
  textNodes.forEach(([el,zh])=>el.textContent=say(zh,el.dataset.en))
  pictures.forEach(([el,zh])=>el.alt=say(zh,el.dataset.alt))
  playLinks.forEach(([a,url])=>a.href=url+'&lang='+local())
  byId('routes').innerHTML=routes.map(([key,a,b,color])=>`<button style="--route:${color}" data-route="${key}">${key==='*'?'':key+'　'}${say(a,b)}</button>`).join('')
  byId('contact').innerHTML=photos.map(([key,a,b],i)=>`<button data-i="${i}" title="${say(a,b)}">${image(key,say(a,b))}</button>`).join('')
  listTrips()
  drawFleet()
  preview()
  parts()
  instructions()
  showStudies()
  chapters()
}
byId('lang').onclick=()=>{
  english=!english
  const url=new URL(location.href)
  url.searchParams.set('lang',local())
  try{history.replaceState(null,'',url)}catch{ /* Local viewers can disallow file URL changes. */ }
  render()
}
render()
