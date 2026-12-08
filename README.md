# MARICOLOR（マリコロール）公式サイト & 制作ポータル

オリジナルキャラクターIP『マリコロール（MARICOLOR）』の一般公開サイトと制作メンバー向け開発ポータルのWebソースコード一式です。

## ディレクトリ構成
- `/` : 一般公開サイト（トップページ）
- `/news/` : お知らせ一覧
- `/characters/` : 5人のキャラクター詳細
- `/contents/` : 動画・ゲーム・LINEスタンプ・交換日記
- `/guideline/` : 二次創作・ファンアートガイドライン
- `/dev/` : 制作メンバー向けダッシュボード（`noindex`設定済み）
- `/assets/data/` : コンテンツ追加・更新用のJSONデータ群
- `/games/sample-game/` : ブラウザミニゲーム第1弾

## コンテンツの追加・画像差し替え方法
1. **立ち絵イラストの差し替え**：`assets/images/characters/` に透過PNG画像を配置し、`assets/data/characters.json`（および `site-data.js`）の `image` パスを変更します。
2. **お知らせ・動画・グッズの追加**：`assets/data/news.json` や `assets/data/contents.json`（および `site-data.js`）に1ブロック追加すると自動で一覧に反映されます。
