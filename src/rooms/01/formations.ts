import type { Bilingual } from '../../core/geometry.ts'
import type { Stock,Vehicle,Voice } from '../../core/types.ts'

// Longitudinal pitch includes the coupling. Width, truck spacing and the
// horn tuning are modelling parameters unless the parts note says otherwise.
// Raised shoe centres shift towards a bogie to follow this room's R315 curves.
// Validate actual shoe position or run lowered for guest models.
// The car's seat coordinate also locates a clear window in the moulding.
type Changes=Partial<Vehicle>
const view={x:0,y:16.69,z:4.79}
function car(shell:string,code:string,sku:string,length=135,pivot=92,direction=0,extra:Changes={}):Vehicle {
  return {shell,code,sku,length,pivot,direction,width:19.3,axles:2,wheelbase:14,pantos:[],seat:{...view},...extra}
}
function head(kind:string,code:string,sku:string,length:number,pivot:number,extra:Changes={}):Vehicle{
  return car(kind,code,sku,length,pivot,1,{seat:undefined,...extra})
}
const raw=(sku:string,qty:number)=>({sku,qty})
const shell=(amount=.009)=>[raw('shed',amount),raw('greenhouse',.00122)]
const hand=(n:number,drive:string='5711',amount=.009)=>({
  sku:n===0?drive:'TT-03R',materials:shell(amount)
})
function set(id:string,title:Bilingual,vehicles:Vehicle[],voice:Voice,pitch:number,livery:string,detail:Bilingual,extra:Partial<Stock>={}):Stock{
  const first=vehicles[0],idx=vehicles.findIndex(q=>q.seat)
  const glass=vehicles[Math.max(0,idx)]
  const seat=glass.seat??(id==='10T'?{x:-1.48,y:18.49,z:4.71}:id==='R200'?{x:glass.length*.5-14.07,y:18.9,z:4.73}:{x:glass.length*.5-13.84,y:18.94,z:4.99})
  return {id,title,sku:first.sku,detail,livery,vehicles,voice,pitch,window:{car:Math.max(idx,0),...seat},
    lengths:vehicles.map(v=>v.length),pivot:first.pivot,wheelbase:first.wheelbase,
    width:Math.max(...vehicles.map(v=>v.width)),pantos:vehicles.flatMap((v,i)=>v.pantos.map(()=>i)),
    minRadius:315,estimated:true,...extra}
}
const numberOf=(n:number,fn:(i:number)=>Vehicle)=>Array.from({length:n},(_,i)=>fn(i))
function blue(n:number){
  return numberOf(n,i=>car('blue','35TP32850 · '+(i+1),'NK3502',135,91,0,{seat:{x:0,y:16.56,z:5.64}}))
}
function chu(n:number){
  return numberOf(n,i=>car('chu','40FP10000 · '+(i+1),'NK3504',136,92))
}
function musk(n:number){
  return numberOf(n,i=>car('future','35BCK · '+(i+1),'NK3508',136,92,0,{materials:shell(.00161)}))
}
const cowl={wheelbase:22.1,axles:3 as const,width:18.66}
const rods={...cowl,pantos:[-35.21,35.21]}
function pp(){
  return ['PPT','PPH','PPT','PPC','PPT','PPP'].map((code,i)=>
    car('pp','35'+code+' · '+(i+1),'10-2087',136,92,0,{code:({PPT:'35PPT1000',PPH:'35PPH1300',PPC:'35PPC1400',PPP:'40PPP2500'} as Record<string,string>)[code]+' · '+(i+1)}))
}
const unit=(labels:string,s:string,sku:string,length=135,pivot=92,
  f?:(name:string,i:number)=>Changes)=>{
  const list=labels.split(' ')
  return list.map((name,i)=>car(s,name,sku,length,pivot,i===0?1:i===list.length-1?-1:0,
    {pantos:name.startsWith('EP')?[40]:[],...f?.(name,i)}))
}
const localPack=(livery:string)=>unit('EMC EP ET EM',livery,'5711',136.95,91.4,(code,i)=>({
  ...hand(i),wheelbase:13.5,code:code+'500',width:19.1,seat:{x:livery==='daewoo'?21:0,y:16.24,z:livery==='daewoo'?4.47:3.16}
}))
const paintNote:Bilingual=['依照片改號及重塗。車殼與連結器須試裝。','Renumber and repaint from photographs. Test the shell and couplers.']
const kitNote:Bilingual=['用市售動力及輪組自製車殼。尺寸為設計值，需試裝。','Scratch-built bodies with commercial running gear. Design dimensions need a trial fit.']
const guest:Bilingual=['客座運轉，須核對實品連結長度及通過淨空。','Guest run. Check the coupled length and clearances on the physical model.']
const longNote:Bilingual=['全列超過 992 mm，在三線皆不停靠，請在直線通過試車。','Over 992 mm. Runs through every station. Place on a clear straight.']
export const visitors:Stock[]=[
  set('101',['德鐵 101 003-2','DB 101 003-2'],[
    head('db','101 003-2','7570032',119,65,{pantos:[-35,36],wheelbase:16.72,width:18.55})
  ],'electric',.902,'#d13939',['單機回送。德國 N 規 1:160，9 mm 軌距。請確認音效解碼器的類比模式。','Light engine. German N at 1:160 on 9 mm track. Verify analogue mode on the sound decoder.'],{scale:160,minRadius:192}),
  set('E238',['E238・鳴日號','E238 · Future'],[
    head('sunrise','E238','NR-1002',114,68,{...rods,materials:shell(.00187)}),...musk(3)
  ],'chime',.946,'#e77026',paintNote,{custom:true}),
  set('R40',['R40・海軍藍','R40 · Navy'],[
    head('g12','R40','NR1001',101,65,{...cowl,materials:shell(.0068),wheelbase:21.1}),...blue(2)
  ],'diesel',.87,'#344a6a',['R20 型的高鼻端。R100 僅作改造來源，短底盤和傳動需另製。','High-nose R20. The R100 is a donor only. Rebuild the short frame and drive.'],{custom:true}),
  // 15.8 m / 150 + 5.6 mm model coupling clearance, rounded to 111.
  set('R123',['R123・藍皮','R123 · Blue'],[
    head('rblue','R123','NR1001',111,70,{...cowl,materials:shell(.00172)}),...blue(3)
  ],'diesel',1.024,'#1d3961',['由動力版橘色 R100 改色。藍色 NR1004 原廠頁動力說明互相矛盾。','Repaint the powered orange R100. The maker gives conflicting motor information for blue NR1004.'],{custom:true}),
  set('CT273',['CT273・蒸汽女王','CT273 · Steam Queen'],[
    head('pacific','CT273','2024',94,54,{width:18.55,wheelbase:14,packUnits:.5,materials:shell(.0022)}),
    car('tender','CT273 T','2024',51,30,0,{wheelbase:10,seat:undefined,packUnits:.5}),...blue(4)
  ],'steam',.874,'#66544a',['機車與煤水車同盒。以 C57 改裝，後掛四輛藍皮客車。','Engine and tender share one box. C57 conversion with four blue coaches.'],{limit:76,custom:true}),
  set('R200',['R200・石灰石列車','R200 · Limestone'],[
    head('stadler','R207','NR1001',134,82,{...cowl,materials:shell(.0089),wheelbase:23.4}),
    ...numberOf(4,i=>car('hopper','P35BH2000 · '+(i+1),'8055',81,53,0,
      {width:18.91,wheelbase:12.05,materials:shell(.0057).slice(0,1),seat:undefined}))
  ],'air',.887,'#99a4ae',['假想貨列。R200 車殼、軸距與石斗車皆為改造提案。','Exhibition freight. The R200 body, truck spacing and hoppers are conversion proposals.'],{custom:true,limit:82}),
  set('R100',['R100・莒光號','R100 · Chu-Kuang'],[
    head('rorange','R138','NR1001',111,70,cowl),...chu(3)
  ],'diesel',.966,'#ec681e',guest),
  set('E500',['E500・推拉自強','E500 · Push-pull'],[
    head('toshiba','E501','10-2086',133,80,{...cowl,pantos:[-34]}),...pp(),
    head('toshiba','E504','10-2086',133,80,{...cowl,pantos:[34],direction:-1})
  ],'chime',1.103,'#e5501b',['兩台 E500 夾六節 PP 客車。KATO 印 E503、E504，前機改號。全線通過。','Twin E500s around six PP trailers. Renumber the E503 in KATO’s E503/E504 set. Runs through all stops.'],{custom:true}),
  set('E201',['E201・莒光號','E201 · Chu-Kuang'],[
    head('ge','E201','NR-1002',114,68,rods),...chu(4)
  ],'electric',.988,'#ec812f',guest),
  set('10T',['10 t・調車機','10 t yard shunter'],[
    head('ten','10 t','11-109',54,28,{width:16.98,axles:1,wheelbase:0,materials:shell(.0025)})
  ],'shunter',1.135,'#f69229',['原創雙軸調車機。短軸距通過絕緣心軌時先測試集電。','Original twin-axle shunter. Test short-wheelbase pickups over insulated frogs.'],{limit:33,custom:true}),
  set('E1000',['E1000・推拉自強','E1000 · Push-pull'],[
    head('pphead','E1001','10-2086',115,69,{pantos:[-28],materials:shell(.0089)}),...pp(),
    head('pphead','E1002','10-2086',115,69,{pantos:[28],direction:-1,materials:shell(.0089)})
  ],'air',1.092,'#e06324',['展場縮編。客車為成品，兩端動力車需自製，E500 只作動力零件來源。','Short exhibition rake with production coaches. Build both E1000s, salvaging drive components from the E500s.'],{custom:true}),
  set('KISO',['水瀨森林一號','Minase Forest No. 1'],[
    head('puff','木曽 1','10-503-2',49,23,{axles:1,wheelbase:0,width:16.2}),
    ...numberOf(2,i=>car('kiso','水瀬 '+(i+1),'10-503-2',52,31,0,{axles:1,wheelbase:0,width:16.17,seat:{x:0,y:14.61,z:4.12}}))
  ],'steamlet',1.251,'#366858',['森林小火車為本室創作。以 KATO 小型蒸汽列車改色，採自由比例。','An original forest excursion. Repaint the KATO pocket train, which uses a free scale.'],{limit:39,custom:true,minRadius:150}),
  set('E233',['E233・中央線','E233 · Chūō'],unit('クハE233-15 モハE233-215 クハE232-15','chuo','10-2077',135,92,
    (_,i)=>i===1?{pantos:[37]}:{}),'reed',1.047,'#ef8518',['中央線 T 編成基本組三輛。綠色車廂屬增結組，未裝入。','Chūō T formation in the three-car base set. Green cars belong to a separate expansion.'],{minRadius:249}),
  set('E231',['E231・總武線','E231 · Sōbu'],unit('クハE231-538 モハE231-612 モハE230-612 モハE231-613 モハE230-613 クハE230-538','sobu','10-1912',135,92,
    (_,i)=>i===1||i===3?{pantos:[37]}:{}),'reed',.969,'#f1c527',['黃帶 500 番台，六輛基本組。','Yellow-band 500 subseries in the six-car base set.'],{minRadius:249}),
  set('M2000',['2000 系・丸之內線','2000 · Marunouchi'],unit('2100 2200 2300 2400 2500 2600','metro','5713',123.95,78.4,
    (_,i)=>({...hand(i,'5713',.0083),width:18.53,wheelbase:13.5,seat:{x:19.9,y:16.85,z:4.81}})),'bell',1.065,'#d43535',['地下鐵客座列車。實車使用第三軌，模型由兩軌取電。採用 18 m 級底盤，請試裝。','Guest metro. The prototype collects from a third rail. Trial fit the 18 m chassis for two-rail running.'],{custom:true}),
  set('923',['923・黃博士','923 · Doctor Yellow'],unit('923-3001 923-3002 923-3003 923-3004 923-3005 923-3006 923-3007','yellow','10-896S',156.25,109.36,
    (_,i)=>({length:i===0||i===6?171.25:156.25,width:21.03,pantos:i===1?[-49]:i===5?[49]:[],wheelbase:15.62,
      sku:[0,1,6].includes(i)?'10-896S':'10-897',seat:{x:0,y:16.16,z:7.95}})),
    'bullet',.936,'#f9c72a',['T5 檢測編組七輛。1:160，同為 9 mm 軌距。三線皆通過。車窗視角假設捲簾已拉開。','Seven-car T5 inspection set. 1:160, 9 mm gauge. Runs through all stops. Window views assume raised blinds.'],{scale:160}),
  set('KiHa143',['キハ143・札沼線','KiHa 143 · Sasshō'],unit('キハ143-150 キサハ144-100 キハ143-100','sassho','97239',136,95),
    'air',1.195,'#5fba75',['兩端柴油客車，中間夾一輛無動力拖車。','Two diesel railcars with a single unpowered centre trailer.']),
  set('KiHa40',['キハ40-400・單行','KiHa 40-400'],[
    car('kiha40','キハ40 401','7462',142,96,2,{width:19.6})
  ],'air',1.238,'#7fb459',['雙駕駛室單節車，適合側線折返。','Single railcar with a cab at each end for siding reversals.']),
  set('EMU700',['EMU700・嗶嗶嗶嗶台灣號','EMU700 · Taiwan'],unit('EMC701 EP701 ET701 EM701 EM702 ET702 EP702 EMC702','taiwan','VM3010',138.75,92,
    ()=>({width:19,materials:shell(.0013),seat:{x:20.05,y:16.7,z:5.29}})),'chime',1.209,'#b83a4c',['701 與 702 兩組相連，台日交流紀念配色需自製。全線通過。','Units 701 and 702 together. Repaint for the Taiwan–Japan exchange livery. Runs through all stops.'],{custom:true}),
  set('SHAN',['山嵐號','Shanlan'],localPack('mist'),'chime',1.016,'#b3b060',kitNote,{custom:true}),
  set('DR2700',['DR2700・光華號','DR2700 · Kuang-Hua'],unit('DR2700 DR2750 DR2700','silver','5711',136.95,91.4,
    (_,i)=>({...hand(i),wheelbase:13.5})),'diesel',1.246,'#c0c0bd',kitNote,{custom:true}),
  set('EMU900',['EMU900・區間車','EMU900 · Local'],unit('ED EM EP EM EM EP EM EP EM ED','green','5711',136.95,91.4,
    (code,i)=>({...hand(i),wheelbase:13.5,code:code+'900',seat:{x:20.49,y:16.52,z:5.02}})),'electric',1.126,'#83b84a',longNote,{custom:true}),
  set('EMU500',['EMU500・區間車','EMU500 · Local'],localPack('daewoo'),'electric',1.047,'#3876ba',kitNote,{custom:true}),
  set('EMU100',['EMU100・英國婆','EMU100 · Tze-Chiang'],unit('EP100 EM100 ET100 ET100 ED100 EP100 EM100 ET100 ET100 ED100','british','VM3004',135,92,
    (_,i)=>({direction:i===4||i===9?-1:i===0||i===5?1:0})),
    'electric',.813,'#b87e36',longNote),
  set('EMU3000',['EMU3000・新自強','EMU3000 · Tze-Chiang'],unit('EDC EM1 EP-W1 EM2 ET EM1-B EP-W2 EM2 EM2 EP EM1 EDC','hitachi','10-1790',139,94,
    (code,i)=>({code:code+' 3000',length:i===0||i===11?145:139,sku:[0,1,2,5,10,11].includes(i)?'10-1790':'10-1791'})),
    'chime',.869,'#b73138',longNote,{minRadius:249}),
  set('HAI',['海風號','Haifeng'],localPack('sea'),'chime',1.146,'#8bbfba',kitNote,{custom:true}),
  set('583',['583 系・陸奧','583 · Michinoku'],unit('クハネ583-21 モハネ582-96 モハネ583-96 モハネ582-83 モハネ583-83 クハネ583-17','sleeper','10-1237',142,94,
    (_,i)=>i===1||i===3?{pantos:[-42,42]}:i===0?{materials:[raw('11-326',1)]}:{}),'air',.964,'#2d4565',['晝夜兼用特急。六輛基本組，另配「みちのく」文字頭標。','Day and night express. Six-car base set with a separate Michinoku headmark.'],{custom:true}),
  set('E5',['E5・隼號','E5 · Hayabusa'],unit('E523-3 E525-103 E514-3','falcon','10-1969',156.25,109.38,
    (_,i)=>({length:i===1?156.25:168.13,width:20.94,wheelbase:15.62,pantos:i===1?[49]:[],seat:{x:i===0?-40:i===2?40:0,y:15.68,z:7.89}})),
    'bullet',1.094,'#168f8f',['新幹線 U3 三輛基本組。原廠最小 R315，模型為 1:160，9 mm 軌距。','Three-car U3 base set. Maker minimum R315, 1:160 on 9 mm track.'],{scale:160}),
  set('MO',['MO-5278・確認車','MO-5278 · Inspection'],[
    car('patrol','MO-5278','11-109',63,28,2,{width:18.17,axles:1,wheelbase:0,materials:shell(.0044),seat:{x:0,y:16.17,z:4.7}})
  ],'shunter',.837,'#e6b019',['黃色雙軸巡軌車。依典藏車外觀自製，底盤和集電需試裝。','Twin-axle patrol car based on the preserved machine. Build the shell and test the chassis and pickups.'],{custom:true,limit:53})
]
