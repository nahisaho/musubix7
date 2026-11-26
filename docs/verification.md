# 検証と実測

正本: [initial-harness](../.sdd/specs/initial-harness.md)。すべて Linux native、2026-11-26、Node 24.22.1、npm 11.19.1、Python 3.14.4、Rust/Cargo 1.99.0。macOS、Windows、WSL、Claude 実セッションは未実施。

## TDD の実行記録

| 対象 | Red（同じ assertion の実測） | Green |
|---|---|---|
| evidence | `node --test tests/evidence.test.mjs`: 1件失敗、`true !== false`。コンパイル可能な stub を使用 | 同コマンド: 1件成功。その後 `filter(...).at(-1)` を `findLast` に Refactor し対象テスト成功 |
| TypeScript | `cd examples/typescript && node --test discount.test.mjs`: 1件失敗、`0 !== 10` | `npm test`: 1件成功、`npm run typecheck`: 成功 |
| Python | `cd examples/python && python3 -m unittest -v test_discount`: 1件失敗、`0 != 10` | 同コマンド: 1件成功 |
| Rust | `cd examples/rust && cargo test --offline`: 1件失敗、`left: 0, right: 10` | 同コマンド: 1件成功、無視0。`cargo check --offline` 成功 |

3例とも受入条件は「100以上なら10、それ以外なら0」、反例は100で0を返すこと。stub は既存挙動の characterization ではなく未実装の新規機能。Green のテストは Red 時の期待値と同一。

その後追加した CLI 回帰は、テストの正規表現誤記により 8件中1件が失敗した。`\nstest` の余分な `s` を修正して同じ結合コマンドで8件成功。これは製品ロジックの Red ではなく、テスト誤記の修正として扱う。

## 影響範囲と完了拒否

`tests/evidence.test.mjs` は有効な結果を受理し、missing、failed、skipped、未実施、stale、ファイル欠落・ルート外を拒否する。独立した無関係ファイルの変更は再利用を許し、実装や共通設定の変更は stale にする。別チェックの成功は直近失敗を消さず、同じチェックの新しい成功だけが解決する。対象入力・必須チェックの選定、環境、実行事実の確認は手動であり、helper は自動的に依存を発見しない。

## 全体 gate

対象は README の「検証の再現」にある Node 8テストと構文検査、TypeScript 1テストと型検査、Python 1テスト、Rust 1テストと check。各チェックは別責務で、lint/format は本リポジトリでは未設定。`npm ci` は依存復元であり検査ではない。手順・メタデータ、ローカル参照、Claude 用コピーと helper の起動をテストし、`copilot skill list --json` で Copilot の project skill 発見を確認した。意味的な仕様整合、対象チェックの網羅と差分は AI がレビューする。

最終統合の実行は下記 staged-final。すべて exit 0、Node 8件、TypeScript 1件、Python 1件、Rust 1件成功、skip/ignored 0。Rust の doc-test は対象0件で、unit test を置き換えていない。`node --check`、TypeScript 型検査、`cargo check` も成功。README と本記録は後から結果を追記した文書であり、チェック対象の実装は変更していない。

さらに TypeScript のロックファイルから `cd examples/typescript && npm ci --ignore-scripts --no-audit --no-fund && npm test && npm run typecheck` を実行し、復元後も1件成功・skip 0、型検査成功を確認した。

## 毎回 full と staged の同一環境比較

代表変更は実際に Refactor した evidence helper。比較中は同一の現在入力を固定し、実行結果の再利用ではなく各コマンドを実行した。Linux native、上記バージョン、`npm install` 済み・Cargo build 済み、OS ファイルキャッシュも温まった **warm** 状態で直列実行。cold は未測定。依存導入時間を含まず、測定は Python `time.perf_counter()` によるプロセス起動から終了までの wall time。負荷や環境で変動する。旧版との比較ではなく旧版の遅さの原因も未測定。

| 手法・段階 | コマンドと対象数 | elapsed |
|---|---|---:|
| 毎回 full ×3 | 各回 `node --test tests/evidence.test.mjs tests/skills.test.mjs`（8）、`node --check .github/skills/sdd-tdd/scripts/evidence.mjs`、`cd examples/typescript && npm test`（1）と `npm run typecheck`、`cd examples/python && python3 -m unittest -v test_discount`（1）、`cd examples/rust && cargo test --offline`（1）と `cargo check --offline` | 1.627 / 1.958 / 1.775秒、計5.361秒 |
| staged 編集 | `node --test tests/evidence.test.mjs`（6） | 0.209秒 |
| staged 機能完了 | `node --test tests/evidence.test.mjs tests/skills.test.mjs`（8）、`node --check .github/skills/sdd-tdd/scripts/evidence.mjs` | 0.231秒 |
| staged 最終統合 | 上記 full と同一（計11テスト＋3静的チェック） | 1.695秒、staged 合計2.134秒 |

全コマンド exit 0。比較の full 3回は計測のための反復であり、通常作業で毎回全 gate を要求するものではない。ボトルネックはこの測定では TypeScript typecheck（各 full 1.034〜1.359秒）。初期のローカル目標は **この helper 単独変更の warm 編集ループを 0.5秒以内** とする（観測 0.209秒）。異なる環境・変更では保証値ではなく、影響範囲の拡大が必要なら速度より検証を優先する。共通設定や依存、影響不明の場合に編集ループを必ず6件に固定する意味ではない。
