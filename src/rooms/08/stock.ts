import type {Vehicle,Stock,CatalogueEntry} from '../../core/types.ts'
export const refs={
  rail:'https://peco-uk.com/products/sl300f-peco-streamline-n-flex-track-c55-w-sleeper-tie',
  market:'https://www.tourismthailand.org/Attraction/mae-klong-railway-market-hoop-rom-market',
  provincial:'https://samutsongkhram.mots.go.th/news/339',
  train:'https://www.thaitrainguide.com/railway-lines/the-mae-klong-railway/',
  cab:'https://commons.wikimedia.org/wiki/File:Maeklong_Railway_Market_-_SRT_NKF_1227_(20241012b)_(54222672984).jpg',
  tail:'https://commons.wikimedia.org/wiki/File:Maeklong_Railway_Market_-_SRT_NKF_1212_(20241012b)_(54221529167).jpg'
}
export const sets=[
  {id:'NKF',sku:'mk-nkf',variant:'market',code:['1227','TR 03','1212'],livery:'#b32826',pitch:1.06},
  {id:'TACHIN',sku:'mk-bay',variant:'bay',code:['MC 12','MC 21'],livery:'#8d3747',pitch:.83},
  {id:'PLA',sku:'mk-tide',variant:'blue',code:['PL 01','PL 02','PL 03'],livery:'#057e92',pitch:1.27}
]
export const stock:Stock[]=sets.map((q,k)=>{
  const vehicles:Vehicle[]=q.code.map((code,i)=>{
    const last=i===q.code.length-1,cab=!i||last,sign=last?-1:1
    return {code,shell:cab?'mk-cab':'mk-coach',variant:q.variant,sku:q.sku,direction:sign,
      length:137.8,width:19.2,pivot:94,wheelbase:14.2,axles:2,pantos:[],
      desk:cab?[sign*60.55,18.12,-sign*5.48]:undefined,
      seat:{x:0,y:16.75,z:5.96},
      saloon:{minX:-48,maxX:48,aisle:1.24,back:3.75,ahead:3.75,high:21,low:14.32,standing:19.35}}
  })
  return {id:q.id,sku:q.sku,vehicles,lengths:vehicles.map(v=>v.length),minRadius:275,pivot:94,wheelbase:14.2,width:19.2,
    pantos:[],window:{car:k===1?0:1,...vehicles[0].seat!},scale:150,estimated:true,custom:true,
    livery:q.livery,pitch:q.pitch,voice:k===0?'air':k===1?'diesel':'reed',limit:65,
    title:k===0?['美功 1227 號・市場列車','Mae Klong 1227 · Market train']:k===1?['馬哈猜・漁港通勤號','Maha Chai · Harbour local']:['水藍號・週末專車','Pla · Weekend special'],
    detail:k===0?['以 NKF 柴油客車為原型。雙端駕駛室，三輛編組為桌上縮編。','Inspired by NKF diesel cars. A shortened three-car model with a cab at each end.']:
      k===1?['東岸兩輛通勤車，奶油與酒紅配色為模型創作。','Two east-bank cars in a cream and claret model livery.']:
      ['自創的青藍與象牙色編組，三輛皆有窗邊座位。','An original teal and ivory set with window seats in every car.']}
})
export const catalogue:CatalogueEntry[]=[
  {id:801,stock:'NKF',car:0,region:'TH',kind:'engine',year:'1227',title:['美功 1227 號','Mae Klong No. 1227'],
    subtitle:['兩盞燈照亮一條街','Two lamps light the street'],
    story:['兩盞頭燈從棚布間露出來，攤販把最後一籃青檸往後拉。實拍中的 1227 號有紅色車頭、綠腰帶、黃色下緣和中央貫通門。模型把駕駛座留給了你。','Two headlights appear between awnings as a vendor pulls back the last basket of limes. Photographs of 1227 show a red nose, green band, yellow apron and centre door. The cab seat is yours.'],sources:[refs.cab,refs.market]},
  {id:802,stock:'NKF',car:1,region:'TH',kind:'coach',year:'11:30',title:['第二車・美功開往班廉','Car 2 · Mae Klong to Ban Laem'],
    subtitle:['一列車的午休','A pause for lunch'],
    story:['美功站前約一百公尺，市集沿著鋼軌排開。這段旅程借用 4384 次的出發時刻。緊貼車窗的棚布一掠而過，往車尾看，市場又接成一條街。','The market runs for about a hundred metres near Mae Klong station. This ride borrows the departure time of train 4384. Look back past the awnings and watch the street knit itself together again.'],sources:[refs.market,refs.train]},
  {id:803,stock:'NKF',car:2,region:'TH',kind:'coach',year:'1212',title:['尾車 1212 號','Trailing car 1212'],
    subtitle:['最後一扇窗','The last window'],
    story:['有人等的是火車駛來，攤主等的是最後一節離開。從第三車回望，藍綠棚頂一段一段展開。兩端車號取自現場照片，車序與中間車為模型設定。','Visitors wait for the train to arrive. Stallholders wait for the last car to leave. Look back at the blue and green roofs reopening. The two end numbers come from photographs. The formation is a model arrangement.'],sources:[refs.tail,refs.cab]},
  {id:804,stock:'TACHIN',car:0,region:'TH',kind:'set',year:'1904',title:['馬哈猜・漁港通勤號','Maha Chai · Harbour local'],
    subtitle:['為漁貨而鋪的路','A railway for the catch'],
    story:['東段在 1904 年通車。早年鐵道將港口的漁獲送往曼谷市場，今天旅客仍在馬哈猜下車走向碼頭。短短兩輛奶油色車廂向這條線致意。','The eastern line opened in 1904. Once a way to carry the catch to Bangkok markets, it still brings travellers to the pier at Maha Chai. This little cream train pays tribute to the line.'],sources:[refs.train,refs.provincial]},
  {id:805,stock:'TACHIN',car:1,region:'TH',kind:'coach',year:'1905',title:['塔欽河・轉乘','Across the Tha Chin'],
    subtitle:['沒有鐵橋的兩座車站','Two stations without a rail bridge'],
    story:['在塔欽河邊，兩段鐵路的接力棒交給了船。從馬哈猜過河到班廉，才有另一段鐵路通往美功。模型保留了水面，兩座車站各有自己的回程環線。','The railway hands the journey to a boat at the Tha Chin. Cross from Maha Chai to Ban Laem for the line to Mae Klong. The model keeps the open water and gives each bank its own return loop.'],sources:[refs.provincial,refs.train]},
  {id:806,stock:'PLA',car:1,region:'workshop',kind:'set',year:'N',title:['水藍號・鹽田巡遊','Pla · Salt pan tour'],
    subtitle:['海水留下的白色小丘','White hills left by the sea'],
    story:['班廉與美功之間，車窗外偶爾看得見鹽田。模型師把淺池、白色鹽堆和抽水風車排在後方彎道旁，替這趟想像中的專車刷上一層海水的顏色。','Salt pans appear along the line from Ban Laem to Mae Klong. The model puts shallow ponds, white mounds and a windpump by the back curve and paints this fictional train in the colours of the sea.'],sources:[refs.train]}
]
