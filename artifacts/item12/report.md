# item12: 四原則のSkill統合

対象: Issue #17。正本は [four-principles](../../.sdd/specs/four-principles.md)（実装前AI承認、人間承認ではない）。共通Skillと既存interview/workflow、READMEに開始・設計・実装・受入の行動を統合した。判断に影響する不明点は調査後も不明なら一問ずつ確認し、回答待ち部分を実装しない。既存のnative計画と正本を使い、独立Skill・runner・plannerや小変更向け新規書類を強制しない。helper、API、DB、設定、旧Doneは変更しない。

## 検証

- 静的assertion Red: `node --test tests/skills.test.mjs` は4件中1件が期待する文言の欠落でassertion failure、skip 0、wall 0.19秒。`red.log`。
- 同一テストのGreen: 同じcommandで4件成功、skip 0、wall 0.27秒。テストSHA256一致、`green.log`、`test.sha256`。静的確認は指示文の存在とリンクを確認するもので、実セッションの行動を保証しない。
- 最終Node回帰: `node --test tests/*.test.mjs` 18件成功、skip 0、wall 2.41秒、実行前後入力一致。事前incomplete→結果記録→current照合成功。`regression.log`、`.sdd/verification/item12-regression/`。同一回帰をその前にも1回実行して18件成功（計2回、先行実行のwall未計測）。
- `node --check` は5 helperと2 testファイルすべて成功。対象testのcurrent照合も成功。Node v24.22.1/Linux。

## 意味の手動レビュー

再実行方法: `workflow.md` の「簡潔な判断例」と正本のA/B/Cを読み、`SKILL.md` と `interview.md` が各期待行動を明示し、例が矛盾しないことを確認する。

| シナリオ | 確認した期待行動 |
|---|---|
| 曖昧な送料 | 調査後なお結果を左右する不明点は一問、回答前の該当処理保留。既知の認証は聞き直さない |
| 明確な一行変更 | 直接変更と汎用engine追加の必要性・保守コストを比較し、依頼外の追加機能・整形を避けて対象検証 |
| 失敗・未実施・stale | 未完のまま報告し、鮮度を照合した結果の再利用と新規実行を区別 |

上記は文面の手動意味レビューであり、実際に曖昧依頼を別の実ホストセッションに与えた検証ではない。今回のCopilotセッションは更新前にSkillをロード済みで、更新後の新規Copilot/Claudeセッションは起動していない。既存のLinuxでのhost実証や静的コピー検査を、更新後の実ホスト行動実証へ昇格しない。自動的な意味判定や指示遵守保証はない。

## 互換性・残リスク

両hostは共通Skillを利用する。既存の相対参照/コピー、installerの編集拒否はNode回帰で確認。サイトへの更新は別途preview→applyと内容一致を確認し、実際の結果をitem11報告に記す。旧仕様・テスト・Doneと監査履歴は保持する。macOS/native Windows等の追加実機検証は未実施。独立reviewは依頼された単一session制約のため未実施、上記は自己レビュー。
