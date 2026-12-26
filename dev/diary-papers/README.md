# 交換日記の紙面デザイン候補（キャラクターなし）

平成レトロ（平成女児風）・放課後文房具・手描き落書き・大人かわいい・シンプルの5案。それぞれ2〜6人用。アプリにはまだ組み込んでいない。

- `index.html` : 5案を切り替えて見比べるページ
- `papers/paper-<テーマ>-<人数>.png` : 台紙（1346×1168、既存の台紙と同じ大きさ）
- `papers/preview-<テーマ>-<人数>.jpg` : 架空の記入例を入れた見本
- `papers/layout-<人数>.json` : 欄の座標。5案で共通。既存の `layout-*.json` と同じ書式の `slots` と `moodCenters`
- `papers.js` : 絵柄、`layout.js` : 欄の配置

作り直すときは `npm install` のあと `npm run build`（別途 Playwright が必要）。欄に入らない記入例があるとエラーになる。

見出しの書体は Fontsource の Mochiy Pop One、Kiwi Maru、Hachi Maru Pop、Kaisei Decol、Zen Maru Gothic（いずれも SIL Open Font License）。
