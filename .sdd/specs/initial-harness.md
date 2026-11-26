# 初期 SDD/TDD harness

承認: **AI承認**（本実装セッション、2026-11-26）。人間承認ではない。

## 目的・範囲
本人が新規 TypeScript/Node.js、Python、Rust プロジェクトを Copilot CLI または Claude Code で仕様駆動・テスト駆動開発する。既存プロジェクトの逆仕様化・移行、公開、汎用文書校正、独自エージェント実行基盤は対象外。

## 受入条件
| ID | 観測可能な条件 | 例 / 反例 | 検証 |
|---|---|---|---|
| REQ-INIT-001 | 不足する意図のみ一度に一問尋ね、目的、除外、受入条件、例・反例、仮定を一機能一正本に収める | 既知事項は質問しない / 回答を捏造しない | スキルと正本の目視確認 |
| REQ-INIT-002 | 安定ID、テスト対応、設計判断を正本に記録し、ネイティブ計画に依存と完了条件・進捗を記す | 未完了を完了にしない | スキルと正本の目視確認 |
| REQ-INIT-003 | 実 assertion failure を Red とし、同じテストを Green、必要なら Refactor する | import・compile error、skip、既存挙動の characterization は Red でない | [3言語共通の discount 正本](discount.md) と [実行記録](../../docs/verification.md#正本先読み後の3言語新規一時プロジェクト)。正本補完は元の Red/Green より後だが、別の新規プロジェクトで正本先読み後に再実証 |
| REQ-INIT-004 | 必須検証の最新結果が missing、failed、skipped、未実施、stale なら完了を拒否する | 関連入力変更は stale、無関係変更は再利用可能 | `tests/evidence.test.mjs` |
| REQ-INIT-005 | 影響・リスクに応じて編集時、機能完了時、統合前の検証を分け、全体 gate とレビューを明示する | 共通設定変更は範囲を広げ、過去の失敗を無関係な成功で消さない | `tests/evidence.test.mjs`、実測・差分確認 |
| REQ-INIT-006 | 両ホストが一つの共通スキル本体を利用し、差分は発見・操作だけとする | Claude に Copilot モデルを強制しない | `tests/skills.test.mjs`、導入手順、[ホスト差分](../../.github/skills/sdd-tdd/references/hosts.md)。公式確認と実利用を区別 |
| REQ-INIT-007 | 引継ぎに未完了、決定、実際の検証を記し、再開時に現在の入力と照合する | 古い成功を実行済みと報告しない | スキルと引継ぎの目視確認 |
| REQ-INIT-008 | 通常 gate は対象 feature の小さな manifest と必須 check 別 current、および宣言入力だけを読み、監査履歴を列挙・再生しない | 履歴を増やしても読込ファイル数・byte数が同じ | focused regression と履歴増加前後の I/O 実測 |
| REQ-INIT-009 | current は最新成功・失敗・未完了を表し、関連入力・command 変更、missing/corrupt/中断更新を拒否する | history の過去成功に fallback しない / 無関係変更は再利用可能 | `tests/evidence.test.mjs` |
| REQ-INIT-010 | 更新は監査記録を別保存し、全履歴監査は明示的な別手順にする | 通常 gate は破損した過去履歴も読まない。監査では破損を報告 | 更新・監査手順と focused regression |
| REQ-INIT-011 | 対象が明確な通常テスト・current 照合は Git を必要とせず、Git subprocess を起動しない | 非 Git の一時プロジェクトで snapshot/record/check を実行 | Git非依存回帰と process trace |
| REQ-INIT-012 | Git の変更集合が必要な境界だけで NUL区切りの一括取得を行い、同一実行内で共有する | 1ファイルと複数ファイルで同じ1呼出し。未追跡・削除・rename・空白/改行を保持、空/不明を成功としない | 専用 Git fixture の実証と検証手順 |

## 設計判断・仮定
- `.github/skills/` を唯一の配布本体とし、Claude はディレクトリ単位の相対 symlink で参照する。symlink が使えない場合はコピーし、更新時の差分確認を要する。
- 機械検査は宣言された必須チェック・入力と人が記録した実測結果の整合だけを見る。入力の選択、コマンド実行、skip 判定、仕様との意味的整合とレビューはエージェントの責務。改ざん防止ではない。
- 通常の判断は AI が承認する。未解決の製品意図や不可逆・高リスク操作の同意が必要ならブロックし、人間承認を捏造しない。
- 実ホストは Linux のみ。macOS、native Windows、WSL と Claude 実セッションは実施まで未検証。

## 受入仕上げ
2026-11-26、`0165d5d` 後の同一セッションで AI承認。discount の単一正本とホストの薄い操作差分を補完し、自作スキルを native tool でロードして適用する。既存の実行履歴や測定値は変更せず、後から作った正本を事前の仕様・承認と偽らない。完了 helper の読取専用独立レビューを一度実施し、実害の高確度指摘があれば同じ担当が最小修正する。関連入力が変わらない既存結果は再利用と明記する。

## current / 監査分離の追加判断
2026-11-26、`6025eab` 後、実装前に **AI承認**。所有者より musubix6 の `.sdd/tdd.jsonl` 肥大化と読込み遅延の報告を受領した。ただし本セッションが旧版の原因・速度を実測証明したものではない。

feature ごとに `.sdd/verification/<feature>/manifest.json`、`current/<check>.json`、`history/<一意ID>.json` を分離する。通常 check は履歴を参照せず、履歴監査だけ明示的な別コマンド手順にする。既存 `results` 配列方式は廃止し、過去結果を current に自動採用しない。DB、cache、runner、圧縮・回復機構は追加しない。

更新 helper は check 別の `current/<check>.pending` を排他的に作成し、incoming の監査保存、current の置換完了後に解除する。marker、破損・欠落は不完全。実コマンド実行前に必ず未完了を記録し、成功したら実行し、後から結果を記録する。中断 marker の自動回復はしない。同時 writer、入力選択、実行・skip の真偽、未宣言の環境、耐障害永続性・改ざん防止は保証せず、担当者が確認する。

## Git 取得の追加判断
2026-11-26、`0e47d7e` 後、実測・回帰追加前に **AI承認**。所有者から musubix6 の Git command 多用による遅延の報告を受領。本セッションが旧版を実測して証明した原因ではない。

helper は元々 Git 非依存なので動作変更しない。対象 feature/test/file は計画・引数・manifest を使い、ファイルごとに status/diff/rev-parse/ls-files を反復しない。必要な境界では現在の staged/unstaged/untracked を一括取得し、同じ実行の判断で共有する。別編集・別実行へ持越す永続 cache は作らず、HEAD 一致だけで結果の鮮度を認めない。入力内容・command・環境を照合する。変更集合からの自動影響解析は実装しない。不明は範囲拡大か未解決、空集合は検証成功ではない。
