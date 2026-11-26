---
name: sdd-tdd
description: 新規 TypeScript/Node.js、Python、Rust プロジェクトの要件インタビュー、仕様駆動・テスト駆動開発、影響分析と完了検証に使う。
---
# 新規開発の SDD/TDD

ユーザーの依頼と既知の情報を先に読み、通常の設計・実装判断は AI が行い、正本に「AI承認」と記す。人間の回答・承認を捏造しない。未解決の製品意図、必須アクセス不在、公開・リリース、破壊的データ操作、policy 弱体化などの同意が必要な場合だけ、ホストの質問手段で一度に一問尋ねる。応答できない実行環境では具体的 blocker として停止する。既存プロジェクトの逆仕様化・移行は対象外。

1. 不足だけを確認して、機能ごとの唯一の `.sdd/specs/<feature>.md` に目的、除外、観測可能な受入条件、例・反例、仮定、安定 REQ ID とテスト対応、簡潔な設計判断・AI承認を記す。必要時に [interview](references/interview.md) を読む。
2. 仕様からホストのネイティブ計画機能に作業、依存、明示的完了条件、実際の進捗を記す。計画は仕様のコピーではない。利用不能なら簡潔な引継ぎに残し、scheduler を作らない。
3. 仕様の例・反例からテストを先に書き、対象 runner で意図した assertion failure を確認し、同じテストを Green にする。必要なら Refactor 後に再実行する。import/compiler/setup error、skip、既存挙動の characterization は Red ではない。実コマンド・結果を記録する。[workflow](references/workflow.md) を参照。
4. 変更された仕様、実装、テスト、設定、依存と利用者への影響を照合し、必要な検証を選ぶ。宣言漏れ・影響不明・共通変更は範囲を広げる。結果の再利用は実行済みとは区別する。通常 gate は check 別 current のみを読み、監査履歴を再生しない。既知の対象には Git 不要。変更集合が必要な境界だけで NUL区切りの Git 結果を一括取得・同一実行内で共有し、ファイル単位の反復や HEAD だけの鮮度判断をしない。実行前に未完了を記録してから native command を実行する。[verification](references/verification.md) を参照。
5. リスクと差分に比例してレビューし、project 自身の必須 tests、typecheck、lint、format check を適用される範囲で実行する。未実施・失敗・skip・不明・古い必須結果を完了にしない。重大な設計リスクは可能ならホストの独立レビューを使い、未解決事項と修正差分だけを再確認する。検証の機械的な整合確認には [evidence helper](references/verification.md) を任意に使えるが、意味的正しさは判断する。
6. 中断時・完了時に、正本への参照、未完了、決定、実際の結果、入力、残リスク、次の操作を短く引き継ぐ。再開時は現在の差分と入力を照合し、stale や不明な結果を再実行する。

ファイル操作・検索・コマンド・計画・レビュー・セッションとコンテキスト圧縮はホストの機能を使う。Copilot CLI ではプロジェクトの `.github/skills/` から `/sdd-tdd`、Claude Code では `.claude/skills/` から `/sdd-tdd`。具体的な質問・計画・レビュー・セッション操作と利用不能時の扱いは必要時に [ホスト差分](references/hosts.md) を読む。モデルや承認操作を他ホストから強制しない。指示や helper は改ざん不能の security boundary ではない。
