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

Run `npm run test:entrance` after building. Use `npm run test:entrance -- .work/entry-webkit --webkit` with the Playwright WebKit binary installed. Each run checks 220 combinations of viewport, language and reserved corners. It also tests three selections, reopening the same address, the floor plan, orientation and fallback with WebGL disabled. Confirm all three photographs are visible before a room is assembled. Use `npm run test:playdrop` to verify that choosing a room does not signal readiness twice.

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

On hardware, check the long climb, window rotation, dragging and zoom on the terrace, portrait pause, audio interruptions and the return trip. Simulated viewport tests alone cannot establish GPU or memory limits on a real phone. The local host stub in `test:playdrop` covers 390 toolbar cases and suspending a walk without advancing its clock.

## 鷹谷 · Room 02

The same build includes all three rooms. After the checks above, run the two suites in sequence on an idle GPU.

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

`npm run test:arrival` opens each room twice with animation callbacks withheld. One trial reports the page hidden. The other reports it visible, as an embedded browser sometimes does before its first paint. Check that the canvas has the correct room name from the loading stage onward, the opening scene is drawn once, and the clock and trains stay at their start until animation resumes. The four trials write measurements and screenshots to `.work/arrival`.

For the Alpine comparison, `npm run alpine:fleet` prepares the five formations and the two sets of A4 cutouts. `npm run alpine:guide -- --play` checks both languages, lengths above and below each critical stop, story and ride destinations, and video seeking. After `npm run alpine:pack`, `npm run alpine:guide -- --pack` repeats those checks from a newly extracted copy and verifies the phone helper on loopback.

`npm run build:playdrop` writes the hosted HTML. Run `npm run test:playdrop` with Chrome to check the first frame, the simulated host's pause and audio policy, the 2D fallback, ten languages and reserved screen space. This local test substitutes a host. Verify the exact private version inside PlayDrop before release.

上架後，請在沒有登入的瀏覽器開啟 [PlayDrop](https://www.playdrop.ai/@swchen/n-gauge-simulator)，分別測試桌機及橫放手機。按下 Play 後，應看到三間模型室的照片。點 01 看 383 系、02 看冰河特快、03 搭阿里山小火車。確認可拉遠看全山、切換正俯視和恢復跟車。三間房的時鐘預設皆為 60 倍。切換車窗、打開 360°、試用平台的暫停、繼續和靜音。確認平台按鈕沒有遮住車次、設定或語言選單。

For a full offline release, generate the supporting media listed in [the player guide](../PLAYER.md). Run the following after building the game and the album.

```sh
npm run pack
node tools/packcheck.mjs .work/offline
```

The packer checks every archived file and the local links in the four reader pages. The second command opens the extracted copy in a disconnected browser. Confirm `sameGame`, an empty `external` array, a working aisle and the F4 shop selection in `.work/offline/offline.json`. Local phone sharing is tested on loopback only.

After Pages finishes publishing, run `npm run pages:check` against the public site. The check compares the served HTML with the local build, drives the train, changes to Alishan, checks its two overview cameras and tracking, boards through the translated album, opens the 2D guide, checks the plan at phone width and seeks within the movie. Use `.work/live/check.json` and the accompanying screenshots to diagnose a failure. A stale cached copy is a possible reason for a byte mismatch. Use the public Room 02 URL with `npm run alpine:guide -- https://swchen44.github.io/n-gauge-simulator/falkental/ .work/live-02 --play` to check its links, video chapters, parts, cab and steam train. Repeat from a signed-out browser and switch between rooms.

## Release baseline

The initial standalone player passed 52 Node tests, 32 verification groups and five emulated mobile workflows on Windows. The layout checks covered 20 viewport sizes, ten languages and eight states. A 60.0149-second clock sample advanced the room by 60.0149 model minutes at 60×. Desktop captures used Chrome 159 with a GeForce RTX 3080. These results do not predict battery, heat or frame rate on a phone.

The physical layout remains a digital design. Before building, verify fit, wiring, current draw, availability and access on site. The A3 drawings use assumed room dimensions. Keep any test inventory fictional and remove identifying details from captures before publishing them.
