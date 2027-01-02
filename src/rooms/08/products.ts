import type {Product,Category,Unit} from '../../core/types.ts'
import {products as common} from '../01/products.ts'
import {sku,blank,allowance} from './tracks.ts'
import {refs} from './stock.ts'

const checked='2027-01-02'
export const products:Product[]=[{
  sku,cat:'rails',title:['木枕彈性軌','Wooden sleeper flex track'],maker:'PECO',ja:'Streamline N · Code 55',
  size:'914 mm · 9 mm',unit:'m',pack:blank/1000,allowance:allowance/1000,
  source:refs.rail,region:'GB',outlet:'',checked,availability:'unknown',
  contents:['單支 914 mm','One 914 mm length'],
  intro:['橋上不設接縫。兩圈分別裁切，外軌多留長度。','Each loop has its own cuts with extra length for the outer rail. Both bridges are joint free.'],
  note:['A-01 和 A-09 共用一支。已預留曲線及每段 1 mm 鋸路，先試排再裁切。','A-01 and A-09 share a length. Allows for curvature and 1 mm per cut. Test before cutting.']
}]
for(const p of common)if(['shell','timber','water','22-018BK','22-082'].includes(p.sku)){
  const q={...p}
  if(q.sku==='shell'){
    q.size='6620 × 3920 × 3100 mm'
    q.note=['四邊各預留 1 m，模型桌分區檢修。','One metre around the table, removable scenery for access.']
  }
  if(q.sku==='timber')q.note=['桌架板材面積估值，不含地形。','Estimated benchwork sheet area, excluding scenery.']
  if(q.sku==='water')q.note=['水面按投影面積與 1 mm 厚度估算，先試色。','Allow a 1 mm layer over the water footprint. Test a swatch.']
  products.push(q)
}
function kit(code:string,cat:Category,zh:string,en:string,size:string,intro:string,story:string,unit:Unit='piece',source=''){
  products.push({sku:'mk-'+code,maker:'Mae Klong',cat,unit,size,checked,region:'TH',title:[zh,en],intro:[intro,story],
    ja:'N · 1∶150',pack:0,source,outlet:'',availability:'handmade',estimated:true,
    contents:['自製件','Scratch-built'],note:['自製圖號。尺寸為模型估值，請先試做紙樣。','Workshop drawing. Check estimated dimensions with a paper mock-up.']})
}
kit('nkf','trains','美功柴油客車','Mae Klong diesel car','137.8 mm','參考美功線 NKF，縮編為三輛。','Three-car interpretation of the NKF units on the Mae Klong line.','car',refs.cab)
kit('bay','trains','漁港通勤車','Harbour railcar','137.8 mm','奶油色車頂與酒紅腰帶，兩輛一組。','Pair of cream and claret railcars.','car')
kit('tide','trains','水藍號客車','Pla railcar','137.8 mm','水藍與象牙色的自創週末列車。','An original blue and ivory weekend train.','car')
kit('joint','rails','鋼軌接片','Rail joiner','9 mm','雙軌接縫各一枚。','One on each rail at a joint.')
kit('feed','power','焊接饋電支線','Soldered feeder pair','2 × 0.5 mm²','兩股線成對計長，含一成餘裕。','Paired length including ten percent slack.','m')
kit('bus','power','四路端子排','Four-way terminal strip','52 mm','兩環分別供電。','Separate supplies for the two loops.')
kit('land','land','河岸地形底板','Delta landform','19.5 mm','層板切出椰林水道和塔欽河。','Cut the orchard canal and the Tha Chin out of the deck.','m²')
kit('paving','land','街市鋪面','Market paving','0.13 mm','薄片分區鋪設，裁料面積含重疊。','Thin sheets laid in sections. Cutting area includes overlaps.','m²')
kit('lane','town','水泥街巷','Concrete lanes','35–80 mm','行車道兩旁留設攤位與騎樓。','Allow room for stalls and arcades on both sides.','m')
kit('span','bridge','運河鋼梁橋','Canal girder bridge','190 mm','灰藍色鋼梁和側面維修走道。','Blue steel girders with a maintenance walk.','set')
kit('station','station','熱帶木構車站','Tropical station','486–510 mm','帶長椅與售票窗的月台。','A shaded platform with ticket windows and benches.','set',refs.train)
kit('cross','power','市場平交道','Market crossing','72 mm','列車接近平交道，雙燈交替警示。','Twin warning lamps flash as a train approaches.','set')
kit('stall','town','活動帆布攤','Folding stall','24 mm','一側一攤。列車進入前收棚，車尾通過後伸展。','One per side. The awning folds before the train and returns after the tail.','set',refs.market)
kit('crate','life','生鮮手推車','Market trolley','17 mm','隨棚架收進的輪架，有蔬果和魚貨。','Fruit, vegetables and fish on a retractable cart.','set')
kit('quay','town','鮮魚與水果攤','Fish and fruit stand','22 mm','碼頭和車站外的攤桌，備有冰鮮魚盤或當季水果。','Tables by piers and stations offer iced fish or seasonal fruit.','set')
kit('parasol','town','拼色市集傘','Striped market parasol','Ø 22.3 mm','攤桌旁的固定圓傘，與軌道旁可收合的帆布棚不同。','Fixed round shade for a stall away from the tracks.','piece')
kit('house','town','街屋與騎樓','Market shophouse','44–72 mm','粉彩外牆，二樓有百葉窗與曬衣架。','Pastel plaster, shutters and drying racks above the arcade.','building')
kit('cable','town','街道電桿','Street pole','74 mm','橫擔上的黑線為場景配線。','The overhead street wires are decorative.')
kit('banyan','plants','闊葉蔭樹','Shade tree','48–95 mm','多層樹冠，深淺混色。','Layered crowns in mixed shades.','tree')
kit('palm','plants','椰子樹','Coconut palm','50–132 mm','手工彎曲樹幹，逐片展開羽狀複葉。','Curved trunks with radiating pinnate fronds.','tree')
kit('banana','plants','香蕉叢','Banana clump','26–52 mm','寬葉邊緣留有裂口。','Broad leaves with split edges.','set')
kit('vendor','life','攤販與旅人','Vendors and passengers','10–13 mm','旅客、船夫和攤主各有不同姿態。','Passengers, boat crews and vendors in different poses.','figure')
kit('tuk','life','三輪計程車','Tuk-tuk','20 mm','三輪、鍍鉻扶手和軟棚。','Three wheels, chrome rails and a fabric hood.','vehicle')
kit('scooter','life','街邊小機車','Motor scooter','12 mm','前方有置物籃，後方有坐墊。','Front basket and pillion seat.','vehicle')
kit('temple','town','金塔與佛寺','Golden chedi and hall','≈ 212 mm','取材自泰國寺院的創作，層疊屋頂有金色收邊。','An original Thai temple with gold-edged, tiered roofs.','set')
kit('pier','bridge','河畔登船棧橋','Ferry landing','85 mm','木樁撐起斜坡，岸上有小候船亭。','Piles support the ramp to a small waiting pavilion.','set')
kit('launch','life','塔欽河渡船','Tha Chin launch','62 mm','渡船連接兩座車站。模型使用雙頭船。','A double-ended model ferry links the two stations.','vessel',refs.train)
kit('longtail','life','長尾船','Long-tail boat','44–68 mm','外露螺旋槳軸和彩帶船首。','An exposed propeller shaft and ribbons on the bow.','vessel')
kit('trawler','life','木造漁船','Timber fishing boat','128 mm','漁港的雙層駕駛樓和拖網架。','Two decks, a wheelhouse and net booms.','vessel')
kit('stilt','town','水上木屋','Stilt house','66–94 mm','木柱和小階梯接向水邊。','Timber piles and steps to the water.','building')
kit('pan','land','海鹽蒸發池','Salt evaporation pond','≈ 200 mm','淺色池面，周圍築細窄土堤。','Pale water enclosed by narrow levees.','set')
kit('mill','town','抽水風車','Salt farm windpump','112 mm','木框架帶帆布風翼。','Cloth sails on a timber frame.','set')
kit('shed','town','鹽倉','Salt shed','124 mm','木造高脊屋頂，屋旁堆鹽。','High timber roof with salt heaps outside.','building')
kit('block','town','曼谷街區','Bangkok block','90–265 mm','陽台、屋頂機房和招牌組成城市天際線。','Balconies, roof utilities and signs form the city skyline.','building')
