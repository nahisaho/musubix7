# item11 実サイト拡張・Skill実運用報告

## 範囲・変更

Linux/Node 24.22.1、実サイト開始 `dbebcda92b7696be44cb786d432170da2eca6b9d`、専用branch `item11-commerce`、最終site commit `bc6667e17ecfd0c2e487e3a1f82898489f5e7f9b`。製品開始 `83117de7fe5f6ca43f7253f8cdfefd3da8349507`。製品の四原則変更は #17 と専用commit `3aef9e401898e70b7ba1f5031c7f6cb8afba32b7`、詳細は [item12報告](../item12/report.md)。人間承認を捏造せず各正本にAI承認を記録した。

| 領域 | 正本・主なREQ / TEST | 実装と依存 |
|---|---|---|
| 配送先 | `addresses.md` REQ-ADDR-01〜03 / TEST-ADDR-CRUD・VALIDATION | 所有者別CRUD、型・制御文字検査 |
| 配送 | `delivery.md` REQ-DEL-01〜05 / TEST-DEL-QUOTE・SNAPSHOT・LEGACY・FREE・REMAINING | サーバ見積・注文時snapshot、旧 `{key}` 互換、割引と在庫に依存 |
| クーポン | `coupons.md` REQ-CPN-01〜03 / TEST-CPN-ADMIN・QUOTE・RACE | 管理者限定固定額、日時・条件・上限・整数円。注文と使用回数を同一transaction |
| 取消 | `cancellation.md` REQ-CAN-01〜03 / TEST-CAN-AUTH・RACE・LEGACY | 新注文の商品ID snapshotを使い一度だけ在庫復元。旧注文は閲覧可能だが取消409 |
| 在庫履歴 | `inventory.md` REQ-INV-01〜02 / TEST-INV-AUDIT・SEARCH | checkout・取消・管理変更を監査、管理者検索 |
| 注文検索・UI | `order-search.md` REQ-SEARCH-01〜02 / TEST-SEARCH-ORDERS、Orca UI | 顧客/管理者の状態検索・pagingと上記UI統合 |

正本は `/tmp/work/.sdd/specs/`。旧 `favorites.md`、旧Doneは保持し、整合が必要な `shopping.md` のみ更新。実配送・外部決済・実返金・本番公開は対象外。クーポンの利用数は取消後も戻さない。

`ca674d7` の住所、`cce9189` の六領域統合後、`/tmp/work/artifacts/item11/baseline-done.md` に基準Doneを保存。別task `item11-shipping-1` で標準は割引前小計5000円以上無料、それ未満500円、速達1000円に変更。`item11-shipping-2` で送料無料までの残額を見積に追加。各々spec先行・実assertion Red→同一test Green、その後既存Green基準で閾値を共有する挙動不変Refactor。`7f22ba3` に記録。旧注文snapshotは不変。

## 実施結果

- **最終サイトgate（再利用）**: `/tmp/work/artifacts/item11/final-site-gates.log` の `npm test && npm run typecheck && npm run lint && npm run format:check && npm run build`、21件成功・skip 0、全exit 0、wall 8.61秒。実行前後入力snapshot一致。Skill更新後に `.sdd/verification/item11-integration/manifest.json` のcurrent照合成功、宣言入力は不変。これは再実行ではなく再利用。住所初期gateはevidenceで包んでいない。共有入力変更後の旧個別currentや旧contractはstaleとなり、最終統合結果と混同しない。
- **製品**: item12変更後のNode回帰 `node --test tests/*.test.mjs` は18成功・skip 0、wall 2.41秒。TypeScript `npm --prefix examples/typescript test && npm --prefix examples/typescript run typecheck` は1成功・skip 0、wall 1.30秒。Python `cd examples/python && python3 -m unittest -v test_discount` は1成功、wall 0.05秒。Rust `cargo test --offline --manifest-path examples/rust/Cargo.toml && cargo check --offline --manifest-path examples/rust/Cargo.toml` は1成功・ignored 0、wall 0.07秒。3言語は並列実行。全5 helperと2 testの `node --check` 成功。製品rootにformatter/linter設定はない。ログはこのdirectory、各宣言入力の前後一致とcurrent check成功。先行TypeScript typecheckは `tsc` 不在で失敗し、`npm ci` で復元後に成功した。
- **規模・競合**: 隔離DBに商品10000件・注文1000件を実作成し検索・paging・集計を確認。単独process wall 0.41秒、計測区間66.1ms。最終gate並列実行中の同区間305.5ms。最後の在庫、同一注文キー、取消、クーポン上限は各2並列で確認。限定fixtureであり本番負荷保証ではない。
- **ブラウザ**: Orcaで架空の住所CRUD、管理クーポン作成、見積・購入・取消、状態検索、既存お気に入り、別顧客の住所/注文分離、使用上限エラーを操作。最終コードで5920円→標準送料0円・残額0円、既存注文snapshotの送料500円保持を確認。`/tmp/work/artifacts/item11/` にdesktop/mobile画像。HTML patternのブラウザ正規表現エラーはハイフンをescapeして修正後に確認。観測可能な最後のconsole/errorsは3 tabとも0件。network取得はmain tabで直近17件すべて200、他2 tabは取得範囲0件で、全操作・全期間のnetwork監査ではない。意図したエラーはUI/APIで別途確認。補助の2 profile/tabのみ削除、default tabを保持。
- **保全**: `/tmp/work/artifacts/item11/final-preservation.json`。開始時baseline 201ファイルのうち199一致、変更2件は導入metadataと `shopping.md` の意図した変更。旧metadata private backup hashと旧 `shopping.md` の開始commit blob hashが一致。SQLite backupとの比較で旧7表・全旧行が現DBに残存。架空の新注文・住所・クーポン等は追加済み。DB・認証・private backupは納品しない。

## Skill・性能と限界

contract、tdd、context、evidence、installerを実利用。多対多REQ/TEST・入力binding、assertion Red/Green、既存Green Refactor、関連変更stale拒否と無関係domain成功の再利用を確認。context実stdoutは41561 UTF-8 bytesで上限ちょうど成功、1 byte不足・循環・未知依存は部分contextなしで拒否。history増加前後のdomain currentは各6内容read/57451 bytes、straceで子exec 0・history open 0。これはhelperの内容読取・局所process観測であり物理disk I/O、全開発のGit起動数や意味正しさの保証ではない。全開発のGit回数・合計時間は計測していない。監督申告の直接Git 8起動も個別時間と内部Gitは未観測で別集計。

最新Skillを最初にpreview→apply、#17後も既知baselineに対しpreview（変更3文書のみ）→applyし、Copilot本体とClaude相対link両方をsourceとdiff一致。local edit拒否は専用fixtureとNode回帰で確認。installerは真正性/security boundaryではない。

| 製品finding / Issue | 修正commit | 検証 |
|---|---|---|
| 実運用で再現した製品不具合は未確認、新規bug Issueなし | なし | 合成拒否の成功・既知限界・site固有UI修正を製品bugに数えない |
| 四原則は所有者要求の既存 #17 | `3aef9e401898e70b7ba1f5031c7f6cb8afba32b7` | item12報告の静的Red/Green・回帰・手動シナリオ |

差分は自己レビュー。独立reviewは監督指示により起動していない。更新後Skillの別実Copilot/Claudeセッションは未実施（静的copy検査や以前の実セッションと区別）。macOS/native Windowsは #15 の将来pending、WSL個別検証は今回対象外。新規Issueの捏造、push、merge、releaseは行わない。

## 起動と成果

既存依存がなければsite rootで `npm ci`、`PORT=34051 npm start`。現在の指定keep-open preview `http://127.0.0.1:34051/` はHTTP 200。初回起動はローカルデモDBを作るため既存DBを上書きしない環境で利用する。ソースarchiveと全entry hash、実ログ・画像のmanifestは別途item11専用deliveryに生成し、監督へ絶対pathを通知する。
