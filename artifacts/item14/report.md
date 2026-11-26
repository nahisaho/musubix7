# item14 / Issue #16: 任意の Orca 委譲プロファイル

## 成果と範囲

基準製品 `d007b4400c88f1132b0cff04e84e94ea4525e8d5` と同一 HEAD / clean を開始境界で確認し、同 commit を継承して実装した。初期公開版からの作り直しではない。現時点の #16 本文を `gh issue view` で取得し、[唯一の正本](../../.sdd/specs/orca-handoff.md) に目的・成功条件・根拠・除外・影響・REQ/TEST・設計比較と **AI承認** を実装前に記録した。人間承認とは扱わない。

共通 Skill / README から [日本語の任意プロファイル](../../.github/skills/sdd-tdd/references/orca-handoff.md) を参照できる。薄い handoff と未完了 receipt の例はこの reference の二つの JSON block だけ。依頼の正本・長い指示・native 計画を複製しない。通常の判断はAIが行い、実質的に判断不能な部分だけ確認する。

新しい helper、manifest schema、依存、scheduler、監視、runner、planner、意味検証 / 真正性証明 engine は追加していない。既存の evidence / contract / tdd / context / installer を参照し、照合できる範囲と限界を明示した。変更は reference 一つ、入口、関連テストと今回の仕様・証跡だけ。既存 API / DB / 設定 / 旧Done は不変。

実装者は同じ GitHub Copilot CLI 1.0.116 **ACP worker** 一つ。native / Claude / subagent / helper worker の追加起動なし。実装前のAI判断に加え、coordinator の実返信 revision 2 も「文書中心の変更は同じACPで実装、実証だけのnative不要」と確認した。native の Fusion High / Autopilot / Allow All は **未観測**。希望値・過去値・ACP値で代用しない。別nativeを利用していないため、その終了通知を設定したという主張もしない。

item13 の分野選択 / 実装、既存 `/tmp/work` site / DB / preview、他 Issue、push / merge / release / main は触れていない。既存siteの稼働 / DB保全を再試験したという主張ではなく、今回の操作対象に含めなかった。四原則は適用し、再設計しない。

## REQ・受入対応と自己意味レビュー

| Issue #16 の受入 / REQ | 実装と根拠 | 判定 |
|---|---|---|
| 薄い形式・日本語 / REQ-ORCA-01 | reference §1、二つの参照中心JSON例、実依頼の `handoff.json`。request/task/dispatch/item/root/source/正本・成功条件/操作/役割/成果・通知先。TEST-ORCA-PROFILE。 | 充足 |
| Skill配置と実設定の分離 / REQ-ORCA-02 | §2。source label と内容hashを区別。session / 時刻 / 根拠付きの required/optional 観測、非公開unknown、必須unknown拒否、任意の扱いは要求に従う。nativeとACP・希望・過去を混同せず共有global/auth変更なし。手動反例レビュー。 | 充足、native実機設定試験ではない |
| 実行・監督・受入 / REQ-ORCA-03 | §3 の三軸。native終了≠worker全体完了、実行中+監督通知待ちが共存。永続chat/dispatchとterminal-only mailboxを区別。既存message/event/item/dispatch、通知再開と最終worker_doneを使用。実Orca観測は次節。 | 充足、全native lifecycleの実証ではない |
| receipt・未完拒否 / REQ-ORCA-04 | §4、既存evidence currentへの参照。TEST-ORCA-ACCEPTの隔離模擬fixtureで正常 / missing / incomplete / failure / skip / command差 / hash欠落 / staleを確認。意味・真正性・申告 / 宣言網羅の限界を明示。 | 充足、機械的な受入engineではない |
| 追加・再開 / REQ-ORCA-05 | §5。request/revision/最新入力・指示hashを照合、本人受領後に同session再利用。古いrevision/同revision内容差は保留、停止不明の勝手な置換/停止禁止。今回revision 2の実受領・同worker再開。 | 充足 |
| Issue / 機微情報 / REQ-ORCA-06 | §1。製品自身だけGitHub Issue、dogfoodはローカル記録。今回#16だけ更新、DB・認証・private raw session logを納品しない。sourceは明示した製品パスと今回証跡のみ、旧host証跡を再配布しない。 | 充足 |
| opt-in・互換 / REQ-ORCA-07 | 共通Skill/READMEの任意リンクだけ。既存manifest/手動導入・installer/通常Copilot・Claude利用は不変。TEST-ORCA-INSTALLで新referenceの両配置一致/編集保護、既存Node回帰でcopy/link/adopt・旧helperを確認。 | 充足、Claude実session追加なし |

手動レビューでは次の反例を文書の規則へ照合した。これらを自動テスト / 実ホスト試験とは数えない。

| ケース | 期待判断と文書の整合 |
|---|---|
| sourceラベルだけ新しい / 配置hashが違う | 最新版・同一と受領しない。preview / metadata / 実内容を照合する |
| 必須native modeが非公開 | unknown / blocked。ACP希望値を代用しない |
| 任意の内部modelが非公開、依頼はunknown許容 | unknown と制限を記し進行可。必須成功へ格上げしない |
| native終了、監督は受入中、currentはstale | 未完了のまま。native終了でworker_doneを返さない |
| 同じrequestのrevision 2受領後にrevision 1が届く / 停止不明 | 古い指示を再適用せず、不明Agentの代替起動/強制停止をしない |
| helperがpass、意味レビューや必須session観測が欠ける | ファイル整合だけで全体完了にしない |

自己差分レビューは機能完了境界で一括取得した tracked diff と、新規正本/reference/例/記録の直接読みにより実施。依頼外変更・新helper・新実行基盤・互換性破壊なし、未解決指摘なし。独立reviewerは今回起動していない。自己レビューを独立レビューやホスト動作保証とはしない。

## 実 Orca 委譲・待機・通知・同session再開

正本の作成後、実通知実証を独立todoとして **実装前** に実施した。当初の概略計画にあった「Green後の通知実証」より先に実施したが、正本先行と依存関係は不変。生のsessionログを転載せず、必要な識別と観測根拠のみ `orca-observation.json` に保存した。

| 実際の観測 | 根拠 |
|---|---|
| 開始 | Task `task_a483628051bd` / Dispatch `ctx_f7d6543c05d8` / item14、開始 `2026-11-26T13:32:25Z`。実preambleと `dispatch-show` のassigneeが同じsession `05e8cf6f-4791-43ca-9aba-a18eeb10c9b3`。CLI versionと親process `copilot --acp` を実観測 |
| 追加指示を依頼し待機 | `ask` の実receipt `msg_74f61ae18f3a` は pending:true / turn終了指示。その通りturnを終了。worker_done / polling / 置換起動なし |
| 通知・revision 2追加指示 | `2026-11-26T22:34:45.407+09:00` に実返信 `msg_48ea8d690185` が同じchatへ到着し自動再開。request/task/dispatch/revision、入力SHA、同session再利用、item13非着手を明示 |
| 最新入力照合・受領 | 再開後、既存evidence snapshotで正本SHA256 `34a3eea11fce639e41cf3181e1f87557b929a6722498f80a001ee0dd78255759` を再計測して一致。実reply `msg_9939a61067db` でrevision 2と同worker継続を受領確認 |

coordinator は hash を「担当申告の受領値、coordinatorの再計測ではない」と明示した。私の再計測とcoordinatorの独立検証を混同しない。実際にturnを終えた後の通知受信・再開であり、状態文字列の存在テストではない。今回のchat/dispatch実証を、terminal-only mailboxの閉鎖耐久性、全Orcaバージョン、native実行中との物理並列の実試験へ一般化しない。

最終的な成功受入は下記の現在結果と手動レビューに基づく。模擬fixtureの未完/成功受入と、この実dispatchの最終完了は別であり、途中で全体worker_doneは返していない。

## 検証・実行 / 再利用 / 未実施

Linux / Node v24.22.1。正本と実assertionを先行し、最初から既存evidenceの **incomplete記録→実行→実測結果record** を利用。後付け記録のために同じ全gateを再実行していない。

| 分類 | command / 結果 / 時間 | 保存先 |
|---|---|---|
| 実行: 静的assertion Red | `node --test --test-name-pattern=REQ-ORCA tests/skills.test.mjs`、3件すべて `ERR_ASSERTION`、exit 1、skip 0、wall 0.12秒。欠けていたoptional入口へのassertionで失敗し、import/setup失敗ではない | `red.log` / `red-result.json` / `red-inputs.json` / `red-time.txt` |
| 実行: 同一test Green | 同じcommand、3件成功、exit 0、skip 0、wall 0.139582417秒。test SHA256はRedと同じ `4c431578e2bc8299193cb0d84ac25e585bc9b652668a1f26145a7302fce2abe0`。Green前後の全宣言入力hash一致 | `green.log` / `green-inputs.json` / `green-result.json` |
| 実行: 必要回帰・構文 | `node --test tests/evidence.test.mjs tests/skills.test.mjs && node --check tests/skills.test.mjs`、21件成功、skip 0、exit 0、wall 2.42955366秒。前後の全宣言入力hash一致 | `regression.log` / `regression-inputs.json` / `regression-result.json` |
| 実行: current照合 | `.sdd/verification/item14/manifest.json`、focused と regression の current が成功・最新入力一致。最終照合 `ok:true`、27内容read / 181664 bytes | `verification-observation.json`、正本からのmanifest参照 |
| 再利用: 3言語 | `.sdd/verification/item11-product-languages/manifest.json` の現在証跡照合 `ok:true`、16内容read / 15874 bytes。仕様・実装・test・設定・lockと正確なcommandは不変。元TypeScript test/typecheck、Python test、Rust test/checkの成功を再利用し再実行しない | `language-reuse.json` と参照された元current |
| 未実施 / 不要 | nativeモデル/mode/permission、別native / Claude実セッション、別OS、既存site/DB/preview試験。新依存なし、helper実装不変なので5helper構文検査を反復しない。製品にformatter/linter設定なし | 制限として本節とreceiptへ |

焦点テストの種類は、profile入口/JSON例/文面の **静的検査**、receiptのevidence参照先への **合成currentによる模擬受入**、実installerを使う **隔離fixtureの配置/編集保護**。成功を模擬したcurrentは実コマンド実行の証明ではない。fixtureは各testの専用一時ディレクトリだけを後始末する。既存suiteの contract / tdd / context 回帰も21件に含まれる。今回は新たな意味validatorやhandoff用checkerを追加しない。

Red時にはまだ新referenceが存在しないため、`red-inputs.json` は当時存在するspec/test/entryだけを保存。Green/currentは新referenceとhelper依存を含む完全な宣言集合。Red記録の入力不足を成功へ昇格せず、履歴として保存している。旧item12のSkill/test結果は変更入力に対してstaleなので再利用しない。今回の成功は新item14 currentで確認する。後から追加した本報告/配送用記録はrunnerが読まないため宣言入力を変えず、検証を不必要に反復しない。

## 観測可能な効率と限界

この報告確定前の明示Gitは **6起動**。開始境界のstatus/rev-parse/merge-baseを一括commandにまとめ、機能完了境界はNUL statusを一括保存し、tracked diffとdiff --checkを一回ずつ取得。statusの生Bufferを同一実行の選定に使い、ファイルごとのGit / 全履歴 / 分割ls-files / 近接diff --stat重複はない。これら6起動の個別wallは未計測。保存/clean/最終SHA/source archive境界の追加分は外部 `efficiency-observed.json` に実回数・目的・時間を記す。Gitの内部起動や他processを含む全環境総数ではない。

top-level native test commandは Red / Green / 統合の **計3回**、別途統合内に変更testの構文検査1回。3言語再実行0、新依存導入0。current gateはfocused Green後、3言語再利用、最終統合後の計3回で、これらはnative test再実行ではない。evidence recordは合計6回（初回incomplete、Red実結果、Green前incomplete、Green実結果、回帰前incomplete、回帰実結果）。test内部のhelper呼出や子processの総起動数は集計していない。時間は上表のprocess wallで、Git個別時間 / OS物理I/O / 全作業のCPU時間は未観測。

以前のitem11とは変更規模・作業・観測範囲が異なるので改善率を断定しない。read-only discoveryの `orca session --help` はそのcommandがなくexit 1、その後version-matched guideの既存orchestration / agent操作を参照した。製品bugや成功検証として数えない。文書・機械照合はホストの遵守 / 意味 / 真正性の保証ではない。

## 保存・再導入

最終修正SHAは、循環する自己hashを避けて外部 item14-delivery の `delivery.json` / `receipt.json` に保存する。local commitには指定Co-authored-byを付け、保存後のcleanを確認。push / PR / merge / releaseはしない。#16には全受入根拠・修正SHA・未push・未検証範囲をコメントし、実際の充足を確認してからCloseする。

item13へ渡す元は **外部deliveryに記録された今回の最終SHA**、source root は `/home/nahisaho/orca/workspaces/musubix7/orca-handoff/.github/skills/sdd-tdd`。対象rootに対し既存installerで `preview <source-skill> <target-root> copy|link <final-SHA>` →差分確認→ `apply`。導入先で編集/unknown baselineなら上書きせず、既存 [安全な導入・更新](../../.github/skills/sdd-tdd/references/helpers.md#安全な導入更新) に従う。既存導入方式も使える。source treeを参照しただけで実装session設定まで確認済みとはしない。

納品は今回のreport、receipt、source archive、**source全entry hash**、成果manifest。sourceは `.github` / `.sdd` / README / `.gitignore` / tests / examples / docs / `artifacts/item14` の選択パスから最終commitをarchiveする。過去itemのraw/sanitized host transcript・auth関連資料を再配布しない。DB / 認証 / `.git` / private raw session logは含めない。archiveの全entryを列挙しhashと現在ファイル内容を照合、配送bundle内全fileのhashも保存する。hashは内容照合であり署名や真正性保証ではない。

**未解決の今回必須残件なし。** native設定は未観測・非使用、macOS/native Windowsは既存#15の将来pending、WSL個別検証は対象外、Claudeの今回実sessionも未実施。これらを全環境成功とは記録しない。
