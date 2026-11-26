# 任意の Orca 委譲プロファイル（#16 / item14）

2026-11-26、現時点の Issue #16 本文と今回の委譲指示を根拠に、実装前 **AI承認**（人間承認ではない）。
開始時 HEAD は `d007b4400c88f1132b0cff04e84e94ea4525e8d5`、同 commit を継承し clean。旧初期版から始めない。
この文書は製品の唯一の要件正本。導入先の機能仕様や native 計画は複製しない。

## 目的・範囲と判断

Orca から Copilot CLI 等へ任意で委譲するとき、何を渡し、何を実観測し、どの結果を受領するかを短く定める。
成功は以下の対応表、焦点テスト、実 Orca の通知再開、手動意味レビューで確認する。文言テストだけをホスト行動保証としない。
既存 Skill / references / helpers / README / tests / 3言語例 / item11・12 完了記録を確認した。
四原則に従い不足情報のみ調査し、通常設計を AI が判断する。既知の所有者方針は再質問しない。

選択肢は新しい検証 helper と、既存 helper を参照する文書プロファイル。
新 helper は scheduler・意味検証へ拡張しやすく、任意のホスト観測や真正性も証明できないため不採用。
共通 Skill の短い入口、日本語 reference、小さな JSON 例と既存 helper の隔離 fixture を選ぶ（AI承認）。
例の JSON は実行形式 / 新 manifest schema ではなく、人が依頼ごとに参照を埋めるもの。追加依存なし。
Orca なしの通常利用、既存 manifest、installer と helper API / DB / 共有設定は不変。
新 reference は既存 installer で両ホストに配置できる。編集保護を回帰確認し、無断上書きしない。

実装者はこの単一 Copilot CLI 1.0.116 ACP worker。process argv は `copilot --acp`。
ACP の model 表示・許可設定を native の Fusion High / Autopilot / Allow All と読み替えない。
文書中心の変更なので別 native 実装セッションは不要と判断し起動しない。native の実設定は not-applicable、
非公開の ACP 有効設定は unknown。仮に native を使用する場合の分離観測・必須未確認拒否は製品手順で定める。
今回の実委譲自身を開始・追加指示・待機 / 通知・同じ worker 再開の観測に用い、native 実行試験とは呼ばない。
製品の profile は特定モデル / モードを強制しない。依頼がそれらを必須にした場合は実観測まで受入を保留する。

対象外: item13 の分野選択 / 実装、既存 site / DB / preview、他 Issue、push / merge / release / main、
独自 runner / scheduler / planner / 監視 / 自動意味検証 / 自動真正性証明。Claude 実装・追加ホスト実行はしない。
macOS / native Windows は #15 の pending、WSL 個別検証は対象外。今回の阻害要因としない。

## 受入対応

| ID | 観測可能な受入条件 | TEST / 根拠 |
|---|---|---|
| REQ-ORCA-01 | 任意の薄い handoff に request/task/dispatch/item、root、source、正本/成功条件参照、操作範囲、実装/互換性検証役、成果/通知先を明示し長文を複製しない。日本語ガイドから参照できる。 | TEST-ORCA-PROFILE、例の手動レビュー |
| REQ-ORCA-02 | Skill source identity / 配置内容一致と実装 session 設定を分離。希望・過去・ACPをnative観測にしない。非公開はunknown、必須未確認は完了拒否、任意未観測の扱いは要求に従い明記、共有設定不変。 | TEST-ORCA-PROFILE、preflight反例手動レビュー |
| REQ-ORCA-03 | 実行・監督・受入を直交して記録。native終了≠worker完了、blockedを区別。既存 message/event/item/dispatch、通知再開と永続chat/dispatch対terminal-only寿命を説明。 | TEST-ORCA-PROFILE、今回の実Orca委譲記録 |
| REQ-ORCA-04 | receipt に入力/commit、実行/再利用/未実施、必須結果、制限/未解決、成果参照。既存 helper の照合範囲を使い成功文のみ/欠落/失敗/staleを拒否、意味と真正性の限界を明示。 | TEST-ORCA-ACCEPT、既存helper隔離fixture、手動意味レビュー |
| REQ-ORCA-05 | 追加指示/再開は request と最新入力/指示を照合、受領を確認し同じ session を再利用。重複実装/古い指示を避け、停止不明を勝手に置換/停止しない。 | TEST-ORCA-PROFILE、実追加指示/通知再開 |
| REQ-ORCA-06 | GitHub Issue は製品自身だけ、dogfood はローカル記録。秘密/認証/private raw logを転送/納品しない。 | TEST-ORCA-PROFILE、納品entryレビュー |
| REQ-ORCA-07 | 通常Copilot/Claude・既存manifest/導入方式と後方互換、profile任意、新helper/依存/実行基盤なし。開始/追加/待機通知/再開と成功/未完受入を種類を区別して残す。 | TEST-ORCA-INSTALL、既存Node回帰、実証報告 |

## 例・反例 / 計画と影響

- 必須 native mode が未公開なら unknown のまま blocked。任意の細部が未公開なら依頼の明示した許容規則と制限を記し、勝手に必須へ/成功へ変えない。
- native が終了しても evidence の stale やレビュー未完があれば受入中 / 未完了。同時に監督が通知待ちでも native は実行中でよい。
- 同じ request の revision 2 を受領した既存 session に revision 1 を再適用しない。通知 receipt は読了 / 開始確認とは別。
- helper が pass でも手書き結果の真実性、宣言入力の網羅、仕様の意味的充足は担当者が確認する。

native task はこの worker の todo: 正本→焦点Red→文書/例Green→実通知再開→必要回帰/レビュー→commit/納品。
旧 Done、四原則の要件は不変。新規 optional reference とその入口のみ設計を追加、test はその差分と installer の実配置保護を追加。
コード / 保存形式 / API / data / config は不変。移行不要、不要なら profile を使わず従来経路を使える。
実入力・依存が不変な3言語例は既存 current を照合して再利用し、Node 共通Skill/導入テストは再実行する。
不明点が実質的に判断不能なら該当部分を保留して coordinator に一問ずつ確認する。
結果・実コマンド・指示識別・回数と時間・未観測範囲は `artifacts/item14/report.md` に追記し、当初判断と実結果を混同しない。
