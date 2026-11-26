---
name: sdd-tdd
description: 新規 TypeScript/Node.js、Python、Rust 開発と、musubix7 で完成済みの仕様・テスト・完了記録を持つプロジェクトの変更単位 SDD/TDD に使う。
---
# 新規・完成後の SDD/TDD

明示REQ/TEST対応と変更入力bindingの任意検査は [contracts](references/contracts.md)。native計画・runner・意味レビューを置換しない。

記録上のTDD順序、安全な導入/更新preview、宣言依存とUTF8 byte上限による資料選択は [helpers](references/helpers.md)。利用できないホスト/OSは未検証として残す。

ユーザーの依頼と既知の情報を先に読み、通常の設計・実装判断は AI が行い、必要な仕様・設計の判断に「AI承認」と記す。人間の回答・承認を捏造しない。未解決の製品意図、必須アクセス不在、公開・リリース、破壊的データ操作、policy 弱体化などの同意が必要な場合だけ、ホストの質問手段で一度に一問尋ねる。応答できない実行環境では具体的 blocker として停止する。継続開発は musubix7 で一度完成し、仕様・テスト・完了記録がある場合に限る。仕様のない既存プロジェクトの逆仕様化・レガシー移行は対象外。

1. 新規は不足だけを確認して、機能ごとの唯一の `.sdd/specs/<feature>.md` に目的、除外、観測可能な受入条件、例・反例、仮定、安定 REQ ID とテスト対応、簡潔な設計判断・AI承認を記す。完成後の変更は関連する正本・完了記録・現行コード/設定・テストを限定して読み、正本を複製しない。必要時に [interview](references/interview.md) を読む。
2. 仕様からホストのネイティブ計画機能に作業、依存、明示的完了条件、実際の進捗を記す。完成済み task や失敗履歴を消して使い回さず、新しい変更IDと差分範囲を設ける。計画は仕様のコピーではない。利用不能なら簡潔な引継ぎに残し、scheduler を作らない。
3. 機能追加は新機能の正本がなければ作成し、影響する既存正本・必要な設計・計画を先に更新して AI承認する。安定 REQ ID を保って新要件のみ新IDとする。バグは Issue と期待仕様・観測を区別して回帰 test を先に書き、正しい仕様を誤実装に合わせない。いずれも実 assertion Red → 同じテスト Green → 必要な Refactor と関連回帰を行う。挙動不変 refactor は既存 Green を基準とし人工 Red や不要な要件変更をしない。import/compiler/setup error、skip、既存挙動の characterization は Red ではない。実コマンド・結果を記録する。[workflow](references/workflow.md) を参照。
4. 要件・仕様・設計・計画・テストの影響と不変の理由を短く記し、API、保存データ/DB、利用者・既存設定の互換性を評価する。必要時だけ移行・rollback/復旧・互換性テストを計画し、破壊・不可逆操作は勝手に実施しない。変更された入力と依存への検証を選び、不明・共通変更は範囲を広げる。結果の再利用は実行済みとは区別する。通常 gate は check 別 current のみを読み、監査履歴を再生しない。既知の対象には Git 不要。変更集合が必要な境界だけで NUL区切りの Git 結果を一括取得・同一実行内で共有し、ファイル単位の反復や HEAD だけの鮮度判断をしない。実行前に未完了を記録してから native command を実行する。[verification](references/verification.md) を参照。
5. リスクと差分に比例してレビューし、project 自身の必須 tests、typecheck、lint、format check を適用される範囲で実行する。未実施・失敗・skip・不明・古い必須結果を完了にしない。重大な設計リスクは可能ならホストの独立レビューを使い、未解決事項と修正差分だけを再確認する。検証の機械的な整合確認には [evidence helper](references/verification.md) を任意に使えるが、意味的正しさは判断する。
6. Issue・REQ・変更task・TEST・修正commit・結果を既存の短い記録に対応付け、未解決指摘と修正差分だけ再レビューする。中断時・完了時に、正本への参照、未完了、決定、実際の結果、入力、残リスク、次の操作を短く引き継ぐ。再開時は現在の差分と入力を照合し、stale や不明な結果を再実行する。

ファイル操作・検索・コマンド・計画・レビュー・セッションとコンテキスト圧縮はホストの機能を使う。Copilot CLI ではプロジェクトの `.github/skills/` から `/sdd-tdd`、Claude Code では `.claude/skills/` から `/sdd-tdd`。具体的な質問・計画・レビュー・セッション操作と利用不能時の扱いは必要時に [ホスト差分](references/hosts.md) を読む。モデルや承認操作を他ホストから強制しない。指示や helper は改ざん不能の security boundary ではない。
