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

差分は自己レビューし、監督が許可された唯一の独立read-only reviewerによるsiteレビューを実施した。当初の複数writerでのlock競合指摘は、単一writerの契約範囲の再確認後に撤回された。詳細と単一writer以外の未検証範囲は下記参照。これはitem12の独立レビューではない。更新後Skillの別実Copilot/Claudeセッションは未実施（静的copy検査や以前の実セッションと区別）。macOS/native Windowsは #15 の将来pending、WSL個別検証は今回対象外。新規Issueの捏造、push、merge、releaseは行わない。

## 競合試験の実行境界と独立レビュー

`tests/concurrency.test.ts`、`tests/cancellation.test.ts`、`tests/coupons.test.ts` は、それぞれ独立fixture内の一つの `createApp` / HTTP serverに `Promise.all` で2要求を同時に送る。最後の在庫は200/409と残数0、同じ注文キーは200/200・同一注文・在庫一度減算、同じ注文の取消は200/200・在庫一度復元・取消履歴1件、クーポン上限は200/409をassertした。取消fixtureの別DB接続は旧注文準備後、server開始前に閉じている。

実際のserverは一つの同期 `DatabaseSync` 接続を使い、リクエストbody読取後、`BEGIN IMMEDIATE` からcommitまでawaitせずイベントループ上で直列化する。これは**同時HTTP要求の単一process/single-writer実行**の検証であり、複数process・複数DB writerによるtransaction物理並列、lock待ち/retry、同条件での取消成功は検証していない。SQLite transactionだけで複数writer時の成功応答を保証するとは主張しない。レビューではこの未検証範囲のlock競合を最初に中severityとして指摘、監督の範囲確認後にreviewerは既存single-writer契約内では違反とならないとしてfindingを撤回した。追加retryや複数process機能は実装していない。

## 実開発の観測可能なGit・検証効率

集計範囲は今回native sessionの `events.jsonl` の開始21:26:04から初回納品22:08:34まで（2026-11-26 JST）。`efficiency-observed.json` はそのtool request/eventから作成した内容非公開の時刻・目的・command種別・終了状態だけの一覧で、元ログには機微情報が含まれ得るため納品しない。明示的なshell Gitと納品検証PythonのGit起動を数え、失敗した `&&` の後続を除外した。npm等の内部Git、別process、ログ範囲外と個別Git wall時間は未観測。以下を全開発のGit総数と呼ばない。

| 別々の観測主体 | 明示Git起動 | 内訳・制限 |
|---|---:|---|
| native session | 77（32 shell request内） | diff 25、status 17、rev-parse 8、add 6、commit 6、log 4、ls-files 4、archive 2、ls-tree 2、branch/switch/show各1。Pythonの2 repoループのls-tree/rev-parse各2を含む |
| 監督 | 11 | 開始/途中/最終の状態・HEAD・保全対象確認。個別時間と内部Git未測定 |
| 許可された独立reviewer | 13 | status 4、diff 9。再確認時の追加Git 0、時間未測定 |

開始時の監督とnativeによる状態確認は目的が重複しうる。nativeは同一HEADの最終レビューで `diff --stat` を近接2回取得し、archive境界で `ls-files` を4回に分けており、一括取得して共有する余地があった。statusの全17回を重複とは断定できない。2回のcommit前 `diff --check` は保存したrawログの末尾空白/EOF空行により失敗し、対象artifactを除外して再確認したための反復で、失敗を消していない。

native test・syntax・関連依存復元のshell requestは43件（複数commandを含むrequestを1件と数え、結果記録に書かれたcommand文字列は実行に数えない）。別に、明示的なhelper CLI式を含むshell requestは54件: evidence 41、installer 7、contract 4、context 3、tdd 2（1 requestに複数helperを含むため重複）。これはrequest出現数であり、loop・短絡・子process内のhelperを解決した実起動総数ではない。snapshot/recordは検証の準備・記録で、native test実行そのものとは区別する。一覧のtool intervalは起動からtool応答までで、shell overheadを含みprocess wallではない。並行実行の時間は合算しない。

| 対象・実行command | 観測回数と反復理由 | 時間・結果 |
|---|---|---|
| site全体 `npm test` + typecheck/lint/format:check/build | 4回: 住所後、六領域統合後、UI/test修正でstaleとなった基準の再実行、継続変更後の最終gate。各5 commandが各4回 | 最初はtool interval 5.591秒。後3回のprocess wallは6.82、6.45、8.61秒、全成功。Skill導入後は再実行せずcurrent照合で再利用 |
| 住所・配送・クーポン・取消・注文検索の各焦点 `node --test` | それぞれRed 1回→同じtest Green 1回。クーポンは条件追加後さらに1回、5機能をまとめた関連回帰1回 | Redは実assertion失敗、Green成功。runner durationは各約362〜464ms、5機能まとめたtool interval 1.124秒 |
| 送料無料閾値・残額の各焦点 `node --test` | 各Red 1回→同じtest Green 1回 | runner duration各約412〜427ms。各変更で関連stale拒否、非影響domain current再利用 |
| 送料Refactorの4 test file同時実行 | 既存Green基準1回→変更後1回、人工Redなし | runner duration 766.72→888.33ms、各5件成功 |
| 単独domain、競合、scale | domain 2回（独立結果とhistory増加前後のI/O測定）、競合1回、scale 1回。全体gate内での再実行は上記4回に含む | domain runner 112.87/110.02ms。scale単独process wall 0.41秒、計測区間66.1ms。競合は上記single-writer境界 |
| site追加typecheck/lint、UI syntax | typecheck追加3回、lint追加2回、UI `node --check` 1回。共有実装/UI/競合test変更後の対象確認 | 各tool intervalはJSON参照。全体gate内4回とは別 |
| 製品Node | 旧helper suite 1回、item12焦点Red/Green各1回、新Node全回帰2回。先行回帰はincomplete記録を置いた正式gateではなかったため、記録して再実行 | item12焦点process wall 0.19/0.27秒、最終Node回帰2.41秒、18成功・skip 0 |
| 製品TS/Python/Rust | TS test 2回、typecheck 3回（初回 `tsc` 不在失敗→`npm ci` 後再実行→最終確認）。Python test 2回、Rust test/check各2回。初回と最終を区別 | 最終3言語のprocess wallはTS 1.30秒、Python 0.05秒、Rust 0.07秒。3言語は並列であり合算しない |
| 製品syntax | 当初helper 5本、item12後helper 5本とtest 2本に `node --check` | 最終分は7本成功。Node回帰とは別 |

今回観測した遅い単位は単独小testではなくsite全体gate（最大8.61秒）と、各対象テストを束ねたNode回帰（2.41秒）。ただし個別コマンドwallやGit wallの欠落、並列処理、異なる測定区間があるため、全体時間やディスクI/Oの原因を定量的に断定できない。通常currentの局所straceでGit子process 0・history open 0だったことは、開発全体Git 0を意味しない。

## 起動と成果

既存依存がなければsite rootで `npm ci`、`PORT=34051 npm start`。現在の指定keep-open preview `http://127.0.0.1:34051/` はHTTP 200。初回起動はローカルデモDBを作るため既存DBを上書きしない環境で利用する。ソースarchiveと全entry hash、実ログ・画像のmanifestは別途item11専用deliveryに生成し、監督へ絶対pathを通知する。
