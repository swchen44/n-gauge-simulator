import type {Category,Product,Unit} from '../../core/types.ts'
import type {Bilingual} from '../../core/geometry.ts'
import {products as shared} from '../01/products.ts'
import {refs} from './stock.ts'

export const products:Product[]=[]
for(const p of shared){
  if(!['shell','timber','20-000','20-040','24-818','24-825','24-833','22-018BK','22-082','24-204','24-205','24-207'].includes(p.sku))continue
  const item={...p}
  if(p.sku==='shell'){
    item.size='7,160 × 3,960 × 3,040 mm'
    item.note=['四面預留 950 mm 走道，造景可分區拆卸。','Allow 950 mm on all sides and removable scenery.']
  }
  if(p.sku==='timber')item.note=['桌板、圍板和支撐用材估量。','Estimate for top, fascia and supports.']
  if(p.sku==='20-040')item.note=['外圈每邊兩端各加一段，維持兩線平行。','One at each end of every outer tangent.']
  if(p.sku==='24-818')item.note=['每圈兩處，注意同極性。','Two per loop. Match polarities.']
  if(p.sku==='24-833')item.note=['每圈接兩組饋電，留一個出口。','Two feeders per circuit, one spare output.']
  if(p.sku.startsWith('24-20'))item.note=['改製帽子與時代服裝，留意人偶比例。','Adapt hats and clothing. Check figure scale.']
  if(p.sku==='20-000')item.intro=['阿布奎基站前使用 248 mm 直軌。三段正好跨過 744 mm 的乾河谷。','Three 248 mm straights span the 744 mm wash on each track.']
  if(p.sku==='20-040')item.intro=['八段短直軌讓外圈可以使用和內圈相同的彎軌。','Eight short straights let both loops use the same curves.']
  if(p.sku==='22-082')item.intro=['A、B 兩線的調速器各有一個電源供應器。','The controllers on A and B each have their own adapter.']
  if(p.sku==='24-825')item.intro=['兩條後側支路各用兩條延長線，標記指向接頭。','Each rear feed takes two extensions. Pins show the plugs.']
  if(p.sku==='24-825')item.note=['各支路預留 10% 餘長，再扣除 900 mm 的供電線。','Allow 10% slack on each run, then deduct the 900 mm feeder lead.']
  if(p.sku==='24-204')item.intro=['站在月台邊等車的旅客，有人提著行李，有人揮手道別。','Travellers wait on the platform with luggage or wave goodbye.']
  products.push(item)
}
function kato(sku:string,title:Bilingual,pack:number,size:string,source:string,info:Bilingual,cat:Category='trains',outlet=refs.list as string){
  const rails=cat==='rails'
  products.push({cat,sku,title,ja:title[1],pack,maker:'KATO',checked:'2027-01-01',size,
    source,outlet,region:'US',unit:rails?'piece':'car',availability:'unknown',loose:rails,estimated:!rails,
    contents:pack===8?['客車與行李郵務車共八輛','Eight passenger and head-end cars']:rails?['彎軌 4 段','4 curves']:['機車一輛','One locomotive'],
    intro:info,note:rails?['每一環需要 24 段。','24 curves per circuit.']:
      sku==='106-083'?['車名依 N Scale Supply 清單。購買前核對外盒 106-083、車號和車名，兩輛 F7 另購。','Car names follow N Scale Supply. Check the box label for 106-083, car numbers and names. Both F7s are separate.']:
      ['車長與車內為模型估值，購買前核對批次及庫存。','Estimated dimensions and interior. Check production run and availability.']})
}
kato('20-160',['R481 彎軌・15°','R481 curve · 15°'],4,'R481 mm × 15°',refs.curve,
  ['每 6 段構成一個直角，兩線共用同一規格。','Six per quarter turn. Both tracks use the same radius.'],'rails',refs.curve)
kato('176-2121',['紅銀 F7A','Warbonnet F7A'],1,'≈97 × 20 mm',refs.f7,['有駕駛室的前導機車。','Leading diesel with a cab.'])
kato('176-2211',['紅銀 F7B','Warbonnet F7B'],1,'≈96 × 20 mm',refs.f7,['直接接在前導機車後方，沒有駕駛室。','Cabless booster behind the lead unit.'])
kato('106-083',['超級酋長號八輛組','Super Chief eight-car set'],8,'8 × 117–164 mm',refs.set,
  ['含穹頂、餐車與展望車。兩輛機車另計。','Includes dome, diner and observation car. Both diesels are separate.'])
function kit(key:string,cat:Category,zh:string,en:string,size:string,a:string,b:string,unit:Unit='piece',source=''){
  products.push({sku:'nm-'+key,cat,title:[zh,en],ja:en,size,pack:0,source,outlet:'',checked:'2027-01-01',
    availability:'handmade',maker:'自製 · Workshop',region:'US',unit,estimated:true,
    contents:['依現場尺寸製作','Build to fit the site'],intro:[a,b],
    note:['自製圖號。尺寸為模型估值，請先試做紙樣。','Workshop drawing. Check estimated dimensions with a paper mock-up.']})
}
kit('blue','trains','藍黃貨運 F7','Freight F7','97 mm','參考聖塔菲貨運塗裝。','Inspired by Santa Fe freight colours.','car',refs.goods)
kit('boxcar','trains','滑門棚車','Sliding-door boxcar','91 mm','滑門旁可見扶手和爬梯。','Look for grabs and ladders beside the sliding doors.','car')
kit('tank','trains','油罐車','Tank car','87 mm','頂部加油口周圍有護欄。','A safety rail surrounds the filling dome.','car')
kit('hopper','trains','敞頂礦車','Open hopper','91 mm','車底有卸料斗。','Discharge bays below the floor.','car')
kit('reefer','trains','冷藏車','Refrigerator car','91 mm','車頂兩端設加冰口。','Ice hatches at both ends.','car')
kit('van','trains','瞭望守車','Cupola caboose','73 mm','從車頂小窗觀察貨列。','Watch the freight from the raised cupola.','car')
kit('hi','trains','船長號高層車','El Capitan Hi-Level','164 mm','參考 1956 年客車，模型縮編。','A short formation inspired by 1956.','car',refs.cap)
kit('northern','trains','北方型 4-8-4','Northern 4-8-4','117 mm','四對動輪與左右錯相的曲柄。','Four pairs of drivers with quartered cranks.','car',refs.steamer)
kit('tender','trains','油水車','Oil tender','90 mm','儲存燃油與水。','Carries fuel oil and water.','car',refs.register)
kit('excursion','trains','紀念客車','Excursion coach','164 mm','紀念專列的客車。','Coach for the heritage excursion.','car')
kit('base','land','荒漠地形底板','Desert foundation','5260 × 2060 mm','兩岸分區削出乾涸的河床。','Carve the dry wash into removable terrain.','set')
kit('rock','land','紅色砂岩台地','Sandstone mesa','90–690 mm','逐層雕刻崖壁，乾刷岩縫與頂層。','Carve in layers, then dry-brush cracks and caprock.','piece')
kit('scrub','plants','荒漠灌木叢','Desert scrub','12–38 mm','鼠尾草、絲蘭及乾草叢。','Sage, yucca and grass tufts.','piece')
kit('cottonwood','plants','河岸棉白楊','Cottonwood','45–99 mm','水道和鎮上成群的黃綠樹冠。','Gold and green crowns near the wash and town.','tree')
kit('deck','bridge','上承式鋼桁架橋','Deck truss','744 × 48 × 63 mm','桁架藏在橋面下方，可以看清雙線會車。','The frame sits below the deck, leaving a clear view of both trains.','set')
kit('bridge','bridge','下承式鋼桁架橋','Through truss','744 × 48 × 74 mm','三跨各 248 mm，軌道另計。','Three 248 mm spans. Track counted separately.','set')
kit('pier','bridge','混凝土橋墩','Concrete pier','51 × 128 mm','橫跨乾河床的鋼橋支座。','Bearing for the steel bridge over the wash.')
kit('hotel','station','阿爾瓦拉多車站旅館','Alvarado station hotel','814 × 290 mm','以老明信片重構紅瓦、拱廊與庭院。','Red tiles, arcades and a courtyard inspired by period postcards.','building',refs.museum)
kit('depot','station','蓋洛普站','Gallup depot','330 × 90 mm','第 17 次列車在這裡通過。','No. 17 passes without a passenger stop.','building',refs.timetable)
kit('platform','station','沙色低月台','Low platform','770 / 1640 × 59 mm','沿用低月台與登車踏階。','A low platform with boarding steps.','piece')
kit('cart','station','行李推車','Baggage trolley','22 × 9 mm','棕色皮箱放在四輪小車上。','Leather cases on a four-wheel cart.','vehicle')
kit('bench','station','月台長椅','Platform bench','22 × 6 mm','木板椅面與鐵腳。','Slatted seat on iron legs.')
kit('lamp','town','琥珀路燈','Amber streetlight','32 mm','黃昏時照亮人行道。','Lights the pavement at dusk.')
kit('road','town','66 號公路','Route 66','≈4,100 mm','公路經過餐館與加油站。','The road runs past a diner and fuel station.','set',refs.motel)
kit('motel','town','霓虹汽車旅館','Neon motor court','308 × 97 mm','靈感來自蓋洛普公路旅館。','Inspired by the road hotels of Gallup.','building',refs.motel)
kit('fuel','town','公路加油站','Filling station','143 × 122 mm','兩台復古油泵與雨棚。','Two period petrol pumps under a canopy.','building')
kit('diner','town','路邊餐館','Roadside diner','165 × 75 mm','鋁板外牆、吧檯與圓凳。','Aluminium siding, counter and stools.','building')
kit('store','town','商店與住宅','Stores and homes','64–147 mm','灰泥牆、雨棚與木門。','Stucco walls, awnings and timber doors.','building')
kit('sign','town','公路霓虹招牌','Highway neon','28–76 mm','天黑後在車窗尋找彩色招牌。','Watch for coloured signs after dark.')
kit('car','life','五十年代汽車','Fifties automobile','≈30 × 12 mm','圓弧車頂、白邊胎與鍍鉻飾條。','Rounded roofs, whitewalls and chrome trim.','vehicle')
kit('ranch','town','牧場與馬廄','Ranch and barn','345 × 258 mm','木圍欄內有牛群。','Cattle inside timber fences.','set')
kit('cattle','life','西部牧牛','Cattle','14 × 9 mm','散落在乾草與水槽之間。','Grazing between hay and troughs.','animal')
kit('mill','town','牧場汲水風車','Ranch windpump','98 mm','鋼塔上的風輪會轉動。','A turning rotor on a steel tower.')
kit('tower','station','木桶水塔','Wooden water tower','60 × 93 mm','鋼箍固定木板桶身。','Steel hoops bind the staves.')
kit('pole','life','電報桿','Telegraph pole','47 mm','橫臂上裝有玻璃絕緣子。','Glass insulators on timber arms.')
kit('signal','power','透鏡式號誌','Searchlight signal','34 mm','號誌顏色隨列車位置改變。','Aspects change as trains pass.')
