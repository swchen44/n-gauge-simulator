import type { Layout, Stock } from '../../core/types.ts'
import { circuits,front,town,highX,highZ } from './tracks.ts'
import { visitors } from './formations.ts'
import { catalogue } from './archive.ts'
import { products } from './products.ts'

// Individual pitches and bogie centres are modelling estimates. The complete
// 383 is constrained to the 864 mm published coupled length.
const stock:Stock[]=[
  {id:'383',voice:'air',pitch:.921,title:['383 系・信濃','383 • Shinano'],sku:'10-1781',livery:'#e4762a',
    detail:['六輛特急，長野端是流線型觀景車頭。基本組全長 864 mm，原廠最小半徑 R249。','Six-car express with a panoramic Nagano-end cab. The maker specifies 864 mm overall and a minimum radius of 249 mm.'],
    // KATO specifies a curve-driven tilting shell. The leverage, pivot
    // plane and maximum angle here are our clearance-tested estimates.
    tilt:{leverage:.121,maxDegrees:2.15,axis:7.34,shoe:33.53},
    lengths:[148,142,142,142,142,148],pivot:95.5,wheelbase:15,width:19.4,window:{car:1,x:4.1,y:16.3,z:4.35},windowPositions:{0:10.11,5:-3.72},pantos:[1,3],minRadius:249,estimated:false},
  {id:'313',voice:'reed',pitch:.974,title:['313 系・普通','313 • Local'],sku:'10-1928',livery:'#309184',
    detail:['3000 番台雙節編組，動力車有兩具集電弓。全長估計 270 mm，原廠最小半徑 R249。','Two-car 3000 series with twin pantographs. About 270 mm coupled. KATO specifies a minimum radius of 249 mm.'],
    lengths:[135,135],pivot:92,wheelbase:14,width:19.6,window:{car:0,x:-26.825,y:17.53,z:4.65},windowPositions:{1:-16.175},pantos:[0,0],minRadius:249,estimated:true}
]
export const room:Layout={
  id:'01',title:['日本山城・溪谷驛前','Minasegawa Valley'],scale:150,gauge:9,
  postmark:'水瀬川駅',table:[5000,1000,2500],room:[6100,2820,3600],door:{x:-2020,width:850},
  light:{sun:[-.63,1,.37],strength:.84,fill:.71},
  circuits,stock:[...stock,...visitors],products,catalogue,
  shortcuts:['station','platform','valley','all'],
  signs:[
    ['水瀬川駅 ・ みなせがわ','水瀨川站','Minasegawa Station'],['杉峠','杉峠站','Sugitōge Station'],
    ['きっぷうりば・時刻表','售票處・時刻表','Ticket office · timetable'],
    ['駅弁 ・ 木曽の味','鐵路便當・木曾風味','Kiso station lunches'],['出口 ・ 改札口','出口・驗票口','Exit and ticket gates'],
    ['上出 ・ 下出','上行・下行出發號誌','Up / down departure signals'],['非常 ・ 高圧','緊急・高壓電','Emergency / high voltage'],
    ['タクシーのりば','計程車招呼站','Taxi stand'],['駅前 水瀬川','水瀨川站前','Minasegawa station square'],
    ['みなせ交通 ・ 杉峠行','水瀨交通・開往杉峠','Minase Transit · for Sugitōge'],['のりば','乘車處','Boarding point'],
    ['貸自転車','腳踏車出租','Bicycle hire'],['水瀬医院','水瀨診所','Minase clinic'],['天然水','天然泉水','Spring water'],
    ['木曽茶・牛乳','木曾茶與牛奶','Kiso tea and milk'],
    ['しなの ・ 号車','信濃號・車廂編號','Shinano express / car number'],['松本 ・ ワンマン','松本・一人乘務','Matsumoto / driver only'],
    ['御菓子司 山の月','山之月和菓子','Yama no Tsuki sweets'],['栗きんとん','栗子泥和菓子','Sweet chestnut paste'],
    ['丸源青果 ・ 旬の野菜','丸源蔬果・當季蔬菜','Marugen seasonal produce'],['手打そば 木曽路','木曾路手打蕎麥麵','Kisoji handmade soba'],
    ['御宿 川せみ','翠鳥旅館','Kingfisher Inn'],['喫茶 あずさ','梓咖啡館','Azusa coffee house'],
    ['水瀬模型店 ・ Ｎゲージ','水瀨模型店・N 規鐵道','Minase model shop · N gauge'],['珈琲','咖啡','Coffee'],
    ['たばこ 中村商店','中村商店・菸品','Nakamura tobacconist'],['山の郵便局','山間郵局','Mountain post office'],
    ['木曽地酒店','木曾地方酒舖','Kiso sake shop'],['理容 森田','森田理髮廳','Morita barber'],
    ['写真館 光','光照相館','Hikari photo studio'],['みどり薬局','綠藥局','Midori pharmacy'],
    ['木曽倉庫','木曾倉庫','Kiso warehouse'],['第一楓隧道 ・ 第二楓隧道','第一、第二楓隧道','Maple Tunnels 1 and 2'],
    ['杉峠隧道','杉峠隧道','Sugitōge Tunnel'],
    ['森林鉄道の記憶・木曽森林鉄道 運材列車','林鐵記憶・木曾森林鐵道運材列車','Memories of the Kiso Forest Railway · timber train'],
    ['木曽ひのきと人を運ぶ','載運木曾檜木，也載人','Carrying Kiso cypress and people'],
    ['木曽路 ひとやすみ','木曾路休憩亭','A break on the Kiso trail'],
    ['お品書き・二八そば','菜單・二八蕎麥麵','Menu · 80% buckwheat noodles'],
    ['山菜・ざる・月見・とろろ','山菜、竹簍涼麵、月見蛋、山藥泥','Wild greens, chilled noodles, egg, grated yam'],
    ['歓迎・地酒','歡迎光臨、當地清酒','Welcome · local sake'],
    ['珈琲と本 森の灯・古書','森燈書店咖啡・舊書','Forest Light books and coffee · used books'],
    ['桧細工 みね屋','峰屋檜木工藝','Mineya cypress crafts'],
    ['山菜料理 ふき','款冬山菜料理','Fuki wild greens'],
    ['山の宿 杉見・民宿','杉見民宿','Sugimi guest house'],
    ['みそ・漬物 中野','中野味噌醬菜','Nakano miso and pickles'],
    ['直売所・朝どり野菜','農產直賣所・清晨採收的蔬菜','Farm stall · vegetables picked this morning'],
    ['ピーマン・人参・きゅうり・キャベツ・トマト','青椒、紅蘿蔔、小黃瓜、高麗菜、番茄','Peppers, carrots, cucumbers, cabbage and tomatoes']
  ],
  traffic:[
    {stock:'383',circuit:'A',center:1736+298,dir:-1,speed:13,hold:0},
    {stock:'313',circuit:'B',center:1736-50,dir:1,speed:0,hold:6.8}
  ],
  shots:[
    {id:'station',name:['車站斜景','Station'],eye:[-352,202,1425],target:[-5,14,955],fov:26,focus:526,aperture:.9},
    {id:'platform',name:['月台近景','Platform'],eye:[-261,46,1110],target:[-98,13,front-5],fov:26,focus:166,aperture:2.35},
    {id:'farewell',name:['月台送行','Waving goodbye'],eye:[-537,26,1029],target:[-475,13,997],fov:30,focus:66,aperture:.34},
    {id:'opposite',name:['月台對面','Across the tracks'],eye:[-212,32,1092],target:[-93,14,1006],fov:29,focus:125,aperture:1.12},
    {id:'street',name:['驛前商店街','Shop street'],eye:[-173,107,960],target:[-50,17,town-191],fov:32,aperture:.942},
    {id:'valley',name:['朱橋溪谷','Red bridge'],eye:[-2660,296,271],target:[-2172,5,-28],fov:39,aperture:1.1},
    {id:'creek',name:['溪邊釣客','Trout stream'],eye:[-2198,-70,-15],target:[-2135,-82.76,-10.9],fov:30.5,focus:57,aperture:.26},
    {id:'crossing',name:['平交道','Crossing'],eye:[-1036,109,1204],target:[-1052,9,983],fov:41,focus:201,aperture:1.14},
    {id:'switch',name:['站前道岔','Station turnout'],eye:[1265,56,1096],target:[1164,-1,1013],fov:36,aperture:.25},
    {id:'bridge',name:['桁架橋','Truss'],eye:[-highX-302,170,highZ-240],target:[-highX,76,highZ],fov:33,aperture:1.75},
    {id:'tunnel',name:['山洞口','Portals'],eye:[2223,119,531],target:[2361,11,308],fov:31,focus:268,aperture:1.31},
    {id:'bend',name:['出洞彎道','Banked express'],eye:[2298.706,22,646.455],target:[2347,12.5,505.754],fov:23,focus:135.2,aperture:.6},
    {id:'service',name:['掀開山蓋','Tunnel cutaway'],eye:[2698,925,-62],target:[2217,25,-77],fov:44,aperture:.22,cutaway:true},
    {id:'fields',name:['梯田聚落','Rice terraces'],eye:[820,475,-1700],target:[405,25,-715],fov:35,aperture:.8},
    {id:'produce',name:['清晨直賣所','Farm stall'],eye:[-84.6,82.73,-735],target:[-91,76.47,-695.61],fov:35,focus:36,aperture:.193},
    {id:'all',name:['模型室全景','Whole room'],eye:[-394,3032,3982],target:[-57,-31,-121],fov:42.5,aperture:0},
    {id:'top',name:['桌面俯視','Overhead'],eye:[0,4460,11],target:[0,-7,0],fov:42.57,aperture:0},
    {id:'power',name:['桌下調速器','Control shelf'],eye:[572,-164,1655],target:[475,-313,1164],fov:40,aperture:.61},
    {id:'wagashi',name:['和菓子店轉角','Sweet shop'],eye:[182,41,828],target:[90,20,737],fov:34,focus:122,aperture:.597},
    {id:'entrance',name:['站前階梯','Station steps'],eye:[-48,20.55,786],target:[-23.45,18.5,861],fov:37,focus:74,aperture:.37},
    {id:'gate',name:['驗票口','Ticket gate'],eye:[-26.81,15.88,923],target:[-21.85,14.6,892],fov:41,focus:30.5,aperture:.17},
    {id:'heritage',name:['林鐵紀念步道','Forest railway walk'],eye:[613,42,1077],target:[522,14,1164],fov:31,focus:121,aperture:.48},
    {id:'night',name:['夜間車站','After dark'],eye:[-352,202,1425],target:[-5,14,955],fov:26,focus:526,aperture:.9,night:true}
  ]
}
