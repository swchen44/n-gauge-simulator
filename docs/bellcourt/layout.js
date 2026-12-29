// Dimensions of the study in model mm. Origin at the back left of the
// board, X to the right, Z towards the public, road surface at Y = 0.
export const plan={
  width:5000,depth:2200,scale:148,gauge:9,rail:64,radius:450,
  start:525,end:4475,front:1640,rear:155,flex:914,
  city:[660,1610],school:[3620,4420],arch:[3250,3520],
  street:2105,river:[2510,3170],hub:3130
}
// Pitches include coupling room. The model represents one train and
// a single live oval. Additional lines inside the shed are display rails.
export const pitches=[78,44,112,112,112,112]
export const trainLength=pitches.reduce((a,b)=>a+b,0)
const {front,rear,radius:R,start,end,city,school}=plan
const straight=end-start,side=front-rear-2*R,q=Math.PI*.5*R
export const length=2*(straight+side)+4*q
export const count=Math.ceil(length/plan.flex)
export const leave=(city[0]+city[1]+trainLength)*.5-start
export const arrive=(school[0]+school[1]+trainLength)*.5-start
const mod=(s,t)=>(s%t+t)%t
export function pose(s){
  let d=mod(s,length),x=start,z=front
  for(let i=0;i<4;i++){
    const a=i*Math.PI*.5,n=i%2?side:straight
    if(d<=n)return {x:x+d*Math.cos(a),z:z-d*Math.sin(a),a}
    x+=n*Math.cos(a);z-=n*Math.sin(a);d-=n
    const arc=a+Math.min(q,d)/R
    x+=R*(Math.sin(arc)-Math.sin(a))
    z+=R*(Math.cos(arc)-Math.cos(a))
    if(d<=q)return {x,z,a:arc}
    d-=q
  }
  return {x:start,z:front,a:0}
}
// Build each vehicle's chord through its two axle centres. The angle
// convention matches the Three.js +Y rotation of a local +X forward vector.
export function vehicles(nose){
  let s=nose
  return pitches.map((pitch,i)=>{
    const mid=s-pitch*.5,axle=i===0?23:i===1?12:36
    s-=pitch
    const a=pose(mid-axle),b=pose(mid+axle)
    return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,a:Math.atan2(a.z-b.z,b.x-a.x),axle}
  })
}
export const letter=n=>String(n).padStart(2,'0')
export const stops=[
  {id:'exterior',name:'站前廣場',label:'鐘庭站前廣場',en:'Bellcourt Square',time:'12:42',point:[1148,1982],s:leave,
    story:'雨剛停，石板路上還留著一串馬蹄印。沿著花攤走，越過雙層馬車停靠的雨棚，鐘塔底下那道高拱門就是入口。',
    detail:'看紅磚牆的砂岩腰帶、窗下煤痕，還有旅館二樓只拉開一半的窗簾。',view:'看站前立面'},
  {id:'hall',name:'大車站',label:'鐘庭總站',en:'London Bellcourt',time:'12:55',point:[1135,1490],s:leave,
    story:'頭頂的玻璃拱棚把陽光切成一道道斜線。月台上，一家人正向第一次離家上學的孩子道別。列車長剪下一枚星形票孔，把車票還給你。',
    detail:'牽引列車的是墨綠色「星潮號」。煤水車的金星，會在旅程終點再出現。',view:'走進玻璃拱棚'},
  {id:'street',name:'磚拱街',label:'麵包巷的高架橋',en:'Baker’s Yard',time:'12:57',point:[2105,1900],s:1910,
    story:'列車從二樓窗外滑過。刷成綠色的麵包店剛出爐，修輪匠推開了拱洞下的木門。望過成排煙囪，伯爵宮大摩天輪慢慢露出一半。',
    detail:'去程坐左側看摩天輪，轉身看右側的曬衣繩。回到地面，能沿街走過火車下方。',view:'走過橋下街道'},
  {id:'river',name:'泰晤士河',label:'一點鐘以前',en:'The Westminster Reach',time:'12:59',point:[2823,1290],s:2534,
    story:'車輪踏上鐵橋，聲音忽然變空。從左側柚木窗框看出去，西敏宮的大鐘塔越過拖船和煤駁。有人把懷錶靠近玻璃，等著對時。',
    detail:'沿線剪接了倫敦不同區域。摩天輪先從煙囪後探出，過橋時改由鐘塔佔據車窗中央。',view:'坐到車窗邊'},
  {id:'gate',name:'報時所',label:'慢了一拍的紅球',en:'Meridian Lock',time:'13:00',point:[3200,1820],s:2750,
    story:'岸上的報時球落到底。過了一拍，右側車窗裡的紅球卻自己升起，停在車票的星孔上。列車駛入星拱，車內的黃銅燈一盞盞亮起。',
    detail:'魔法從時間差開始。現實中的格林威治報時球只報時，延遲升起的倒影是這條線的想像。',view:'看河岸星拱'},
  {id:'academy',name:'學院站',label:'星潮魔法學院站',en:'Tidemere College',time:'暮色',point:[4020,1330],s:arrive,
    story:'出洞時還是同一節客車，湖面卻先於天空亮起星光。月台盡頭有個穿暗紅大衣的人在等。跟著腳下的銅星，穿過迴廊，就到天文課的第一間教室。',
    detail:'綠銅雨棚接著階梯，八角觀測塔下懸著行星儀。回頭仍能望見月台和來時的列車。',view:'看湖畔校站'}
]
