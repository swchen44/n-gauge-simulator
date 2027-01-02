import type {Journey,Layout,Shot,Traffic} from '../../core/types.ts'
import type {V3} from '../../core/geometry.ts'
import {circuits,starter,a,b,width,depth,mae} from './tracks.ts'
import {stock,catalogue} from './stock.ts'
import {products} from './products.ts'

const shots:Shot[]=[]
function scene(id:string,zh:string,en:string,eye:V3,target:V3,fov:number,aperture:number,options:Partial<Shot>={}){
  shots.push({id,name:[zh,en],eye,target,fov,aperture,frameAspect:1.72,panorama:true,...options})
}
scene('romhub','美功・收傘市場','Mae Klong market',[-1037,10.46,560.2],[-1154,12.18,548],37,.135)
scene('maeklong','美功車站','Mae Klong station',[-1251,58,586],[-1486,19,521],32,.235)
scene('thachin','塔欽河渡口','Tha Chin ferry',[810,78,284],[728,2,-80],41,.28)
scene('saltpans','鹽田與風車','Salt pans',[-1324,55,-370],[-881,18,-599],31,.28)
scene('all','河岸全景','The two banks',[150,2920,5390],[0,-22,0],32,.82,{panorama:false})
scene('top','俯瞰全圖','Overhead',[0,6252,1],[0,0,0],29,0,{panorama:false})
scene('folds','棚頂上的市場','Above the awnings',[-575,163,608],[-901,7,550],41,.32)
scene('maeclock','平交道的鈴聲','Crossing bell',[-1143,14,624],[-1176,11,542],53,.095)
scene('palmcanal','椰林水巷','Canal through the palms',[-7,20,844],[-18,4,568],36,.22)
scene('longtail','舢舨與花環','Boats and garlands',[17,-11,393],[-68,-4,226],45,.14)
scene('watyai','金塔與廟埕','The temple courtyard',[-1372,115,339],[-1575,66,2],41,.3)
scene('banlaem','班廉・西岸碼頭','Ban Laem pier',[720,36,186],[533,14,-84],36,.21)
scene('mahachai','馬哈猜魚市','Maha Chai fish market',[888,33,-309],[1004,15,19],34,.25)
scene('fishboats','漁船歸港','Fishing harbour',[806,11,912],[964,0,532],41,.23)
scene('wongwian','翁威揚街角','Wongwian Yai corner',[1211,34,593],[1550,21,514],37,.245)
scene('teak','百葉窗下的模型桌','The teak railway room',[2806,651,1586],[31,109,59],52,.74,{panorama:false})
scene('service','桌下配線','Under-table wiring',[-422,47,1267],[-580,-302,920],53,0,{below:true,cutaway:true,panorama:false})

type Start=Omit<Traffic,'dir'>
const west=(center:number,speed=15,stock='NKF',hold=0):Start=>({stock,circuit:'A',center,speed,hold})
const east=(center:number,speed=36):Start=>({stock:'TACHIN',circuit:'B',center,speed,hold:0})
const journeys:Journey[]=[]
function trip(id:string,zh:string,en:string,view:string,start:Start,props:Partial<Journey>={},other?:Start){
  journeys.push({id,title:[zh,en],line:start.circuit,view,starts:other?[start,other]:[start],...props})
}
trip('umbrella','11:30・收傘看火車','11:30 · Folding market','romhub',west(456),{cruise:16})
trip('fruitride','第二車的水果攤','The fruit stalls from car 2','window',west(605),{car:1,side:1,cruise:15,seat:{lateral:5.75,turn:.29,tilt:-.19,zoom:.94}})
trip('firstlight','晨光裡的駕駛室','Morning in the cab','cab',west(321,12),{desk:true,cruise:21})
trip('coconut','椰林船市','Canal market','palmcanal',west(1589,31),{cruise:37})
trip('saltwind','水藍號・穿越鹽田','Pla · Salt pans','saltpans',west(a.rear+741,39,'PLA'),{cruise:39})
trip('boatmail','兩岸的接力','Two trains and a boat','thachin',west(a.pier-337,32),{},east(b.pier+310,30))
trip('lastmarket','尾車回望・再開市','Last car · Reopening','window',west(1040,15),
  {car:2,side:-1,cruise:15,seat:{lateral:6.58,turn:-.79,tilt:-.12,zoom:.94}})
trip('fishdock','清晨魚市・馬哈猜','Maha Chai at dawn','mahachai',east(b.pier+348),{cruise:32})
trip('lanternboat','夜市亮燈','Evening lanterns','maeklong',west(mae,0,'NKF',5))
export const room:Layout={
  id:'08',title:['泰國・美功鐵道市場','Thailand · Mae Klong Market'],postmark:'Mae Klong',scale:150,gauge:9,
  table:[width,940,depth],room:[6620,3100,3920],door:{x:-1710,width:920},
  light:{sun:[-.36,1,.53],strength:1.09,fill:.89,keyColor:[1.077,1,.925],skyColor:[.93,1.012,1.094]},
  circuits,traffic:starter,stock,catalogue,products,shots,journeys,shortcuts:shots.slice(0,6).map(s=>s.id),
  signs:[['แม่กลอง','美功','Mae Klong'],['ตลาดร่มหุบ','收傘市場','Folding umbrella market'],['บ้านแหลม','班廉','Ban Laem'],
    ['มหาชัย','馬哈猜','Maha Chai'],['วงเวียนใหญ่','翁威揚','Wongwian Yai'],['ท่าเรือ','渡船碼頭','Ferry pier']]
}
