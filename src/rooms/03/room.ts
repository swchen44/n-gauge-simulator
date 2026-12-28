import type {Layout,Shot,Journey} from '../../core/types.ts'
import {circuits,at,site,folds,width,depth,summit} from './tracks.ts'
import {products} from './products.ts'
import {catalogue,stock} from './stock.ts'
import {type V3} from '../../core/geometry.ts'

const shots:Shot[]=[]
function scene(id:string,a:string,b:string,eye:V3,target:V3,fov=31,aperture=.73,props:Partial<Shot>={}){
  shots.push({id,name:[a,b],eye,target,fov,aperture,frameAspect:1.68,...props})
}
scene('station','嘉義北端月台','North end of Chiayi',[-1317,57,940],[-1553,23,799],29.2,.43)
scene('all','全山鳥瞰','The whole mountain',[-150,2960,5170],[0,117,55],33.49,1.68)
scene('chiayi','嘉義站・上山月台','Chiayi boarding point',[-1909,58,900],[-1707,24,810],31,.28)
scene('beimen','北門車庫','Beimen depot',[-1341,109,940],[-1130,27,760],35,.49)
scene('gate','平交道旁','By the crossing',[-795,43.9,954],[-889,18,819],27,.24)
scene('zhuqi','竹崎木站房','Zhuqi in mint green',[-412,73,944],[-238,26,773],33,.43)
scene('riverside','竹崎溪橋','River below Zhuqi',[399,100,1124],[184,16,822],30,.47)
scene('spiral','獨立山螺旋','Dulishan spiral',[2249,914,1815],[1220,195,335],31.6,1.41)
scene('cedars','林間小站','Forest stop',[1045,281,718],[1145,228,578],30,.37)
scene('valley','出谷高架橋','Out of the spiral',[372,367,898],[785,261,148],28,.88)
scene('town','奮起湖全景','Fenqihu from above',[-1098,547,845],[-659,325,316],31,.82)
scene('fenqihu','奮起湖月台','Fenqihu platform',[-399,358,485],[-688,323,341],25,.42)
scene('lunch','鐵路便當','Platform lunch',[-607,329,345],[-638,323.6,327],41,.092)
scene('tea','茶園與柳杉','Tea and cedar',[-1847,586,715],[-1445,331,99],33,.81)
scene('wall','火車碰壁','A reversing train',[1890,623,425],[1368,425,-169],30,.64)
scene('divide','雲霧分道','Switchbacks in the mist',[-1258,686,-35],[-1441,482,-364],29,.53)
scene('shenmu','神木站','Shenmu station',[925,625,-392],[1193,546,-563],30,.47)
scene('giants','巨木群棧道','Cypress boardwalk',[1605,563,-520],[1683,584,-541],61,.14)
scene('alishan','阿里山車站','Alishan station',[-1723,718,-407],[-1441,612,-706],31,.57)
scene('sakura','沼平春櫻','Cherry blossom at Zhaoping',[-785,699,-685],[-563,625,-886],32,.41)
scene('zhushan','祝山雲浪屋頂','Wave roof at Zhushan',[974,757,-732],[1358,summit+23,-833],28,.62,{panorama:true})
// The lens still faces the distant peak. Pivot just beyond the railing
// so a first drag moves gently and keeps the panoramic background.
scene('sunrise','祝山觀日坪','Zhushan sunrise terrace',[1598,summit+52,-935],[1576.5,summit+55.25,-1078.75],51,.035,{panorama:true,focus:581.54})
scene('top','俯瞰全圖','Overhead',[0,7050,-28],[0,220,-29],27.6,0)
scene('service','山體透視','Inside the mountain',[-270,1983,3682],[0,245,-57],32,.46,{cutaway:true})
scene('night','燈火奮起湖','Lanterns in Fenqihu',[-1103,473,706],[-697,329,313],30,.61,{night:true})

const journeys:Journey[]=[]
function trip(id:string,zh:string,en:string,view:string,s:number,speed=26,hold=0,desk=false,side:-1|1=-1,cruise=39){
  journeys.push({id,title:[zh,en],view,line:'A',starts:[{circuit:'A',stock:stock[0].id,center:s,speed,hold}],desk,side,cruise})
}
const here=(id:string)=>site(id).s
trip('chiayi','嘉義出發','Leave Chiayi','cab',here('chiayi'),0,4,true)
trip('bridge','小火車過溪','River crossing','riverside',at('river',.21),24)
trip('dulishan','繞上獨立山','Spiral up Dulishan','follow',at('spiral2',.07),22)
trip('forest','林間穿洞','Tunnel under the cedars','cab',at('spiral3',.755),24,0,true)
trip('canyon','高架彎橋','Mountain viaduct','valley',at('highBridge',.155))
trip('fenqihu','奮起湖便當','Lunch at Fenqihu','fenqihu',here('fenqihu')-174,22)
trip('zhizi','火車碰壁','Change ends on the grade','cab',folds[0]-167,22,0,true)
trip('shenmu','神木站折返','Reverse at Shenmu','shenmu',here('shenmu')-235,26)
trip('alishan','從阿里山上祝山','Take the sunrise branch','follow',here('alishan'),0,4)
trip('cherry','春櫻車窗','Cherry blossom window','window',here('zhaoping')-117,12,0,false,1,16)
trip('zhushan','進站祝山','Arrive at Zhushan','zhushan',here('zhushan')-248,23)
trip('sunrise','下車看日出','Walk to sunrise','sunrise',here('zhushan'),0,0)
export const room:Layout={
  id:'03',title:['阿里山・森林鐵路','Alishan Forest Railway'],postmark:'Alishan',scale:150,gauge:9,
  table:[width,865,depth],room:[5450,2910,3330],door:{x:-1480,width:920},
  light:{sun:[-.82,1,.73],strength:1.018,fill:.675,keyColor:[1.075,1,.917],skyColor:[.895,.993,1.12]},
  circuits,stock,catalogue,products,shots,journeys,
  traffic:[{stock:stock[0].id,circuit:'A',center:here('chiayi'),dir:1,speed:0,hold:7}],
  shortcuts:['station','spiral','fenqihu','zhushan','all','top'],
  signs:[['嘉義','平地起點','Chiayi'],['奮起湖','山城車站','Fenqihu'],['神木','第三分道','Shenmu'],['觀日坪','日出觀景台','Sunrise terrace'],['祝山','山頂終點','Zhushan terminus']]
}
