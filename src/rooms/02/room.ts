import type {Layout,Shot} from '../../core/types.ts'
import {room as minase} from '../01/room.ts'
import {circuits,width,depth} from './tracks.ts'
import {products} from './products.ts'
import {onThisTable} from './materials.ts'
import {slices,front,back} from './outline.ts'
import {swiss,swissAlbum,swissProducts} from './stock.ts'
import {journeys} from './journeys.ts'

export const reader:Shot={id:'reader',name:['月台讀報','The morning paper'],frameAspect:1.53,
  eye:[-895.53,14.365,602.64],target:[-889.24,9.991,590.51],fov:30,focus:12.64,aperture:.113}

export const room:Layout={
  id:'02',title:['鷹谷・鐘堡山線','Falkental Alpine Railway'],scale:150,gauge:9,
  postmark:'Falkental',table:[width,906,depth],room:[4030,2630,3080],door:{x:-1220,width:820},rightReserve:165.5,
  outline:[...slices(24).map(x=>[x,front(x)] as [number,number]),
    ...slices(24).reverse().map(x=>[x,back(x)] as [number,number])],
  light:{sun:[-1.09,1,.72],strength:1.036,fill:.608,keyColor:[1.065,1,.934],skyColor:[.9,.974,1.13]},
  circuits,stock:[...swiss,...minase.stock],products:[...products,...swissProducts,...minase.products].map(onThisTable),
  catalogue:[...swissAlbum,...minase.catalogue],
  journeys,
  shortcuts:['timber','station','viaduct','all'],
  signs:[
    ['Falkental','鷹谷站','Falkental Station'],['Felsgalerie','岩廊站','Felsgalerie Station'],
    ['Belvedere','眺望台站','Belvedere Station'],['Bahnhofplatz','站前廣場','Station square'],
    ['Ausgang','出口','Exit'],['Gleis','月台','Platform'],['Bäckerei','麵包坊','Bakery'],
    ['Gasthaus zur Krone','皇冠旅店','Crown Inn'],['Burgkapelle','城堡禮拜堂','Castle chapel']
  ],
  traffic:[
    {stock:'GEX',circuit:'A',center:-190,dir:1,speed:37,hold:0},
    {stock:'BB30',circuit:'B',center:105,dir:1,speed:24,hold:0},
    {stock:'HEIDI',circuit:'C',center:210,dir:1,speed:0,hold:7.8},
    {stock:'ALLEGRA',circuit:'D',center:1075,dir:-1,speed:43,hold:0}
  ],
  shots:[
    {id:'terraces',name:['三層山線','Three levels in the Alps'],frameAspect:1.72,
      eye:[-994,410,1240],target:[171,228,45],fov:32.26,focus:1532,aperture:2.34},
    {id:'all',name:['山線全景','The Alpine room'],frameAspect:1.67,eye:[-124,700,3165],target:[0,-39,46],fov:35.65,aperture:.48},
    {id:'valley',name:['四列車的早晨','A morning with four trains'],frameAspect:1.57,
      eye:[-1343,203,879],target:[-556,85,471],fov:28.15,focus:898,aperture:1.09},
    {id:'timber',subject:'westbogen',name:['西嶺木棧橋','Westbogen trestle'],eye:[-732,271,556],target:[-301,165,92],fov:25,focus:606,aperture:1.15},
    {id:'viaduct',subject:'krone',frameAspect:1.57,name:['鐘堡石拱橋','Crown viaduct'],eye:[62,368,434],target:[469,267,-23],fov:25,aperture:.96},
    {id:'station',frameAspect:1.61,name:['鷹谷站','Falkental station'],eye:[-607,179,908],target:[-822,17,574],fov:26,aperture:.85},
    {id:'platform',name:['山谷月台','Valley platforms'],eye:[-1167,127,800],target:[-858,16,545],fov:25,aperture:.96},
    reader,
    {id:'porter',name:['行李員的早班','The porter’s morning shift'],frameAspect:1.581,
      eye:[-841.3,14.539,601.9],target:[-849.65,10.363,589.39],fov:39,focus:17.72,aperture:.088},
    {id:'gallery',name:['山腹月台','Inside Felsgalerie'],eye:[304,85,-581],target:[403,81,-606],fov:51,aperture:.089},
    {id:'arcade',subject:'fenster',frameAspect:1.65,name:['岩壁拱窗','Cliff windows'],eye:[207,87,-976],target:[233,77,-661],fov:28.9,aperture:.29},
    {id:'square',name:['老城早市','Market square'],frameAspect:1.59,eye:[-1198,106,288],target:[-969,41,107],fov:38,aperture:.75},
    {id:'cheese',subject:'272533',name:['山地乳酪攤','Alpine cheese stall'],frameAspect:1.61,
      eye:[-918,4.59,114],target:[-902.6,2.431,92],fov:30.2,aperture:.064},
    {id:'orchard',name:['果園來的棚車','Orchard wagon'],frameAspect:1.57,
      eye:[-1053,5.24,108],target:[-1034,2.17,87],fov:29.61,aperture:.072},
    {id:'ibex',subject:'brunnen',name:['北山羊石泉','Ibex fountain'],frameAspect:1.63,
      eye:[-965,12.351,184],target:[-950.4,7.6,141],fov:39.34,aperture:.124},
    {id:'post',subject:'LC3103',frameAspect:1.62,name:['郵局前的老車','The old postbus'],eye:[-868,16,164],target:[-804,5.71,114],fov:27.42,aperture:.165},
    {id:'bahnhof',subject:'16078',frameAspect:1.63,name:['42 路候車站','Route 42'],eye:[-822,23,463],target:[-893,5,412],fov:32,focus:74,aperture:.081},
    {id:'street',name:['車站老街','Bahnhofplatz'],frameAspect:1.59,eye:[-750,43,430],target:[-919,9.77,374],fov:29,aperture:.254},
    {id:'belvedere',name:['眺望台站','Belvedere station'],eye:[903,398,-842],target:[743,337,-663],fov:29,aperture:.64},
    {id:'cafe',subject:'23-245A',frameAspect:1.62,name:['高山咖啡露台','Alpine café terrace'],eye:[812,375,-745],target:[674,331,-616],fov:33,aperture:.47},
    {id:'arch',subject:'eisen',frameAspect:1.54,name:['鷹谷鐵橋','Falkenschlucht'],eye:[248,249,697],target:[414,163,67],fov:29,aperture:.84},
    {id:'ravine',frameAspect:1.62,name:['溪谷雙橋','Talbach twin bridges'],eye:[-237,96,833],target:[-39,-30,445],fov:32,aperture:.85},
    {id:'mill',name:['水磨坊溪橋','Mill brook bridge'],eye:[-1785,66,926],target:[-1329,26,496],fov:26,aperture:1.07},
    {id:'wheel',subject:'mill',name:['老磨坊水輪','The old waterwheel'],eye:[-1279,51,427],target:[-1233,14,265],fov:28.2,aperture:.36},
    {id:'falls',subject:'C1212',name:['拱橋瀑布','Falls at the viaduct'],eye:[342,129,265],target:[420,109,-60],fov:33,aperture:.8},
    {id:'lumber',subject:'272530',name:['木料棚','Lumber yard'],eye:[-1158,22,-183],target:[-1243,8,-206],fov:36,aperture:.31},
    {id:'laundry',subject:'79050',name:['山屋晾衣場','Laundry by the chalets'],eye:[1084,17,523],target:[1055,4,453],fov:32,aperture:.19},
    {id:'portal',name:['雙洞口','Twin portals'],eye:[1606,78,412],target:[1410,18,169],fov:24,aperture:.88},
    {id:'controls',frameAspect:1.62,name:['桌下控制盤','Control shelf'],eye:[-237,-262,1275],target:[-32,-396,551],fov:35,aperture:.71},
    {id:'case',frameAspect:1.69,name:['壁掛收藏','Wall display'],eye:[-915,466,-512],target:[-1126,279,-1468],fov:41,aperture:.62},
    {id:'snow',frameAspect:1.77,name:['雪峰遠景','Snowy peaks'],eye:[231,77,-584],target:[235,80,-728],fov:30.5,aperture:.014,focus:201},
    {id:'steam',name:['海蒂出發','Heidi departs'],eye:[-628,40.4,709],target:[-702,13,616],fov:24.67,frameAspect:1.636,aperture:.215},
    {id:'farm',name:['高山牧場','Alpine pastures'],eye:[-351,244,115],target:[-162,188,-146],fov:28,aperture:.86},
    {id:'castle',subject:'burg',name:['鐘堡山巔','Castle summit'],eye:[757,753,120],target:[811,566,-355],fov:23,aperture:1.43},
    {id:'gate',frameAspect:1.61,name:['鷹徽山門','The falcon gate'],eye:[838.566,538,-249.03],target:[831.394,527.23,-309.61],fov:29,aperture:.088},
    {id:'aisle',name:['桌邊遠眺','End of the table'],frameAspect:1.23,eye:[-2656,1488,891],target:[-331,37,-61],fov:47.27,aperture:.63},
    {id:'top',name:['俯瞰全圖','Overhead'],eye:[0,3711,1],target:[0,20,0],fov:30,aperture:0},
    {id:'service',frameAspect:1.71,name:['山體透視','Inside the mountain'],eye:[-633,1830,2411],target:[0,60,-54],fov:39,aperture:.32,cutaway:true},
    {id:'night',name:['山村夜燈','Lanterns at dusk'],eye:[-532,241,1043],target:[-854,17,501],fov:25,aperture:.91,night:true}
  ]
}
