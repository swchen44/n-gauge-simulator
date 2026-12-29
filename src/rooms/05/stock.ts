import type {Stock,Vehicle,CatalogueEntry} from '../../core/types.ts'
import type {Bilingual} from '../../core/geometry.ts'

export const refs={
  "station": "https://www.networkrail.co.uk/who-we-are/our-history/iconic-infrastructure/the-history-of-london-st-pancras-international-station",
  "house": "https://historicengland.org.uk/listing/the-list/list-entry/1121892",
  "wheel": "https://historicengland.org.uk/images-books/photos/item/CC97/01619",
  "museum": "https://www.londonmuseum.org.uk/collections/v/object-295788/great-wheel-at-earls-court-exhibition/",
  "bell": "https://www.parliament.uk/about/living-heritage/building/palace/big-ben/building-clock-tower/key-dates-/",
  "ball": "https://www.rmg.co.uk/royal-observatory/attractions/greenwich-time-ball",
  "academy": "https://historicengland.org.uk/listing/the-list/list-entry/1047070",
  "loco": "https://collection.sciencemuseumgroup.org.uk/objects/co205731/south-eastern-chatham-railway-class-d-4-4-0-steam-locomotive-no-737",
  "n": "https://ngaugesociety.org/aboutus/what-is-n-gauge",
  "rail": "https://peco-uk.com/products/sl300f-peco-streamline-n-flex-track-c55-w-sleeper-tie",
  "arch": "https://www.metcalfemodels.com/product/pn980-n-scale-railway-arches/",
  "homes": "https://www.metcalfemodels.com/product/pn174-n-scale-low-relief-red-brick-terraced-house-fronts/",
  "eye": "https://www.londoneye.com/about-us/history/"
} as const

// Each pitch reserves the space between adjacent buffer faces. The models
// are original coaches and liveries, not manufacturer stock numbers.
function vehicle(shell:string,sku:string,code:string,length:number,pivot:number,wheelbase:number,width=19):Vehicle{
  return {shell,sku,code,length,pivot,wheelbase,width,axles:2,direction:1,pantos:[]}
}
function engine(number:string,tank=false):Vehicle{
  return {...vehicle(tank?'yard06':'wren44',tank?'bc-tank':'bc-engine',number,tank?62:78,tank?30:46,11,19.3),
    drivers:tank?{radius:5.12,centers:[-15,0,15]}:{radius:6.33,centers:[-17,-1]},
    desk:[tank?-22.8:-29.4,20.1,-6.24]}
}
const tender=()=>({...vehicle('wrenCoal','bc-tender','T',44,26,10,18.6),axles:1 as const})
function coach(number:string,variant:'teak'|'claret'|'ivory'='teak'):Vehicle{
  return {...vehicle('pullman','bc-coach',number,112,72,13.3,18.9),variant,
    seat:{x:0,y:16.64,z:5.96},saloon:{minX:-43.82,maxX:43.82,high:20.75,aisle:1.32,
      back:2.36,ahead:2.36,shelf:{z:5.15,y:19.64}}}
}
const mail=()=>vehicle('letter','bc-mail','GPO 8',78,46,12,18.75)
export const stock:Stock[]=[]
function train(id:string,title:Bilingual,detail:Bilingual,vehicles:Vehicle[],car:number,pitch:number,limit:number,livery:string,facts:Bilingual){
  const {width,pivot,wheelbase,sku}=vehicles[0]
  stock.push({id,title,detail,sku,width,pivot,wheelbase,vehicles,voice:id==='FINCH'?'steamlet':'steam',
    livery,pitch,limit,lengths:vehicles.map(v=>v.length),pantos:[],scale:148,
    window:{car,...vehicles[car].seat!},minRadius:450,estimated:true,custom:true,facts})
}
train('STAR',['星潮號','Tidemere Star'],['墨綠蒸汽機車與四節柚木客車','Green steam and four teak coaches'],
  [engine('05'),tender(),...['41','42','43','44'].map(n=>coach(n))],2,1.03,84,'#19604a',
  ['原創 4-4-0 編組。第一節客車右窗可見報時球。','Fictional 4-4-0 express. Watch the time ball from the right of the first coach.'])
train('POST',['子午郵車','Meridian Mail'],['酒紅夜郵與兩節客車','Claret mail van and two coaches'],
  [engine('12'),tender(),mail(),coach('15','claret'),coach('16','claret')],3,.79,72,'#95342b',
  ['郵車在煤水車後，乘客由第四輛上車。','The sorting van follows the tender. Board the fourth vehicle.'])
train('FINCH',['雀橋區間車','Finch Street Local'],['水櫃機車與兩節奶油色客車','Tank engine and two cream coaches'],
  [engine('03',true),coach('21','ivory'),coach('22','ivory')],1,1.28,52,'#384e74',
  ['短編組的水櫃在鍋爐兩旁，沒有煤水車。','Water tanks flank the boiler. This little train needs no tender.'])
export const catalogue:CatalogueEntry[]=[]
function page(n:number,car:number,kind:CatalogueEntry['kind'],year:string,title:Bilingual,subtitle:Bilingual,story:Bilingual,...sources:string[]){
  catalogue.push({id:501+catalogue.length,stock:stock[n].id,car,region:'GB',kind,year,title,subtitle,story,sources})
}
page(0,2,'set','1905',stock[0].title,['一張手剪的星形車票','A star punched by hand'],
  ['九月開學，月台上有人第一次離家。剪票員把車票還給孩子，指著煤水車上的星，提醒他過河時把小孔對準右窗。這是鐘庭站的原創故事。',
   'On the first day of term a child leaves home. The collector points to the star on the tender. Hold the punched ticket to the right window at the river, he says. A Bellcourt story.'],refs.station,refs.ball)
page(0,0,'engine','1901',['鐘庭五號蒸汽機車','Bellcourt No. 5'],['兩根動軸與一架前導轉向架','Two driving axles and a leading bogie'],
  ['1901 年英國東南與查塔姆鐵路的 D 型 737 號仍保存在博物館。五號借用這種 4-4-0 輪式，另繪金線與星章。拉近看兩側錯開四分之一轉的曲柄。',
   'The museum preserves South Eastern & Chatham Railway No. 737, built in 1901. No. 5 borrows its 4-4-0 arrangement and wears original gold lining. Look for the quartered cranks.'],refs.loco)
page(0,4,'coach','1905',['柚木客車','Teak compartment coach'],['窗外的第二層街道','A street above the street'],
  ['列車駛出玻璃拱棚，左窗外先有成排煙囪，再有一座大輪子。伯爵宮大摩天輪曾真實存在。這裡把它搬近了磚拱街。',
   'Beyond the glass roof a wheel rises over the chimneys on the left. The Great Wheel really stood at Earl’s Court. Here it sits closer to Baker’s Yard.'],refs.wheel,refs.house)
page(1,3,'set','1905',stock[1].title,['晚一步的信','A letter one beat late'],
  ['在虛構的子午郵車上，郵務員要等紅球落下才蓋郵戳。若有人搶在倒影升起前投信，收件人會在寄信的前一天收到它。',
   'On this imaginary mail train the clerk waits for the red ball to fall. Post a letter before its reflection rises and it arrives the day before you sent it.'],refs.ball)
page(1,2,'service','1905',['分揀郵車','Sorting van'],['銅扣皮袋與分信格','Mailbags and pigeonholes'],
  ['這節酒紅色車廂只收郵袋。沿著高窗找分信格，排在最上層的小木格，專門裝寄到觀測塔的信。',
   'The claret van carries mailbags. Look behind its high windows for sorting racks. The top row is reserved for letters to the observatory.'],refs.academy)
page(2,1,'set','1905',stock[2].title,['橋下麵包店的第一班車','The baker’s first train'],
  ['麵包師傅每天都用這班短車校對店裡的鐘。這輛原創的小水櫃機車把水和煤都帶在身上。站在橋下數一數，三對動輪一起從頭頂駛過。',
   'The baker sets his clock by the first local. Our little tank engine carries its own coal and water. Count three pairs of driving wheels as they pass overhead.'],refs.house,refs.n)
