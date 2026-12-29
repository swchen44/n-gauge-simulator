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

export function programme(id){
  if(id==='05')return {chapters:bellcourt,duration:18,name:'Bellcourt',title:'倫敦・鐘庭與星潮號'}
  if(id==='04')return {chapters:sylt,duration:72,name:'Sylt',title:'德國北海・潮汐鐵道'}
  throw Error('Choose room 04 or 05')
}
