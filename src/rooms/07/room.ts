import type {Journey,Layout,Shot,Traffic} from '../../core/types.ts'
import type {V3} from '../../core/geometry.ts'
import {circuits,starter,mountain,roads,narvik,width,depth} from './tracks.ts'
import {stock,catalogue} from './stock.ts'
import {products} from './products.ts'

const shots:Shot[]=[]
function scene(id:string,zh:string,en:string,eye:V3,target:V3,fov:number,aperture:number,props:Partial<Shot>={}){
  shots.push({id,name:[zh,en],eye,target,fov,aperture,frameAspect:1.72,panorama:true,...props})
}
scene('narvik','納爾維克・出發','Leaving Narvik',[-949,49,731],[-1233,28,641],31,.22)
scene('rombak','龍巴克峽灣','Rombak fjord',[1034,71,1137],[327,15,468],33,.52)
scene('katterat','卡特拉特山中站','Katterat station',[205,164,-680],[743,136,-850],34,.32)
scene('port','礦砂船入港','At the ore quay',[-164,267,1685],[-1476,14,746],32,.61)
scene('all','雪國全景','Ofoten panorama',[184,3368,6470],[0,-30,0],32,.93,{panorama:false})
scene('top','俯瞰全圖','Overhead',[0,7304,1],[0,0,0],29,0,{panorama:false})
scene('aurorahill','雪夜觀景台','Aurora terrace',[447,119,-1066],[493,141,-1145],68,.035)
scene('camp','營火與木站房','Firelight at the station',[423,114,-956],[528,111,-967],51,.07)
scene('narvikstreet','紅屋巷口','Houses by the harbour',[-1610,45,299],[-1425,28,240],49,.21)
scene('wharf','裝船臂下','Beneath the ship loader',[-945,-53,1083],[-1470,-43,997],38,.31)
scene('crossfjord','橋墩與雪水','At the waterline',[646,-105,961],[253,25,474],40,.34)
scene('shelter','防雪廊出口','Snow shed portal',[-391,40,766],[-685,28,616],36,.21)
scene('oreline','礦列出山','Ore line tunnel',[-699,78,-545],[-898,68,-507],36,.19)
scene('tundra','林緣的馴鹿','Reindeer at the treeline',[1232,111,397],[1402,77,271],36,.154)
scene('lodge','壁爐旁的模型桌','Beside the fireplace',[3243,443,1624],[274,242,-248],52,.81,{panorama:false})
scene('service','桌下配線','Under-table wiring',[-126,33,1486],[-140,-424,1257],47,0,{below:true,cutaway:true,panorama:false})

type Start=Omit<Traffic,'dir'>
const passenger=(center:number,speed=44,stock='ARCTIC',hold=0):Start=>({stock,circuit:'A',center,speed,hold})
const ore=(center:number,stock='IORE',speed=43):Start=>({stock,circuit:'B',center,speed,hold:0})
const journeys:Journey[]=[]
function trip(id:string,zh:string,en:string,view:string,start:Start,props:Partial<Journey>={},other?:Start){
  journeys.push({id,title:[zh,en],line:start.circuit,view,starts:other?[start,other]:[start],...props})
}
const [a,b]=roads
trip('aurora','追光列車・雪廊之外','Beyond the snow shed','window',passenger(870,32),
  {side:1,car:1,cruise:40,seat:{lateral:5.75,turn:.08,tilt:.145,zoom:1}},ore(b.bridge+1230))
trip('firelight','營火前的最後一站','Stop for the campfire','katterat',passenger(mountain-456,29),{cruise:31})
trip('fjordmeet','峽灣鋼橋會車','Meet over the fjord','rombak',passenger(a.bridge+100,38),{cruise:41},ore(b.bridge+1480,'IORE',38))
trip('snowcab','迎向風雪的駕駛室','Cab in a snowstorm','cab',passenger(631,28),{desk:true,cruise:37})
trip('oreport','IORE・駛向不凍港','IORE to the ice-free port','cab',ore(b.bridge+1867),{desk:true})
trip('malmbanan','68 節鐵礦列車','68 wagons over the pass','all',ore(b.bridge+2780,'IORE68'),{cruise:39})
trip('midnightsun','午夜太陽・夏季加班車','Midnight sun special','window',passenger(1976,38,'FJELL'),
  {side:1,car:1,cruise:38,seat:{lateral:5.5,turn:.31,tilt:.035,zoom:1}})
trip('polarblue','藍調時刻・回到港灣','Blue hour at Narvik','narvik',passenger(narvik,0,'ARCTIC',5))
export const room:Layout={
  id:'07',title:['北歐・極光雪國鐵道','Ofoten · Northern Lights'],postmark:'Ofoten',scale:160,gauge:9,
  table:[width,955,depth],room:[7400,3180,4480],door:{x:-2210,width:935},
  light:{sun:[.33,1,.58],strength:1.04,fill:.83,keyColor:[1.062,1,.94],skyColor:[.89,.986,1.165]},
  circuits,traffic:starter,stock,catalogue,products,shots,journeys,shortcuts:shots.slice(0,6).map(s=>s.id),
  signs:[['NARVIK','納爾維克港','Narvik harbour'],['KATTERAT','卡特拉特山中站','Katterat mountain station'],
    ['GÁTTERAK','北薩米語站名','North Sámi station name'],['LKAB','瑞典礦業公司','Swedish mining company']]
}
