# item9 実環境観測

SDD-TEST: TEST-HARD-HOST

2026-11-26、Linux native。`orca host list --json` はlocal Linuxのみ。macOS/native Windows/WSLの接続先はない。未接続先の探索接続、認証回避、申込、共有設定変更は実施しない。

Copilot CLI1.0.116は `copilot skill list --json` でproject sdd-tdd enabledを確認。この同一nativeセッションでskill toolをロードし、唯一の仕様/AI承認/native todos依存/実assertion Red→同一test Green/完成済みサイトの継続変更に適用。別worker/subagentなし。専用COPILOT_HOMEのconfig読戻しhigh/fusion。対話UIのAutopilot/Allow All/Fusion High表示は依頼者の観測であり、この担当自身が再表示を行ったとはしない。

初回`command -v claude`は出力なしだったが、再確認時に `claude --version` は2.1.332、`claude auth status`の識別情報を除いた結果はloggedIn:true/authMethod:claude.ai/apiProvider:firstParty。CLIや認証が不足しているとは報告しない。追加worker/agent起動禁止のため別のClaude codingセッションは起動していない。従って実Claudeでの発見→仕様→実Red/Green→継続変更は未実施。この項目全体は未完了（blocked）。必要なのは許可されたClaude実セッションでの直接実証と、各native OSの実行環境。Linux上のcopy/link/構文/参照検査を代替実証にしない。

再利用: 過去Copilot/Claude公式文書確認やitem7のnative画面観測は出典付きの履歴であり、今回のClaude/他OS成功ではない。未実施をpassやskip0の自動テスト結果で埋めない。利用不能な独立reviewerを起動せず自己reviewと明記する。
