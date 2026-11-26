# 検証と実測

item9 の追加検証:

**v3最新scope:** 実coordinator受信の所有者指示21:02/21:05/21:12により今回必須受入は完了。macOS/native Windowsは未検証の将来pending（#15）、WSL専用実機は個別対象外で今回blockerではない。正本v3追記と報告を優先し、以下v1/v2や過去のblockedは当時の履歴として維持。code/Skill/DB/API変更なし、site gateは入力一致で再利用。製品は正本がintegration入力なのでstaleを明示して既存統合commandを現在正本で確認する。全環境成功とはしない。

今回の唯一の追加正本は [priority-hardening](../.sdd/specs/priority-hardening.md)、6項目別の実装/検証/blocked、実コマンド/Red-Green/自己review/実サイト/保全/測定は [item9報告](../artifacts/item9/report.md)。旧記録は削除・上書きしない。製品は任意補助1/2/3/4/6を実装、Linux最終統合はNode17+各言語1成功。実サイト並び順は別Issue11/commit b4702ff、全gate10成功。v2でClaude未実施理由の禁止解釈を訂正し、認証済みClaude2.1.332/claude-opus-5-5の実sessionでSkill発見/読込→仕様先行→新規/継続assertion Red/Green、旧Done保全を実証。詳細 [host-check](../artifacts/item9/host-check.md)。他OS接続先なしで **項目5全体はblocked #15**。v2はdocs/artifactsのみ、関連bindingを更新し既存全gateは入力一致で再利用（再実行ではない）。下記のClaude未実施記述は各過去実行時点の履歴であり、現在状態はこのv2追記を参照。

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

## Git非依存と境界一括取得（0e47d7e 後）

所有者から musubix6 の Git command 多用による遅延の報告を受領した。本セッションによる旧版実測での原因証明ではない。実測前に正本へ REQ-INIT-011/012 と AI承認を記録した。**helper の不要な Git を今回除去したのではなく、元々 Git を起動しない既存経路を確認した**。製品 helper のコード・current 構造は変更せず、Git wrapper、自動影響解析、永続 cache、追加runnerは作っていない。

### Gitなしの回帰（最初からGreen）

`node --test --test-name-pattern='非Git project' tests/evidence.test.mjs` は exit 0、1件成功・skip 0（207.489455ms）。非Gitの新規一時ディレクトリ、空の PATH、Node の `--import` による test-only guard で `node:child_process` の spawn/exec/execFile（sync含む）/fork を例外化した状態でも、実際の snapshot/record/check CLI が成功した。これは既存挙動を固定する回帰であり、新たな assertion Red を観測したとは主張しない。以下はソース上の文字列検索ではなく Linux の実プロセストレース。

### 同じ代表ケースで history I/O / Git / elapsed を再実測

実コマンド: `node .git/copilot-runtime/session-state/4ad1b1b8-b71a-4bfc-a0d3-fbb5b0930176/files/git-history-io.mjs`（専用ローカル測定artifact、製品コマンドではない）。Linux、Node 24.22.1、strace 6.19。今回作成した `git-history-io-scratch/feature` に正本・discount実装・テスト・package/lockをコピーし、先に native `node --test discount.test.mjs` を成功させ、check 1個・テスト1件（2 assertion）と current、manifest、入力内容を固定した。履歴だけを0件から2000件へ増やした。

各通常gateは `strace -f -e trace=process -s 4096 -o <専用trace> <node実体> <helper実体> check manifest.json --json`。Nodeとその子プロセスを追跡し、trace の `execve` に現れる Git executable の起動を数えた。strace自身や fixture 準備の Git、coordinator/他session は対象外。通常gateはGitだけでなく外部commandを実行しない。先行 Node test も別途 trace し、この1件の実行では Git 起動0を確認したが、他stackの native tooling 内部までゼロという主張ではない。

I/O境界は前回同様 helper の manifest/current/宣言入力の内容読込Bufferのみ（process/module/metadata/物理diskは対象外）。elapsed は `performance.now()` による **strace 起動から終了まで**で、計測負荷を含む。各条件1回 warm-up 後5回、新しい子プロセス、warm filesystem、cold未測定。履歴生成・先行テスト・後始末は除外。前回の非trace計測と速度比較しない。

| 履歴件数 / 総bytes | 各gate内容読込 | 各gateのGit起動 | elapsed 5標本（ms） | 中央値 |
|---|---|---|---|---|
| 0 / 0 | 7回 / 5617bytes | 0回 | 100.660, 98.694, 91.184, 100.162, 97.340 | 98.694ms |
| 2000 / 16,384,000（8192bytes/件） | 7回 / 5617bytes | 0回 | 94.119, 95.233, 106.940, 96.785, 93.975 | 95.233ms |

全10回 `ok:true` / exit 0、I/OとGit回数は全標本で同一。時間差はノイズを含み速度改善率とはしない。製品の監査履歴は削除せず synthetic history のある専用 scratch だけを後始末した。

### 必要なGit境界はファイル数に比例しない

同じ測定内の別の新規 Git fixture を準備し、baseline commit 後の変更集合を `/usr/bin/git --no-optional-locks status --porcelain=v1 -z --untracked-files=all --renames` で取得し、その1回の Buffer を assertions と報告に共有した。fixture作成・add/commit/mv等の準備は境界の回数・elapsedから除外。共有global設定は変更せず、fixture commit の名前/email/署名無効化はそのコマンドだけの `-c` 指定。境界も同じ strace 方式で計測した。これは反復benchmarkではなく各ケース1回の実証。

| 変更対象 | 境界Git起動 | trace込みelapsed | 観測 |
|---|---:|---:|---|
| tracked変更1件 | 1 | 16.749ms | ` M tracked\0` |
| 変更54件 / path token 55個 | 1 | 18.262ms | tracked変更、削除、staged rename（新旧2パス）、未追跡51件を保持 |

後者では ` D delete me\0`、`R  renamed\nname\0old name\0`、`?? untracked space\nname\0` を生出力の assertion で確認した。空白・改行での line splitting はしていない。`\0` はNUL、`\n` はパスに含めた実改行の可読表記。Linuxで作成可能なUTF-8名であり、native Windows等で不可能な名前の実証ではない。baseline直後の status は0bytesだったが、それを tests PASS としていない。unknown impact は自動判定未実装の agent 判断で、必要な範囲拡大か未解決として扱う。具体的な一括取得・再利用期間・空/不明の保守的手順は [検証reference](../.github/skills/sdd-tdd/references/verification.md#git-は必要な境界で一括取得する)。

### 今回の段階検証と再利用

編集loopの新規Git非依存回帰1件に続き、影響範囲の結合回帰・今回の統合確認として `node --test tests/evidence.test.mjs tests/skills.test.mjs && node --check .github/skills/sdd-tdd/scripts/evidence.mjs` を一度実行。exit 0、11件成功・失敗/skip 0（2285.461039ms）、構文検査成功。metadata/相対参照/Claudeコピー検査を含む。機能完了と統合前で同じ現在結果を共有し、別名で重複実行しない。製品動作変更なしなのでRedは作っていない。

`git diff --exit-code 0e47d7e -- .github/skills/sdd-tdd/scripts/evidence.mjs examples/typescript examples/python examples/rust` で helper 本体と3言語成果・設定・lockが未変更と一括確認（exit 0）。3言語の既存テスト・型/コンパイル検査は再利用し、今回再実行したとはしない。旧benchmarkは履歴のまま、今回のtrace付き計測と混同しない。`git diff --check` 成功、ローカルMarkdown参照先チェック11ファイル・39リンク成功（anchor未検査）。formatter/linter未設定、Linux以外/Claude実セッション未検証、単一writer・非tamperproof等の既存限界は維持。分離COPILOT_HOMEで `high` / `fusion` を開始時に再読確認。設定・組織policy・他sessionは変更していない。

## 完成後の差分 SDD/TDD（item6、issue #7）

[issue #7](https://github.com/nahisaho/musubix7/issues/7) の対象は、musubix7 で作成・完成し仕様・テスト・完了記録があるプロジェクトの継続開発。仕様のない既存プロジェクトの逆仕様化は対象外。製品の開始点は `c29f1eb26b32cdaf3ad1c44101e0c1e01666e82e`、REQ-CONT-001〜007 と **AI承認**の正本先行は `cfb38e5`、共通 Skill・reference・README の変更は `2ce56aa0c3c69bf0dd1e8f6a76bd062a7efb18d0`。helper と3言語例は変更せず、ホストの計画と既存記録を使い、新しい runner・DB・自動影響解析は追加していない。

独立レビューは、完成済みプロジェクトに独立した新機能を追加する際、正本が未存在なら新規作成する手順が不明確という1件を指摘した。[issue #7 に先行記録](https://github.com/nahisaho/musubix7/issues/7#issuecomment-7189218024)し、正本の明確化・AI承認 `3687041` を先に、Skill / workflow / README の修正 `9e293ad` を後に記録した。同じ担当の差分確認は元の指摘を解消と判断しつつ、明確化が既存 REQ 内容の更新を禁止するよう読める点を指摘した。[issue #7 に追記](https://github.com/nahisaho/musubix7/issues/7#issuecomment-7189330435)してから `566a925` で安定 ID と過去の履歴を維持しつつ必要な要件・AC を更新可能と明確化し、修正差分のみの再確認を依頼した。

初回レビュー担当はテスト・stash・明示的な Git 変更コマンドを実行せず、製品の diff hash は前後一致した。一方、大きい diff 出力をツールが `/tmp/1795687651912-copilot-tool-output-3119862-f3a34f5f-bc16-4bf6-bfb0-d8f58d2f6498.txt` に自動保存し、通常の `git status` による index refresh の可能性もあるため、初回を完全な filesystem 無変更とは主張しない。実装担当が上記の一時ファイルを特定して削除した。両回の差分確認はファイル変更・自動保存・テストなしと報告され、最終の `9e293ad` → `566a925` は指摘解消・新たな重大指摘なし。

### 完成済み fixture での実証

Linux / Node 24.22.1 の独立 Node fixture。正本先行 `b00baba` の後、配送 `node --test tests/shipping.test.mjs` は stub の `0 !== 500`、在庫 `node --test tests/inventory.test.mjs` は stub の `false !== true` の assertion Red。その後それぞれ同じテストで1件 Green・skip 0、両 current gate `ok:true` として `ddb5582` で **一度完成**した。元の Done と以下の変更 task は別記録である。

| 変更 / 対応 | 先行・実行順と観測 |
|---|---|
| 機能追加 `item6-fixture-feature` / REQ-FEE-003 / TEST-FEE-FEATURE | AI承認の正本・影響判断 `a8c6c19` → テスト `272161f` → 実装 `83d4f6a`。`node --test tests/shipping.test.mjs` で新テスト `500 !== 400` の assertion Red、同じファイルで2件 Green・skip 0。テスト SHA-256 は両時点 `1f7ebe3a870f4a5ab5b48083d6bf7cc1c9a91ed3a658b2276e71639553676fb7`。既存 REQ と1引数 API は維持。 |
| 合成 bugfix `item6-fixture-bug` / REQ-FEE-002/003 / TEST-FEE-BOUNDARY | issue #7 の[事前記録](https://github.com/nahisaho/musubix7/issues/7#issuecomment-7188760112)後、完成した fixture に `77e3dc3` で `>=` を `>` に**意図的に注入**。回帰テスト `fa30441` の同コマンドは新テスト `400 !== 0`、既存境界も `500 !== 0`、計1件成功・2件失敗・skip 0。最小 fix `261e581` 後に同じテストで3件 Green・skip 0。これは製品 bug ではない。 |
| 挙動不変 `item6-fixture-refactor` | `261e581` の3件 Green を基準に `b8250b7` で内部計算を整理し、同じコマンドで3件 Green・skip 0。1000円未満 / 以上 × 通常 / premium と1000円境界を確認。人工 Red や要件変更はしていない。 |

bugfix と refactor の正しい仕様 SHA-256 は前後とも `daf031ae3943f7f818ea8263913b2e387d1cca2dce47d148e7bf58b96b001c5c`、回帰テスト追加後のテストは Red / Green / refactor を通じ `d48dc73d224a8137a327d13833700e8bcfef5277e335259f154b6a2131d8483c`。各変更の要件・仕様・設計・計画・テストおよび API・保存データ・DB・設定への影響と、移行不要の判断は fixture の `実験ノート.md` に記録した。

正本更新時と合成不具合注入後、旧 fee 成功は `node <skill>/scripts/evidence.mjs check .sdd/verification/shop/manifest.json --json` が `fee: stale or missing input hashes` で拒否。後者は別プロセスで再開を模した確認であり、実際のセッション停止を主張しない。fee 実行前に incomplete を record、前後 snapshot を比較し、各 Red / Green を記録した。独立 inventory は baseline 成功の current・snapshot・command・Node 版を照合し**再利用**、再実行ではない。最終 current gate は `ok:true`。helper は履歴を通常 gate で読まず、入力選択や実行事実の正しさは人手判断である。

証跡はローカル `/tmp/musubix7-item6-fixture-proof.tar.gz`（SHA-256 `837571e9e1640c0d67afed0f4c12ac0b2a94c1113b61d76ae715b19c99ef4e7f`）。fixture の正本・コード・各 Red / Green log・snapshot・current・history と完全な Git bundle を含み、最終 fixture commit は `f79b17038f399908b7b4c41b944a0c8a22b7b946`。展開した bundle の clone と tracked files の一致、展開後の current gate `ok:true` を確認した。`/tmp` はローカルのため、長期保管には利用者側で移動が必要。

### 製品の検証と限界

今回実行: Skill 修正 `9e293ad` 後の `node --test tests/evidence.test.mjs tests/skills.test.mjs` は11件成功・失敗/skip 0、`node --check .github/skills/sdd-tdd/scripts/evidence.mjs` 成功。その後の `566a925` は正本の表現明確化だけで、このチェックの Skill・helper・テスト入力は不変のため結果を再利用。Claude 用コピーの参照・helper 起動検査を含むが、Claude の実セッションではない。`git diff --exit-code 0e47d7e -- .github/skills/sdd-tdd/scripts/evidence.mjs examples/typescript examples/python examples/rust` で対象が未変更と確認した。

TypeScript 例は旧実行時と異なり local `tsc` がなく、通常の `npm run typecheck` は `tsc: not found` / exit 127。これは assertion Red ではない。[issue #7 に記録](https://github.com/nahisaho/musubix7/issues/7#issuecomment-7189114467)し、製品と site の lock が TypeScript 5.9.3 と同じ integrity を指定し、site に同版が導入済みと確認した。`cd examples/typescript` で `PATH=/tmp/work/node_modules/.bin:$PATH` を明示して `npm test` と `npm run typecheck` を実行し、1件成功・skip 0、型検査 exit 0。npm cache は session 専用とし、追加インストールはしていない。

Python / Rust は入力・設定・lock が未変更で、Linux、Python 3.14.4、Rust/Cargo 1.99.0 は上記の既存成功記録と一致するため、既存テストとコンパイル検査を出典付きで**再利用**し、今回の再実行とはしない。Node 24.22.1、npm 11.19.1 も既存環境と一致する。

ローカル Markdown 参照は9ファイル・28パスに欠落なし、新しい workflow の見出し参照も個別に照合した（全 anchor・外部 URL は未検査）。`git diff --check` は成功。

これは一言語・Linux・小さな独立 fixture の実証であり、全プロジェクトへの適用・速度改善を保証しない。macOS、native Windows、WSL、Claude 実セッションは未実施。helper の未宣言入力・同時 writer・改ざん・電源断に対する既存限界も変わらない。

## item7: 完成済み実サイトへのお気に入り追加

2026-11-26、対象は fixture ではなく `/tmp/work` の完成済み shopping-dogfood。開始 site `270daf1dfde249daced6e1ecc9b93c23f402c795`、導入元製品 `241d1c70efd9e8cc50dcaf9bc4261c302a828ceb`。導入 Skill を実際に読み、導入元との `diff -qr` 一致を確認した。旧 Done を保持して item7 の task・依存を新設し、サイト機能 [#8](https://github.com/nahisaho/musubix7/issues/8) に追跡した。唯一の新正本 `.sdd/specs/favorites.md` の REQ-FAV-01〜05 と移行/rollback/影響判断を AI承認し、既存 shopping の REQ ID は保持した。

監督 ACP の起動モデルを Fusion と偽らず、調整担当の指示で今回専用 COPILOT_HOME の native Copilot CLI 1.0.116 を実装に使用した。`fusionTier=high`、native `/model` の Copilot Fusion High と Autopilot / Allow All 実画面を確認。`auto` 保存値や `session.fusion_resolved policy=standard` と tier は区別し、共有グローバル設定は変更していない。native session `345d7ed9-3325-4953-a05a-f29ece934c24` が実装と同じ変更の修正を担当し、追加 worker / サブエージェントは起動していない。

| 対象 | 今回の実観測 |
|---|---|
| 実サイト TDD | `node --test tests/favorites.test.ts`: 404対401/200 の assertion Red、3件失敗 → 同一テスト3件 Green、skip 0。テスト SHA-256 `6e25391c56453ffd1cb0137214ba25e1e578195a27449fe4b4731b7e808cee64` が前後一致。 |
| DB / 認証 | additive favorites テーブルのみ。旧 DB fixture のユーザー/商品/カート/注文保持をテストし、実 DB も SQLite backup 後、移行直後の既存5テーブルの全行 hash が一致。認証/顧客分離/同一オリジン/重複追加/不正ID/再ログインを確認。 |
| 発見したサイト bug | 実 Orca 操作で toggle 更新後にフォーカスが外れた。既存 Issue 検索→[#9](https://github.com/nahisaho/musubix7/issues/9)登録→実ブラウザ「Enter2回後は元状態」の assertion Red→最小 focus 復旧→同じ assertion Green。移動済みフォーカスの非奪取、削除後 main focus、401時の状態復旧も確認。製品 bug とは扱わない。 |
| helper 実運用 | 実行前 incomplete、前後 snapshot、current/history を導入 helper で運用。実装変更の旧API成功と UI修正前の必須gate成功を stale 拒否して再実行。domain と導入helper構文の有効な同一入力・command・環境を照合して再利用。一方、独立 domain でも宣言入力集合が不一致の旧成功は拒否し再検証。 |
| 最終必須gate | `npm test && npm run typecheck && npm run lint && npm run format:check && npm run build`: exit 0、9件 pass、skip 0、修正後 wall 7014.964ms。helper final `ok:true`、48 files / 391779 bytes。`strace` の通常gateに Git exec / verification history open なし。 |
| Orca / 互換性 | customer と customer2 の別商品、再ログイン、実 preview PID 3181091→3186232 後の両顧客の永続化、既存の詳細→カート→860円模擬注文 #2→履歴（旧 #1 を保持）を操作。desktop 1280×900 / mobile 390×844 の変更UIを撮影・目視し、mobile 横overflowなし。 |

サイト実装 commit は `d31bbd7304c0d99c9dba1d4d2ea37e43bad1c7ab`（#8/#9、coauthor 付き）。詳細・実コマンド・全ログ・入力hash・対応表・未実施・残リスクは site の `artifacts/item7/report.md` / `native-implementation.md` / `.sdd/verification/item7/`。旧報告へ item7 の参照のみ追記し、旧成果は上書きしていない。新ソース納品先は `/tmp/shopping-dogfood-item7-task_e329772eaf53-source.tar.gz`、最終SHAとarchive hashは同名の外部 delivery manifest に記録する。DB・認証runtime・秘密・node_modules・.git・build は source archive に含めない。

**手順との対比・限界:** spec-first、Issue先行、実Red/Green、変更単位の影響選定と stale 再検証、出典付き再利用を実サイトで運用できた。最初の manifest に関連正本が不足したため入力集合を拡張し、旧成功を拒否して再検証した。入力/依存の網羅・実行事実・UIの意味・時系列は agent の判断であり helper は強制しない。APIテストだけではキーボード不具合を発見できず、実ブラウザが必要だった。browser は明示的な手動/Orca受入で、常設のブラウザ自動runnerは追加していない。今回の不足は既存手順内で検出・補正できたため製品ロジック/Skillを根拠なく変更せず、導入更新も不要。独立reviewerなしの自己差分レビューであり、全OS・全ブラウザ・支援技術・実同時マルチプロセス・本番セキュリティは未実施。単一ローカル変更の測定を速度改善へ一般化しない。
