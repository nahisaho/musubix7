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
