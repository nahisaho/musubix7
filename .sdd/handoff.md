# 引継ぎ

- 正本: `.sdd/specs/initial-harness.md`、判断は AI承認。共通本体 `.github/skills/sdd-tdd/`、Claude はリンクまたはコピー。
- 未完了: 本スコープの実装上の未完了なし。macOS、native Windows、WSL、Claude 実セッションは未実施であり、実行を主張しない。
- 実行済: `docs/verification.md` の Red/Green、Linux の全体 gate、影響回帰、warm 実測、Copilot スキル発見。過去のテスト誤記の失敗も同記録に保持。
- 再利用: なし。未実施環境・外部依存・実行記録の真正性は helper では検証しない。
- 再開時: Git 差分と正本、必須チェックの範囲、入力・環境を照合し、関連変更や不明な依存があれば検証を広げる。未検証 OS/ホストでの検証は README の手順から実施する。
