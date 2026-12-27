# 一起開發模型鐵道 · Contributing

從[照片選單](https://swchen44.github.io/n-gauge-simulator/)選房，或直接開啟[水瀨川](https://swchen44.github.io/n-gauge-simulator/?room=01)或[鷹谷](https://swchen44.github.io/n-gauge-simulator/?room=02)。測試選單時，選房後重新整理一般入口，確認再次顯示兩張照片。重新整理房間直達連結則會留在指定房間。

回報問題時請附入口網址、房間編號和進入場景的步驟。在 [Issues](https://github.com/swchen44/n-gauge-simulator/issues) 用中文或英文描述問題。先搜尋同一品號、車種或功能，已有討論時請在原串留下重現方式，說明你準備改動的範圍。

## 從小改動開始

1. 從 [開發計畫](docs/ROADMAP.md) 選一個可以獨立驗收的項目。改動多個系統時，先在議題中說明資料流和測試方法。
2. 從最新版 `main` 建立短期分支，例如 `fix/window-resize`。外部貢獻者可先 fork。請勿將開發變更直接推到 `gh-pages`。
3. 依 [開發指南](docs/DEVELOPMENT.md) 找到原始資料與產生器。調整原始資料後才重建快照，保留未修改品項的識別碼。
4. 附上[對應測試](docs/TESTING.md)、瀏覽器、裝置、解析度及進入方式。涉及畫面時，使用同一時刻、鏡位和尺寸提供前後對照。
5. 開 PR 至 `main`，在說明中連結議題並列出尚未實測的條件。讓另一位協作者能依說明重現。請勿附帳號、私鑰、含個資的匯出檔或未授權素材。

## A small, reviewable change

Include the starting URL when reporting a problem. After choosing a room from the [photo menu](https://swchen44.github.io/n-gauge-simulator/), reloading should show both photos again. Reloading a direct link to [Minasegawa](https://swchen44.github.io/n-gauge-simulator/?room=01) or [Falkental](https://swchen44.github.io/n-gauge-simulator/?room=02) should reopen that room.

Use a branch on your fork or on the shared repository if you have write access. Substitute your branch name and remote as needed.

```sh
git switch main
git pull --ff-only
git switch -c fix/window-resize
npm ci
npm run check
npm test
npm run build
```

Start with a failing test or an exact action sequence. Keep related source and generated inputs in the same PR. Review the changed paths with `git diff --stat` and stage only the files you intended to change. Push the topic branch and open a pull request targeting `main`. Keep the branch up to date when someone changes a shared product, translation key or track definition.

| Change | Evidence that helps a reviewer |
| --- | --- |
| Train / carriage | Stock ID, car index, direction, selected side, radius, stopping or passing decision and a window capture |
| Products / quantities | SKU, dated manufacturer source, original units, packaging, an example placement and expected totals |
| 3D / mobile | Before and after at matching size, quality and time, elapsed time, frame statistics and GPU or emulation status |
| Language | Locale and panel, short and long labels, sample CSV row and whether train or part selection survived |
| Save format | Import a previous export, check quantity and units, then round-trip the new format |

The simulator models two fictional layouts. Separate documented specifications from estimates and conversions. Use links to credit reference sources. Submit assets you made or can redistribute, with provenance and applicable notices. Avoid posting private inventory, receipts, browser profiles or credentials in reports.
