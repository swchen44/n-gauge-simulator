import type {CatalogueEntry,Stock,Vehicle,Voice} from '../../core/types.ts'
import type {Bilingual} from '../../core/geometry.ts'

export const refs={
  timetable:'https://streamlinerschedules.com/concourse/track5/superchief195103.html',
  dome:'https://streamlinermemories.info/?p=1286',
  museum:'https://albuquerque.emuseum.com/people/498/alvarado-hotel-fred-harvey-co',
  chef:'https://elpalacio.org/2022/02/tracks-through-time/',
  motel:'https://www.nps.gov/places/el-rancho-hotel.htm',
  santa:'https://katousa.com/n-the-santa-fe-super-chief/',
  list:'https://www.nscalesupply.com/kat/kat-passengerscset.html',
  set:'https://www.1999.co.jp/eng/10560041',
  f7:'https://katousa.com/n-emd-f7a-and-f7b/',
  starter:'https://katousa.com/product/n-santa-fe-super-chief-starter-set/',
  cap:'https://old.atsfrr.org/Reviews/N/Pass/KatoElCap/Index.htm',
  hi:'https://www.nscalesupply.com/kat/kat-passengerel-capitan.html',
  steamer:'https://2926.us/',
  register:'https://npgallery.nps.gov/GetAsset/f895d973-3de5-407c-8eb3-f428d3f3ac74',
  goods:'https://katousa.com/n-starter-sets/',
  curve:'https://katousa.com/product/product-100/'
} as const

function vehicle(shell:string,sku:string,code:string,length:number,pivot:number,wheelbase=15.2,width=19.6):Vehicle{
  return {shell,sku,code,length,pivot,width,wheelbase,axles:2,direction:1,pantos:[]}
}
function motor(code:string,blue=false){
  const v=vehicle('f7a',blue?'nm-blue':'176-2121',code,97,58,17.1)
  v.desk=[28.67,22.34,-4.48]
  return v
}
const booster=()=>vehicle('f7b','176-2211','F7B',96,58,17.1)
function budd(shell:string,code:string,high=false){
  const length=shell==='rpo'?117:shell==='bags'?145:164
  const v=vehicle(shell,high?'nm-hi':'106-083',code,length,length-48,16.1)
  if(shell==='rpo'||shell==='bags')return v
  const dome=shell==='dome'
  const rise=high?8.65:0
  v.seat={x:shell==='vista'?-68.3:shell==='diner'?-4.35:0,y:dome?27:16.85+rise,z:dome?5.65:5.98}
  v.saloon={minX:-70,maxX:70,aisle:1.22,high:dome?30.35:21.44+rise,
    back:2.06,ahead:2.06,standing:19.18+rise,low:dome?25.75:15.55+rise,
    well:dome?{half:21,run:15,drop:-10.27}:undefined}
  return v
}
const chief=[motor('300'),booster(),budd('bags','3456'),budd('rpo','87'),budd('club','1344'),
  budd('sleep','Palm Stream'),budd('dome','501'),budd('diner','603'),budd('sleep','Regal Crest'),budd('vista','Vista Canyon')]
const capitan=[motor('301'),booster(),budd('hi','700',true),budd('hi','704',true),budd('hiLounge','575',true),
  budd('hiDiner','650',true),budd('hi','711',true),budd('hi','713',true)]
function goods(shell:string,id:string){
  const v=vehicle(shell,'nm-'+shell,id,shell==='van'?73:shell==='tank'?87:91,shell==='van'?40:shell==='tank'?57:62,11.2,19.1)
  if(shell==='van'){
    v.seat={x:0,y:24.16,z:4.45}
    v.saloon={minX:-4.3,maxX:4.3,high:25.3,standing:24.3,low:23.01,aisle:2.1,back:2,ahead:2}
  }
  return v
}
const wagons=['reefer','boxcar','tank','reefer','hopper','boxcar','boxcar','tank','hopper','reefer','van']
const freight=[motor('265',true),...wagons.map((s,i)=>goods(s,String(1270+i*23)))]
const loco=vehicle('northern','nm-northern','2926',117,65,13.4,20.2)
loco.desk=[-44,20.5,-7.95]
loco.drivers={centers:[-27,-11.8,3.4,18.6],radius:7.45}
const coal=vehicle('waterTender','nm-tender','2926 T',90,55,20.9,20)
coal.axles=3
const steam=[loco,coal,...['Lamy','La Junta','Gallup','Winslow'].map(label=>({...budd('club',label),sku:'nm-excursion'}))]
const stock:Stock[]=[]
export {stock}
function train(id:string,title:Bilingual,detail:Bilingual,vehicles:Vehicle[],car:number,livery:string,voice:Voice,pitch:number,limit:number,facts:Bilingual){
  const {width,pivot,wheelbase,sku}=vehicles[0]
  stock.push({id,title,detail,vehicles,sku,width,pivot,wheelbase,livery,voice,pitch,limit,
    window:{car,...vehicles[car].seat!},lengths:vehicles.map(v=>v.length),pantos:[],scale:160,
    minRadius:481,estimated:true,custom:true,facts})
}
train('CHIEF',['超級酋長號','Super Chief'],['雙機牽引・八節銀色客車','Twin diesels and eight silver cars'],chief,6,'#cc3926','warbonnet',1,105,
  ['1951 年意象。第七車是 501 號穹頂，第八車是餐車。','Inspired by 1951. Dome 501 is car 7, the diner is car 8.'])
train('FREIGHT',['聖塔菲西部貨列','Santa Fe freight'],['藍黃機車・冷藏車與守車','Blue and gold, reefers and a caboose'],freight,11,'#245c88','diesel',.81,76,
  ['從末節守車的瞭望台往前看。貨車次序為模型編排。','Look forward from the last car’s cupola. A model freight consist.'])
train('CAPITAN',['船長號・1956','El Capitan · 1956'],['雙層座車與高窗休息車','Hi-Level coaches and lounge'],capitan,4,'#bf5032','warbonnet',1.19,105,
  ['1956 年特別體驗，六節縮編。','A visit to 1956 with six Hi-Level cars.'])
train('2926',['聖塔菲 2926','Santa Fe 2926'],['北方型蒸汽機車・紀念專列','Northern steam excursion'],steam,2,'#373d42','steam',.78,78,
  ['以保存機車為靈感的假日專列。四對動輪由連桿帶動。','A heritage excursion. Side rods link four pairs of driving wheels.'])

export const catalogue:CatalogueEntry[]=[]
function story(train:number,car:number,kind:CatalogueEntry['kind'],year:string,title:Bilingual,subtitle:Bilingual,story:Bilingual,...sources:string[]){
  catalogue.push({id:601+catalogue.length,stock:stock[train].id,car,region:'US',kind,year,title,subtitle,story,sources})
}
story(0,6,'set','1951',stock[0].title,['黃昏的第 17 次列車','Train 17 at sundown'],
  ['1951 年三月，西行第 17 次列車在阿布奎基停十分鐘，下午五點十五分再度啟程。旅客剛收好月台買的紀念品，夕陽已沿著銀色車身滑過。蓋洛普是通過點，乘客不用下車。',
   'In March 1951 westbound No. 17 paused ten minutes in Albuquerque. At 5:15 the silver train pulled away. Gallup slipped past at 7:42 without a passenger stop.'],refs.timetable,refs.chef)
story(0,0,'engine','1951',['紅銀 F7 柴油機車','Warbonnet F7'],['兩扇前窗，一對圓燈','Twin windscreens and stacked lights'],
  ['沿著黃邊走一圈，紅色從車鼻繞到駕駛窗。後方的 B 機沒有駕駛室，兩台合力牽引長編組。入門套裝 106-0018 與圖中長編組的車數不同。',
   'Trace the yellow stripe from the red nose around the cab. A cabless B unit helps pull the train. The 106-0018 starter set is shorter than this consist.'],refs.f7,refs.starter,refs.list)
story(0,6,'coach','1951',['501 號穹頂車','Pleasure Dome 501'],['樓梯上方的天空','A staircase to the sky'],
  ['1951 年一月，超級酋長號加掛穹頂車。旅客走上短梯就能越過前車車頂看路。樓下還有可以預訂的綠松石私人餐室。',
   'In January 1951 the Super Chief gained a dome car. Upstairs riders could see over the roofs ahead. Downstairs a party could reserve the Turquoise Room.'],refs.dome,refs.timetable)
story(0,7,'coach','1951',['603 號餐車','Diner 603'],['白桌巾上的晚霞','Sunset on white linen'],
  ['當年列車上的餐點由 Fred Harvey 團隊供應。坐在靠窗的雙人桌旁，等窗外的紅岩變成紫色。私人餐室另設在隔壁穹頂車。',
   'Fred Harvey served meals aboard the train. Watch the red cliffs turn violet over dinner. The private dining room was next door in the dome car.'],refs.timetable,refs.list)
story(0,5,'coach','1951',['棕櫚溪臥車','Palm Stream sleeper'],['拉上窗簾之前','Before drawing the curtains'],
  ['這款臥車的 10–6 指十間單人房與六間雙人房。模型打開靠窗包廂，讓你躺在窗邊等 66 號公路的霓虹燈。','Ten roomettes and six double bedrooms gave this sleeper its 10–6 name. Sit by the berth and watch for neon on Route 66.'],refs.list,refs.timetable)
story(0,9,'coach','1951',['峽谷展望尾車','Vista Canyon'],['遠去的兩道鋼軌','Two rails receding'],
  ['展望車排在最後，轉過身就能看見遠去的雙線。夜裡找找車尾發光的列車名牌。','The observation lounge rode at the rear. Turn around to watch the tracks recede and look outside for the illuminated drumhead.'],refs.santa,refs.list)
story(1,11,'freight','1951',stock[1].title,['守車裡的眼睛','Eyes in the caboose'],
  ['貨列後端有一座小小瞭望台。從守車高窗看過油罐車、棚車與冷藏車的車頂，注意彎道上迎面而來的客車。','Ride the cupola and look over tanks, boxcars and refrigerated vans. On the curve watch for the passenger train coming the other way.'],refs.goods,refs.f7)
story(2,4,'set','1956',stock[2].title,['高過月台的視野','A higher view'],
  ['1956 年的船長號將旅客帶到雙層客車上層。此處另開一趟縮編體驗，對照 1951 年只有局部隆起的穹頂。','In 1956 El Capitan put passengers upstairs on Hi-Level cars. Compare this shorter model train with the single raised dome of 1951.'],refs.cap,refs.hi)
story(3,2,'engine','1944',stock[3].title,['阿布奎基的八個動輪','Eight drivers in Albuquerque'],
  ['1944 年出廠的 2926 號後來在阿布奎基由志工修復。這趟想像的紀念列車讓它再度出發。駕駛室外可看到大型鍋爐。','Built in 1944, No. 2926 was restored by volunteers in Albuquerque. Our imagined excursion puts the Northern back to work. Look along the boiler from the cab.'],refs.steamer,refs.register)
