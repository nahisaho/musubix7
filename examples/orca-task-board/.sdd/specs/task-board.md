# Local task board

AI側の仕様判断（2026-11-29）：題材・細部はworkerの教材上の判断であり所有者の原文要件ではない。
Botの手順書作成・比較実践の依頼を受けて具体化したアプリ仕様で、人間の受入承認ではない。
以下のREQ IDはアプリの受入条件を識別し、Botの依頼item番号やアプリのカードIDとは区別する。
一人・一つのNodeプロセスで使うローカル教材。認証、実個人情報、外部サービス、公開は対象外。

| ID | 受入条件・反例 | テスト |
|---|---|---|
| REQ-BOARD-001 | titleをtrimし1～80 Unicode code pointsで作成。空白のみ、非文字列、81文字は拒否。初期todo、UUID | create / validation |
| REQ-BOARD-002 | todo→doing→done。同じ状態はno-op成功。逆行、未知状態、未知IDは拒否し保存不変 | transitions |
| REQ-BOARD-003 | all/todo/doing/doneで絞込。未知filter拒否 | filters |
| REQ-BOARD-004 | 成功変更をJSON保存、再起動後ID/title/status復元。無効操作は不変。保存失敗・不正JSONは明示失敗 | persistence / failures |
| REQ-BOARD-005 | 127.0.0.1 HTTPとbrowser UI。作成、入力理由、進行、絞込。入力はtextContent。異常HTTPは400/404/409/500 | HTTP / browser acceptance |
| REQ-BOARD-006 | 変更BOARD-CHANGE-001: UIに表示中の件数。filterに連動し0件も明示 | real browser count assertions |

## Design

標準HTTP/fs/crypto、node:test、HTML/CSS/JS。storeの業務関数→HTTP adapter→UI。
DB/frameworkより小さく再現しやすいJSONを採用。単一プロセスの同期更新で競合を避け、
新配列を一時ファイルへ書きrename成功後にmemoryを更新する。multi-process・fsync保証は対象外。
ファイルの欠落だけを初期空データとし、不正JSON/schemaとI/O失敗は停止/明示エラー。
titleの長さはJS UTF-16 lengthではなくArray.from(trimmed).length。
server port=0をテストに使い、UI教材のportはOSに選ばせ表示する。

## Increments

I1 create/validation → I2 transitions/filters → I3 persistence/HTTP/UI → whole-app acceptance。
変更ごとのテスト期待はRed/Greenで保全。Refactorは重複等が必要な場合だけ。
公開済みmusubix7@0.1.5をfresh directoryへinstall/initしinstalled SKILL.md/workflowを読んだ。
host Skill toolのロード元はrepoであり、installed Skillの読取・適用と区別する。

## BOARD-CHANGE-001 (baseline完成後)

workerが表示中件数・0件表示の追加を提案し、coordinator（AI調整役）がAI判断で採用した。
歴史的照合ID：実質問msg_2823d1540690、返信msg_5d6db5042f72。
人間の追加依頼・承認ではない。共通REQ-BOARD-001～005のBot/direct比較を変更前で区切る。
表示件数は既存listのlength、render成功時のみ更新。API/schema/既存受入は不変。
追加のserver queryやDBなし、filter毎の一覧の件数と一致すること。
実browser assertion Red→同test Green→既存7test回帰。direct経路へこの変更は適用しない。
