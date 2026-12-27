import type {Bilingual} from '../../core/geometry.ts'
import type {CatalogueEntry,Product,Stock,Vehicle} from '../../core/types.ts'
import {hand} from './products.ts'
import {coachParts} from './fittings.ts'
import {ewLayout} from './ew-layout.ts'
import {drivers,pitch} from './heidi-plan.ts'
import {berninaBow,berninaRows,trailerRows,drivingSeat,yellowHistory,yellowPhoto,openPlatform} from './bernina-plan.ts'
import {collector,middleSeat,well,older1273,newer1273,classAllegra,deskX,deskY,deskSide} from './abe-plan.ts'

export const glacier='https://www.katomodels.com/product/n/glacier_exp'
export const allegra='https://www.katomodels.com/product/n/allegra'
const express='https://www.glacierexpress.ch/en/history'
const steam='https://www.rhb.ch/de/aktuelles/blog/dampfloklegende-heidi/'
const historic='https://www.historic-rhb.ch/rollmaterial.html?file=files%2FPDF%2FUeber_uns%2FRollmaterial%2F220401_Verzeichnis+hist+Rollmaterial+RhB_aktive+Fahrzeuge.pdf#page=2'
const yellow='https://www.historic-rhb.ch/magazin-archiv.html?file=files%2FPDF%2FMagazin%2Fhistoric_magazin_2018.pdf#page=47'
const gexLength='https://www.dm-toys.de/de/produktdetails/Kato_10-1816.html'
const emuLength='https://spur-n-teile.de/kat-10-1273.html'
const crocodile='https://www.katomodels.com/product/n/rhb_ge66_i'
const crocHistory='https://www.historic-rhb.ch/rollmaterial.html?file=files%2FPDF%2FUeber_uns%2FRollmaterial%2FGR-RhB-DP-Fahrzeuge-Dr.-Hans-Peter-B-rtschi-Winterthur.pdf#page=26'
const crocSet='https://www.dm-toys.de/en/product-details/Kato_10-1987.html'

// The total coupled lengths are from the trade catalogues. The split between
// vehicles, truck centres, bodies and seat positions fit the hand-built meshes.
function car(shell:string,sku:string,code:string,length:number,pivot:number,wheelbase:number,
    width:number,pantos:number[]=[],direction=1):Vehicle{
  return {shell,sku,code,length,pivot,wheelbase,width,pantos,direction,axles:2,materials:coachParts(sku,length,width)}
}
function windowSeat(v:Vehicle,x:number,minX:number,maxX:number,y=16.92,high=20.04):Vehicle{
  const vintage=v.shell==='bernina'||v.shell==='landau'
  const shelf=v.shell==='panorama'?undefined:{z:v.width*.5-5.706,y:18.864}
  // The front ABe car has a rearward-facing window place. Keep a longer
  // step towards the opposite row and the standing aisle clear of handles.
  const backwards=v.shell==='abe8'&&v.direction>0&&x>0
  const back=backwards?2.35:.713,ahead=backwards?.713:vintage?3.46:2.35
  return {...v,seat:{x,y,z:5.63},saloon:{minX,maxX,high,aisle:vintage?1.27:.946,shelf,back,ahead,
    well:v.shell==='abe8'&&v.code==='Bi 35606'?well:undefined}}
}
function formation(id:string,title:Bilingual,detail:Bilingual,vehicles:Vehicle[],livery:string,
    voice:Stock['voice'],pitch:number,limit:number,minRadius=150,custom=false):Stock{
  const {pivot,wheelbase,width,sku}=vehicles[0],i=vehicles.findIndex(v=>v.seat)
  return {id,title,detail,vehicles,livery,voice,pitch,limit,pivot,wheelbase,width,sku,minRadius,estimated:true,custom,scale:150,
    window:{...vehicles[i].seat!,car:i},lengths:vehicles.map(v=>v.length),pantos:vehicles.flatMap((v,i)=>v.pantos.length?[i]:[])}
}
const gex='10-1816',abe='10-1273'
export const swiss:Stock[]=[
  formation('GEX',['冰河特快','Glacier Express'],['Ge 4/4 III 644 與兩輛全景客車','Ge 4/4 III 644 and two panorama cars'],[
    {...car('ge644',gex,'Ge 4/4 III 644',105,59,15.6,17.8,[-34.02,34.02]),desk:[40.06,17.42,-2.68]},
    windowSeat(car('panorama',gex,'Ap 1314',125,86,13.6,17.9),-3.82,-42,42,16.94,20.1),
    windowSeat(car('panorama',gex,'Bp 2535',125,86,13.6,17.9),4.17,-42,42,16.94,20.1)
  ],'#c23430','air',.82,80),
  formation('ALLEGRA',['阿萊格拉 3506','Allegra 3506'],['雙電壓電聯車「安娜・馮・普蘭塔」','Dual-voltage unit “Anna von Planta”'],[
    {...windowSeat(car('abe8',abe,'ABe 4/4 35106',112,70,14.5,17.82,[collector[0]]),17.9,-44,34),desk:[deskX,deskY,deskSide]},
    windowSeat(car('abe8',abe,'Bi 35606',106,68,13.6,17.82,[collector[1]]),middleSeat,-42,42),
    {...windowSeat(car('abe8',abe,'ABe 4/4 35006',112,70,14.5,17.82,[collector[2]],-1),-17.9,-34,44),desk:[-deskX,deskY,-deskSide]}
  ],'#ae2f35','electric',1.19,90),
  formation('BB30',['伯連納黃電車 30','Bernina railcar 30'],['黃銅燈框與木座椅的觀光編組','Heritage yellow train with brass lamps and wood seats'],[
    {...windowSeat(car('bernina','bb-motor','ABe 4/4 I 30',93,56,13.42,16.84,[berninaBow]),berninaRows[1],-28.77,30.73,16.53,19.83),desk:drivingSeat},
    windowSeat(car('bernina','bb-coach','B',84,53,13,16.84),trailerRows[3],-30,30,16.53,19.83)
  ],'#dfaa31','bell',.91,40,200,true),
  formation('HEIDI',['海蒂 11 號','Heidi No. 11'],['蒸汽水櫃機車與三輛木造客車','Tank locomotive and three wooden coaches'],[
    {...car('heidi','heidi-11','G 3/4 11',62,23.56,pitch,17.28),drivers},
    ...[1,2,3].map(i=>windowSeat(car('landau','rhb-coach','B '+i,85,52,12.95,16.63),-5.57,-30,30,16.53,19.83))
  ],'#386044','steam',1.17,40,230,true),
  formation('CROC',['雷蒂亞鱷魚 415','Rhaetian Crocodile 415'],['六軸電力機車、行李車與三輛綠色客車','Six-axle electric, baggage van and three green coaches'],[
    {...car('croc','10-1987','Ge 6/6 I 415',90,46,18.84,17.51,[-14.97,14.97]),axles:3},
    car('van4220','10-1987','D 4220',93,59,13.41,17.42),
    ...['A 1235','B 2355','B 2362'].map((code,i)=>{
      const {seat,minX,maxX}=ewLayout(i===0)
      return windowSeat(car('ew1','10-1987',code,120,80,13.4,17.84),seat,minX,maxX)
    })
  ],'#9c542b','reed',.88,55)
]

export const swissProducts:Product[]=[
  {sku:'10-1987',cat:'trains',maker:'KATO',region:'JP',unit:'car',pack:5,ja:'Ge6/6-I レーティッシュ・クロコダイル＋アルプスの緑の客車',
    title:['鱷魚機車與綠色客車五輛組','Crocodile and green coaches, five-car set'],size:'1:150 · ≈ 543 mm · R150',
    note:['以車體加遊戲車鉤間隙估算佔用長度。短月台只通過。','Length includes estimated bodies and coupling gaps in the simulation. Runs through short platforms.'],
    contents:['Ge 6/6 I 415、D 4220、A 1235、B 2355、B 2362。','Ge 6/6 I 415, D 4220, A 1235, B 2355 and B 2362.'],
    source:crocodile,outlet:crocSet,availability:'listed',checked:'2026-12-24',estimated:true},
  {sku:gex,cat:'trains',maker:'KATO',region:'JP',unit:'car',pack:3,ja:'アルプスの氷河特急 基本セット',
    title:['冰河特快三輛基本組','Glacier Express three-car base set'],size:'1:150 · 355 mm · R150',
    note:['車身各段與座位依比例估算。隨附直線軌不列入本桌的可撓軌用量。','Individual lengths and seats are estimated. Included straight tracks are not counted towards the flex track on this table.'],
    contents:['Ge 4/4 III 644、Ap 1314、Bp 2535，另附 S124 三支。','Ge 4/4 III 644, Ap 1314, Bp 2535 and three S124 sections.'],
    source:glacier,outlet:gexLength,availability:'listed',checked:'2026-12-24',estimated:true},
  {sku:abe,cat:'trains',maker:'KATO',region:'JP',unit:'car',pack:3,ja:'レーティッシュ鉄道 ABe8/12 アレグラ',
    title:['阿萊格拉三輛組','Allegra three-car set'],size:'1:150 · 330 mm · R150',
    note:['同品號有不同車號，請核對盒側的 3506「Anna von Planta」。車體尺寸與台車間距為估算。','This set number has several editions. Check for 3506 “Anna von Planta” on the box. Bodies and bogie centres are estimated.'],
    contents:['兩端動力車與中間客車，模型馬達在 35006。','Two driving cars and a centre trailer. The model motor is in 35006.'],
    source:allegra,outlet:emuLength,availability:'listed',checked:'2026-12-24',estimated:true},
  hand('bb-motor','trains',['伯連納 30 號電車','Bernina motor car No. 30'],'≈ 93 × 17 mm',
    ['參考保存車，手製一座菱形集電弓、車頂電阻箱與黃銅車燈。','Modelled on the preserved railcar with one diamond pantograph, roof resistors and brass lamps.'],'car'),
  hand('bb-coach','trains',['伯連納黃色客車','Bernina yellow trailer'],'≈ 84 × 17 mm',
    ['為鷹谷配製的復古拖車，座椅採木條排列。','A period-style trailer with slatted seats, designed for Falkental.'],'car'),
  hand('heidi-11','trains',['海蒂蒸汽機車','Heidi tank locomotive'],'≈ 62 × 17 mm',
    ['以 G 3/4 11 為原型，三軸動輪與連桿同步運轉。','Based on G 3/4 11, with three coupled driving axles and moving rods.'],'car'),
  hand('rhb-coach','trains',['深綠木造客車','Pine-green wooden coach'],'≈ 85 × 17 mm',
    ['鷹谷自製，車廂兩端有開放式踏台和金屬扶手。','Built for Falkental with open end platforms and metal handrails.'],'car')
]

export const swissAlbum:CatalogueEntry[]=[
  {id:54,stock:'GEX',car:0,region:'CH',kind:'engine',year:'1930',title:swiss[0].title,
    subtitle:['六月的第一班車','The first June crossing'],
    story:['1930 年 6 月 25 日，第一班冰河特快從策馬特出發，開往聖莫里茲。當年大雪會封住山口，旅人得等夏天才能走完這趟旅程。鷹谷的紅色 644 號機車牽引的是後來的全景客車，今天就坐在窗邊，等山谷從隧道口展開。','On 25 June 1930 the first Glacier Express left Zermatt for St Moritz. Snow closed the pass each winter and travellers had to wait for summer. Here red No. 644 hauls a later generation of panorama cars. Take a window seat and watch the valley open up at the tunnel mouth.'],
    sources:[express,glacier,gexLength]},
  {id:55,stock:'GEX',car:1,region:'CH',kind:'coach',year:'Ap 1314',title:['冰河特快全景一等車','Glacier Express panorama first class'],
    subtitle:['窗戶延伸到頭頂','A window onto the sky'],
    story:['「轉一下杯子！」1980 年代，冰河特快爬坡或繞進螺旋隧道時，列車員會這樣提醒旅客。把特製的斜腳杯轉向坡頂，飲料就不容易灑出來。坐進機車後方的 Ap 1314，找找桌上那對杯子，再順著全景窗往上看，石拱橋就在頭頂。','“Turn your glasses!” In the 1980s, Glacier Express guards called out as the train climbed or curled through a spiral tunnel. Turning the slanted glasses uphill helped keep drinks from spilling. In Ap 1314, just behind the engine, look for the pair on the table. Then follow the panorama window up to the stone arches.'],
    sources:[express,glacier,'https://www.glacierexpress.ch/en/train-classes']},
  {id:56,stock:'ALLEGRA',car:0,region:'CH',kind:'set',year:'2010',title:swiss[1].title,
    subtitle:['一聲山間的問候','A mountain greeting'],
    story:['「Allegra」是羅曼什語的問候。2010 年的 3506 編組以安娜・馮・普蘭塔命名。雙電壓設計讓它能在使用不同供電系統的路線之間行駛。遇上伯連納線千分之七十的陡坡，這列紅色電車備有五套煞車系統。從頭等艙的玻璃隔間望過去，司機坐在正中央。低地板中間車頂的集電弓用於交流區間，換到直流路線就輪到兩端的集電弓。','Allegra is a greeting in Romansh. Unit 3506, built in 2010, bears the name Anna von Planta. Its two electrical systems let it run between lines with different power supplies. The red unit has five braking systems for work on grades like the Bernina line’s 70‰. Through the glass in first class you can see the driver sitting in the centre. The low-floor middle car carries the AC pantograph. The two end cars carry the DC ones.'],
    sources:[allegra,'https://www.haribu.ch/RhB_Roma/RhB.pdf#page=12',emuLength,classAllegra,newer1273,older1273]},
  {id:57,stock:'BB30',car:0,region:'CH',kind:'set',year:'1911',title:swiss[2].title,
    subtitle:['百年山路上的一抹黃','A century in yellow'],
    story:['1911 年交車時，伯連納鐵路的 22 號電車還帶著行李間。1953 年改造為 30 號，車頂換上一座菱形集電弓。2000 年秋天，它又穿回旅人記憶裡的黃色。鷹谷特地為它做了一輛同色拖車。','Bernina railcar 22 arrived in 1911 with a luggage compartment. Rebuilt as No. 30 in 1953, it gained a single diamond pantograph. In autumn 2000 it wore its familiar yellow again. Falkental gave it a matching hand-built trailer.'],
    sources:[yellow,yellowHistory,yellowPhoto,openPlatform,historic]},
  {id:58,stock:'HEIDI',car:0,region:'CH',kind:'engine',year:'1902',title:swiss[3].title,
    subtitle:['重燃爐火的人們','The people who lit the fire again'],
    story:['11 號機車出廠於 1902 年，在 1952 年的電影《海蒂》裡露面，從此有了這個暱稱。離開日常班次後，志工組織 Club 1889 於 2000 年把它接回來，讓鍋爐再度升起蒸汽。靠近桌邊，看看三對動輪一起轉動。','Built in 1902, No. 11 earned its nickname after appearing in the 1952 film Heidi. Long after its regular working days, volunteers from Club 1889 brought the engine back in 2000 and restored it to steam. Come down to the edge of the table to see the three pairs of drivers turn together.'],
    sources:[steam]},
  {id:59,stock:'CROC',car:0,region:'CH',kind:'engine',year:'1929',title:swiss[4].title,
    subtitle:['轉彎時，看它的兩端','Watch both ends on the bends'],
    story:['1929 年出廠的 415 號是這批雷蒂亞鱷魚的最後一個車號。中央車身像一座橋，架在兩組各有三軸的動力轉向架上。進入急彎時，兩端長鼻會各自轉向。牆上的展示列車，搭配的是 1980 年代風格的行李車和綠色客車。','Built in 1929, No. 415 was the last number in the Rhaetian Crocodile series. The centre body bridges two three-axle power trucks. Watch the long noses turn independently on a sharp bend. The wall display pairs it with a baggage van and green coaches in 1980s livery.'],
    sources:[crocHistory,crocodile,crocSet]}
]
