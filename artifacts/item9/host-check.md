# item9 実環境観測

SDD-TEST: TEST-HARD-HOST

2026-11-26、Linux native。`orca host list --json` はlocal Linuxのみ。macOS/native Windows/WSLの接続先はない。未接続先の探索接続、認証回避、申込、共有設定変更は実施しない。

Copilot CLI1.0.116は `copilot skill list --json` でproject sdd-tdd enabledを確認。この同一nativeセッションでskill toolをロードし、唯一の仕様/AI承認/native todos依存/実assertion Red→同一test Green/完成済みサイトの継続変更に適用。別worker/subagentなし。専用COPILOT_HOMEのconfig読戻しhigh/fusion。監督提供の/model実画面を `claude-v2/copilot-native-model-supervisor.json` に保全し「Copilot Fusion ✓ ← High →」を確認。この画面には現在modeのfooterはないため、Autopilot/Allow Allは依頼者の別途実観測として区別し、この担当が再表示を行ったとはしない。

## v2訂正と実Claude受入

前報の「追加worker/agent起動禁止だからClaude実sessionを実施できない」という理由は解釈誤り。依頼者は専用nativeホスト実証を明示許可しており、Orca worker/subagent/fleetの禁止とは別である。v1納品/Git履歴は当時の記録として保全する。

既存認証のClaude Code2.1.332を `/tmp/musubix7-item9-claude-v2-HZczKw` の独立fixtureで直接呼び、同じsession `d24b5ebb-3185-43cc-9468-7e505bccad61` をresumeして継続。model指定なし、実init/model_usageは `claude-opus-5-5`。実command/全tool出力（認証runtimeメタデータ除去）は `claude-v2/invocation.txt` と `phase{1,2}-stream-sanitized.jsonl`。両phase exit0、subagent_stats.spawned=0。Agent/Task/MCP toolは有効化せず、新環境接続/auth/settings変更なし。

実initのskillsにsdd-tddを発見し、native Skill tool成功「Launching skill: sdd-tdd」、workflow/hosts実Readを確認。唯一のshipping正本/AI承認を先にWriteし、その後テストとimport可能stubを作成したtool順序を照合。計画toolは実セッションに提供されず、Skill規定の短いhandoffに段階/依存/完了条件を記録した（native todoを使ったと偽らない）。

| 実行 | 実command | Red | 同一test Green |
|---|---|---|---|
| 新規REQ-SHIP-01 | `node --test shipping.test.mjs` | exit1、2件中1pass/1fail、99で0!==5のassertion | exit0、2pass |
| 継続REQ-SHIP-02 / shipping-express | 同じcommand | exit1、旧2pass/新1fail、99で0!==7のassertion | exit0、3pass |

両方skip0、同じphase内test SHA一致。Green後の `node --check shipping.mjs` と `node --check shipping.test.mjs` も成功。継続変更は同じ正本へ新ID/設計/互換性を先に追加、旧assertionを維持（importのみ追加exportに拡張）。旧Done SHAは前後 `f260d7d7e3d0f5e0ca3853e5169e0ef022d1581c6223f87aaf8383ca8cfb0c03` で一致し、phase1ログ/証跡も全bytes不変。spec/test/source/Done/実ログはphase1/phase2 snapshotへ保存。後からの照合は意味・真正性をhashで保証するものではない。

phase1の複合 `$?`/tee付きcommand2件はClaude権限層に拒否された。正確な拒否はstream/result permission_denialsに保全。認証拒否ではなく、権限を緩めず単純な許可済みnative node commandを実行し、Bash toolの実exit1/Green成功を観測した。`.exit`ファイルはその実観測を手動転記したと明記（shell自動captureではない）。phase2拒否0。設定/auth回避やモデルfallbackなし。fixtureの独立再実行も3pass/skip0、構文成功。

**項目5: Linux Copilot/Claudeの実session受入は検証済み、全体はblocked #15。** 残る不足はmacOS/native Windows/WSLの実環境・実機受入。Linuxコピー/構文/模擬platformを代替実証にしない。製品helper/Skill/site実装/設定/DBは変更せず、今回の変更は文書・実証artifactと関連bindingのみ。既存の製品17+3言語各1とsite10+静的gateは現在入力一致を確認して**再利用**し、再実行とはしない。

再利用: 過去Copilot/Claude公式文書確認やitem7のnative画面観測は出典付きの履歴であり、今回のClaude/他OS成功ではない。未実施をpassやskip0の自動テスト結果で埋めない。利用不能な独立reviewerを起動せず自己reviewと明記する。
