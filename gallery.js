'use strict'
const $=id=>document.getElementById(id)
const {t,phrase,launch}=BookUI
const num=n=>String(n).padStart(2,'0')
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const ids=['gallery','trains','study','plans'].filter($)
const portable=document.body.hasAttribute('data-travel')
const stock=exhibit.pages
const catalogue=new Map(stock.map(e=>[e.id,e]))
const preferredSeats=new Map()
let audition,restTimer,playing
function stopHorn(){
  clearTimeout(playing)
  audition?.whistle?.release(true)
}
async function hear(e,button){
  stopHorn()
  clearTimeout(restTimer)
  try{
    audition??=new MinaseAudio.RoomSound()
    await audition.horn(e)
    if(!button.isConnected){stopHorn();return}
    button.classList.add('playing')
    const delay=Math.max(100,(audition.whistle.until-audition.ctx.currentTime)*1000+160)
    playing=setTimeout(()=>button.classList.remove('playing'),delay)
    restTimer=setTimeout(()=>audition.set(false).catch(()=>{}),delay+1600)
  }catch{
    button.textContent=t('請確認瀏覽器的音訊權限。','Check sound permissions.')
  }
}
addEventListener('pagehide',()=>{stopHorn();audition?.set(false).catch(()=>{})})
const pictures=new Map(exhibit.shots.map(e=>[e.id,e.name]))
const prints=[
  ['station','水瀨川的初夏','Early summer at Minasegawa',
  '前方的 383 系信濃號先走，另一頭的普通車還在等。幾秒後，木造站房、站前公車和後街的斜坡會從兩列車之間露出來。',
  'The Shinano pulls away first. Give the local a few seconds. The gap between trains opens onto a timber station, a waiting bus and the street climbing behind them.'],
  ['farewell','在月台盡頭等一等','One last wave',
  '紅領巾，黃外套，側背包。把鏡頭留在長月台這一端，看車頭的亮線滑過揮手的人偶。',
  'A red scarf, a yellow coat and a shoulder bag. Stay at this end of the long platform as the gleam on the nose catches up with the waving figure.'],
  ['platform','旅人和攝影師','The photographer',
  '水瀬川的站名牌後面還有一列車。近拍時把焦點留在車頭，讓鏡頭旁的道碴和遠處的瓦屋柔下來。',
  'There is a second train beyond the station sign. At close range the lens holds the front of the express in focus and lets the ballast and tiled roofs soften.'],
  ['opposite','隔著一股道','Across the tracks',
  '介面已收起。按下方連結，讓信濃號以換算時速 18 公里從眼前緩緩駛過。想上車時，按 Q 或 E 看左右窗。',
  'Watch the Shinano roll past at a scale 18 km/h with the controls out of sight. Press Q or E to take a seat on the left or right.','view=opposite&speed=18&clean'],
  ['street','站前的第二層街','Above the bus stop',
  '商店的屋脊跟著地勢往上。看公車後面的格子窗、蕎麥麵店的暖簾，還有從路口繞上去的坡道。',
  'Look beyond the bus for the latticework, the short curtains of the soba shop and the climb around the corner. The roofs step up the hillside.'],
  ['wagashi','和菓子店前的約定','Meet at the sweet shop',
  '等車時抬頭，可以看見退色的店招和二樓的窗框。店面轉過街角，另一側也留著櫥窗。',
  'While waiting for the bus, look up at the faded sign and the frames of the upstairs windows. A second display turns the corner.'],
  ['entrance','到站前還有幾級','Up the station steps',
  '沿著鋪面走進出簷的陰影，從簷下看售票小窗。站前的落差留給了階梯和排水溝。',
  'Follow the paving into the eaves’ shadow. Steps and a drain take up the change of level between the station square and the ticket window.'],
  ['gate','一張往山裡的車票','A ticket inland',
  '站舍的木框、牆面和驗票口都可以從另一側回看。拖曳環繞，找找屋簷下的售票處。',
  'Timber framing and the gate seen from track level. Turn back through the station to find the ticket office.'],
  ['crossing','等柵欄再度升起','At the crossing',
  '兩股道共用一次警報。前一列離開時，另一列若仍在接近，柵欄就會繼續放下。',
  'Both mains share one warning. The barriers stay down after one train clears if another is still approaching.'],
  ['switch','分岔的地方','The diverging road',
  '從這裡看 6 號道岔的尖軌、護軌和轍叉。在路線圖扳向側線，巡航的列車會在車擋前停穩折返。',
  'Look along the no. 6 turnout for the blades, check rails and frog. Route an approaching train onto the siding in Auto and it will stop and reverse at the buffer.'],
  ['valley','兩座橋之間','Between the bridges',
  '複線的上承式鋼梁橋橫過前景。山線高 76 mm，朱橋後面還有樹。淺灘把溪流分成兩股，又在橋墩前匯合。',
  'The paired deck girders cross the foreground. The red truss is 76 mm higher. Pale gravel divides the flow before the channels meet again at the piers.'],
  ['bridge','朱色桁架','Vermilion steel',
  '這座 248 mm 單線橋屬於山線 C。在遊戲點紅色構件，就能查品號、包裝和這個跨度的位置。',
  'The 248 mm single-track truss carries circuit C. Select its steelwork in the game for the catalogue number, pack size and location.'],
  ['creek','浮標沒有動','A patient angler',
  '兩塊灘地之間有一個橘色小點。從浮標沿著細線看回去，就能找到背著背包、站在卵石上的釣客。',
  'Look for a fleck of orange in the shallow channel. Follow the fine line back to a figure with a rucksack, balancing on the gravel.'],
  ['valley-ct273','來訪的蒸汽機車','A visiting steam train',
  '讓 CT273 來木曾走一趟。這是收藏家的交流運轉。從圖鑑可讀到這部台灣蒸汽機車的故事，也能按住 J 鳴笛。',
  'A collector’s excursion brings Taiwan’s CT273 to the Kiso Valley. Read the story in Trains and hold J to sound the whistle.','ride=CT273&view=follow'],
  ['tunnel','兩個洞口','Twin portals',
  '牆腳著色最深，蓋板上有細縫。按 M 打開聲音，從車廂裡聽輪軌聲在山洞裡改變。',
  'Look for the dark wash at the foot of the wall and the joints in the channel covers. Try M from a seat to hear the rails inside the tunnel.'],
  ['bend','彎道裡的振子車','Into the bend',
  '383 系進彎，車殼向內側傾斜，輪對仍沿著水平鋼軌走。這是依原廠機構說明估算的遊戲角度。',
  'As the 383 banks into the curve the wheelsets stay level. The game estimates the tilt angle from the truck headings.'],
  ['fields','山背的梯田','Over the ridge',
  '山的另一面有十八塊田、三座溫室和一條窄路。十塊田的秧苗間還看得到反光。',
  'Beyond the ridge are eighteen plots, three greenhouses and a lane. In ten fields you can still see reflections between the seedlings.'],
  ['produce','清晨的直賣所','The morning stall',
  '白棚底下擺著剛採下的蔬果。靠近一點，分辨籃裡的青椒、胡蘿蔔和高麗菜。',
  'Under the white canopy, look for green peppers, carrots and cabbages packed into shallow crates.'],
  ['heritage','曾經運送檜木的車','A memory of timber',
  '散步道旁的運材列車停在獨立展台上。林鐵紀念段按窄軌原型縮小，和旁邊的 9 mm 正線分開。',
  'A little logging train stands beside the path. Its short length of narrow-gauge track is a separate display beside the 9 mm running lines.'],
  ['night','最後一班車以前','Before the last train',
  '街燈和月台採用不同色溫。有人家的二樓還亮著，有些店已經熄燈。按 I 看看旅客和座椅怎麼浮現在窗後。',
  'The platform lights are cooler than the shopfronts. Only a few rooms upstairs are lit. Press I to see the passengers emerge behind the glass.'],
  ['window-left','向左看，林間步道','Left, towards the trees',
  '這是信濃號第 2 車。窗外的花帶後方有步道，轉過彎還會碰見另一列車。Q 和 E 隨行進方向換邊。',
  'From car 2 of the Shinano the path is just beyond the flowers. Q and E choose a side relative to the direction of travel.','view=window&side=left&car=2'],
  ['window-right','向右看，水瀨川站','Right, towards the platform',
  '同一節車廂的另一側。留意窗玻璃上的座椅倒影，進入隧道後會更明顯。可拖曳轉頭看沿線。',
  'The other side of the same car. Look for a seat reflected in the glass as the train enters the tunnel. Drag to turn your head.','view=window&side=right&car=2'],
  ['aisle','從座位走向走道','Out into the aisle',
  '信濃號第 2 車。轉過身，找找正在讀書的乘客。按住方向鍵走動，拖曳畫面環顧四周，按 0 回到座位。',
  'Car 2 of the Shinano. Turn to find a passenger reading. Hold a direction button to walk, drag to look around and press 0 to return to your seat.','ride=383&car=2&aisle'],
  ['observation','第一排的展望','The view from the front',
  '沿第 1 車的走道向前，一直走到玻璃隔間。越過駕駛座一旁，可以看到鐵軌伸向遠方的號誌機。',
  'Walk along car 1 to the glass partition. Beside the driver’s seat you can see the rails stretching towards the signals.','ride=383&car=1&aisle'],
  ['vestibule','兩扇窄窗','Two narrow windows',
  '313 系普通車的中央車門。走到兩排座位之間，轉向月台，看水瀨川的站名牌從門窗前掠過。',
  'The middle doors of the 313 local. Walk between the rows and turn towards the platform to see the Minasegawa sign pass the door windows.','ride=313&car=1&aisle'],
  ['high-window','從山線往下看','From the high line',
  '313 系雙節車開上朱橋。把它從圖鑑放到空線 C，按 T，再選右窗。低處的雙線橋離水面還有一段距離。',
  'A two-car 313 on the truss. Place the local on empty circuit C, engage Auto and choose the right window. The two mains are well below.','album=313'],
  ['cab','車頭的光','From the cab',
  '沿著架空線望向隧道出口。按 L 可以關掉頭尾燈，停車換向後頭燈和尾燈會對調。',
  'Follow the overhead wire towards daylight. L switches the running lights. Reverse at a stop and the head and tail lamps trade places.','view=cab'],
  ['all','一間模型室','The railway room',
  '5,000 × 2,500 mm 的桌框、支架和走道都在這一間裡。牆面隨相機位置剖開，往下拉近可以回到月台。',
  'The 5,000 × 2,500 mm table, stand and aisles share one room. Walls cut away as the camera passes outside. Zoom back to the platform.'],
  ['top','三個獨立環線','Three circuits',
  '俯視可以找到三個封閉環線、兩支留置線和站前的平交道。開路線圖能切換道岔和選擇列車。',
  'Trace the three loops, two sidings and the crossing on the station side. Open Routes to select a train or throw a turnout.'],
  ['power','桌緣下的控制器','Below the fascia',
  '三台調速器藏在長邊下方。操作遊戲的旋鈕或道岔，就能從這個角度看到立體控制器連動。',
  'Three controllers sit below the front edge. Watch the handles and switch levers as you use the on-screen controls.'],
  ['service','把山掀開','Lift the mountain',
  '兩塊山蓋保留各自的拆卸範圍。由這裡可以看到平日藏在山裡的三股道。切換到別的鏡位就會蓋回。',
  'The two lift-off sections expose all three hidden tracks. Change views to replace the mountain.'],
  ['catalogue-zh-TW','翻到 CT273','The CT273 page',
  '圖鑑的每一頁都可以試聽鳴笛，實際能坐的車廂會在車票上亮起來。按星號，把喜歡的車收到最愛。',
  'Preview the whistle, choose one of the available cars on the ticket and mark a favourite with the star.','album=CT273'],
  ['catalogue-en','同一頁，另一種語言','The same story in English',
  '切換語言，保留已經選的車、座位和運轉進度。車身塗裝上的文字維持原貌。',
  'Switch languages while keeping the train, the selected seat and the running state. The lettering on the model stays in place.','album=CT273'],
  ['parts-zh-TW','從朱橋查品號','From the bridge to the bill',
  '在模型室點中朱橋，右側配件圖鑑會定位到 C-040。切到全桌看安裝位置，或隱藏標記看模型原色。',
  'Here the truss was selected in the running scene. Its C-040 location appears in the parts panel. Select any row to highlight every use.','view=valley'],
  ['parts-en','同一座橋的英文清單','One selection, two languages',
  '保留同一個相機和選取位置，直接切至英文。匯出 CSV 也隨語言切換。下單前仍要核實實物和供貨。',
  'The camera and selection remain in place while labels and CSV fields switch to English. Check fit and stock before ordering.','view=valley']
]

const studies=[
  ['station','車站斜景','Opening','00-opening/U001.png','U001',
    '前後兩列車不應擋住整條街。先重做車窗、轉向架、道床和花帶，再讓街屋投下深淺不同的簷影，修低近景杉樹，從兩棵樹間留出車窗。',
    'Offset the two cabs so the street still reads. First came deeper windows, trucks, ballast and flowers. The later pass varied the eaves and opened a gap in the foreground cedars.'],
  ['platform','月台近景','Platform','02-station/O062.jpg','O062',
    '看站名牌下的陰影和車頭兩側的窗框。第一輪改車鼻、鋼軌頂緣與道碴，第二輪加車內人偶、排水孔和板縫沖刷痕。實拍用來觀察層次和質感，取景距離較遠。',
    'Study the shadow below the sign and the depth of the windscreen. The nose, rail heads and ballast came first, then seated passengers, weep holes and water staining. The reference looks down from farther away.'],
  ['valley','朱橋溪谷','Valley','03-valley/O078.jpg','O078',
    '實拍的淺灘和兩層橋梁分得很開。先降低水面亮度，補承座和紊流，再加岩石節理、溼線與交錯的石灘。兩個橋面都保持水平。',
    'The photograph separates the pale shoals and the two bridges. The first pass darkened the water and added bearings and wakes. The second added rock joints, a wet line and staggered bars. Both tracks stay level.'],
  ['street','商店街','Street','02-station/O062.jpg','O062',
    '站前要能看出路是怎麼爬上去的。先整理坡道、階梯和擋土牆，再從店面逐間改出格柵、菜單、展示櫃和退縮的入口。',
    'The climb behind the station should be legible. First connect the road, steps and retaining walls, then give the shops individual screens, menus, displays and recessed doors.'],
  ['night','夜間車站','Night','05-night/Y034.jpg','Y034',
    '一整排窗同樣亮時，眼睛會離開車頭。先讓站前的冷暖光分開，再熄掉部分二樓窗戶，讓玻璃後面的旅客和月台下的燈光浮出來。',
    'When every window shines equally, the cab loses priority. Separate the platform light from the warm shops, then darken selected rooms and reveal the passengers behind the glass.']
]
const articles=[
  ['minasegawa-parts.pdf','配件圖鑑與採購勾選表 · A5，88 頁','Parts guide and checklist · A5, 88 pp','PDF'],
  ['estimate-zh-TW.xlsx','備料、庫存與店家報價 · 繁中','Stock and quotes · 繁體中文','XLSX'],
  ['estimate-en.xlsx','備料、庫存與店家報價 · 英文','Stock and quotes · English','XLSX'],
  ['guide.html','操作與快速上車','Playing and boarding','GUIDE'],
  ['journey.html','水瀨川的一圈 · 有聲行車實錄','A lap of Minasegawa · with sound','01′36″'],
  ['minasegawa-01.zip','隨行包 · 遊戲、雙語圖鑑、圖面與用料','Travel pack · game, album, plans and bills','ZIP'],
  ['catalogue.html','全 53 頁車史與考證','All 53 stories and sources','ALBUM'],
  ['minasegawa-album.pdf','車輛圖鑑與車窗寫真 · A5，60 頁','Trains and window views · A5, 60 pp','PDF'],
  ['layout-A3.pdf','雙頁尺寸圖 · A3，1∶20','Dimensioned A3 drawings · 1∶20','PDF'],
  ['track-plan.svg','桌面與路線','Track plan','SVG'],
  ['access.svg','檢修與桌下配線','Access and wiring','SVG'],
  ['parts-zh-TW.csv','開場用料 · 繁體中文','Opening bill · 繁體中文','CSV'],
  ['parts-en.csv','開場用料 · 英文','Opening bill · English','CSV'],
  ['products.csv','商品、規格與供貨','Products and supply notes','CSV'],
  ['placements.csv','位置、方向與用量','Placements and allocations','CSV'],
  ['track-pieces.csv','逐段軌道接點','Track endpoints','CSV'],
  ['cables.csv','逐線長度','Cable lengths','CSV'],
  ['stock.csv','編組與車廂','Formation and car data','CSV'],
  ['research.html','考證與替代品','Research and substitutes','NOTES'],
  ['comparison.html','實拍、打光與兩輪改造','Photo studies and lighting','NOTES'],
  ['engineering.html','實物試裝前的檢核','Physical assumptions','NOTES'],
  ['validation.html','實機驗收與限制','Test results and limits','NOTES'],
  ['photos/captures.json','相機與在軌車輛紀錄','Capture settings','JSON'],
  ['audit.json','用料與路線摘要','Bill and route summary','JSON']
]
let page='gallery',pic=0,pageId=5,pass=0,study=0,phase=[0,2]
const clean=s=>s.normalize('NFKD').replace(/[\p{M}\p{P}\s]/gu,'').toLowerCase().replaceAll('台','臺')
function updateHref(){
  const value=page==='gallery'?prints[pic][0]:page==='trains'?pageId:page==='study'?studies[study][0]:''
  const hash=page+(value?'/'+value:'')
  try{history.replaceState(null,'','#'+hash)}catch{}
  for(const a of document.querySelectorAll('nav a')){
    const active=a.hash==='#'+page
    a.classList.toggle('active',active)
    if(active)a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  }
}
function fillFilm(){
  $('film').innerHTML=prints.map(([id,zh,en],i)=>'<button type="button" data-number="'+i+'" title="'+esc(t(zh,en))+'"><img src="prints/'+id+'.webp" alt="'+esc(t(zh,en))+'"><i>'+num(i+1)+'</i></button>').join('')
  for(const el of $('film').children)el.onclick=()=>photo(+el.dataset.number)
}
function photo(n){
  pic=(n+prints.length)%prints.length
  const [id,zh,en,text,caption,params]=prints[pic]
  $('pictureTitle').textContent=t(zh,en)
  $('caption').textContent=t(text,caption)
  $('hero').src=$('raw').href=$('openImage').href='photos/'+id+(portable?'.webp':'.png')
  $('hero').alt=t(zh,en)
  $('position').textContent=num(pic+1)+' / '+prints.length
  $('code').textContent='01 / '+num(pic+1)+'   '+(pictures.get(id)?phrase(pictures.get(id)):t(zh,en))
  $('go').href=launch(params||'view='+id)
  $('go').textContent=id==='high-window'||id.startsWith('catalogue')?t('打開圖鑑 ↗','Open Trains ↗'):t('進入模型室 ↗','Enter the room ↗')
  const strip=$('film')
  for(const [i,b] of [...strip.children].entries()){
    b.classList.toggle('active',pic===i)
    b.setAttribute('aria-pressed',String(pic===i))
  }
  const chosen=strip.children[pic]
  strip.scrollLeft=chosen.offsetLeft-strip.children[0].offsetLeft-(strip.clientWidth-chosen.clientWidth)/2
  updateHref()
}
$('prev').onclick=()=>photo(pic-1)
$('next').onclick=()=>photo(pic+1)
function find(){
  const q=clean($('query').value)
  return stock.filter(e=>!q||clean([e.stock,e.year,e.id,...[e.subtitle,e.title,e.formation].flatMap(BookUI.allText)].join(' ')).includes(q))
}
function list(){
  const choices=find()
  if(choices.length&&!choices.some(e=>e.id===pageId))pageId=choices[0].id
  $('rostercount').textContent=choices.length?t('圖鑑','INDEX')+' '+choices.length+' / '+stock.length:t('沒有符合的車輛，試試車名或年份。','No matching entries. Try a train name or year.')
  $('roster').innerHTML=choices.map(e=>'<button class="card" data-id="'+e.id+'">'+
    '<img alt="" loading="lazy" src="prints/n'+e.id+'.webp"><small>№ '+num(e.id)+'　/　'+esc(e.year)+'</small><b>'+esc(phrase(e.title))+'</b></button>').join('')
  for(const el of $('roster').children)el.onclick=()=>{
    pageId=+el.dataset.id
    story()
    $('trains').scrollIntoView({block:'start'})
  }
  document.querySelector('.show.train').hidden=!choices.length
  if(choices.length)story()
}
function story(){
  stopHorn()
  const e=catalogue.get(pageId)
  const title=phrase(e.title)
  const print='prints/n'+e.id+'.webp'
  const seat=preferredSeats.get(pageId)??e.seat
  const carName=n=>e.crew?t('乘務員座','Crew'):BookUI.car(n+1)
  $('vehicle').innerHTML='<a href="'+print+'" target="_blank" rel="noopener"><img src="'+print+'" alt="'+esc(title)+'"></a>'+
    '<figcaption><span>'+esc(e.stock)+'　/　'+BookUI.carCount(e.cars)+'</span><span>'+(e.estimated?'≈ ':'')+e.length+' mm</span></figcaption>'
  $('story').innerHTML='<div class="kicker">№ '+num(e.id)+'　/　'+esc(e.year)+'</div>'+
    '<h2>'+esc(title)+'</h2><h3>'+esc(phrase(e.subtitle))+'</h3>'+
    '<p>'+esc(phrase(e.story))+'</p>'+
    '<div class="source">'+e.sources.map((s,i)=>'<a href="'+esc(s)+'" target="_blank" rel="noopener noreferrer">'+t('來源','Source')+' '+(i+1)+' ↗</a>').join('　')+'</div>'+
    '<div class="seatrow"><label for="whichSeat">'+esc(phrase(e.formation))+'</label>'+
    '<select id="whichSeat" aria-label="'+t('選擇乘車位置','Boarding position')+'" '+(e.seats.length===1?'disabled':'')+'>'+
    e.seats.map(i=>'<option value="'+i+'" '+(i===seat?'selected':'')+'>'+carName(i)+'</option>').join('')+
    '</select></div><div class="windows" id="windows"></div>'+
    '<a id="aisle" class="playlink" href="">360° · '+t('車內漫遊','Explore the interior')+' ↗</a>'+
    '<div class="audition"><button id="soundSample" type="button" title="'+t('遊戲合成聲','Synthesised in the game')+'">'+
    '<svg viewBox="0 0 24 20" width="22" height="18" aria-hidden="true"><path d="M1 8v4m5-9v14M11 1v18m5-14v10m5-8v6" fill="none" stroke="currentColor" stroke-width="2"/></svg>'+
    t('試聽','Listen')+' · '+esc(phrase(e.tone))+'</button>'+
    '<a class="buy alt" href="'+esc(launch('album='+e.id))+'">'+t('選線放車 ↗','Place train ↗')+'</a></div>'
  $('soundSample').onclick=event=>hear(e,event.currentTarget)
  function renderSeat(n){
    $('aisle').href=launch('ride='+e.id+'&car='+(n+1)+'&aisle')
    $('windows').innerHTML=['left','right'].map((side,i)=>{
      const src='evidence/'+side+'/'+e.stock+'-'+(n+1)+'.webp'
      const url=launch('ride='+e.id+'&side='+side+'&car='+(n+1))
      return '<a class="buy seat" href="'+esc(url)+'"><img src="'+esc(src)+'" alt=""><span>'+
        (i?t('右窗上車','Board on the right'):t('左窗上車','Board on the left'))+' ↗</span></a>'
    }).join('')
  }
  renderSeat(seat)
  $('whichSeat').onchange=()=>{
    const selected=Number($('whichSeat').value)
    preferredSeats.set(pageId,selected)
    renderSeat(selected)
  }
  for(const b of $('roster').children){
    b.classList.toggle('active',+b.dataset.id===pageId)
    b.setAttribute('aria-pressed',String(+b.dataset.id===pageId))
  }
  updateHref()
}
$('query').oninput=list

function wipe(){
  let n=+$('cut').value
  $('before').style.clipPath='inset(0 '+(100-n)+'% 0 0)'
  $('bar').style.left=n+'%'
  $('bar').hidden=n===0||n===100
}
$('cut')?.addEventListener('input',wipe)
function choosePass(k){
  phase=k===0?[0,2]:k===1?[0,1]:[1,2]
  pass=k
  redraw()
}
function redraw(){
  const [id,zh,en,file,code,a,b]=studies[study]
  $('views').innerHTML=studies.map(([key,zh,en],i)=>'<button aria-pressed="'+(study===i)+'" class="'+(study===i?'active':'')+'">'+t(zh,en)+'</button>').join('')
  for(const [i,btn] of [...$('views').children].entries())btn.onclick=()=>{study=i;redraw()}
  const titles=[t('初版 ↔ 成品','First ↔ Final'),t('初版 ↔ 第一輪','First ↔ Pass 1'),t('第一輪 ↔ 第二輪','Pass 1 ↔ Pass 2')]
  $('steps').innerHTML=titles.map((title,i)=>'<button aria-pressed="'+(i===pass)+'" class="'+(i===pass?'active':'')+'">'+title+'</button>').join('')
  for(const [i,btn] of [...$('steps').children].entries())btn.onclick=()=>choosePass(i)
  const src='../reference/photos/'+file
  $('ref').href=$('reference').src=src
  $('reference').alt=code+' / '+t(zh,en)
  $('refname').innerHTML='<span>'+t('參考實拍','Reference')+'　'+code+'</span><a href="../reference/photos.csv">'+t('來源索引','Credits')+' ↗</a>'
  const url=k=>'evidence/r'+k+'/'+id+'.png'
  $('a').href=$('before').src=url(phase[0])
  $('b').href=$('after').src=url(phase[1])
  $('a').textContent='R'+phase[0]+' ↗'
  $('b').textContent='R'+phase[1]+' ↗'
  $('studyTitle').textContent=t(zh,en)
  $('finding').textContent=t(a,b)
  $('cut').value=50
  wipe();updateHref()
}
function plans(){
  const documents=portable?articles
    .map(([path,...labels])=>[path==='guide.html'?'Guide.html':path,...labels])
    .filter(([path])=>exhibit.documents.includes(path)):articles
  const links=[
    ['area=F4','查站前街區的配件','Explore the shops'],['area=A3','查朱橋周邊','See the bridge area'],
    ['area=F5&layer=bench','查桌下控制器','Find the controllers'],
    ['part=20-000','找 94 段直軌','Find 94 straights'],['guide&part=20-430','平面圖鑑','2D guide'],
    ['part=24-825','看桌下配線','Look under the table'],['part=FC183','查看植被分區','Explore foliage'],
    ['part=23-135','核對月台左右端','Check handed ramps'],
    ['part=24-410&sample=1','步道旁的草纖維','Grass by the footpath'],
    ['settings=clock&time=17:30&flow=60','夕陽到夜晚 · 60 倍','Sunset at 60×'],
    ['settings=depth&view=platform','月台景深','Platform focus'],
    ['settings=display','效能與幀數','Graphics and frame rate']
  ]
  $('papers').innerHTML='<h2>'+t('從桌上模型查配件','Find the parts on the layout')+'</h2><p>'+
    t('選一個品項，俯看安裝位置。採購頁可登記整包和散件，按「待購」勾選並列印清單。「有庫存」可匯出庫存檔帶到另一部裝置。手機和平板請橫放。','Choose a part to see where it goes. Record full packs and eligible loose stock in Buy. Use To buy to select and print a list or Owned to transfer your counts. Turn phones and tablets sideways.')+'</p>'+
    '<div class="workLinks">'+links.map(([q,zh,en])=>'<a href="'+esc(launch(q))+'">'+t(zh,en)+' ↗</a>').join('')+'</div><p>'+
    t('第 01 間有三條環線、兩支側線。開場清單依在軌的 383 系和 313 系計算。桌架、配線、改造車和材料用量仍需試裝或丈量。供貨資訊有查核日期，購買前請再確認。','Three circuits and two sidings. The initial bill covers the 383 and 313. Benchwork, wiring, conversions and material estimates need a physical trial. Check stock again before ordering.')+'</p>'+
    documents.map(([path,zh,en,kind])=>'<a href="'+path+'" class="doc"><span>'+t(zh,en)+'</span><small>'+kind+' ↗</small></a>').join('')
  updateHref()
}
function show(){
  stopHorn()
  const [key,arg]=location.hash.slice(1).split('/')
  page=ids.includes(key)?key:'gallery'
  for(const name of ids)$(name).hidden=name!==page
  if(page==='gallery'){
    const i=prints.findIndex(e=>e[0]===arg)
    fillFilm()
    photo(i===-1?pic:i)
  }else if(page==='trains'){
    if(catalogue.has(+arg))pageId=+arg
    list()
  }else if(page==='study'){
    const i=studies.findIndex(e=>e[0]===arg)
    if(i>=0)study=i
    redraw()
  }else plans()
}
function locale(){
  document.querySelector('a.cta').href=launch()
  document.title=t('水瀨川的初夏','Minasegawa in early summer')+' · 01'
  show()
}
for(const a of document.querySelectorAll('header a[href^="#"]'))a.onclick=event=>{
  event.preventDefault()
  try{
    history.pushState(null,'',a.hash)
    show()
  }catch{location.hash=a.hash}
  window.scrollTo(0,0)
}
addEventListener('popstate',show)
addEventListener('hashchange',show)
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
  const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0
  if(page==='gallery'&&d){e.preventDefault();photo(pic+d)}
  if(page==='trains'&&d){
    const list=find()
    if(!list.length)return
    pageId=list[(list.findIndex(e=>e.id===pageId)+list.length+d)%list.length].id
    story()
  }
  if(page==='study'&&['0','1','2'].includes(e.key)){
    const n=Number(e.key)
    if(n===1)choosePass(1)
    else choosePass(0)
    $('cut').value=n===0?100:0
    wipe()
  }
})
BookUI.bind(locale)
