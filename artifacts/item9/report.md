# item9: priority-hardening 最終報告

2026-11-26、担当自身の同一native Copilotセッション、Linux。通常判断はAI承認、人間承認ではない。worker/subagent/fleet/独立reviewerを起動せず、公開/push/merge/release/worker_done送信なし。製品rootは指定worktree/branch、開始base c34b16035b5ad62acbe56d092e0e846d5a574472。製品実装commitsは a8ae409（1/2）、d6aa158（3/4/6）、dab9259（preview保護拒否時の差分表示修正）。最終文書/証跡commitとsite最終commitは外部delivery manifestを正本とする。

## 6項目の状態

| 項目 | 実装 | 検証・残り |
|---|---|---|
| 1 REQ/明示TEST | 実装済 #10 | 正常/多対多、未対応/未知/定義重複/対応重複拒否。実サイトの意図的link欠落を拒否、修復後受理。対応は意味/実行の証明でない。 |
| 2 新変更/入力binding | 実装済 #10 | 新task/所有正本/影響参照/更新または非影響理由/現在bindingを確認。古い宣言/入力/参照不足/旧Done再利用を拒否、仕様不変bugfix/refactorを受理。 |
| 3 記録上のTDD | 実装済 #12 | 順序/同一TEST-command-test内容/結果内訳/現入力を照合。compile等他失敗/skip/逆順拒否、refactor既存Green基準を受理。siteの実Red/Greenログを後から転記した記録も照合（真正性を格上げしない）。 |
| 4 安全な導入更新 | 実装済 #13 | 無変更preview、copy/link/空白path、unknown保護/明示adopt、編集/外部link拒否、更新後同一性。siteでa8ae409一致を採用→dab9259へ両配置更新。削除/mode切替は自動化せず手動レビュー要求。 |
| 5 実環境 | **今回scope受入済、将来pending #15** | Linux両ホストの実session検証済。所有者確定scopeによりmacOS/native Windowsは未検証の将来pending、WSL専用実機は個別対象外。全環境成功とはしない。 |
| 6 選択context | 実装済 #14 | 明示REQ/feature/fileと宣言depsのみ。未知/曖昧/不足/循環/不正予算/overflow拒否。CLI stdout自身のUTF8 bytesを制限。site実出力51,372bytes、同値成功/51,371拒否・stdout空。 |

唯一の新正本は `.sdd/specs/priority-hardening.md`。各段階前に受入/反例/設計/互換性をAI承認。旧initial-harnessの正しいREQ/Doneを変更しない。native todos/depsはphase12→site-proof→phase346、各小taskと完了条件、host-check blockedを保持。新JSONは任意の小宣言/記録だけでnative計画を置換しない。既存evidence manifest/手動利用を新schemaへ切替えない。共通guard/snapshotを再利用し独自runner/scheduler/Git監視/依存推論なし。

## 段階ごとの実コマンド

| 段階 | 実行済結果 |
|---|---|
| 1/2 | `node --test --test-name-pattern='REQ-HARD-0[12]' tests/evidence.test.mjs`: 2 assertion Red（true!==false）→同一test Green2。回帰13pass。 |
| 3 | `node --test --test-name-pattern='REQ-HARD-03' tests/evidence.test.mjs`: 1 assertion Red→同一Green。回帰14pass。 |
| 4 | `node --test --test-name-pattern='REQ-HARD-04' tests/skills.test.mjs`: applyが配置しないassertion Red→同一Green。回帰15pass。自己reviewのunknown preview差分不足もIssue13追記→別assertion Red→同一Green。 |
| 6 | `node --test --test-name-pattern='REQ-HARD-06' tests/evidence.test.mjs`: 本文欠落assertion Red→同一Green。CLI専用caseは122bytes対上限21のassertion Red→21bytesの同一Green。 |
| 実サイト | `node --test tests/favorites.test.ts`: 名前順[2,1]期待に[1,2]の実assertion Red、3pass/1fail→同一Green4pass。 |
| 製品最終統合 | `.sdd/verification/item9/manifest.json` の完全なcommand。Node17、TS1、Python1、Rust1 pass、skip/ignored0。全5helper構文、TS型、Cargo checkもexit0。 |
| サイト最終統合 | `npm test && npm run typecheck && npm run lint && npm run format:check && npm run build`: 10pass/skip0、全exit0。 |

Redはimport/setup/compile失敗/skipではない。同一testのSHAは各phaseの `*-test.sha256` とGreen時 `sha256sum -c` で照合した（後続テスト追加前の履歴hashであり現在ファイルのhashとは区別）。最初の2つの名前selector試行はテストを親case内へ誤配置して対象を実行しなかったためRedとは扱わず、トップレベル配置を修正して実assertion失敗を確認してから実装した。

TypeScript初回typecheckはtsc欠落exit127（typescript-final.log）。Redに数えず、既存lockに従い `npm ci --ignore-scripts --no-audit --no-fund` 復元後、test/typecheckを成功させ、最終統合でも再実行。製品にはlint/formatter設定なし。Rust fmt/clippyは未導入かつ既存必須gate外、実行したとはしない。siteの既存lint/format/buildは実行済み。最終currentは実行前incomplete→入力snapshot→native完全command→前後一致→record→check。製品current ok:true/28内容read/111175bytes、site ok:true/22read/150793bytes。

**再利用:** 旧REQ/旧Done/過去の実証は履歴として維持し、新成功に流用していない。既存3言語コードは不変だがv1最終統合で全て再実行。旧item7のブラウザ購入/再起動実証は出典付きの過去結果で今回再実行とはしない。v2はdocs/artifactsのみのため入力照合してv1統合成功を再利用。**未実施:** macOS/native Windows/WSL、全browser/支援技術/電源断/同時writer/本番公開/実決済。

## 実サイトでの意味的受入と保全

site開始HEAD 897b6c273f8d250d09da25689772ce981367d333、clean。先にsite Issue #11、唯一のfavorites正本へREQ-FAV-06/例/反例/設計/互換性をAI承認し、native task site-sortを新設。旧ID順を既定として名前順/価格昇順と未知sort400を追加。固定SQL選択だけで入力SQL補間なし、認証を先行。schema/依存/所有者/既存カート/注文は不変。

site機能commit b4702ff。意図的な対応欠落は合成fixtureであって製品bugではない。formatterとの初回bindingの競合でstaleを検出した事実も保存し、整形済みの実テスト成功入力に再bindingした。bindingし直すこと自体をテスト実行とはしない。

旧手動導入はunknown扱いから開始し、元241d1c7との全内容一致を確認、`.git/item9-skill-before`に元コピーを保全して1/2を限定導入。その後、実installerでa8ae409との完全一致を明示adopt（Claude不足配置のみ追加）し、新実装dab9259をpreview→apply。両配置のdiffは0。preview時metadata/Claude directoryが未作成であることも確認。旧manual usersに新schemaを無断強制していない。

Orca version-matched guideとbrowser referenceをCLIから読んだ（native skill loaderはorca-cli未登録と明示失敗、代わりに `orca skills get orca-cli` を利用）。page 937ca58f-5d61-419f-98aa-ea902d863a75 をpinして実UIで既定→名前順→価格順、選択保持、同じ商品集合を観測。詳細/カート/旧注文へ移動し戻ることも確認。desktop1280x900とmobile390x844の画像を開いて目視確認、mobile overflowなし。誤ったtext selectorの1回失敗は新refで修正し、製品bugとしない。

DBはbackup APIでprivate `.git/item9-before.sqlite` に保存。開始前/途中/最終の全7テーブル比較でallPreserved:true、内容/認証値は出力・納品しない。今回の読取専用並び替えにlive模擬注文追加は不要とAI判断。native全suiteで模擬購入/永続化を回帰。旧item7報告hashは開始HEAD版と現在が同じ8bb7552a...、旧manifestも上書きしない。旧Done/current/historyにdiffなし。

既存keep-open terminal term_2cbb43ec-05a3-4694-939c-90d31eec09c6を保持。所有PID3186232/cwd=/tmp/workだけを確認してterminal内でpreviewを再起動、最終PID3208241、HTTP200。旧製品workspaceのコード/branch/main、無関係なprocessは変更/停止していない。

## I/O、Git、byte境界

`artifacts/item9/measure.mjs` は**合成currentによる内容read境界だけの測定用artifact**でnativeテスト実行の証明ではない。prepare→check→grow→check、checkをstrace(execve/openat)で観測。history0→2000ファイル/16,384,000bytes後も各API一回の値は完全一致:

| 通常操作 | 内容read回数/bytes |
|---|---|
| evidence current | 5 / 509 |
| 明示contract | 5 / 104 |
| 選択context | 2 / 42、出力67bytes、上限67成功/66拒否 |

checkプロセスはNode起動のみでGit subprocess0、history open0。測定script内ではcontextの境界確認で3回呼ぶので、上表はprocess全体の合計ではない。ioはhelperの内容read境界でmodule/JSON引数読込/metadata/OS物理I/Oを含まない。全開発のGit総数やmusubix6との一般速度比は測定/主張しない。elapsed/cold比較なし。siteの実CLIでも51,372bytes境界を測定し、JSON包装をstdoutへ出さないことを確認した。

## 自己reviewと残risk

独立reviewではない。差分を自身で確認し、固定SQL/認証/互換性、required inputs/old Done/対応漏れ、TDD結果/時刻/同一テスト、installerのroot内参照/編集保護/unknown/中断、contextの選択closure/UTF8/無部分stdoutを確認。CLI JSON overheadと保護preview差分不足をfocused assertionで修正し、最終gateへ反映した。新発見は既存該当Issue #13/#14の範囲で追跡し、#13には修正前にコメントした。

宣言網羅・意味・実行/時刻/失敗内訳の真偽はagent責任。hashで真正性やTDD実行事実を保証しない。site TDD JSONは観測済み実ログからの事後転記でstart/endはlogのfilesystem capture envelope、認証された時刻ではない。installerは原子的/耐電源断/同時writer更新でなく、削除やmode切替は保留。途中失敗はincompleteを返し自動削除/rollbackしない。未宣言依存/環境も自動発見しない。いずれもsecurity boundaryでない。

## 納品

### v3: 最終受入scopeの訂正

監督から伝達された実際のcoordinator受信指示を反映する。21:02以降の新規GitHub Issueはmusubix7自身の改修/不具合/強化のみ。dogfoodサイト新課題はローカル仕様/task/報告で管理、既存#11/過去履歴は保全し#11への新規作業コメントなし。21:05の所有者判断でWSL専用実機は個別対象外（未実施でありLinux結果の転用なし、blockerに数えない）。21:12の所有者判断でmacOS/native Windows実機は将来pending・未検証として#15へ保持し今回必須gateから除外する。

従って今回の必須scope（1/2/3/4/6、Linux Copilot、完了済み実Claudeライフサイクル、統合/保全/納品）は受入済み。これは全環境成功ではなく、担当AIの創作承認でもない。過去v1/v2のblocked判断/納品/ログ/Doneは当時の記録として保全する。

code/Skill/DB/API/testsは不変、新ホスト実行なし。正本へのscope追記は既存integrationの宣言入力のため旧currentがstaleになることを保存し、同じ既存統合commandで現在正本を再確認する（実装未変更でもhashだけ書き換えて旧実行と偽らない）。入力一致のsite全gateは出典/current/hash照合により再利用。関連contractは新しい文書入力へbinding更新する。監督自身のNode17全pass・各gate正常・archive整合・trailer・raw Red以外diff空白正常の確認も受領したが、それを担当自身の新規実行とはしない。rawログの元空白は改変しない。

新しい納品名は `/tmp/musubix7-item9-priority-hardening-v3-source.tar.gz`、`/tmp/shopping-dogfood-item9-priority-hardening-v3-source.tar.gz`、全file manifest/SHA256/画像一覧/最新commitsは `/tmp/musubix7-item9-priority-hardening-v3-delivery.json`。v3 stateは今回scope完了と将来pending/個別対象外を明示し、v1/v2を同名上書きしない。#15は将来pendingのためopen維持、今回blockerではない。公開/push/merge/release/worker_done送信なし。

v3実結果: `scope-v3/old-current-stale.json` と `old-contract-stale.json` に旧入力の拒否を保存。incomplete→現在全入力snapshot→manifestと同一の既存統合command→前後一致→record/checkを実施し、Node17/TS1/Python1/Rust1、構文/型/check全exit0、skip/ignored0。現在currentはok:true（28内容read/112723bytes）、contractはok:true（18/133440）。siteはcurrent全入力一致で既存10tests/静的gateを再利用、実行し直していない。`scope-v3/checks.json` に出典hashを保持。旧Skill/code/tests/examplesとsite実装・正本・旧item7にdiffなし。追加ホスト実行は行っていない。

### v2: Claude実ホスト受入の訂正

前報のClaude未実施理由はOrca worker禁止と許可済みnativeホスト実証を混同した誤りとして訂正する。認証済み実CLIを独立fixtureだけで2回（同一session resume）呼び、製品/siteコードを変更させていない。Claude Code2.1.332、実model `claude-opus-5-5`（モデル指定なし）、session `d24b5ebb-3185-43cc-9468-7e505bccad61`。Skill発見はinit.skills、読込はnative Skill成功とworkflow/hosts Readの実出力。全invocation/順序/モデル/command/結果/正確な権限拒否は `claude-v2/` に保存、認証runtime metadataとthinkingのみ除去したstreamを納品し元streamはprivate session artifactに保全する。

新規は先行する唯一のshipping正本REQ-SHIP-01/AI承認→stub→`node --test shipping.test.mjs` 実Red exit1（1pass/1fail、0!==5）→同一test Green exit0（2pass）。同session継続は正本へ先にREQ-SHIP-02を追加→新change shipping-express→旧2pass/新assertion fail（0!==7）→同一test Green3pass。両方skip0、test hash一致、両mjs構文成功。旧Done hash f260d7d7...0c03とphase1の全証跡bytesを保全。実セッションにTodoWrite/Task toolが提供されずSkill規定の短いhandoffで計画を保持した。初回の複合exit記録command2件は権限拒否され、単純な許可済みnative commandの実結果からexitを手動転記したと区別。認証回避やbypassフラグ/設定変更なし。subagent spawned0。

監督提供/model画面を保存し「Copilot Fusion ✓ ← High →」を確認。Autopilot/Allow Allは監督の別途実観測であり、この/model画面にはmode footerがないため自身が画面再観測したとはしない。詳細は [host-check](host-check.md)、`claude-v2/verified-observations.json`。Linux両ホスト検証済みでも他3OSが未検証なので項目5/Issue15はblocked維持。

v2ではhelper/Skill/tests/正本受入契約/site実装・DB・設定に変更なし。host-checkを含む製品contractのstaleを先に確認し、文書・実証の現在入力へbinding更新。製品current/site currentとsite contractの入力は不変のため、v1の全gate成功を照合して**再利用**（再実行ではない）。独立fixtureの最終3testsと構文は直接確認した。native runner生ログにはassertion出力の空白行末があり、`git diff --check` の該当指摘は実ログbytes保全のため整形せず、ログ以外の差分で通常の空白検査を適用した。v1 archive/manifestは上書きしない。新納品は `/tmp/musubix7-item9-priority-hardening-v2-source.tar.gz`、`/tmp/shopping-dogfood-item9-priority-hardening-v2-source.tar.gz`、最新commit/全file/SHA256/画像は `/tmp/musubix7-item9-priority-hardening-v2-delivery.json`。

新しい報告は本ファイルと `/tmp/work/artifacts/item9/report.md`。製品source `/tmp/musubix7-item9-priority-hardening-source.tar.gz`、site source `/tmp/shopping-dogfood-item9-priority-hardening-source.tar.gz`、SHA256/全file manifest/commit/画像の正確な一覧は `/tmp/musubix7-item9-priority-hardening-delivery.json`。Git管理対象のみから作りDB/auth runtime/secrets/node_modules/.git/dist/build/targetを除外。旧item7成果名を上書きしない。`/tmp`は長期保存領域ではない。項目5 blockedは納品で消えず、全6項目完了とは報告しない。
