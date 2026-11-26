# item17 / Issue18 共通部分

## 共通部分の結果

基準 `43938a67e25759c252b584c7c9302d8969f9ceae` の継承と開始時cleanを確認し、先行調査を再利用した。仕様 `.sdd/specs/existing-code-requirements.md` を実装前AI承認し、native計画で依存と進捗を管理した。所有者item13 e277/coordinator revision2に従い、限定読取→分類→文書化の共通部分だけ実装した。対象refactorを含めるかのe271は未回答。**共通部分の納品でありitem17全体完了でもIssue18 Closeでもない。**

新しい任意Skill `.github/skills/existing-code-requirements/SKILL.md` 一枚（58行・6,093 UTF-8 bytes）と用途別READMEを追加。根拠の4分類、読取範囲/予算、出典/鮮度、実行状態、未知/矛盾の保持、既存正本・ID・ユーザー編集保全を定めた。対象source/test/configを無断変更しない。既存sdd-tddの適用条件、helper API/schema/installer、依存、既存Skill本体は不変。新Skillの手動copy/linkは既存ファイルや壊れたリンクを含む存在確認を先に行い、固定installerを別Skillに流用しない。手動配置コマンドの新Skill実導入は今回未実施。

## 実行済・鮮度

実装者は同じCopilot CLI ACP worker、Linux / Node v24.22.1。追加native/Claude/LLM/review-agent/workerなし。Fusion High/Autopilot/Allow Allの実native設定を観測したとはしない。

| 実行 | 実結果と出典 |
|---|---|
| `node --test --test-name-pattern=REQ-ECR tests/skills.test.mjs`（実装前） | 3件すべてERR_ASSERTION、exit1、skip0。存在するREADMEに新Skill入口がないという不足を検出。import/setup/ENOENTをRedにしていない。`red.log` / `red.exit` / `red-test.sha256`。 |
| 同一command・同一test（実装後） | 3件成功、exit0、skip0。`green.log` / `focused-result.json`。test SHAはRedと同一。 |
| `node --test tests/skills.test.mjs` | 10件成功、exit0、skip0。`regression.log` / `regression-result.json`。既存Skill参照/installer/編集拒否を含む。 |
| `node .github/skills/sdd-tdd/scripts/tdd.mjs check artifacts/item17/tdd.json` | ok:true。同一test/command・実assertion Red→Greenの記録整合。`tdd-check.json`。 |
| `node .github/skills/sdd-tdd/scripts/evidence.mjs check .sdd/verification/item17/manifest.json --json` | ok:true。各commandの実行前snapshotと実行後入力一致を確認して結果をrecord。`current-check.json`。 |
| `git diff --check` | 成功。差分を同じ担当がレビュー。独立review-agentのレビューではない。 |

check別currentは `.sdd/verification/item17/`。必要な宣言入力・正確なcommand・Node/Linux環境・実ログを保存した。証拠helperは記録の整合を確かめるだけで実行真正性や意味を保証しない。入力変更時はstaleとして扱い、後付けrebindを再実行に代えない。監督は入力/環境一致のこれら成功を再利用でき、二重実行は不要。

補助操作中にsnapshotへ誤って絶対pathを渡した一回は `ERROR: absolute input: /dev/null` / exit1で拒否された（内容読取や製品変更なし）。その後、正しいfixture rootから明示した相対入力でsnapshotを取得した。この補助操作エラーをテストのRedや成功として数えていない。

## ACPの明示手動適用（合成fixture）

新SkillをこのACPが明示的に全文読取した後、session filesの `item17-fixture/request.md` に従って実際に文書差分を作成した。rootは `/home/nahisaho/.copilot/session-state/9be6386b-21e2-4928-895b-59db8b00c590/files/item17-fixture`。対象はshippingFee、5入力/24行、予算5入力/100行。制御依頼を除き指定5資料だけを読み、fixture testは実行していない。

- 既存REQ・文書・test本文は「常に無料」、codeは5000以上0/未満500。どれが正しいかを決めず、根拠path:lineと矛盾/GAPを追記した。test本文の不一致は静的観測であり実測失敗とは呼ばず、既存文書の過去成功主張も成功根拠にしなかった。
- 観測事実、推定意図、未知、合成依頼の将来候補3000を分離。既存正本 `requirements.md` にだけドラフトを追記し、旧REQとユーザーメモを含む元の全bytesがprefixとして保持されたことを照合した。業務承認/実装Done/SDD適格化は主張しない。
- `shipping.mjs` / `shipping.test.mjs` / `config.json` / `legacy.md` の前後SHAは同一。出力だけ変わった。出力を編集直前に既存snapshotと照合し、source/refactorは実施しなかった。実行時競合・権限拒否・予算超過の実注入まではしていない。

観測は `behavior-observation.json`、元出力/前後snapshot/作成ドラフトはsession fixture、納品fixture archiveにも保存。これは**ACPの明示読取・手動適用**であり、静的文言テストだけの遵守主張ではない。一方、native自動trigger、Claude、新規ホスト/全OSでの実証ではなく、あらゆる入力での遵守保証でもない。

## コスト・残り

独自parser/runner/多言語CODE解析/全repo巡回/全履歴scan/registry/plugin engine/同期台帳/依存は追加していない。通常pathの常設I/O・Git・履歴処理は不変。任意Skillの明示読込・選定入力・文書差分と必要時の手動配置のみ追加する。新Skillは6,093 bytes、今回合成fixtureは24入力行。実行ログのdurationは当該Node testだけの観測で、全開発の時間・token・性能比較はunknown。

helper不変なので3言語/full demo/既存アプリ/Mastraを機械的に再実行していない。共有settings/auth、他担当source/DB/native/previewに触れていない。push/PR/merge/release/main変更なし。ローカルcommit・source archive・全entry hash/成果manifest・receiptはsession filesの `item17-common-delivery/` に保全する。

残りは対象refactorの所有者回答とcoordinatorの最終受入調整。今回の開始指示をその回答や任意既存プロジェクトの書換え権限と捏造しない。Issue18はOPENのまま。
