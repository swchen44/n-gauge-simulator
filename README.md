# n-gauge-simulator

**[直接遊玩 · Play](https://swchen44.github.io/n-gauge-simulator/)　·　[PlayDrop](https://www.playdrop.ai/@swchen/n-gauge-simulator)　·　[走進 383 系 · Board](https://swchen44.github.io/n-gauge-simulator/?ride=383&car=1&aisle)　·　[配件圖鑑 · Parts](https://swchen44.github.io/n-gauge-simulator/?area=F4)　·　[開發計畫 · Roadmap](https://swchen44.github.io/n-gauge-simulator/plan/)**

[![水瀨川站的信濃號與普通車 · Two trains at Minasegawa](docs/photos/station.png)](https://swchen44.github.io/n-gauge-simulator/)

在 5 × 2.5 公尺的 N 規模型桌上，駕駛信濃號穿過日本山城。從車窗看月台，沿走道走到司機室後方。想在家重現場景時，點選朱橋或街屋，就能找到零件品號、各個位置、用量與包裝數。本站是以木曾谷為背景的虛構場景。

A browser-based model railway in a fictional Japanese mountain town. Drive three circuits, switch trains, walk through the cars or follow a part from the layout to a shopping list. The room uses 9 mm track and a 1∶150 scenic scale. Check actual clearances, electrical compatibility, conversions and availability before ordering.

| 開始探索 | Explore |
| --- | --- |
| [十語圖鑑與鳴笛](https://swchen44.github.io/n-gauge-simulator/Album.html#trains/5) | [53 stories, 31 formations and 135 boarding positions](https://swchen44.github.io/n-gauge-simulator/Album.html?lang=en#trains/5) |
| [60 倍夕陽](https://swchen44.github.io/n-gauge-simulator/?settings=clock&time=17:30&flow=60) | [An hour of sunset in one real minute](https://swchen44.github.io/n-gauge-simulator/?lang=en&settings=clock&time=17:30&flow=60) |
| [桌面施工圖與估價表](https://swchen44.github.io/n-gauge-simulator/Album.html#plans) | [Plans, wiring and stock sheets](https://swchen44.github.io/n-gauge-simulator/Album.html?lang=en#plans) |
| [96 秒行車實錄](https://swchen44.github.io/n-gauge-simulator/journey.html) | [Watch a lap, then board](https://swchen44.github.io/n-gauge-simulator/journey.html?lang=en) |
| [中英操作手冊](https://swchen44.github.io/n-gauge-simulator/Guide.html) | [Download the offline travel pack](https://swchen44.github.io/n-gauge-simulator/minasegawa-01.zip) |

手機、平板請橫放。在窗邊點 **360°**，單指轉頭、雙指平移或縮放。電腦按 **V** 到窗邊，**G** 展開移動面板，**W A S D** 走動，**0** 回座。按住 **J** 鳴笛，**L** 和 **I** 分別控制頭尾燈及車內燈。

Use landscape on phones and tablets. The 3D room needs WebGL 2. For an older device, try [Economy](https://swchen44.github.io/n-gauge-simulator/?lang=en&quality=eco&dof=0) or the [2D parts guide](https://swchen44.github.io/n-gauge-simulator/?lang=en&guide). Preferences and stock live in your browser. Export stock before switching devices or hosts.

## 本機開發 · Development

Use Node.js 24.22 or newer in the 24.x line and npm. From a clean checkout run

```sh
git clone https://github.com/swchen44/n-gauge-simulator.git
cd n-gauge-simulator
npm ci
npm run dev
```

Open [localhost on port 5180](http://127.0.0.1:5180/). In a second terminal run

```sh
npm run check
npm test
npm run build
```

Open `dist/index.html` directly. This single file bundles the player, models, sounds and translations. Node.js is for local development and packaging. The public player runs without a backend, an API key or a login.

## 參與開發 · Work together

- [協作指南 · Contributing](CONTRIBUTING.md) covers issue ownership, review and PR checks.
- [程式架構 · Developer guide](docs/DEVELOPMENT.md) maps the rendering loop, data sources, translations and release files.
- [測試 · Verification](docs/TESTING.md) includes reproducible browser checks and device limitations.
- [實體假設 · Physical layout](docs/engineering.md) covers track geometry, rolling stock and access.
- [開發計畫 · Roadmap](docs/ROADMAP.md) lists unassigned work with acceptance checks.

Keep source changes on branches based on `main`. Only public build files belong on `gh-pages`. The model photography references, private design briefs, local settings and developer credentials stay outside both branches.
