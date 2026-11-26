# item9: 軽量な変更整合の補助

唯一の正本。issue #10、2026-11-26、実装前 **AI承認**。旧 initial-harness の REQ、Done、manifest と手動手順は変更しない。

## 第1段階: 対応と変更入力

| ID | 受入条件 | TEST |
|---|---|---|
| REQ-HARD-01 | 明示した正本の表の先頭セル `REQ-...` とテストの `SDD-TEST: TEST-...` 宣言を対応表で検査。漏れ、未知ID、定義/対応ペア重複、空集合を拒否する。多対多は許す。 | TEST-HARD-TRACE |
| REQ-HARD-02 | 新変更ID、種別、所有正本、参照先、更新/非影響理由、要件/仕様/設計/計画/テスト/API/データ/設定への判断と、宣言・必要入力の現在bindingを照合。不足/古い入力/旧Done IDの再利用を拒否する。 | TEST-HARD-CHANGE |

例: 正しい仕様を変えない bugfix と既存Green基準の refactor は、非影響理由を記せば受理。反例: 仕様更新を一律強制する、同一HEADで未コミット編集を見逃す、TEST対応だけで意味/実行を証明する。

設計: opt-in の小さな `contract.json` と Node helper。対象ファイルを明示し、全repo走査・Git・履歴再生・独自言語parser・runner・計画engineなし。TESTマーカーは言語非依存の文字列宣言で、実行有無はnative runnerと担当者が確認する。bindingは宣言（binding自身を除く）と宣言入力の内容。ローカル入力整合のみで、意味・真正性・security boundaryではない。

互換性: 旧 evidence の snapshot/record/check とmanifestはそのまま。共通guardを再利用する。新contractの利用を旧ユーザーへ必須化しない。DB/API/共有設定に変更なし。旧Doneを入力として宣言し読み取りだけ行う。通常判断はAI承認であり人間承認ではない。

第1/2段階受入後に実サイトのお気に入り並び順を仕様先行で実変更する。後続3/4/6はその後に仕様を追記して小段階実装する。環境確認の未実施を完了にしない。

## 第3段階: TDD記録（#12）

実サイト b4702ff 受入後、実装前 **AI承認**。

| ID | 受入条件 | TEST |
|---|---|---|
| REQ-HARD-03 | feature/bugfixの記録はred→greenの2イベント、refactorはbaseline→green。記録時刻の順序、同一TEST/command/テスト内容、現入力binding、実行/exit/skip/失敗内訳を照合。Redはassertion失敗1以上、他失敗0。Greenは全失敗0。 | TEST-HARD-TDD |

反例: compile失敗、skip、逆順、別test/command、stale、宣言だけの成功。例: refactorは既存Green基準でRed不要。各eventのtestInputsは明示testファイルのsnapshot。Green側は現在内容とも一致。inputsは実装・正本・設定等を担当者が選択し、記録全体と現在入力にbindingする。記録の時刻/内訳/実行の真偽はagent提供でありhashやログだけでは保証しない。native runnerを代行しない。旧evidenceや手動手順の形式変更なし。

## 第4段階: 導入・更新（#13）

実装前 **AI承認**。previewとapplyの小さなNode補助。sourceは明示Skillディレクトリ、識別はversion/SHA等の非空文字列と全配布ファイルの内容hash。sourceを再帰読込するのはこの導入境界だけ。symlinkを含むsource内部は拒否し、不明なファイル種別も拒否。source全体ディレクトリがsymlinkなのは可。

| ID | 受入条件 | TEST |
|---|---|---|
| REQ-HARD-04 | Copilot/Claude両配置のcopyまたはClaude→Copilot相対linkを導入。previewは一切書かず差分とbaselineを返す。既知baseline以外の編集/余剰/欠落/不明コピーはapply拒否。既存手動導入はunknownと明示、完全一致を確認する明示adoptのみ可。更新後に全内容同一性を確認。 | TEST-HARD-INSTALL |

例: 空白path、通常copy、既知の相対link更新。反例: unknownを強制上書き、local editを削除、sourceの削除を伴う更新で無断削除、リンクで別プロジェクトを書換え。baselineは対象root `.sdd/skill-install.json` の小記録で、導入元識別/配置mode/hashのみ。削除を伴う更新とmode切替は拒否し手動レビューを要求（directory削除/置換なし）。既存unknown symlinkは同一project内のCopilot本体を指す場合のみadopt可。共有設定には触れない。部分失敗ではmetadataを成功へ更新せず、復旧は保全して手動比較。concurrent writer/電源断に原子性保証なし。installerは真正性/security boundaryでない。

## 第6段階: 選択context（#14）

実装前 **AI承認**。

| ID | 受入条件 | TEST |
|---|---|---|
| REQ-HARD-06 | 明示index内のREQ/feature/file selectorで資料nodeを選び、宣言depsだけ辿る。選択closureの未知/曖昧selector、不足ファイル/参照、循環、UTF8 byte overflowは失敗し部分contextを返さない。 | TEST-HARD-CONTEXT |

設計: nodeは一意id、reqs/features/files（selector）、paths（必要資料）、deps（node id）。複数一致は曖昧で拒否。選択closure以外の資料を読まず、依存を推測しない。index構造とID重複は先に検査。出力は `## path\n` とUTF8本文を合わせた正確なbytesを上限と比較する。上限は正整数。境界ぴったり成功、1byte不足はoverflow。失敗時complete:false/contextなし、未知影響では検証拡大を指示する。Git/history/repo走査なし。旧ユーザーにindexを強制せず手動検索も維持。意味的な網羅はagent責任。

## 第5項目: 実環境確認

| ID | 受入条件 | TEST |
|---|---|---|
| REQ-HARD-05 | 実Copilot/Claudeの発見→仕様→実Red/Green→継続変更とOSを区別して記録。Linuxコピー/構文を他OS実証に昇格せず、未接続/未認証環境はblocked/未検証で全体完了にしない。 | TEST-HARD-HOST |

TEST-HARD-HOSTは今回の手動環境観測。製品自動テストで環境の存在を捏造しない。接続/認証回避や新worker起動は行わない。

## v3: 最新の所有者受入scope（2026-11-26）

監督がcoordinator受信指示として伝達した確定判断を反映する。これは担当AIが人間承認を創作したものではない。上記の実装契約・過去Done・未検証の事実は変更しない。

- 21:02以降のGitHub Issue登録はmusubix7自身の改修/不具合/強化のみ。dogfoodサイトの新課題はローカル仕様/変更task/報告で管理する。既存#11や過去履歴は保全し、#11への新規作業コメントは行わない。
- 21:05、WSL専用実機検証は所有者判断により個別検証対象外。Linux結果をWSL実施済みとはせず、未完了blockerにも数えない。
- 21:12、macOS/native Windows実機受入は所有者がpendingと明示し、今回完了の必須gateから除外。未検証の将来pendingとして#15に保持し、成功扱いしない。

今回必須scopeは項目1/2/3/4/6、Linux Copilot実証、完了済みの実Claudeライフサイクル、最終統合/保全/納品で、受入済み。REQ-HARD-05の未検証を成功へ昇格しない境界は維持し、「全体完了」は今回の明示scopeで判断する。全環境成功ではない。新たな実装/追加ホスト実行は不要。通常の整合・影響判断はAI承認。製品code/Skill/DB/API不変、文書・関連bindingと必要な現在証跡のみ更新する。
