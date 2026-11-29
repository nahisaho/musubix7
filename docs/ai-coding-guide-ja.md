# musubix7によるAI Codingガイド

このガイドは、**ソフトウェアエンジニアがmusubix7のSkillを使い、自然言語でAIに
要件整理・設計・テスト・実装を依頼して、自分のアプリを開発する**ための手順です。
題材は商品一覧、カート、複合割引・送料、在庫、注文を持つローカルショッピングサイトです。
画面だけでなく、注文失敗時の原子性と二重注文防止を扱います。

**まず第1〜8節で自分のプロジェクトを開発してください。**
完成コードのコピーは必須ではありません。比較・動作確認用の
[companion全文](../examples/shopping-site/)と実演結果は付録へ分けています。
別のアプリを作る場合は、題材・業務ルール・受入例を自分のものに置き換え、
以下の開発工程を使います。

## Vibe Codingとの違い

ここでは \*\*Vibe Coding（バイブコーディング）\*\* を、自然言語でAIに生成を頼み、  
実行・修正を素早く繰り返してアイデアを探索する進め方として扱います。  
用語の使い方には幅があり、仕様やテストを使わないことが必須という意味ではありません。

musubix7は同じAI支援に、明示的な要件・受入条件、仕様・設計、
機能単位のRed→同じテストのGreen→必要なRefactor、回帰・意味のレビュー、
根拠付きの完了記録と継続変更を加えるプロセス管理を支援します。
**違いは自然言語やAI生成を使うかではなく、何を根拠に「正しい・完了」と判断するかです。**

| 比較の観点 | ここでいうVibe Coding | このガイドのmusubix7活用 |
|---|---|---|
| 主な狙い | 試作を速く回し、欲しい体験や解決策を探索する | 成功条件と実結果を対応付け、継続開発・変更影響を検証可能にする |
| 判断の進め方 | 生成物を動かして意図との差を見つけ、依頼を修正する | 要件・受入例を先に明示し、機能ごとのテストと利用確認で照合する |
| 変更・完了の扱い | 探索結果から次の改善へ進む。仕様化・テストも併用できる | 正本・計画・回帰・レビューと実結果を残し、未実施や制限を区別する |

Vibe的な試作で方向を探り、得た知見を仕様化してSDD/TDDへ移ることもできます。
一方が常に優れているという比較ではなく、探索の速さと、継続時の検証可能性という狙いの違いです。
musubix7も品質を自動保証せず、人が要件・コード・結果を理解して確認する責任は残ります。

このショッピング例では、「買い物らしい画面が動く」だけでなく、
割引と送料の適用順、在庫不足時の状態保全、同じ注文の再送で二重減算しないことを
受入条件とテストで確かめます。

## なぜSDDとTDDを組み合わせるのか

**SDDはSpec Driven Development（仕様駆動開発）、
TDDはTest Driven Development（テスト駆動開発）**です。
AIはもっともらしく動くコードでも、依頼とは違う処理を生成し得ます。
そこでSDDでは、何を作るか・何をしないか、成功条件、例・反例、不明点を
唯一の正本へ明示し、人とAIの意図のずれや、変更・再開時の文脈の喪失を減らすことを狙います。

TDDでは実装前に期待挙動をテストへ写し、挙動不足による実assertionのRedを確認します。
その**同じテスト**がGreenになる最小実装へ進み、必要なRefactorと回帰で挙動を保ちます。
仕様の期待に対して、実行可能な確認の根拠を得るための反復です。

**SDDだけでは実際に動くことの確認にならず、TDDだけでは誤った期待を正しく実装する危険があります。**
要件の意味を人とAIで確認した仕様と、それに対応するテストを組み合わせます。
この教材では、例えば次のようにつながります。

| 仕様で決める意味 | テスト・受入で確かめる挙動 |
|---|---|
| 送料無料は数量割引・coupon適用後の8000円を境界とする | BOOK2＋MUG1はcouponなし8200円、ありは7700＋送料600＝8300円 |
| 注文は全行の在庫を検査し、失敗時は部分更新しない | 後続SKUが不足しても先行SKU・注文・保存fileを変えない |
| 同key・同cartの再送は同じ注文を返す | 再送・再起動後も在庫を二重減算せず、同key・異cartは409 |

目的は大量の仕様文書を作ることや、テストを全部Greenにすること自体ではありません。
差分に必要な範囲で仕様と同じテストを保ち、期待値が要件を表しているかという意味のレビューと、
実際の利用による受入確認を行います。
仕様とテストを同じAIが作る場合、両方に同じ誤解が入ることもあります。
誤仕様、テストが検査していないケース、本番の制約は自動解決されないため、
人の確認と未実施・制限の記録が必要です。

## 開発工程の全体像

この組合せを次の工程で進めます。
すべて実装してから初めてテストする、一方向の工程ではなく、機能ごとに反復します。

```text
要件定義 → 設計 → 作業計画
  → 機能ごとに［テスト作成・Red → 最小実装・同じテストのGreen
                → 必要なRefactor → 関連回帰］を反復
  → 全体の回帰・受入確認 → 完了記録
  → 継続変更：関連する要件・設計・計画を更新し、次の機能の反復へ
```

| 工程 | 目的・成果物 | あなたとAIの役割 | 詳しい手順 |
|---|---|---|---|
| 要件定義 | 目的・対象外・例/反例・REQ/TEST対応を正本にする | あなたは重要な質問へ回答。AIは回答とAI判断を分けて仕様化 | [第3節](#3-自然言語で目的を伝え要件の回答を正本へ反映する) |
| 設計 | 責務、データ、失敗時の処理順と判断理由を決める | AIが最小の設計と代案を示し、あなたが意図との一致を確認 | [第4節](#4-設計と作業計画を確認してから着手する) |
| 作業計画 | 増分・依存・完了条件・実際の進捗を管理する | AIがホストの計画機能で記録。あなたは着手条件と未決事項を確認 | [第4節](#4-設計と作業計画を確認してから着手する) |
| テスト作成・Red | 新機能の期待を実行し、挙動不足の失敗を観測する | AIが先にテストを書き実行。あなたはsetup失敗でないことを確認 | [第5節](#5-aiへ増分ごとのテストと実装を依頼する) |
| 最小実装・Green | 同じ期待を満たす最小コードと成功結果を得る | AIが実装・再実行。あなたはテスト期待を弱めていないか確認 | [第5節](#5-aiへ増分ごとのテストと実装を依頼する) |
| Refactor・関連回帰 | Greenの挙動を保って必要な重複を整理する | AIが限定変更と同じテストの回帰。不要なら省略し、人工Redは作らない | [第5節の回帰](#green後だけ限定refactorと回帰を依頼する) |
| 全体の回帰・受入確認 | 各REQを全テスト、HTTP、利用操作で照合する | AIは検証結果を提示。あなたは通常ブラウザで正常・負のケースを確認 | [第5節](#5-aiへ増分ごとのテストと実装を依頼する)・[第6節](#6-完成アプリを起動し通常ブラウザとapiで確認する) |
| 完了記録・継続変更 | 実結果・未実施・制限・次の変更を残す | AIが現在地を記録。あなたは受入を判断し、次の変更を依頼 | [第7節](#7-要件と結果を照合して完了を判断する)・[第8節](#8-次の変更も完成baselineから進める) |

各工程で`sdd-tdd` Skillは順序と根拠の扱いをホストへ指示し、
実際の質問・編集・計画・コマンド実行はAIホストが行います。
重要な回答待ちや検証失敗があれば、その部分で止めて正本と結果を確認します。
まず次の前提を確認し、第2節でホストとSkillを準備してから要件定義へ進みます。

## 1. 前提と、誰が何をするか

Node.jsとシェルの基本を知り、ファイルとテスト結果を確認できる読者を想定します。
主経路は**GitHub Copilot CLI**です。Orcaの知識・利用、Git checkout、
ブラウザ自動化、外部APIキーは不要です。
Copilotの導入・認証・利用権限は
[公式手順](https://docs.github.com/en/copilot/how-tos/copilot-cli/cli-getting-started)
で準備し、通常のブラウザも用意してください。
npm packageの取得とAIホストの利用にはネットワークが必要です。

以下のシェル例はLinux/macOS系のPOSIXシェル向けです。
公開musubix7のNode.js要件は`>=22`、実演環境はNode.js **v24.22.1**、
npm **11.19.1**、Copilot CLI **1.0.117**、Linux x86_64です。
Windowsや他のNode.js版での実演成功を主張するものではありません。

| 担当 | 役割 |
|---|---|
| あなた | 目的と対象外を伝える、重要な質問に回答する、仕様・差分・結果を確認する |
| Copilotなどのホスト | ファイルを読む、質問する、計画する、テスト・コードを書く、コマンドを実行する |
| musubix7の`sdd-tdd` Skill | ホストへ開発の順序、REQ/TEST対応、Red/Green、完了判断の指示を与える |

musubix7は独立したアプリ生成エンジンではありません。
`musubix init`はSkillの指示ファイルを配置します。開発はホストがその指示を適用して行います。
**配置・発見・ロード・適用・テスト成功は別**です。
自然言語を書くだけでSkillが必ず自動発火する、という保証はありません。
今回は明示ロードと指示の適用を実測しましたが、デモrootでの対話的`/sdd-tdd`は未実施です。

本文の入力は次のように区別します。

| 表示 | 入力する場所 |
|---|---|
| `sh`コードブロック | シェル。原則として作成したアプリrootで実行 |
| `/sdd-tdd` | 起動したAIホストの対話画面。シェルには入力しない |
| 「AIへの依頼」の`text`ブロック | AIホストへ自然言語として入力 |
| 「実測」・「実演」 | 著者の実行結果。読者の成功結果ではない |

**本文の開発依頼・質問への回答例は、読者用に作った例であり実行済み会話ではありません。**
実際に受けた依頼とSkill適用の記録は付録Bにあります。
実決済、認証、個人情報、外部サービス、配送連携、公開・デプロイは今回の対象外です。
単一プロセスの教材であり、商用サイトやセキュリティ保証の完成を意味しません。

## 2. 新しいプロジェクトで導入し、ホストを起動する

### シェル：自分専用の未使用ディレクトリを作る

最初に環境を確認します。Node.js/npm/Copilotが見つからない、または認証できない場合は
ここで導入・認証を解決します。Skillの問題として先へ進めないでください。

```sh
node --version
npm --version
copilot --version
```

以下では`$HOME/musubix-shopping`を使います。
既存なら別の未使用名を選び、**削除・reset・一括上書きはしません**。
著者の`/tmp/demo-musubix7/shopping-site`は保全済みなので再初期化しません。
別名を選んだ場合は、以後の`cd`もそのアプリrootへ置き換えてください。

```sh
export SHOP_PROJECT="$HOME/musubix-shopping"
test ! -e "$SHOP_PROJECT" &&
test ! -L "$SHOP_PROJECT" &&
mkdir "$SHOP_PROJECT" &&
cd "$SHOP_PROJECT" &&
npm init -y &&
npm install musubix7@latest &&
test -f node_modules/.bin/musubix &&
npx --no-install musubix init
```

前段が失敗すると`&&`で後続を止めます。
失敗した場所を確認し、ディレクトリ作成から無条件にやり直さないでください。
package名は`musubix7`、bin名は`musubix`です。
local binを確認したうえで`--no-install`を付け、別の同名packageの取得を避けます。

```sh
pwd
npm ls --depth=0
ls -l node_modules/.bin/musubix
copilot skill list
```

**確認してから進むこと：**
`pwd`が新しいアプリroot、依存にmusubix7、init結果に成功と配置先があること、
Skill一覧に`sdd-tdd`があることです。
実演の`latest`は**0.1.4**を解決し、initは`ok:true`、`changed:true`でした。
将来も同版になるとは限りません。自分の版・`package.json`・`package-lock.json`を保全します。
同じmanifest/lockからの再導入には`npm ci`を使います。

| Skill | Copilot用配置 | Claude用配置 |
|---|---|---|
| `sdd-tdd` | `.github/skills/sdd-tdd/` | `.claude/skills/sdd-tdd/` |
| `existing-code-requirements` | `.github/skills/existing-code-requirements/` | `.claude/skills/existing-code-requirements/` |
| `technical-writing` | `.github/skills/technical-writing/` | `.claude/skills/technical-writing/` |

新規アプリ開発で使うのは`sdd-tdd`です。既存コードの要件整理Skillは今回不要です。
initはGit操作、依存install、モデル選択、認証変更、Skill実行を行いません。
配置の衝突やI/O失敗は[安全な再実行](../README-ja.md#配置先と安全な再実行)に従って確認します。

### シェルからホストを起動し、対話画面でSkillを指定する

同じアプリrootのシェルで起動します。
別のシェルを開いた場合は、まず`cd "$HOME/musubix-shopping"`してください。

```sh
copilot
```

ホストの対話画面で、ドキュメントにある明示呼出しを入力します。

```text
/sdd-tdd
```

ホストのヘルプで利用可能か確認し、対象Skillがロードされたという表示・読取を確認します。
この操作は[ホスト差分](../.github/skills/sdd-tdd/references/hosts.md)に記載された利用方法です。
著者の対話的成功を示すコマンドログではありません。
slash commandが使えない・本文を確認できない場合は、次を自然言語で依頼します。

**AIへの依頼：明示読取による代替**

```text
このプロジェクトの.github/skills/sdd-tdd/SKILL.mdを読み、
必要な参照文書を確認して、その手順をこの開発へ明示的に適用してください。
読んだファイルと、仕様→計画→assertion Red→同じGreen→回帰→完了の順序を示してください。
ファイルを読めなければ停止して理由を伝えてください。
```

**確認：** ホストが対象ファイルを読めていることを確かめます。
Skill一覧だけをロードの証明にしません。読取もできなければアクセス・配置を解決して停止します。
ホストから操作許可を求められたら内容を確認し、必要な操作だけ許可します。
モデルや権限を変更する特別な設定はこのガイドの要件ではありません。

Claude Codeを選ぶ場合は、Copilotの代わりに同rootで`claude`を起動し、
`/sdd-tdd`または`.claude/skills/sdd-tdd/SKILL.md`の明示読取を使います。
Claudeの導入・認証は別途必要で、本実演では未使用です。両ホストを同時に使う必要はありません。

## 3. 自然言語で目的を伝え、要件の回答を正本へ反映する

### AIへの依頼：まず仕様まで。まだ実装させない

以下をホストへ入力します。教材の通常ルールはAIが選んだもので、
商用の業務承認ではありません。送料の判定順だけを質問例として残しています。
自分のアプリでは、既知の要件を記し、未決事項だけを質問対象にしてください。

```text
sdd-tddを使い、この新規rootにローカルショッピングサイトを作ってください。
目的は、複合料金・在庫・注文の失敗を仕様とテストで確かめることです。
Node.js標準HTTP、JavaScript ES modules（.mjs）、node:test、HTML/CSS/JSを使います。
framework、DB、実決済、認証、個人情報、外部サービス、公開は対象外です。

教材商品はBOOK「設計の本」3200円/在庫8、MUG「マグカップ」1800円/在庫6、
CABLE「USBケーブル」1200円/在庫10。税込JPY整数、数量1〜20、SKU重複は拒否します。
小計10000円以上ならfloor(小計/10)を数量割引します。
SAVE500は数量割引後5000円以上なら500円引き、それ未満はエラーです。
送料は商品額8000円以上なら0、それ以外600円ですが、判定順はまだ決めていません。
見積りは在庫を予約せず、注文時に全行の現在在庫を検査してください。
失敗時は在庫も注文も部分更新せず、JSON保存成功後だけ成功にしてください。
同じ注文keyと同じcartの再送は再減算せず、異なるcartなら409にしてください。
破損データを黙って初期化してはいけません。

結果に影響する不明だけ一問ずつ質問し、回答待ちの部分は確定・実装しないでください。
通常判断は理由付きAI判断と記し、私の回答と混同しないでください。
まず.sdd/specs/shopping-site.mdへ目的、対象外、安定REQ ID、例・反例、
TEST対応、簡潔な設計を記し、私が確認できるよう要点と未決事項を示してください。
まだアプリの実装には進まないでください。
```

### 質問が返ったら、一問へ回答して反映を確認する

次は**読者用の対話例・実演では未実施**です。ホストが必ず同じ文面で質問するとは限りません。

| 順序 | 入力・出力の例 | 次へ進む条件 |
|---|---|---|
| AIの質問 | 「送料無料の判定は数量割引・クーポンの適用前ですか、後ですか？」 | 未回答なら判定順の実装は停止 |
| あなたの回答 | 「両方の割引を適用した後の商品額で判定してください。クーポンで総額が増える境界も教材の仕様にします」 | 回答をREQ-SHOP-004と境界例へ反映 |
| AIの反映 | 「BOOK2＋MUG1はcouponなし8200円、SAVE500ありは7700＋送料600＝8300円です」 | あなたが意図・数値を確認 |

別の重要な不明があれば、反映後に次の一問へ答えます。
回答できなければ、その部分を未決として保留します。
実演では料金・送料はAIの教材判断で確定しており、所有者の回答を捏造していません。

**AIが出すもの：** `.sdd/specs/shopping-site.md`という唯一の正本です。
同じ仕様を別名で複製させず、次の受入例が入っているか読んで確認します。

| 入力・状況 | 確認する期待 |
|---|---|
| BOOK2＋MUG2、SAVE500 | 10000−1000−500、送料0、total8500 |
| BOOK2＋MUG1、couponなし/あり | total8200 / total8300、送料0 / 600 |
| 空cart、未知SKU、重複、小数・非数qty、未知coupon | 400、状態不変 |
| BOOKは足りるが後続SKUが不足 | 409、全在庫と注文と保存fileが不変 |
| 同key・同cartを再送、行順だけ変更、再起動 | 同じ注文、再減算なし |
| 同key・異cart | 409、元の注文を変更しない |
| 保存失敗、不正JSON/schema/履歴と在庫の不整合 | 明示エラー、成功応答・自動resetなし |

REQ/TEST対応の目安は次です。自分の生成物でも対応が追えることを確認します。

| REQ | 内容 | 実演のTEST（`TEST-`接頭辞を省略） |
|---|---|---|
| REQ-SHOP-001/002 | 商品・入力・在庫 | PRICE-INVALID、SHOP-ORDER、HTTP-FLOW |
| REQ-SHOP-003/004 | 複合料金・送料 | PRICE-COMPOSITE/BOUNDARY/SHIPPING |
| REQ-SHOP-005 | 全行検査・原子性・競合 | SHOP-ATOMIC、HTTP-CONCURRENT |
| REQ-SHOP-006/007 | 冪等性・保存・破損拒否 | SHOP-IDEMPOTENCY/ORDER/IO/CORRUPT |
| REQ-SHOP-008/009 | HTTP境界・画面 | HTTP-FLOW/ERRORS、ブラウザ正常/負フロー |

正本の比較用全文は[companionの仕様](../examples/shopping-site/.sdd/specs/shopping-site.md)にあります。
コピーして確認済み扱いにするのではなく、自分の回答が反映された正本を確認してください。

## 4. 設計と作業計画を確認してから着手する

**AIへの依頼**

```text
正本の未決事項と回答の反映を確認し、実装前の設計とnative作業計画を示してください。
料金→注文と永続化→HTTP→UI→限定refactorと回帰→利用確認→完了に分け、
依存、完了条件、未着手/作業中/完了を実際の状態で管理してください。
native計画機能がなければ短い引継ぎに残し、独自schedulerは作らないでください。
以下のファイルと実行契約を採用できるか確認し、必要な違いがあれば先に説明してください。
src/catalog.mjs、src/shop.mjs、src/server.mjs、src/start.mjs、
public/index.html・app.js・style.css、tests/domain.test.mjs・http.test.mjs・helpers.mjs。
npm testはnode --test --test-reporter=tap tests/*.test.mjs、
npm startはnode src/start.mjs。SHOP_PORT（default4173、0は空きport）と
SHOP_DATA_FILE（default data/store.json）で起動を指定し、loopbackだけにlistenしてください。
```

**あなたが確認する設計：**
料金を正規化・計算、shopを在庫・保存、serverをHTTP境界、UIを操作・表示へ分けます。
メモリだけでは再起動後の再送を扱えないためJSON保存を使います。
複数writer向けにはDBが適しますが、この単一Nodeプロセスの教材には同期transactionを選びました。

```text
key検査 → cart正規化 → 保存済みkey照合
  同key・同cart：保存済み結果。異cart：409
新注文：料金計算 → 全行の現在在庫検査 → candidate作成
  → 同ディレクトリの一意tempへ書込 → rename
  → 成功後だけメモリ状態を置換 → 成功応答
```

先行SKUを減らしながら後続SKUを検査する設計は止めます。
同期commit区間に`await`を置かず、単一プロセス内の競合注文を直列確定します。
別プロセスや電源断の保証とは区別してください。

次は**読者用の着手前チェックリスト**です。著者の完了状態ではありません。

- [ ] 要件と設計の未決事項を解決、または該当作業を保留した。
- [ ] 料金4件のRed→同じGreenを確認する。
- [ ] 注文・保存5件を追加し、Red→Greenを確認する。
- [ ] HTTP3件を追加し、Red→Greenを確認する。
- [ ] UIの操作・失敗表示を確認する。
- [ ] 限定refactor後の回帰と、実HTTP・通常ブラウザで受入を確認する。
- [ ] 現在地・結果・制限を記録して完了判断する。

製品に`musubix task list`のような専用CLIはありません。
ホストの計画・task表示を使い、実際に満たした項目だけ完了へ変えます。

## 5. AIへ増分ごとのテストと実装を依頼する

この節では**完成sourceをコピーせず、AIにテストとコードを書かせます**。
各増分でAIにRedの実結果を提示させてからGreenへ進めます。
読者の生成物が著者と同じファイル契約・テスト分割なら下のコマンドを使えます。
異なる場合は、AIに実際のrunner・対象名を説明させ、正本に対応した範囲を実行します。
著者の件数は比較基準であり、プロンプトで同じコードや結果が必ず出る保証ではありません。

### 増分A：料金を先にテストする

**AIへの依頼**

```text
正本のREQ-SHOP-002/003/004から料金の4件を先にtests/domain.test.mjsへ書いてください。
複合料金と明細、送料逆転、割引/coupon境界、無効/曖昧なcartを検査します。
TEST-PRICEを名前に含め、tests/helpers.mjsで専用storageを作り、利用者dataは使わないでください。
import可能・実行可能なstubを用意し、npm testで不足する挙動のassertion Redを観測して、
失敗した期待と実測、件数、exitを示して一旦止めてください。実装はまだ完成させないでください。
```

**AIが作るもの：** 商品定義、shopの起動可能stub、料金テスト、npm test設定。
確認すべきassertionの実演例です。

```js
const quote = shop.quote(cart([['BOOK', 2], ['MUG', 2]], 'SAVE500'));
assert.deepEqual(costs(quote), {
  subtotal: 10000, bulkDiscount: 1000, couponDiscount: 500, shipping: 0, total: 8500,
});
```

**確認：** 8500を期待してstubが0を返すなど、要求された挙動の不足で失敗していることです。
import・構文・setupエラーなら、それを直してからRedを取り直します。
テストが最初から成功する場合は、既存実装や検査不足を確認し、人工的な失敗を作らせません。

Redを確認後、次を入力します。

```text
確認した料金Redに対し、正規化と料金計算の最小実装を行ってください。
同じテストと期待値を変えず再実行し、Greenの件数・skip・exitを示してください。
注文保存はまだ実装せず、この増分の結果とtask状態を記録してください。
```

**シェルでの焦点確認：** 別シェルをアプリrootで開きます。

```sh
cd "$HOME/musubix-shopping"
node --test --test-reporter=tap --test-name-pattern='TEST-PRICE' tests/domain.test.mjs
```

著者の実演は`npm test`で**0pass/4fail→同じ4pass、skip0**でした。
Greenでも注文・HTTPは未完成です。全体Doneへ進めません。

### 増分B：注文・保存の失敗を先に検査する

**AIへの依頼**

```text
料金Greenを基準にREQ-SHOP-005/006/007の5件をdomainテストへ追加してください。
注文/在庫の永続化と再起動、後続SKU不足の全状態保全、同key再送と異cart409、
隔離fixtureでのrename失敗とメモリ保全、破損JSON/schema/在庫不整合の起動拒否を扱います。
新しいassertion Redを実行して示し、一旦止めてください。
初回ENOENTと破損を区別し、既存データのresetや利用者fileへの障害注入は禁止です。
```

原子性の実演assertionは次でした。

```js
const before = shop.products();
assert.throws(
  () => shop.checkout(cart([['BOOK', 1], ['CABLE', 11]]), 'atomic-one'),
  rejects(409),
);
assert.deepEqual(shop.products(), before);
assert.equal(existsSync(options.file), false);
```

**確認後のAIへの依頼**

```text
同じテストを保ち、全行検査→candidate→temp/rename→メモリ置換の順で実装してください。
keyは8〜80文字の英数/_/-、cartはSKU順に正規化し、
同key同cartは保存済み注文、異cartは409にしてください。
書込・cleanup失敗を隠さず、保存履歴と在庫を起動時に検査してください。
domain全件を再実行し、料金回帰と新しいGreen、制限、task状態を示してください。
```

```sh
node --test --test-reporter=tap tests/domain.test.mjs
```

著者の実演は**4pass/5fail→同じ9pass、skip0**でした。
**止める条件：** エラーでも成功応答する、先行SKUだけ減る、破損を空データにする、
既存テストの期待を実装に合わせて弱める場合です。正本の期待で修正を依頼します。

### 増分C：HTTPとUIを順に作る

**AIへの依頼：HTTPのRedまで**

```text
REQ-SHOP-008のHTTPテスト3件をtests/http.test.mjsへ先に追加してください。
GET /api/products、POST /api/quote、POST /api/ordersを提供します。
注文はIdempotency-Key header、bodyは{"lines":[{"sku":"BOOK","quantity":2}],"coupon":""}です。
新注文201、同key再送200、異cart/在庫不足409を検査してください。
並行注文は最後の在庫を1件だけが買え、勝者は固定しません。
JSON不正400、Content-Type不正415、16KiB超413、key欠落400、未知route404、
内部I/O失敗500（serverへ原因記録）も検査します。
隔離storageとloopback空きportを使い、自分のserverをcloseしてください。
listen可能な501 stubでassertion Redを観測し、一旦止めてください。
```

**確認後のAIへの依頼：HTTPのGreenとUI**

```text
同じHTTPテストがGreenになる境界処理を実装し、npm test全件を再実行してください。
その後、まず起動可能placeholderの操作不足を確認してください。
確認後にREQ-SHOP-009のpublic/index.html・app.js・style.cssを作ってください。
商品数量→追加→coupon→見積り→注文、明細と現在在庫、エラーalertを表示します。
金額はserverが正本、成功後cartを空にして在庫を再取得、失敗時cartを保全してください。
通信再試行は同cartなら同key、成功/入力変更後はkeyを更新してください。
操作中の入力変更による古い見積りを防ぎ、見積り失敗時は注文できないようにしてください。
UI実装後に同じ操作を再確認してください。
ブラウザ操作が使えなければ、私が通常ブラウザで確認できる手順を示してください。
```

```sh
npm test
```

著者のHTTP実演は**9pass/3fail→同じ12pass、skip0**です。
ブラウザではplaceholderの追加ボタンが期待3・実測0で失敗し、実装後に入口を確認しました。
これはnode:test12件とは別です。
読者はブラウザ自動化を導入する必要はなく、次節の手動受入で業務結果を確認できます。

### Green後だけ、限定refactorと回帰を依頼する

```text
現在のGreenを基準に、必要な重複だけ整理してください。
仕様・保存schema・テスト期待は変えず、全npm testと影響する確認を再実行してください。
変更が不要なら不要と説明してください。人工Redや新機能は追加しないでください。
```

著者は応答組立てだけを`checkoutResult`へ抽出し、**同じ12pass、fail0、skip0、exit0**でした。
自分のプロジェクトでもテストの終了コードと未実施を確認します。

### 生成ファイルと、失敗時の確認先

この契約で開発した場合の主要ファイルです。作成はAIへ依頼し、あなたが読みます。

```text
musubix-shopping/
├── package.json / package-lock.json / node_modules/
├── .github/skills/ / .claude/skills/
├── .sdd/specs/shopping-site.md
├── src/       # catalog.mjs、shop.mjs、server.mjs、start.mjs
├── public/    # index.html、app.js、style.css
├── tests/     # domain.test.mjs、http.test.mjs、helpers.mjs
└── data/      # 利用確認用。テストfixtureとは分離
```

| 症状 | 次の操作・停止条件 |
|---|---|
| binやSkillがない | install/initの出力・cwd・配置を確認。無関係なpackage取得で代替しない |
| hostが本文を読めない | 第2節の明示読取を試し、アクセスできなければ停止 |
| `npm test`設定やimportが失敗 | AIに実行契約とsetup修正を依頼。挙動Redには数えない |
| 一部がfail/skip、テストが消える | 失敗とREQを対応付けて修正。同じテストのGreenまで次増分を保留 |
| 「成功」とだけ報告される | command、件数、exit、失敗/未実施、入力ファイルを提示させる |
| store破損・I/Oエラー | 原本を保全、原因を確認。自動resetや破壊的復旧を依頼しない |

## 6. 完成アプリを起動し、通常ブラウザとAPIで確認する

### 新しい確認用storageで起動する

AIに`npm start`と環境変数の契約が実装されたことを確認します。
既存dataを消して初期値に戻すのではなく、新しいfileを選びます。
以下はアプリrootのシェルで実行します。既存・リンクなら停止します。

```sh
test ! -e data/reader-browser.json &&
test ! -L data/reader-browser.json &&
SHOP_PORT=0 SHOP_DATA_FILE=data/reader-browser.json npm start
```

**期待する出力形式：** `Shopping site: http://127.0.0.1:<実際のport>`。
`SHOP_PORT=0`なら空きportを使います。4173などを決め打ちせず、出力URLを開いてください。
起動エラーなら、端末の原因・保存先・契約を確認して停止します。
同じアプリの複数プロセスで同じfileを書かせないでください。

### あなたのブラウザで受入を確認する

新storageの初期在庫から、次の順に操作します。
UIのラベルは生成物で違っても、金額・状態は正本で確認します。

| フロー | あなたが操作すること | 確認する期待 |
|---|---|---|
| 正常注文 | BOOK2とMUG2追加→SAVE500→見積り→注文 | 小計10000、割引1000/500、送料0、total8500。cart空、BOOK6/MUG4 |
| 在庫不足 | BOOK7追加→見積り | 不足のalert、cart7・在庫6保全、注文不可 |
| 送料境界 | cartをBOOK2＋MUG1へ変更、couponなし/ありで見積り | なし8200/送料0、あり8300/送料600 |

注文番号は新規fileの実演では`ORD-0001`でした。
既存fileで試す場合は番号・在庫が異なります。
画面表示だけで原子性・競合・冪等性を合格にせず、domain/HTTPテストとも照合します。

### APIの再送を確認する

ブラウザ確認後、別シェルでアプリrootへ移動し、起動ログのURLを設定します。
この代入例のportは**自分の起動ログの値へ置き換えてから**実行してください。

```sh
export SHOP_URL='http://127.0.0.1:4173'
curl -i "$SHOP_URL/api/orders" \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: reader-order-one' \
  --data '{"lines":[{"sku":"BOOK","quantity":2},{"sku":"MUG","quantity":2}],"coupon":"SAVE500"}'
```

同じコマンドをもう一度送信すると、新規は201、同cart再送は200で同じ注文を返し、
在庫がもう一度減らないことを確認できます。この操作は**実注文を作ります**。
教材の自分専用serverだけで行い、既存keyや不足在庫なら結果が違う理由を確認します。
未使用keyで異cartを試すのではなく、同keyのbodyを変更した再送は409になることを確認します。
確認後、起動した端末でCtrl+Cを押して自分のserverを止めます。データは保全します。

HTTP18件の自動確認も必要なら、次をAIへ依頼できます。
これは読者向けの依頼で、著者のscriptを自動取得する指示ではありません。

```text
scripts/http-demo.mjsを作り、新しい専用storage以外は拒否して、loopback serverで
複合/境界見積り、注文と再送、key衝突、後続SKU不足、不正入力、
並行注文、同file再起動後の再送をassertしてください。
拒否前後の保存bytes不変も確認し、自分のserverを必ずcloseし、storageは残してください。
実際のrequest数・status集計・最終在庫を報告してください。
```

著者の完成scriptは付録Aにあり、18件（正常12・期待エラー6）を実測しました。
読者が別scriptを生成した場合、その件数を著者の18件に読み替えません。

## 7. 要件と結果を照合して完了を判断する

**AIへの依頼**

```text
正本の各REQと現在のコード・テスト・利用確認を照合し、完了/未完了/未実施を示してください。
native taskを実状態へ更新し、.sdd/context.mdに正本とsourceへの参照、
実コマンド・件数・exit、決定、未実施、制限、次の操作を短く残してください。
記録名はこのプロジェクトで選んだ引継ぎ先で、製品の自動生成と称しないでください。
別の実演結果や古いDoneを自分の実行成功として使わないでください。
公開・デプロイ・破壊的復旧は行わないでください。
```

**あなたが満たしたものだけチェックします。**

- [ ] 唯一の正本に目的・対象外・回答とAI判断・REQ/TEST対応がある。
- [ ] 各新増分のassertion Red→同じGreenを記録した。
- [ ] 現在の全テストが成功し、fail/skip/未実施を区別した。
- [ ] 在庫・失敗原子性・再送・再起動・破損拒否を確認した。
- [ ] 通常ブラウザの正常・在庫不足・送料境界を自分で確認した。
- [ ] serverを停止し、dataと結果・制限を保全した。

AI判断のDoneは、あなたの受入や商用承認、公開完了とは別です。
ログがない・入力が変わった結果は成功根拠にせず、必要な確認をやり直します。
必須の独立レビューやproject checksがある場合は、それを省略してDoneにしません。

## 8. 次の変更も、完成baselineから進める

アプリを一度完成させた後は、旧仕様と結果を消さず変更単位を作ります。
次は**未実施の継続依頼例**であり、今回の教材へ注文取消を実装したという意味ではありません。

```text
sdd-tddで変更SHOP-002を進めてください。
.sdd/specs/shopping-site.md、.sdd/context.md、関連src/tests/public、
package.jsonとlockを必要な範囲だけ読み、現在の入力と旧Doneを照合してください。
変更は「注文取消を1回だけ許可して在庫を戻す」です。
不明は一問ずつ聞き、旧REQ IDを保全して新要件と二重取消の反例を正本へ先に反映してください。
保存schemaと既存注文履歴の互換性、移行/rollbackの必要性を評価し、
破壊的操作は行わず、新task、assertion Red→同じGreen、影響回帰、完了記録を追加してください。
完成baselineが不足すれば先に報告してください。
```

中断時は正本・現在地・未完了を残し、再開時に現行ファイルと照合します。
ホストの`/compact`や`/resume`を使うなら利用可能性をヘルプで確認してください。
本実演では未実施です。セッション操作自体は検証や完了判断の代わりになりません。
仕様・tests・Doneのない既存サイトには完成baselineがあると仮定しません。

## 付録A：完成companionの確認と、任意のTDD再演

ここは**自分のAI開発とは別の経路**です。
著者の完成実装を動かす・比較する場合だけ使ってください。
source・tests・UI・正本と実演時の途中状態は
[examples/shopping-site](../examples/shopping-site/)にあります。
examplesはnpm公開packageには同梱されていません。
この記事とexamplesを含むローカルcheckoutを用意し、そのrootのシェルで始めます。

### 空の比較用プロジェクトへコピーする

自分の開発済みアプリへ上書きしません。
未使用の別rootでinstall/initし、コピーします。`mkdir`が失敗したら停止します。

```sh
export MUSUBIX_SOURCE="$PWD"
test -f "$MUSUBIX_SOURCE/examples/shopping-site/src/start.mjs" &&
mkdir "$HOME/musubix-shopping-companion" &&
cd "$HOME/musubix-shopping-companion" &&
npm init -y &&
npm install musubix7@latest &&
test -f node_modules/.bin/musubix &&
npx --no-install musubix init &&
test ! -e src && test ! -L src &&
test ! -e public && test ! -L public &&
test ! -e tests && test ! -L tests &&
test ! -e scripts && test ! -L scripts &&
test ! -e steps && test ! -L steps &&
test ! -e .sdd/specs && test ! -L .sdd/specs &&
cp -R "$MUSUBIX_SOURCE/examples/shopping-site/src" \
  "$MUSUBIX_SOURCE/examples/shopping-site/public" \
  "$MUSUBIX_SOURCE/examples/shopping-site/tests" \
  "$MUSUBIX_SOURCE/examples/shopping-site/scripts" \
  "$MUSUBIX_SOURCE/examples/shopping-site/steps" . &&
cp -R "$MUSUBIX_SOURCE/examples/shopping-site/.sdd/specs" .sdd/ &&
npm pkg set 'scripts.test=node --test --test-reporter=tap tests/*.test.mjs' \
  'scripts.start=node src/start.mjs'
```

このrootは第2〜6節の自作rootとは別です。以後のコマンドはこの比較用rootで実行します。
manifest/lockと導入Skillをコピーで上書きせず、自分のinstall結果を保ちます。
`.mjs`はnpm初期設定の`type:"commonjs"`でも実行でき、
UIの`app.js`はHTMLの`type="module"`で実行します。

```sh
npm test
node scripts/http-demo.mjs data/companion-http.json
```

期待は12pass/skip0と次のHTTP集計です。fileが既存なら新しい名前を選びます。
scriptは既存file・ディレクトリ・リンクを拒否し、自分のserverをcloseしてdataを残します。

```json
{
  "total": 18,
  "successful": 12,
  "expectedErrors": 6,
  "statuses": { "200": 9, "201": 3, "400": 3, "409": 3 },
  "finalOrders": 3,
  "finalBookStock": 0
}
```

ブラウザ確認はHTTP用fileを流用せず、新しいfileで起動します。

```sh
test ! -e data/companion-browser.json &&
test ! -L data/companion-browser.json &&
SHOP_PORT=0 SHOP_DATA_FILE=data/companion-browser.json npm start
```

表示URLで第6節の3フローを確認し、Ctrl+Cで停止します。
実装全文の入口は[shop](../examples/shopping-site/src/shop.mjs)、
[server](../examples/shopping-site/src/server.mjs)、
[起動](../examples/shopping-site/src/start.mjs)、
[UI](../examples/shopping-site/public/app.js)、
[tests](../examples/shopping-site/tests/)です。

### 途中状態からRed/Greenを再演する場合

`steps/`は実演時のsnapshotで、`src/`へコピーして使います。直接起動するものではありません。
**完成した自作アプリでは行わず、上で作った比較用rootだけ**で行います。
完成sourceを未使用backupへ控えます。

```sh
test ! -e src/shop.final.mjs && test ! -L src/shop.final.mjs &&
test ! -e src/server.final.mjs && test ! -L src/server.final.mjs &&
cp src/shop.mjs src/shop.final.mjs &&
cp src/server.mjs src/server.final.mjs
```

各Redコマンドは**挙動assertionでexit1になることが期待**です。
失敗を見たうえで次のGreenへ進み、setupエラーなら停止します。

```sh
cp steps/shop-stub.mjs src/shop.mjs
node --test --test-reporter=tap --test-name-pattern='TEST-PRICE' tests/domain.test.mjs
```

```sh
cp steps/shop-pricing.mjs src/shop.mjs
node --test --test-reporter=tap --test-name-pattern='TEST-PRICE' tests/domain.test.mjs
```

料金は0pass/4fail→4passです。次は料金実装のまま全domain9件を実行します。

```sh
node --test --test-reporter=tap tests/domain.test.mjs
```

```sh
cp steps/shop-before-refactor.mjs src/shop.mjs
node --test --test-reporter=tap tests/domain.test.mjs
```

注文は4pass/5fail→9passです。次はlisten可能なHTTP stubへ切り替えます。

```sh
cp steps/server-stub.mjs src/server.mjs
npm test
```

```sh
cp src/server.final.mjs src/server.mjs
npm test
```

HTTPは9pass/3fail→12passです。最後に完成shopへ戻して回帰します。

```sh
cp src/shop.final.mjs src/shop.mjs
npm test
```

12passを確認します。完成済みtestsを選んで再演するこの操作は、
読者自身が新しいtestを先に書いたTDD履歴にはなりません。
UI placeholderは`steps/index-placeholder.html`にも残していますが、
通常の開発経路・完成確認では切り替える必要はありません。

## 付録B：実際の依頼・Skill適用と、実演結果

2026-11-29、著者は公開musubix7@latestを
`/tmp/demo-musubix7/shopping-site`へ導入し、0.1.4を解決しました。
旧TODOを削除せず別サブディレクトリへ分離しました。
実演source、manifest/lock、Skill配置、dataと外部ログを保全しています。
配布companionと別の再現rootのsource/spec/tests12ファイルは実演とbytes一致を確認しました。

### 自然言語の実際の出所と、AIの判断

最初の所有者依頼は、調整役が開発セッションへ渡した依頼の所有者要求部分に保存されています。

> docs/ ディレクトリ以下に、「musubix7によるAI Codingガイド」という記事を書きます。要件定義から実装、テストまで、どのように開発していくかを手順を詳細に示します。実際に/tmp/demo-musubix7にmusubix7をインストールして、アプリ開発をしながら、その結果をもとに記事を作成します。GitHub Markdown書式で、日本語で作成。

その後、所有者から直接、次が届きました。

> 開発するのは中規模程度の複雑な処理をするショッピングサイトにします。

AIは商品/カート/在庫/複合料金/注文のローカルWeb範囲を調整役へ提案し、
旧TODOの保全と同じ作業の継続について質問して、返答を待ちました。
調整役はその範囲を指示し、実決済・外部サービス・公開を対象外としました。
価格・割引率・送料・数量制限はAIの教材判断です。所有者に業務承認を得た履歴ではありません。
本文の送料の質問・回答、工程別プロンプトもこの履歴ではありません。
長い作業依頼を、デモrootで利用者が入力した対話的開発プロンプトとして見せてはいません。

### ロードと、ホストが実行した作業

保存イベントには、ホストのSkill toolへCopilotが送った引数と、
`skill.invoked`、`skill.context_delivered_ref`があります。
以下は**実際のtool引数**で、読者がシェルへ入力するものではありません。

```json
{"skill":"technical-writing"}
{"skill":"sdd-tdd"}
```

`source:project`、`trigger:agent-invoked`で、
製品worktree側の`.github/skills/<Skill名>/SKILL.md`をロードしました。
初回`sdd-tdd`は旧TODO段階で、題材変更後は保持した指示を使い、
shopping-siteに導入した本文も明示読取・bytes一致確認して適用しました。
`copilot skill list`は導入先の3project Skillsを発見しました。
**独立したデモ対話で自然言語だけから自動発火した観測、
利用者の対話的`/sdd-tdd`展開はありません。**

| 依頼・適用 | ホストが実行した作業 | ファイル・実測出力 |
|---|---|---|
| 導入・Skill確認 | パス確認、npm install、bin確認、init、一覧・本文読取 | 0.1.4、manifest/lock、両ホストの配置 |
| `sdd-tdd`の仕様・計画 | 正本を実装前に作成、native taskと依存を記録 | `.sdd/specs/shopping-site.md`、REQ-SHOP-001〜009 |
| テスト先行の指示 | tests作成→stubでassertion Red→編集→同じGreen | domain9件、HTTP3件 |
| 回帰・利用確認 | 応答重複の限定refactor、npm test、実HTTP・ブラウザ操作 | 回帰12pass、HTTP18件、browser3フロー/6assertions |
| `technical-writing` write | sourceと結果を限定読取、記事・companion・再現確認 | 本記事、全文source、外部receipt |
| 完了・保全 | 現在地と制限の記録、task更新、server停止 | `.sdd/context.md`、保全data |

これらはCopilotがnative読取・編集・計画・実行toolを使って進めた自動作業です。
各行ごとに人間が開発プロンプトを入力したわけではなく、
musubix7の専用「注文実装CLI」が実行したわけでもありません。
ブラウザは環境操作用の別Skill`orca-cli`を明示ロードし、Orcaブラウザを使いました。
読者にOrcaや同じ自動化toolを要求するものではありません。

### 実演の受入結果

| 段階 | 実演コマンド | tests | pass | fail | skip | exit |
|---|---|---:|---:|---:|---:|---:|
| A Red | `npm test`：料金 | 4 | 0 | 4 | 0 | 1 |
| A Green | 同じtests | 4 | 4 | 0 | 0 | 0 |
| B Red | `npm test`：注文5件追加 | 9 | 4 | 5 | 0 | 1 |
| B Green | 同じtests | 9 | 9 | 0 | 0 | 0 |
| C Red | `npm test`：HTTP3件追加 | 12 | 9 | 3 | 0 | 1 |
| C Green | 同じtests | 12 | 12 | 0 | 0 | 0 |
| refactor回帰 | `npm test`：最終source | 12 | 12 | 0 | 0 | 0 |

各Red/Green間のtestsのbytes一致を確認しました。
HTTP18件は200×9、201×3、400×3、409×3、最終orders3・BOOK在庫0でした。
拒否前後のstore bytes不変、競合の201/409各1件、再起動後の再送200を確認しました。
競合の勝者・response順は固定していません。

最終ブラウザは入口、複合見積り、注文/在庫、在庫不足保全、送料境界2例の
**6assertions、3フローが成功**し、console取得は0件でした。
注文時はORD-0001、8500円、BOOK6/MUG4でした。
画面だけでなくAPI在庫・保存stateも照合しました。
UI入口Redは追加ボタン期待3・実測0で、node:test12件とは別に記録しました。

![実演の最終sourceで注文を確定した画面。ORD-0001、8500円、BOOK在庫6・MUG在庫4。](assets/ai-coding-shopping-order.png)

完全ログ・snapshot・receiptは外部作業artifactへ保存し、
製品repoへ私有パス・全文transcript・node_modules・lock・dataをコピーしていません。
記事執筆は`technical-writing`のwrite手順で行い、日本語添削review/GiNZAは未実施です。
過去の製品テストをこのアプリの成功根拠へ流用していません。

## 付録C：制限と参考資料

JSON transactionは**単一Nodeプロセス・同一ローカルFS**向けです。
別プロセスwriter、ネットワークFS、fsyncによる電源断耐性は保証しません。
専用fixtureでrename失敗を確認しましたが、全てのストレージ障害の検証ではありません。
商品・料金ルールは固定で、起動時に保存履歴と現ルールを照合します。
価格・ルール変更には履歴/schema互換性を検討する必要があり、移行機能は未実装です。

client keyのページreload後復元、認証、実決済、個人情報、商用運用、性能、
他OS、独立レビュー、Claude実行、対話的Skill activation、圧縮・再開は未実施です。
追加typecheck/lint/formatterは設定しておらず、実行済みとはしません。
自分のprojectに必須checkがあれば適用し、未確認・fail・skipをDoneに含めないでください。

入口は[README-ja](../README-ja.md)、[sdd-tdd本文](../.github/skills/sdd-tdd/SKILL.md)、
[ワークフロー](../.github/skills/sdd-tdd/references/workflow.md)、
[インタビュー](../.github/skills/sdd-tdd/references/interview.md)、
[検証](../.github/skills/sdd-tdd/references/verification.md)です。
Git上の文書とnpm公開物は配布内容が異なります。
導入した版とSkill、現在のファイルと実結果を確認して、自分の開発を進めてください。
