# 第五房｜倫敦・鐘庭與星潮號

**1905 年 9 月，倫敦。** 一張剪了星孔的車票，帶你從磚拱下的麵包店，去上一堂只有黃昏才開始的天文課。

![鐘庭站的玻璃拱棚下，酒紅色郵車與墨綠色星潮號停靠不同月台。](photos/bellcourt.webp)

從[五房選單](https://swchen44.github.io/n-gauge-simulator/)點 **05 倫敦**，或下載[離線包](https://swchen44.github.io/n-gauge-simulator/bellcourt-05.zip)和[兩頁手冊](https://swchen44.github.io/n-gauge-simulator/bellcourt-05.pdf)。年代取自倫敦的磚屋、玻璃車棚和真實的報時習慣，鐘庭總站、三列火車與星潮魔法學院均為原創設定。沿線景點經過縮景和重排，無法用來推算倫敦的地理距離。

## 兩列蒸汽火車交會

[從泰晤士鐵橋開始](https://swchen44.github.io/n-gauge-simulator/?room=05&journey=meet)，約 3 秒後看兩個車頭交錯。保持鏡頭不動，視角會接著跟隨子午郵車返回鐘庭站。「再搭一次」重播這段會車。一般開場時，星潮號正停在月台，郵車會先從九孔橋進站。

![星潮號與子午郵車在泰晤士鐵橋交會，遊戲實拍](photos/bellcourt-meet.webp)

- 點控制器上的 **A** 選墨綠色星潮號，沿內環逆時針行駛。**B** 選酒紅色子午郵車，沿外環順時針行駛。[直接坐在 B 線車廂](https://swchen44.github.io/n-gauge-simulator/?room=05&ride=POST)。手機橫放收起控制器也能切換。
- 煞車、調速、燈光與鳴笛作用於選中的列車，暫停會同時停下兩列。從星潮號導覽切到 B 線時，A 線的報時和停站繼續進行。按「跟隨導覽」切回 A 線。
- 跟車會從拱架下方通過。進出站、環繞和拉遠時玻璃棚都會保留。主動選「掀棚」、檢視棚下物件或檢修配線時可以看見棚下結構。

![從出站高架橋回望，兩條行車線經過鐘庭站的玻璃棚，右側是展示軌。](photos/bellcourt-departure.webp)

## 先坐一次，再下車走一段

1. 以 `npm run dev` 啟動後選[第五房](http://127.0.0.1:5180/?room=05)，或用 `npm run build` 產生單檔，直接開啟 `dist/index.html`。選房畫面可按 `5`。
2. 一般開場若沒有動過鏡頭，星潮號出站後會自動跟車一次。點「搭星潮號」或開[一點鐘，往魔法學院](http://127.0.0.1:5180/?journey=star)。從玻璃車棚出發，左窗看摩天輪和鐘塔，右窗看報時球。第 26 秒左右列車在河面停下。等星孔亮起，再看隧道壁的星圖。約 47 秒抵達學院。
3. 在導覽中拖曳、滾輪或切換車窗即可接手，按「跟隨導覽」回到當下的鏡位。「結束旅程」會放回出發前的編組和時刻。選「散步」裡的「重播報時」可[直接來到河面](http://127.0.0.1:5180/?journey=timeball)。
4. 「散步」提供[大階梯](http://127.0.0.1:5180/?walk=square)、[麵包巷](http://127.0.0.1:5180/?walk=street)和[學院柱廊](http://127.0.0.1:5180/?walk=college)三條既定路徑。能停下來、拖曳進度、用 `W`、`S` 前後走、轉頭和拉近細看。街道上方的列車照常運行。
5. 在房間內用「掀棚」看月台與兩條靜態展示軌。`5` 看全桌，`6` 看俯視。`F` 跟車，`V` 進車廂，`Q`、`E` 看左右，`L`、`I` 控制車頭和車廂照明，`J` 鳴笛。
6. 打開[配件圖鑑](http://127.0.0.1:5180/?guide&room=05&part=bc-goods)看數量、縮圖和多處標記。選 [SL-300F](http://127.0.0.1:5180/?guide&room=05&part=SL-300F) 可另存裁切 CSV。自製件採 `bc-` 圖號，不列入原廠套件包數。

![湖畔的學院、天文台和抵站列車，遊戲實拍](photos/bellcourt-academy.webp)

## 原設計圖冊與沿線故事

以下六張圖是設計階段的氣氛參考，附[原始提示詞](bellcourt/PROMPTS.md)。本頁首圖、學院實拍、遊戲選單和圖鑑都由 3D 遊戲直接取景。正式軌道和座標以 [tracks.ts](../src/rooms/05/tracks.ts) 為準。

## 從倫敦上學去

### 01　12:42　鐘庭站前廣場

![紅磚旅館的尖塔、鐘樓和街上經過的雙層馬車](bellcourt/images/exterior.png)

雨後的車站比街道亮。提著箱子從花攤旁走過，先見到旅館的鐘，再看見玻璃拱棚。靈感來自[聖潘克拉斯車站的鐵製拱棚和旅館](https://www.networkrail.co.uk/who-we-are/our-history/iconic-infrastructure/the-history-of-london-st-pancras-international-station)。把售票口提高到鐵路那一層，讓樓梯、馬車、等人的旅客同時出現在畫面裡。

### 02　12:55　鐘庭總站

門口的小孩把車票舉到光下，透過剛剪好的星形小孔看見家人。再放下票，站鐘已指向出發的時間。[看總站大圖](bellcourt/images/hall.png)

墨綠色星潮號參考[科學博物館集團收藏的東南與查塔姆鐵路 D 型 737 號](https://collection.sciencemuseumgroup.org.uk/objects/co205731/south-eastern-chatham-railway-class-d-4-4-0-steam-locomotive-no-737)，保留 4-4-0 輪式、黃銅汽包與細金線。煤水車多了一顆星，後面跟著四節柚木色隔間客車。配色和徽記是這趟旅程的設計。

### 03　12:57　麵包巷的九孔橋

![馬車和步行的居民穿過磚拱，列車正從二樓高度駛過，屋頂背後露出摩天輪](bellcourt/images/street.png)

同一段軌道要能拍兩次。乘客從二樓高度望過成排煙囪，行人在路口則能看見車輪越過頭頂。中央橋孔通行，左右各四孔安排修輪店、貨棧和工坊。小巷取材自[魯佩爾街的排屋](https://historicengland.org.uk/listing/the-list/list-entry/1121892)，沿用上下拉窗、門楣小窗、矮鐵欄和窄面寬。近景做出門板、落水管、曬衣繩和花店遮棚。

屋頂後面轉動的是[伯爵宮大摩天輪](https://historicengland.org.uk/images-books/photos/item/CC97/01619)，可對照[倫敦博物館藏品](https://www.londonmuseum.org.uk/collections/v/object-295788/great-wheel-at-earls-court-exhibition/)的車廂和支架。[倫敦眼](https://www.londoneye.com/about-us/history/)在 2000 年才對外開放。選 1905 年，能讓早期摩天輪和蒸汽機車在同一年代出現。

### 04　12:59　泰晤士河

![從左側柚木車窗看西敏宮、大鐘塔和水上的拖船](bellcourt/images/river.png)

客車從磚拱駛上鐵梁，輪音忽然空了。橋欄上緣比車窗視點低約 11 mm，讓西敏宮的鐘面和水上的拖船可以同框。旅客正拿出懷錶準備對時。「大笨鐘」指[西敏宮塔內的報時大鐘](https://www.parliament.uk/about/living-heritage/building/palace/big-ben/building-clock-tower/key-dates-/)，這段故事用當時的稱呼「大鐘塔」。

### 05　13:00　慢了一拍的紅球

![岸邊的紅色報時球、八角磚屋和即將進入洞口的星潮號](bellcourt/images/gate.png)

[格林威治的報時球](https://www.rmg.co.uk/royal-observatory/attractions/greenwich-time-ball)會在 12:55 升到一半，12:58 升到頂端，到 13:00 落下。故事把這個裝置搬到虛構的河岸報時所。右窗先讓人看清實物，實物落下後停一拍，玻璃上的紅光才升起，正好穿透車票的星孔。車窗外只剩一串串固定在隧道壁上的星座。

試乘特意在報時所短停。實體球在場景中移動，窗上的倒影與車票依同一根桅杆投影。自由環繞時看不見這片車窗特效。可用「重播報時」檢查對位。若自行換了座位，請回到第一節客車的右窗。

### 06　暮色　星潮魔法學院站

![星潮號抵達有綠銅雨棚的湖邊車站，石階通往亮燈的觀測塔](bellcourt/images/academy.png)

旅客還在原來那一節車廂，天色卻提早暗了下來。暗紅大衣的接站員站在階梯前，過了柱廊才看得見行星儀。校舍借用[牛津拉德克利夫天文台](https://historicengland.org.uk/listing/the-list/list-entry/1047070)的八角石造輪廓，另加一座有觀測縫的綠銅穹頂。湖面留空，方便從低處拍到完整列車和樓梯。

## 設計審查

| 要保留的畫面 | 在預覽裡怎麼看 | 實作時要注意 |
| --- | --- | --- |
| 進站前就認出鐘庭 | 比較廣場和月台 | 站前留出一條視線穿過花攤和馬車。拱棚與兩端鐵架要能一同拆卸。 |
| 從頭頂經過的火車 | 街上散步到 15%，再停在約 45% | 先試做一孔橋與兩邊排屋。中央路面至拱頂約 44.6 mm，視點離路面約 11.7 mm。燈柱、貨箱與馬車避開行人中線。 |
| 有辨識度的倫敦 | 第一次坐左窗，第二次從九孔橋旁看 | 地標採縮景。讓摩天輪先出現在煙囪後，過橋才把焦點移給鐘塔。避免升高橋梁側板或增加遮蔽車窗的桁架。 |
| 魔法從時間差開始 | 重播報時、兩側車窗和隧道 | 報時球降到底時仍留在桅杆上。入洞後星圖固定在洞壁。倒影只留在右窗，和行車進度一起暫停。 |
| 到站後仍知道往哪裡走 | 比較學院站遠景與階梯視角 | 大階梯、路燈、行星儀依序引導視線。觀測塔用暖窗與較深的天色襯出輪廓。 |

**結論**　保留總站和住宅街的篇幅，將魔法集中在短短一段報時與抵達。先打樣月台、中央橋孔與一節客車。深達 2.2 m 的整桌需要另做分段、中央檢修與搬運設計，建議量好房間和可及範圍後再決定是否做全桌。最初的設計圖冊採單線，雙線與操作功能均以本頁的遊戲版為準。

## 模型桌與採購邊界

所有座標都用模型毫米。桌面左後角為原點，X 向右、Z 向觀眾、Y 向上。軌面 Y = 64。按[英國 N 規](https://ngaugesociety.org/aboutus/what-is-n-gauge)採 1∶148 和 9 mm 軌距。這是展覽桌方案，家庭版可以先做街道與一個車站的直線模組。

| 項目 | 尺寸與用途 |
| --- | --- |
| 桌面 | 5,000 × 2,200 mm。A、B 兩條獨立環線的中心距為 36 mm。前後直線各 3,950 mm，兩側直線各 585 mm。 |
| 主線 | A 內環半徑 450 mm，長 11,897.43 mm。B 外環半徑 486 mm，長 12,123.63 mm。兩線共用橋面和隧道，各自停靠兩站。 |
| 編組 | A 線星潮號含機車、煤水車及四節客車，共 570 mm。B 線子午郵車含機車、煤水車、分揀郵車及兩節客車，共 424 mm。兩線均可換上 286 mm 的雀橋區間車。 |
| 月台 | 鐘庭站 X = 660–1,610，長 950 mm。學院站 X = 3,620–4,420，長 800 mm。星潮號置中時，每端各餘 190、115 mm。學院站有跨線天橋，A 側通往學院，B 側通往船埠。 |
| 橋與隧道 | 九孔橋每孔中心距 90 mm。河橋長 660 mm，星拱隧道長 270 mm。保留可拆橋面與隧道頂的製作空間。 |
| 靜態展示 | 鐘庭站另兩條各 924 mm 的展示軌，兩端有車擋。不通主線，長度已列入估料，停放 13 輛行李貨車。 |

**估料方式**　[PECO SL-300F](https://peco-uk.com/products/sl300f-peco-streamline-n-flex-track-c55-w-sleeper-tie) 每支 914 mm。雙環線加展示軌共 25,869.06 mm。[配料表](../src/rooms/05/schedule.ts)安排 29 支、32 段。第 1、15 支各切一段 430 mm 主線和一段 474 mm 展示軌。第 29 支分成兩段 450 mm，補齊兩條展示軌。另計 8 組供電接軌片和 22 組一般接軌片。鋸路每段留 1 mm，外軌按軌頭偏距 4.775 mm 加上曲線增量。最緊的一支僅餘約 1.5 mm，訂料前請實測鋼軌寬度、彎製和切割損耗，另備試作餘量。

[Metcalfe PN980](https://www.metcalfemodels.com/product/pn980-n-scale-railway-arches/)每包可供八個拱下店面，須先比對橋孔寬高並另製橋身。[PN174](https://www.metcalfemodels.com/product/pn174-n-scale-low-relief-red-brick-terraced-house-fronts/)每包四戶低浮雕紅磚立面，可試放後排。近街完整住宅、總站、學院、縮景地標、報時所和列車外觀以自製為主。蒸汽機車館藏連結只用於考證外觀。

## 帶走手冊和配料表

`npm run bellcourt:pack -- --play` 產生 `dist/Bellcourt-05.zip`，並在斷網的 Chrome 開啟解壓副本。完整解壓後，`London.html` 進總站，`Tidemere-Star.html` 開始試乘，`Thames-Crossing.html` 在橋上看會車，`Bakers-Yard.html` 到街上，`Bellcourt-Parts.html` 看 2D 配件。直接開 `index.html` 可以選五間房。

- `London-05.pdf` 共兩頁，A4 橫式。第二頁以 1∶20 畫出 250 × 110 mm 模型桌投影，請用 50 mm 的校準尺確認列印比例。A–J 每欄 500 mm，1–4 排各深 500 mm，最靠前的第 5 排深 200 mm。供電點 A3 在回程六孔橋中央橋墩，B3 在右側相鄰橋墩。對照 CSV 時，兩者分別標為 F-A3、F-B3。
- `N-05-zh-TW.csv` 為開場星潮號、子午郵車與全桌配件的估算清單。換車後請由遊戲重新匯出。
- `N-05-positions-zh-TW.csv` 每列是一個零件的參考點。從左、後緣的距離以圖面為準。世界座標 X、Z 改用桌面中央為原點，Y 以軌頂為零。
- `N-05-PECO-SL-300F-zh-TW.csv` 依原料編號列出 32 段軌道的起訖點、外軌長、鋸路和餘料。

## 遊戲版驗證

參閱[開發指南](DEVELOPMENT.md)與[驗收清單](TESTING.md)。在專案根目錄執行 `npm run check`、`npm test`、`npm run build` 和 `npm run test:bellcourt`，可驗證正式版本並檢視 `.work/room05/check/` 的截圖。

## 保留的設計審查稿

`docs/bellcourt/` 保留最初的互動圖冊，供比較構圖、參考資料和舊版幾何。這套程式自成一份文件，遊戲另由 `src/rooms/05/` 建置。

依[開發指南](DEVELOPMENT.md)安裝 Node.js 和相依套件後，在專案根目錄執行。PDF 和互動檢查使用電腦中已安裝的 Chrome。

```sh
node docs/bellcourt/verify.mjs
node docs/bellcourt/build.mjs --pdf
node docs/bellcourt/check.mjs
```

- [建置程式](bellcourt/build.mjs)輸出 `dist/Bellcourt-05.html`、`dist/Bellcourt-05-parts.csv` 與 `dist/Bellcourt-05.pdf`。省略 `--pdf` 可只產生網頁和配件表。
- [尺寸檢查](bellcourt/verify.mjs)沿完整主線抽查 11,898 個位置。每節以軸心連線定位，取兩端與中點的左右邊界。寬 22 mm 的參考車體離桌緣最近約 62.04 mm，取樣點相對軌道中心最遠約 13.04 mm。
- 同一檢查也讀取場景零件的世界座標包圍盒，在軌面上方 30 mm 內，固定物離軌道中心最近 17.5 mm。這個檢查會抓到過界的樹冠。尚需用實物核對轉向架、車鉤擺角、曲線會否脫軌、月台間隙和供電。
- [瀏覽器檢查](bellcourt/check.mjs)驗證圖冊、平面圖跳轉、街道、車票對位、整趟試乘、五種視窗、CSV 和九頁輸出。圖冊與遊戲的測試輸出請分次檢視。螢幕尺寸模擬無法替代 iPhone 或 iPad 的實機效能測試。

[軌道與編組](bellcourt/railway.js)　·　[站體與住宅街](bellcourt/city.js)　·　[河橋、報時所與學院](bellcourt/riverside.js)　·　[試乘、步行與攝影機](bellcourt/scene.js)　·　[圖冊與控制](bellcourt/review.js)　·　[配置與參考資料](bellcourt/reference.js)
