# 驗收清單 · Verification

## 最小重現 · Before a PR

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm run check
npm test
npm run build
```

The build is a single file at `dist/index.html`. Start with a new browser profile or a private window if testing defaults. Avoid clearing someone's saved stock. Record the commit, tested URL or build digest, browser, GPU, viewport, device pixel ratio, quality and reproduction steps.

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

## Release baseline

The initial standalone player passed 52 Node tests, 32 verification groups and five emulated mobile workflows on Windows. The layout checks covered 20 viewport sizes, ten languages and eight states. A 60.0149-second clock sample advanced the room by 60.0149 model minutes at 60×. Desktop captures used Chrome 159 with a GeForce RTX 3080. These results do not predict battery, heat or frame rate on a phone.

The physical layout remains a digital design. Before building, verify fit, wiring, current draw, availability and access on site. The A3 drawings use assumed room dimensions. Keep any test inventory fictional and remove identifying details from captures before publishing them.
