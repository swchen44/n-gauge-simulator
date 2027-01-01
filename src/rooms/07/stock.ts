import type {Vehicle,Stock,CatalogueEntry} from '../../core/types.ts'

export const refs={
  rail:'https://peco-uk.com/products/sl300f-peco-streamline-n-flex-track-c55-w-sleeper-tie',
  train:'https://arctictrain.com/products/northern-lights-train',
  emu:'https://www.norsketog.no/en/trains/motor-vehicles/class-69-d',
  station:'https://www.banenor.no/reise-og-trafikk/stasjoner/-k-/katterat/',
  north:'https://www.visitnarvik.com/en/partner/northern-lights-train',
  history:'https://www.museumnord.no/en/stories/the-ofotbanen-railway/',
  ofoten:'https://www.visitnarvik.com/en/ofoten-line-europes-northernmost-railway-line',
  iore:'https://www.jarnvag.net/lokguide/iore',
  cargo:'https://lkab.com/en/what-we-do/from-mine-to-port/',
  fir:'https://www.noch.de/schneetannen/25087/',
  snow:'https://woodlandscenics.woodlandscenics.com/show/item/sn140'
} as const
const motor=(i:number,red=false):Vehicle=>({
  shell:i===1?'of-coach':'of-cab',code:['BM','B','BS'][i]+' 69 · '+(red?'75':'62'),
  sku: red?'of-red':'of-blue',direction:i===2?-1:1,length:i===1?156.25:157.5,pivot:104,wheelbase:15.8,
  axles:2,width:19.4,pantos:i===0?[-49]:[],variant:red?'red':'blue',
  desk:i===1?undefined:[i===0?68.35:-68.35,18.14,i===0?-4.4:4.4],
  seat:{x:0,y:16.7,z:5.83},
  saloon:{minX:-49,maxX:49,aisle:1.17,back:3.11,ahead:3.55,high:21.37,standing:19.15,low:14.62}
})
const coaches=(red:boolean):Stock=>{
  const vehicles=[0,1,2].map(i=>motor(i,red)),v=vehicles[0]
  return {id:red?'FJELL':'ARCTIC',sku:v.sku,vehicles,lengths:vehicles.map(c=>c.length),minRadius:450,
    pivot:v.pivot,wheelbase:v.wheelbase,width:v.width,window:{car:1,...v.seat!},pantos:[],scale:160,
    estimated:true,custom:true,livery:red?'#a82b26':'#1864a6',limit:94,voice:'electric',pitch:red?.92:1.07,
    title:red?['峽灣通勤號・69 型','Fjord local · Class 69']:['極光列車・69 型','Arctic Train · Class 69'],
    detail:red?['以挪威 69 型早期通勤列車為靈感的紅色特別編組。','A red tribute to Norway’s Class 69 commuter trains.']:
      ['依藍白色極地列車縮作，三輛車皆可入座。車長及轉向架為模型估值。','Three walkable cars based on the blue and white train. Lengths and bogies are model estimates.']}
}
export const sizes=[12,24,36,68] as const
export type Wagons=typeof sizes[number]
export const engineLength=45810/160/2
export const wagonLength=(750000/160-2*engineLength)/68
export const oreId=(n:number)=>n===24?'IORE':'IORE'+n
export function ore(n:Wagons):Stock{
  const vehicles:Vehicle[]=[1,-1].map((direction,i)=>({
    shell:'of-iore',direction,sku:'of-lok',code:['105','106'][i],length:engineLength,pivot:91,
    wheelbase:29.7,width:18.5,axles:3,pantos:[-direction*39],desk:[direction*61.08,21.32,-direction*4.23]
  }))
  for(let i=0;i<n;i++)vehicles.push({shell:'of-wagon',direction:1,sku:'of-f050',code:'F 050 · '+(i+1),
    length:wagonLength,pivot:38,wheelbase:10.8,axles:2,width:19.5,pantos:[]})
  return {id:oreId(n),sku:'of-lok',vehicles,lengths:vehicles.map(c=>c.length),minRadius:450,
    pivot:91,width:19.5,wheelbase:29.7,window:{car:0,x:60.85,y:21.04,z:5.62},pantos:[],scale:160,
    estimated:true,custom:true,livery:'#264678',limit:62,voice:'air',pitch:.67,
    title:['IORE 鐵礦列車 · '+n,'IORE · '+n],
    detail:['兩節機車連掛。以 750 m 全列長度推算礦斗車節距，模型牽引力須試車。','Two locomotive sections. Wagon spacing derives from the 750 m consist. Test haulage on real grades.']}
}
export const stock:Stock[]=[coaches(false),ore(24),coaches(true),ore(12),ore(36),ore(68)]
export const catalogue:CatalogueEntry[]=[
  {id:701,stock:'ARCTIC',car:1,region:'NO',kind:'set',year:'69',
    title:['極光列車','Northern Lights Train'],subtitle:['沒有公路的車站','A station without a road'],
    story:['車門在卡特拉特打開，腳下的雪發出細響。這座山中車站於 1902 年通車，至今沒有公路通達。昔日鐵路工人的落腳處，成了旅客圍著火光等候極光的地方。','Snow crunches underfoot at Katterat. Opened in 1902 and still unreachable by road, this old railway settlement now welcomes visitors who gather at a fire to wait for the northern lights.'],
    sources:[refs.north,refs.station]},
  {id:702,stock:'ARCTIC',car:0,region:'NO',kind:'engine',year:'1970',
    title:['69 型電車駕駛室','Class 69 cab'],subtitle:['兩扇前窗之間','Between the windscreens'],
    story:['69 型在 1970 年開始載客。走進藍白色車頭，透過雨刷後方的大窗看雪廊接近。車頂受電弓把架空線的電力帶上列車。','Class 69 entered service in 1970. From the blue and white cab, watch the snow shed approach between the wipers. A pantograph collects current from the overhead line.'],
    sources:[refs.emu,'https://togstasjoner.no/materiell/type-69']},
  {id:703,stock:'ARCTIC',car:2,region:'NO',kind:'coach',year:'1902',
    title:['卡特拉特回程','The return from Katterat'],subtitle:['山路與港灣','From the pass to the port'],
    story:['這條鐵路為瑞典北部的鐵礦而生。冬季也能使用的納爾維克港，讓礦石得以越過國界出海。從最後一車回望，能看見紅色站房在雪地裡慢慢縮小。','The railway gave northern Swedish ore a route to the ice-free port of Narvik. Look back from the last car and watch the red station house recede into the snow.'],
    sources:[refs.history,refs.ofoten]},
  {id:704,stock:'FJELL',car:1,region:'workshop',kind:'set',year:'—',
    title:['午夜太陽號','Midnight sun local'],subtitle:['不會天黑的夏夜','Summer light at midnight'],
    story:['現實的奧福特線夏季有午夜太陽列車。這組紅車採用早期通勤車的配色想像夏夜班次。穿過同一座雪廊，窗前已是綠色山坡。','The real railway runs midnight sun excursions in summer. This fictional red service recalls an earlier commuter livery. Beyond the familiar snow shed the slopes have turned green.'],
    sources:[refs.ofoten,refs.emu]},
  ...sizes.map((n,i):CatalogueEntry=>({id:705+i,stock:oreId(n),car:0,region:'SE',kind:i===1?'engine':'freight',year:'IORE',
    title:['鐵礦列車・'+n+' 節礦斗車','Ore train · '+n+' wagons'],
    subtitle:[['港口短編組','雙節電力機車','峽灣的重車','750 公尺的長龍'][i],['Harbour cut','Twin electric locomotive','Heavy haul above the fjord','A train 750 metres long'][i]],
    story:[
      ['模型桌空間有限時可以先用短編組。十二節車已能看見前後轉向架在反向曲線上依序轉向。','Start with a short train on a home layout. Watch the bogies turn one after another on the reverse curves.'],
      ['IORE 的兩節機車合長 45.81 m，每一節有兩副三軸轉向架。藍色機車把鐵礦砂從瑞典送到挪威港口。','The paired IORE measures 45.81 m. Each half rides on two three-axle bogies. The blue locomotives bring Swedish iron ore to Norway.'],
      ['重車下坡時，電力機車可以再生制動。沿著山腹看兩個藍色車頭轉入隧道，尾車還在橋上。','On the descent the locomotives can return braking energy to the line. A long rake winds across the hillside behind the paired blue engines.'],
      ['LKAB 的 68 節礦斗車可運送約 6,800 噸礦產品。全列約 750 m，縮成 1∶160 仍近 4.69 m。試著在俯視圖找出車頭和車尾。','A train of 68 wagons carries about 6,800 tonnes of ore products. At 1∶160 the 750 m train still measures nearly 4.69 m. Find both ends from above.']
    ][i] as [string,string],sources:[refs.cargo,refs.iore]}))
]
