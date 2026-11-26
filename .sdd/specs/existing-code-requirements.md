# 既存コード由来の要件定義 Skill（#18）

実装前AI承認: Copilot ACP、2026-11-27。人間承認ではない。基準は完成版 `43938a67e25759c252b584c7c9302d8969f9ceae`、変更IDは `issue18-common-1`。所有者item13 e277による開始指示とcoordinator revision2に基づく共通部分。e271の「文書のみ／対象refactorも含む」は未回答であり、開始指示をその回答としない。

## 目的・対象外

独立した任意Skillで、指定した既存コードを限定読取し、根拠と未知を区別した要件定義書を作成する。既存sdd-tddの新規開発／完成記録あり継続開発条件は維持し、自動前処理にしない。対象source/test/configの変更、自動refactor、全repo/全履歴走査、専用parser/runner、依存・helper API/schema・installer変更は対象外。未回答refactor分岐は保留する。

## 受入条件

| ID | 観測可能な条件・例と反例 | 検証 |
|---|---|---|
| REQ-ECR-01 | 独立したexisting-code-requirementsの名前・descriptionと有効な参照を持ち、READMEが任意用途と両hostへの編集保護付きcopy/linkを案内する。sdd-tdd固定installerへ別Skillを渡さず既存導入を保全する。 | TEST-ECR-ENTRY |
| REQ-ECR-02 | root/機能/入口/除外/出力先/読取予算を先に定めnative検索/読取を段階的に行う。観測事実/推定意図/未知/要求された将来状態とpath:line/symbol/test、時点/鮮度、実行/未実行/失敗/skipを区別する。test本文や現行挙動だけで業務要件・成功と断定しない。 | TEST-ECR-EVIDENCE、ACPシナリオ |
| REQ-ECR-03 | 既存正本は限定差分・既存ID/ユーザー編集保全、なければ合意した文書をドラフトとする。矛盾/重大な意味の不明/競合/アクセス不能/予算不足は該当断定・変更を止め、分かる共通部分は継続する。source/test/configを無断変更せず、文書完成を実装Done/業務承認/SDD適格化としない。refactorは別の明示依頼と既存適用条件の確認待ち。 | TEST-ECR-SAFETY、ACPシナリオ |

## 最小設計・影響

Skill一枚とREADME、既存tests/skills.test.mjsの焦点ケースで構成する。別reference案より一枚を選び、共通interview/SDD手順を複製しない。必要な後続変更時だけ既存sdd-tddを明示ロードし、その完成記録条件を満たすか確認する。単独手動導入可能とし兄弟Skillの相対参照を必須にしない。installer汎用化案は今回不要な互換性・baseline変更を生むため採用しない。

要件・仕様・設計・native計画・tests・READMEは本変更で更新。既存sdd-tdd仕様、API、保存データ/DB、設定、helper、依存、旧Doneは影響なし。独立Skillは既存ファイルのない配置だけへ手動導入し、既存編集がある場合は停止する。移行・削除・自動rollbackは不要。

## 計画・検証と限界

host native計画で仕様→焦点test Red→同一test Green→ACP行動シナリオ→静的回帰/差分レビュー/保全を管理する。追加する3ケースは実装前に実行し、missing file等ではなく存在するREADMEの不足をassertion Redとして確認する。fixtureやimport/setup failureはRedに数えない。

焦点commandは `node --test --test-name-pattern=REQ-ECR tests/skills.test.mjs`、回帰は `node --test tests/skills.test.mjs`。最終Greenに関係するSkill/README/test/本仕様を宣言入力とし既存current evidenceで鮮度を照合する。helper不変のため3言語/full demo/別アプリを反復しない。

session fixtureに矛盾する既存文書、実行していないtest、ユーザー編集済みの出力を用意する。このCopilot ACP自身が新Skillを明示読取・適用し、根拠付きドラフト、未知/矛盾保持、ユーザー記述とsource/test/configの不変を確認する。静的テストをagent遵守の証明にせず、この行動確認もnative自動trigger/Claude/全OS実証とはしない。追加native/LLM/review-agentは起動しない。

通常gate/既存SkillのI/O・Git・履歴処理は不変。新Skillの明示読込と選定入力・文書編集・手動配置のコストのみ追加。時間/token/他host性能は未計測。共通部分の納品はIssue18全体完了でもCloseでもない。
