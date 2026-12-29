import type {Product,Category,Unit} from '../../core/types.ts'
import type {Bilingual} from '../../core/geometry.ts'
import {products as supplies} from '../01/products.ts'
import {refs} from './stock.ts'

const common=['20-000','20-140','24-818','24-833','24-825','22-018BK','22-082',
  '24-204','24-205','24-207','24-564','24-565','24-566','foliage','flowers','T1345','24-410','foam','ground','rock','gravel','water','road','timber','shell']
const here:Record<string,Partial<Product>>={
  '24-818':{note:['每一圈的直軌接縫中，兩處改用供電接頭。','Replace two straight track joints per circuit with feeder joiners.']},
  '24-833':{note:['兩台控制器各一條，每條留一個出口。','One per controller. Leave one output free on each.']},
  '24-825':{note:['按桌下雙芯走線加一成餘裕，扣除原有 900 mm 引線，逐路取整。','Allow ten percent over installed runs, deduct the supplied 900 mm leads and round up per run.']},
  '24-204':{note:['人偶經改造後用於月台、堤岸和村落。','Figures repainted for the platforms, dike and village.']},
  '24-207':{note:['重塑衣帽和手臂，表現動作。','Repose arms, remodel the clothes and hats.']},
  foliage:{note:['以灌叢外廓體積的一部分估算。','Estimated as a fraction of each shrub’s overall volume.']},
  flowers:{note:['村中花園和花槽的分色花材。','Colours for cottage gardens and planters.']},
  T1345:{note:['草坡底色，每平方公尺約 190 mL。','About 190 mL per square metre for the base of grass banks.']},
  '24-410':{note:['鹽沼與沙丘迎風處稀疏植入。','Plant sparsely on the salt marsh and windward dunes.']},
  foam:{note:['只估算中空地形的外層泡棉，支撐另計。','Estimate for the foam skin over hollow landforms. Add internal supports.']},
  ground:{note:['按平面投影加一成接縫。','Plan area plus ten percent for overlaps.']},
  rock:{title:['造形石膏・護堤石','Casting plaster · riprap'],note:['護坡石和村中矮牆，依體積粗估。','Volume allowance for revetments and cottage walls.']},
  gravel:{title:['細砂與潮灘','Sand and mudflats'],note:['潮灘薄鋪，底色畫出潮溝。','Sift onto the mudflats over painted creek beds.']},
  water:{intro:['淺水層以底色表現潮溝深度。','Tinted creek beds beneath a shallow water layer.'],
    note:['實體只選一個潮位。按海面 1 mm 薄層估算，活動潮汐是螢幕效果。','Choose one fixed tide for a physical build. Allow a 1 mm film. The changing tide is simulated.']},
  road:{intro:['兩岸汽車站與島上街道。','The car terminals and island streets.'],note:['路面投影加 7% 裁切量。','Plan area plus 7% for cutting.']},
  timber:{note:['桌板、圍板和桌架估量。支撐與五金另行設計。','Approximation for the top, skirt and frame. Design brackets and bracing separately.']},
  shell:{size:'6450 × 3100 × 2950 mm',note:['室內約 20 m²，門寬 910 mm。','Room of about 20 m² with a 910 mm doorway.']}
}
export const products:Product[]=supplies.filter(p=>common.includes(p.sku)).map(p=>({...p,...here[p.sku]}))
const checked='2026-12-29'
products.push({...products.find(p=>p.sku==='20-140')!,sku:'20-132',title:['R348 彎軌・45°','R348 curve · 45°'],
  ja:'曲線線路 R348−45° (4本入)',size:'R348 mm × 45°',region:'US',checked,availability:'unknown',
  source:'https://katousa.com/product/product-97/',outlet:'',note:['內圈用。與外圈 R381 共用圓心。','Concentric with the R381 outer curve.']})

function model(maker:string,sku:string,zh:string,en:string,size:string,source:string,a:string,b:string,pack=1){
  const cars=pack===2
  products.push({maker,sku,ja:en,cat:cars?'life':'trains',title:[zh,en],size,source,checked,outlet:'',region:'EU',
    pack,unit:cars?'vehicle':'car',availability:'unknown',note:[a,b],contents:cars?['黑、銀各一輛','One black, one silver']:['單件裝','One model']})
}
model('Fleischmann','723611','218 型柴油機車','Class 218 diesel','102 mm',refs.red,
  '運車列車與城際列車各用雙機。模型車號和印刷圖案為示意。','Two for each red shuttle and Intercity. Numbers and lettering are illustrative.')
model('MFTrain','N33251','Laeks 雙層運車組','Laeks double deck','164.5 mm',refs.deck,
  '一組有前後兩段，每段記半組。裝載汽車、可動銜接板需另備。','Two sections per unit. Each counts as half. Supply cars and a movable apron separately.')
model('Fleischmann','6260043','二等開放式客車','Second-class open coach','165 mm',refs.coach,
  '城際列車二等車廂的選型參考。車內配置經簡化。','Reference for the Intercity coaches. Interior arrangement simplified.')
model('Fleischmann','781081','P 8 蒸汽機車與煤水車','P 8 and long tender','129 mm',refs.steam,
  '機車和煤水車合計一套。通車日列車為年代想像。','The engine and tender count as one. An interpretation of the 1927 train.')
model('Herpa','066952','Golf IV 轎車組','Golf IV pair','1:160',refs.golf,
  '普通小客車的改造坯。黃色主角和其他色需重塗，裝車前檢查車高。','Donors for the compact cars. Repaint the yellow car and other colours. Check clearance before loading.',2)

function make(sku:string,cat:Category,zh:string,en:string,size:string,a:string,b:string,unit:Unit='piece',source=''){
  const title:Bilingual=[zh,en]
  products.push({sku,cat,title,ja:en,maker:'自製 · Workshop',pack:0,size,source,region:'DE',outlet:'',checked,
    unit,availability:'handmade',estimated:true,contents:['按位置製作','Build to fit the site'],intro:[a,b],
    note:['圖號供放樣辨識，尺寸為模型估值。裁切前請用紙樣檢查淨空。','Drawing ID for reference. Dimensions estimated. Check clearances with a paper mock-up.']})
}
make('fr-blue','trains','藍色柴油電力機車','Blue diesel-electric','124 mm','運送休旅車與露營車的單層列車動力。','Hauls the single-deck shuttle with campers and SUVs.','car',refs.blue)
make('fr-low','trains','單層低床運車車廂','Low-deck car carrier','121 mm','藍色車廂兩側設網狀護欄。','Mesh safety rails along both sides.','car',refs.blue)
make('fr-coach','trains','墨綠色木座客車','Green clerestory coach','121 mm','隆起的通風頂讓新鮮空氣進入車廂。','Raised clerestory for ventilation above the wooden seats.','car')
make('fr-van','life','露營車','Camper van','38 mm','車身較高，留給單層列車。','Tall roof for the single-deck train.','vehicle')
make('fr-light','town','利斯特東燈塔','List Ost light','≈ 135 mm','紅白燈塔來自島北，移到潮灘後方的沙丘。','The red and white light from the north of Sylt, moved to a dune behind the flats.','building',refs.light)
make('fr-ship','life','北海捕蝦船','Shrimp cutter','≈ 92 mm','兩舷各伸出一支拖網桁杆。','Paired booms carry the nets.','vessel')
make('fr-walk','land','沙丘步道與圍繩','Dune walk and fence','1:160','木板沿沙丘起伏，低繩劃出保護範圍。','Timber paths follow the dunes. Low ropes protect the grass.','set')
make('fr-watt','land','潮間帶與彎曲潮溝','Mudflats and creeks','1:160','水沿支流進入鹽沼。模型放大高度差，便於觀察。','Water fills the salt marsh through branching creeks. Vertical relief is exaggerated for visibility.','set',refs.tidal)
make('fr-groyne','land','木樁攔泥籬','Brushwood groyne','109–173 mm','打入雙排樁，填入枝束以減緩水流。','Paired rows of stakes hold bundles of brushwood to slow the tide.')
make('fr-dike','land','海堤','Railway embankment','≈ 1.7 m','將海堤跨越潮灘的距離濃縮到一張模型桌。','The long crossing of the Wadden Sea compressed onto one table.','set',refs.dam)
make('fr-gull','life','海鳥','Seabird','1:160','沿著泥灘覓食，或在堤上盤旋。','Foraging on the flats or wheeling over the dike.','animal')
make('fr-sheep','life','綿羊','Sheep','≈ 9 mm','躲在海風下的草坡。','On the sheltered side of the grassy dike.','animal')
make('fr-fence','land','牧場圍欄','Pasture fence','1:160','木樁拉三道細線，兩端加斜撐。','Three lengths of wire on timber posts, braced at both ends.','m')
make('fr-wind','town','風力發電機','Wind turbine','≈ 300 mm','大陸端平原上的風機，縮小高度以配合天際線。','Mainland turbines, reduced in height to suit the skyline.','turbine')
make('fr-nie','station','尼比爾磚造車站','Niebüll station','≈ 185 mm','雙山牆磚造站房，大陸端的換乘起點。','Twin brick gables at the transfer point on the mainland.','building')
make('fr-kl','station','克蘭克斯比爾小站','Klanxbüll halt','≈ 89 mm','出海前的小站，1927 年的開通典禮留有照片。','An archival photograph records the opening celebrations here in 1927.','building',refs.history)
make('fr-west','station','韋斯特蘭站房','Westerland station','≈ 240 mm','深紅磚牆、坡屋頂與白色窗框。','Red brick, a pitched roof and white window frames.','building')
make('fr-platform','station','月台與候車棚','Platform and shelter','1:160','含站名牌、鋼柱和燈具。','Includes station signs, steel columns and lamps.','set')
make('fr-gate','station','汽車報到亭','Check-in building','1:160','車道入口的驗票棚與抵達端服務站。','Check-in lanes and a service office at the arrival terminal.','set',refs.auto)
make('fr-ramp','station','運車列車裝卸台','Car loading ramp','1:160','為展示汽車進出設計的側移銜接板。實體需自製機構。','A side apron designed for this demonstration. Build a separate mechanism for a physical model.','set',refs.auto)
make('fr-fest','life','1927 年迎車人群與旗幟','Opening day crowd and bunting','1:160','歷史旅程限定。月台有揮手的人群、行李車與手工旗幟。','Opening day scene only. Waving figures, a luggage cart and handmade flags on the platform.','set',refs.history)
make('fr-signal','power','出發號誌','Departure signal','≈ 35 mm','模型燈色依行車改變。','Indication changes with model traffic.')
make('fr-house','town','弗里西亞茅屋','Frisian cottage','1:160','低垂茅草屋簷、白灰牆與石牆花園。','Low thatched eaves, whitewashed walls and a stone-walled garden.','building',refs.village)
make('fr-brick','town','紅磚街屋','Brick townhouse','1:160','以紅磚和多格窗串起站前街道。','Red brick and divided windows along the station streets.','building')
make('fr-tent','life','海灘藤椅','Strandkorb beach chair','≈ 9 mm','有條紋頂篷的避風座椅。','A sheltered seat under a striped hood.','piece')
make('fr-sky','land','海景背板與回程蓋','Seascape and return cover','3.69 m','兩線共用可拆式背板，遮住桌後回程線。','Both return lines run under a removable seascape.','set')
