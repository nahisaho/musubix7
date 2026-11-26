# 引継ぎ

- 正本: `.sdd/specs/initial-harness.md` とデモ一機能の `.sdd/specs/discount.md`、判断は AI承認。デモ正本は元の Red/Green と `0165d5d` より後の文書補完であり、当初から spec-first だったとはしない。
- 決定: 共通本体 `.github/skills/sdd-tdd/`、Claude はリンクまたはコピー。質問・計画・レビュー・セッション/圧縮と fallback は同スキルの `references/hosts.md`。別実装担当なし。
- 未完了・制限: 本受入仕上げの未解決指摘なし。macOS、native Windows、WSL、Claude 実セッションは未実施。Copilot の対話 UI slash 入力、質問フォーム、セッション圧縮の実行も本仕上げでは試していない。
- 前回実行済: native `skill` tool のロード・適用、独立 native `code-review` 一度は高確度の実害指摘なし（current 分離前のレビューであり、変更後を独立レビュー済みとはしない）。過去の失敗と warm 計測は `docs/verification.md` に保持。
- current分離: REQ-INIT-008/009/010 を実装前に AI承認。`.sdd/verification/<feature>/manifest.json` と `current/<check>.json` を直接読み、別の `history/*` は通常 gate で列挙・読込しない。`record` で実行前 incomplete と実行後の結果を記録する。`.pending` 中断 marker は自動解除しない。手順と限界は skill の検証 reference。
- current分離時実行済: 自作Skillをロードし、focused assertion Red 2ケース→Green 8件と構文検査。結合回帰後に監査保存内容のassertionを補強し、最終統合gateはNode10件成功・skip 0、構文検査成功。履歴0 / 2000件（16,384,000bytes）で通常gateはともに7読込・5617bytes。elapsed中央値44.139 / 42.301ms（warm、cold未測定）。測定専用 scratch だけ後始末。別担当・追加レビューなし。
- 再利用: 変更のない3言語の既存実装・テスト・設定・lock に対する成功結果を再利用。旧helperの成功と旧全体gateは履歴であり、current分離後の検証として再利用しない。実行記録の真正性・未宣言入力・同時writer・電源断に対する永続性はhelperでは保証しない。
- 最終実証: `287bbe9` の AI承認済み discount 正本を先に読み、別の一時新規プロジェクト3つでテスト＋新規 stub の assertion Red、同一テストの Green を Linux で実行。正本先読み後の別実証であり、旧デモの正本補完の時系列は変わらない。コマンド・件数・skip・hash は `docs/verification.md`。Refactor 不要、元の実装・全体 gate・計測は再利用。
- Git追加確認: REQ-INIT-011/012 を先にAI承認。helperは元々Gitゼロで実装変更なし。非Git/空PATH/subprocess禁止の新回帰は最初からGreen。strace付きhistory0/2000件はともに7内容読込/5617bytes/Git0、elapsed中央値98.694/95.233ms（前回非traceと別計測）。Git境界は1変更/54変更とも1起動、rename/delete/untracked/空白改行を実証。unknownはagentの範囲拡大・未解決、空は検証PASSでない。専用scratchのみ後始末、他stackや他OSの内部Gitゼロは主張しない。
- 今回の統合確認: `node --test tests/evidence.test.mjs tests/skills.test.mjs` は11件成功・skip 0、構文検査・参照先チェックも成功。helperと3言語成果は `0e47d7e` から未変更を一括照合。3言語の既存成功結果は再利用。分離設定high/fusionを再読、別担当・subagentなし。
- 再開時: Git 差分と正本、必須チェックの範囲、入力・環境を照合し、関連変更や不明な依存があれば検証を広げる。未検証 OS/ホストでの検証は README の手順から実施する。
