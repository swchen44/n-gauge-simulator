import type {Journey,Layout,Shot,Traffic} from '../../core/types.ts'
import type {V3} from '../../core/geometry.ts'
import {circuits,depotX,depth,east,nightSpeed,rear,starter,west,width} from './tracks.ts'
import {stock,catalogue} from './stock.ts'
import {products} from './products.ts'

const shots:Shot[]=[]
function scene(id:string,zh:string,en:string,eye:V3,target:V3,fov:number,aperture:number,props:Partial<Shot>={}){
  shots.push({id,name:[zh,en],eye,target,fov,aperture,frameAspect:1.7,panorama:true,...props})
}
scene('depot','阿布奎基・西行特快','Westbound at Albuquerque',[-279,42,846],[-564,36,704],36,.19)
scene('all','紅岩全景','Red Mesa panorama',[415,3020,5884],[0,-58,0],33,1.12,{panorama:false})
scene('hotel','阿爾瓦拉多拱廊','Alvarado arcade',[-744,97,1115],[-1114,42,564],32,.32,{subject:'nm-hotel'})
scene('porter','行李員的早班','The porter’s shift',[-495,9.8,710],[-535,3,695],46,.085)
scene('arroyo','乾河谷鋼橋','Arroyo crossing',[1118,96,1365],[585,12,752],32,.54)
scene('trestle','橋墩下的乾河床','Below the trusses',[639,-98,998],[550,-28,749],52,.33)
scene('redrock','紅岩峽谷','Red rock canyon',[2095,353,1515],[1420,117,187],35,.66)
scene('horseshoe','岩壁間的長彎道','Around the cliffs',[2634,151,-842],[2051,33,-516],40,.6)
scene('ranch','牧場與風車','Ranch and windpump',[-2252,109,420],[-1970,24,118],36,.44,{subject:'nm-ranch'})
scene('road66','66 號公路','Route 66',[-872,22,175],[-1066,19,-16],39,.23)
scene('neon','公路霓虹之夜','Night on Route 66',[-416,19,231],[-649,23,33],39,.19,{night:true})
scene('gallup','蓋洛普站','Gallup depot',[-709,92,-1080],[-1060,22,-635],33,.36,{subject:'nm-depot'})
scene('stars','星河下的鋼橋','Bridge under the stars',[687,-89,1021],[465,69,766],56,.32,{night:true})
scene('top','俯瞰全圖','Overhead',[0,6997,1],[0,0,0],28,0,{panorama:false})
scene('service','桌下配線','Under-table wiring',[-80,1404,463],[-225,-306,191],60,0,{below:true,cutaway:true,panorama:false})
const journeys:Journey[]=[]
type Start=Omit<Traffic,'dir'>
const main=(x:number,stock='CHIEF',speed=41,hold=0):Start=>({stock,circuit:'A',center:west(x),speed,hold})
const goods=(x:number,speed=43):Start=>({stock:'FREIGHT',circuit:'B',center:east(x),speed,hold:0})
function trip(id:string,zh:string,en:string,view:string,start:Start,extras:Partial<Journey>={},other?:Start){
  journeys.push({id,title:[zh,en],line:start.circuit,view,starts:other?[start,other]:[start],...extras})
}
trip('sundown','17:15・紅岩落日','17:15 · Red rock sunset','window',main(depotX,'CHIEF',0),{side:-1,car:6,cruise:nightSpeed},goods(2100))
trip('domeride','穹頂上看紅岩','Under the glass dome','window',main(1432),{side:-1,car:6,cruise:32,seat:{lateral:4.67,turn:.27,tilt:.11,zoom:1}})
trip('steelmeet','鋼橋上的會車','Meet on the bridge','arroyo',main(-246),{cruise:49},goods(1320,40))
trip('warbonnet','紅銀車頭駕駛席','Behind the red nose','cab',main(-442),{desk:true,cruise:40})
trip('turquoise','晚餐與夕陽','Dinner in the diner','window',main(1490),{car:7,side:-1,cruise:29,seat:{lateral:2.99,turn:1.04,tilt:-.27,zoom:1}})
trip('roomette','臥鋪看星空','Stars from the sleeper','window',{...main(0),center:rear(-700)},{car:5,side:1,cruise:28,seat:{lateral:2.57,turn:.53,tilt:.04,zoom:1}})
trip('tailcar','尾車看歸途','Looking back','window',main(716),{car:9,side:1,cruise:36,seat:{lateral:0,turn:-1.63,tilt:0,zoom:1}})
trip('cupola','守車瞭望台','Through the cupola','window',goods(1130),{car:11,side:1,cruise:39,seat:{lateral:1.4,turn:1.38,tilt:-.05,zoom:1}})
trip('hilevel','1956・船長號','1956 · El Capitan','window',main(1251,'CAPITAN'),{car:4,side:-1,cruise:37})
trip('northern','2926 號蒸汽之旅','Steam with 2926','follow',main(1000,'2926',28),{side:-1,cruise:34})
export const room:Layout={
  id:'06',title:['美國西部・超級酋長號','Red Mesa · Super Chief'],postmark:'Red Mesa',scale:160,gauge:9,
  table:[width,914,depth],room:[7160,3040,3960],door:{x:-1950,width:940},
  light:{sun:[.55,1,.51],strength:1.12,fill:.76,keyColor:[1.14,1,.83],skyColor:[.938,.985,1.114]},
  circuits,traffic:starter,stock,catalogue,products,shots,journeys,
  shortcuts:['depot','arroyo','redrock','road66','all','top'],
  signs:[['ALBUQUERQUE','阿布奎基・西行起點','Albuquerque departure'],
    ['ROUTE 66','公路旅館與加油站','Motor court and filling station'],
    ['GALLUP','蓋洛普・第 17 次通過','Gallup · No. 17 passes'],
    ['SUPER CHIEF','尾車發光名牌','Illuminated drumhead']]
}
