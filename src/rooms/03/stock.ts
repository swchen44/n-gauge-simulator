import type {Stock,Vehicle,CatalogueEntry,Voice} from '../../core/types.ts'
import type {Bilingual} from '../../core/geometry.ts'

const source='https://afrch.forest.gov.tw/'
export const sources={diesel:source+'0000106',control:'https://tlife.thsrc.com.tw/tw/article/6462',
  vivid:source+'AllNews/0072890',wood:source+'AllNews/0070949',bar:source+'AllNews/0072298',
  shay:source+'0000107',roster:source+'0000108',turn:'https://chiayi.forest.gov.tw/0000668',
  station:source+'0000275',dawn:source+'AllNews/0074991'}
// Model design lengths include a short gap for N couplers. The controlling
// cab is at the uphill end on departure. On a fold, the other end leads.
export const carSize=75.6
export const carWidth=16.42
export const pitch=7.34
const coach=(variant:'red'|'wood'|'blue'|'teak',i:number):Vehicle=>{
  const first=!i,heritage=variant==='teak',wide=variant==='wood'||variant==='blue'
  const shell=heritage?'relic':first?'control':'saloon',len=heritage?67:carSize
  const x=wide?.5:0
  return {shell,variant,code:(first&&!heritage?'C':'P')+'0'+(i+1),length:len,width:carWidth,
    pivot:len-22,wheelbase:10.8,axles:2,direction:1,sku:'afr-'+variant+(first&&!heritage?'-cab':''),pantos:[],
    seat:{x,y:15.34,z:5.195},desk:first&&!heritage?[len/2-9.34,16.42,-3.76]:undefined,
    saloon:{minX:-len/2+6.62,maxX:len/2-(first&&!heritage?14:6.62),high:19.54,aisle:1.46,back:1.54,ahead:3.57}}
}
function power(id:string,shay=false):Vehicle{
  return {shell:shay?'shay31':'dl25',sku:shay?'afr-shay':'afr-dl',length:shay?71.6:61.8,code:id,direction:-1,
    width:16.92,pivot:shay?43.6:36,wheelbase:shay?11.3:10.52,axles:2,pantos:[],
    desk:[shay?9.9:-13.58,17.48,shay?6.19:3.8]}
}
function consist(id:string,title:Bilingual,detail:Bilingual,coaches:Vehicle[],engine:Vehicle,voice:Voice,frequency:number,limit:number,livery:string):Stock{
  const vehicles=[...coaches,engine],{pivot,wheelbase,width,sku}=coaches[0]
  // The middle coach still has a view of the short forest platforms.
  const car=Math.floor(coaches.length/2)
  return {id,title,detail,vehicles,livery,voice,pitch:frequency,limit,pivot,wheelbase,width,sku,scale:150,minRadius:240,
    estimated:true,custom:true,window:{...coaches[car].seat!,car},lengths:vehicles.map(v=>v.length),pantos:[],
    facts:['縮編自製模型。原線軌距 762 mm，這裡為配合家用 N 規底盤改用 9 mm。','Short handmade model. The real 762 mm gauge is adapted to a 9 mm N chassis.']}
}
const cars=(v:Parameters<typeof coach>[0],n:number)=>Array.from({length:n},(_,i)=>coach(v,i))
export const stock:Stock[]=[
  consist('ALISHAN',['阿里山號','Alishan Express'],['阿里山紅・控制客車與 DL-28','Vermilion driving coach and DL-28'],cars('red',4),power('DL-28'),'diesel',1.17,43,'#bc281e'),
  consist('FORMOSENSIS',['福森號','Formosensis'],['淺色檜木與黑框景窗','Cypress panels and black picture windows'],cars('wood',4),power('DL-32'),'air',.84,38,'#b78650'),
  consist('VIVID',['栩悅號','Vivid Express'],['栗背林鴝的藍與橘','Blue and orange of a collared bush robin'],cars('blue',3),power('DL-26'),'chime',.91,36,'#194365'),
  consist('SHAY31',['夏依式 31 號','Shay No. 31'],['齒輪蒸汽機車與木造客車','Geared steam locomotive with wooden coaches'],cars('teak',3),power('SL-31',true),'steam',.86,27,'#453631')
]
const book:CatalogueEntry[]=[]
function page(model:number,car:number,year:string,title:Bilingual,subtitle:Bilingual,story:Bilingual,refs:string[]){
  const m=stock[model]
  book.push({id:301+book.length,stock:m.id,car,region:'TW',kind:car===m.lengths.length-1?'engine':car===1?'set':'coach',
    title,year,subtitle,story,sources:refs})
}
page(0,1,'762 mm',stock[0].title,['紅車上的第一排','The first row of the red train'],
  ['嘉義站兩種軌距並列。往山上坐，迎面而來的風景屬於控制客車，推力卻來自隊尾。當第一分道的道岔在窗外轉動，剛才的車尾就會先離開。','Two gauges share Chiayi station. The view uphill belongs to a driving coach, but power comes from the rear. At the first switchback the last car becomes the first.'],
  [sources.control,sources.turn])
page(0,4,'1969',['柴油機車 DL-28','Diesel DL-28'],['白色飛翼','The white wings'],
  ['林鐵從 1953 年開始引進柴油機車。DL-28 屬於 1969 年新三菱重工製造的 25 噸車系。注意車頭兩道白色斜紋在中央會合的位置。','The railway introduced diesels in 1953. DL-28 belongs to a group of 25-tonne locomotives built by Mitsubishi in 1969. Look for the white wings meeting below the cab windows.'],[sources.diesel])
page(1,1,'2023',stock[1].title,['把山林裝進畫框','A frame for the forest'],
  ['福森號以檜木、深色窗框和間接照明襯托窗景。2023 年交付了六輛新車。模型縮為四輛客車，在黃昏可以看見壁燈映在木板上。','Six new cypress coaches arrived in 2023. Dark window surrounds and concealed lighting frame the view. In this shortened four-coach model look for the warm pools of light on the wood.'],[sources.wood,sources.bar])
page(2,1,'2024',stock[2].title,['山鳥的顏色','Colours of a mountain bird'],
  ['舊車的新衣取色自栗背林鴝。這組觀光車最初在嘉義和奮起湖間迎客，瞭望席能隨著山景轉向。試著在大窗前轉身看另一邊的山谷。','The feathers of a collared bush robin inspired the refurbished coaches. Early tours ran from Chiayi to Fenqihu. The real observation seats swivel. Turn at the picture window to follow the valley.'],[sources.vivid,source+'AllNews/0073538'])
page(3,3,'1915',stock[3].title,['藏在側面的傳動軸','The shaft beside the boiler'],
  ['1915 年出廠的美國 Lima 28 噸機車，直立汽缸經側邊傳動軸與傘齒輪驅動車輪。蒸汽機車曾把木材送下山。在模型上從側面看齒輪隨車輪轉動。','Lima built this 28-tonne engine in 1915. Vertical cylinders drive a shaft along the side and bevel gears at the wheels. Watch the gear train on this survivor of the timber era.'],[sources.shay,sources.roster])
page(3,1,'1912',['林場木造客車','Timber railway coach'],['上山的人，下山的木材','Workers uphill, timber down'],
  ['鐵路通到二萬平的那一年，山上是林場，山下有製材工廠。這節自製車借舊式木客車的長椅和窄窗，想像當年往來的視線。','When the rails reached Erwanping, forests uphill supplied sawmills below. This imagined wooden coach uses long benches and small windows to recall the ride to work.'],[source+'0000095',sources.station])
export const catalogue=book
