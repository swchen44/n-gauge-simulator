import type { Bilingual } from '../core/geometry.ts'
import type { Failure } from '../core/operation.ts'
import { platform } from '../platform/playdrop.ts'
import type { Lang } from '../core/bill.ts'
import { codeOf,counted,languageOf } from '../i18n/index.ts'
import {atlasText} from './atlas-text.ts'
import {studioText} from './studio-text.ts'

export const messages={
  trimArea:['每格 50 × 50 公分，邊緣依桌面尺寸縮短。以安裝點歸區，每個固定件只計一次。','50 cm grid with trimmed edge cells. Each fixed part is counted once at its anchor.'],
  alpineArea:['每格 381 × 381 mm，按安裝點歸區。跨格物件只算一次，車輛及車上配件另計。','381 × 381 mm squares. Each fixed part belongs to one cell by its anchor. Trains and on-board items are counted separately.'],
  alpineSize:['桌面 3,048 × 1,524 mm，每格 381 mm。面向鷹谷站，從左後角起算。','3,048 × 1,524 mm table. Each square is 381 mm. Start at the back left facing Falkental station.'],
  alpineGrid:['點有數量的格子看位置。每格 381 mm。','Pick a numbered cell. Each square is 381 mm.'],
  handmade:['自製','Handmade'],
  handmadeNote:['這是自製件，沒有零售型號。用量供備料參考，列入整桌用量，不計入待購包數。','Scratch-built with no retail number. The quantity appears on the full bill for planning and adds no packs to buy.'],
  alpineSigns:['德文招牌對照','German signs'],
  forestAlbum:['阿里山林鐵圖鑑','Alishan train album'],
  forestSigns:['林鐵站牌','Forest railway signs'],
  londonSize:['5,000 × 2,200 mm，每格 500 mm，前緣一排深 200 mm。自製配件請先試裝。','5,000 × 2,200 mm. Squares are 500 mm, with a 200 mm front row. Test fit handmade parts.'],
  londonAlbum:['倫敦蒸汽列車圖鑑','London steam album'],
  thaiSize:['4,600 × 1,880 mm。場景約 1∶150，軌距 9 mm。實車為米軌，這裡採 N 規折衷並將兩段支線縮成環線。','4,600 × 1,880 mm. Scenery about 1∶150. The two metre-gauge lines are represented by separate loops on 9 mm track.'],
  thaiAlbum:['泰國列車圖鑑','Thai train album'],
  thaiRoute:['美功線和馬哈猜線','Mae Klong and Maha Chai lines'],
  thaiMap:['A 線從美功穿過市場，開往班廉。渡船連接馬哈猜，再搭 B 線往翁威揚。點路線切換列車。','Take A through the market to Ban Laem. Cross by ferry to Maha Chai for line B to Wongwian Yai. Tap a line to switch.'],
  ofotenSize:['5,400 × 2,480 mm，1∶160，軌距 9 mm。客車和礦列分開供電。','5,400 × 2,480 mm, 1∶160 on 9 mm track. Separate passenger and freight supplies.'],
  ofotenAlbum:['北歐列車圖鑑','Nordic train album'],
  ofotenRoute:['奧福特鐵道','Ofoten Line'],
  ofotenMap:['A 線客車在港口與山中站停靠，B 線礦列反向通過。點路線可切換列車。','Passenger line A calls at the harbour and mountain station. Ore trains run the other way on B. Tap a line to switch.'],
  mesaSize:['5,260 × 2,060 mm，1∶160，軌距 9 mm。兩環各自供電。','5,260 × 2,060 mm, 1∶160 on 9 mm track. Independent power per loop.'],
  mesaAlbum:['西部列車圖鑑','Western train album'],
  mesaRoute:['新墨西哥雙線','New Mexico main lines'],
  mesaMap:['A 線往西，B 線往東。選擇編組或點路線圖切換列車。','Westbound A and eastbound B. Select a train or tap its line on the map.'],
  mesaSigns:['沿線招牌','Signs along the line'],
  londonRoute:['鐘庭環線','Bellcourt loop'],
  londonMap:['星潮號走 A 內環，子午郵車走 B 外環，方向相反。點 A 或 B 切換控制，按 F 跟車。站內另有兩條展示軌。','The Star on A and the Mail on B run in opposite directions. Select A or B and press F to follow. Two more tracks are for display.'],
  londonSigns:['英國鐵道標誌','British railway signs'],
  syltSize:['5,000 × 1,500 mm，每格 500 mm。面向海堤，從左後角起算。','5,000 × 1,500 mm. Each square is 500 mm. Start at the back left facing the causeway.'],
  syltAlbum:['北海列車圖鑑','North Sea train album'],
  coastRoute:['海堤雙線與潮汐','Causeway tracks and tides'],
  syltMap:['外圈 A 往敘爾特，內圈 B 回大陸。選「開車上火車」搭黃車越過海堤。點潮汐調整水位，選「隨時間」讓潮汐跟著時鐘走。','Outer A heads to Sylt. Inner B returns to the mainland. Drive aboard to ride in the yellow car. Tap the tide to set the water level. Auto follows the room clock.'],
  syltCamera:['拖曳旋轉，按住右鍵或用雙指平移。滾輪或雙指縮放。按 5 看全桌，6 看俯視。','Drag to orbit. Use the right button or two fingers to pan. Scroll or pinch to zoom. Press 5 for the table and 6 for overhead.'],
  forestSize:['4,000 × 2,000 mm，每格 500 mm。車體和景物採 1∶150。實車的 762 mm 軌距改作 N 規 9 mm。自製件請先試裝。','4,000 × 2,000 mm in 500 mm squares. Bodies and scenery are 1∶150. The 762 mm prototype gauge is widened to 9 mm for N track. Test fit handmade parts.'],
  forestMap:['從「沿線選站」選站與方向。巡航沿路停站，四處分道會停車換端。箭頭指向車頭，虛線是山洞。圖上顯示模型高度，車票顯示真實站高。1、3、6 倍只改變列車速度。到神木可走巨木步道，到祝山可下車看日出。','Use Station guide to choose a stop and direction. Auto calls at stations and changes ends at four switchbacks. Arrows mark the front, dashes the tunnels. The profile gives model heights and tickets show real elevations. The 1×, 3× and 6× speeds affect train movement. Walk among giant trees at Shenmu or see sunrise at Zhushan.'],
  uphill:['上山','Uphill'],downhill:['下山','Downhill'],
  alpineAlbum:['鷹谷鐵道圖鑑','Falkental rail archive'],
  alpinePins:['從配件圖鑑打開地圖，點選方格找出附近的配件。點數字標記可展開各個位置，按「隱藏標記」看原色。','Open the map in Parts. Choose a square to find nearby parts. Tap a numbered pin to see individual positions. Hide pins to see the original colours.'],
  railHeight:['軌頂高度與坡度','Rail height and grade'],
  bridgeKey:['橋梁','Bridge'],
  tunnelKey:['隧道','Tunnel'],
  platformKey:['月台','Platform'],
  mountainMap:['山線與坡度','Mountain lines and grades'],
  forestCamera:['拖曳環繞，右鍵或 Shift 拖曳平移，滾輪拉近或退後。也可用雙指平移或縮放。手動操作會接手跟車鏡頭，按 F 恢復跟車。W A S D 平移，Shift 加方向鍵轉動，＋／− 控制遠近。H 隱藏介面，點房號可換房或試擺模型桌。','Drag to orbit, right-drag or Shift-drag to pan, and scroll to move closer or back away. Use two fingers to pan or pinch. Moving the camera stops tracking. Press F to follow again. W A S D pan, Shift and the arrow keys rotate, and + / − move in or out. H hides controls. Tap the room number to switch rooms or try the table at home.'],
  mountainCamera:['拖曳環繞，右鍵或 Shift 拖曳平移，滾輪縮放。觸控可用兩指平移或縮放。按 H 隱藏或顯示介面。點房號可切換房間或試擺模型桌。','Drag to orbit. Right-drag or Shift-drag to pan and scroll to zoom. Use two fingers to pan or pinch. Press H to hide or show controls. Tap the room number to switch rooms or try the table at home.'],
  helixGuide:['點路線代號選車。箭頭是車頭，虛線是山洞。下方曲線將這條路線攤開一圈，圓點跟著車頭，顯示相對谷底軌面的高度與行進坡度。想看山裡的列車，請在鏡位選「山體透視」。','Select a line to follow its train. Arrows mark leading ends and dashed lines show tunnels. The graph unfolds one lap. The dot tracks the front of the train and shows its height above the valley rails and its grade. Choose Inside the mountain in Views to see hidden tracks.'],
  ...atlasText,
  ...studioText,
  camera:['鏡位','Views'],map:['路線圖','Routes'],collection:['列車圖鑑','Trains'],
  sun:['切換日景','Daylight'],moon:['切換夜景','Nightfall'],mute:['開啟音效','Turn sound on'],
  audio:['關閉音效','Mute sound'],audioError:['無法啟用音效，請確認瀏覽器的音訊權限。','Audio unavailable. Check the sound permission in your browser.'],
  help:['操作指南','Guide'],hide:['隱藏介面','Hide controls'],show:['顯示介面','Show controls'],close:['關閉','Close'],
  fold:['收起控制器','Fold controller'],controller:['行車控制器','Controller'],paused:['已暫停','Paused'],pause:['暫停運轉','Pause railway'],run:['恢復運轉','Resume railway'],
  keepsake:['拍張紀念照','Take a photo'],postcard:['紀念明信片','Postcard'],print:['無框原圖','Photo'],
  lineOfText:['寫一句話','Write a caption'],savePNG:['下載 PNG','Save PNG'],photoError:['儲存失敗，請再試一次。','Could not save the image. Please try again.'],
  postGuide:['按 K 或在「鏡位」裡拍照。可以寫一句話，下載蓋有當日站戳的明信片，或保存無介面的照片。影像只留在這台裝置。','Press K or use the camera panel to take a photo. Add a caption and save a dated station postcard, or download the clean photo. Images stay on this device.'],
  viewLabel:['桌邊鏡位','Around the table'],follow:['跟車','Follow'],cab:['車頭','Cab'],window:['窗邊','Window'],
  orbit:['自由環繞','Free orbit'],flip:['換側','Other side'],night:['夜間','Night'],day:['日間','Day'],
  auto:['巡航','Auto'],reverse:['換向','Reverse'],brake:['煞停','Brake'],target:['設定','Set'],
  throttle:['調速旋鈕，上下拖曳或使用滾輪','Throttle. Drag vertically or scroll'],direction:['方向','Direction'],
  forwards:['逆時針','Anticlockwise'],backwards:['順時針','Clockwise'],
  waiting:['停站','At station'],stopped:['停車','Stopped'],slowing:['減速中','Braking'],driving:['手動','Manual'],turnback:['折返','Turnback'],
  pointSetting:['道岔','Points'],main:['直行','Main'],siding:['側線','Siding'],lockedShort:['鎖定','Locked'],
  pointsTo:['進側線方向','Approach from'],relay:['平交道','Crossing'],gatesDown:['警報中','Active'],gatesUp:['通行','Clear'],
  clear:['空軌','Vacant'],stationLength:['月台','Platform'],route:['線路','Line'],radiusLabel:['最小半徑','Min. radius'],
  swap:['原地換車','Swap here'],store:['收車','Put away'],place:['放上軌道','Place'],carCount:['輛','cars'],through:['僅通過','Pass only'],
  drag:['拖曳列車至畫面中的空軌，或點選下方線路放車。','Drag a train onto an empty track in the scene or choose a line below.'],
  swapNote:['煞停後可原地換車。每條獨立供電線路僅限一列。','Brake to a stop to swap in place. Each DC circuit holds one train.'],
  drop:['放開即可放車','Release to place'],dragTo:['請拖到主線','Move over a running line'],
  throughNote:['編組超過月台長度，將不停站通過。','Longer than the platform. This train runs through without stopping.'],
  choose:['可用線路','Available'],none:['請先煞停並收車或換車。','Stop a train to swap it or put it away.'],
  added:['已放車，選擇巡航或轉動旋鈕即可出發。','Train placed. Select Auto or turn the dial to depart.'],
  swapped:['已原地換車。','Train replaced in place.'],stored:['列車已收回。','Train returned to the collection.'],
  same:['使用中','On track'],select:['選車','Select'],search:['名稱、品號或位置','Name, code or ID'],
  jumpMap:['點選最近的位置','Inspect the nearest location'],
  all:['全部分類','All categories'],export:['匯出 CSV','Export CSV'],fixed:['固定場景','Layout'],stock:['選用列車','Trains'],
  packages:['包','packs'],used:['用量','Used'],purchase:['應購包數','Buy'],spare:['餘料','Spare'],per:['每包','Per pack'],
  fitted:['套裝內含','Included'],details:['規格','Specification'],retail:['查詢通路','Retailer'],source:['規格來源','Source'],
  supply:['供貨查核','Supply check'],estimated:['估算／待試裝','Estimate / test fit'],location:['位置','Location'],
  locate:['拉近查看','Inspect'],prev:['上一處','Previous location'],next:['下一處','Next location'],
  material:['相關材料','Also uses'],covered:['用量已併入套裝。','Counted in the parent kit.'],noneFound:['找不到符合的品項。','No matching parts.'],
  materials:['加工與備註','Build notes'],unselected:['點模型查品號，或點清單標出所有位置。','Pick an object to identify it, or select a row to highlight all locations.'],
  positions:['處','locations'],empty:['尚未上軌','Not on the layout'],packDetails:['使用／剩餘','Used / spare'],
  index:['車輛索引','Rolling stock'],album:['水瀨川鐵道圖鑑','Minasegawa rail archive'],
  lineShortcut:['放車','Place'],storyShortcut:['車史','Story'],shortFind:['車名或品號','Train or code'],
  findTrain:['車名、年份或品號','Train, year or code'],noTrains:['找不到相符的車輛。','No matching vehicles.'],
  resetFilters:['顯示全部車輛','Show all vehicles'],allRegions:['全部','All'],JP:['日本','Japan'],TW:['臺灣','Taiwan'],DE:['德國','Germany'],GB:['英國','United Kingdom'],US:['美國','United States'],TH:['泰國','Thailand'],NO:['挪威','Norway'],SE:['瑞典','Sweden'],CH:['瑞士','Switzerland'],workshop:['本室創作','Workshop'],
  allStock:['全部車種','All types'],engineShort:['機車','Engines'],coachShort:['客車','Coaches'],
  engine:['機車','Locomotives'],set:['列車組','Trainsets'],coach:['客車與中間車','Coaches & trailers'],freight:['貨車','Freight'],service:['工程車','Work cars'],
  favourites:['珍藏','Favourites'],addFavourite:['加入珍藏','Save as favourite'],removeFavourite:['移出珍藏','Remove favourite'],
  noStars:['點選照片旁的星號，把喜歡的車收藏在這裡。','Use the star beside the photo to save a favourite here.'],
  byYear:['依年代','By year'],byType:['按車種','By type'],localFirst:['本線優先','Home first'],
  archiveNumber:['圖鑑編號','Archive number'],chronicle:['車輛故事','Railway stories'],article:['延伸閱讀','Further reading'],feature:['放大照片','View photo'],
  period:['年代','Period'],custom:['自製與改裝','Workshop build'],formation:['本室編組','Layout formation'],
  trainTotal:['全列長度','Train length'],atScale:['模型比例','Scale'],car:['車','Car'],singleCar:['輛','car'],
  seating:['乘車位置','Seat'],crew:['駕駛室側窗','Crew window'],reserved:['隨整列放車','Place with train'],
  leftWindow:['左窗','Left'],rightWindow:['右窗','Right'],changeSeat:['選擇車廂','Change car'],board:['上車','Board'],
  boardNote:['拖曳可連續環視，按 360° 可在車內走動。','Drag to look all around. Choose 360° to walk inside.'],
  walkMode:['車內漫遊','Explore'],aisle:['到走道','Aisle'],cabCentre:['到中央','Centre'],returnSeat:['回座位','To seat'],
  walkAhead:['向前走','Step forward'],walkBack:['往後退','Step back'],walkLeft:['向左移','Step left'],walkRight:['向右移','Step right'],
  zoomIn:['拉近','Zoom in'],zoomOut:['拉遠','Zoom out'],
  walkGuide:['在窗邊拖曳可連續轉頭多圈，上看車頂、下看腳邊。按 G 或 360° 叫出方向鍵，按「到走道」面向前方。W A S D 相對視線移動，右鍵或 Shift 拖曳平移，Page Up、Page Down 升降。滾輪或 + − 縮放。觸控可兩指移動或捏合縮放。按 0 回座位。','At a window, drag to turn as many times as you like or look up and down. Press G or 360° for the movement pad. Choose Aisle to face forward. W A S D move relative to your gaze. Right-drag or Shift-drag to pan. Page Up and Page Down change eye height. Scroll or use + and − to zoom. On touchscreens, pan or pinch with two fingers. Press 0 to return to your seat.'],
  deskView:['下車','Exit'],toward:['行進方向','Facing forward'],toStation:['回到車站','Back to station'],
  headlights:['車頭燈','Headlights'],interior:['車廂燈','Cabin'],lightsNote:['頭尾燈隨行進方向切換','Head and tail lamps follow the direction of travel'],
  horn:['鳴笛','Horn'],listen:['試聽鳴笛','Play horn'],holdHorn:['按住鳴笛','Hold to sound the horn'],
  steam:['五音汽笛','Five-note steam whistle'],steamlet:['小型汽笛','Small steam whistle'],
  chime:['三音風笛','Three-note air horn'],air:['雙音風笛','Twin air horn'],reed:['雙簧電笛','Twin reeds'],
  electric:['和聲電笛','Electric horn'],bullet:['高速列車笛','High-speed horn'],
  warbonnet:['三音風笛','Three-note air horn'],
  diesel:['四音風笛','Four-note air horn'],bell:['雙音電鈴','Two-note chime'],shunter:['調車短笛','Yard whistle'],
  synthesized:['合成音效','Synthesised'],passOnly:['通過','Through'],onLine:['使用中','In service'],
  available:['選擇線路','Choose a line'],quickRide:['從這裡上車','Board here'],bringToView:['查看列車','See train'],
  photoDrag:['拖曳照片到空軌，也可點選線路放車。','Drag the photo to a free track or choose a line.'],
  routeNote:['各線限一列，停穩後才能換車。','One train per circuit. Stop before swapping.'],
  noStop:['超出月台，僅通過','Too long to stop'],resumeToStop:['列車已暫停，請先恢復運轉才能煞停。','The railway is paused. Resume to let the train brake.'],
  brakeForSwap:['減速中，停妥後可原地換車。','Braking. You can swap trains at rest.'],
  placeShort:['放車','Place'],swapShort:['換車','Swap'],saved:['已加入珍藏。','Saved to favourites.'],
  guideCamera:['賞車與拍照','Looking around'],guideControls:['發車與停車','Driving'],guideMap:['進入側線','Taking a siding'],
  guideStock:['收藏與換車','Changing trains'],guideTable:['從模型查零件','Finding parts'],guideSigns:['日文招牌對照','Reading the signs'],
  guideCameraText:['拖曳環繞，右鍵或 Shift 拖曳平移，滾輪縮放。觸控可用兩指縮放和平移。W A S D 平移，1 回到車站，2 看月台，3 看溪谷，4 看全桌。選「掀開山蓋」可巡查隧道，切到其他鏡位會蓋回。H 隱藏介面，點一下或按 H 即可回復。','Drag to orbit, right-drag or Shift-drag to pan, scroll to zoom. Pinch or drag with two fingers on touchscreens. W A S D pan. Keys 1–4 open the station, platform, valley and table views. Tunnel cutaway lifts the mountain tops until you switch views. Press H to hide the controls. Click or press H to return.'],
  guideRideText:['選車後按 F 跟車、C 看車頭、V 看窗外。再次按 F 或 V 會換邊。拖曳可轉頭看風景。按 M 開關聲音，聽聽橋上和隧道裡的變化。','Select a train, then use F to follow, C for the cab or V for a window seat. Repeat F or V to switch sides. Drag to look around. Press M to hear how the sound changes on bridges and in tunnels.'],
  guideWhistleText:['按住 J 鳴笛，L 切換頭尾燈，I 切換車內燈。試聽或鳴笛會開啟聲音。笛聲由瀏覽器合成。乘車時用 Q、E 看行進方向左、右窗，以 [ 和 ] 前後換車廂。貨列、單機使用駕駛室側窗。','Hold J for the horn. L switches head and tail lamps. I switches interior lights. Horns are synthesised in the browser. Sounding or previewing one enables audio. Q and E look out the left and right windows in the direction of travel. [ and ] change cars. Freight and light engines use the crew window.'],
  guideControlsText:['點列車或控制器上的線路代號選車。上下拖曳調速旋鈕、捲動滑鼠滾輪或按 ↑ ↓ 調整目標時速。空白鍵煞停，停穩後按 R 換向。按 T 巡航並自動停站。速度以原型車換算。P 暫停全桌。','Select a train in the scene or on the controller. Drag the dial up or down, scroll over it or press ↑ ↓ to set scale speed. Space brakes. R reverses at rest. T enables automatic driving and station calls. P pauses the whole layout.'],
  guideMapText:['路線圖中的箭頭代表車頭，短線代表側線。依標示方向靠近道岔，列車到達前切到側線。通過時道岔鎖定，巡航會在車擋前折返。手動操作時請先換向再加速。','Arrows mark the leading ends. Short branches are sidings. Approach in the direction shown and set the points before arrival. They lock under a train. Auto reverses at the buffer stop. In manual mode, reverse before applying power again.'],
  guideStockText:['用列車圖鑑搜尋車名、年份與品號。在車票點選車廂或從座位選單挑選，拖曳照片到空軌或點「放車」，整列會一起上軌。從控制器點「窗邊」或在圖鑑按「上車」入座。每線限一列，停妥後可原地換車。長編組通過短月台時不停站。','Search the archive by vehicle, year or product code. Pick a coach on the ticket or in its seat menu. Drag the photo to an empty track or use Place for the whole train. Choose Window on the desk or Board in the archive. Each circuit has one independent controller. Stop to swap trains. Longer trains can run through a short platform.'],
  guidePartsText:['點選物件即可查看包裝、餘料、來源與供貨。清單會標示所有位置。點小地圖，或輸入位置編號（例如 A-024）後按 Enter 可直接拉近。固定場景與上軌列車分開統計。用量含估算，採購前請確認庫存、試裝與電源規格。','Select an object for its packing, leftovers, sources and availability. Each row maps all uses. Click the small map or enter a location ID such as A-024 and press Enter to inspect it. Totals separate the fixed layout from trains in use. Some quantities are estimates. Verify stock, fit and power requirements before purchase.'],
  webgl:['無法啟動 3D 場景。請啟用 WebGL 2 與硬體加速，再更新或重新啟動瀏覽器。','Cannot start the scene. Enable WebGL 2 and hardware acceleration, then update or restart your browser.'],
  lost:['顯示卡連線中斷，正在等待瀏覽器復原。','Graphics context lost. Waiting for the browser to restore it.'],
  ecoRetry:['省電重試','Retry in Eco'],retry:['重新載入','Reload']
} satisfies Record<string,Bilingual>

export const failures:Record<Failure,Bilingual>={
  occupied:['這條線路已有列車。','This circuit is occupied.'],
  radius:['彎道半徑小於此編組的設定下限。','Curves are too tight for this train.'],
  tooShort:['月台長度不足，請選「僅通過」。','Platform too short. Choose Pass only.'],
  moving:['請先煞車，停穩後再操作。','Brake and wait for a full stop.'],
  loading:['裝卸台仍與列車相連。請等候發車或結束旅程。','The ramp is connected. Wait for departure or end the trip.'],
  locked:['道岔範圍內有車，請等整列通過。','Points locked. Wait for the entire train to clear.'],
  buffer:['車擋前方空間不足，請先駛離側線。','Not enough room before the buffer. Leave the siding first.'],
  noTrain:['請先從列車圖鑑放車。','Place a train from the collection first.'],
  points:['這條線路沒有道岔。','No points on this circuit.'],
  wrongSide:['列車正從背向駛來，請先停妥換向。','The train is approaching from the trailing side. Stop and reverse first.']
}
export type Key=keyof typeof messages
export function counter(lang:Lang,key:'packages'|'positions'|'cartUnits',count:number){
  return counted(messages[key],lang,count)
}
let sessionLanguage:Lang|undefined
export function preference():Lang {
  if(sessionLanguage!==undefined)return sessionLanguage
  // File URLs need not share storage between the field book and the game.
  const requested=languageOf(new URLSearchParams(location.search).get('lang'))
  if(requested!==undefined)return requested
  if(typeof __PLAYDROP__!=='undefined'&&__PLAYDROP__){
    const fallback=languageOf(platform!.language)??1
    try{return languageOf(localStorage.getItem('layout.language'))??fallback}catch{return fallback}
  }
  try{return languageOf(localStorage.getItem('layout.language'))??0}catch{return 0}
}
export function setPreference(l:Lang){
  sessionLanguage=l
  const lang=codeOf(l)
  document.documentElement.lang=lang
  try{localStorage.setItem('layout.language',lang)}catch{/* Private storage may be unavailable. */}
  const url=new URL(location.href)
  if(url.searchParams.has('lang')&&url.searchParams.get('lang')!==lang){
    url.searchParams.set('lang',lang)
    try{history.replaceState(history.state,'',url)}catch{/* Some file viewers prohibit URL edits. */}
  }
}
export const esc=(value:string)=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
