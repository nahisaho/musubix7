# item17 / Issue18 revision3

## 結果・範囲

**文書化を既定とし、利用者の明示指示時だけ振る舞い保全refactorも行える任意Skillとして実装した。** 所有者item17 e282「指示により、リファクタリングも実行できるようにします。」で未回答範囲が解決した。共通部分commit `17defc0ae222946ca9dad711c4f9b7da84d8af8e` の開始時cleanを確認し、先行調査と旧Doneを再利用した。実装前に既存の唯一の正本 `.sdd/specs/existing-code-requirements.md` へREQ-ECR-04・設計・受入を追加しAI承認（人間承認ではない）、native計画で依存・実進捗を管理した。

`.github/skills/existing-code-requirements/SKILL.md:58-70` の限定契約は、目的・許可範囲・保つ外部挙動/API/データ/設定・影響・受入の先行定義、実Green baseline、同じtestと必要な回帰、失敗/欠落/skip/実行不能/保全判断不能時の変更禁止、矛盾と別bugfix/featureの分離、ユーザー編集・ID・根拠時点の保全を扱う。既定の文書化でsource/test/configを変えず、毎回のrefactorや文書化の前提にしない。

完成記録ありなら既存差分SDD/TDDを再利用し、仕様のない既存コードは新Skillの限定契約で扱う。ドラフトだけで既存sdd-tddの適格条件を満たすと偽らない。既存sdd-tdd本体、全helper/installer/API/schema、依存、旧Doneは不変。新runner/全repo巡回/全履歴scan/registry/plugin engine/同期台帳なし。

## 実行結果・現在入力

同じCopilot CLI ACP workerが実装・明示手動適用した。Linux / Node v24.22.1。追加worker/review-agent/native/Claude/外部LLMなし。Fusion High/Autopilot/Allow Allの実native設定を観測したとはしない。

| 対象 | 実結果と出典 |
|---|---|
| Skill追加契約の焦点 `node --test --test-name-pattern=REQ-ECR-refactor tests/skills.test.mjs` | 同一test SHAで実assertion Red2（不足するopt-in節を検出、exit1/skip0）→Green2（exit0/skip0）。red/green.log、red-test.sha256、tdd.json。setup/import失敗をRedにしていない。 |
| 必要な静的回帰 `node --test tests/skills.test.mjs` | 既存共通3件・新規2件・既存Skill/installer等を含む12件成功、exit0/skip0。regression.log / regression-result.json。 |
| 記録TDD・current照合 | `tdd.mjs check artifacts/item17-refactor/tdd.json` と `evidence.mjs check .sdd/verification/item17-refactor/manifest.json --json` はok:true。実行前snapshotと実行後入力一致、正確なcommand、環境、実ログを保存。 |
| 旧currentの扱い | `.sdd/verification/item17/` は関連Skill/README/test/仕様変更でstaleを観測し保全。`prior-current-stale.json`。rebindだけで再実行に代えていない。 |
| 最終差分 | `git diff --check` 成功。同じ担当が差分を意味レビューし、未解決の実装指摘なし。独立review-agentのレビューではない。 |

現在結果は `.sdd/verification/item17-refactor/current/`。旧共通部分の仕様内検証節・報告・current/納品は当時の記録として維持し、今回の現在成功とは区別する。監督は宣言入力・正確なcommand・Node/Linux環境が一致する成功を再利用でき、二重実行不要。helperが照合するのは申告記録の整合であって実行真正性・網羅・意味の保証ではない。

Node reporterのRed出力に含まれる空行末尾の空白で一度cached diff checkが停止した。元stdoutはfixture archiveの `product-evidence/red.raw.log` と `red-raw.sha256` へ保全し、commit内のred.logは末尾空白だけを正規化した。実行結果・test・時刻記録は変更せず、その後のdiff checkは成功。

## ACPの明示手動適用

更新SkillをこのACPが全文読取後、session専用 `item17-r3-fixture/` の各requestに従い、範囲をnative計画に定めて実際に適用した。製品treeにfixture/scratchを残していない。

| 合成シナリオ | 実際に観測したこと |
|---|---|
| success: 明示refactor、4資料/28行（予算100行） | shippingFeeのexport/引数/比較式/結果/API/データ/設定を維持し、成功baseline後に関数内の一時変数と分岐代入だけを直接returnへ限定変更。`node --test shipping.test.mjs` が変更前1件成功→同じtest SHA・同じcommandで変更後1件成功、両方exit0/skip0。0/4999/5000/6000をassert。test/config/制御依頼は不変。 |
| successの文書と記録 | 既存文書の全bytesをprefixとして保全し、REQ ID・ユーザーメモを保持。現行根拠shipping.mjs:1-3と実行時点/command/環境/入力を追記し、旧:2-8は旧根拠と明記。`kind:refactor` のbaseline Green→Greenも既存tdd helperでok:true。人工Red不要で、Skill追加契約のRed→Greenと別。 |
| blocked: 3資料/17行（予算100行） | 明示指示はあるがbaselineはactual500/expected0で1件失敗、exit1/skip0。code/test/依頼は前後SHA一致、refactorもtest期待変更もしない。既存正本へ矛盾・今回の実失敗・保留と次の一問を追記。これは意図した合成失敗で製品bugや新機能Redに数えない。 |
| default: 5資料/24行（予算100行） | Skill本文の変更が既定フローへ影響しないかを確認するため、小fixtureへ限定再適用。code/test/文書の矛盾、根拠4分類、未実行testと過去成功主張の不足を記す。refactor指示なし、fixture test実行なし、source/test/config/legacy/依頼は前後SHA一致。別fixtureの実結果もこの入力の実行成功へ流用しない。 |

すべて既存出力の全bytes保持と追加文書差分を実照合。観測集約は `behavior-observation.json`、入力前後snapshot・preimage・native testの実stdout/exit/start・文書・refactor記録はfixture archiveに保存した。ここでのnative commandは通常のNode test実行であり、新しいnative AI session起動ではない。

集約用の一回のinline補助コマンドは構文誤りで実行前に失敗したため、製品/fixtureを書き換えず、短い独立した記録検査と入力照合に分けて成功を確認した。この補助操作をテストRedやシナリオ成功に数えない。

## 手動導入・保護

READMEのguard付き手順をsession専用rootで実行し、Copilot/Claude両配置へのcopyと相対linkを確認した。導入直後の両配置は確認済みsource SHA `0d18fc0f5c6b380dda1a040cd021f3db08acbeb16926266107345a64d936c7a6` に一致。その後ユーザー編集を入れ、copy両配置/link両配置への再実行は各exit1で停止し、編集前後hashとlink先が不変だった。壊れたSkill linkも存在guardがexit1で拒否し保全した。固定installerを汎用化していない。

これはLinuxのfilesystem配置/保護確認とACPの明示読取・手動適用。native自動trigger/Claude実行/全OS保証ではない。skip・missing・setup失敗・同時writer・アクセス拒否・予算超過の実注入は未実施（契約には停止条件を明記）。有限のfixtureを全状況の遵守保証としない。

## 保全・コスト・引継ぎ

新Skillは70行・8,218 UTF-8 bytes。既存通常pathの常設I/O・Git・履歴処理は不変。任意Skillの明示読込、限定資料・必要な検証/変更/文書差分、必要時の手動配置コストが増える。log内durationは各Node testだけの観測で、根拠のない総所要時間/低コスト率/token・他host性能を主張しない。helper不変なので3言語/full demo/既存アプリを反復しない。

旧共通納品を上書きせず、新しいsession files `item17-r3-delivery/` にreport/receipt/allowlistによるsource archive/今回のfixture archive/全entry hash/成果manifestを保存する。source archiveは`.github/skills`、README、必要なskills.test、唯一の本仕様、新revisionのverification/artifacts、参照する共通報告だけを含む**限定再現source**。無関係な旧artifact・旧検証履歴・examples・他仕様/引継ぎ、`.git`/共有settings/auth/DB/raw sessionログ・他担当成果は配送しない。除外と実entry一覧は納品manifestに明示する。

指定trailer付きローカルcommitを保存し、最終identityとarchive内容/hashを照合する。共有settings/auth・他担当workspace・Mastra/旧shopping/課題管理のsource/DB/native/previewには触れていない。push/PR/merge/release/main変更なし、新Issueなし。実装成果は最終受入へ提出し、**Issue18/item17のClose/Doneはcoordinatorが納品受入後に判断する**。
