import type {Bilingual} from '../../core/geometry.ts'
import type {CatalogueEntry,Stock,Vehicle,Voice} from '../../core/types.ts'

export const refs={
  dam:'https://www.sylt.de/poi/bahndamm',event:'https://www.sylt.de/veranstaltungen/100-jahre-syltdamm',
  history:'https://www.bild.bundesarchiv.de/dba/en/search/?query=Bild+102-04340',
  auto:'https://www.sylt.de/anreise-mobilitaet/autozug-faehre/roter-db-sylt-shuttle',
  blue:'https://www.autozug-sylt.de/en/before-the-journey/faq/',
  intercity:'https://www.bahn.de/service/ueber-uns/zugtypen/ic1',
  tidal:'https://www.nationalpark-wattenmeer.de/wissensbeitrag/ebbe-flut/',
  watt:'https://www.sylt.de/die-insel/wattenmeer-natur',
  light:'https://www.sylt.de/die-insel/sehenswertes/leuchttuerme',village:'https://www.sylt.de/tour/keitumer-wattrunde',
  red:'https://www.fleischmann.de/fen/723611-diesel-locomotive-class-218-syltshuttle-db-ag--db-autozug.html',
  deck:'https://mftrain.com/porta-automoviles-doble-piso-db-autozug-n33251',
  coach:'https://www.fleischmann.de/fde/produkte/wagen/personenwagen/6260043-icec-grossraumwagen-2-klasse-db-ag.html',
  steam:'https://www.fleischmann.de/fde/produkte/lokomotiven/dampflokomotiven/781081-dampflokomotive-br-3810-40-der-drg-mit-langlauftender-22-t315.html',
  data:'https://heros-rail.com/images/PDFs_DE/Datenblatt_BR218.pdf#page=1',
  golf:'https://www.herpa.de/spur-n-2er-set-volkswagen-vw-golf-iv-schwarz-und-silber-066952'
}
export const upper=19.5,lower=6.67,seatLevel=upper+7.19
export const pilotIndex=2,parkingX=-19,parkingZ=0
function vehicle(shell:string,sku:string,code:string,length:number,pivot:number,wheelbase:number,width=18.8):Vehicle{
  return {shell,sku,code,length,pivot,wheelbase,width,axles:2,direction:1,pantos:[]}
}
function diesel(i:number):Vehicle{
  return {...vehicle('br218','723611',i?'218 315-0':'218 389-5',102,53.75,17.5,19.7),
    desk:[41.18,19.54,3.17]}
}
// One 164.5 mm Laeks pack spans two half decks. Count each physical
// articulation once, while allowing both halves to swing and be inspected.
const laeks=(i:number):Vehicle=>({
  ...vehicle('laeks','N33251','Laeks '+(1+(i>>1))+(i%2?'b':'a'),82.25,62,0,18.6),
  variant:i===0?'pilot':i===1?'turn':i%2?'rear':'front',packUnits:.5,axles:1,
  ...(i===0?{seat:{x:parkingX,y:seatLevel,z:2.64}}:{})
})
function passenger(i:number,old=false):Vehicle{
  const car=old?vehicle('prussia','fr-coach','C4ü '+(i+1),121,82,14,18.3):
    vehicle('bpmmz','6260043','Bpmmz 284.4 · '+(i+1),165,118.75,15.6,18.15)
  return {...car,seat:{x:.423,y:16.32,z:3.9},saloon:{minX:12-car.length/2,maxX:car.length/2-12,high:21.85,aisle:1.7,back:2,ahead:4.4}}
}
const br38:Vehicle={...vehicle('p8','781081','P 8',79,57,15.26,18.8),packUnits:.5,
  desk:[-29.42,19.4,6.2],drivers:{radius:5.42,centers:[-15.3,-2.1,11.1]}}
const tender:Vehicle={...vehicle('p8coal','781081','T 31,5',50,28,10.9),packUnits:.5}
const vectron:Vehicle={...vehicle('oceanDE','fr-blue','DE',124,59.4,18.75,19.1),desk:[52.23,19.8,3.2]}
const flat=(i:number):Vehicle=>({...vehicle('autoflat','fr-low','Flachwagen '+(i+1),121,85,12.4),variant:String(i)})
const stock:Stock[]=[]
function train(id:string,title:Bilingual,detail:Bilingual,vehicles:Vehicle[],car:number,voice:Voice,pitch:number,limit:number,livery:string,facts:Bilingual){
  const {width,pivot,wheelbase,sku}=vehicles[0]
  stock.push({id,title,detail,sku,width,pivot,wheelbase,vehicles,livery,voice,pitch,limit,
    lengths:vehicles.map(c=>c.length),pantos:[],scale:160,window:{...vehicles[car].seat!,car},
    minRadius:348,estimated:true,custom:true,facts})
}
train('SYLT',['敘爾特運車列車','Sylt Shuttle'],['雙機 218 與雙層運車車廂','Twin 218s and double-deck carriers'],
  [diesel(0),diesel(1),...Array.from({length:6},(_,i)=>laeks(i))],2,'diesel',.78,100,'#bc3027',
  ['每兩節平台合計一組 164.5 mm。第 3 節上層是可搭乘的黃車。','Each pair of platforms counts as one 164.5 mm unit. Ride the yellow car on the third vehicle.'])
train('WATTIC',['北海城際列車','Wadden Sea Intercity'],['紅色柴油機車與白色客車','Red diesels and white coaches'],
  [diesel(1),diesel(0),passenger(0),passenger(1),passenger(2)],3,'chime',.95,118,'#387898',
  ['縮編三節二等客車，在窗邊看另一列車通過。','A shortened rake of three second-class coaches. Watch the other train from a side window.'])
train('BLAU',['藍色運車列車','Blue AUTOZUG'],['柴油電力機車與平板車','Diesel-electric locomotive and flat wagons'],
  [vectron,...Array.from({length:4},(_,i)=>flat(i))],0,'air',.86,96,'#195889',
  ['自製單層運車模型，視點在機車右座。','Scratch-built single-level car train. Ride in the cab.'])
train('DEICH27',['開通紀念列車','Opening day special'],['蒸汽機車與墨綠色木座客車','Steam and dark green coaches'],
  [br38,tender,passenger(0,true),passenger(1,true),passenger(2,true)],2,'steam',.89,73,'#684535',
  ['以 P 8 模型重現年代氣氛，當日實際車號與編組未考證。','An evocation using a P 8 model. The actual locomotive number and consist are unconfirmed.'])
stock[2].window={car:0,x:52.23,y:19.8,z:3.2}
export {stock}

export const catalogue:CatalogueEntry[]=[]
function leaf(model:number,car:number,kind:CatalogueEntry['kind'],year:string,title:Bilingual,subtitle:Bilingual,story:Bilingual,sources:string[]){
  catalogue.push({id:401+catalogue.length,stock:stock[model].id,car,region:'DE',kind,year,title,subtitle,story,sources})
}
leaf(0,2,'set','Sylt',stock[0].title,['連人帶車過海','Your own seat to the island'],
  ['在尼比爾，開車的人不用把鑰匙收回口袋。把汽車開上運車列車，仍然坐在原來的座位，就能看著海堤兩邊的潮溝往後退。抵達韋斯特蘭，再接著開車。','At Niebüll you keep the same seat. Drive onto a carrier and watch the tidal creeks slide by from inside your car. At Westerland the road begins again.'],[refs.auto,refs.dam])
leaf(0,0,'engine','BR 218',['218 型柴油機車','Class 218 diesel'],['海風裡的雙機','Two engines in a crosswind'],
  ['靠近海堤之前，常常先聽見兩部柴油機車。從斜前方看，兩排駕駛室、深灰屋頂和白色腰帶連在一起。模型以兩部紅色 218 重現敘爾特島經典的雙機牽引。','The rumble often reaches the shore first. Look for paired cabs, dark roofs and pale waist stripes. Two traffic-red 218s evoke a familiar sight on the Sylt causeway.'],[refs.red,refs.data])
leaf(0,4,'freight','Laeks',['雙層汽車運輸車','Double-deck carrier'],['兩段車身，一組車','Two decks in each half'],
  ['從上方看才知道列車有多長。細欄杆內的小汽車排成兩層。圖鑑把相連的兩段平台算成一組，轉彎與裝車機構為模型化設計。','Look down between the guard rails to see two levels of cars. Two linked sections count as one unit in the bill. The articulation and loading mechanism are model adaptations.'],[refs.deck,refs.auto])
leaf(1,3,'set','IC',stock[1].title,['紅線下的潮水','The moving horizon'],
  ['城際列車把城市與海邊的假期接在一起。在海堤上，視線越過窗下的一條紅帶，退潮留下的水道看起來像許多條銀色小河。','The Intercity links city streets with a seaside holiday. Look past the coach’s thin red stripe. At low tide silver streams run through the sand.'],[refs.intercity,refs.coach,refs.watt])
leaf(2,0,'set','AUTOZUG',stock[2].title,['另一種藍','Blue on blue'],
  ['藍色運車列車使用單層平台，車高較高的旅行車在這裡格外醒目。看一看露營車頂上的天窗，想像這家人的下一站。','The blue car train carries road vehicles on open single decks. Look for the roof vents of a camper and imagine where the family will spend the night.'],[refs.blue])
leaf(3,2,'set','1927',stock[3].title,['第一次沿鐵路抵達島上','The first crossing'],
  ['1927 年 6 月 1 日，克蘭克斯比爾站擠滿揮手的人。海堤讓島嶼第一次和陸地有了固定的鐵路連結。留意月台的人群和機車上的花環。','On 1 June 1927 a crowd welcomed the decorated train at Klanxbüll. The new causeway gave the island a fixed rail link to the mainland. Look for waving hands and a garland on the engine.'],[refs.history,refs.event,refs.dam])
leaf(3,0,'engine','P 8',['普魯士 P 8','Prussian P 8'],['從照片到模型','From photograph to model'],
  ['老照片留下首班車進站的那一刻。這裡借同年代的煤水車式蒸汽機車，讓車輪和連桿重新轉動。機車與綠色客車是歷史場景的詮釋。','A photograph preserves the arrival of the first train. A period tender engine puts the wheels and rods back in motion. This locomotive and the green coaches are an interpretation.'],[refs.history,refs.steam])
