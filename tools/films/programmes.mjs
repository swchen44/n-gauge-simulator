export const sylt=[
 [0,'SYLT    /    DEUTSCHLAND','德國北海・潮汐鐵道'],
 [4,'01    /    NIEBÜLL','開車上火車'],
 [14,'02    /    SYLT SHUTTLE','坐穩了，準備出發'],
 [18,'03    /    KLANXBÜLL','離開陸地'],
 [22,'04    /    WATTENMEER','從黃車裡看北海'],
 [27,'05    /    INTERCITY','海堤會車'],
 [30,'06    /    LIST OST','燈塔與沙丘'],
 [36,'07    /    WESTERLAND','駛進島上終點站'],
 [41,'08    /    SYLT','連人帶車抵達敘爾特'],
 [51,'KLANXBÜLL    /    1. JUNI 1927','回到海堤通車日'],
 [58,'WATTENMEER    /    EBBE & FLUT','潮水漫過木樁'],
 [65,'N GAUGE SIMULATOR    /    04','夜幕下的北海']
]

export const bellcourt=[
 [0,'BELLCOURT   /   LONDON','倫敦・鐘庭總站'],
 [6,'THAMES   /   LONDON','星潮號與子午郵車'],
 [13,'BAKER’S YARD   /   LONDON','麵包巷與九孔橋']
]

export const mesa=[
 [0,'ALBUQUERQUE    /    NEW MEXICO','阿布奎基・西行特快'],
 [5,'ARROYO    /    SANTA FE','乾河谷鋼橋會車'],
 [11,'RED MESA    /    SUPER CHIEF','紅岩下的超級酋長號'],
 [16,'PLEASURE DOME    /    501','從玻璃穹頂看峽谷'],
 [21,'DINER    /    603','夕陽下的餐車'],
 [26,'GALLUP    /    19:42','夜行蓋洛普']
]

export const ofoten=[
 [0,'OFOTBANEN    /    68° N','北歐・極光雪國鐵道'],
 [4,'NARVIK    /    CLASS 69','納爾維克・追光列車'],
 [10,'IN THE CAB    /    SNOW SHED','迎向風雪的駕駛室'],
 [15,'ROMBAK    /    FJORD CROSSING','峽灣鋼橋會車'],
 [21,'IORE    /    68 WAGONS','來自瑞典的鐵礦列車'],
 [26,'SUMMER    /    MIDNIGHT SUN','夏夜的午夜太陽'],
 [31,'WINTER    /    NORTHERN LIGHTS','雪廊之外・第一道極光'],
 [37,'KATTERAT    /    373 m','卡特拉特山中站'],
 [42,'BY THE FIRE    /    GÁTTERAK','在營火邊等候'],
 [46,'N GAUGE SIMULATOR    /    07','雪夜的觀景台']
]
export const maeklong=[
 [0,'MAE KLONG    /    11:30','美功・火車穿過市場'],
 [7,'ROM HUP    /    27 PAIRS','車頭前方收棚，車尾過後開市'],
 [12,'CAR 02    /    WINDOW SEAT','第二車窗邊的水果攤'],
 [16,'ON FOOT    /    ROM HUP','下車逛逛收傘市場'],
 [20,'NKF    /    1227','換到 1227 號的駕駛座'],
 [25,'ORCHARD CANAL    /    LONG-TAIL BOATS','椰林水巷與長尾船'],
 [30,'GOLDEN CHEDI    /    TEMPLE COURT','金色佛塔旁的廟埕'],
 [34,'PLA    /    SALT PANS','水藍號駛過鹽田'],
 [39,'BAN LAEM    /    MAHA CHAI','兩列火車，隔一條河'],
 [45,'THA CHIN    /    FERRY','搭渡船到對岸換車'],
 [50,'MAHA CHAI    /    FISH MARKET','馬哈猜・清晨魚市'],
 [55,'MAE KLONG    /    EVENING','夜色裡的美功車站'],
 [60,'N GAUGE SIMULATOR    /    08','柚木房間裡的泰國鐵道']
]
export function programme(id){
  if(id==='08')return {chapters:maeklong,duration:65,name:'Mae-Klong',title:'泰國・美功鐵道市場'}
  if(id==='07')return {chapters:ofoten,duration:52,name:'Ofoten',title:'北歐・極光雪國鐵道'}
  if(id==='06')return {chapters:mesa,duration:32,name:'Red-Mesa',title:'美國西部・紅岩落日'}
  if(id==='05')return {chapters:bellcourt,duration:18,name:'Bellcourt',title:'倫敦・鐘庭與星潮號'}
  if(id==='04')return {chapters:sylt,duration:72,name:'Sylt',title:'德國北海・潮汐鐵道'}
  throw Error('Choose room 04, 05, 06, 07 or 08')
}
