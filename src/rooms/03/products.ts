import type {Product,Category,Unit} from '../../core/types.ts'
import type {Bilingual} from '../../core/geometry.ts'
import {room as alpine} from '../02/room.ts'
import {platforms} from './sites.ts'
import {stations} from './tracks.ts'
import {trackAllowance,stockUsed} from './alignment.ts'
import {sources} from './stock.ts'

const bought=['2500','22-018BK','22-082','2535','2539','250-01-25','24-204','24-207','23-500',
  'fields','foliage','flowers','T1345','foam','ground','rock','gravel','water','road','timber','shell']
const details:Record<string,Partial<Product>>={
  '250-01-25':{note:['13 路由控制盒到接軌片，雙芯線按線長算一次。接頭與控制器轉接線另備。','Thirteen runs from the control box to the joiners. Count twin cable once. Allow separately for plugs and adaptors.']},
  '2539':{note:['13 處接縫改裝帶線接軌片。自製道岔的極性與分區請先試驗。','Use terminal pairs at 13 rail joints. Test polarity and isolation at the handmade points.']},
  '24-204':{note:['站在候車亭和店門前的乘客。衣飾依場景另行著色。','Waiting passengers at shelters and shops. Repaint clothes to suit the scene.']},
  '23-500':{note:['供嘉義站前與平交道的轎車改造。另製車色與車牌。','Donor cars for Chiayi station and the crossing. Add paint and local number plates.']},
  foliage:{note:['按灌叢外廓和沿線植叢密度估算。絨材鬆緊會影響實際用量。','Estimated by shrub volume and planting density. Actual volume depends on packing.']},
  flowers:{note:['少量分裝在月台和村落花槽。','Small portions for planters on platforms and in villages.']},
  T1345:{note:['除岩壁外，細草粉以約 0.17 mm 等效厚度估算。','About 0.17 mm of fine turf over the terrain excluding cliffs.']},
  foam:{note:['中空山體按實心地形體積的 22% 粗估。另需內部支撐與檢修空間。','The hollow mountain uses an estimated 22% of its solid volume. Allow for supports and access.']},
  ground:{note:['地形網格面積另加 10% 接縫餘量。','Terrain mesh area plus 10% for seams.']},
  rock:{note:['陡坡按 1.68 kg/m² 估算，另計散落石塊。','Allow 1.68 kg/m² on steep slopes plus loose rock castings.']},
  gravel:{note:['河床與溪畔按 1.19 mm 等效厚度估算。','About 1.19 mm over the river bed and stream banks.']},
  water:{intro:['竹崎鐵橋下的河水與神木旁的小溪。','The river under the Zhuqi bridge and the stream by Shenmu.'],
    note:['溪河按 2.16 mm、稻田按 0.47 mm 厚估算。','Allow 2.16 mm for rivers and streams and 0.47 mm for rice paddies.']},
  road:{intro:['嘉義站前、平交道與奮起湖的街道。','The streets of Chiayi and Fenqihu and the level crossing.'],
    note:['路面預留約 7% 裁切餘量。人行道和坡道另作。','Allow about 7% for trimming. Make pavements and ramps separately.']},
  timber:{note:['桌板、圍板和桌架的估量。請另設計支撐、承重與檢修孔。','An estimate for the top, fascia and frame. Design bracing, load capacity and access separately.']},
  shell:{size:'5450 × 3330 × 2910 mm',note:['假設現有室內 18.15 m²、門寬 920 mm。室內裝修不列入採購。','Existing room of 18.15 m² with a 920 mm door. Interior finishes are excluded from shopping.']}
}
export const products:Product[]=alpine.products.filter(p=>bought.includes(p.sku)).map(p=>p.sku==='2500'?{
  ...p,allowance:trackAllowance,checked:'2026-12-27',
  note:[`本桌裁切表使用 ${stockUsed.length} 支，含外軌長度、鋸路與剩料。四處折返的共用軌各計一次，道岔另外製作。`,
    `The cut list uses ${stockUsed.length} sticks including outer rails, saw cuts and offcuts. Shared approach rails count once. Points are separate.`]
}:{...p,...details[p.sku]})
function hand(sku:string,cat:Category,zh:string,en:string,size:string,a:string,b:string,unit:Unit='piece',source=''){
  const title:Bilingual=[zh,en]
  products.push({sku,ja:zh,title,cat,maker:'自製 · Workshop',pack:0,size,source,region:'TW',outlet:'',checked:'2026-12-27',
    unit,availability:'handmade',estimated:true,contents:['自製件，依位置放樣。','Scratch-built to fit the site.'],
    intro:[a,b],note:['自製圖號，尺寸為模型估值。請按圖放樣、試裝後再加工。','In-house drawing number. Dimensions are estimates. Check fit on a full-size pattern before cutting.']})
}
for(const p of stations){
  const length=platforms.find(t=>t.id===p.id)?.length??440
  hand('stop-'+p.id,'station',p.title[0]+'・站場',p.title[1]+' platform','≈ '+length+' mm',p.story[0],p.story[1],'set',sources.station)
}
hand('afr-points','turnouts','折返分道岔','Switchback points','R426 · 147 mm','列車駛過尖軌後停下，切換進路，再反向駛上另一條坡。自製道岔含直股和曲股。','Straight and curved routes share a tongue and crossing. The entire train clears the blade before reversing.','set',sources.turn)
hand('afr-end','rails','木枕止衝擋','Timber buffer stop','16 × 23 mm','設在路線末端和折返安全段的盡頭。','A stop block at an open end or beyond the reversing mark.')
hand('afr-bore','land','弧形隧道襯砌','Curved tunnel lining','Ø 32.7 mm','沿軌道逐段圍成拱形內壁，為車身和設備預留空間。','Ribbed tube following the rail centreline, with side conduits.','m')
hand('afr-mouth','land','山線拱形洞門','Stone tunnel portal','74 × 47 mm','券石環繞拱口，兩側斜砌擋土牆。洞口號碼為桌內編號。','Wedge stones and angled wing walls surround the opening. Numbers refer to this model.')
hand('afr-gate','rails','林鐵平交道','Forest railway crossing','57 × 63 mm','雙側閃光燈和黑黃柵欄由列車位置控制。','Train position controls paired warning lights and striped barriers.','set')
for(const [id,name,en,size,zh,info] of [
  ['niuchou','竹崎溪橋','Zhuqi river bridge','350 mm','四跨鋼梁上加鉚接桁架，跨過低地溪床。','Four spans and a riveted truss over the low river.'],
  ['canyon','獨立山出谷橋','Dulishan valley bridge','≈695 mm','脫離螺旋的高架彎橋，從下層軌道上方通過。','An S-shaped high crossing above the spiral.'],
  ['ridge','屏遮那山腰橋','Pingzhena ridge bridge','≈587 mm','沿稜線架設的紅褐色板梁。','Red oxide girders trace the ridge.'],
  ['ravine','第二分道溪橋','Second switchback bridge','≈334 mm','在換向後的山腰接續兩側路堤。','Connects two banks below the reversing track.'],
  ['cedar','高山木棧橋','Cypress trestle','≈336 mm','木排架的交叉斜撐隨谷深逐排改變。','Timber bents with cross braces of varying height.']
])hand('afr-'+id,'bridge',name,en,size,zh,info,'set')
for(const [id,a,b] of [
 ['red','紅白客車','Red passenger coach'],['red-cab','阿里山號控制客車','Red driving coach'],
 ['wood','福森號檜木客車','Formosensis coach'],['wood-cab','福森號控制客車','Formosensis driving coach'],
 ['blue','栩悅號瞭望車','Vivid observation coach'],['blue-cab','栩悅號控制客車','Vivid driving coach'],
 ['teak','木造客車','Timber coach'],['dl','25 噸柴油機車','25-tonne diesel'],['shay','31 號齒輪蒸汽機車','Shay No. 31']
]){
  const length=id==='dl'?61.8:id==='shay'?71.6:id==='teak'?67:75.6
  hand('afr-'+id,'trains',a,b,'≈ '+length+' × 16.9 mm',
    '實車為 762 mm 窄軌。自製車身搭配 9 mm 走行部，並縮短編組以通過折返段。',
    'The prototype runs on 762 mm rails. These short formations use handmade bodies and 9 mm running gear.','car',
    id==='shay'?sources.shay:id.startsWith('wood')?sources.wood:id.startsWith('blue')?sources.vivid:sources.diesel)
}
function plant(id:string,name:string,en:string,size:string,zh:string,description:string){
  hand(id,'plants',name,en,size,zh,description,'tree','https://admin.taiwan.net.tw/ali-nsa/BusinessInfoAli/Articles?a=1450')
}
plant('tree-palm','檳榔樹','Areca palm','82–128 mm','山腳田邊細長的環節樹幹，頂端聚生羽狀葉。','A ringed trunk and a fan of pinnate leaves beside the lowland fields.')
plant('tree-bamboo','麻竹叢','Bamboo clump','54–103 mm','一穴多稈。整叢往路肩外傾，保留車身通過的空間。','A cluster of jointed culms with arching foliage.')
plant('tree-longan','龍眼','Longan','42–77 mm','在平地果園規律排列，低分枝，樹冠圓闊。','Broad crowns on low forks in a lowland orchard.')
plant('tree-camphor','樟樹','Camphor','58–109 mm','老樹有厚實的水平枝條，分布在山腳和中海拔。','Heavy spreading limbs between the foothills and the warm forest.')
plant('tree-sugi','柳杉','Japanese cedar','76–165 mm','筆直密生的幹，樹冠在高處合攏，在奮起湖上方形成林蔭。','Straight close trunks meet in a high canopy above Fenqihu.')
plant('tree-red','紅檜','Taiwan red cypress','94–184 mm','高海拔雲霧林，粗幹上長出不對稱枝層。','Stout trees with irregular tiers in the high cloud forest.')
plant('tree-cherry','山櫻花','Mountain cherry','38–75 mm','沼平附近的春日花色。','Spring blossoms along the old Zhaoping platform.')
plant('giant','紅檜巨木','Giant red cypress','≈163–306 mm','樹根繞過岩石，主幹表面有縱向的深溝。架高木棧道讓人從根系上方通過。','Deep vertical fluting and buttressed roots. A raised path passes above the roots.')
hand('relic','land','神木遺跡','Fallen sacred tree','≈202 mm','保留放倒後的樹幹，與一旁的活立木分開呈現。','The recumbent trunk is distinct from the surrounding living trees.','piece','https://afrch.forest.gov.tw/0000096')
hand('boardwalk','bridge','巨木群木棧道','Cypress boardwalk','17 mm','以木樁架高步道，裝設交叉護欄。','A raised deck on piles, with crossed wooden rails.','m','https://recreation.forest.gov.tw/Trail/RT?tr_id=094')
hand('lookout','station','祝山觀日坪','Zhushan sunrise terrace','≈242 × 82 mm','離開曲線月台，走上觀景台，等晨光越過山稜。','A raised viewing deck overlooking the cloud sea beyond the curved platform.','set','https://www.ali-nsa.net/zh-tw/attractions/detail/175')
hand('steps','station','觀日階梯與引道','Sunrise stair and ramp','≈160 mm','從祝山的木柱列間通往觀日坪。','A short walk from the timber colonnade to the terrace.','set')
hand('horizon','land','日出雲海背景','Dawn panorama','5.4 m','沿後牆展開的山景襯板，亮度會隨場景時間改變。','A backlit mountain panorama following the room clock.','set')
hand('townhouse','town','山城街屋','Taiwanese shophouse','≈48–92 mm','騎樓、招牌、浪板與天台水塔組成窄面寬的街屋。','A narrow shopfront with arcade, sign, sheet roof and water tank.','building')
hand('timberhut','town','木板房','Timber cottage','≈53 mm','木板外牆和深色屋瓦，配以屋簷下的格子窗。','Weatherboards and dark tiles above a row of little windows.','building')
hand('lunch','life','月台便當攤','Bento stall','29 × 14 mm','奮起湖站販售鐵路便當的攤車。','A cart with stacked lunches beside the train at Fenqihu.','set')
hand('sawmill','town','北門貯木場','Beimen timber yard','166 × 84 mm','貯木架與長棚記錄嘉義的木材產業。','Stacked logs and the saw shed recall Chiayi’s timber trade.','set')
hand('tea','plants','等高線茶園','Contour tea garden','≈120 × 75 mm','修剪的茶樹順著山坡密植。','Trimmed rows follow the hillside.','set')
hand('scooter','life','機車','Motor scooter','≈13 mm','巷口停放的小型速克達。','A small step-through scooter parked by the shops.','vehicle')
hand('board','power','分道控制箱','Switchback panel','265 × 132 mm','示意四處道岔和行車方向。驅動與配線須依實體設備另行設計。','Four point indicators and a direction diagram. Specify hardware and wiring for the actual build.','set')

hand('chiayi-hall','station','嘉義站站房','Chiayi station hall','≈272 × 63 mm','參照站房的暖色牆面與直立窗列，配合模型街廓縮短。','A shortened model with warm render and tall rectangular windows.','building',sources.station)
hand('log-car','trains','貯木場運材車','Timber wagon','63 mm','北門側線的靜態展示車。立柱夾住成束的原木。','Stationary logging stock at Beimen, with stakes holding the load.','car')
hand('utility','life','平交道電桿組','Utility poles','196 mm','黑黃相間的水泥電桿，上方拉有下垂的電線。','Striped concrete posts carry lines with a slight sag.','set')
hand('town-steps','town','老街階梯','Old street steps','25 × 21 mm','從奮起湖站後側下到便當與茶店之間。','Stone steps to the tea shops behind Fenqihu station.','set')
hand('low-fence','land','路肩護欄','Lineside railing','5.67 mm','以金屬線和立柱隔開月台與田邊。','Wire and posts separate Chiayi’s trackside fields from the railway.','m')
