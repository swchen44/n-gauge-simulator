import type {Category,Product,Unit} from '../../core/types.ts'
import {products as common} from '../01/products.ts'
import {refs} from './stock.ts'
import {railSKU,stockLength,trim} from './tracks.ts'

const checked='2026-12-29'
export const products:Product[]=[{
  sku:railSKU,cat:'rails',maker:'PECO',title:['英式木枕彈性軌','Wooden sleeper flex track'],
  ja:'Streamline N · Code 55',pack:stockLength/1000,size:'914 mm · 9 mm',source:refs.rail,
  region:'GB',checked,unit:'m',allowance:trim/1000,outlet:'',availability:'unknown',
  contents:['單支 914 mm','One 914 mm length'],
  intro:['雙環線與兩條展示軌共 32 段，需 29 支彈性軌。','Both loops and two display roads need 32 cuts from 29 lengths.'],
  note:['含曲線外軌增量與每段 1 mm 鋸路。展示軌的尾段取自主線餘料。','Allows for outer rails and 1 mm per cut. Offcuts finish the two display roads.']
}]
for(const p of common)if(['shell','timber','water','24-205','24-204','24-207'].includes(p.sku)){
  const copy={...p}
  if(p.sku==='shell'){
    copy.size='6810 × 4050 × 3110 mm'
    copy.note=['桌邊保留檢修空間。門寬 950 mm。','Allow access around the layout. Door width 950 mm.']
  }else if(p.sku==='timber')copy.note=['桌板、圍板和支撐用材估量。','Estimate for top, fascia and supports.']
  else if(p.sku==='water')copy.note=['兩片水域按 1 mm 厚估量。施工前先試色。','Two water areas, 1 mm film. Test the tint before casting.']
  else copy.note=['改製帽子和服裝，搭配蒸汽年代。','Adapt hats and clothing for the steam era.']
  products.push(copy)
}
function kit(id:string,cat:Category,zh:string,en:string,size:string,a:string,b:string,unit:Unit='piece',source=''){
  products.push({sku:'bc-'+id,cat,title:[zh,en],ja:en,maker:'自製 · Workshop',pack:0,
    size,source,outlet:'',checked,availability:'handmade',estimated:true,region:'GB',unit,
    contents:['依現場尺寸製作','Build to fit the site'],intro:[a,b],
    note:['自製圖號。尺寸為模型估值，請先試做紙樣。','Workshop drawing. Check estimated dimensions with a paper mock-up.']})
}
kit('engine','trains','鐘庭 4-4-0 蒸汽機車','Bellcourt 4-4-0 locomotive','78 mm','取材自 D 型。司機席在鍋爐後方。','Inspired by the D class. Look past the boiler from the cab.','car',refs.loco)
kit('tank','trains','三軸水櫃機車','Six-coupled tank engine','62 mm','短編組的藍色小機車。','Blue tank locomotive for the local train.','car')
kit('tender','trains','金星煤水車','Star tender','44 mm','鉚釘外板內藏水箱，上方堆煤。','A riveted tank with coal above it.','car')
kit('coach','trains','木造客車','Timber coach','112 mm','可坐在左右車窗，也能走到中央走道。','Window seats on both sides of the central aisle.','car')
kit('mail','trains','分揀郵車','Sorting van','78 mm','高窗後放置分信格和皮革郵袋。','Mailbags and sorting racks behind high windows.','car')
kit('hotel','station','鐘庭旅館與入口','Station hotel and entrance','832 × 222 × 359 mm','紅磚、砂岩腰帶和大鐘構成車站正面。','Red brick and stone bands frame the station clock.','building',refs.station)
kit('shed','station','可拆玻璃拱棚','Removable trainshed','1040 × 314 mm','玻璃拱棚跨越四線。按「掀棚」查看月台。','The glass roof spans four tracks. Lift it to inspect the platforms.','set',refs.station)
kit('platform','station','鐘庭月台','Bellcourt platforms','950 mm','A、B 兩線在旅館側交會，另有兩條行李貨車展示軌。','A and B pass beside the hotel. Two display roads hold the luggage wagons.','set')
kit('stop','station','湖畔學院站','Lakeside station','800 mm','A 月台通往學院，B 月台通往湖畔船埠。','Platform A serves the college and platform B the jetty.','building')
kit('footbridge','station','湖畔月台天橋','Lakeside footbridge','82 × 119 mm','綠色鐵架與木階連接學院和船埠兩側的月台。','Iron latticework and timber steps connect the college and jetty platforms.','set')
kit('buffer','rails','站內車擋','Display buffer stops','19 mm','只裝在兩條靜態展示軌的端點。','At both ends of the two display roads.')
kit('riser','bridge','高架路基','Elevated track base','≈ 57 mm','連續承托後側回程線與兩端彎道。','Supports the return and both end curves.','set')
kit('arches','bridge','磚造九孔橋','Nine-arch viaduct','810 mm','正中一孔保留給麵包巷，兩側各四間店。','Baker’s Yard passes through the middle arch between eight shops.','set')
kit('archshop','town','拱下工坊','Arch workshop','≈ 72 mm','每孔自製門面。PN980 為候選立面，橋身另製。','Made to fit. PN980 is a facade option. Build the bridge separately.','building',refs.arch)
kit('bridge','bridge','泰晤士鐵橋','Thames rail bridge','660 mm','五跨橋梁的低欄杆讓乘客能看見河面。','Low parapets over five spans keep the water in view.','set')
kit('backbridge','bridge','回程六孔橋','Six-arch return bridge','660 mm','六孔磚拱托起兩條回程軌道。','Six brick arches carry both return tracks.','set')
kit('roadbridge','bridge','河上拱橋','River road bridge','697 mm','背景中的綠色拱橋。','A distant green arch bridge.','set')
kit('portal','bridge','星拱隧道','Star tunnel','270 mm','洞壁嵌有黃銅星圖，頂部與樹林一起移除。','Brass star charts line the bore. The wooded top lifts away.','set')
kit('home','town','倫敦排屋','London terrace house','36.5 × 51 mm','拉窗、門楣窗和煙囪。PN174 只供後排立面參考。','Sashes, fanlights and chimneys. PN174 is a background option only.','building',refs.homes)
kit('shop','town','巷口店屋','Corner shop','36.5 × 51 mm','綠白遮棚下有花攤或麵包。','Flowers or bread under a striped awning.','building',refs.house)
kit('wheel','town','伯爵宮大摩天輪','Earl’s Court Great Wheel','Ø 408 mm','歷史地標縮景。四十座吊廂保持水平。','A compressed landmark. Forty cabins stay upright.','set',refs.wheel)
kit('palace','town','西敏宮與大鐘塔','Westminster and the clock tower','≈ 429 mm','大笨鐘是塔裡的報時鐘。從左窗看過去。','Big Ben is the bell inside. Look through the left window.','building',refs.bell)
kit('time','town','紅球報時所','Time ball station','≈ 165 mm','真實的格林威治報時球每天在下午一點落下。','The real Greenwich time ball drops at one in the afternoon.','building',refs.ball)
kit('school','town','星潮魔法學院','Tidemere College','903 × 861 mm','石階後的八角觀測塔，取材自牛津的天文台。','An octagonal tower inspired by the Oxford observatory.','building',refs.academy)
kit('stars','town','黃銅行星儀','Brass orrery','Ø 168 mm','轉動的行星環懸在柱廊後方。','Turning planetary rings above the cloister.','set')

kit('garden','town','站前噴泉花園','Fountain garden','350 × 126 mm','車站對面的青銅水盤、鐵欄和花圃。','Bronze bowls, iron fences and flower beds opposite the station.','set')
kit('cobbles','town','石板街與廣場','Paved streets and square','5,000 × 2,200 mm','由月台下方通往住宅街。','From the station forecourt to the residential streets.','set')
kit('cab','life','出租馬車','Horse cab','≈ 40 mm','車伕座在車廂外。','The driver sits outside the carriage.','vehicle')
kit('bus','life','雙層公共馬車','Horse omnibus','≈ 40 mm','乘客坐在上層露天座位看鐘樓。','The open top deck looks up to the clock.','vehicle')
kit('tug','life','蒸汽拖船','Steam tug','94 mm','黑色船殼與紅箍煙囪。','A black hull and a red-banded funnel.','vessel')
kit('lamp','life','鑄鐵路燈','Cast-iron lamp','17–27 mm','黃昏時沿街點亮。','Warm light at dusk.')
kit('tree','plants','秋初的街樹','Early autumn tree','19–164 mm','分層植絨，少量金黃葉片。','Layered foliage with early gold leaves.','tree')
kit('goods','life','月台行李貨車','Station luggage wagon','44 mm','鉚釘與木板圍成低車身。無動力，停在展示軌。','Low planked sides with rivets. Unpowered on the display road.','car')
kit('wharf','town','河畔倉庫','Riverside warehouse','≈ 98 mm','吊臂下是茶箱、木桶與裝貨門。','Tea chests, barrels and loading doors beneath a hoist.','building')
kit('signal','rails','臂木式號誌','Semaphore signal','≈ 43 mm','臂木與色燈指示前方路段。','The arm and coloured light show the state of the line ahead.')
kit('pier','life','學院船埠與划艇','College jetty and skiffs','≈ 153 mm','小艇繫在湖上木棧橋旁。','Rowing boats moored beside a timber jetty.','set')
kit('lodge','town','學院船屋','College boathouse','108 × 121 mm','雙斜屋頂、圓窗和兩條下水滑道。','Twin gables, round windows and two slipways.','building')
kit('quays','land','河岸與湖堤','Quays and lake wall','80 mm','水面低於路面，沿桌緣做平直切面。','The water sits below street level with a flush front edge.','set')
kit('base','land','街區與岸坡基座','District terrain','5,000 × 2,200 mm','河道和湖面預留凹槽，分區拆裝。','Recesses for river and lake in removable sections.','set')
kit('feed','power','主線供電點','Track feed','2 × 4','兩條環線各有四組供電點，編號 A1–A4 與 B1–B4。','Four feeds per loop, A1–A4 and B1–B4.','set')
kit('lead','power','雙芯配線','Twin lead','mm','依桌下路徑估長，另留一成餘量。','Routed under the bench with ten percent spare.','m')
kit('board','power','控制與分線盤','Controller and distribution board','280 × 100 mm','兩條環線分開供電，各有一個調速旋鈕。','Independent power and speed controls for each loop.','set')
kit('joint','rails','彈性軌接頭','Flex track joiners','9 mm','每個接縫一對，供電點另計。','One pair per joint, excluding the eight feeds.','set')
