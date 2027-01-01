import type {Product,Category,Unit} from '../../core/types.ts'
import {products as common} from '../01/products.ts'
import {sku,blank,allowance} from './tracks.ts'
import {refs} from './stock.ts'

const checked='2027-01-01'
export const products:Product[]=[{
  sku,cat:'rails',title:['木枕彈性軌','Wooden sleeper flex track'],maker:'PECO',ja:'Streamline N · Code 55',
  size:'914 mm · 9 mm',unit:'m',pack:blank/1000,allowance:allowance/1000,
  source:refs.rail,region:'GB',outlet:'',checked,availability:'unknown',
  contents:['單支 914 mm','One 914 mm length'],
  intro:['橋上不設接縫。兩圈分別裁切，外軌多留長度。','Each loop has its own cuts with extra length for the outer rail. The bridge is joint free.'],
  note:['預留曲線、坡度與每段 1 mm 鋸路。先試排再裁切。','Allows for curvature, grade and 1 mm per cut. Test before cutting.']
},{
  sku:'25087',cat:'plants',title:['積雪冷杉','Snow-covered firs'],maker:'NOCH',ja:'Schneetannen',
  size:'80–120 mm',unit:'tree',pack:7,source:refs.fir,region:'DE',outlet:'',checked,availability:'unknown',
  contents:['七棵裝','Seven trees per pack'],intro:['沿溪谷到站場的深綠樹叢。夏季可換掉雪冠。','Dark trees near the station and ravine. Lift off the snow for summer.'],
  note:['依七棵一包估量，樹形與枝層由程式生成。','Allow seven per pack. Tree shapes are procedural.']
},{
  sku:'SN140',cat:'land',title:['造景雪粉','Soft Flake Snow'],maker:'Woodland Scenics',ja:'Soft Flake Snow',
  size:'SN140',unit:'m²',pack:0,source:refs.snow,region:'US',outlet:'',checked,availability:'unknown',estimated:true,
  contents:['按覆蓋投影面積試算','Estimated from plan area'],
  intro:['屋頂、樹枝和雪坡上的細雪。避開鋼軌接觸面。','Powder for roofs, branches and slopes. Keep off rail heads.'],
  note:['先試噴一小塊，依厚度換算用量。','Test a patch to estimate the volume for the desired depth.']
}]
for(const p of common)if(['shell','timber','water','22-018BK','22-082'].includes(p.sku)){
  const q={...p}
  if(q.sku==='shell'){
    q.size='7400 × 4480 × 3180 mm'
    q.note=['四邊各預留 1 m，模型桌分區檢修。','One metre around the table, removable scenery for access.']
  }
  if(q.sku==='timber')q.note=['桌架板材面積估值，不含山體。','Estimated benchwork sheet area, excluding scenery.']
  if(q.sku==='water')q.note=['海面按投影面積與 1 mm 厚度估算，先試色。','Allow a 1 mm layer over the water footprint. Test a swatch.']
  products.push(q)
}
function kit(code:string,cat:Category,zh:string,en:string,size:string,intro:string,story:string,unit:Unit='piece',source=''){
  products.push({sku:'of-'+code,maker:'Ofoten',cat,unit,size,checked,region:'NO',title:[zh,en],intro:[intro,story],
    ja:'N · 1∶160',pack:0,source,outlet:'',availability:'handmade',estimated:true,
    contents:['自製件','Scratch-built'],note:['自製圖號。尺寸為模型估值，請先試做紙樣。','Workshop drawing. Check estimated dimensions with a paper mock-up.']})
}
kit('blue','trains','藍白 69 型','Blue and white Class 69','156–158 mm','藍色裙板、雙前窗與暖色閱讀燈。','Blue skirts, twin windscreens and warm reading lights.','car',refs.emu)
kit('red','trains','紅色 69 型','Red Class 69','156–158 mm','夏季旅程的復古塗裝。','Retro paint for the summer run.','car',refs.emu)
kit('lok','trains','IORE 雙節機車','IORE locomotive section','143.16 mm','每節有兩副三軸轉向架，兩節連掛運轉。','Two three-axle bogies per half. Operate in pairs.','car',refs.iore)
kit('f050','trains','鐵礦石漏斗車','Iron ore hopper','≈ 64.72 mm','以全列長度推算節距。變更編組時，同步重算車數。','Wagon pitch derives from total train length. Changes with the selected consist.','car',refs.cargo)
kit('joint','rails','鋼軌接片','Rail joiner','9 mm','雙軌接縫各一枚。','One on each rail at a joint.')
kit('mast','power','鋼架電力柱','Lattice mast','61 mm','吊掛無電展示線。','Supports unpowered catenary.')
kit('wire','power','懸鏈電車線','Catenary','Ø 0.22 mm','接觸線及承力索，另備吊弦。','Contact and messenger wires. Allow extra for droppers.','m')
kit('feed','power','焊接饋電支線','Soldered feeder pair','2 × 0.5 mm²','兩股線成對計長，含一成餘裕。','Paired length including ten percent slack.','m')
kit('bus','power','四路端子排','Four-way terminal strip','52 mm','兩環分別供電。','Separate supplies for the two loops.')
kit('signal','power','色燈號誌','Colour light signal','46 mm','站場兩端的號誌。','Protects the station approaches.')
kit('truss','bridge','鉚接鋼桁架','Riveted deck truss','260 mm','仿北挪威鋼橋，行車線在桁架上方。','A northern Norwegian deck bridge. Rails run above the truss.')
kit('pier','bridge','切石橋墩','Masonry pier','≈ 135 mm','迎水面有分水尖。','Cutwaters divide the current.')
kit('gallery','bridge','防雪廊','Snow shed','188 mm','臨海一側留有採光口。','Light enters on the seaward side.')
kit('bore','land','花崗岩隧道','Granite tunnel','560 mm','兩座獨立洞口與可拆山蓋。','Separate bores beneath a removable ridge.')
kit('terrain','land','雕刻山體','Carved relief','5400 × 2480 mm','順山勢保留岩壁和檢修通道。','Expose rock faces and retain access.','set')
kit('stone','land','風化片岩','Weathered schist','20–160 mm','岸邊露出的層狀岩盤。','Beds of rock exposed by the sea.')
kit('birch','plants','高山樺樹','Mountain birch','32–69 mm','冬季留下分叉的白色樹幹。','White forks remain bare through the winter.','tree')
kit('narvik','station','納爾維克站','Narvik station','328 × 95 mm','濱海小鎮的出發月台。','Start of the mountain journey.','building',refs.ofoten)
kit('katterat','station','卡特拉特站','Katterat station','166 × 86 mm','沒有公路直達的紅色木站房。','A red timber station without road access.','building',refs.station)
kit('platform','station','木緣月台','Timber-edged platform','710–783 mm','上車前留意月台邊線。','A pale line marks the platform edge.')
kit('stop','station','雙語站名牌','Station name board','55 mm','旅途中定位停靠站。','Find the stop from the coach.')
kit('light','station','暖光路燈','Warm lantern','34 mm','為冬夜的旅客照明。','Lights the way on a winter night.')
kit('house','town','北歐木屋','Nordic house','60–125 mm','窄木板外牆、雙坡屋頂與煙囪。','Board siding, pitched roofs and chimneys.','building')
kit('road','town','市街道路組','Town streets','1100 × 469 mm','港鎮街道、商店招牌、路標和信箱。','Harbour streets with shop signs, snow poles and mailboxes.','set')
kit('estate','town','北歐旅行車','Nordic estate car','30 × 12 mm','冬季出遊的旅行車，部分車頂有滑雪架。','Some of the parked cars carry skis on the roof.')
kit('port','town','礦石裝船機','Ore ship loader','328 mm','輸送帶將礦石送往裝船臂。','A conveyor feeds the loading boom.','set',refs.cargo)
kit('ship','town','散裝礦砂船','Bulk carrier','720 mm','港池比例壓縮，設有艙蓋和艦橋。','Hatches and bridge on a shortened hull.','vessel')
kit('jetty','town','港口碼頭','Ore quay','880 mm','護舷與纜樁沿碼頭配置。','Fenders and bollards line the quay.')
kit('boat','town','漁船','Fishing boat','91 mm','小船靠在峽灣內側。','Small craft shelter in the fjord.','vessel')
kit('deck','life','極光觀景台','Aurora terrace','188 × 124 mm','沿月台走到面山的棧台。','A raised deck beyond the platform.')
kit('fire','life','營火與木凳','Fire pit and benches','52 mm','等候極光時取暖的地方。','Stay warm while waiting for the lights.','set',refs.north)
kit('guest','life','雪地旅客','Winter travellers','10–12 mm','月台上的旅人穿著防寒衣物。','Parkas and woollen hats on the platform.','figure')
kit('deer','life','馴鹿','Reindeer','13 × 11 mm','跟著鹿角尋找林間的鹿群。','Look for antlers in the clearing.','animal')
kit('fox','life','北極狐','Arctic fox','6 mm','長尾巴藏在雪堆旁。','A long tail next to the drift.','animal')
