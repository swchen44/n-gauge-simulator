# 03　阿里山林業鐵路 · Alishan Forest Railway

[嘉義發車](https://swchen44.github.io/n-gauge-simulator/?room=03&lang=zh-TW) · [全山鳥瞰](https://swchen44.github.io/n-gauge-simulator/?room=03&view=all&lang=zh-TW) · [正上方俯視](https://swchen44.github.io/n-gauge-simulator/?room=03&view=top&lang=zh-TW) · [祝山日出](https://swchen44.github.io/n-gauge-simulator/?room=03&journey=sunrise&lang=zh-TW) · [PlayDrop](https://www.playdrop.ai/@swchen/n-gauge-simulator)

[兩分鐘行車實錄](https://swchen44.github.io/n-gauge-simulator/alishan-03.mp4) · [離線隨行包](https://swchen44.github.io/n-gauge-simulator/alishan-03.zip) · [A4 路線圖](https://swchen44.github.io/n-gauge-simulator/alishan-03.pdf) · [配件用量](https://swchen44.github.io/n-gauge-simulator/alishan-parts.csv) · [軌道裁切表](https://swchen44.github.io/n-gauge-simulator/alishan-track.csv)

這是一座 4,000 × 2,000 mm 的桌上模型。沿途地名按真實順序排列，山谷與坡度依模型車輛的轉彎與淨空重排。嘉義、獨立山、奮起湖、神木、祝山各有不同的視線和樹形。部分小站只從窗外經過。

| 奮起湖月台和山城街屋 | 祝山站的雲浪屋頂 | 觀日坪望向玉山山脈 |
| --- | --- | --- |
| [![奮起湖實機畫面](photos/alishan-fenqihu.jpg)](photos/alishan-fenqihu.jpg) | [![祝山車站實機畫面](photos/alishan-zhushan.jpg)](photos/alishan-zhushan.jpg) | [![日出實機畫面](photos/alishan-sunrise.jpg)](photos/alishan-sunrise.jpg) |

## 第一趟上山

在選房照片點「03」或按 `3`。嘉義月台停留約 7 秒後，紅色列車自動發車。想快一點看到山，點站名旁的倍率按鈕。預設編組以 39 km/h 的模型速度行駛，連同沿途停站，`1×` 約 8 分 33 秒、`3×` 約 2 分 51 秒、`6×` 約 1 分 25 秒。房間的日夜時鐘可以獨立設定。

- 點「沿線選站」看各站照片、海拔和故事，也可以選方向與視角直接上車。20 個車站之外，另有第一分道和第二分道兩張卡。折返時車體留在原地，另一端開始領車。
- 想看整張桌子，按 `5`「全山鳥瞰」或 `6`「俯瞰全圖」。也可以用下方的快捷按鈕，手機請先點「鏡位」。按 `H` 暫時隱藏介面，再按一次恢復。
- 在桌邊或跟車時，滾輪或 `+`、`−` 可前進、退後。左鍵拖曳或 `Shift` 加方向鍵環繞，右鍵拖曳、`Shift` 拖曳或 `W A S D` 平移。觸控可單指轉動、雙指平移或捏合。手動操作時，鏡頭留在你選的位置，列車照常行駛。直接按方向鍵仍可調整車速。
- 在山洞裡跟車時，第一次往後拉會穿過洞壁，退到空曠處。遇到桌背會稍微升高，避免鏡頭被背板擋住。想換個方向可以隨時拖曳。
- `F` 跟拍，`C` 進入駕駛室，`V` 坐到窗邊。`Q` 和 `E` 切換左右車窗，`G` 切換車廂內走動。拖曳環視，滾輪或雙指縮放。`J` 鳴笛，`L` 切換頭燈，`I` 切換車內照明，`M` 切換聲音。
- 到神木站選「巨木步道」，沿著溪邊的架高木棧道看巨木。到了祝山，列車會停著等你。選「下車看日出」，沿月台找出口、上階梯，到觀日坪等太陽從山稜後面升起。日出可以重播，回車上時保留原本的房間時間。選「搭車下山」即可返程。
- 步道會自動往前走。拖動下方進度條可停在喜歡的位置，`W`、`S` 可以前後走，`A`、`D` 轉向，`0` 回正，`H` 隱藏介面。也可以全程用觸控操作。

想從中途開始，可在遊戲網址末尾加上 `?room=03&stop=fenqihu&view=window`、`?room=03&walk=grove` 或 `?room=03&journey=sunrise`。

## 電腦與手機

執行 `npm run alishan:pack` 可產生 `dist/Alishan-03.zip`。先完整解壓縮，在電腦開啟 `Alishan.html` 可直達嘉義月台，開啟 `index.html` 會看到五間房的照片選單。遊戲可離線執行，實景和商店連結需要網路。

如果想在相同 Wi-Fi 的手機或平板上玩，可在有 Node.js 的電腦開啟解壓後的資料夾，執行 `node Phone.mjs --alishan`。在專案根目錄則可執行 `npm run phone -- --alishan`。電腦開啟終端機顯示的掃碼頁，選擇 03 讓手機掃碼，橫放遊玩。另有只顯示配件平面圖的圖碼。啟動分享期間，同網路可連到該位址的裝置都能開啟遊戲。按 `Ctrl+C` 停止分享。

## 紙本路線圖

在專案根目錄執行 `npm run alishan:guide`，即可在 `dist` 取得下列檔案。第一頁依海拔和站序閱讀，第二頁將編號標在實際桌面位置。A4 橫式列印請選「實際大小」或 100%，桌面長邊應為 250 mm。

- `Alishan-03.pdf` 收錄兩頁路線圖和實景參考連結。
- `N-03-zh-TW.csv` 是預設阿里山號編組及固定場景的用料。換車後可在遊戲內重新匯出。
- `N-03-Atlas-2500-zh-TW.csv` 依分配的原料編號列出各段長度、裁切餘量和起訖座標。

## 在家試擺

先在選房頁的「家中試擺」輸入房間大小，檢查 4 × 2 公尺模型桌四周的通道。再到「配件」查編號、數量和位置。同一種物件有多個位置時，可以逐一切換標記。搜尋 `2500` 可下載這座桌的裁切表。即使裝置無法啟動 3D，也可以加上 `?room=03&guide&part=2500` 開啟平面圖。

| 試排項目 | 模型設計值 |
| --- | --- |
| 行車路線 | 軌道中心線全長約 29.09 m，最小半徑 262 mm，最大設計坡度 3.1%。14 段隧道、5 座橋及 4 處折返 |
| Code 80 可撓軌 `2500` | 52 段共約 30.85 m。包含折返端的延伸軌和側線。共用軌只計一次。按每支 749.3 mm 試排，計入外軌與鋸路後約 43 支 |
| 接軌片及線材 | 49 處接縫中，36 處用 `2535` 共 72 片，另 13 處用 `2539` 供電接軌片共 13 對。按控制盒位置估算，雙芯線約 25.87 m |
| 自製件 | 四組分道岔、部分站房、橋梁、車體、巨木與觀景設施等用模型代號標記。材料、固定方式及道岔供電需按實際試排調整 |

以上是試擺和估料基準。裁切前請先在實體桌面試接一組折返段，檢查車身外拋、隧道口、彎道內側和車鉤。若改動道岔、餵電位置或桌面尺寸，請重新量測。圖鑑沒有追蹤店家庫存或售價。

## 怎麼讀這條線

- [林鐵處各站里程與海拔](https://afrch.forest.gov.tw/)與[沿線導覽](https://afrch.forest.gov.tw/0000275)是站序和站房外形的參考。從海拔 30 m 的嘉義起，經 127 m 的竹崎進山、1,403 m 的奮起湖，抵達 2,216 m 的阿里山。站間海拔為展示用內插值。模型採自己的坡度曲線。
- 由嘉義往山上，控制客車先行，機關車從後推。[林鐵車庫訪談](https://tlife.thsrc.com.tw/tw/article/6462)說明前後端各有司機員。請從兩端駕駛室觀察換向。
- [獨立山](https://afrch.forest.gov.tw/0000087)的繞行在桌上化為五個漸縮的大半圓。從樟腦寮到候車亭之間穿過八段隧道。[嘉義分署的歷史影像](https://chiayi.forest.gov.tw/0000668)記有第一分道、第二分道、神木和阿里山四處折返。模型每次讓全列進入同一段平軌，停下，再由另一端領車。分道的高度為約值。
- [阿里山站](https://afrch.forest.gov.tw/0000097)是本線終點。旅客實際搭乘[祝山線](https://afrch.forest.gov.tw/0000100)看日出須另行安排，發車時間會變動。遊戲為了能一路駕駛，把兩段接在同一座桌上，讓同一組模型車從第四分道繼續經過沼平、對高岳，爬到海拔 2,451 m 的祝山。小站的停靠、車速、車次和時間為模型設定。
- 現實林鐵軌距為 [762 mm](https://afrch.forest.gov.tw/AllNews/0078605)，縮成 1∶150 約為 5.08 mm。這裡的車體、地景按 1∶150 設計，為了用家用 N 規車輪走行，刻意放寬為 9 mm。四種編組皆為短編自製模型，外形、塗色、座位、傳動和車號搭配屬詮釋。自製件使用圖面代號。購料前請在實體坡道和道岔上試驗輪距、車鉤、牽引力及推行穩定度。

## 從照片到模型

[![神木站實機畫面，列車停在巨木群與倒下的老神木旁](photos/alishan.jpg)](photos/alishan.jpg)

下列連結可看實景。站房、車體、地景及圖鑑展示以本專案的幾何與材質製作。實景照片只作觀察參考。

| 觀察位置 | 模型採用的線索 |
| --- | --- |
| [嘉義](https://afrch.forest.gov.tw/0000081)、[北門](https://afrch.forest.gov.tw/0000082) | 一月台北端的棚架、車庫、貯木場和檜木街屋 |
| [竹崎](https://afrch.forest.gov.tw/0000084)、[奮起湖](https://afrch.forest.gov.tw/0000091) | 青綠木作與白色山牆、坡地街屋、加煤設施與月台便當 |
| [阿里山風景區的植被帶](https://admin.taiwan.net.tw/ali-nsa/BusinessInfoAli/Articles?a=1450) | 約 800 m 以下的相思樹、龍眼、竹叢，漸變至樟、楠等闊葉及柳杉，約 1,800 m 後混入紅檜、扁柏等。這些分界是漸變的參考 |
| [神木站](https://afrch.forest.gov.tw/0000096)、[巨木群步道](https://recreation.forest.gov.tw/Trail/RT?tr_id=094&typ=1) | 老神木已於 1998 年放倒，站旁保留倒木意象。模型在旁邊的林中另做了 36 棵紅檜巨木與架高棧道 |
| [祝山站光環境](https://afrch.forest.gov.tw/AllNews/0074991)、[觀日坪](https://www.ali-nsa.net/zh-tw/attractions/detail/175) | 弧形月台、雲浪金屬屋頂、木支柱、收斂在屋簷下的暖光、玉山方向的層峰和雲海。景觀是桌景想像，並無地理定位與天文預報功能 |
| [柴油機車](https://afrch.forest.gov.tw/0000106)、[夏依式機車](https://afrch.forest.gov.tw/0000107) | 紅白 V 字、引擎罩百葉、直立汽缸與側邊傳動 |
| [福森號外觀](https://afrch.forest.gov.tw/AllNews/0070949)、[福森號內裝](https://afrch.forest.gov.tw/AllNews/0072298)、[栩悅號](https://afrch.forest.gov.tw/AllNews/0072890) | 淺色檜木板、黑框景窗、間接照明和栗背林鴝的藍橘配色 |

## Model notes

The real main line ends at Alishan. A separate sunrise service climbs to Zhushan. This working model links both services for one continuous drive, with four genuine changes of leading end. Elevations on the route labels refer to the prototype. The scenery compresses distances and uses a separate, eased vertical profile. The 762 mm prototype gauge is adapted to 9 mm track to run on an N layout. Try a short test section before sourcing any powered chassis or pointwork. Train formations, stopping patterns and lighting are illustrative.
