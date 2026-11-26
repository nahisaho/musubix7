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

## 継続開発の追加仕様（issue #7）

2026-11-26、`c29f1eb26b32cdaf3ad1c44101e0c1e01666e82e` 後、実装前に **AI承認**。上記の初期範囲と実施履歴は当時の記録として維持する。現在の対象は新規開発に加え、musubix7 を利用して一度完成し、正本仕様・テスト・完了記録があるプロジェクトの継続開発とする。仕様のない既存プロジェクトの逆仕様化・レガシー移行は引き続き対象外。

| 新規ID | 観測可能な受入条件・例 / 反例 | 検証 |
|---|---|---|
| REQ-CONT-001 | 着手時に対象正本、完了状態、現行の実装・設定・関連テストを限定して確認し、元の Done と失敗履歴を残したまま新しい変更ID、依存、完了条件、進捗をホスト計画に記す。正本を複製しない。 | Skill・workflow の意味的確認、完成済み fixture の baseline と新規 tasks |
| REQ-CONT-002 | 機能追加は影響する正本の要件・AC・必要な設計をコードより先に更新して AI承認し、既存IDを維持、新挙動だけ新IDを付ける。実 assertion Red → 同じテスト Green → 必要な Refactor と影響回帰を行う。setup failure や既存挙動の記録を Red と呼ばない。 | fixture の仕様先行コミット、TEST-FEE-FEATURE の Red / Green とテスト hash |
| REQ-CONT-003 | バグ修正は Issue、正しい期待仕様と観測の区別、再現回帰 Red、最小 fix、同じテスト Green の順。正しい要件を誤実装に合わせない。仕様が誤り・不明なら先に解決する。 | issue #7 に明記した合成 fixture 事象、TEST-FEE-BOUNDARY と不変の正本 hash |
| REQ-CONT-004 | 挙動不変 refactor は既存 Green を基準とし、必要な設計・計画だけ更新し、同一テストと関連回帰を再実行する。人工 Red や無意味な要件変更はしない。未検証挙動は gap として区別する。 | fixture の Green 前後、変更差分と不変の正本・テスト hash |
| REQ-CONT-005 | 各変更で要件・仕様・設計・計画・テストへの影響と、変えない項目の理由を短く記す。API、保存データ・DB、利用者・既存設定の互換性を評価し、必要な場合だけ移行・rollback / 復旧と互換性テストを計画する。破壊・不可逆操作は勝手に実施しない。 | workflow のチェック観点と fixture の変更記録 |
| REQ-CONT-006 | 入力・command・設定・環境が関連する結果は失効し再検証、無関係な有効成功だけ出典を示して再利用する。中断再開時は旧 Done を証拠とせず current と入力を照合し stale を拒否する。通常 gate は履歴を再生せず既知の対象には Git 不要。 | fixture 2チェックの current と stale 拒否・再検証・無関係 check 再利用 |
| REQ-CONT-007 | Issue・REQ・変更task・TEST・修正commit・結果を小さく対応付け、未解決指摘と修正差分だけ再レビューする。Copilot / Claude は同じ手順を使い、意味判断や実行事実を helper の自動保証と偽らない。 | 既存 Skill 参照・コピー検査、独立レビュー、[実行記録](../../docs/verification.md) |

### 設計・影響判断

- 正本はこの追記と既存の各機能正本のみ。共通 Skill と必要な workflow / verification reference、README、既存の引継ぎ・実行記録を更新し、新たな task runner・自動影響解析・DB・常時 Git 監視・巨大台帳は追加しない。
- 説明の追加であり helper の実行契約、manifest / current / history の形式、API、保存データ、設定、既存利用者の新規開発手順は変更しない。移行・rollback や破壊的データ操作は不要。既存の検証と両ホストの参照整合を確認する。
- 完成済みの独立小 fixture は一言語・Node の native runner で実証し、既存の3言語デモを改変しない。意図的に注入する fixture の不具合は合成事象であり、実製品 bug として扱わない。通常の判断は AI承認、人間承認は捏造しない。

### 独立した新機能の正本の明確化

issue #7 の独立レビュー指摘を受け、手順の修正前に **AI承認**。REQ-CONT-002 の正本の更新には、完成済みプロジェクトにまだ正本のない独立機能を追加するとき、その機能の唯一の `.sdd/specs/<feature>.md` を実装前に新規作成する場合も含む。既存機能へ影響があれば該当する既存正本も更新し、正本を複製しない。既存 REQ の ID と過去の承認・Done・実行記録は維持し、必要な要件・AC の内容は実装前に更新できる。
