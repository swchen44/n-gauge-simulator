# 開發指南 · Developer guide

[直接遊玩](https://swchen44.github.io/n-gauge-simulator/) · [協作流程](../CONTRIBUTING.md) · [驗收清單](TESTING.md) · [開發計畫](ROADMAP.md)

## 本機啟動 · First run

使用 Node.js 24.22 以上的 24.x 版本和 npm。執行 `npm ci` 後以 `npm run dev` 啟動。原始碼由本機開發伺服器編譯，儲存後重新整理瀏覽器即可。改動 `tools/styles.mjs` 的檔案清單後請重啟伺服器。`npm run build` 產生可直接開啟的 `dist/index.html`。公開版本不需要伺服器程式、資料庫或密鑰。

The root `index.html` is the development shell. Start the dev process and visit [127.0.0.1 on port 5180](http://127.0.0.1:5180/). The renderer requires WebGL 2. A failed context or `?guide` opens the 2D parts browser. The ordinary build bundles all runtime code and data. Only explicit links to suppliers and sources need an internet connection.

## 選房入口 · Room selection

[Entry routing](../src/core/launch.ts) resolves explicit room numbers, journeys, stock, album pages and parts. Shared Room 01 entries remain valid. The [photo menu](../src/ui/rooms.ts) handles ordinary opens without creating a WebGL context. Language and quality alone keep the menu visible. A selection stays in memory so refreshing a plain URL returns to the eight photos. The [host](../src/platform/playdrop.ts) receives one ready signal for the menu or the directly requested scene.

Run `node tools/room-covers.mjs` with the dev server on port 5180 to refresh the switcher and entrance images for Rooms 01 and 02. Room 03 uses `node tools/alishan-photos.mjs --cover`. Room 04 uses `node tools/sylt-photos.mjs --cover` and Room 05 uses `node tools/bellcourt-photos.mjs --cover`. Room 06 uses `npm run mesa:photos` to update the plan, switcher, album, parts and journey plates. For Room 07 run `npm run ofoten:tabletop` and `npm run ofoten:photos` in sequence. For Room 08 run `npm run maeklong:tabletop` and `npm run maeklong:photos` in sequence. Inspect both aspect ratios and commit the generated JSON with the scene change.

1.7.0 共有八間房。[泰國・美功鐵道市場](MAE-KLONG.md)可按 `8` 進入。第七房[北歐・極光雪國鐵道](OFOTEN.md)支援雪夜追光、長編組礦車和山站散步。[第六房美國西部](RED-MESA.md)已接入遊戲、配件平面圖和房間切換器。[第五房筆記](BELLCOURT.md)有操作和沿線史料。舊的 `docs/bellcourt` 是獨立審查圖冊，保留當時的尺寸草圖和設計驗證。線上版本以實際發布紀錄為準。

## 第二間模型室 · Room 02

[Falkental](FALKENTAL.md) covers the Swiss room, measurements, history, rendering studies and reproduction commands. Open `/?room=02` on the development server. `/?room=02&guide&space` opens the shared floor planner without WebGL.

- [Entry and lifecycle](../src/main.ts) parks each railway in the current tab on room change. Keep one renderer active. Tear down the previous input handlers, clocks and audio voices before starting the next scene.
- [Room definition](../src/rooms/02/room.ts), [circuits](../src/rooms/02/tracks.ts), [journeys](../src/rooms/02/journeys.ts) and [entry parameters](../src/core/launch.ts) own initial positions and camera selection. Use `path.at(s)` for height, pitch and position. Distances along the plan and lengths of installed rail serve different purposes.
- [Assemblies](../src/rooms/02/assemblies.ts) link sites to components. Bridge plans, stock cuts, templates, markers and the rendered locations must agree. Rebuild the affected generated inputs and check a bidirectional part lookup after changing geometry.
- [Languages](../src/i18n/alps.json) adds the eight translations for the Chinese and English text pairs in the room. The main game supports all ten languages. The illustrated guide, worksheets and cutting lists are bilingual.
- [Room sizing](../src/core/space.ts) uses the whole rectangular blank. [Floor plan](../src/ui/floor.ts) also traces the cut edge. Preserve this distinction in the exported PNG.

## 第 3 至 8 房共用的鏡頭與狀態 · Shared camera and room state

[CameraRig](../src/render/camera.ts) 的 `mountainTable` 同時用於阿里山、北海、倫敦、紅岩、北歐和美功。改動這段邏輯時，六間房都要從跟車視角開始測。車窗、駕駛室和配件特寫各有自己的操作方式。

- **手動接管。** 第一次滾輪、拖曳或鍵盤操作由 `release()` 接手當下的鏡頭。保留視線、注視點 `aim`、構圖比例與光圈。平移時讓相機和 `aim` 移動相同距離，拉遠時讓 `dolly()` 沿視線後退，保持視角 `fov`。列車繼續跑，按 `F` 可恢復跟車。
- **從桌角看全景。** [tableReach](../src/render/table-view.ts) 依鏡頭朝向、畫幅和桌面邊界計算後退距離。`7,660 mm` 是計算起點，設成固定上限會讓偏離桌心的鏡頭拉不夠遠。調整桌面尺寸或山高時，一併檢查 `tablePitch`、平移範圍和 `project()` 的遠裁切面。
- **操作驗收。** 從桌角斜看，用滾輪或 `−` 拉到看見四角，再試右鍵拖曳、`WASD` 和 `Shift` ＋方向鍵。環繞時車速應保持不變。按 `5` 看全景、`6` 看正俯視，再用橫式窄螢幕測雙指縮放和平移。第一步不應跳回預設鏡位。
- **切房。** [主迴圈](../src/main.ts) 保留各房的 `Railway` 並重用同一個 [Stage](../src/render/stage.ts)。新增事件要綁當次工作階段的 `AbortSignal`，自建材質與貼圖由 `roomCleanup` 釋放。測一次 03 → 04 → 03，確認舊房間的聲音、按鍵和面板都已退出，回來後列車位置仍在。

Rooms 03–06 share the same table controls. Test the first manual input during automatic tracking, then pull back from an off-centre view. Check that the lens moves, the aim stays put and the full table fits on a narrow landscape screen.

## 第三間模型室 · Room 03

[阿里山林業鐵路](ALISHAN.md)的桌面為 4,000 × 2,000 mm，車體與地景採 1∶150，行車軌距採 9 mm。[房間設定](../src/rooms/03/room.ts) 集中管理編組、鏡位、旅程與快捷鍵。從 `/?room=03` 由嘉義出發。

### 站序、折返與實體鋪軌

- [站點資料](../src/rooms/03/stops.ts) 的 `km`、`altitude` 供站牌和海拔圖使用。[線形](../src/rooms/03/tracks.ts) 的 `s` 是沿模型路線量的毫米數。移站先調整所在路段的 `at(name, t)`，以 `stationPose(id)` 定位站房及月台，讓折返站朝向進站端。
- 嘉義到祝山是開放路線，`s` 往山上增加。[行車邏輯](../src/core/mountain.ts) 以 `leg` 區分第一分道、第二分道、神木及阿里山的進出方向。`mountainPose()` 讓越過停車中心的輪軸繼續沿原切線前進。換端瞬間每節車的位置和車號都應保持不變。手動駕駛也要在四處折返點停妥，抵達祝山後等旅客選擇下山。
- 走行距離和採購長度分開計算。[實體軌段](../src/rooms/03/alignment.ts) 將共用軌計一次，另加延伸軌、側線、外軌餘量與鋸路。改線時一起核對[裁切表](../src/rooms/03/schedule.ts)、[供電接縫](../src/rooms/03/wiring.ts)及 `2500` 配件位置。餵電點須避開橋面與隧道，供電接軌片取代該處的一般接軌片。

### 山體、步道與日出

- 獨立山有上下重疊的軌道。[地形](../src/rooms/03/land.ts) 沿露天路段整地，洞內保留覆土，橋下保留谷地。調整洞口、樹木或棚架後，檢查兩側路肩及淨空，並在[場景組裝](../src/rooms/03/index.ts)完成後更新 `ground.sight()`。跟車進洞再拉遠時，`tunnelExit()` 只在首次退出時協助越過山壁或背板，後續應能自由環繞。
- [植被](../src/rooms/03/forest.ts) 用 `floraHeight()` 將模型高度換成植被帶，讓低地竹林、闊葉樹、柳杉和紅檜逐漸交錯。[神木群](../src/rooms/03/giants.ts) 另有個別編號，移樹後要重查[棧道](../src/rooms/03/trail.ts)淨空及圖鑑標記。
- [沿線選站](../src/ui/alishan.ts) 的行程速度 `pace`（1、3 或 6 倍）只影響行車。改[祝山月台](../src/rooms/03/zhushan.ts)時，沿[步行路徑](../src/rooms/03/walk.ts)檢查階梯、頭頂淨空及觀日坪視線。[步行控制](../src/ui/excursion.ts) 暫停列車，借用設定的日出時間照明，每次繪製後還原房間時間。[腳步聲](../src/core/walk-sound.ts) 應隨地面和動作改變，並服從共用音量與暫停控制。
- [阿里山天空](../src/render/daybreak.ts) 的實體背板 `M.horizon` 使用板面座標，乘車及步行的 `M.panorama` 使用視線方向延伸遠景。調整時分別驗收，特別留意從觀日坪回到桌邊時的背景切換。

**快速重現**　`/?room=03&stop=shenmu&direction=down&view=window` 看下山換端，`/?room=03&walk=grove` 走神木棧道，`/?room=03&journey=sunrise` 重播日出並返回列車。

Alishan runs end to end. Keep the active leg separate from model distance at all four reversals. Check both directions after moving a platform, reconcile physical cuts with the parts map, and verify that a sunrise walk leaves the room clock intact.

## 第四間模型室 · Room 04

[德國北海・敘爾特](SYLT.md)是第四間模型室。[房間設定](../src/rooms/04/room.ts) 採 1∶160，桌面 5,000 × 1,500 mm，軌頂為 `y = 0`。從 `/?room=04` 看海堤。

### 海堤、運車列車與年代切換

- [外線 A、內線 B](../src/rooms/04/tracks.ts) 各自成環，直線中心距 33 mm。回程線藏在可拆背板下，與正面行車方向相反。移動接縫後，核對[供電位置](../src/rooms/04/wiring.ts) `F-A1`、`F-A2`、`F-B1`、`F-B2`，並在檢修視角看後側接點。
- [小黃車](../src/rooms/04/voyage.ts) 經過 `load → ready → cross → unload → landed`。改[編組長度或車位](../src/rooms/04/stock.ts)時，用 `pilotOffset` 核對兩端[裝卸坡道](../src/rooms/04/ramp.ts)與上層甲板的銜接。裝卸時列車鎖定，抵達 `arrival` 並停妥後才卸車。確認車輪轉正、乘客視線隨車移動，退出行程時清除停車要求和乘客定位。
- [SeaGuide](../src/ui/tides.ts) 在 `rail.tick()` 後、車隊同步與相機更新前執行。裝卸進度依 `rail.time` 計算，暫停後應原地續行。玩家手動轉鏡頭時要交回控制權。切換[通車日](../src/rooms/04/index.ts)時，同步更新典禮人群、現代車場、風機、陰影與靜止畫面快取。退出後要能恢復原編組。

### 潮汐、雲景與桌邊收口

- [潮汐](../src/rooms/04/tide.ts) 依房間時鐘每 12 小時 25 分鐘（745 分鐘）一輪，跨午夜仍連續。手動調整固定水位，切回自動時接續原相位。查 `fr-gull`、`fr-groyne` 或 `fr-watt` 時，`waterline()` 暫時顯示低潮。海面、[船](../src/rooms/04/cutter.ts)和[水鳥](../src/rooms/04/wildlife.ts)共用這個顯示值，保留使用者的潮汐設定。
- **雲跟著鏡頭走。** [牆面與背板](../src/rooms/04/bench.ts) 由 [mural()](../src/rooms/04/ocean.ts) 依固定的世界座標取樣。牆面、車內環景和桌上背板都要固定，背板使用獨立的雲形與尺度。`cameraPosition` 只參與水平海面的視角反光。固定時間左右平移時，同一朵雲應對準同一處板面，日夜照明仍可改變色調。
- **桌邊出現直條、閃爍或毛邊。** [fitWaterSection()](../src/rooms/04/relief.ts) 沿[海床](../src/rooms/04/land.ts)最後一列，每 5 mm 計算水面與岸坡的交點。水層與土層只共用邊界，乾地上的水層高度為零。水網格的開頭留給切面，每段用四個頂點更新潮位，垂直切面使用 `waterCut`，水平波紋留在 `waterMode`。改取樣間距時同步核對海床貼圖的尺寸、座標及[潮溝圖](../src/rooms/04/chart.ts)。
- **重現與驗收。** 開 `/?room=04&view=watt&tide=low`，改成 `tide=50` 和 `tide=high`，從桌前低角度斜看兩側岸坡。保持潮位，讓波紋繼續動，切面應穩定。再試 `/?room=04&journey=shuttle` 的車內外切換和 `/?room=04&journey=opening` 的 1927 年場景。

Sylt uses independent clocks for the car crossing and the tide. Keep both ramps aligned to the same carrier seat. Recheck the wall, passenger surround and tabletop painting during a pan, then inspect the exposed water section at both tide limits.

## 第五間模型室 · Room 05

[倫敦・鐘庭與星潮號](BELLCOURT.md)採 1905 年的英國城市做架空縮景。進入 [05](http://127.0.0.1:5180/?room=05) 後可選 20 個鏡位、7 段旅程、3 條散步路線。輸入 `?journey=star` 直接試乘，`?journey=meet` 重播雙車交會，`?journey=timeball` 從報時前開始。列車圖鑑頁為 501–506，編組識別碼是 `STAR`、`POST`、`FINCH`。

- **座標與軌道。** [tracks.ts](../src/rooms/05/tracks.ts) 用毫米，左後角為圖面原點，街面高 0，軌面高 64。用 `world(x,y,z)` 轉成桌面中心與軌頂為零的世界座標。A、B 兩線里程 0 都在 X = 525，Z 分別是 1,640 和 1,676。A 內環 R450、B 外環 R486，兩線彎心相同。兩站中心里程皆為 610、3,495。兩條路徑從同一方向量距，B 線編組以 `dir: -1` 開出，保留機車朝前。D1、D2 只展示行李貨車。雙向停站由 [Railway](../src/core/operation.ts) 的 `otherStops` 處理，切勿把展示軌放進行車區段。
- **配料與配線。** 兩條主線各 14 段，兩條展示軌各 2 段。用 `cuts` 與 `boards` 按外側軌頭長度加 1 mm 鋸路排入 29 支 914 mm 的 SL-300F，兩段 474 mm 取自餘料。以 `feedAt(path, s)` 查詢接縫，兩線在站內使用相同里程。變更分段時一併檢查 [軌道幾何](../src/rooms/05/permanent.ts)、[裁切 CSV](../src/rooms/05/schedule.ts)、[兩組各四處的饋電](../src/rooms/05/wiring.ts) 和數量表。圖號 `bc-*` 供自製件定位，包數為零。商業模型參考連結和實際採購料號分開記錄。
- **零件與動畫。** [Builder](../src/rooms/05/builder.ts) 先登記零件再分批繪製。新增幾何時確認 `shop.source` 仍是正確的上層零件。可拆景物放在 `sceneryLids`，摩天輪、行星儀、報時球和臂木用 `sceneryMotion`，維修圖同時移除兩組。進出站時保留玻璃棚。[跟車攝影機](../src/core/chase.ts) 依 `Circuit.shed` 及車頭位置降低鏡頭。棚下保持日光和蒸汽，只有 `tunnel` 觸發入洞效果。手動掀棚和配件檢視在 `BellGuide`、`furnish` 處理。更新零件順序或位置後重拍所有平面圖，否則離線標記會對不到 3D 實物。
- **時間與鏡頭。** [Passage](../src/rooms/05/passage.ts) 依首節客車中心與報時桅杆的距離決定 `callAt`，目前星潮號停在里程 2,498。等臨時停車確定後，才開始 7.6 秒的倒影與票孔投影。河上停車保持車門關閉，抵達學院以車速為零和站停狀態判斷。報時停車綁定 A 線的列車，切換 B 線時繼續更新。改車長或座位時，驗證整段試乘、橋上會車及單獨重播。[BellGuide](../src/ui/bellcourt.ts) 用 `sceneMinute` 顯示旅程光線，結束後回復玩家時鐘。滑鼠、鍵盤或手勢接管視角後，由「跟隨導覽」恢復。
- **步行與切房。** [walk.ts](../src/rooms/05/walk.ts) 採分段距離，廣場沿樓梯回望，麵包巷通過正中橋孔，學院通過柱廊到行星儀。保留視點離地 11.7 mm，檢查柱子、馬車和人偶的淨空。切房只保留行車及故事狀態。用 `AbortSignal` 清理票面與事件，避免回房後兩張車票重疊。

第一次重拍請先啟動開發伺服器。以下指令在第二個終端機執行。若改用其他埠，先以環境變數 `URL` 設定含結尾斜線的網址，測試單檔前清除該變數。

```sh
npm run bellcourt:photos
npm run check
npm test
npm run build
npm run test:bellcourt
npm run test:entrance
```

執行 `npm run bellcourt:pack -- --play` 可產生含手冊、用料、位置表和 PECO 裁切表的 `dist/Bellcourt-05.zip`，並測試解壓副本。兩頁手冊由 [bellcourt-guide.mjs](../tools/bellcourt-guide.mjs) 建立，與 04 共用 [room-print.mjs](../tools/room-print.mjs) 的列印、文字重疊檢查和位置表欄位。改共用欄位後請各跑一次 `npm run sylt:guide` 和 `npm run bellcourt:guide -- --proof`。

[照片腳本](../tools/bellcourt-photos.mjs) 支援 `--cover`、`--album`、`--journeys`、`--parts` 和 `--preview`。用 `node tools/tabletop.mjs --london` 單獨更新正常、檢修和桌下正投影。`npm run phone -- --london` 可在自行選定的區域網路測手機，預設連接埠為 5186。檢查項目見[第五房驗收](TESTING.md)。

## 第六間模型室 · Room 06

[紅岩落日](RED-MESA.md)收錄十個入口、史料與商品對照。開發時可從 `/?room=06&freeze` 進站，或開 `/?room=06&journey=sundown` 直接重播黃昏。

- **軌道與編組**　[tracks.ts](../src/rooms/06/tracks.ts) 以毫米計，軌頂為零，桌面前側為正 Z。A、B 使用相同的 481 mm 半徑，四個直角各用六段 15° 彎軌。B 的每段直線在兩端各加一片 62 mm 短軌，直線中心距 62 mm，彎道同半徑、不同圓心。兩線里程都從前側左端向右增加，B 線行駛方向為負。跨河段從 X = 248 到 992，三節 248 mm 直線的接縫要落在橋墩上。
- **地景與鏡頭**　[land.ts](../src/rooms/06/land.ts) 和 [town.ts](../src/rooms/06/town.ts) 提供跟車時的遮擋高度。樹冠和水塔依安裝位置取樣。保持 `range(x,z)` 對兩條圓角路徑取最短距離，靠軌灌木要連同旋轉後的葉叢一起檢查。從 [bench.ts](../src/rooms/06/bench.ts) 切換書房與車內遠景時要清掉前一幀的背景。視角 5、6 要能看齊桌邊，桌下鏡位需同時開啟 `cutaway` 與 `below`。
- **座位與照明**　[stock.ts](../src/rooms/06/stock.ts) 的車序從 0 算。501 號穹頂是索引 6，603 號餐車是 7，貨車守車是 11。[Passenger](../src/core/passenger.ts) 以負的 `well.drop` 表示局部高層，走道眼高由 29.45 降到 19.18 mm。換車時也要驗車身與玻璃窗的位置。修改駕駛室、守車或穹頂後，從兩端查看眩光和車頂遮擋。
- **時間與進度**　[WesternGuide](../src/ui/mesa.ts) 用 `sceneMinute` 暫借日光，保留玩家在工作室設定的時間。第 17 次從 17:15 起，每秒一分鐘，147 秒對應 19:42。車票依 A 線的有號行駛距離移動。蓋洛普是通過點。變更加速、線長或站位時，重驗三種幀率下的通過時間。鋼橋會車約在 2.45 秒，跟車切換在 7.5 秒。離開旅程使用原本的行車狀態。
- **配線和採購**　四條饋線從桌下分接線連到前後兩側的軌道接縫。每條分開預留 10% 後，扣除 900 mm 接頭線再算延長線。四條延長線需要四個不同的安裝編號與標記。[bench.ts](../src/rooms/06/bench.ts) 和配件圖共用 `wiring`。開場客車 106-083 按八輛一組計算，另列 F7A 和 F7B。自製品以 `nm-` 起頭。改車或改景後以 [products.ts](../src/rooms/06/products.ts) 與實際安裝資料重算。
- **可重製資產**　模型、音效與場景由原始碼生成。十種語言的新增字串在 [mesa.json](../src/i18n/mesa.json)。保留五個 `*.generated.json` 和 `docs/photos` 的第六房照片。修改照片、視角或安裝順序時一起重拍。

```sh
npm run mesa:photos
npm run check
npm test
npm run mesa:pack -- --play
npm run test:mesa
```

第一個指令需要另行啟動開發伺服器，預設位址是 `http://127.0.0.1:5180/`。自訂連接埠時以環境變數 `URL` 指定含結尾斜線的完整位址，測試離線檔前取消該變數。只改文字或手冊排版可跑 `npm run mesa:guide -- --proof`，到 `.work/room06` 查看兩頁預覽。新安裝專案已有開場資料，單純遊玩不需要重拍。

The standard player, offline kits and PlayDrop build all include Room 06. The player, the no-WebGL plan and the printed kit all use the same placement identifiers. Recreate the offline bundle with `npm run mesa:pack -- --play`. The check opens all four extracted shortcuts without network access and tests the optional QR helper on loopback. Publication remains a separate step.

## 第七間模型室 · Room 07

先讀[搭乘與試擺指南](OFOTEN.md)。所有座標以 mm 表示。場景以奧福特線和瑞典礦運為靈感，雙環和觀景台是模型的設計。列車、建物和景物由程式生成。

- **軌道與表格**　[tracks.ts](../src/rooms/07/tracks.ts) 同時定義中心線、豎曲線、洞口、鋼橋、裁切與電源。A、B 的爬坡量分別是 98、53 mm。橋面長 780 mm，最小線心距 54 mm。第 26 支軌材分給 A-010 與 B-013。變更線長後，確認同支的兩段連同外軌預留和鋸路仍在 914 mm 之內。第五房也用 SL-300F，圖上高亮和 CSV 必須依房號選擇 [schedule.ts](../src/rooms/07/schedule.ts)。
- **桌面座標**　`TableGrid` 由左後角起算。第七房格線為 11 欄、5 排，末欄 400 mm，末排 480 mm。修改桌面時同步檢查 3D 標記、二維圖、分區放大、PDF 標籤與 CSV。桌下視角的剖切高度是 −330 mm，離開時由 `Stage` 還原。
- **長編組**　[stock.ts](../src/rooms/07/stock.ts) 保留 12、24、36、68 節礦車。換長度用 `changeRake`，以車頭為基準調整中心里程。[hoppers.ts](../src/rooms/07/hoppers.ts) 合批更新礦斗車，逐車保留車體、轉向架、聯結器、挑選編號與材料數量。只為有車內視角的車體配置獨立動態槽。核對行駛件數時要排除目錄內數量已歸零、等待重用的編號。
- **光線與天氣**　[polar.ts](../src/render/polar.ts) 用固定世界位置計算山稜與極光。[weather.ts](../src/rooms/07/weather.ts) 依畫質和雪量改變粒子數，日照與車燈參與著色。換房時釋放粒子和地形快取。不要讓天空、冰雪或儀表狀態帶到其他房間。
- **旅程與下車**　[ofoten.ts](../src/ui/ofoten.ts) 用暫時的場景時間和天氣保存行程。指定時間的連結優先。進入時鐘設定會交回全域時鐘。A 線抵達卡特拉特時給 18 秒下車時間，步行期間暫停行車，由 [walk.ts](../src/rooms/07/walk.ts) 給出眼位和視線。回到列車要保留鏡位，重新上車則讓 A 線繼續出發。
- **照片與文字**　語系資料在 [ofoten.json](../src/i18n/ofoten.json)。開發伺服器預設為 `http://127.0.0.1:5180/`，自訂連接埠時將含結尾斜線的網址設為 `URL`。資產已隨原始碼提供。改過幾何、配件識別碼或照片鏡位，再依序執行下列兩個指令。

```sh
npm run ofoten:tabletop
npm run ofoten:photos
```

回到離線驗證前清除測試用的 `URL`。確認五個 `*.generated.json`、`docs/photos/ofoten*.webp`、圖鑑及離線圖表同步。手冊和離線包分別由 [ofoten-guide.mjs](../tools/ofoten-guide.mjs) 和 [ofoten-pack.mjs](../tools/ofoten-pack.mjs) 產生。[驗收清單](TESTING.md)列出測試指令。

## 第八間模型室 · Room 08

先看[泰國・美功鐵道市場](MAE-KLONG.md)。本機進入 `?room=08`。場景使用約 1∶150、9 mm 軌道和兩條各自閉合的環線。模型取捨與史料連結在[列車圖鑑來源](../src/rooms/08/stock.ts)。

- **幾何與材料**　[tracks.ts](../src/rooms/08/tracks.ts) 統一管理站心、橋端、攤位、饋電、鋸路與裁料。美功到班廉為 A，馬哈猜到翁威揚為 B。塔欽河在 X = 638 至 913 mm，軌道留在各自的岸上。兩座橋跨的是 X = −115 至 75 mm 的椰林運河。改動軌長後要核對 `outer + 1`、同支餘料、接縫位置與 [schedule.ts](../src/rooms/08/schedule.ts) 的輸出。MK-A-01 和 MK-A-09 共用第 1 支。14 段用 13 支 914 mm 軌材，接片 28 枚。兩線各 3 個饋電點。桌下剖切高度 −185 mm。
- **行車與收棚**　[operation.ts](../src/core/operation.ts) 對有 `slowSections` 的路段依行駛方向、煞停距離與半列車長計算目標速度。限制區 A 線里程 603 至 1,352 mm，車尾離開後才恢復原設定。[experience.ts](../src/rooms/08/experience.ts) 用列車實際頭尾決定棚架及菜車讓位。手動保持、反向、換車、暫停和瞬移都要通過淨空測試。[stalls.ts](../src/rooms/08/stalls.ts) 從初始矩陣重算每一格，不能累加位移。
- **活動配件**　每一側有一個 MK-SnnL 或 MK-SnnR 攤位，手推車另有 `-C`。`animated` 表示會移動的場景配件，仍計入固定用量。`moving` 給車輛使用，換車時會重算數量。查找渡船和手推車時要讀目前的 `pos`，避免沿用首次量測的外框。檢查俯視、單件預覽、定位標記和暫停後的拖曳。
- **轉乘**　[walk.ts](../src/rooms/08/walk.ts) 在逛市場、渡河時暫借列車副本。`finish(false)` 還原原有列車、平交道和收棚設定。`finish(true)` 只更新登上的列車，並接續渡船航向。兩岸都要能出發，對岸空車線要隱藏轉乘鍵。渡船以 [boats.ts](../src/rooms/08/boats.ts) 和 `crossing()` 共用的 50 秒往返週期運動。
- **鏡頭與光線**　[maeklong.ts](../src/ui/maeklong.ts) 只在開場與重播時跟隨車頭。指定 `view` 或接手鏡頭時保留使用者操作。九段旅程有獨立時間，連結指定的 `time` 優先。按時鐘或進入時鐘設定可回到全域時鐘。美功柴油客車的底盤、地板和側板收進端面 0.5 mm，避免與車頭塗裝共面。第八房獨立使用熱帶天幕，切房時須還原背景、景深和控制列。
- **圖面與多語系**　[maeklong.json](../src/i18n/maeklong.json) 以英文為索引。站牌保留泰文字形。改動造景後以本機開發伺服器重拍下列資產，包含 2 張封面、6 張列車圖、9 張旅程圖、40 張配件圖、平面圖與說明文件用圖。自訂連接埠請先設定含結尾斜線的 `URL`，例如 `http://127.0.0.1:5180/`。

```sh
npm run maeklong:tabletop
npm run maeklong:photos
```

重拍完成後解除 `URL`，用 `npm run maeklong:pack` 組裝離線版。`npm run maeklong:film` 從實機畫面與 Web Audio 產生 65 秒導覽，需 Chrome、FFmpeg 和 FFprobe。英文與繁體中文的離線說明隨包提供。詳見[驗收清單](TESTING.md#泰國美功鐵道市場--room-08)。

## 第 3、4 房的資料與驗收 · Assets and verification

實景、配件圖鑑、2D 平面圖與紙本都要能指回同一個安裝位置。保留站點與圖鑑頁 ID、`sku`、安裝位置代號及照片鍵值。[北海配件](../src/rooms/04/products.ts) 用 `fr-` 標示自製件，兩節連結的運車平台按一組計。新增文案時同步更新[阿里山翻譯](../src/i18n/forest.json)或[北海翻譯](../src/i18n/tides.json)，依下方語系順序檢查十種語言。

### 更新照片與平面圖

在專案根目錄執行 `npm run dev`，用另一個終端機執行對應房間的命令。拍攝工具預設連到 `http://127.0.0.1:5180/`。若使用其他連接埠，把環境變數 `URL` 設為實際開發網址，結尾保留 `/`。

| 工作 | 阿里山 | 北海 |
| --- | --- | --- |
| 試拍一張到 `.work/` | `node tools/alishan-photos.mjs --preview --stops fenqihu` | `node tools/sylt-photos.mjs --preview --parts fr-light` |
| 重建平面圖與整套照片 | `npm run alishan:photos` | `npm run sylt:photos` |
| 產生兩頁手冊與 CSV | `npm run alishan:guide` | `npm run sylt:guide` |
| 建置遊戲、手冊與離線 ZIP | `npm run alishan:pack` | `npm run sylt:pack` |

單張確認後移除 `--preview` 才會更新內嵌照片。改動幾何或配件後，先重建該房平面圖與照片，檢查 `src/rooms/03/` 或 `src/rooms/04/` 下的 `*.generated.json`，再建置。北海整套拍攝也會更新 `docs/photos/`。兩個打包命令都不會重新拍照。

用 `/?room=03&guide&part=2500` 對照裁切表與軌段，再用 `/?room=04&guide&part=fr-light` 對照位置表與[地圖編號](../src/rooms/04/chart.ts)。兩間房的紙本套圖都要與正俯視平面圖對齊。北海可執行 `node tools/sylt-guide.mjs dist --proof` 檢視校樣。

### 修改後要跑哪些測試

在專案根目錄執行。瀏覽器測試需要 Chrome，預設讀取 `dist/index.html`。若先前設定了 `URL`，測離線版前請清除或改為 `dist/index.html`。

```sh
node --test test/alishan.test.mjs test/sylt.test.mjs
npm run build
npm run test:alishan-camera
npm run test:alishan
npm run test:sylt
```

- [阿里山鏡頭測試](../tools/alishan-camera.mjs) 在 `.work/room03/camera/` 留下各鏡位和洞口拉遠紀錄。[行程測試](../tools/test-alishan.mjs) 檢查換房、上下山、步道、保存時鐘與裁切表下載。
- [北海測試](../tools/test-sylt.mjs) 將結果寫入 `.work/room04/play/report.json`。查看 `paint`，平移後同一板面位置的色差 `world` 應小於同一螢幕像素的色差 `screen`，固定潮位時 `cut.drift` 應接近零。
- 動到文字、面板或觸控操作時，再跑 `npm run test:alishan-layouts` 和 `npm run test:sylt-layouts`。切房選單要和入口顯示相同的房號與順序。實機效能及上架前檢查見[驗收清單](TESTING.md)。

## 資料流 · Where to make a change

| Work | Start here | Contract |
| --- | --- | --- |
| Boot and rendering | [main](../src/main.ts), [stage](../src/render/stage.ts), [camera](../src/render/camera.ts) | The first usable frame establishes the time origin. Visibility, orientation and context loss suspend updates. |
| Room and track | [room](../src/rooms/01/room.ts), [tracks](../src/rooms/01/tracks.ts), [assembly](../src/rooms/01/index.ts) | Model millimetres, 9 mm gauge. X points towards the tunnels, Y is up, positive Z faces the station aisle. |
| Running | [operation](../src/core/operation.ts), [launch](../src/core/launch.ts), [studio](../src/core/studio.ts) | Route occupancy, turnouts, braking and car numbering are independent of the room clock. |
| Stock | [formations](../src/rooms/01/formations.ts), [vehicles](../src/rooms/01/vehicles.ts), [history](../src/rooms/01/archive.ts) | An album page can represent one car. Multiple pages may share one formation. Keep published page numbers stable. |
| Aisles | [boarding](../src/rooms/01/boarding.ts), [passenger](../src/core/passenger.ts), [controls](../src/ui/walking.ts) | Positions are car-local. Internal coach indices start at zero. The URL and visible car numbers start at one. |
| Parts | [products](../src/rooms/01/products.ts), [allocations](../src/rooms/01/allocations.ts), [bill](../src/core/bill.ts), [purchase](../src/core/purchase.ts) | Keep product keys and installation IDs stable. Multiple allocations can refer to the same object. A location count does not determine a pack count. |
| Interface | [app](../src/ui/app.ts), [guide](../src/ui/guide.ts), [language lookup](../src/i18n/index.ts) | Keep selections and camera pose while changing language. Use text labels as well as colour for state. |
| Audio | [sound](../src/core/sound.ts), [horns](../src/core/whistles.ts) | A gesture enables Web Audio. Release held sounds on blur, pause and rotation. |

## 常見工作 · Change recipes

### 車型與座位 · Rolling stock

先保留車型、編組及圖鑑頁 ID。核對模型車長、轉向架位置、最小半徑和座位。每次改車身、椅背或行李架都要用左右窗和走道檢查。換向後車廂編號不變。

Run the unit suite and the `walking` and `windows` groups. Preview a photograph with the development server running using `node tools/cards.mjs .work/cards 52` for page 52. Rebuild the complete set using `node tools/cards.mjs .work/cards --publish`. Review the generated diff before committing it.

### 配件與庫存 · Parts and stock

Track a sample such as `20-000` through a model placement, the local stock ledger, the purchase calculation and CSV. Check pack contents, units and manufacturer references. Keep a note when a shop stock record is dated or an item needs conversion. Do not round before pooling shared components. See [physical assumptions](engineering.md).

Use a second terminal with the dev server running. Refresh only affected inputs.

```sh
npm run tabletop
node tools/parts-photos.mjs 20-000
npm run build
npm run report
```

`plan.generated.json` supplies the 2D snapshot. `parts.generated.json` and `album.generated.json` hold in-game photography. These three files belong in source control. Inspect SKU changes and image diffs. A reporting run writes local documents and ledgers. Keep machine-specific performance captures in `.work/`.

### 語系 · Languages

The first two strings in a pair are Traditional Chinese and English. The English text also keys translations for Japanese, Simplified Chinese, Spanish, Portuguese, French, German, Italian and Russian, in that order. Change keys and values together. The reader has additional captions in `src/i18n/gallery.json`. Check plurals, 2D and 3D exports, a narrow landscape viewport and a language switch during motion.

### 瀏覽器狀態 · Browser state

Settings, favourites and inventory are local to the browser and origin. An offline file, Pages and PlayDrop can have separate storage. Export stock from the inventory panel before changing origins. For a device test on a trusted network, `npm run phone` explicitly starts a LAN share of the game. Stop the command when finished.

## 建置及發行 · Distribution

- **Source.** Start a branch from `main`. Run `npm run check`, `npm test` and `npm run build`. [Verification](TESTING.md) describes the optional browser tests.
- **Offline player.** The standalone game is `dist/index.html`. Keep the Three.js and QR code notices embedded. Keep all private design references, OAuth credentials and local export files out of the build.
- **Web editions.** Since 1.6.1, [web-assets.mjs](../tools/web-assets.mjs) keeps all room cover images, arrival cards and model artwork in the HTML. It writes the largest gallery and plan images as `rail-photos/<hash>.webp` with their original bytes. Deploy the HTML and its photos together. The smaller first response helps the game reach the room menu before the PlayDrop host times out on slower networks.
- **Pages.** The eight release packs share the current `dist/index.html`. The two largest kits use [native DEFLATE](../tools/travel-zip.mjs) for the player and documents, keeping the original media intact. Verify the extracted files and the 100 MiB per-file limit before pushing. After `npm run build`, run `npm run pages:kits` to produce the six smaller kits, including their plans, coordinates and cutting lists where applicable. This uses Chrome with a Traditional Chinese font. Use `npm run pages -- --published-pack .work/site` to stage the site with published supplements for Rooms 01 and 02 and web copies of the six later films. The game itself has no dependency on a previous release.
- **Local media.** To recreate the most recent films with Chrome, FFmpeg and FFprobe, use `npm run alishan:film`, `npm run sylt:film`, `npm run bellcourt:film`, `npm run mesa:film`, `npm run ofoten:film` and `npm run maeklong:film`. [Capture scripts, chapter lists and captions](../tools/films/) use the player in `dist`. Record with `URL` unset. They write intermediate files under `.work` and MP4s under `dist`. The Alishan captions require FFmpeg with libass. For a full site with local supplements see [the player guide](../PLAYER.md) and [Falkental](FALKENTAL.md), then use `npm run pages -- --local-pack .work/site`. Either site command needs an empty output directory. Publish its contents at the root of `gh-pages`. Keep the source and its version tag on `main`.
- **Release extras.** [Player guide](../PLAYER.md) lists optional PDF, workbook, photography and video prerequisites. The reference library, past developer studies, test recordings and generated binary downloads are separate from the source checkout.

### PlayDrop

一般版與 PlayDrop 版共用模擬器。一般版可離線遊玩，平台版另載入 PlayDrop SDK。維護者可在本機測試兩個版本。以下建置與檢查指令都不會發布遊戲。

[Platform support](../src/platform/playdrop.ts) is compiled only for PlayDrop. The hosted build loads the SDK, reports its first usable frame, honours platform audio and pause events, uses the player's language and reserves space for the platform controls. The normal player and offline ZIP use the independent build.

```sh
npm run build
npm run build:playdrop
npm run test:playdrop
npm run listing:playdrop -- --stills
```

The [listing captures](../tools/listing-photos.mjs) use the current player in `dist/index.html`. The last command above creates a local stills preview. For the complete catalogue, run `npm run listing:playdrop` with `URL` unset and FFmpeg available. The trailer uses `docs/minasegawa.mp4`, `docs/falkental/falkental.mp4`, `dist/Alishan-03.mp4`, `dist/Sylt-04.mp4`, `dist/Bellcourt-05.mp4`, `dist/Red-Mesa-06.mp4`, `dist/Ofoten-07.mp4` and `dist/Mae-Klong-08.mp4`, with audio. Review the two hero crops, eight stills and trailer. Align [catalogue](../release/playdrop.json) and package versions and update all nine listing languages. Russian remains available in the player. Keep the title and slug `n-gauge-simulator`.

Use the owner's [PlayDrop MCP connection](https://www.playdrop.ai/create/learn/mcp-publishing) only for an authorised release.

1. Check `list_games` and `get_game_version` for the current public version. Keep the same game ID. Assign a new semantic version for changed content.
2. Send a complete private snapshot with `prepare_catalogue_upload`. Use the generated catalogue in `.work/playdrop`. Send `index.html` and the files returned by `photoPaths(html)` in [web-assets.mjs](../tools/web-assets.mjs) as `RUNTIME` with MIME types `text/html` and `image/webp`. Send the listed images and video as `LISTING`. Exclude stale files from earlier builds. Match `expectedCurrentVersion` to the current public version. Keep temporary links, credentials and receipts out of Git.
3. Finish with `complete_catalogue_upload`. Retry a pending completion using the same request ID. Compare the saved file hashes with the local build, then check the private version. Verify rotation, audio, pause and relaunch.
4. Use `publish_game_version` with the tested version and intended visibility. Check the permanent share link without a signed-in session. An update to Pages does not change the PlayDrop version.
