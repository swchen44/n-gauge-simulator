import type {Layout,Shot,Journey,Traffic} from '../../core/types.ts'
import type {V3} from '../../core/geometry.ts'
import {circuits,width,depth,world,london,academy,chain} from './tracks.ts'
import {catalogue,stock} from './stock.ts'
import {products} from './products.ts'

const shots:Shot[]=[]
function scene(id:string,a:string,b:string,eye:V3,target:V3,fov=31,aperture=.42,props:Partial<Shot>={}){
  shots.push({id,name:[a,b],eye:world(...eye),target:world(...target),fov,aperture,frameAspect:1.68,...props})
}
scene('station','拱棚下的星潮號','Under the glass roof',[1540,97,1609],[1308,103,1651],43,.135,{panorama:true})
scene('all','倫敦全景','London panorama',[2320,3660,6210],[2500,30,1110],33,1.35)
scene('square','鐘庭站前廣場','Bellcourt Square',[1454,193,2850],[1128,154,1814],29,.54)
scene('clock','鐘樓與旅館','Clock tower and hotel',[1460,203,2182],[1215,166,1810],31,.41)
scene('roof','掀開玻璃拱棚','Lift the glass roof',[1737,849,1749],[1133,59,1564],41,.71)
scene('farewell','月台送別','A platform farewell',[1527,85,1610],[1465,80.1,1602],33,.062)
scene('yard','麵包巷','Baker’s Yard',[2105,13.2,1960],[2105,45,1626],47,.094,{panorama:true})
scene('arches','九孔高架橋','Nine arches',[1901,136,2055],[2055,52,1640],36,.38,{panorama:true})
scene('greatwheel','伯爵宮大摩天輪','The Great Wheel',[2138,172,1587],[1794,207,707],33,.73,{panorama:true})
scene('thames','泰晤士河橋','Thames crossing',[3280,293,2455],[2733,116,1344],31,.68,{panorama:true})
scene('meeting','泰晤士橋上會車','Passing on the Thames',[3108,264,2066],[2836,72,1659],32,.52,{panorama:true})
scene('westminster','西敏宮大鐘塔','Westminster clock tower',[3010,137,1715],[2444,173,991],35,.56,{panorama:true})
scene('meridian','紅球報時所','Meridian Lock',[2784,165,1985],[3167,99,1744],35,.35,{panorama:true})
scene('portal','星拱隧道','The star tunnel',[3084,108,1582],[3252,85,1640],32,.19)
scene('college','星潮魔法學院站','Tidemere College',[4450,274,2599],[4012,164,1323],28,.61,{panorama:true})
scene('cloister','往觀測塔的石階','Observatory steps',[4185,84,1614],[4108,176,1123],51,.16,{panorama:true})
scene('orrery','黃銅行星儀','Brass orrery',[4238,217,1230],[4004,221,1126],40,.34,{panorama:true})
scene('night','湖畔的夜車','Evening by the lake',[3577,162,2348],[3915,136,1393],34,.5,{night:true,panorama:true})
scene('top','俯瞰全圖','Overhead',[2500,6840,1100],[2500,58,1099],28,0)
scene('service','回程與配線','Track and wiring',[2584,1714,6280],[2500,-58,1100],35,0,{cutaway:true})

for(const [id,type] of Object.entries({
  square:'hotel',clock:'hotel',arches:'arches',greatwheel:'wheel',thames:'bridge',westminster:'palace',
  meridian:'time',portal:'portal',college:'school',orrery:'stars'
}))shots.find(s=>s.id===id)!.subject='bc-'+type

const journeys:Journey[]=[]
type Start=Omit<Traffic,'dir'>
const star=(center:number,speed:number,hold=0):Start=>({circuit:'A',stock:'STAR',center,speed,hold})
const mail=(center:number,speed:number):Start=>({circuit:'B',stock:'POST',center,speed,hold:0})
const local=(center:number,speed:number):Start=>({circuit:'A',stock:'FINCH',center,speed,hold:0})
function trip(id:string,a:string,b:string,view:string,starts:Start[],cruise:number,extra:Partial<Journey>={}){
  journeys.push({id,title:[a,b],view,line:starts[0].circuit,starts,cruise,...extra})
}
// Stage the passing engines over Baker's Yard. The red train has cleared
// the time ball before the first coach changes to the right window.
trip('star','一點鐘，往魔法學院','One o’clock to Tidemere','station',[star(london,0,4),mail(3040,54)],56)
trip('meet','泰晤士橋上會車','Passing on the Thames','meeting',[mail(2729,40),star(1736,46)],40)
trip('timeball','重播紅球報時','Replay the time ball','window',[star(2120,37)],47,{side:1})
trip('baker','從麵包店走過橋下','Walk under the viaduct','yard',[local(chain(1540),22)],27)
trip('riverseat','左窗看西敏宮','Westminster from the window','window',[star(chain(2640),33)],38,{side:-1})
trip('stoker','雀橋號駕駛室','Finch Street cab','cab',[local(chain(1460),18)],31,{desk:true})
trip('mail','子午郵車・暮色進站','Evening mail arrival','college',[mail(academy+490,37)],36)
export const room:Layout={
  id:'05',title:['倫敦・鐘庭與星潮號','London · Tidemere Star'],postmark:'Bellcourt',scale:148,gauge:9,
  table:[width,910,depth],room:[6810,3110,4050],door:{x:-2041,width:950},
  light:{sun:[-.58,1,.47],strength:1.085,fill:.754,keyColor:[1.096,1,.88],skyColor:[.927,.983,1.09]},
  circuits,stock,catalogue,products,shots,journeys,
  traffic:[{...star(london,0,9),dir:1},{...mail(1410,54),dir:-1}],
  shortcuts:['station','square','yard','college','all','top'],
  signs:[
    ['BELLCOURT','倫敦的虛構總站','Our fictional London terminus'],
    ['BAKER’S YARD','麵包巷與九孔橋','Baker’s Yard and the viaduct'],
    ['MERIDIAN LOCK','報時球在下午一點落下','The ball drops at one'],
    ['TIDEMERE','星潮學院與湖畔月台','College and lakeside platform']
  ]
}
