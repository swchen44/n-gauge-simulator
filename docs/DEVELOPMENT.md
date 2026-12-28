# 開發指南 · Developer guide

[直接遊玩](https://swchen44.github.io/n-gauge-simulator/) · [協作流程](../CONTRIBUTING.md) · [驗收清單](TESTING.md) · [開發計畫](ROADMAP.md)

## 本機啟動 · First run

使用 Node.js 24.22 以上的 24.x 版本和 npm。執行 `npm ci` 後以 `npm run dev` 啟動。原始碼由本機開發伺服器編譯，儲存後重新整理瀏覽器即可。改動 `tools/styles.mjs` 的檔案清單後請重啟伺服器。`npm run build` 產生可直接開啟的 `dist/index.html`。公開版本不需要伺服器程式、資料庫或密鑰。

The root `index.html` is the development shell. Start the dev process and visit [127.0.0.1 on port 5180](http://127.0.0.1:5180/). The renderer requires WebGL 2. A failed context or `?guide` opens the 2D parts browser. The ordinary build bundles all runtime code and data. Only explicit links to suppliers and sources need an internet connection.

## 選房入口 · Room selection

[Entry routing](../src/core/launch.ts) resolves explicit room numbers, journeys, stock, album pages and parts. Shared Room 01 entries remain valid. The [photo menu](../src/ui/rooms.ts) handles ordinary opens without creating a WebGL context. Language and quality alone keep the menu visible. A selection stays in memory so refreshing a plain URL returns to the three photos. The [host](../src/platform/playdrop.ts) receives one ready signal for the menu or the directly requested scene.

Run `node tools/room-covers.mjs` with the dev server on port 5180 to refresh the switcher and entrance images for Rooms 01 and 02. Room 03 uses `node tools/alishan-photos.mjs --cover`. Inspect both aspect ratios and commit the generated JSON with the scene change.

## 第二間模型室 · Room 02

[Falkental](FALKENTAL.md) covers the Swiss room, measurements, history, rendering studies and reproduction commands. Open `/?room=02` on the development server. `/?room=02&guide&space` opens the shared floor planner without WebGL.

- [Entry and lifecycle](../src/main.ts) parks each railway in the current tab on room change. Keep one renderer active. Tear down the previous input handlers, clocks and audio voices before starting the next scene.
- [Room definition](../src/rooms/02/room.ts), [circuits](../src/rooms/02/tracks.ts), [journeys](../src/rooms/02/journeys.ts) and [entry parameters](../src/core/launch.ts) own initial positions and camera selection. Use `path.at(s)` for height, pitch and position. Distances along the plan and lengths of installed rail serve different purposes.
- [Assemblies](../src/rooms/02/assemblies.ts) link sites to components. Bridge plans, stock cuts, templates, markers and the rendered locations must agree. Rebuild the affected generated inputs and check a bidirectional part lookup after changing geometry.
- [Languages](../src/i18n/alps.json) adds the eight translations for the Chinese and English text pairs in the room. The main game supports all ten languages. The illustrated guide, worksheets and cutting lists are bilingual.
- [Room sizing](../src/core/space.ts) uses the whole rectangular blank. [Floor plan](../src/ui/floor.ts) also traces the cut edge. Preserve this distinction in the exported PNG.

## 第三間模型室 · Room 03

[Alishan](ALISHAN.md) connects the Chiayi main line to a model of the sunrise branch. Start at `/?room=03`. Use `/?room=03&stop=shenmu&direction=down&view=window` to test the reverse approach to a switchback.

- [Station data](../src/rooms/03/stops.ts) holds prototype distances, elevations, the platform side and the stories. [Track geometry](../src/rooms/03/tracks.ts) sets the model distance, vertical easements, bridges and tunnel limits. Place the station by distance along its own track section. Use `stationPose` for buildings at a reversing stop.
- [Train movement](../src/core/mountain.ts) stores the active leg independently of the position. Uphill chainage always increases. Wheels can occupy the straight extension beyond the centre mark. Preserve each car’s world position when changing ends. A parked train at Zhushan waits until the passenger asks to descend.
- [Alignment](../src/rooms/03/alignment.ts) accounts for each shared rail once. Rebuild [cuts](../src/rooms/03/schedule.ts), [feeds](../src/rooms/03/wiring.ts) and the 2D snapshot together. Keep feeder joints off bridges and out of tunnels. Inventory IDs and WebP keys must remain stable.
- [Guide](../src/ui/alishan.ts), [walk controls](../src/ui/excursion.ts), [footpaths](../src/rooms/03/walk.ts) and the [sky shader](../src/render/daybreak.ts) share a model-space sunrise direction. Check the view at the platform, stair landing and terrace. Preview lighting must leave the saved room clock untouched. [Walking audio](../src/core/walk-sound.ts) follows the visitor’s motion and surface. Route all sources through the shared player and host volume controls.
- [Translations](../src/i18n/forest.json) follow the shared eight-language order after Traditional Chinese and English. With the local dev server running, `npm run alishan:photos` regenerates the plan and five photo sets. To review just one shot use `node tools/alishan-photos.mjs --preview --stops fenqihu`. Remove `--preview` to update that embedded photo.
- `npm run alishan:guide` builds the two-page Traditional Chinese guide and the opening inventory and track CSVs under `dist/`. The printable overlay uses the same orthographic bounds as the parts guide. Run the command again after station or track edits to check that the labels still clear the line.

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
- **Pages.** All three rooms ship together. After `npm run alishan:pack`, use `npm run pages -- --published-pack .work/site` for a code-only release on a clean clone. It downloads the published Minasegawa and Falkental supplements and the web copy of the Alishan film. All three ZIP files use the current player. The Alishan kit supplies the route PDF and the parts and track CSVs. A local media build also requires the original two-minute film at `dist/Alishan-03.mp4`. Rebuild changed photos, plans, films and workbooks locally and use `npm run alpine:pages -- .work/site` for a full release. See the [rebuild steps](FALKENTAL.md). Both commands require a fresh output directory. Start `node tools/preview.mjs .work/site` for local checks. Inspect the staged tree and publish only that directory at the root of `gh-pages`. Pushing source to `main` leaves the site unchanged.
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

The listing command uses Chrome to photograph all three rooms directly. The last command is a local preview that omits the trailer. For a full release, supply the 96-second lap at `docs/minasegawa.mp4`, the 122-second mountain film at `docs/falkental/falkental.mp4` and the two-minute forest railway film at `dist/Alishan-03.mp4`, all with audio. Install FFmpeg and run `npm run listing:playdrop` without `--stills`. Check both hero crops, all eight game captures and the combined trailer. See [the player guide](../PLAYER.md) for filming. Check [the catalogue](../release/playdrop.json), the image sizes, spelling, release notes and version. The title and slug both stay `n-gauge-simulator`. The platform lists nine languages. Russian is selectable inside the player.

Use the owner's [PlayDrop MCP connection](https://www.playdrop.ai/create/learn/mcp-publishing) only for an authorised release.

1. Check `list_games` and `get_game_version` for the current public version. Keep the same game ID. Assign a new semantic version for changed content.
2. Send a complete private snapshot with `prepare_catalogue_upload`. Use the generated catalogue in `.work/playdrop` and its referenced runtime and listing files. Match `expectedCurrentVersion` to the current public version. Keep temporary links, credentials and receipts out of Git.
3. Finish with `complete_catalogue_upload`. Retry a pending completion using the same request ID. Compare the saved file hashes with the local build, then check the private version. Verify rotation, audio, pause and relaunch.
4. Use `publish_game_version` with the tested version and intended visibility. Check the permanent share link without a signed-in session. An update to Pages does not change the PlayDrop version.
