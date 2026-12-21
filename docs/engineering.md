# 01　從一段軌道到整張桌

**[兩頁 A3 尺寸圖](https://swchen44.github.io/n-gauge-simulator/layout-A3.pdf)　·　[路線及逐段編號](track-plan.svg)　·　[桌下與檢修](access.svg)　·　[English](#english)**

所有長度以模型毫米計。圖中實線、車行路徑、位置編號及採購數從[同一份線路](../src/rooms/01/tracks.ts)展開。數位檢核可以先找到干涉，實品的公差、軌面接縫和手作偏差則要另測。最值得先試裝的是**島式月台邊、曲線架線柱、橋門和洞口**。

## 先定桌，再看得到多遠

- 外框 5,000 × 2,500，12.5 m²。原點在桌中心本線軌頂，X 正向往山洞，Z 正向往站前長邊的觀察者，Y 向上。桌沿 X ±2,500、Z ±1,250。A、B 軌頂離地 1,000，C 為 1,076。桌面、河岸、洞口與房間是同一座標系。
- 假設淨室 6,100 × 3,600、高 2,820，21.96 m²，模型置中。四邊名義通道各 550，+Z 長邊拉門 X = −2,020、寬 850。現場要複量淨開口、轉身、運料及維修空間。550 對兩人錯身很窄。門、窗、既有燈具及地板承載都是待查條件。
- 1:150，1.70 m 人偶約 11.33，20 m 車體約 133.33。兩軌內緣相距 9，軌頭寬約 0.55、鋼軌高約 2.03 為造型估值。客座展品保留自己的比例與連結間距，見[逐車清冊](stock.csv)。山徑旁的木曾林鐵紀念台採 762 ÷ 150 = 5.08，僅供看展。
- 三條環線皆為 **0%**。河面 Y = −91，與低橋、高橋的軌頂相差 91、167。從山線看下來的落差來自獨立路基與切下去的河床。沒有跨層接軌，也沒有藏在山裡的陡坡。

### 留手伸得進去的地方

| 窗口 | 中心 X、Z | 名義切口 | 扣除四邊各 20.5 承唇後 |
|---|---|---|---|
| 西 | −1,031、22 | 500 × 554 | 459 × 513 |
| 中 | 0、−17 | 550 × 580 | 509 × 539 |
| 東 | 1,388、−112 | 541 × 553 | 500 × 512 |

18 厚板的檢修片每邊留 1.8，桌下支架與理線避開孔位。上方地形須沿窗邊另分塊，樹、線和跨縫景物用可分離底座。遊戲可移開東端兩片山蓋，A/B 共蓋 X 約 2,166.08 至 2,495，C 蓋約 1,873.68 至 2,155.68，中間約 10.4。中央三個開口可從桌下看，遊戲沒有機械模擬逐塊拆裝。先用紙板樣板確認人能進出、伸手能拿起脫軌車，才決定橫梁與分模。木作、扣件、地基與承重另請木工確認。

## 逐段閉合與岔線

| 線 | 中心線長 | 最小半徑 | 路徑段／新增實件 | 藏軌 | 水平月台 |
|---|---:|---:|---:|---:|---:|
| A 外環 | 12,313.894 | 381 | 60／60 | 554 | 992 |
| As 站前側線 | 1,925.944 | 718 | 9／8 | 0 | — |
| B 內環 | 11,899.203 | 315 | 72／72 | 554 | 992 |
| Bs 田間留置線 | 1,429.944 | 718 | 7／6 | 0 | — |
| C 山線 | 9,915.203 | 315 | 43／43 | 375 | 372 |

1. 直線依 248、186、124、62 排列。A 每一角是三段 R381 × 30°，兩處切線各夾 186 直軌。B 把每一段弧換成兩段 R315 × 15°，同一位置的兩段直軌仍為 186。站前兩軌 Z = 1,007.0807、941.0807，全線平行間距 66。C 前直線 Z = 460，兩個對角各用兩段 R315 × 45° 中夾 248，另外兩角各兩段 R315 × 45°。
2. 對每件沿切線走直線長或沿圓心走指定角度，上一件的終點、方位就是下一件的起點、方位。三圈末端到第一接點的平面差分別為 1.66、2.17、0.254 × 10⁻¹² mm，角度誤差至多 1.78 × 10⁻¹⁵ rad。這只反映浮點運算。圖形沒有用拉長末段來封口。
3. [KATO 20-202 左開 6 號](https://unitrack.katomodels.com/products/line_single/branch_cross)用在 A-014、B-039，各從 X = 1,240 向 −X 入岔，直向 186。分岔 R718 × 15° 接 20-150 反彎，前進 2 × 718 × sin 15°，平移 2 × 718 × (1 − cos 15°) = 48.9305。As 後接 1,488 直線，Bs 接 992，末端各有一件 [20-046](https://unitrack.katomodels.com/products/line_single/car_stop)。62 為軌長，車擋另留約 33。端點 X、Z 各為 (−681.664, 1,056.011)、(−185.664, −892.150)。
4. 每個道岔在直、側兩條路徑都存在，岔向列的實物數為 0。共 191 筆路徑、189 件軌道含橋。平交道用兩件 20-026，各占 124。隱藏段也照常計數。可對照[各件首尾座標](track-pieces.csv)及[統計](audit.json)。

### 從車長選月台

[島式月台](https://www.katomodels.com/product/n/platform)設在 Z = 974.081，寬暫取 42。23-171、23-172 各一及 23-173 兩節，4 × 248 = 992，兩座 23-174 端部不列入。06-16 資料裡的 20-120 按[曲線軌](https://unitrack.katomodels.com/products/line_single/curve_line)處理，僅用在山線。B 的站舍側另有 1,116 平坦段，以 [23-241 本體和延伸段](https://unitrack.katomodels.com/products/station_yard/local_station_home)排成，仍以共用島台的 992 排停站。杉峠 3 × 124 = 372，兩端 23-135 只作坡道。

- 停靠要比全列長多 12，頭尾各 6。A、B 各可停 24 組，E500、E1000、923、EMU700、EMU900、EMU100、EMU3000 只能通過。C 可停 6 組，其餘 25 組通過。可以在圖鑑查看放車位置、朝向及限制。[判定明細](evidence/margins.json)
- [10-1781 的六輛 383 系](https://www.ngauge.jp/wp-content/uploads/2023/06/10-1781_383kei.pdf#page=3)全長 864，水瀨川停妥後每端餘 64。山線只通過。[10-1928 的兩輛 313 系](https://www.katomodels.com/product/n/313_3000kei_slm)暫按 270，杉峠每端餘 51。兩者公開最小半徑皆為 249。最長的 EMU3000 模型預留約 1,680，屬車距估算。
- 每圈及附屬側線共用一列車的占用權。側線長度扣 102 作安全空間，A 可容 1,823.944，B 可容 1,327.944。B 拒絕 EMU900、EMU100、EMU3000。模擬巡航在軌端前 55 停妥換向，倒出後整列離開才釋放。實際煞停距離與電氣隔離須另做。

## 曲線、鋼橋、隧道的試算

[橋梁規格](https://unitrack.katomodels.com/products/line_single/iron_bridge)　·　[車體掃掠](evidence/sweep.json)　·　[平面最短距離](evidence/margins.json)　·　[架線紀錄](evidence/wire.json)

C-040 使用獨立 20-430 朱色單線 248，X 約 −2,014.681，Z 從 −227 到 21。前後各 124 直線。下面 A-053／054 和 B-062／063 分別在 X 約 −2,371.081、−2,305.081，各兩段 124 的 20-461。橋台和中墩有自己的定位。洞門按 [GREENMAX 2116](https://www.greenmax.co.jp/gm-product/2116.html)公開高度 50 畫，淨寬暫估 35.6。共六孔，內襯另裁。實際洞門下端、路基、橋台卡扣、接頭及架線隔離待試拼。

| 位置 | A | B | C |
|---|---:|---:|---:|
| 月台旁最小模型餘裕 | 0.877 | 0.877 | 1.377 |
| 洞口一／二 | 4.659／4.850 | 4.442／4.732 | 2.353／3.000 |
| 383 車殼內偏／外擺 | 3.004／3.643 | 3.640／4.397 | 3.640／4.397 |
| 313 車殼內偏／外擺 | 2.787／2.707 | 3.377／3.269 | 3.377／3.269 |

上表內偏、外擺相對直線位置。各車以兩轉向架樞軸決定車體弦位，輪對貼軌。383 依兩架方向差乘 0.121，繞離軌 7.34 的縱軸內傾，上限 2.15°。定半徑 R381、315、718 約為 1.74°、2.11°、0.92°，集電舟維持水平。這是[模型傾斜特性](https://www.katomodels.com/product/n/383kei)的視覺近似，角度未經實車量測。

- 每 1 mm 取樣，包含接點。平面初篩把最寬車、樞軸弦差和每車 0.5 追加量包在圓內，再從中心距扣去兩個半徑及合計 1 的取樣餘量。A/B 保守餘裕 21.75。Bs/C 平面最近 50.789，扣後仍餘 10.86，兩者另有 76 高差。外環軌心到桌沿最少 128.919，扣後餘 107.78。這組值是故意放大的包絡結果。
- 另依軌上高度 0.35、5.85、24.87、27.85、34.08 分成四層，以實際行走姿態掃過鄰近固定幾何。納入傾斜與取樣補償。檢測 465,012 個候選三角形，五條路徑均無重疊或超出桌沿。As、Bs 最小餘裕 1.973、2.418。低橋最少約 4.55。朱橋兩半各為 3.525、3.552，前後 124 進出段各為 5.210、5.254。光暈、裝飾薄面與動件行程另看，這項測試不能替代實體試車。
- 長車曾掃到彎外側架線柱。把緊彎和切點前後 72 內的柱腳從常見 17.36 移到 19.64 至 21.54，延長腕臂，接觸線維持路徑。以無導電的 Ø0.117 線作景，軌上 35.17，與上包絡 34.08 名義差 1.03。19 種集電配置按雙向每 1 掃過，對半寬 4.28 的集電舟，最小側餘 1.91。實際受電弓先降弓試通過，量完套件最高點再決定架線高度。

## 桌下的三組調速器

[配線及跨孔位置](access.svg)　·　[八條走線長度](cables.csv)　·　[規格與查核連結](products.csv)

三圈各自一台 KATO 22-018BK SX（PWM、額定 1.2 A）和一台 22-082（輸出 13.5 V、2.2 A）。托盤中心 X = 453、Y = −357、Z = 1,120，589 × 243，控制器中心 X 為 273、447、621。預留 24-840BK 兩個道岔開關。每圈 24-833 分兩支，以相同極性接到兩個 24-818 供電接頭。接頭取代原有接頭，保留直軌長度。

延長條數 = 向上取整〔(桌下規劃路徑 × 1.10 − 可用原引線) ÷ 900〕，負值取零。牽引引線計 900，道岔原引線暫不抵扣。A 兩處牽引 1 + 5、B 為 1 + 5、C 為 2 + 3，共 17 條 24-825。兩個道岔另用 2 + 4 條 24-841。最緊的是 C 第一支，多約 12.7，安裝前實拉確認。線長依理線槽轉折累加。

這是低壓配置草圖。須實測各編組含室內燈的起動電流、壓降、轉轍供電極性及走行品質，按當地電源及原廠銘牌選用電源。遊戲的號誌、道岔鎖定、鳴笛與個別燈控用程式實現。真車獨立燈控、照明電源、音效、感測器、解碼器與市電工程沒有列作已完成的電路。

## 如何從場景核回盒數

[繁中表](parts-zh-TW.csv)　·　[English bill](parts-en.csv)　·　[逐件位置與材料分攤](placements.csv)　·　[供貨考證](products.csv)

開場 7,584 個位置，8,004 筆物料分攤，匯出 81 列 × 22 欄。每個位置可以分到本體與幾種加工材料。相同包裝先合併，再按包內各款數量分別算所需盒數、取其中最大值，最後列各款餘量。隨附小件已抵用。開場固定欄合計 550 包，列車相關欄 12 包，供估料用，沒有價格或採購承諾。

- 20-000 需要 94，四根一包，買 24 包餘 2。23-133 兩站加起來 9，兩節一包，5 包餘 1。MP04-63 各款販賣機用了 6，整組餘最小款 1。MJN007 的 144 叢按 12 組 × 3 色 × (1 大 + 3 小)。
- 24-205 坐姿人偶固定 18、383 車內 30、313 車內 12，共 60，六入 10 包。若清空兩列，站內 3 包仍在。兩組列車本體 10-1781、10-1928 各一，室內燈 11-212 六入一盒、11-211 單入兩盒。換車會重新核對相關包裝。
- 109 筆商品和材料，查核當時 85 有下單選項、16 有列品紀錄、6 在所列通路缺貨、1 訂作、1 既有環境。木板和房間用內部識別鍵供追蹤，未填造廠牌品號。通路、地區、查核日與改造說明分欄。海外車另有代用底盤、漆裝和自製車體，詳見[車史與差異](https://swchen44.github.io/n-gauge-simulator/catalogue.html)。

### 依方格清點

由面向車站的左後角起算，X 軸向右，Z 軸朝車站，每 500 mm 一格。分界線上的點歸右格或前格，最外緣歸邊格。每一筆固定用料只跟著一個安裝參考點。長軌、接線或跨格屋頂仍有可能延伸到鄰格。地表、桌板等長邊達 4,000 mm 的物件合併在「整區計量」。車上燈組、坐姿人偶及車輛本身跟著編組計算。

F4 桌面共有 29 個品項。20-000 本格兩段，待購欄按全桌 94 段算。7 處路面已併入其他位置的面積。區域 CSV 中的 0 表示這個位置不再扣料。分區有助於核對各格的用量，待購欄不可跨區相加。

### 從庫存扣到待購數

整桌材料表固定記錄設計量。個人清單另外扣除整包及可抵用的散件。以整包數 P、同款散件 S、每包該款件數 K、使用數 U 表示，每款缺口為 max(0, U − P × K − S)。各自除以 K 後向上取整，混合包取各款中最大的包數。端部方向以面向車站時的左右為準。

| 材料與庫存 | 使用量 | 還要買 |
|---|---|---|
| 20-000，完整 1 包，另有 2 段 | 94 段 | 22 包，剛好用完 |
| 23-058-1，長支臂 3 根、短支臂 2 根 | 長 45、短 44 | 每款差 42 根，每包各 6 根，共 7 包 |
| 23-135，左端 2 件、右端 0 件 | 杉峠站左右各一 | 仍需 1 包，剩 2 個左端 |

成套車輛、混合色料和需裁切的板材另核對可用規格。克數和毫升數可輸入小數點後三位。定位點相對左後角的距離分別為 X + 2,500 與 Z + 1,250 mm。地表範例是參考鏡位，整區位置檔仍只列一筆計量。

### 造景用量的假設

| 材料 | 估法與施工次序 | 開場預留 |
|---|---|---|
| 18 mm 夾板 | 台板、梁、腿、護板展開加 15%。先作檢修口、抽盤與理線。切料排版另算 | 32.4763 m²，1,220 × 2,440 共 11 張 |
| IB 50 mm 板 | Y = −135 起分層算體積再加 10%，分塊疊合，刻出山谷和可拆接縫 | 2.93857 m³，910 × 1,820 每包 2 張，18 包 |
| 24-502、24-503 | 網格投影加 12%。一般底面 600 g/m²，岩面和洞蓋另加 1,150 g/m²。薄披、刻節理、刷明面和苔 | 13.4604 m²，17 張。10,330 g，12 包 |
| 00200088、C1211 | 石灘面積乘厚 1.75，步道和小廣場乘 0.6。河床封底分色後薄澆 2，十塊田面乘 0.471 | 礫石約 330 mL、水景約 278 mL，各 1 包裝 |
| 24-039、24-391、24-383 | 明線每米 13.75 g，步道另 10.9 g/m。每克道碴暫抓 0.32 mL 膠，地表 70 mL/m²。先清輪緣槽與尖軌，再滴膠 | 521.34 g、166.83 mL、942.23 mL，分別 3、1、4 包裝 |
| 70124、70123、70126 | 擋牆、橋台、洞襯、排水溝按展開面積。店舖、農舍、燈柱與車殼另裁白板，窗與溫室用透明板 | 0.69138、0.14674、0.05407 m²，依包裝 4、1、1 包 |
| SUNLINE 4968813548989 | 接觸線、承力索與街道配線逐跨加總，再留 15% 給吊線及接頭。含釣客細線 | 108.75 m，50 m 三卷 |

用量以表中未捨入數計包。黏著、吸收、切邊與碎料對結果很敏感，尤其 24-383 只比四瓶總容量少約 1.8 mL。先做一段直線、一段 R315 與一小塊河床樣品，量實耗再追加。基本工具、漆、施工固定件及既有環境需另盤點。

## English

The [two-page A3 drawing](https://swchen44.github.io/n-gauge-simulator/layout-A3.pdf) uses model millimetres, a 5,000 × 2,500 table and an assumed 6,100 × 3,600 room. X points towards the tunnels, positive Z towards the station aisle. Main rail level is 1,000 above the floor. The river is 91 below the mains. C is 76 above them. All three circuits are level. Check the 550 aisles, sliding door, hatch openings, removable terrain and table support on site.

The [section ledger](track-pieces.csv) counts 189 physical sections, including hidden track. Each #6 turnout occurs twice in the path data and once in the bill. A and B have 992 of usable platform and C has 372. Allow 6 at each end. Longer trains pass through. Each circuit and its spur share one train. The 383 and 313 have published R249 minima. The table uses R381 and R315, with R718 for sidings.

The [sweep](evidence/sweep.json) samples at 1 mm with conservative height bands. The smallest model margin is about 0.88 beside the island platform. Check real platform lips, couplers, mast arms, pantographs, both red bridge approaches and portals with the longest and widest stock before fixing track. The three independent DC districts and [cable estimates](cables.csv) need physical load and polarity checks. Individual lights, horns and interlocking are simulated.

The [opening bill](parts-en.csv) includes pack contents, leftovers, dated sources, regional availability and workshop assumptions. A channel may sell out at any time. Verify timber yield, adhesives and terrain on a sample. No physical trial or electrical sign-off has been performed.

The map uses 500 mm squares, measured rightwards and towards the station from the far left corner. A long item is assigned to the square containing its reference point. Items spanning at least 4,000 mm on one axis are counted in Layout-wide. The area CSV excludes moving vehicles and their fittings. A zero indicates a site charged elsewhere. F4 uses two 20-000 straights, while the order column accounts for all 94 across the room. Never sum order columns across squares.

To deduct stock, count unopened packs first and then usable loose quantities by component. Divide each remaining quantity by the number of matching pieces per pack and round up. The largest component result determines the order. For 23-135, a spare left ramp cannot cover a missing right ramp. The five large-area finishes each have three preview shots, with one measured surface per finish.
