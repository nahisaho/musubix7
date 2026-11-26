# 引継ぎ

- 正本: `.sdd/specs/initial-harness.md` とデモ一機能の `.sdd/specs/discount.md`、判断は AI承認。デモ正本は元の Red/Green と `0165d5d` より後の文書補完であり、当初から spec-first だったとはしない。
- 決定: 共通本体 `.github/skills/sdd-tdd/`、Claude はリンクまたはコピー。質問・計画・レビュー・セッション/圧縮と fallback は同スキルの `references/hosts.md`。別実装担当なし。
- 未完了・制限: 本受入仕上げの未解決指摘なし。macOS、native Windows、WSL、Claude 実セッションは未実施。Copilot の対話 UI slash 入力、質問フォーム、セッション圧縮の実行も本仕上げでは試していない。
- 今回実行済: native `skill` tool で `sdd-tdd` をロードして完了確認に適用。独立 native `code-review` 一度は高確度の実害指摘なし、修正なし。`node --test tests/skills.test.mjs` は2件成功・skip 0。ローカル文書参照先と `git diff --check` も成功。詳細は `docs/verification.md`。
- 再利用: `0165d5d` の evidence 6件・構文チェックと3言語テスト・型/コンパイル検査。実装・テスト・設定・lock が未変更で挙動・期待値も変更なしと照合した。Red/Green と全体 gate、warm 実測は前回の履歴であり今回の新規実行ではない。過去のテスト誤記の失敗も保持。実行記録の真正性・未宣言の入力は helper では検証しない。
- 最終実証: `287bbe9` の AI承認済み discount 正本を先に読み、別の一時新規プロジェクト3つでテスト＋新規 stub の assertion Red、同一テストの Green を Linux で実行。正本先読み後の別実証であり、旧デモの正本補完の時系列は変わらない。コマンド・件数・skip・hash は `docs/verification.md`。Refactor 不要、元の実装・全体 gate・計測は再利用。
- 再開時: Git 差分と正本、必須チェックの範囲、入力・環境を照合し、関連変更や不明な依存があれば検証を広げる。未検証 OS/ホストでの検証は README の手順から実施する。
