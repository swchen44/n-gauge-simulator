import type {Layout,Shot,Journey} from '../../core/types.ts'
import {circuits,width,depth,boarding,arrival,lineS} from './tracks.ts'
import {products} from './products.ts'
import {catalogue,stock} from './stock.ts'
import type {V3} from '../../core/geometry.ts'

const shots:Shot[]=[]
function scene(id:string,a:string,b:string,eye:V3,target:V3,fov=31,aperture=.6,props:Partial<Shot>={}){
  shots.push({id,name:[a,b],eye,target,fov,aperture,frameAspect:1.68,...props})
}
scene('station','北海堤上','On the causeway',[288,85,349],[0,5,129],28,.44)
scene('all','北海全景','Sea and islands',[0,2640,5390],[0,-35,0],32,1.1)
scene('niebuell','尼比爾・大陸端','Niebüll terminal',[-1550,95,407],[-1401,14,76],33,.58)
scene('load','開上運車列車','Drive aboard',[-1166,72,322],[-1360,9,175],32,.32)
scene('marsh','防潮堤牧場','Sheep on the dike',[-1240,106,-134],[-1086,17,-301],31,.34)
scene('klanx','克蘭克斯比爾','Klanxbüll',[-889,69,303],[-1009,17,92],31,.256)
scene('watt','退潮水道','Tidal creeks',[-545,472,895],[60,-20,124],34,1.22)
scene('boat','潮溝裡的捕蝦船','Shrimp cutter',[355,28,750],[210,-19,607],30,.212)
scene('birds','灘地水鳥','Waders on the flats',[-453,1,583],[-359,-34,454],29,.21)
scene('meet','海堤會車','Passing trains',[641,43,238],[249,10,144],23,.26)
scene('beacon','利斯特東燈塔','List Ost lighthouse',[421,113,-67],[629,76,-327],35,.45)
scene('keitum','凱圖姆茅屋','Keitum cottages',[1537,84,-88],[1326,21,-260],32,.4)
scene('isle','迎著西風','Into the westerly wind',[1181,142,554],[1503,11,142],34,.62)
scene('westerland','韋斯特蘭站','Westerland station',[1210,81,318],[1425,19,51],30,.35)
scene('unload','駛向島上','Drive onto Sylt',[1665,62,328],[1545,12,181],31,.26)
scene('top','俯瞰全圖','Overhead',[0,6850,0],[0,-31,-1],28,0)
scene('service','海堤檢修','Under the causeway',[-218,1627,4861],[0,-91,0],35,0,{cutaway:true})
scene('beach','沙丘藤椅','Strandkorb beach',[774,19,632],[900,-4,545],29,.24)
scene('light','燈室與風向','Lantern room',[541,153,-255],[629,129,-327],26,.23)
scene('night','北海夜航','After dark',[388,110,592],[558,11,59],35,.78,{night:true})

const journeys:Journey[]=[
  {id:'shuttle',title:['開車搭火車，前往敘爾特','Drive aboard for Sylt'],view:'load',line:'A',cruise:84,
    starts:[{circuit:'A',stock:'SYLT',center:boarding,speed:0,hold:12},{circuit:'B',stock:'WATTIC',center:arrival,speed:0,hold:11}]},
  {id:'deich',title:['司機席・駛上海堤','Drive the causeway'],view:'cab',line:'A',desk:true,
    starts:[{circuit:'A',stock:'SYLT',center:lineS(-1260),speed:53,hold:0}]},
  {id:'yellow',title:['黃車裡的北海','Sea from the yellow car'],view:'window',side:1,line:'A',cruise:48,
    starts:[{circuit:'A',stock:'SYLT',center:lineS(-660),speed:32,hold:0}]},
  {id:'watt',title:['城際客車窗邊','Intercity at the window'],view:'window',side:-1,line:'B',cruise:50,
    starts:[{circuit:'B',stock:'WATTIC',center:lineS(790),speed:37,hold:0},{circuit:'A',stock:'SYLT',center:lineS(-1114),speed:56,hold:0}]},
  {id:'auto',title:['藍色運車列車','Blue car train'],view:'follow',line:'A',
    starts:[{circuit:'A',stock:'BLAU',center:lineS(-822),speed:52,hold:0}]},
  {id:'opening',title:['1927・海堤通車日','Opening day · 1927'],view:'klanx',line:'A',cruise:24,single:true,
    starts:[{circuit:'A',stock:'DEICH27',center:lineS(-1273),speed:14,hold:0}]}
]
export const room:Layout={
  id:'04',title:['德國北海・潮汐鐵道','North Sea · Sylt railway'],postmark:'Sylt',scale:160,gauge:9,
  table:[width,900,depth],room:[6450,2950,3100],door:{x:-1860,width:910},
  light:{sun:[-.63,1,.83],strength:1.038,fill:.711,keyColor:[1.053,1,.906],skyColor:[.876,.981,1.13]},
  circuits,stock,catalogue,products,shots,journeys,
  traffic:[{stock:'SYLT',circuit:'A',center:lineS(-305),dir:1,speed:35,hold:0},
           {stock:'WATTIC',circuit:'B',center:lineS(642),dir:-1,speed:49,hold:0}],
  shortcuts:['station','load','watt','beacon','all','top'],
  signs:[['Niebüll','尼比爾・大陸端','Mainland terminal'],['Klanxbüll','克蘭克斯比爾・海堤前最後一站','Last stop before the sea'],
    ['Westerland (Sylt)','韋斯特蘭・島上終點','Island terminal'],['Autozug','汽車運輸列車','Car shuttle'],['Watt','潮間帶','Tidal flats']]
}
