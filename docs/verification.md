# 検証と実測

正本: harness は [initial-harness](../.sdd/specs/initial-harness.md)、3言語共通デモは [discount](../.sdd/specs/discount.md)。すべて Linux native、2026-11-26、Node 24.22.1、npm 11.19.1、Python 3.14.4、Rust/Cargo 1.99.0。macOS、Windows、WSL、Claude 実セッションは未実施。

## TDD の実行記録

| 対象 | Red（同じ assertion の実測） | Green |
|---|---|---|
| evidence | `node --test tests/evidence.test.mjs`: 1件失敗、`true !== false`。コンパイル可能な stub を使用 | 同コマンド: 1件成功。その後 `filter(...).at(-1)` を `findLast` に Refactor し対象テスト成功 |
| TypeScript | `cd examples/typescript && node --test discount.test.mjs`: 1件失敗、`0 !== 10` | `npm test`: 1件成功、`npm run typecheck`: 成功 |
| Python | `cd examples/python && python3 -m unittest -v test_discount`: 1件失敗、`0 != 10` | 同コマンド: 1件成功 |
| Rust | `cd examples/rust && cargo test --offline`: 1件失敗、`left: 0, right: 10` | 同コマンド: 1件成功、無視0。`cargo check --offline` 成功 |

3例とも [discount 正本の REQ と各言語テスト mapping](../.sdd/specs/discount.md) に対応する。stub は既存挙動の characterization ではなく未実装の新規機能。Green のテストは Red 時の期待値と同一。ただし **正本・安定IDの集約は `0165d5d` 後の受入仕上げで補完**した。当初からこの単独正本を先に作った spec-first flow の実証とはしない。上表は元の実行履歴であり、今回新しい Red を実行した記録ではない。

その後追加した CLI 回帰は、テストの正規表現誤記により 8件中1件が失敗した。`\nstest` の余分な `s` を修正して同じ結合コマンドで8件成功。これは製品ロジックの Red ではなく、テスト誤記の修正として扱う。

## 影響範囲と完了拒否

初期コミット時の `tests/evidence.test.mjs` は有効な結果を受理し、missing、failed、skipped、未実施、stale、ファイル欠落・ルート外を拒否した。独立した無関係ファイルの変更は再利用を許し、実装や共通設定の変更は stale にした。別チェックの成功は直近失敗を消さず、同じチェックの新しい成功だけが解決した。対象入力・必須チェックの選定、環境、実行事実の確認は手動であり、helper は自動的に依存を発見しない。以下の初期 gate・時間計測は当時の実装に対する履歴であり、current 分離後の結果は末尾の追加記録で区別する。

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

## 受入仕上げ（同一セッション）

`0165d5d` 後、2026-11-26。`copilot config fusionTier` / `copilot config model` を再読し `high` / `fusion` を確認。新たな実装担当は起動していない。

- **Skill 実利用:** native `skill` tool で `sdd-tdd` をロード成功。今の依頼・正本・Git 状態を照合し、native `sql` の todo/依存/完了条件で仕上げを計画、影響範囲を文書・スキル参照に絞り、結果の再利用と引継ぎを確認する手順に適用した。前回の発見確認・コピー検査と区別する。対話 UI の slash 入力、Claude 実セッションは試していない。
- **独立レビュー:** native `code-review` を読取専用で一度だけ実施。対象は `0165d5d` の evidence helper、focused test、検証手順。missing/failed/skipped/unexecuted/stale の誤受理・誤拒否を確認し、「高確度の実害に当たる指摘なし」。未解決指摘なし、修正 diff なし、形式的再レビューなし。実装ワーカーは使っていない。
- **ホスト差分:** [hosts](../.github/skills/sdd-tdd/references/hosts.md) に質問・計画・レビュー・セッション/圧縮と fallback を追加。Copilot 内蔵ドキュメント、Claude 公式 tools/commands/CLI 情報の確認と実利用の範囲を区別した。
- **再利用:** helper の実装・既存6テストと3言語の実装・テスト・設定・lock は `0165d5d` から変更なし。既存の Node evidence 6件・構文チェック、各言語テストと型/コンパイル検査の成功を再利用する。新しい正本は元テストの既知の条件を集約しただけで、挙動・期待値の変更なしを目視照合した。これを新正本に対する新規実行済み evidence や新たな Red と呼ばない。full/staged の実測値は前回の履歴であり、今回は再測定しない。
- **今回実行:** `node --test tests/skills.test.mjs` は2件成功、失敗・skip 0、exit 0（132.013119ms）。追加した参照を含むメタデータ・相対参照と Claude 用コピー/helper 起動を確認した。`git diff --exit-code 0165d5d -- .github/skills/sdd-tdd/scripts tests examples/typescript examples/python examples/rust` は差分なし・exit 0で、上記の再利用対象が未変更と確認できた。`git diff --check` は成功。使い捨ての `node --input-type=module` によるローカル Markdown 参照先チェックは11ファイル・32リンク成功（anchor と外部 URL の全件検査は対象外）。恒久的な checker や framework は追加していない。

## 正本先読み後の3言語新規一時プロジェクト

2026-11-26、同一 Copilot セッション・Linux native。最初に `287bbe91f993664586a41c1d5278db1496861ef7` の [discount 正本](../.sdd/specs/discount.md) を読み、既存の AI承認、REQ-DISCOUNT-001/002 と100・99の例を確認した。実証直前と Green 後の正本 SHA-256 はともに `d245feb64ac0e7a01cdb0f69c2543c85a1e0ca6c299aade74803a1c3b137904e`。本実行記録へのリンクを正本に後から追記したため、現在の正本全体の hash は異なるが、受入条件・承認は変更していない。

その後このセッション専用の `.git/copilot-runtime/session-state/` 内に新規の `spec-first-discount/{typescript,python,rust,cargo-home}` を作り、3つの独立した一時プロジェクトに、既存デモと同じテストと **新しいコンパイル可能な常時0の stub** を用意した。Red を確認してから stub のみを `total >= 100` の分岐に変更し、同じテストを Green にした。テスト本体は Red/Green 間で SHA-256 が一致し、既存デモとも `cmp`（Rust は test module を `diff`）で一致。必要な Refactor はなく、実施していない。既存デモの過去の時系列は変わらない。

各行のコマンドは対応する一時プロジェクト内で実行。Rust の `CARGO_HOME="$PWD/../cargo-home"` は今回専用ディレクトリ、`--offline` は外部依存なしのこのデモに適用。各テストには100と99の2 assertion があるが、Red は最初の100の失敗で停止し、99は到達していない。Green は両 assertion に到達し成功。

| stack / test ID | 実コマンド（Red・Green共通） | Red の実測 | Green の実測 |
|---|---|---|---|
| TypeScript / TEST-DISCOUNT-TS-001 | `node --test discount.test.mjs` | exit 1、1テスト失敗、skip 0。100の1 assertion が `0 !== 10` で失敗 | exit 0、1テスト成功、2 assertion 成功、skip 0 |
| Python / TEST-DISCOUNT-PY-001 | `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest -v test_discount` | exit 1、1テスト失敗、skip 0。100の1 assertion が `0 != 10` で失敗 | exit 0、1テスト成功、2 assertion 成功、skip 0 |
| Rust / TEST-DISCOUNT-RS-001 | `CARGO_HOME="$PWD/../cargo-home" cargo test --offline` | exit 101、コンパイル成功後1テスト失敗、ignored 0。100の1 assertion が `left: 0, right: 10` で失敗 | exit 0、1 unit test・2 assertion 成功、ignored 0。doc-test 対象0 |

Red は import/compiler/setup error、skip、既存挙動の characterization ではない。テスト SHA-256 は TypeScript `03efb60187bb453e2fcffe1f0a1012399c411ea13034144a4076d32f85f8a22a`、Python `6465117c8fbb4292dbced389d56a58368ff0d3b95152d0f1effb9fd8c1260a2b`、Rust は `#[cfg(test)]` 以降 `c3400ab1c41fc41f77b92522a91cdbf3a9c49c0dcd4a7378d235a4a55eed41d4`。3言語とも Red/Green で同じ値を確認した。一時プロジェクトのみを後始末し、製品の既存実装・テストは変更していない。

**再利用:** `287bbe9` までに実行済みの既存 helper 回帰・構文検査、3言語の既存成果に対するテスト・型/コンパイル検査、全体 gate と warm 計測は、実装・テスト・設定・lock の未変更を照合して履歴として再利用した。今回の一時プロジェクト実行はそれらを再実行したことを意味しない。macOS、native Windows、WSL、Claude 実セッションは引き続き未実施。

## current / 監査分離（6025eab 後）

所有者から musubix6 の `.sdd/tdd.jsonl` の肥大化と読込み遅延が報告された。これは所有者報告であり、こちらで旧版を実測して原因や速度差を証明したものではない。実装前に初期正本へ REQ-INIT-008/009/010 と AI承認を追記した。同一セッションで実装し、サブエージェント・追加レビュー・別担当は起動していない。

### 実際の TDD と段階検証

| 段階 | 実コマンド | 観測 |
|---|---|---|
| 最初の assertion Red | `node --test --test-name-pattern='manifest と check別 current' tests/evidence.test.mjs` | exit 1、1テスト失敗、skip 0。旧実装が `missing or invalid checks/results` / exit 1 を返し、成功 current を受理すべき `1 !== 0` が失敗。import/setup error ではない |
| 最初の Green | `node --test tests/evidence.test.mjs && node --check .github/skills/sdd-tdd/scripts/evidence.mjs` | exit 0、当時7件成功・skip 0、構文検査成功 |
| 更新失敗の追加 assertion Red | `node --test --test-name-pattern='壊れたincoming' tests/evidence.test.mjs` | exit 1、1テスト失敗、skip 0。壊れた incoming の更新失敗後も旧 `PASS` が残り、期待する `interrupted` に不一致 |
| 最小修正後 Green | `node --test tests/evidence.test.mjs && node --check .github/skills/sdd-tdd/scripts/evidence.mjs` | exit 0、8件成功・失敗/skip 0、構文検査成功。marker 作成を incoming 読込より前へ移動。2111.454022ms |

8件の focused regression は、current 成功、最新失敗・未完了・skip、missing/corrupt/中断 marker、仕様/実装/テスト/共通config/lock/command の変更、無関係変更再利用、旧 history 成功での復活禁止、別 check 成功での失敗隠蔽禁止を確認する。history 内の壊れた JSON や history 自体が directory でなくても通常 gate は読まず、manifest/current/入力だけで判定する。record は previous と incoming を別の UUID ファイルとして保全し、監査保存失敗や壊れた incoming は marker を残して旧成功を拒否する。旧 `results` 配列は拒否する。実行事実の真正性や同時 writer を保証するテストではない。

### 監査量だけを増やした I/O 実測

同一 Linux / Node 24.22.1。専用 session files 内の測定スクリプトを `node .git/copilot-runtime/session-state/4ad1b1b8-b71a-4bfc-a0d3-fbb5b0930176/files/history-io.mjs` で実行（ローカルの測定用 artifact、配布物ではない）。対象は一つの新規 scratch feature、check 1個、対象テスト1件（2 assertion）。実際に `node --test discount.test.mjs` を先に成功させ、その結果・正本・実装・テスト・package/lock と manifest を固定した。通常 gate の実コマンドは scratch を cwd とする `node <repo>/.github/skills/sdd-tdd/scripts/evidence.mjs check manifest.json --json`。履歴生成・snapshot・先行テスト・後始末は elapsed に含まない。

**I/O 境界:** `checkManifest` 内の計測付き `readFileSync` で読み終えた Buffer の回数・実 byte数。manifest 1 + current 1 + 宣言入力5 の合計7読込み。process 起動・Node/module の読込（helper 自体6062bytes等）、metadata の realpath/stat/exists、OS cache/物理ディスク I/O は含めない。elapsed は `performance.now()` で Node 子プロセス起動から終了までを含む。各条件で1回ウォームアップ後5回を測った **warm** 条件で、cold は未測定。各プロセスは新規起動なのでプロセス間の独自 cache はない。

| history の件数 / 総bytes | 各 gate の実読込み | elapsed の5標本（ms） | 中央値 |
|---|---|---|---|
| 0件 / 0bytes | 7回 / 5617bytes（全5回同一） | 40.684, 46.523, 44.139, 41.815, 47.848 | 44.139ms |
| 2000件 / 16,384,000bytes（各8192bytes） | 7回 / 5617bytes（全5回同一） | 44.435, 41.849, 39.854, 42.301, 44.388 | 42.301ms |

全10回 `ok:true` / exit 0。履歴増加時にも内容読込量が一定で、今回の範囲では history 総量に比例する読込はない。数msの差はノイズを含み、速度向上率や線形性能の証明、旧版との比較にはしない。履歴は測定用に作った synthetic JSON であり製品の監査証跡ではない。終了時は作成した `history-io-scratch` だけを削除し、既存の製品履歴や他セッションを削除して高速化したものではない。過去の full 対 staged の数値は当時の別計測としてそのまま残す。

### 現在の運用と限界

実際の manifest/current/history の形、実行前 incomplete、更新 marker と中断時の手動確認、別の明示的な監査コマンドは [検証手順](../.github/skills/sdd-tdd/references/verification.md) を参照する。helper は native command を起動しない。通常 gate は履歴の完全性・削除・改ざん・時間順序を検証せず、現在記録の人手による巻戻しも防がない。自動回復、全操作の同時実行、fsync/電源断に対する耐障害永続性は提供しない。

**機能完了の結合回帰:** `node --test tests/evidence.test.mjs tests/skills.test.mjs && node --check .github/skills/sdd-tdd/scripts/evidence.mjs` を実行し exit 0、10件成功・失敗/skip 0（2098.399228ms）、構文検査成功。その後、監査保存件数だけでなく保存された失敗・未完了・成功の内容も保持されている assertion を追加したため、**最終統合 gate** として同じコマンドを一度再実行し、10件成功・失敗/skip 0（2237.778074ms）、構文検査成功。metadata、ローカル参照、Claude 用コピーと snapshot 起動も含む。入力変更のない結果を別名 gate として重複実行したものではない。前の編集ループの8件は2111.454022msであり、CLI更新・異常系まで実行する新回帰の範囲は旧6件の速度目標と異なる。検査を弱めて旧目標の0.5秒へ合わせない。

`git diff --exit-code 6025eab -- examples/typescript examples/python examples/rust` は差分なし・exit 0。この3言語の実装・テスト・設定・lock に対する既存テストと型/コンパイル検査のみ再利用し、helper の変更に対する旧回帰結果は再利用していない。`git diff --check` 成功、日本語 Markdown のローカル参照先チェックは11ファイル・36リンク成功（anchor未検査）。formatter/linter は未設定なので今回も追加しない。実施OSはLinuxのみ、macOS/native Windows/WSL/Claude実セッションは未実施のまま。
