import type { Product,Supply,Unit } from '../../core/types.ts'
import type { Bilingual } from '../../core/geometry.ts'

// Each row describes what is sold. A vehicle may use it as a donor only.
// The JP shop statuses record the control observed on the product page,
// not an undertaking to ship a model to any particular destination.
export const visitorProducts:Product[]=[]
const k=(id:string)=>'https://www.e-katomodels2.com/shop/g/g'+id+'/'
const check:Bilingual=['客座運轉。長度按模型設計估算，須試裝連結器並在小半徑彎道試車。','Guest stock. Coupled dimensions are estimates. Test couplers and swing on the tightest curve.']
const taiwan:Bilingual=['鐵支路車與本室電源、車鉤和集電弓高度需試配。台灣通路另查現貨。','Test contact height, couplers and controller compatibility. Confirm stock with the Taiwan retailer.']
function product(sku:string,ja:string,title:Bilingual,size:string,pack:number,source:string,contents:Bilingual,
  note:Bilingual=check,outlet=k(sku),maker='KATO',region='JP',availability:Supply='order',unit:Unit='car'){
  visitorProducts.push({sku,maker,cat:'trains',ja,title,size,pack,contents,source,outlet,region,checked:'2026-12-20',availability,note,unit,estimated:true})
}

product('7570032','Elektrolokomotive 101 003-2, DB AG',['德鐵 101 003-2 數位音效版','DB 101 003-2 with digital sound'],
  '1:160 · 119 mm · R192 mm',1,"https://www.fleischmann.de/fes/productos/locomotoras/locomotoras-electricas/7570032-electric-locomotive-101-003-2-db-ag.html",['電力機車一輛','One electric locomotive'],
  ['德國版 9 mm 軌距。雙軌直流數位音效車，須向通路確認解碼器可否在類比電源運轉。','German N, 9 mm. Confirm decoder operation on analogue two-rail DC with the retailer.'],
  "https://www.modellbahnshop.de/de/fleischmann-7570032-n-e-lok-101-003-2-db-ag-ep-v-dc-sound/pd/218152",'Fleischmann','DE')
function touch(sku:string,id:number,ja:string,title:Bilingual,size:string,pack:number,outlet:string,note:Bilingual=taiwan,availability:Supply='absent'){
  product(sku,ja,title,size,pack,'https://www.touch-rail.com.tw/product/detail/id-'+id,
    [pack+' 輛',pack===1?'One car':pack+' cars'],note,outlet,'TOUCH-RAIL','TW',availability)
}
touch('NR-1002',150,'台鐵 E200-400 電力機車頭',['E200 系電力機車・動力版','Powered E200-family locomotive'],'1:150 · ≈114 mm',1,
  "https://taiwanrailwayshop.com/product/19066391165/%E5%8F%B0%E9%90%B5%E9%9B%BB%E5%8A%9B%E6%A9%9F%E8%BB%8AE200E300E400%E5%9E%8B%E6%9C%89%E5%8B%95%E5%8A%9B%E9%A6%AC%E9%81%94N",['通路也寫 NR1002。選 E200 車身，E201 需核車號。E238 需重塗黑橘雙色，另驗集電弓。','Also sold as NR1002. Select an E200 body, check the number for E201 and repaint for E238. Test the collectors.'])
touch('NR1001',152,'台鐵R100柴電機車頭 (橘色動力車)',['R100 橘色動力機車','Orange R100 diesel-electric'],'1:150 · ≈105.4 + 5.6 mm',1,
  "https://taiwanrailwayshop.com/product/19366388493/%E5%8F%B0%E9%90%B5%E6%9F%B4%E9%9B%BB%E6%A9%9F%E8%BB%8AR100%E5%9E%8B%28%E6%A9%98%29%E6%9C%89%E5%8B%95%E5%8A%9B%E9%A6%AC%E9%81%94N%E8%BB%8CN%E8%A6%8F%E9%90%B5%E9%81%93%E6%A8%A1",['實車 15.8 m，含模型車鉤間隙暫估 111 mm。R138 核號，R123 改漆。R40 及 R207 僅借用傳動零件，需重製底盤與外殼。先核控制器。','15.8 m prototype. Allow 111 mm with model coupling gap. Check R138 and repaint for R123. For R40 and R207 salvage drive parts only and rebuild frames and bodies. Check voltage.'])
touch('NK3502',129,'35TP32850型 通勤客車廂',['35TP32850 藍皮通勤客車','Blue 35TP32850 coach'],'1:150 · ≈135 mm',1,
  "https://www.momoshop.com.tw/TP/TP0001985/goodsDetail/TP00019850000973",['通路以 35TP32850 型販售，須核對品號與藍色色調。與 KATO 蒸機混編時需轉接車鉤。','The retailer lists class 35TP32850. Confirm code and blue paint. Adapt the coupler for a KATO locomotive.'],'listed')
touch('NK3504',131,'莒光號客車廂40FP10000型',['莒光號普通座車','Chu-Kuang standard coach'],'1:150 · ≈136 mm',1,"https://mall.iopenmall.tw/104333/index.php?action=product_detail&prod_no=P10433315260216")
touch('NK3508',147,'莒光號客車廂35BCK10600型商務客車',['商務客車・鳴日改造用','Business coach for Future conversion'],'1:150 · ≈136 mm',1,
  "https://www.mjmodeltw.com/products/%E9%90%B5%E6%94%AF%E8%B7%AF-nk3508-n%E8%A6%8F-35bck10600%E8%A1%8C%E5%95%86%E5%8B%99%E5%9E%8B-%E8%8E%92%E5%85%89%E8%99%9F%E5%AE%A2%E8%BB%8A%E5%BB%82",['加工窗帶與座艙，遮噴黑橘。此品號為改造底車。','Reshape the window band and interior and mask for orange and black. This code is for the donor coach.'])
touch('VM3010',174,'台鐵 EMU700型 電聯車組',['EMU700 無階化八輛組','EMU700 step-free set'],'1:150 · ≈1110 × 19 × 23 mm · DC 15 V',8,
  "https://mall.iopenmall.tw/104333/index.php?action=product_detail&prod_no=P10433315251749",['依原廠長 111、寬 1.9 推定單位為 cm，重新上色。先核 DC 15 V 與控制器的運轉範圍。','Assumes cm for the listed 111 by 1.9. Repaint for the exchange train. Check 15 V DC operation on the layout supply.'])
touch('VM3004',188,'台鐵 EMU100型 自強號電聯車組',['EMU100 十輛組','EMU100 ten-car set'],'1:150 · ≈1350 × 19 × 26 mm · DC 15 V',10,
  "https://mall.iopenmall.tw/104333/index.php?action=product_detail&prod_no=P10433315270950",['五節動力組加五節無動力組。原廠長度欄單位不明，暫估全長 135 cm。驗證 DC 電源。','Powered five plus unpowered five. Length units on the listing are unclear. Assumes 135 cm overall. Test DC supply.'])

product('2024','C57 1次形',['C57 一次型・CT273 改造用','C57 first series for CT273 conversion'],
  '1:150 · ≈145 mm',1,"https://www.katomodels.com/product/n/c57_n",['機車與煤水車一組','Engine and tender together'],
  ['KATO 直營缺貨，另見中古通路。換車牌、煙囪與前端細部。請核對傳動、車鉤及煤水車連桿。','KATO direct unavailable. Used listing only. Rebuild plates, stack and front details. Check the running gear, coupling and tender drawbar.'],
  "https://netmall.hardoff.co.jp/product/6712987/",'KATO','JP','listed','set')
product('8055','ホキ2500（2両入）',['石灰石斗車改造底車','Limestone hopper donors'],
  '1:150 · ≈81 mm × 2',2,"https://www.katomodels.com/product/n/hoki2500",['兩輛，含 TR213 轉向架','Two cars with TR213 bogies'],
  ['保留行走機構。重作斗身、加肋板和側手輪，黑底白字。P35BH2000 車架須試裝。','Keep running gear. Build ribbed bodies with side handwheels and white lettering on black. Trial fit the P35BH2000 frames.'])
const pp="https://www.katomodels.com/product/n/e500_pp_tze_chiang",hitachi="https://www.katomodels.com/product/n/tr_emu3000"
product('10-2086','台湾鉄路 E500型 2両セット',['台鐵 E500 雙機組','Taiwan Railways twin E500s'],'1:150 · ≈133 mm × 2',2,pp,
  ['E503、E504，兩輛動力車','E503 and E504, both powered'],
  ['E501 需改號。用於 E1000 時只取傳動零件，車殼、底盤須自製。雙機試配電流與速度。','Renumber for E501. For E1000 salvage the drives only and build new frames and shells. Match speed and current draw.'])
product('10-2087','台湾鉄路「PP自強号」客車 6両基本セット',['推拉自強號基本客車','Push-pull express coach set'],'1:150 · ≈816 mm',6,pp,
  ['六輛，含親子車與乘務室車','Six cars including family and crew compartments'],
  ['採縮編展示，不再重複計入增結包。另配兩端機車。','Short exhibit formation. No expansion box. A locomotive is required at each end.'])
for(const [i,sku] of ['10-1790','10-1791'].entries())product(sku,'台湾鉄路 EMU3000(赤) 6両'+(i?'増結':'基本')+'セット',
  i?['EMU3000 紅帶增結組','EMU3000 red expansion']:['EMU3000 紅帶基本組','EMU3000 red base'],
  '1:150 · R249 mm · ≈'+(i?834:846)+' mm',6,hitachi,['紅帶六輛','Six red-stripe cars'],
  ['兩包合計十二輛。日本通路限當地採購。台灣請洽代理商核 10-1790-1 全編組，擇一購買。','Two boxes make twelve. Japan listing is domestic only. In Taiwan ask the distributor for the single 10-1790-1 full set instead.'])

product('11-109','ポケットライン チビ凸用動力ユニット',['雙軸動力底盤','Two-axle powered chassis'],
  '54 × 16 × 14.5 mm · 28 mm · R117 mm',1,k('11-109'),['一具動力底盤','One motor chassis'],
  ['輪距 28 mm 為通路值。R117 限底盤，改造後須重驗。自製機罩與車室，留出輪緣和車鉤間隙。','Retailer gives 28 mm wheelbase. R117 applies to the drive alone. Fit hood and cab, clear flanges and couplers, and retest.'],
  "https://www.dm-toys.de/de/produktdetails/Kato_11-109.html",'KATO','DE','listed','piece')
product('10-503-2','チビロコセット メルヘンの国のSL列車',['小蒸機與短客車','Pocket steam train'],
  'N · ≈153 mm · R150 mm',3,k('10-503-2'),['蒸機一輛與客車兩輛','One engine and two coaches'],
  ['動力裝在客車內。以墨綠、米白重塗，另製車名牌。自由比例。','The coach pushes the engine. Repaint in cedar and cream and fit new plates. Free scale.'])
product('10-2077','E233系中央線（T編成・グリーン車組込）基本セット（3両）',['E233 中央線 T 基本組','Chūō E233 base set'],
  '1:150 · ≈405 mm · R249 mm',3,"https://www.katomodels.com/product/n/e233_chuo_12cars",['T15，1、7、12 號車','T15 cars 1, 7 and 12'],
  ['品名含綠色車廂編組，三輛基本組本身不含雙層車。','The full formation has Green cars. The three-car base contains no double-deck car.'])
product('10-1912','E231系500番台 中央・総武緩行線 6両基本セット',['E231 黃帶基本組','Chūō–Sōbu E231 base set'],
  '1:150 · ≈810 mm · R249 mm',6,"https://www.katomodels.com/product/n/e231_500kei_chuo_sobu",['A538 六輛','Six cars of A538'])
product('10-1969','E5系新幹線「はやぶさ」基本セット（3両）',['E5 隼號三輛基本組','E5 Hayabusa base set'],
  '1:160 · ≈493 mm · R315 mm',3,"https://www.katomodels.com/product/n/e5kei_hayabusa_slm",['U3 三輛，含動力車','Three U3 cars, powered'],
  ['標準軌新幹線 N 規。核對鼻端外擺、裙板和月台間隙，特別是 R315。','Shinkansen N. Test nose swing, skirts and platforms, especially on R315.'])
product('10-896S','923形3000番台〈ドクターイエロー〉3両基本セット',['923 黃博士基本組','Doctor Yellow base set'],
  '1:160 · ≈499 mm · R315 mm',3,"https://www.katomodels.com/product/n/923type_doctor_yellow",['T5，1、2、7 號車','T5 cars 1, 2 and 7'])
product('10-897','923形3000番台〈ドクターイエロー〉増結セット（4両）',['923 黃博士增結組','Doctor Yellow expansion'],
  '1:160 · ≈625 mm · R315 mm',4,"https://www.katomodels.com/product/n/923type_doctor_yellow",['T5，3 至 6 號車','T5 cars 3 to 6'],
  ['直營缺貨，另列經銷商。與 10-896S 合組七輛，需確認同批車的色差。','Direct shop unavailable. Check the alternative retailer. Pair with 10-896S and check colour across batches.'],"https://kotobukir.net/item-detail/1831069")
product('10-1237','583系 6両基本セット',['583 系臥鋪基本組','583 sleeper base set'],
  '1:150 · ≈852 mm',6,"https://www.katomodels.com/product/n/581kei",['六輛基本組','Six-car base'],
  ['KATO 直營缺貨，另見中古通路。另計文字頭標。','KATO direct unavailable. Check the used listing. Text headmark counted separately.'],
  "https://netmall.hardoff.co.jp/product/3330671/",'KATO','JP','listed')
product('11-326','トレインマーク変換装置 581・583系（文字）',['581／583 文字頭標','581/583 text headmark kit'],'N · 581/583',1,k('11-326'),
  ['一組，含「みちのく」','One set including Michinoku'],
  ['替換兩端頭標，先核實車兩端需要的轉筒數。','Fit at both cabs. Confirm number of matching drums in the pack.'],k('11-326'),'KATO','JP','order','set')
product('97239','JR キハ143形ディーゼルカー（札沼線）セット',['札沼線柴油客車組','Sasshō diesel set'],
  '1:150 · ≈408 mm',3,"https://www.tomytec.co.jp/tomix/products/n/97239.html",['キハ143 兩輛，キサハ144 一輛','Two KiHa 143s and one KiSaHa 144'],check,
  "https://www.suruga-ya.jp/product/detail/600096266",'TOMIX','JP','listed')
product('7462','JRディーゼルカー キハ40-400形',['北海道單節柴油車','Hokkaidō single railcar'],
  '1:150 · ≈142 mm',1,"https://www.tomytec.co.jp/tomix/products/n/7462.html",['動力客車一輛','One powered railcar'],check,"https://takaratomymall.jp/shop/g/g4543736074625/",'TOMIX')
for(const [i,sku] of ['5711','5713'].entries())product(sku,'コアレスモーター動力ユニット（'+(i?'18m級':'20m級A')+'）',
  i?['18 m 級動力底盤','18 m powered chassis']:['20 m 級動力底盤 A','20 m powered chassis A'],
  (i?'123.95 / 78.4':'136.95 / 91.4')+' / 13.5 mm',1,'https://www.greenmax.co.jp/gm-product/'+sku+'.html',
  ['一輛份，長／轉向架中心距／軸距','One drive. Length / pivot centres / wheelbase'],
  ['另切板製作車殼、台車框與底部機器。十輛編組須試牽引力及配重。集電弓與燈組另驗。','Fabricate body, truck sides and underfloor boxes. Test ballast and tractive effort for ten cars. Verify collectors and lighting.'],
  i?"https://joshinweb.jp/watch/13393/4946950571305.html":"https://store.shopping.yahoo.co.jp/gm-store-web/5711.html?device=sp&pagetype=3",'GREENMAX','JP',i?'listed':'order')
product('TT-03R','鉄道コレクション 走行用パーツセットTT-03R',['改造用拖車輪組','Wheelsets for unpowered cars'],
  'N · Ø5.6 mm × 2',2,"https://www.tomytec.co.jp/diocolle/items/pdf/newitem_20170209_08.pdf#page=1",['兩輛份黑色輪組','Black wheelsets for two cars'],
  ['自製車架和台車框的試作零件。確認軸長、集電、連結與滾動阻力。','Trial parts for fabricated frames and bogies. Verify axle length, pickups, couplers and rolling resistance.'],
  "https://hs-tamtam.co.jp/product/detail/201777/",'TOMYTEC')
