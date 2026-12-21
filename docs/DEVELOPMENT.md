# 開發指南 · Developer guide

[直接遊玩](https://swchen44.github.io/n-gauge-simulator/) · [協作流程](../CONTRIBUTING.md) · [驗收清單](TESTING.md) · [開發計畫](ROADMAP.md)

## 本機啟動 · First run

使用 Node.js 24.22 以上的 24.x 版本和 npm。執行 `npm ci` 後以 `npm run dev` 啟動。原始碼由本機開發伺服器編譯，儲存後重新整理瀏覽器即可。改動 `tools/styles.mjs` 的檔案清單後請重啟伺服器。`npm run build` 產生可直接開啟的 `dist/index.html`。公開版本不需要伺服器程式、資料庫或密鑰。

The root `index.html` is the development shell. Start the dev process and visit [127.0.0.1 on port 5180](http://127.0.0.1:5180/). The renderer requires WebGL 2. A failed context or `?guide` opens the 2D parts browser. The ordinary build bundles all runtime code and data. Only explicit links to suppliers and sources need an internet connection.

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
- **Single file.** The public entry is `dist/index.html`. Keep the Three.js and QR code notices embedded. Keep all private design references, OAuth credentials and local export files out of the build.
- **Pages.** `npm run pages` stages a fresh site under `.work/pages` from the game and public travel pack. On a clean clone, `npm run pages -- --published-pack` reads the last public pack for the optional reader and supporting files. It works for code-only changes. Rebuild the pack when its content changes. Inspect the result before publishing only that directory to the root of `gh-pages`. No push to `main` changes production.
- **Release extras.** [Player guide](../PLAYER.md) lists optional PDF, workbook, photography and video prerequisites. The reference library, past developer studies, test recordings and generated binary downloads are separate from the source checkout.
- **PlayDrop.** Keep the permanent game name `n-gauge-simulator`. Use the PlayDrop MCP tools with the owner's session. Check the live version before preparing an update. Test its private snapshot and publish that exact version. Keep connector credentials, temporary uploads and signed URLs outside Git.
