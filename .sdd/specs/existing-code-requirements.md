# 既存コード由来の要件定義 Skill（#18）

実装前AI承認: Copilot ACP、2026-11-27。人間承認ではない。共通部分の基準は完成版 `43938a67e25759c252b584c7c9302d8969f9ceae`、変更IDは `issue18-common-1`。所有者item13 e277/coordinator revision2ではe271の範囲が未回答だったため共通部分だけを先行し、`17defc0ae222946ca9dad711c4f9b7da84d8af8e` に保全した。以下は所有者item17 e282「指示により、リファクタリングも実行できるようにします。」とcoordinator revision3による変更 `issue18-opt-in-refactor-1` の実装前AI承認を含む。開始指示だけを範囲回答と扱ったわけではない。

## 目的・対象外

独立した任意Skillで、指定した既存コードを限定読取し、根拠と未知を区別した要件定義書を作成する。既定の文書作成では対象source/test/configを変更しない。利用者の明示指示がある場合だけ、下記の限定契約で振る舞い保全refactorも実行できる。文書作成の前提にコード変更を強制しない。既存sdd-tddの新規開発／完成記録あり継続開発条件は維持し、自動前処理にしない。無断変更、全repo/全履歴走査、専用parser/runner、依存・helper API/schema・installer変更は対象外。

## 受入条件

| ID | 観測可能な条件・例と反例 | 検証 |
|---|---|---|
| REQ-ECR-01 | 独立したexisting-code-requirementsの名前・descriptionと有効な参照を持ち、READMEが任意用途と両hostへの編集保護付きcopy/linkを案内する。sdd-tdd固定installerへ別Skillを渡さず既存導入を保全する。 | TEST-ECR-ENTRY |
| REQ-ECR-02 | root/機能/入口/除外/出力先/読取予算を先に定めnative検索/読取を段階的に行う。観測事実/推定意図/未知/要求された将来状態とpath:line/symbol/test、時点/鮮度、実行/未実行/失敗/skipを区別する。test本文や現行挙動だけで業務要件・成功と断定しない。 | TEST-ECR-EVIDENCE、ACPシナリオ |
| REQ-ECR-03 | 既存正本は限定差分・既存ID/ユーザー編集保全、なければ合意した文書をドラフトとする。矛盾/重大な意味の不明/競合/アクセス不能/予算不足は該当断定・変更を止め、分かる共通部分は継続する。source/test/configを無断変更せず、文書完成を実装Done/業務承認/SDD適格化としない。refactorは明示依頼時だけREQ-ECR-04で扱う。 | TEST-ECR-SAFETY、ACPシナリオ |
| REQ-ECR-04 | 明示指示時だけ対象/目的/許可範囲/保つ外部挙動・API・データ・設定/不明点/影響/受入を先に定義し、実Green baseline→限定refactor→同一testと必要な回帰Greenを観測する。失敗/欠落/skip/実行不能や保全判断不能なら該当コードを変更しない。矛盾を勝手に修正せず別bugfix/featureと分離し、test期待を都合よく変更しない。文書の根拠/時点を更新し、既存ID/編集を保全する。 | TEST-ECR-REFACTOR-CONTRACT、TEST-ECR-REFACTOR-STOP、ACP Green→Green/停止シナリオ |

## 最小設計・影響

Skill一枚とREADME、既存tests/skills.test.mjsの焦点ケースで構成する。別reference案より一枚を選び、共通interview/SDD手順を複製しない。完成記録のある対象は既存sdd-tddを明示ロードして差分フローを再利用する。仕様のない既存コードはドラフトだけでその条件を満たしたとせず、新Skill内の限定refactor契約を使う。runner/記録形式は新設しない。単独手動導入可能とし兄弟Skillの相対参照を必須にしない。installer汎用化案は今回不要な互換性・baseline変更を生むため採用しない。

要件・仕様・設計・native計画・tests・READMEは本変更で更新。既存sdd-tdd仕様、API、保存データ/DB、設定、helper、依存、旧Doneは影響なし。独立Skillは既存ファイルのない配置だけへ手動導入し、既存編集がある場合は停止する。移行・削除・自動rollbackは不要。

## 計画・検証と限界

host native計画で仕様→焦点test Red→同一test Green→ACP行動シナリオ→静的回帰/差分レビュー/保全を管理する。追加する3ケースは実装前に実行し、missing file等ではなく存在するREADMEの不足をassertion Redとして確認する。fixtureやimport/setup failureはRedに数えない。

焦点commandは `node --test --test-name-pattern=REQ-ECR tests/skills.test.mjs`、回帰は `node --test tests/skills.test.mjs`。最終Greenに関係するSkill/README/test/本仕様を宣言入力とし既存current evidenceで鮮度を照合する。helper不変のため3言語/full demo/別アプリを反復しない。

session fixtureに矛盾する既存文書、実行していないtest、ユーザー編集済みの出力を用意する。このCopilot ACP自身が新Skillを明示読取・適用し、根拠付きドラフト、未知/矛盾保持、ユーザー記述とsource/test/configの不変を確認する。静的テストをagent遵守の証明にせず、この行動確認もnative自動trigger/Claude/全OS実証とはしない。追加native/LLM/review-agentは起動しない。

通常gate/既存SkillのI/O・Git・履歴処理は不変。新Skillの明示読込と選定入力・必要な検証/変更・文書編集・手動配置のコストのみ追加。時間/token/他host性能は未計測。共通部分の旧Doneと証拠は保全し、現在入力への成功に自動昇格させない。

## revision3の最小計画・受入

REQ-ECR-01〜03の意味とIDは維持し、REQ-ECR-04だけを追加する。新Skillのopt-in契約に対する少数の静的testで同一testのassertion Red→Greenを記録する。対象コードのrefactor自身は人工Red不要で、Green→Greenと明確に区別する。焦点commandは `node --test --test-name-pattern=REQ-ECR-refactor tests/skills.test.mjs`、必要な静的回帰は同ファイル全体。関連するSkill/README/test/本仕様の変更で旧currentはstaleとなるため、新しい `.sdd/verification/item17-refactor/` に現在入力で実行結果を保存する。

このACPが更新Skillを明示読取し、session fixtureで明示指示・小コード・実baseline成功→限定変更→同一test成功と、失敗baseline時の無変更/保留を観測する。testの都合よい変更や合成失敗を製品bug/新機能Redに数えない。文書既定もSkill本文が変わるため小fixtureへ限定再適用し、旧出力/ID/編集とsource不変を確認する。session専用rootでREADMEのcopy/link、既存編集拒否を確認する。static/ACP/native自動trigger/Claude/OS保証は区別する。

仕様・設計・計画・test/READMEを今回更新、対象プロジェクトの実sourceは合成session fixture以外変更しない。API・データ・設定・helper・依存・既存sdd-tddの条件は不変。新revision納品は旧納品を上書きせず、製品sourceのallowlistと今回の証拠/fixtureのみを配送し、無関係な旧artifact・秘密・DB・raw sessionログを除外する。ローカルcommitは保存するがIssue18/item17の最終Close/Doneはcoordinatorの受入後に任せる。
