# 驗收清單 · Verification

## 最小重現 · Before a PR

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm run check
npm test
npm run build
```

The build is a single file at `dist/index.html`. For the bilingual project cover, use the Traditional Chinese `home.jpg` from the Chrome entrance test as `docs/photos/rooms.jpg`. Start with a new browser profile or a private window if testing defaults. Avoid clearing someone's saved stock. Record the commit, tested URL or build digest, browser, GPU, viewport, device pixel ratio, quality and reproduction steps.

## 開場選房 · Photo menu

Run `npm run test:entrance` after building. Use `npm run test:entrance -- .work/entry-webkit --webkit` with the Playwright WebKit binary installed. Each run checks 220 combinations of viewport, language and reserved corners. It also tests eight selections, reopening the same address, the floor plan, orientation and fallback with WebGL disabled. Confirm all eight photographs are visible before a room is assembled. Use `npm run test:playdrop` to verify that choosing a room does not signal readiness twice.

## 泰國・美功鐵道市場 · Room 08

Use Node 24 and Chrome. Unset `URL` for the packaged tests.

```sh
npm run check
npm test
npm run maeklong:pack
npm run test:maeklong
npm run maeklong:guide -- --proof
node tools/maeklong-pack.mjs --play
```

- Compare all initial registry positions, material quantities and downloaded cut, profile, feeder and inventory tables against the offline snapshot. Check all 54 folding stalls, 54 carts and six feeder pairs. MK-A-01 and MK-A-09 share one blank. Both canal bridges must be joint free.
- With all awnings held back, sample the 3D geometry against both tracks every 2 mm. Verify each of the three consists in both directions, including a reversal under a folded stall. The 16 km/h zone stays active until the tail clears it. A manually held awning must never reopen into a parked train.
- Test all nine journeys and the room clock override. During the market tracking shot, check both sides of the coupler for 40 frames. The yellow paint should cover the floor and frame without flicker. Try wheel, pan and keyboard pullback during the opening shot. On the phone viewport test a pinch, a translation and two full turns in the saloon. Verify the ferry stays centred in the parts view as it travels.
- Scrub a market walk and return to both original trains. Transfer A → B and B → A. With the destination train removed, confirm that returning is still possible while boarding is unavailable. Change rooms and check the original train positions, sound and camera controls.
- Inspect the two A4 pages in `.work/room08`. Check the 50 mm ruler after printing at actual size. The ZIP test extracts the kit and opens 13 shortcuts with external requests disabled, then tests the local QR helper on loopback.
- On real hardware check mobile rotation, the long translated labels and thermal behaviour. The headless browser tests cover gestures and layout but cannot certify device performance or physical track clearances.

## 北歐・極光雪國鐵道 · Room 07

```sh
node --test test/ofoten.test.mjs
npm run build
npm run test:ofoten
npm run ofoten:guide -- --proof
node tools/ofoten-pack.mjs --play
npm run build:playdrop
npm run test:playdrop
```

Leave `URL` unset to check the local HTML. The PlayDrop test uses the local host simulator. The player, guide, movie and archive can be built independently. See [the Room 07 guide](OFOTEN.md) for the list of shortcuts and estimates.

- 開 `?journey=aurora`，檢查中間車廂駛過雪廊時的光線。到站下車，暫停、拖曳步行進度、到觀景台並重新上車。按結束旅程，核對時鐘、原列車與暫停狀態。
- 用 12、24、36、68 節礦車切換長度，確認車頭保持位置，配件用量隨之改變，最後一節可獨立標示。滿編時確認前後車在 S 彎、橋坡和兩個洞口的淨空。實體牽引和供電仍需試車。
- 在配件圖鑑比較 3D 與 2D 配置圖。檢查 K5 的 400 × 480 mm 範圍、八個饋電位置與三張專用 CSV。第 26 支預切 A-010、B-013。第五房用相同型號，需核對沒有誤讀另一房的軌段。
- 在 `.work/room07/check` 檢查鏡位與行車測試結果。以滑鼠、鍵盤和兩指觸控確認俯視仍能拉遠，乘車時可轉兩圈、平移和縮放。對真機另記錄機型、版本、畫質與發熱情況。
- 確認換房會關閉雪花、重設天空與桌下切面。切換手機方向或宿主暫停後恢復，步行和時鐘應從原處繼續。列印測試要量紙上的校準尺。

## 美國西部・紅岩 · Room 06

```sh
node --test test/mesa.test.mjs
npm run build
npm run test:mesa
npm run mesa:guide -- --proof
node tools/mesa-pack.mjs --play
```

Run with `URL` unset to exercise the offline file. The browser test writes screenshots, the exported bill and a clearance report to `.work/room06/check`. The full setup is documented in [Development](DEVELOPMENT.md).

- 一般入口按 6 進房。停站後觀察第一次自動跟車，在月台、橋上與水塔附近切換兩側。跟車時直接滾輪退後，右鍵平移，按 6 俯視再按減號退遠。切入桌下鏡位後按 1，應恢復站房與地景。
- 17:15 出發。第 7 車穹頂向兩端走，眼高會降低。暫停時時刻與車票進度一起停，正常行車約 147 秒通過蓋洛普。試著更改速度與時間，再結束旅程。用 `?journey=sundown&time=09:23` 檢查手動時鐘。
- 在圖鑑用船長號換下 A 線客車，確認 106-083 清零、高層車為六輛。從 B 線到守車，確認沒有第二列相同貨車。試切換燈光、鳴笛與調速方向。
- 桌下 24-825 共有四條，切換單一、全部、隱藏標記後逐一核對接頭。配件表和離線平面圖的安裝編號要與 3D 相同。對照 1∶20 圖上的 4 個金點和鋪軌表起點。A4 實際大小輸出的校準線應為 50 mm。
- 桌機的瀏覽器觸控模擬涵蓋 568 × 320 與 844 × 390 等尺寸。實機仍應檢查 iOS Safari 橫向安全區、背景切換、聲音、雙指操作、景深和省電畫質。

## 倫敦・鐘庭 · Room 05

```sh
node --test test/bellcourt.test.mjs
npm run build
npm run test:bellcourt
```

The browser test opens `dist/index.html` offline by default. Set `URL` to the dev server for iteration. The test writes a report and rendered views to `.work/room05/check/`. It advances the simulation through the trip and checks taps, drags, wheel input, keystrokes, downloads and room changes. At 844 × 390, it simulates two-finger panning, pinch zoom and two complete turns from a window seat in Chrome. Review the pictures and try the following on a landscape device.

- `npm run bellcourt:pack -- --play` 會解壓縮成另一份遊戲，斷網開啟五個捷徑，再以本機迴路測試手機分享頁的兩個連結和遊戲內容。實機測試請解壓縮後執行 `node Phone.mjs --london`，連上同一個 Wi-Fi 掃碼。
- 從選房畫面進入 05。選 A 按 `F` 跟車，等列車出站後以滾輪拉遠並轉身看總站。進站、出站和脫離跟車時都應看到完整玻璃棚。B 線反方向也要檢查。
- `?room=05&journey=meet` 從 B 線開始，兩個車頭在橋中段交會。點 B 只改郵車的燈與速度，暫停會凍結兩線。「再搭一次」要重新會車。「結束旅程」要恢復原本兩列車的位置、編組和選取狀態。
- 主動掀棚後應看見兩條有車擋的展示軌與 13 輛行李貨車。切回月台，拖曳和滾輪不應被導覽搶回。按 `5` 和 `6` 應能看到全桌並繼續後退。
- 選「搭星潮號」，先看到車頭穿過九孔橋，再看到左窗的伯爵宮大摩天輪和鐘塔。右窗的報時球下降後，倒影穿過星形票孔。暫停應凍結事件，切左窗要收起車票，按「跟隨導覽」能恢復。車門只在車站打開。
- 抵站後沿石階走向行星儀，另走鐘庭廣場和麵包巷。試轉身、縮放、暫停、向後走和回車廂。換房後回到 05，檢查引導狀態、光線、聲音和工具列。結束旅程應復原原編組。
- 列車換成雀橋區間車和子午郵車後，各自確認水櫃機車、分揀郵車的數量。由配件圖鑑切換多個位置和「全部／單一／關閉」標記。以 2D 圖鑑開啟 `SL-300F`、展示軌與桌下配線，檢查裁切表、俯視方向及桌邊距離。
- `test/bellcourt.test.mjs` checks the actual track assemblies, coach coupling pins, all three walking paths, both directions of service and the time ball at 10, 30, 60 and 120 steps per second. The browser test checks a 30 mm wide and 30 mm high clearance envelope along both lines. Compare `under-shed.jpg` and `departed.jpg` with the deliberately opened `lifted.jpg`. Physical kits still require a clearance and electrical check with the intended stock.

## 敘爾特 · Room 04

Build `dist/index.html` first. With Chrome installed, set `URL` to `dist/index.html` or a development URL with a trailing slash. Use separate runs for performance measurements.

```sh
node --test test/sylt.test.mjs
npm run test:sylt
npm run test:sylt-layouts
npm run sylt:pack
```

Check the operating sequence in `.work/room04/play`. The car should drive to the upper deck, turn its front wheels straight, cross and exit on the island. Pause the clock at high water, inspect a wader, then close Parts and verify that the water returns. Check the four rear and front supply anchors, the five numbered map targets and the two service views. Compare the printed scale bar with a 50 mm ruler when printing at actual size.

The `paint` entry in `report.json` compares two views of each sky after a sideways camera move. Matching points on the same painted surface should be closer in colour than matching pixels on the screen. At fixed tide, moving waves should leave the vertical water section steady. Inspect the front edge from a low diagonal angle at both tide limits and check that the exposed banks stay dry.

The layout test covers ten languages, nine landscape sizes and five states. Verify actual touch controls and available memory on a phone or tablet separately. The browser tests also exercise cue changes, sound suspension, restoration of the original stock, a shared renderer, wheel zoom and keyboard pullback.

## 阿里山 · Room 03

After building, use the self-contained file with no external asset server. Set `URL` to the dev server address with its trailing slash to check a source edit before rebuilding.

```sh
node --test test/alishan.test.mjs
npm run test:alishan
npm run test:alishan-camera
npm run test:alishan-layouts
```

The unit suite follows four complete return journeys, probes the track shoulders and covering terrain, checks couplers on both sides of each reversal and reconciles physical rail, joiners, feeds and photo keys. A separate check samples the actual planks, stairs and overhead geometry at 4,050 points along the two walks. The browser check boards at Fenqihu, reaches the sunrise terrace on foot, replays dawn, follows the red cypress trail, changes rooms, reopens shared links and downloads a cut list through the 2D guide. The layout pass checks 22 station cards across ten languages and eight landscape sizes. Inspect screenshots under `.work/alishan/play` and `.work/room03/layouts`.

The camera test waits for automatic tracking at Chiayi. It compares the lens position, direction, aim and field of view before and after mouse wheel input. It checks right-drag, Shift-drag, the keyboard, two-finger gestures, the tunnel exit and both overhead shortcuts. Review the captures in `.work/room03/camera`. Check that the entire deck is visible, that Shift with the arrow keys leaves the throttle alone, and that F resumes tracking.

On hardware, check the long climb, window rotation, dragging and zoom on the terrace, portrait pause, audio interruptions and the return trip. Simulated viewport tests alone cannot establish GPU or memory limits on a real phone. The local host stub in `test:playdrop` covers 1,040 toolbar cases and suspending a walk without advancing its clock.

## 鷹谷 · Room 02

The local preview includes all eight rooms. After the checks above, run the two suites in sequence on an idle GPU.

```sh
npm run verify:alpine
npm run verify
node tools/mobile.mjs .work/mobile-alpine --alpine
node tools/mobile.mjs .work/mobile-minasegawa
```

For a quick check, `npm run verify:alpine -- .work/alpine-smoke alpine-check space` exercises both languages and the floor planner. Choose a fresh folder. Each suite records the SHA-256 digest of the tested HTML. The detailed [Room 02 notes](FALKENTAL.md) explain plate capture, ruler checks and how to build the guide locally.

In the room picker switch 01 → 02 → 01, checking that the clock, per-room trains and language survive. Exercise `?room=02&journey=driver`, `?room=02&journey=allegra` and `?room=02&journey=bernina`. Change direction at rest. Use both side windows, turn through two full revolutions, zoom and walk. Try the full 2D flow with WebGL disabled. On a phone, test the orientation prompt, loss and restoration of focus, touch gestures and menu reach.

## Browser checks

Install Google Chrome locally for the Playwright Core harness. Run the following commands after building. Use a new output directory per run. The first argument after `--` names the output, followed by optional group names.

```sh
npm run verify -- .work/ride walking locales
npm run verify -- .work/track clearances landcheck wirecheck drive
npm run verify -- .work/order-ui atlas areas inventory shopping
npm run verify -- .work/full
```

`.work/full/suite.json` identifies the tested build and records each completed group. A selective run writes `partial.json`. The full suite includes two real-time drives and a one-minute clock comparison. Avoid running GPU benchmarks concurrently or rebuilding mid-run. The test runner stops on a failed assertion.

For emulated touch layouts, run `node node_modules/playwright-core/cli.js install webkit` followed by `npm run mobile -- .work/mobile`. Chrome alone can run `npm run mobile -- .work/mobile chrome fallback`. Preserve the distinction between browser emulation and measurements on real hardware.

## 人工檢查 · Manual checks

| 入口 | 操作與預期結果 |
| --- | --- |
| [列車視角](https://swchen44.github.io/n-gauge-simulator/?ride=383&car=1&aisle) | 轉兩圈、前進到司機室隔窗、放大、回座。換向後車號保持不變。 |
| [圖鑑](https://swchen44.github.io/n-gauge-simulator/?album=CT273) | 聽鳴笛、選窗邊、放入空線。確認已占用的路線拒絕放車。 |
| [配件](https://swchen44.github.io/n-gauge-simulator/?part=20-000) | 開場配置有 94 段直軌，每包 4 段。沒有庫存時應列 24 包。登記一包和兩段零件後應列 22 包。 |
| [2D 版](https://swchen44.github.io/n-gauge-simulator/?guide&area=F4) | 看 F4 商店街，選一項配件並在地圖上找回它。 |
| [日落](https://swchen44.github.io/n-gauge-simulator/?settings=clock&time=17:30&flow=60) | 現實一分鐘後模型室前進一小時。切到背景再回來，確認時間沒有跳過。 |

For every UI change, check Traditional Chinese, English and one long-label locale. Switch language with a specific car or map pin selected. Test an 844 × 390 landscape viewport and a desktop viewport. Inspect control reachability, layout, focus and the browser console.

## 發行檢查 · Release tests

`npm run test:arrival` opens each room twice with animation callbacks withheld. One trial reports the page hidden. The other reports it visible, as an embedded browser sometimes does before its first paint. Check that the canvas has the correct room name from the loading stage onward, the opening scene is drawn once, and the clock and trains stay at their start until animation resumes. The fourteen trials write measurements and screenshots to `.work/arrival`.

For the Alpine comparison, `npm run alpine:fleet` prepares the five formations and the two sets of A4 cutouts. `npm run alpine:guide -- --play` checks both languages, lengths above and below each critical stop, story and ride destinations, and video seeking. After `npm run alpine:pack`, `npm run alpine:guide -- --pack` repeats those checks from a newly extracted copy and verifies the phone helper on loopback.

`npm run build:playdrop` writes the hosted HTML and the `rail-photos` directory. The menu must show eight decoded pictures before any gallery images are requested. The 2D guide must load and decode a full-size map from the same package. Run `npm run test:playdrop` with Chrome to check the first frame, the simulated host's pause and audio policy, the 2D fallback, ten languages and reserved screen space. This local test substitutes a host. Verify the exact private version inside PlayDrop before release.

上架後，請在沒有登入的瀏覽器開啟 [PlayDrop](https://www.playdrop.ai/@swchen/n-gauge-simulator)，分別測試桌機及橫放手機。按下 Play 後，檢查本次發行包含的選房照片。點 01 看 383 系、02 看冰河特快、03 搭阿里山小火車。包含 04 的版本另測「開車上火車」及切換潮汐。包含 05 的版本另測報時、散步與可掀拱棚。06 檢查紅岩穹頂車，07 試搭追光列車、打開圖鑑與平面圖，確認大圖能載入。確認可拉遠看全山、切換正俯視和恢復跟車。各房時鐘預設皆為 60 倍。切換車窗、打開 360°、試用平台的暫停、繼續和靜音。確認平台按鈕沒有遮住車次、設定或語言選單。

For a full offline release, generate the supporting media listed in [the player guide](../PLAYER.md). Run the following after building the game and the album.

```sh
npm run pack
node tools/packcheck.mjs .work/offline
```

The packer checks every archived file and the local links in the four reader pages. The second command opens the extracted copy in a disconnected browser. Confirm `sameGame`, an empty `external` array, a working aisle and the F4 shop selection in `.work/offline/offline.json`. Local phone sharing is tested on loopback only.

After Pages finishes publishing, run `npm run pages:check` against the public site. The check compares the served HTML with the web edition derived from `dist/index.html`, drives the train, changes to Alishan, checks its two overview cameras and tracking, tests the Sylt tide and the Bellcourt roof, boards the Red Mesa sunset train and checks the four extension leads in the 2D guide. In Ofoten it checks the Arctic Train window seat, the Katterat walk and eight feeders in the guide. It also boards through the translated album, checks the plan at phone width, verifies all six Red Mesa and eight Ofoten download links and seeks within the movie. Use `.work/live/check.json` and the accompanying screenshots to diagnose a failure. A stale cached copy is a possible reason for a byte mismatch. Use the public Room 02 URL with `npm run alpine:guide -- https://swchen44.github.io/n-gauge-simulator/falkental/ .work/live-02 --play` to check its links, video chapters, parts, cab and steam train. Repeat from a signed-out browser and switch between rooms.

## Release baseline

The initial standalone player passed 52 Node tests, 32 verification groups and five emulated mobile workflows on Windows. The layout checks covered 20 viewport sizes, ten languages and eight states. A 60.0149-second clock sample advanced the room by 60.0149 model minutes at 60×. Desktop captures used Chrome 159 with a GeForce RTX 3080. These results do not predict battery, heat or frame rate on a phone.

The physical layout remains a digital design. Before building, verify fit, wiring, current draw, availability and access on site. The A3 drawings use assumed room dimensions. Keep any test inventory fictional and remove identifying details from captures before publishing them.
