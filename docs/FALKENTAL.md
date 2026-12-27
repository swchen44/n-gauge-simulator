# 02　鷹谷・鐘堡山線 · Falkental Alpine Railway

[![從操作側看山線的三層軌道](falkental/images/terraces.webp)](https://swchen44.github.io/n-gauge-simulator/?room=02)

鷹谷是虛構的瑞士鐵道模型室。從主站往右看，山谷的兩條平線先鑽入雙洞口。抬頭一層是冰河特快的螺旋線，再往上才是黃電車的山頂站。四條線各自閉合，沒有在不同高度之間接駁的轉轍器。玩家能從同一張模型桌選車、乘車、找配件，再把尺寸與數量帶回自己的房間試排。

[Falkental](https://swchen44.github.io/n-gauge-simulator/?room=02&lang=en) is the second model railway room. All four running lines, the overhead view, the passenger views and the parts guide refer to one layout. The two upper lines have their own gradients. A train stays on its chosen circuit. The root URL opens the two-room photo menu.

## 從這裡上車 · First visit

[直接進入鷹谷](https://swchen44.github.io/n-gauge-simulator/?room=02)，也可以在 [PlayDrop](https://www.playdrop.ai/@swchen/n-gauge-simulator) 的開場照片中選 **02**。開啟[圖文導覽](https://swchen44.github.io/n-gauge-simulator/falkental/)可觀看影片、比較月台和下載圖面。使用[鷹谷隨行包](https://swchen44.github.io/n-gauge-simulator/falkental-02.zip)時，請先完整解壓縮，再開 `Falkental.html`。遊戲不需要帳號。資料來源與商品網址須另行連線。

In a source checkout use Node.js 24.22+ in the 24.x line and npm. Run `npm ci` on a clean checkout, then `npm run dev`. On PlayDrop, select the **02 Falkental** photo, then **Views → Alpine journeys**. The links below open the public site. To test a scene locally, append its query string to `http://127.0.0.1:5180/`.

| 我想看 | Play this scene | 到了之後 |
| --- | --- | --- |
| [三層全景](https://swchen44.github.io/n-gauge-simulator/?room=02) | [Three levels](https://swchen44.github.io/n-gauge-simulator/?room=02&lang=en) | 按 1 看西嶺木棧橋，2 看車站，3 看石拱橋，4 退到房間。 |
| [跟著冰河特快上坡](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=ascent) | [Follow the climb](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=ascent&lang=en) | 按 Shift + C 到 644 號駕駛台。 |
| [經過岩廊五扇窗](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=snowline) | [Snow peaks from the train](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=snowline&lang=en) | 先以 8 km/h 觀景，再按 Q、E 換邊。 |
| [伯連納黃電車](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=bernina) | [Bernina railcar](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=bernina&lang=en) | 進站後等候再出發，從駕駛台看前方隧道。 |
| [水磨坊前的鱷魚號](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=crocodile) | [Crocodile at the mill](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=crocodile&lang=en) | 看兩端車鼻各自轉動，再去配件圖鑑找車組。 |
| [海蒂號出發](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=heidi&clean) | [Heidi departs](https://swchen44.github.io/n-gauge-simulator/?room=02&journey=heidi&clean&lang=en) | 按 H 顯示控制器，開聲音、按住 J。 |
| [家中試擺](https://swchen44.github.io/n-gauge-simulator/?room=02&guide&space) | [Try the table at home](https://swchen44.github.io/n-gauge-simulator/?room=02&guide&space&lang=en) | 量自己的房間，輸入尺寸，拖曳、轉向、調整走道再匯出 PNG。 |
| [列車試擺](https://swchen44.github.io/n-gauge-simulator/falkental/#fleet) | [Compare train lengths](https://swchen44.github.io/n-gauge-simulator/falkental/?lang=en#fleet) | 在導覽中選擇月台。輸入月台長度，點列車看品號、車史與試乘入口。 |
| [配件圖鑑](https://swchen44.github.io/n-gauge-simulator/?room=02&guide&part=BT-S5-07) | [Find a trestle bent](https://swchen44.github.io/n-gauge-simulator/?room=02&guide&part=BT-S5-07&lang=en) | 選另一個位置，切換全桌、俯瞰和標記，點開排架紙樣。 |

點「鏡位 → 山線之旅」，從 17 個出發點選一段旅程。選「陪 644 號司機過橋」到駕駛台，或選「海蒂號出發」看蒸汽機車駛離月台。在遊戲內切換旅程時，按「回到我的列車」可取回原有編組和視角。若直接從網址進入某一旅程，該旅程就是開場。切換房間時，原房間的列車留在同一分頁裡。重載後會重新開場。庫存與設定存於瀏覽器，搬移檔案、換裝置或網址前請先匯出庫存。

| 操作 | Keyboard and touch |
| --- | --- |
| 駕駛、煞停、換向 | ↑ ↓ adjust speed, Space brakes, R reverses at rest, T toggles cruise, P pauses. Select a line before using the controller. |
| 車廂與車頭 | F follows, C looks ahead, Shift + C opens a supported cab, V boards at the window. Q and E switch sides. |
| 轉頭、走動與拉近 | Drag to turn repeatedly, G opens movement controls, W A S D moves, scroll zooms and 0 returns to the seat. On touchscreens tap 360°, drag with one finger and pan or pinch with two. |
| 聲音與燈光 | Enable sound with a gesture. Hold J for the horn, L for the head and tail lamps, I for interior light. The running sounds and horns are synthesised. |
| 光線與時間 | Choose a fixed time or 1, 60, 120, 240 or 360× flow. At the default rate one real minute is one model hour. Set sunrise, daytime, sunset, twilight and night in the clock panel. Adjust depth of field per view. |
| 舊裝置 | Use landscape on phones and tablets. Try [Economy](https://swchen44.github.io/n-gauge-simulator/?room=02&quality=eco&dof=0), or the [2D guide](https://swchen44.github.io/n-gauge-simulator/?room=02&guide) without WebGL. |

## 從一個物件找到用料 · From object to stock

[![點橋查料，繁體中文](falkental/images/bridge-zh-TW.webp)](https://swchen44.github.io/n-gauge-simulator/?room=02&part=Span-Falkenschlucht)
[![The same iron bridge selected in English](falkental/images/bridge-en.webp)](https://swchen44.github.io/n-gauge-simulator/?room=02&part=Span-Falkenschlucht&lang=en)

1. 在模型上點 [S2 鷹谷鋼拱橋](https://swchen44.github.io/n-gauge-simulator/?room=02&part=Span-Falkenschlucht)。此橋依地形自製，材料卡列出尺寸，位置表可以追到橋腳與放樣格。
2. 選 [塔爾溪木棧橋第 7 排架](https://swchen44.github.io/n-gauge-simulator/?room=02&guide&part=BT-S5-07)。切換位置、俯瞰或近看，同一個編號會出現在表格和圖面。隱藏標記後可以看原來的材質。從排架追到椴木條，也能反查每根料用在哪裡。
3. 打開 [L-A17 路基](https://swchen44.github.io/n-gauge-simulator/?room=02&guide&part=L-A17)。比較路基、支架、線材和 4 mm 白楊夾板的關係。這些連結共用原來的用量，無須再加一次。
4. 看 [F3 行李車](https://swchen44.github.io/n-gauge-simulator/?room=02&guide&part=Cart-F3)。行李、車體和工作人員各有自己的品項。查一箱行李時，採購單仍按一整組計價。
5. 在圖鑑填入已擁有的整包、散件或餘料，查看待購清單並匯出。遊戲按當前編組重算，下面的圖面和試算表採開場配置。

The opening list contains 8,864 site records and 11,370 material allocations. A single location can consume several materials. The 113 distinct lines comprise 65 commercial references, 47 custom lines and one existing item. With no inventory the estimate is 454 packs for fixed work plus 9 additional packs with the opening trains. This is a purchasing aid. A pack may contain many parts. A handmade assembly can consume retail materials while having no catalogue number of its own.

| 資料 | 中文 | English |
| --- | --- | --- |
| 項目、數量、品號及來源 | [零件表](falkental/parts-zh-TW.csv) | [Parts list](falkental/parts-en.csv) |
| 空庫存估算 | [採購表](falkental/shopping-zh-TW.csv) | [Purchase list](falkental/shopping-en.csv) |
| 用量分配與座標 | [所有位置](falkental/placements.csv) | [Track drawing](falkental/track-plan.svg) |
| 可撓軌與供電 | [裁切](falkental/cuts-zh-TW.csv) · [供電](falkental/feeds.csv) | [Cuts](falkental/cuts-en.csv) |
| 路基 | [分段](falkental/roadbeds-zh-TW.csv) · [整板排版](falkental/roadbeds-zh-TW.svg) | [Strips](falkental/roadbeds-en.csv) · [Board](falkental/roadbeds-en.svg) |
| 山體下方 | [支架](falkental/risers-zh-TW.csv) · [橋腳](falkental/piers-zh-TW.csv) | [Risers](falkental/risers-en.csv) · [Pier seats](falkental/piers-en.csv) |
| 木棧橋 | [構件與裁切](falkental/trestles-zh-TW.csv) | [Timber schedule](falkental/trestles-en.csv) |
| 定位 | [橋面](falkental/spans.csv) · [洞口](falkental/portals.csv) | X right, Z towards the operator, Y relative to valley railhead |

[完整導覽](https://swchen44.github.io/n-gauge-simulator/falkental/)和隨行包另附 [A3 圖面](https://swchen44.github.io/n-gauge-simulator/falkental/layout-A3.pdf)、木棧橋排架紙樣（[中](https://swchen44.github.io/n-gauge-simulator/falkental/bents-zh-TW.pdf)／[英](https://swchen44.github.io/n-gauge-simulator/falkental/bents-en.pdf)）、[A5 配件圖鑑](https://swchen44.github.io/n-gauge-simulator/falkental/parts-A5.pdf) 和估價表（[中](https://swchen44.github.io/n-gauge-simulator/falkental/estimate-zh-TW.xlsx)／[英](https://swchen44.github.io/n-gauge-simulator/falkental/estimate-en.xlsx)）。A5 配件圖鑑第 3–6 頁可單印帶到店裡，第 7–9 頁核對自製項目，第 10–122 頁是配件卡，最後兩頁為地圖與試裝記錄。點頁碼追查材料，掃碼查看來源。只下載原始碼的讀者可以依後文重建。活頁簿內可填報價與庫存，先選同一幣別，運費、稅金和客製工時另計。

## 尺寸與試裝 · Layout and physical checks

桌板毛胚 3048 × 1524 mm，約 5 × 10 呎。裁後最大深度 1459 mm。規劃器保守地保留整塊矩形。模型室為 4030 × 3080 mm，天花板高 2630 mm，基準軌頂離地 906 mm。預設置於展間原點，左右各 491 mm，後側與毛胚前方各 778 mm。右側窗台凸出 165.5 mm，試擺先從整面右牆扣掉，因而只剩 325.5 mm。這個窄邊需要另想維修方式。輸入自己舒適的走道寬度，實際量過門扇、牆角、窗台、抽屜拉出距離與伸手可及處。房門寬 820 mm，需事先規劃搬運分段。

| 線 | 開場編組 | 依坡度積分的軌道中心線 | 高程 | 最大坡度 | 最小半徑 | 月台長 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| A 螺旋登山線 | 冰河特快 644 | 9743.83 mm | 68–181.37 mm | 2.7% | R361 | 564 mm |
| B 鐘堡高線 | 黃電車 30 | 2886.39 mm | 286–311.92 mm | 2.6% | R324 | 391 mm |
| C 山谷外線 | 海蒂 11 | 7308.24 mm | 0 | 0 | R390 | 404 mm |
| D 山谷內線 | 阿萊格拉 3506 | 6994.08 mm | 0 | 0 | R340 | 404 mm |

The room uses 9 mm gauge at 1∶150, with selected scenery sold at 1∶160. Check height differences where scales meet. The model follows the dimensions of available N stock. The Swiss metre-gauge prototype has been adapted to this model track. Chainage `s` in the drawing follows the horizontal alignment, while cut lengths include elevation change. The drawings use the back left of the uncut blank as X/Z zero. The renderer centres the same blank about the origin. Add 1524 to scene X and 762 to scene Z to obtain drawing coordinates, in mm.

- **軌道**　[Atlas 2500](https://shop.atlasrr.com/p-1260-n-super-flex-track-295-long-code-80.aspx) 單支長 749.3 mm。淨長約 26.933 m。內外軌差、鋸切餘量一起算約 27.238 m，用 37 支切成 38 段，末支分給 A 和 D。38 處接縫中 14 處用 [2539](https://shop.atlasrr.com/p-1044-n-scale-code-80-terminal-joiners.aspx) 供電接軌片，其餘使用 48 片 [2535](https://shop.atlasrr.com/p-1041-n-rail-joiners-nickel-silver.aspx)。裁切前先乾鋪，確認彎曲後的鋼軌滑移、接頭及實際損耗。
- **橋與洞口**　六座隧道共十二個洞口。七座橋在里程表上分八段，B 線 S3 與 S4 是跨越里程零點的同一座石造高架橋。木棧橋 S1、S5、S6 有 51 榀排架，合計 2124 根木構件。用六種斷面的椴木條試排，分別需要 14、19、11、6、12、4 支，共 66 支。圖上斜切端點量到切面中心，另留修整與鋸路。
- **路基**　238 組支架、240 個底腳、35 個橋腳。63 段路基以 [2440 × 1220 × 4 mm 白楊夾板](https://www.hornbach.de/conf/sperrholz-pappel-b-bb-2440-x-1220-x-4-mm-zuschnitt-online-reservierbar/5190648/) 試排一板。彎道變坡的展開仍是近似。先試作最陡彎，檢查板材扭曲、木紋方向與接頭座落位置。
- **架線與配電**　Sommerfeldt 390 支柱 125 根、391 和 392 各 174 件、393 礙子 348 件。14 組供電線估計 30.505 m，含預留。架線、照明與四組控制器採數位示意。供電器、控制器、接頭及馬達須依所在地規格與實品文件另行配對。車輛供電、燈和水輪的電氣設計尚未接線驗證。
- **紙樣**　A3 八頁圖集最後一頁為展間。圖鑑可開 128 張軌道或底板定位格、130 張路基分段紙樣，以及 51 張排架紙樣。列印用「實際大小」關閉縮放。量過 X、Z 兩條 100 mm 標尺及跨頁接縫後再裁。
- **現場試跑**　依序測試單車、最長編組、輕載與重載在最陡坡的起步與煞停。量平台邊、曲線外伸、集電弓、雙線交會及山洞內的實際淨空。543 mm 的鱷魚號編組長於 404 mm 的谷線月台，進站時會有車輛超出月台。正式施工前仍須安排山體檢修口、可拆接縫、支撐與防墜。軟體的山體透視只展示位置。

These are design estimates. Confirm real traction, coupler swing, electrical compatibility, structure, service reach, current product contents and retailer availability before committing to a whole layout. The room has not been built at full size.

## 車史與來源 · How the fleet was chosen

[列車試擺](https://swchen44.github.io/n-gauge-simulator/falkental/#fleet)可以輸入自家月台的直線長度，也能選鷹谷的四個月台。用 [A4 中文紙樣](https://swchen44.github.io/n-gauge-simulator/falkental/trains-zh-TW.pdf)試排時，選實際大小，先量橫、直兩條 100 mm 標尺。依外框剪下 17 輛紙車，箭頭一律朝左。尋找同一車號下的小字序號，從 1 開始把長度接起來，例如 644 的三張是 105、125、125 mm。模擬車距已含在外框內。廣角的圖鑑照片適合看車身細節，量長度請用紙樣。

Use the [English train cutouts](https://swchen44.github.io/n-gauge-simulator/falkental/trains-en.pdf) at actual size for a straight platform trial. Join the numbered car footprints end to end. The five illustrative consists measure 355, 330, 177, 317 and 543 mm. The simulator adds a 12 mm stopping allowance, so 644 needs 367 mm. The 415 set can stop on the 564 mm platform at A. It overhangs the 404 mm valley platforms by about 139 mm. The comparison uses ideal straight lengths. Measure the real coupled set, check swing and braking, then trial the proposed stop.

鷹谷圖鑑有 59 頁，保留原房間的 53 頁，另有下列 6 頁。兩頁可指向同一編組的不同車輛。換車前先在控制盤選線，停車、移除或更換原車。拖曳放車會檢查佔用狀態與最小半徑。以下尺寸供數位試排使用，連結器、台車、走道和視點均含近似值。

| 頁 | 作品裡的列車 | 參考與保留事項 |
| --- | --- | --- |
| 54、55 | 冰河特快 Ge 4/4 III 644、Ap 1314、Bp 2535 | [KATO](https://www.katomodels.com/product/n/glacier_exp) 10-1816 採 [三輛組規格 355 mm](https://www.dm-toys.de/en/product-details/Kato_10-1816.html)。遊戲車距按整組長度分配，個別車長須按實品複核。原型路線沿革與斜腳杯見 [Glacier Express](https://www.glacierexpress.ch/en/history)。 |
| 56 | ABe 8/12 3506 Anna von Planta | [KATO 10-1273](https://www.katomodels.com/product/n/allegra) 有不同車號，請找 [3506 的包裝](https://www.mid-9.com/1m-kato/10-1273.htm)。[三輛組長 330 mm](https://spur-n-teile.de/kat-10-1273.html)。參照 [ABe 8/12](https://modellbahnen.cadosch.org/de-CH/aktuell/rhb-abe-8-12) 做低地板空間、駕駛台和交流、直流集電弓。 |
| 57 | 伯連納 30 號與一輛黃色拖車 | 自製兩輛估長 177 mm。參照 [30 號照片](https://bahnbilder.ch/37513)、[BEMO 的原型資料](https://www.bemo-modellbahn.de/produkt/rhb-abe-4-4-30-nostalgietriebwagen/) 與 [C4 開放端平台](https://www.berninabahn.ch/rollmaterial-berninabahn/c4-151-152/)。拖車為配色創作。BEMO 參考模型是 H0m。 |
| 58 | G 3/4 11 Heidi 與三輛木造客車 | [RhB 的海蒂故事](https://www.rhb.ch/de/aktuelles/blog/dampfloklegende-heidi/) 連結 1902 年的機車和 1952 年的電影。自製編組估長 317 mm。驅動輪、連桿與四拍排氣共用一個輪徑。車身用料有估算，底盤、傳動與可行牽引力仍待開發。 |
| 59 | Ge 6/6 I 415、D 4220 和三輛綠色 EW I | [KATO 鱷魚機車](https://www.katomodels.com/product/n/rhb_ge66_i) 與 [10-1987 編組紀錄](https://www.meterspur-schweiz.com/_files/ugd/aa2882_74e6c71e17d84756ac9afca402fc4d72.pdf)。以約 543 mm 驗證車體擺動，實車連結長度待量。選用後再從遊戲匯出更新清單。 |

30 號的年份有兩種記載。[2022 名冊](https://www.historic-rhb.ch/rollmaterial.html?file=files%2FPDF%2FUeber_uns%2FRollmaterial%2F220401_Verzeichnis+hist+Rollmaterial+RhB_aktive+Fahrzeuge.pdf#page=2) 列 1908。[Historic RhB 2018 年刊](https://www.historic-rhb.ch/magazin-archiv.html?file=files%2FPDF%2FMagazin%2Fhistoric_magazin_2018.pdf#page=47) 和 [文物調查](https://www.historic-rhb.ch/rollmaterial.html?file=files%2FPDF%2FUeber_uns%2FRollmaterial%2FGR-RhB-DP-Fahrzeuge-Dr.-Hans-Peter-B-rtschi-Winterthur.pdf#page=34) 能追到帶行李間的 22 號，這裡採 1911 年交車、1953 年改為 30 號的沿革。駕駛室部分借鏡 [同系列 34 號](https://www.mb1q.com/vf/bch/ssb/rhaetische-bahn/medienreise-loki-spezial-30-nach-alp-gruem/rueckfahrt-von-alp-gruem-nach-pontresina/index.html)。

Car numbers identify the intended edition. A product page can cover several production runs. KATO’s three-car Glacier Express includes straight sections that are unused on this Atlas layout. Coupled lengths and running allowances in the simulator are approximations. Both yellow cars and the steam formation are custom builds. The spare five-car Crocodile service can be tried from the journeys panel.

## 寫實比對 · Visual studies

原始參考來自 [Model Train Books 第一組家庭模型](https://www.modeltrainbooks.org/complete-n-scale-train-layouts/) 的正面和桌端照片。保留弧形綠色桌裙、凹入溪谷、三層坡地、壁掛列車與百葉窗。房間尺寸、橋梁、山城和路線重新繪製。[WinTrack 圖庫](https://www.wintrack.de/gallery.html) 的骨架、架線和背景板視圖用於研究不同圖層如何對應。幾何、貼圖、車身、海報和遠景從本專案建立。參考照片不放入遊戲或隨行包。

| 對照位置 | 初版 | 第一輪 | 第二輪 |
| --- | --- | --- | --- |
| 操作側與桌腳 | ![桌腳初版](falkental/images/room-0.webp) | ![抽屜和木板](falkental/images/room-1.webp) | ![正面全景](falkental/images/room-2.webp) |
| 30 號車頭 | ![早期車頭](falkental/images/yellow-0.webp) | ![通道門與燈框](falkental/images/yellow-1.webp) | ![司機與窗框](falkental/images/yellow-2.webp) |
| 月台行李車 | ![行李初版](falkental/images/cart-0.webp) | ![多種旅行箱](falkental/images/cart-1.webp) | ![鎖扣與把手](falkental/images/cart-2.webp) |

- **桌邊**　原來的抽屜像平板，底座和地板之間缺少陰影。第一輪加入木紋方向、櫃門縫、螺釘和把手，調整底部接觸陰影。第二輪從桌端和正面重取景，讓前方的凹口、腳座與壁掛列車一起入鏡。
- **車頭**　初版車窗比例近似通用電車。對照 30 號，重切三扇窗、通道門、斜碰板和黃銅燈框，調整百葉窗與車頂單座菱形弓。第二輪檢查窗框厚度、司機視點和室內細節。
- **月台**　最早的行李缺少提把和重量感。依 [RAILNSCALE N3088](https://railnscale.com/2016/03/25/gepack/) 的一組 18 件行李配置圓頂箱、提袋和扁箱。接著調整手掌、輪框、皮帶扣和旅行標籤。推車另做，N3088 只有行李。供貨狀態需再查。
- **近景**　[木棧橋模型](https://shilling-or.com/2015/10/20/610/) 和 [N 規螺栓細節](https://jamestrainparts.com/2015/08/10/how-to-make-your-own-nbws-for-n-scale-trestles/) 用來研究交叉斜撐、木料端面和固定點。[椴木條規格](https://www.architekturbedarf.de/holz/lindenleisten/lindenleiste-15-x-15-mm) 直接對應下料表。早市參照 [FALLER 272533](https://www.modellbahnshop.de/de/faller-272533-wochenmarkt/pd/149168) 的 [組裝說明](https://www.eurorailhobbies.com/pdf/Faller/F-272533_1.pdf#page=4)。瀑布觀察自 [N scale waterfall](https://modelrailwaylayoutsplans.com/n-scale-waterfall/)，泉池上的山羊姿勢參考 [Klosters 的石泉](https://commons.wikimedia.org/wiki/File:B%C3%BCndner_Steinbock_Kirchplatzbrunnen_Klosters.jpg)。

These comparisons show our renders at different stages, including reframed close-ups. The three-level opening view, station, market, tunnel, iron bridge, valley at night and 17 playable journeys are in the [illustrated guide](https://swchen44.github.io/n-gauge-simulator/falkental/?lang=en). Its film plays only in the guide. The game draws the layout live.

## 協作與重建 · Developer notes

`npm run build` is sufficient to play. It produces one offline HTML file containing both rooms. Use `npm run preview` to serve the local [illustrated guide](http://127.0.0.1:5181/docs/falkental/index.html) and the compiled [player](http://127.0.0.1:5181/dist/index.html?room=02) on loopback. The source branch carries the game inputs, guide code, WebP plates and CSV/SVG files. PDFs, spreadsheets, film and ZIP files are generated separately. The entrance menu appears each time the main file opens. Local staging never publishes.

| Change | Source of truth | Check |
| --- | --- | --- |
| Railway, shots and deployments | [room](../src/rooms/02/room.ts), [tracks](../src/rooms/02/tracks.ts), [launch](../src/core/launch.ts), [journeys](../src/rooms/02/journeys.ts) | Keep the room ID, album numbers and journey IDs stable. A journey preserves the previous timetable in the same tab. |
| Grade, hidden tracks and structures | [cuts](../src/rooms/02/cuts.ts), [bridge plans](../src/rooms/02/bridgeplan.ts), [roadbed](../src/rooms/02/bedplan.ts), [supports](../src/rooms/02/frameplan.ts), [timber](../src/rooms/02/carpentry.ts) | Rebuild supports before roadbed strips. Compare pier seats, contours, tunnel lining and stock cuts. A scene can look right even when a footing is in a joint. |
| Train geometry | [stock](../src/rooms/02/stock.ts), [rolling stock](../src/rooms/02/rolling.ts), [steam running gear](../src/rooms/02/heidi-plan.ts), [wheel sound](../src/core/wheel-sound.ts) | Keep the axles, running gear, lamp direction, seat limits and sounds in step. Check both ends of a reversible unit. |
| Retail and scratch building | [products](../src/rooms/02/products.ts), [materials](../src/rooms/02/materials.ts), [assemblies](../src/rooms/02/assemblies.ts), [bill](../src/core/bill.ts) | A product key identifies a line. A site key identifies one placement. One placement may charge multiple lines. Check retail units and components separately. |
| Mobile, languages and performance | [quality](../src/core/quality.ts), [static shadows](../src/render/shadow-cache.ts), [touch tests](../tools/alpine-touch.mjs), [translations](../src/i18n/alps.json) | Exercise both rooms and the 2D path. Check a moving train at two times of day and revisit a stationary object under different lighting. |

### 一般改動 · Normal changes

```sh
npm run check
npm test
npm run build
npm run verify:alpine
npm run verify
```

Chrome is used with Playwright Core. The two suites run sequentially. Keep `dist/index.html` unchanged during verification. The default output folders are `.work/falkental-qa` and `.work/checks`. To run a subset in a new directory, use `npm run verify:alpine -- .work/spot alpine-check alpine-drive`. For WebKit install the version matching Playwright Core, then run `node tools/mobile.mjs .work/falkental-qa/mobile --alpine` and `node tools/mobile.mjs .work/checks/mobile`. The harness serves the application over loopback. It does not emulate Apple silicon or mobile thermal limits.

### 重新製作模型和照片 · Optional model pipeline

When changing Blender geometry, launch an empty background process from the repository root. The reference builds used Blender 5.3. The player consumes generated assets and needs no Blender installation. The panorama script makes the wall print. The mountain the trains climb is generated by the game.

```sh
blender --background --factory-startup --python-exit-code 1 --python tools/alpine-foundry.py
blender --background --factory-startup --python-exit-code 1 --python tools/alpine-panorama.py -- panorama final
node tools/alpine-supports.mjs
node tools/alpine-roadbed.mjs
node tools/alpine-joints.mjs
```

After a change to the model, routes or placement ledger, keep `npm run dev` running on 5180. From another terminal run the following. Inspect the changes to the generated data and repeat the normal checks on that build.

```sh
npm run alpine:photos
npm run alpine:ledger
npm run alpine:book
npm run alpine:fleet
```

`alpine:photos` photographs the table, the two concealed layers, rolling stock, products, room selector and all journey starts. `alpine:ledger` regenerates the schedules. `alpine:book` produces the A3 atlas and the two sets of bent patterns. `alpine:fleet` builds the offline comparison and two A4 cutout sheets from the same vehicles as the player. It checks the comparison against the placement rules on all four lines. To print a different pose, create a named camera in the room definition so the visitor can also reach it.

### 本機隨行包 · Rebuild the companion

After verifying the compiled player, use Chrome, FFmpeg and FFprobe to make the plates and film. Keep the historical comparison plates in `docs/falkental/images`. They refer to earlier versions of the model. These standard commands update only current views.

```sh
npm run alpine:capture
npm run alpine:plates
npm run alpine:field
npm run alpine:film
```

The 1920 × 1080 master and diagnostic data live in `.work/falkental-qa/film`. The compact film is for the reader. Its chapter table in [film.js](falkental/film.js) also drives the recording. This is an export with evenly stepped browser frames and Web Audio. Performance figures come from the separate real-time runs.

Use a Python environment with PyMuPDF, zxing-cpp, Pillow, XlsxWriter and openpyxl for the document checks. HyperFormula is used only by the independent spreadsheet test. Run `npm install --no-save --package-lock=false hyperformula` in a development copy if it is not already available. The commands below use PowerShell.

```powershell
python tools/alpine-rulers.py .work/falkental-qa/print
python tools/parts-pdfcheck.py --alpine
node tools/order-data.mjs --alpine
python tools/order-sheet.py .work/alpine-order
python tools/order-check.py .work/alpine-order
node tools/order-recalc.mjs .work/alpine-order
Copy-Item -LiteralPath .work/alpine-order/estimate-zh-TW.xlsx,.work/alpine-order/estimate-en.xlsx -Destination docs/falkental
npm run alpine:guide -- --play
npm run alpine:pack
npm run alpine:guide -- --pack
npm run test:arrival
```

Extract `docs/falkental-02.zip` before opening the game. The game, guide, layouts and workbook are usable offline. The `--pack` check compares the ZIP with a fresh build, extracts it to a new directory under `.work/falkental-qa/portable`, starts the standalone game and tests the phone helper on loopback.

The optional phone helper serves only the player on the local network when started explicitly. On a trusted network run `npm run phone -- --alpine` from the project or `node Phone.mjs --alpine` in the extracted folder. Visit `http://127.0.0.1:5183/phone?room=02` on the computer, scan the appropriate QR code with the other device, and stop sharing with Ctrl+C.

### 上線前預演 · Staging both rooms

Use a fresh output directory. `alpine:pages` takes the existing Room 01 materials from `docs/minasegawa-01.zip` and `docs/minasegawa.mp4` or the compressed copy of the latter in `.work/distribution`. It puts the current tested HTML in both local travel packs and stages the Falkental guide. The Room 01 album describes its original 53 entries. The alpine package can be built independently without that archive.

```powershell
npm run alpine:pages -- .work/two-rooms
$env:PORT='5182'
node tools/preview.mjs .work/two-rooms
```

Use a second terminal while the local server is running.

```sh
node tools/pagescheck.mjs http://127.0.0.1:5182/ .work/stage-01
node tools/alpine-guide.mjs http://127.0.0.1:5182/falkental/ .work/stage-02 --play
npm run build:playdrop
npm run test:playdrop
```

The local PlayDrop test supplies its own SDK stub. It covers pause, resume, sound, orientation, room changes and fallback behaviour. For the live host review, listing and publication steps, follow the [release instructions](DEVELOPMENT.md#playdrop).

With both full suites, both mobile runs, the document and film checks, the guide and portable tests, the arrival test and the stub run available in their default folders, `npm run alpine:results` records the [measurements](falkental/verification.json). It checks the HTML digest and omits machine-specific filesystem paths.

## 本機實測 · Local measurements

1.2.0 的一般入口每次都會先選房。Chrome 和 WebKit 各檢查 220 組版面，涵蓋 11 種視窗、十種語言與兩種平台按鈕配置。觸控選房、重新整理、轉向、家中試擺與 2D 備援測試見[驗收清單](TESTING.md)。下方的完整場景數據對應 1.1.0 版。

2026-12-27 在 Windows 的 Chrome 159、GeForce RTX 5070 Ti、ANGLE D3D11 上，以相同的 18,365,043 位元組離線 HTML 重跑兩間房。水瀨川通過 32 組驗證，鷹谷通過 20 組。另有 113 個 Node 測試。在新目錄依鎖定的套件版本重建，兩份離線版相同，兩份 PlayDrop 測試檔也相同。[檢驗資料](falkental/verification.json)記錄執行環境、視窗大小、各項檢查和檔案校驗值。

在鷹谷讓四線同時運轉，以 1440 × 900 畫面完成兩次相同的行車測試。每次四線都跑過完整一圈，各記錄四次交會、九次開門和關門、四次鳴笛及 1,913 次蒸汽排氣。兩次都沒有行車檢查錯誤或 WebGL 錯誤。

| 介面 | 秒 | 畫格 | 平均 fps | 接縫聲 |
| --- | ---: | ---: | ---: | ---: |
| 繁體中文 | 162.052 | 9,147 | 56.44 | 871 |
| English | 162.042 | 9,026 | 55.70 | 871 |

- **移動與光影**　在三處細部做小幅鏡移時，使用前幀資訊把亮度變化的均方根從 3.178、3.365、2.083 降到 1.271、2.207、1.025。這輪的平均幀率是 56.61 與 56.56 fps。另一輪 210 格對照測試中，重用靜態陰影把 45.86 fps 提升到 54.91 fps，95 百分位的每格時間從 35.7 降到 18.6 毫秒。十一組陰影深度比較沒有差異，色彩的單通道最大差 2 階。
- **省電模式**　844 × 390 在這台桌機組好場景用時 10.248 秒，幾何資料約 89.35 MiB。省略視野外物件前後，42 個鏡位的像素一致。這個容量只含量到的幾何陣列，貼圖、畫面緩衝和瀏覽器本身另計。
- **淨空**　地形測試涵蓋 1,054,788 個三角形，另檢查 215,536 個鏡頭位置、119,195 次隧道內襯與 14 種車內場景的 37,978 個取樣。這些樣本未檢出碰撞。A 線走行部的最小數位餘量約 0.565 mm，施工誤差足以讓這個距離消失，試裝時應優先檢查。
- **查料**　兩種語言的估價表各有 113 張照片與 359 個公式。各自用六種庫存條件重算，11,370 筆用料均對上位置表。A5 圖鑑檢查 124 頁、113 個勾選欄、1,099 個內部連結及 114 個圖碼。QR 內容核對並未驗證今日售價或供貨。
- **操作**　鷹谷在 20 種視窗大小、10 種語言下共檢查 1,600 種介面狀態。兩間房各跑過五組觸控設定，涵蓋 Chrome、WebKit 的手機與平板尺寸，以及缺少 WebGL 2 的平面模式。

The two-minute, two-second film uses an evenly stepped 30 fps pass through the browser scene. The game generates its audio. The 3,660-frame recording and 35 full-HD plates are separate from the live performance measurements above. The guide has 19 chapter links, including all 17 journeys. Each chapter was checked in both languages. The portable kit includes the 1280 × 720 stereo edition. The local 1920 × 1080 master stays in `.work/falkental-qa/film/Falkental-1080p.mp4`.

The desktop runs do not establish a sustained frame rate on an actual iPhone or iPad. The phone server check stays on loopback. These measurements cover local runs. Real Wi-Fi, device heat, battery use, real trains and physical wiring still require field tests.
