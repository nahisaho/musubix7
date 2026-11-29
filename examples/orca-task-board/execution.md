# 公開用実行証跡要約

2026-11-29の実行を要約します。raw logの代替や人間の承認書ではありません。
端末の絶対パスを一般化し、個人会話・認証設定・秘密を収録していません。
外部receiptとraw logsは所有者へ別途渡しています。

## 環境と境界

Linux、Node.js v24.22.1、npm 11.19.1、Copilot CLI 1.0.117。
Bot workerとdirect CLIのhost提供modelはともにgpt-6.1-sol。
モデル実体の独立検査はしていません。packageは両方fresh npm install musubix7@0.1.5、
installed binのmusubix initに成功、npm registry latestも0.1.5と実確認。
BotはOrcaのCopilot構造化worker、directは非対話copilot -pプロセスです。
Git baselineは04cc365e521f8b0af3eb625c99c45c26725c3583でorigin/mainと同一でした。

## 歴史的実行の識別子

Botの依頼記録の名称は「Orca Bot経由のmusubix7アプリ開発実践手順書」です。
公開musubix7でBot経由と直接CLIの開発を実践し、SDD/TDD・実ブラウザ受入の証跡と
メリット・デメリットを手順書へまとめる依頼を追跡しました。ローカルタスクボードの題材・細部はworkerのAI判断です。
その記録に実演環境で付いていた番号がitem72です。アプリのカードIDや.sddの要件IDではなく、
読者が指定する共通番号でもありません。自分の依頼には自分の環境で付いた別の番号を使います。
以下は当時の記録を照合するための実IDで、実行コマンドの入力値ではありません。

Botの依頼／調整run／委譲task／割当dispatch：
item72、run_3bd28cecf8fb、task_aa47af96fcc6、dispatch ctx_c707dd0f222e。
coordinator session 7efa50e7-d5c1-4d8d-8923-40efbddc1820、
worker session 597b1c40-aec6-4cda-beda-2d7af1298a82。
worker-showは実dispatchのinput_accepted/live/workingを返しました。
元のowner→Bot→itemの来歴はdispatch briefで提示された情報であり、私有原文会話を転載していません。
依頼名・内容は所有者からの説明も反映しています。itemの最終状態や人間の受入承認は確認していません。
coordinatorは割当・質問返信・結果集約を担うAI調整役、workerは指定workspaceで開発を実行するAI作業者です。

direct: 別の空ディレクトリ、Copilot -pによる新規session
8a36c4b4-7f41-4831-bce7-18b43e3b7141。Bot item/dispatchを作らず、別の完成アプリを読まず独立生成。
Bot workerが比較用に起動したCLIであり、独立した人間ユーザーの研究ではありません。
テスト数やAPI設計は異なるため、件数を品質・工数比較に使いません。

## 実TDD

| 経路・増分 | 実node:testコマンド（各app root） | Red → Green |
|---|---|---|
| Bot I1 | `node --test board.test.mjs` | 0成功/2失敗 → 2成功/0失敗 |
| Bot I2 | `node --test board.test.mjs` | 2成功/2失敗 → 4成功/0失敗 |
| Bot I3 | `node --test board.test.mjs` | 4成功/3失敗 → 7成功/0失敗 |
| direct I1 | `node --test test/create.test.mjs` | 0成功/2失敗 → 2成功/0失敗 |
| direct I2 | `node --test test/state.test.mjs` | 0成功/3失敗 → 3成功/0失敗 |
| direct I3最初の試行 | `node --test test/persistence-http.test.mjs test/ui.test.mjs` | 8失敗 → 7成功/1失敗。成功したGreenではない |
| direct I3改訂反例 | 同上 | 8成功/1失敗 → 9成功/0失敗 |

すべてskipなし。Redは実assertionの失敗です。
Bot I1はcreation must return a task/Missing expected exception、
I2は遷移null・filterの余分なtask、
I3は再openで空配列・不正JSONの未拒否・HTTP 501≠201を観測しました。
directの初回I3ではNode fetchがHost指定を無視するテスト手段の問題が残り、
native HTTPへ修正しました。壊れたsymlinkの新反例を追加した後、
改訂Red/Greenでは同じtestを保持しました。初回testと改訂testの同一性は主張しません。
これは教材アプリ/テストの修正でありmusubix7製品の変更ではありません。

Bot各ペアのboard.test.mjs SHA256：

```text
I1 468a7f7914848f22d74be2d1625e5e08477c1b7ea7992e99634b201f8307225c
I2 49a64b7dbfe1d6b40201eb80c4a9c0988cda6334e9d3e7bc9b0683fe38224957
I3 87dca38da890460312eb023f866e04917c99a82036193f1328c19caa9b8cae4a
```

directで検査した同一test SHA256：

```text
create.test.mjs 346e81af9f65f500e31141d13b9b8f0aaeeff77bca17931a7b42a538b4c6d303
state.test.mjs c4e084dc2e63e1af9a67dccd23bee5a0b1985fd2a8a36e13fef8506ed3e53e71
persistence-http.test.mjs 4c14b7f008b1ac8f0fc1194716bd2d6a8fac9cc0ad7b9deac08b38fdd0ec41bd
ui.test.mjs e09596a03d3517a0bfcdaba91199f5d88b594fe7fdc2df6862f6f9d142f67aa5
```

Bot全体は7/7、direct全体は14/14。両方で実Orca browserの空白/81文字拒否、
作成、進行、filter、実プロセス再起動を確認。再起動前後APIのbyte比較も一致しました。
direct CLI自身のUI試験はDOM代替でしたが、終了後にworkerが実ブラウザを追加確認しました。

## 完成後の変更と文書

workerが完成した基本タスクボードに表示中件数・0件表示を加える提案を送り、
coordinatorがAI判断で採用しました。人間の追加依頼・承認ではありません。
歴史的照合ID：実質問msg_2823d1540690、返信msg_5d6db5042f72。
外部check-browser-count.mjsはRed/Green間で不変、最終SHA256：

```text
b11cf0676eee8749eefba14dbadfc2fa5e382dc5830b1900bb32408c83645b00
```

Red: todoでcount=nullと期待「表示中: 0件」が不一致、exit1。
Green: todo0/done1/all1で一覧と件数一致、exit0。関連回帰7/7。
この変更はBot経路だけの追補です。

technical-writingは明示ロードしwrite/reviewを適用。
既存venvでGiNZA5.3.1、ja-ginza5.3.0、spaCy3.8.18、markdown-it-py4.0.0の
実import/model loadを確認しました。新規installなし。
初版記事（構成改訂前）は10912 Unicode code points、19解析範囲/4823 code points、179文、25保護領域でした。
保護理由はinline保護段落11、fence10、table3、inline段落とtable重複1です。
初版記事SHA256は47a3a4e9e94807cb7e2647ddcd325a48aefd8945b5fb17c6ba0671a771ca5085。
hostレビューでは実施済み解析の時制を直し、長い一文を分けました。GiNZAの文法誤り判定ではありません。
解析JSON、位置/引用・理由・採否のreview記録を外部receiptに保存しました。
コード・引用・識別子を保ち、日本語太字の外側ASCII空白をhostが確認します。
構成改訂後の最終記事の解析JSONとreview記録は、改訂用の外部receiptに別途保存しています。
アプリ・test・ブラウザの結果は上記の初回実行記録を再利用し、構成改訂では再実行していません。
