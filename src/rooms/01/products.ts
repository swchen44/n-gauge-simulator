import { visitorProducts } from './vehicleParts.ts'
import type { Product,Category,Supply,Unit } from '../../core/types.ts'
import type { Bilingual } from '../../core/geometry.ts'

// Internal keys such as "water" are never presented as manufacturer's SKUs.
// A blank number denotes generic stock sold by dimensions. No prices are used.
const date='2026-12-20'
const K='https://unitrack.katomodels.com/products/'
const straight=K+'line_single/straight_line',curve=K+'line_single/curve_line'
const bridge=K+'line_single/iron_bridge',accessory=K+'line_single/accessory'
const local=K+'station_yard/local_station_home'
const power=K+'control_equipment'
const platforms='https://www.katomodels.com/product/n/platform'
const kanban='https://www.katomodels.com/product/n/kanban_bldg'
const trees='https://www.katomodels.com/product/p/landscape_tree2'
const figures='https://www.katomodels.com/product/n/doll_jyomuin_jyokyaku'
const pole='https://www.katomodels.com/product/n/diotown_detail_parts'
const ws='https://woodlandscenics.woodlandscenics.com/show/item/'
const gm='https://www.greenmax.co.jp/gm-product/'
const tt='https://diocolle.tomytec.co.jp/product/detail.html?jan='
const shop=(n:string)=>'https://www.e-katomodels2.com/shop/g/g'+n+'/'
const list:Product[]=[]
type Extra=Partial<Product>
const none:Bilingual=['','']
const unit=(n:number):Bilingual=>[n+' 件',n===1?'1 piece':n+' pieces']
function add(cat:Category,sku:string,ja:string,zh:string,en:string,size:string,
  pack:number,source:string,options:Extra={}){
  const o=shop(sku)
  const result:Product={sku,cat,ja,title:[zh,en],maker:'KATO',size,pack,source:source||o,
    outlet:o,region:'JP',checked:date,contents:unit(pack),availability:'order',note:none,unit:'piece',...options}
  // Discrete, interchangeable track sections and homogeneous bulk supplies
  // can be counted after opening a pack. Never pool different colour pots,
  // trains, or offcuts whose available dimensions have not been measured.
  if((cat==='rails'&&sku.startsWith('20-')&&pack>1)||result.unit==='g'||result.unit==='ml'&&sku!=='flowers')result.loose=true
  list.push(result)
  return result
}
function green(n:string,outlet:string,unit:Unit='piece'):Extra {
  return {maker:'GREENMAX',outlet,unit,availability:'order'}
}
function tomy(code:string,outlet:string,status:Supply='order'):Extra{
  return {maker:'TOMYTEC',outlet,availability:status,number:code}
}
function woodland(number:string,outlet:string):Extra{
  return {maker:'Woodland Scenics',outlet,region:'US',number,unit:'ml',estimated:true}
}

for(const [n,l] of [['20-000',248],['20-010',186],['20-020',124],['20-040',62]] as const){
  add('rails',n,'直線線路 '+l+'mm (4本入)',l+' mm 直軌',l+' mm straight','S'+l+' · '+l+' mm',4,straight,{
    contents:['直軌 4 段','4 straights'],
    note:l===62?['含 6 段供電區直軌，搭配 24-818 接頭。','Includes six plain feeder sites using 24-818 joiners.']:none
  })
}
for(const [n,r,a] of [['20-120',315,45],['20-121',315,15],['20-140',381,30],['20-150',718,15]] as const){
  add('rails',n,'曲線線路 R'+r+'−'+a+'° (4本入)','R'+r+' 彎軌・'+a+'°','R'+r+' curve · '+a+'°',
    'R'+r+' mm × '+a+'°',4,curve,{contents:['彎軌 4 段','4 curves'],
      note:r===718?['與 6 號道岔的分歧弧反向相接，回到平行方向。','The reverse arc restores the tangent after a No. 6 turnout.']:none})
}
add('rails','20-026','リレーラー線路 124mm (2本入)','平交道用復軌直線','Rerailer at crossing','S124 · 124 mm',2,straight,{
  contents:['復軌直線 2 段','2 rerailers'],
  note:['雙線軌心距 66 mm，中間道路另裁，警報機另計。','Cut a road insert for the 66 mm pitch. Warning posts are separate.']
})
add('rails','20-046','車止め線路A 62mm (2本入)','A 型止衝擋軌','Type A buffer track','62 mm · ≈ 95 mm',2,K+'line_single/car_stop',{
  contents:['附混凝土車擋的直軌 2 段','2 straights with concrete stops'],
  note:['標稱軌長 62 mm。原廠以 45 mm 直軌加 C 型車擋比較全長，底座另留約 33 mm。停車點再退 55 mm。','Nominal rail length 62 mm. KATO compares the footprint to S45 plus a Type C stop, so reserve about 33 mm extra. Trains stop another 55 mm short.'],estimated:true
})
add('turnouts','20-202','電動ポイント6番（左）','6 號電動左開道岔','No. 6 left electric turnout','186 mm · R718 × 15°',1,K+'line_single/branch_cross',{
  contents:['道岔與內藏轉轍機 1 組','1 turnout with integral motor'],
  note:['採選擇式供電。兩條行駛路徑共用 1 組道岔，反向曲線另計。','Power routing. Both paths share one turnout. The return curve is separate.']
})
add('bridge','20-430','単線トラス鉄橋 朱','朱紅單線桁架橋','Vermilion single-track truss','248 mm',1,bridge,{
  contents:['含軌道的桁架橋 1 座','1 bridge with track'],note:[
    'C 線獨立供電。兩端各留 124 mm 直線。橋台自製，內寬及弓網間隙須試裝。',
    'Independent circuit C with 124 mm of tangent at both ends. Custom abutments. Test the inner width and collector gap.']
})
add('bridge','20-461','単線デッキガーダー鉄橋 緑 124mm','綠色單線上承式鋼梁橋','Green deck girder','124 mm',1,bridge,{
  contents:['含軌鋼梁橋 1 座、單側接頭 2 個','1 track span and 2 single-sided joiners'],
  note:['A、B 線各兩跨，每線一座中央橋墩。橋墩和兩端橋台用塑膠板製作。','Two spans on each main with a central pier per line. Cut styrene piers and abutments.']
})
for(const [n,count,ja,zh,en] of [
  ['23-058-1',12,'単線ラーメン架線柱','單線鋼架式電車線桿','Lattice catenary mast'],
  ['23-059-1',16,'単線架線柱','單線混凝土電車線桿','Concrete catenary mast']] as const){
  add('rails',n,ja,zh,en,'N · ≈ 59 mm',count,'',{
    components:[{id:'long',pack:count/2,title:['長支臂','Long arm']},{id:'short',pack:count/2,title:['短支臂','Short arm']}],
      contents:count===12?['長短各 6 根，附地面和鐵橋底座','6 long, 6 short, ground and bridge bases']:['長短各 8 根，地面底座 16 個','8 long, 8 short, 16 ground bases'],
    estimated:true,note:['曲線處依圖面外移柱位，月台鑽孔。用 0.5 mm 板延長支臂和底座，寬合計 12 mm、另留 5 mm 搭接。高度為估值，須試裝。','Set posts back on bends. Drill sockets in the platform. Splice bases and brackets with 0.5 mm strips, 12 mm total width plus a 5 mm lap. Height estimated. Trial-fit.']
  })
}
add('power','22-018BK','パワーパックスタンダードSX (ACアダプター別売)','Standard SX 調速器','Standard SX power pack','1.2 A · ≈ 138 × 125 × 74 mm',1,'https://www.katomodels.com/product/p/powerpack_sx_bk',{
  estimated:true,
  contents:['調速器 1 台，變壓器另購','1 controller, AC adapter separate'],
  note:['行車輸出 1.2 A，各獨立迴路一列動力編組。實測電流含照明、確認 PWM 相容性和機殼尺寸後再裝。自動巡航與連鎖由遊戲模擬。','Traction output 1.2 A. One powered consist per district. Measure draw with lights, check PWM suitability and confirm the housing before fitting. Cruise and interlocking are simulated.']
})
add('power','22-082','N用ACアダプター','N 規電源供應器','N scale AC adapter','DC 13.5 V · 2.2 A · ≈ 51 × 85 × 34 mm',1,'https://www.katomodels.com/product/p/ac_adapter',{
  estimated:true,
  note:['使用前核對銘牌輸入與當地市電規格。','Check the input rating on the actual adapter against the local supply.']
})
add('power','24-840BK','ポイントスイッチ','道岔切換器','Turnout switch','UNITRACK · ≈ 23 × 116 × 71 mm',1,power,{
  estimated:true,
  note:['每個 20-202 各配 1 個切換器。','One switch for each 20-202.']
})
add('power','24-818','ターミナルユニジョイナー 90cm','供電接頭組','Terminal UniJoiner','900 mm',1,accessory,{
  unit:'set',contents:['雙軌供電線 1 組，附拆卸工具','1 feeder pair with removal tool'],note:[
    '取代一般接頭。每圈兩處同極性接同一台 SX。取代 20-041 的方案保留原有 62 mm 直線長度。',
    'Replace ordinary joiners. Two same-polarity feeds from one SX per loop. The 20-041 alternative retains the 62 mm geometry.']
})
add('power','24-833','3分岐コネクター（30cm）','三路分接線','Three-way extension','300 mm',1,accessory,{
  contents:['三路分接線 1 組','1 three-way splitter'],note:['取代缺貨的 24-827。每圈用兩個出口，空一個。','Replaces unavailable 24-827. Use two of three outlets on each circuit.']
})
for(const [n,ja,zh,en] of [['24-825','延長コードDC用','直流供電延長線','DC extension'],['24-841','ポイント延長コード','道岔延長線','Turnout extension']]){
  add('power',n,ja+' 90cm',zh,en,'900 mm',1,accessory,{
    estimated:true,note:n==='24-825'?['各支路繞檢修口走線，加 10% 餘裕，扣除接頭 900 mm 後逐路向上取整。','Take each cable route around the hatches, add 10%, subtract its 900 mm lead and round each run up.']:['預留 10% 餘裕。轉轍機自帶線長未確認，實際量測後可扣除。','Add 10% slack. Credit the motor lead once its usable length is measured.']
  })
}
add('station','23-241','ローカル線の小形駅舎','地方線小型木造站房','Rural timber station','124 × 97.3 mm · 186 mm',1,local,{
  contents:['站房含底座 1 座、31 mm 月台端 2 個','1 station with base, 2 × 31 mm ends'],
  note:['含 124 mm 本體及兩端。按原廠俯視圖估入口偏移約 23 mm，前階配合街面墊高。補作售票室與家具另估白板 16.5、透明板 2.4 cm²。','Includes the 124 mm base and both ends. Entry offset ≈ 23 mm from the drawing. Shim steps to meet the square. Allow 16.5 cm² of white and 2.4 cm² of clear sheet for the ticket office and furniture.']
})
add('station','23-133','ローカル線の対向式ホーム（2本入）','地方線側式月台','Rural side platform','124 × 27.5 mm',2,local,{
  contents:['月台 2 段，含配件與貼紙','2 platforms with details and stickers'],
  note:['水瀨川與杉峠兩站合併採購。估計寬度依對應端部。','Pool both stations. Width inferred from the matching end sections.'],estimated:true
})
add('station','23-134','ローカル線の対向式ホーム（屋根付）','有棚側式月台','Covered side platform','124 × ≈27.5 mm',1,local,{
  contents:['月台附木棚 1 段','1 section with timber canopy'],estimated:true
})
add('station','23-135','ローカル線の対向式ホームエンド（2本入）','側式月台坡道','Side platform ramps','62 × 27.5 mm',2,local,{
  contents:['左、右各 1 段','1 left and 1 right ramp'],
  components:[{id:'left',pack:1,title:['左端','Left ramp']},{id:'right',pack:1,title:['右端','Right ramp']}],
  note:['坡道不列入 372 mm 平坦停靠長度。','Ramps excluded from the 372 mm stopping length.']
})
for(const [n,id,zh,en,count] of [
  ['23-171','A','有棚島式月台 A','Covered island A',1],
  ['23-172','B','有棚島式月台 B','Covered island B',1],
  ['23-173','C','露天島式月台 C','Open island C',2],
  ['23-174','エンドA','島式月台端 A','Island ends A',2]] as const) {
  const len=n==='23-174'?200:248
  add('station',n,'島式ホーム'+id,zh,en,len+' × ≈42 mm',count,platforms,{
    estimated:true,contents:[count+' 段，附配件',count+(count===1?' section':' sections')+' with accessories'],
    note:['軌心距 66 mm。平坦段共 992 mm，端部另計。寬度與月台邊緣間隙須實測。','66 mm track pitch. 992 mm of level boarding length, ends excluded. Check width and platform-edge clearance in person.']
  })
}
add('station','23-001','ローカル線の小形駅 照明キット','木造站房室內照明','Station interior lighting','23-241',1,local,{
  contents:['天花板、燈板 3、導電片 6、供電接頭 1 組','Ceiling, 3 lights, 6 shoes and 1 terminal lead'],
  note:['整組用於站房。隨附接頭保留給照明。照明電源另規劃。','All parts including the supplied lead are reserved for the station. Plan a separate lighting supply.']
})
add('station','vending','自動販売機A','紙製飲料販賣機組','Paper vending machines A','9 / 7 × 4.5 × 12 · 4.5 × 3.5 × 12 · 3.5 × 2 × 8 mm',7,'https://joshinweb.jp/toy/2032/4580236846284.html',{
  maker:'さんけい',number:'MP04-63',outlet:'https://store.shopping.yahoo.co.jp/sakatsu/1236mp0463.html',
  contents:['現代大、中型與復古小型各 2 台、極小 1 台','2 large, 2 medium, 2 small retro and 1 miniature'],
  components:[{id:'L',pack:2,title:['大型','Large']},{id:'M',pack:2,title:['中型','Medium']},
    {id:'S',pack:2,title:['小型','Small']},{id:'XS',pack:1,title:['極小','Miniature']}],
  note:['依機身寬、深、高裁組，另貼木曾茶與牛乳標籤。兩站與街區共用，燈箱為模擬效果。','Cabinets are listed W × D × H. Add local tea and milk labels. Pool both stations with the town. Illumination is simulated.']
})
add('town','23-476','木造建築の角店1（板張り・右）','轉角和菓子店','Timber confectioner','62 × 81 × 58 mm',1,kanban,{
  unit:'building',note:['右切角木造店面。招牌、櫥窗、餅盒與店名為改裝。','Right-hand corner. Custom signs, display cases and boxes of sweets.']
})
add('town','23-475','看板建築の角店1（銅板・左）','銅板立面轉角店','Copper-front corner shop','62 × 81 × ≈61 mm',1,kanban,{
  unit:'building',estimated:true,note:['左切角，依占地配置。高度資料有 61 與 62 mm 的差異，待量測。','Left corner. Footprint fixed. Published heights vary between 61 and 62 mm. Measure before fitting.']
})
add('town','23-477','看板建築の角店2（石積み・左）','左角石砌商店','Masonry corner shop · left','50 × 81 × ≈54 mm',1,kanban,{
  unit:'building',estimated:true,note:['改為咖啡館與郵局。高度依品號表，型錄內另列 53 mm，須複核屋簷。','Converted to café and post office. The catalogue also gives 53 mm. Confirm the eaves on the kit.']
})
add('town','23-478','看板建築の角店3（モルタル・右）','右角粉刷商店','Rendered corner shop · right','50 × 81 × ≈51 mm',1,kanban,{
  unit:'building',estimated:true,note:['改為模型店與照相館。高度依品號表，型錄另列 50 mm。櫥窗小模型用餘料。','Converted to model and camera shops. The catalogue also gives 50 mm. Use sheet offcuts for the window railway.']
})
add('town','2161','商家 切妻','山牆商家','Gabled merchants','70 × 55 × 64 mm',2,gm+'2161.html',{
  ...green('2161','https://hs-tamtam.co.jp/product/detail/97801/','building'),
  contents:['未上色商家 2 棟','2 unpainted shops'],
  note:['同盒件分散使用。改招牌、布簾、屋瓦與二樓格柵，部分改作旅館、麵店。','Vary tiles, awnings, grilles and signs. Convert some into inns and noodle shops.']
})
add('town','2137','住宅セット','昭和住宅組','Shōwa era homes','45 × 45 × 47 mm',6,gm+'2137.html',{
  ...green('2137','https://www.mid-9.com/1m-greenmax/2137.htm','building'),contents:['未上色住宅 6 棟與貼紙','6 unpainted houses and decals'],
  note:['查核時 Mid-9 列現貨一盒，其餘須調貨。依說明書換屋脊方向、裁成平房。裝天線另留 7 mm。','Mid-9 listed one box on hand. Check lead time for more. Rotate ridges or cut down walls per instructions. Allow 7 mm more for an aerial.']
})
add('town','23-215','電柱・街路灯','電線桿與路燈','Utility poles and lamps','N · ≈ 62 / 33 mm',46,pole,{
  contents:['電線桿 16 根、路燈 30 盞','16 poles and 30 lamps'],estimated:true,
  components:[{id:'pole',pack:16,title:['電線桿','Poles']},{id:'lamp',pack:30,title:['路燈','Lamps']}],
  note:['取兩種件數所需盒數的較大值。光源為模擬效果。','Use the larger pack requirement. Lighting is simulated.']
})
add('town','23-216','バス停','公車與計程車站牌','Bus stops and taxi signs','N · ≈ 16 mm',4,pole,{
  contents:['公車站牌 2 支、計程車站牌 2 支','2 bus and 2 taxi signs'],estimated:true,
  components:[{id:'bus',pack:2,title:['公車站','Bus']},{id:'taxi',pack:2,title:['計程車站','Taxi']}]
})
const benchURL='https://shopsakatsu.com/shopdetail/000000006621/ct179/page5/order/'
add('town','bench','ベンチA','木製長椅 A','Timber benches A','12 / 14 mm',4,benchURL,{
  maker:'さんけい',number:'MP04-36',outlet:benchURL,availability:'listed',
  components:[{id:'12',pack:2,title:['米色 12 mm','Beige 12 mm']},{id:'14',pack:2,title:['深褐 14 mm','Sepia 14 mm']}],
  contents:['米色 12 mm、深褐 14 mm 各 2 張','2 beige 12 mm and 2 sepia 14 mm benches'],
  note:['只計站前廣場。月台上的長椅由月台附件供應。','Forecourt only. Platform details come from the station kits.']
})
add('town','324522','情景小物115-3 踏切D3','平交道警報與遮斷機','Crossing barrier and alarm','115 × 35 × 125 mm',2,tt+'4543736324522',{
  ...tomy('324522','https://takaratomymall.jp/shop/g/g4543736324522/'),unit:'set',
  contents:['遮斷機、警報機、斜坡與鋪板各 2 組','2 sets of barriers, alarms, slopes and deck panels'],
  note:['尺寸為兩組合用的原廠範例。只取警報與欄杆，另裁 66 mm 軌心距間的鋪面。燈光與動作僅在遊戲中。','Size for two sets together. Reuse posts and arms. Cut the deck for the 66 mm track spacing. Motion and lights are simulated.'],estimated:true
})
add('rails','2185','3燈式信号機','三燈式號誌','Three-aspect signal','N · ≈ 44 mm',5,gm+'2185.html',{
  ...green('2185','https://www.1999.co.jp/10169341'),estimated:true,
  contents:['未上色靜態號誌 5 座','5 unpainted dummy signals'],
  note:['外形參考組裝模型。遊戲的燈色會隨占用改變，實體需另改裝。','The physical kit is static. The simulator changes aspects with occupancy.']
})
for(const [n,ja,zh,en,outlet] of [
  ['24-204','立っている乗客','站立乘客','Standing passengers','https://store.shopping.yahoo.co.jp/log10shop/kato24-204.html'],
  ['24-205','座っている乗客','坐姿乘客','Seated passengers','https://www.1999.co.jp/10003213'],
  ['24-207','歩いている乗客','步行乘客與改造人偶','Walking and converted figures',shop('24-207')]] as const){
  add('life',n,ja,zh,en,'1:150 · ≈11.3 mm',6,figures,{outlet,unit:'figure',contents:['6 人','6 figures'],
    estimated:n==='24-205',
    note:n==='24-205'?['車內人偶按座面試裝修腿、修窄手臂，保留兩側的觀景座。換車後與站內坐姿人偶合併計包。','Test-fit seated figures. Trim legs and arms to the moulded seats. Leave both viewing seats free. Pool spare figures with the station.']:
    n==='24-207'?['用步行人偶改手臂、帽子與制服製作兩名站員，避開缺貨的 24-202。','Convert two walkers with modified arms, caps and uniforms for the station staff. 24-202 was unavailable.']:
    ['依動作重新上色，部分加行李、相機或手提袋。釣客的釣竿用模型框架熱拉細，浮標用端部餘料。','Repaint and adapt poses. Add luggage, cameras or bags. Use a length of stretched sprue for the fishing rod and paint an offcut for the float.']
  })
}
add('life','23-500','自動車クラウン 6台入','Crown 轎車','Crown saloons','N · ≈ 31 × 12 mm',6,'https://www.katomodels.com/product/n/car1',{
  unit:'vehicle',contents:['轎車 6 台','6 cars'],estimated:true,note:['色彩及小配件為改裝。','Custom colours and details.']
})
add('life','23-655A','タクシーセット1A','計程車 1A','Taxi set 1A','N · ≈31 × 12 mm',4,'https://www.katomodels.com/product/n/taxi_set_1a',{
  unit:'vehicle',contents:['車輛 4 台，附車頂燈零件','4 taxis with roof signs'],estimated:true
})
add('life','bus','全国バスコレクション〈JB089〉東海バス','地方公車・改色車','Repainted local bus','1:150 · ≈ 70 × 16 × 22 mm',1,tt+'4543736335368',{
  ...tomy('335368 · JB089','https://store.shopping.yahoo.co.jp/amiami/rail-35866.html'),unit:'vehicle',estimated:true,
  contents:['五十鈴 ERGA 公車 1 台','1 Isuzu Erga'],
  note:['以東海巴士車型改裝為虛構的水瀨川公車，長寬為預留尺寸。','Use the Tōkai Bus model as a donor. The local service and paint scheme are fictional. Allowance only.']
})
add('life','bike','情景小物140 レンタル自転車','共享單車與停車架','Bicycle hire stand','18 × 8 × 5 mm · 35 × 12 × 5 mm',6,tt+'4543736330349',{
  ...tomy('330349','https://www.1999.co.jp/11052157'),unit:'vehicle',
  contents:['單車 6 輛、停車架 1 座、貼紙','6 bicycles, 1 rack, decals'],
  note:['自行車為計量單位，停車架隨盒附贈。','Count by bicycle. The rack is included.']
})
add('bridge','2116','単線トンネルポータル（電化）','電化單線隧道口','Electrified single-track portals','H 50 mm · W ≈35.6 mm',2,gm+'2116.html',{
  ...green('2116','https://www.1999.co.jp/10179480'),estimated:true,contents:['電化用洞口 2 座','2 electrified portals'],
  note:['原廠標示開口高 50 mm。內寬與擬石飾面為設計值。內襯另裁 70124。','Maker specifies a 50 mm opening height. Width and stone facing are model estimates. Cut 70124 for the liner.']
})
for(const [n,title,zh,en,range] of [
  ['24-564','広葉樹（小）','小型闊葉樹','Small deciduous trees','20–80'],
  ['24-565','広葉樹（大）','大型闊葉樹','Large deciduous trees','80–130'],
  ['24-566','針葉樹（小）','小型針葉樹','Small conifers','60–100'],
  ['24-567','針葉樹（大）','大型針葉樹','Large conifers','100–150']] as const){
  add('plants',n,title,zh,en,range+' mm',12,trees,{unit:'tree',contents:['12 株，含樹幹與樹冠材料','12 trees with trunks and foliage'],
    note:['依樹高分組。扭出不對稱樹枝，黏上深淺葉材，乾後鑽孔植入。另購絨材只供地被。','Group by height. Twist the armatures, attach mixed foliage and plant in drilled holes. Extra clump material is for undergrowth.']
  })
}
add('plants','fields','日本の草はら ブレンド','稻田與田埂用混色草纖維','Grass fibres for paddy rows','≈ 2.5 mm',20,'https://www.diorama-zairyo.com/kusahara02',{
  number:'24-415',outlet:shop('24-415'),unit:'g',contents:['混色纖維 20 g','20 g blend'],estimated:true,
  note:['梯田與菜圃面積 × 60 g/m²。刷出黏膠細條，植草後抖去多餘纖維，分區調色。','Use 60 g/m² of terrace and garden area. Apply glue in rows, plant fibres, shake off excess and tint each plot.']
})
add('plants','foliage','Clump-Foliage™ Medium Green','中綠灌叢絨材','Medium green foliage clumps','2.83 L',2830,ws+'CF-MG',{
  ...woodland('FC183','https://fusionscalehobbies.com/collections/woodland-scenics-landscape/products/woo183'),
  contents:['大袋 2,830 mL','Large bag, 2,830 mL'],
  note:['灌木包圍盒體積 × 0.29，林下疏叢以較低填充率計。撕成碎塊黏在坡腳。','Allow 29% of each shrub envelope and a lighter fill under trees. Tear irregular tufts and fix at the foot of slopes.']
})
const ajisai='https://kitaroku.net/SHOP/MJN007.html'
add('plants','MJN007','ミニジャパン No.7 あじさい 12 個入','繡球花叢','Hydrangeas','1:150 • ≈ 20 × 10 / 12 × 7 mm',12,ajisai,{
  maker:'ジオラマ工芸 きたろく',outlet:ajisai,availability:'custom',unit:'tree',
  contents:['藍、淺藍、淡紫紅三色，各 1 大 3 小','Blue, pale blue and mauve, each with 1 large and 3 small'],
  components:[{id:'0L',pack:1,title:['藍・大','Blue L']},{id:'0S',pack:3,title:['藍・小','Blue S']},
    {id:'1L',pack:1,title:['淺藍・大','Sky L']},{id:'1S',pack:3,title:['淺藍・小','Sky S']},
    {id:'2L',pack:1,title:['紫紅・大','Mauve L']},{id:'2S',pack:3,title:['紫紅・小','Mauve S']}],
  note:['依顏色和尺寸分開扣料，採三色中需要最多盒的數量。拆下自立座鑽孔植入，個體大小有差異。','Budget for the most-used size and colour. Remove the bases and pin into drilled holes. Handmade pieces vary.']
})
add('plants','flowers','Flowers in 4 Colors','四色花材','Four flower colours','4 × 29.4 mL',117.6,ws+'T48',{
  ...woodland('T48','https://fusionscalehobbies.com/products/flowers-4-colors'),contents:['四色各 29.4 mL','4 bags of 29.4 mL'],
  note:['花圃平面積 × 0.6 mm 等效厚度。薄刷膠後分色輕點，部分補漆。','Area × 0.6 mm equivalent depth. Dab onto tacky glue in patches and tint selected blooms.']
})
add('plants','T1345','Fine Turf Green Grass Shaker','綠色細草粉','Fine green turf','945 mL',945,ws+'T1345',{
  ...woodland('T1345','https://fusionscalehobbies.com/products/green-grass-fine-30-oz'),contents:['細草粉 945 mL','945 mL shaker'],
  note:['預估地形面積 × 72% 覆蓋率 × 0.6 mm 厚。底色乾後分區灑粉與定著。','Terrain area × 72% coverage × 0.6 mm. Stipple over dry earth paint and fix in patches.']
})
add('plants','24-410','日本の草はら 老緑','老綠草纖維','Deep green grass fibres','1–2.5 mm',20,'https://www.diorama-zairyo.com/kusahara02',{
  unit:'g',contents:['20 g 纖維','20 g fibres'],estimated:true,
  note:['取造景面積的 12%，每平方公尺 40 g。稀疏植入軌肩、溪岸石縫和路邊。','Treat 12% of the surface at 40 g/m². Apply sparsely at ballast edges, between river stones and beside roads.']
})
const xps='https://www.in-the-box.jp/product/5574'
add('land','foam','スタイロフォームIB','地形底材・押出發泡板','XPS terrain core','910 × 1820 × 50 mm',2*.91*1.82*.05,xps,{
  maker:'DuPont Styro',number:'IB',outlet:xps,availability:'listed',estimated:true,unit:'m³',
  contents:['每包 2 板，合計 0.16562 m³','2 boards, 0.16562 m³'],
  note:['以 50 mm 層高累計地形切片，另留 10%。分塊疊貼、下切河床。山蓋留活動接縫。','Sum 50 mm contour layers plus 10%. Laminate in sections, carve out the channel and keep removable mountain caps.']
})
add('land','ground','ジオラマ造形シート 460×1820㎜','可塑地形外皮','Mouldable landscape sheet','460 × 1820 mm',.46*1.82,shop('24-502'),{
  number:'24-502',outlet:shop('24-502'),estimated:true,unit:'m²',contents:['每片 0.8372 m²','1 sheet, 0.8372 m²'],
  note:['植被網格的平面投影面積另加 12%，含部分被建物遮擋的底色。沿等高線塑形、錯縫重疊。','Projected vegetated mesh area plus 12% including some covered ground. Form along contours and lap the joins.']
})
add('land','rock','ジオラマ用石こう〈造形シート用〉','造形石膏・山岩','Landscape plaster','907 g',907,shop('24-503'),{
  number:'24-503',outlet:shop('24-503'),estimated:true,unit:'g',contents:['石膏 907 g','907 g plaster'],
  note:['一般地形 600 g/m²，另計岩面與洞蓋約 1.96 m² × 1,150 g/m²。薄披、刻層、乾刷，再加苔。','Allow 600 g/m² on the terrain and 1,150 g/m² for about 1.96 m² of rock and caps. Skim, score, dry-brush and add moss.']
})
add('land','gravel','WDL バラスト粗目（明灰色）','淺灰粗砂・溪灘與步道','Light grey gravel · beach and path','353 mL',353,shop('00200088'),{
  maker:'KATO · Woodland Scenics',number:'00200088',outlet:shop('00200088'),unit:'ml',contents:['粗粒 353 mL','353 mL coarse grade'],estimated:true,
  note:['沙洲投影面積 × 1.75 mm，加步道、直賣所前庭與兩處休息區 × 0.6 mm。分級散鋪後固定，大石用石膏塑形。','Allow 1.75 mm over the gravel bar and 0.6 mm on the path, farm stall and both clearings. Sift and fix the graded grains. Cast the large stones.']
})
add('land','70133','プラ材 3mm丸棒 （10本入）','林鐵紀念車的原木與車輪','Log load and wheels for the forest railway exhibit','Ø3 × 400 mm',4,'https://www.tamiya.com/japan/products/70133/index.html',{
  maker:'TAMIYA',outlet:'https://tamiyashop.jp/shop/g/g70133/',availability:'listed',estimated:true,unit:'m',
  contents:['400 mm × 10 支','10 rods, 400 mm each'],
  note:['沿棒身刻紋，以棕褐底色乾刷，端面點上年輪。另切 12 片薄輪餅。依切料長度加 12% 鋸耗。林鐵展品不通電。','Score the bark, dry-brush umber and dot the cut ends with rings. Slice 12 wheel discs. Add 12% for cutting loss. The exhibit is unpowered.']
})
add('land','water','Realistic Water™','透明造景水','Clear model water','473 mL',473,ws+'C1211',{
  ...woodland('C1211','https://www.powerhobby.com/products/woodland-scenics-c1211-n-ho-realistic-water-16-oz-train-scenery'),contents:['透明水材 473 mL','473 mL bottle'],
  note:['溪流網格面積 × 2 mm，十塊水田內面積 × 0.471 mm。先整平封底，以分層底色模擬深水。依原廠指示薄澆並待乾。','Stream mesh area × 2 mm plus the inside area of ten rice plots × 0.471 mm. Raise and seal the bed first. Paint depth into the base and pour thinly per maker instructions.']
})
add('land','24-039','バラスト ユニトラックタイプ','UNITRACK 補充道碴','UNITRACK ballast','200 g',200,'',{
  unit:'g',contents:['石灰岩道碴 200 g','200 g limestone ballast'],estimated:true,
  note:['可見路基每公尺 13.75 g，維修步道另加 10.9 g/m。鋪肩、掃清輪緣與尖軌後再定著。','13.75 g per treated metre plus 10.9 g/m of service path. Dress shoulders and clear flangeways and blades before fixing.']
})
add('land','24-391','バラスト糊','道碴膠','Ballast adhesive','200 mL',200,'',{
  unit:'ml',contents:['200 mL','200 mL'],estimated:true,
  note:['試估每 100 g 道碴用 32 mL 膠。用滴管少量多次施作。','Allow 32 mL per 100 g of ballast. Apply with a pipette in several passes.']
})
add('land','24-383','シーニックセメント（S191）','造景定著液','Scenic Cement','236 mL',236,'',{
  unit:'ml',contents:['236 mL','236 mL'],estimated:true,
  note:['試估每平方公尺地表 70 mL。先測試小塊樣品，分層定著。','Allow 70 mL/m² of ground surface. Test on a scrap before fixing successive layers.']
})
const roads='https://koeido.jp.net/youto/syouhin/model_sheet.html'
add('land','road','アースモデルシート アスファルト・道路','柏油路面紙','Asphalt sheet','A4 · 210 × 297 mm',.21*.297,roads,{
  maker:'光栄堂',number:'EMS-54',outlet:roads,availability:'listed',estimated:true,unit:'m²',contents:['A4 1 張','1 A4 sheet'],
  note:['估街區 0.83、農路 0.118、村道另按各段面積加 7%、平交道 0.018 m²。坡道先墊高，裱貼後遮噴標線。','Allow 0.83 m² in town, 0.118 m² at the farms, village lanes by area plus 7%, and 0.018 m² at the crossing. Build up slopes, face and mask the lines.']
})
function styrene(key:string,n:string,ja:string,zh:string,en:string,size:string,pieces:number,note:Bilingual,cat:Category){
  add(cat,key,ja,zh,en,'364 × 257 × '+size+' mm',.364*.257*pieces,'https://www.tamiya.com/japan/products/'+n+'/index.html',{
    maker:'TAMIYA',number:n,outlet:'https://tamiyashop.jp/shop/g/g'+n+'/',estimated:true,availability:'listed',unit:'m²',
    contents:['B4 板 '+pieces+' 片',pieces+' B4 sheets'],note
  })
}
styrene('masonry','70124','プラバン 1.0mm厚 B4サイズ','橋台、內襯與砌石貼面','Pier, liner and wall facing','1.0',2,[
  '依橋台、擋牆與田埂展開面積、隧道內周 × 長度估算。每線兩條 2 mm 寬排水溝延伸至洞外各 36 mm，另用 70123 作蓋。以泡棉為芯，包覆刻紋板，軌道另設承板。',
  'Allow for exposed wall, terrace and pier faces plus lining perimeter × length. Two 2 mm drains per track extend 36 mm beyond both ends, capped in 70123. Score around foam cores. Support track on its own deck.'
],'bridge')
styrene('shed','70123','プラバン 0.5mm厚 B4サイズ','白色板材・建物、線桿與車輛','White sheet · buildings, masts and vehicles','0.5',4,[
  '以倉庫牆面和屋頂 0.021 m²、貨箱每件 0.00045 m² 估算，另計每戶店面含內裝 24 cm²、角店 16 cm²。診所、土藏和車棚依外牆和屋頂展開面積估算。林鐵紀念台含車殼、說明牌及座椅另計 38.59 cm²，涼亭 21.3 cm²，燈柱各 0.89 cm²。直賣所 20.4 cm²，護牆欄杆與村內鋪面依展開面積。排水溝蓋 2 mm 寬，與 70124 溝底同長。改造車依車殼展開面積估 13–90 cm²，與場景合計。',
  'Allow 0.021 m² for the shed and 0.00045 m² per crate. Add 24 cm² per shop including interiors or 16 cm² per corner. Add the clinic, storehouses and carports by wall and roof area. Include 38.59 cm² for the forest railway memorial, 21.3 cm² for the shelter and 0.89 cm² per path lamp. Allow 20.4 cm² for the stall plus railings and village paving by area. Allow 2 mm strips to match the 70124 drains. Pool with conversions at 13–90 cm² per shell or insert.'
],'town')
styrene('greenhouse','70126','透明プラバン 0.2mm厚 B4サイズ','透明板・溫室、櫥窗與車窗','Clear sheet · greenhouses, shops and cars','0.2',5,[
  '半圓弧長 × 棚長，加兩面端牆與 12% 餘裕。店面櫥窗另留 6 cm²、角店 11.6 cm²。林鐵展示車另留 2.4 cm²。車窗按兩側窗帶，每輛改造車預留 12.2 cm²。',
  'Half circumference × length, two ends and 12% extra. Allow 6 cm² per shop or 11.6 cm² per corner for glazing. Allow 2.4 cm² for the memorial and 12.2 cm² for two window strips per conversion.'
],'town')
const line='https://store.castingnet.jp/shop/g/g4968813548989/'
add('rails','wire','純渓流フロロ 50m HG #0.5','架空線與電線用細線','Catenary and service wire','Ø0.117 mm × 50 m',50,line,{
  maker:'SUNLINE',number:'4968813548989',outlet:line,availability:'listed',estimated:true,unit:'m',contents:['每卷 50 m','50 m spool'],
  note:['逐跨合計接觸線、承力索和街道配線，加 15% 作吊弦與接頭。消光染色，不導電。','Sum the messenger and contact chords and utility lines. Allow 15% for droppers and joints. Tint matte. Scenic only.']
})
const panel='https://woodenfactory.no31.tw/product/4b%E7%B4%9A%E6%AD%90%E6%B4%B2%E6%A8%BA%E6%9C%A8%E5%A4%BE%E6%9D%BFf1%E9%85%9A%E9%86%9B%E8%86%A0-1220-x-2440-x-9-12-15mm/'
add('land','timber','4B級歐洲樺木夾板（F1酚醛膠）','樺木夾板・基座與桌架','Birch plywood for benchwork','1220 × 2440 × 18 mm',1.22*2.44,panel,{
  maker:'三十一號木工廠',number:'',outlet:panel,region:'TW',availability:'listed',estimated:true,unit:'m²',
  contents:['18 mm 板材 1 片','1 sheet of 18 mm ply'],
  note:['桌板、圍板、層壓腿與梁展開估算另留 15%。分模組開檢修孔。承重、五金與實際排版須木工覆核。',
    'Allow 15% over the deck, fascia and laminated members. Cut service openings by module. Confirm loads, fasteners and cutting layout with the builder.']
})
add('land','shell','—','既有房間與室內裝修','Existing room and finishes','6100 × 3600 × 2820 mm',0,'',{
  maker:'—',number:'',source:'',outlet:'',region:'local',availability:'existing',estimated:true,unit:'m²',
  contents:['現有空間，不另採購','Existing space, no purchase'],note:[
    '假設 21.96 m²，長邊有 850 mm 拉門。窗、牆、地板與展場光為環境假設。','Assumed 21.96 m² with an 850 mm sliding door. Floor, walls, window and room lighting are contextual assumptions.']
})
add('trains','10-1781','383系「しなの」6両基本セット','383 系「信濃」六輛基本組','383 series Shinano · six cars','864 mm · R249 mm',6,'https://www.ngauge.jp/wp-content/uploads/2023/06/10-1781_383kei.pdf#page=3',{
  unit:'car',contents:['6 輛，含動力車','6 cars including motor car'],outlet:'https://www.suruga-ya.jp/product/detail/600045959',availability:'listed',
  note:['原廠網店未供現貨。另有中古通路，確認動力與附屬品。A、B 可停靠，C 只通過。外形、轉向架中心距與擺式傾角（上限 2.15°）為建模近似。','Out at the maker. Used listing. Check motor and included parts. Stops on A or B, runs through on C. Shape, pivot spacing and tilt (2.15° cap) are modelling estimates.']
})
add('trains','10-1928','313系3000番台 2両セット','313 系 3000 番台雙節組','313-3000 local · two cars','≈270 mm · R249 mm',2,'https://www.katomodels.com/product/n/313_3000kei_slm',{
  unit:'car',contents:['2 輛，含雙集電弓動力車','2 cars, twin-pantograph motor car'],estimated:true,
  note:['原廠列最小半徑 R249。實品連結全長與集電弓高度待量測。三站線皆可用。','KATO specifies R249. Verify coupled length and raised collector height. All three tracks are available.']
})
const interiorKit='https://www.katomodels.com/product/n/led_roomlight_clear'
add('trains','11-212','LED室内灯クリア 6両分入','白色 LED 室內燈・六輛組','White interior LEDs · six cars','N · 1:150',6,interiorKit,{
  unit:'car',contents:['六輛份，含濾色片','Lights and filters for six cars'],
  note:['每六輛配一組，未滿六輛的部分用 11-211。依車型裁導光板。遊戲模擬停車時的常亮效果，實車需實測。','Use one kit per six cars and 11-211 for the remainder. Trim guides to fit. Illumination at a standstill is simulated. Verify on DC.']
})
add('trains','11-211','LED室内灯クリア','白色 LED 室內燈・單輛','White interior LED · one car','N · 1:150',1,interiorKit,{
  unit:'car',contents:['一輛份，含濾色片','One light and a filter'],
  note:['先抵扣 11-212 六輛組，再逐輛計。依說明書調整導光板與接點。停車亮度依供電而異。','Count only cars beyond the six-car packs. Fit light guides and contacts per instructions. Brightness at a stop depends on supply.']
})
export const products:Product[]=[...list,...visitorProducts]
