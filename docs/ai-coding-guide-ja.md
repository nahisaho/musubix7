# musubix7によるAI Codingガイド

**中規模のショッピングサイトで問題になる複合料金、在庫、注文の原子性、二重注文対策**を、
実際に作ったローカルWebサイトで学びます。要件定義→設計→テストのRed→実装のGreen→
回帰→HTTP・ブラウザ確認→完了記録までを、実行した結果と再現手順で説明します。

対象読者はNode.jsとシェルの基本を知り、AIへコード生成を頼むだけでなく、
仕様と受入条件で開発を確かめたい人です。実装・テスト・画面・途中状態は
[実行可能なcompanion](../examples/shopping-site/)に収めています。
コードを省略した断片だけで完成を主張する記事ではありません。

所有者は題材を「中規模程度の複雑な処理をするショッピングサイト」と指定しました。
商品数、価格、割引、送料などは**AIが選んだ教材仕様**であり、
利用者から確認済みの業務ルールではありません。
商品3点に絞り、複雑さを料金と状態遷移へ集中させました。
認証、実決済、個人情報、外部サービス、配送連携、公開・デプロイは対象外です。
商用ショッピングサイトが完成したという意味ではありません。

## 1. 実演の環境と根拠

2026-11-29に、次の環境で実際に開発・実行しました。

| 項目 | 実測・扱い |
|---|---|
| OS | Linux x86_64 |
| Node.js | v24.22.1 |
| npm | 11.19.1 |
| 開発実行者 | GitHub Copilot CLI 1.0.117 |
| 公開package | `npm install musubix7@latest`で解決した**0.1.4** |
| 実演root | `/tmp/demo-musubix7/shopping-site` |
| アプリのframework | なし。Node.js標準HTTP、`node:test`、HTML/CSS/JavaScript |
| Skill配置CLIの前提 | 公開packageの`engines.node`は`>=22`。本実演の検証はNode.js 24のみ |
| ブラウザ | Orcaの組み込みブラウザを実使用。**Orcaは製品・アプリの必須条件ではない** |

musubix7は独自モデルやアプリ生成サービスではなく、要件・仕様・計画・テスト・完了判断を
つなぐAgent Skillsです。ファイル編集、計画、コマンド実行、対話はホストが行います。
ホストの導入・認証・利用権限は
[Copilot CLIの公式手順](https://docs.github.com/en/copilot/how-tos/copilot-cli/cli-getting-started)
などで別途準備します。

| 本記事の情報 | 区分 |
|---|---|
| install、Red/Green、回帰、HTTP、ブラウザの結果 | 今回の実行で観測した事実 |
| 料金ルール、設計、対象外 | 実装前に仕様化したAI判断 |
| 次節の所有者依頼・題材変更・Skillロード記録 | 保存した会話・ホストのtool/Skillイベントで確認した事実 |
| 「読者向け」「説明例」と記した開発依頼、質問・回答、継続依頼 | 実際には入力していない例。実行履歴と区別する |
| Claude操作、対話的`/sdd-tdd`、圧縮・再開 | 利用案内。今回の実行成功を主張しない |

記事の執筆には`technical-writing`のwrite手順を使い、直接関係するSkill・導入CLIと
実演の仕様、コード、テスト、実行結果を根拠にしました。
日本語添削のreviewは未実施で、Python/GiNZAは導入・実行していません。
製品の過去のテスト結果を、このアプリの成功根拠へ流用していません。

## 2. 安全な実演先を用意して公開版を導入する

### 既存ディレクトリを保全する

実演には`/tmp/demo-musubix7`を使いました。
先行して作ったTODOの実演とcommit・証拠を保全し、
未作成と確認した`shopping-site`サブディレクトリへ分離しました。
そのため、完成後のこの環境では同じ場所へ初期化・コピーを再実行しません。

```sh
ls -ld /tmp/demo-musubix7
ls -ld /tmp/demo-musubix7/shopping-site
```

既存・非空・リンクの場所が自分のものと確認できなければ停止します。
**削除、reset、既存ファイルへの一括上書きで解決してはいけません。**
新しい環境で再現するならrootを新規作成し、既存環境なら自分の未使用パスを選び、
以後のパスも揃えます。

新しい環境では、まず次を実行します。既存パスなら`mkdir`が停止します。

```sh
mkdir /tmp/demo-musubix7
```

実演でのサブディレクトリ作成・install・initは次の順序です。
`&&`で前段の失敗時に後続を止めます。

```sh
mkdir /tmp/demo-musubix7/shopping-site &&
cd /tmp/demo-musubix7/shopping-site &&
npm init -y &&
npm install musubix7@latest &&
test -f node_modules/.bin/musubix &&
npx --no-install musubix init
```

package名は`musubix7`、bin名は`musubix`です。
local binを確認して`--no-install`を付けることで、
bin欠落時に無関係な同名packageを取得する操作を避けます。
binがなければ、install結果を確認してから進めます。

```sh
node --version
npm --version
copilot --version
npm ls --depth=0
ls -l node_modules/.bin/musubix
```

実測の抜粋です。

```text
shopping-site@1.0.0 /tmp/demo-musubix7/shopping-site
└── musubix7@0.1.4
```

`init`のJSONは`ok:true`、`changed:true`となり、各Skillの
`identity:"musubix7@0.1.4"`と両ホストへのコピーを確認しました。
`latest`は動く指定なので、将来も0.1.4になるとは限りません。
実際の`package.json`と`package-lock.json`、解決した版を記録します。
保存したmanifest/lockで同じ依存を導入し直す場合は`npm ci`を使います。

### 配置とSkill適用を分けて確かめる

| Skill | Copilot CLI | Claude Code |
|---|---|---|
| `sdd-tdd` | `.github/skills/sdd-tdd/` | `.claude/skills/sdd-tdd/` |
| `existing-code-requirements` | `.github/skills/existing-code-requirements/` | `.claude/skills/existing-code-requirements/` |
| `technical-writing` | `.github/skills/technical-writing/` | `.claude/skills/technical-writing/` |

baselineは`.sdd/skill-install.json`と、ECR・文書Skill用の
`.sdd/skill-install-existing-code-requirements.json`、
`.sdd/skill-install-technical-writing.json`です。
`init`はGit操作、依存install、モデル選択、認証変更、Skill実行を行いません。
衝突や途中I/O失敗を成功扱いにせず、
[安全な再実行](../README-ja.md#配置先と安全な再実行)の説明に沿って差分を確認します。

新規開発なので選ぶSkillは`sdd-tdd`です。
ECRは既存コードからの要件整理向けで、今回の自動前処理ではありません。

```sh
cd /tmp/demo-musubix7/shopping-site
copilot skill list
```

実測では3つのproject Skillsが表示されました。
ただし**配置・発見・ロード・手順の適用は別の確認**です。
今回のホスト提供Skill loaderは製品worktree側の`sdd-tdd`をロードしました。
導入先の本文を明示的に読み、同じ本文とのbytes一致を確認し、
仕様→native計画→Red/Green→証拠という指示を適用しました。
デモrootで対話的`/sdd-tdd`の自動展開を実証したわけではありません。

読者の対話開始用の**シェルコマンド**は`copilot`です。
起動後、**ホスト内slash command**として次を入力します。シェルには入力しません。

```text
/sdd-tdd
```

またはSkill名を明示した自然言語を使い、対象の`SKILL.md`が読まれたことを確認します。
利用不能なら、明示的なファイル読取とslash commandの未確認を区別して記録します。
配置やプロンプトだけでAIの遵守・実装・テスト成功が保証されるわけではありません。

Claude Codeなら導入先rootで`claude`を起動し、
`.claude/skills/sdd-tdd/SKILL.md`と`/sdd-tdd`の利用状況を確認します。
本実演ではClaudeの起動・開発は未実施です。
具体的な操作例は[ホスト差分](../.github/skills/sdd-tdd/references/hosts.md)を参照してください。

### 依頼からSkill適用・自動作業まで：今回の実測ウォークスルー

**観測できたのは、Copilot自身によるSkillの明示ロードと、その指示を適用した作業です。**
自然言語だけから導入先Skillが自動発火したという実証ではありません。
ここで「自動作業」と呼ぶのは、受けた依頼に対してCopilotがtoolを選び、
ファイルを読み書きし、コマンドを実行して結果を確かめた部分です。
人間が以下の各工程を一行ずつ操作したわけではありませんが、
Skill単独で動く別のアプリ生成エンジンがあるわけでもありません。

#### 実際に受けた自然言語と、その出所

最初の所有者依頼は、調整役からこの開発セッションへ渡された作業依頼の
`Owner requests:`部分に、次のとおり保存されています。

> docs/ ディレクトリ以下に、「musubix7によるAI Codingガイド」という記事を書きます。要件定義から実装、テストまで、どのように開発していくかを手順を詳細に示します。実際に/tmp/demo-musubix7にmusubix7をインストールして、アプリ開発をしながら、その結果をもとに記事を作成します。GitHub Markdown書式で、日本語で作成。

この依頼そのものはアプリの業務ルールを指定していません。
先行するTODO題材は、調整役の小規模教材の推奨を受けたAIの選択でした。
その後、所有者からこのセッションへ次の**直接の題材変更**が届きました。

> 開発するのは中規模程度の複雑な処理をするショッピングサイトにします。

Copilotは旧TODOを削除して進むのではなく、調整役へ範囲の確認を送り、
返答を待ちました。実際の質問から、判断部分を抜粋します。

> 商品一覧/カート/在庫整合性/複合割引・送料/注文確定を持つローカルWebサイト、実決済・外部サービス・公開なし、実assertion Red→Greenとブラウザ実演から記事を差し替える変更として進める判断を提案しますが、この境界で同じIssue #34・item60を継続してよいですか（新dispatchが必要なら送ってください）？

調整役の返答には、次の指示がありました。

> 提示された商品一覧/カート/在庫整合性/複合割引・送料/注文確定のローカルWeb範囲で進め、実決済・外部サービス・公開は対象外。旧TODO・commit・証拠を保全してshopping-siteサブディレクトリへ分離し、記事はショッピングサイト題材へ変更してください。

これは**作業範囲・保全方法についての調整役との実際の往復**です。
送料や割引率について所有者に質問して回答を得た履歴ではありません。
価格、数量制限、SAVE500、送料境界、JSON保存はAIが教材仕様として選びました。
所有者の題材指定、調整役の作業指示、AIの業務・設計判断を混同しません。
また、調整役の長い作業依頼全体を、デモrootで利用者が対話的に入力した
「ショッピングサイト開発プロンプト」として見せることもしません。

#### 何を「発火」と呼べるかを記録で分ける

保存したホストイベントには、CopilotがSkill loaderへ送った次の呼出しがあります。
これは**実際のtool呼出しの引数**であり、シェルや読者用プロンプトではありません。

```json
{"skill":"technical-writing"}
{"skill":"sdd-tdd"}
```

各呼出しの後に`skill.invoked`と`skill.context_delivered_ref`を確認しました。
`skill.invoked`の`source`は`project`、`trigger`は**`agent-invoked`**です。
読まれたのは製品worktree側の`.github/skills/<Skill名>/SKILL.md`で、
`sdd-tdd`の初回ロードは先行TODO開発の段階でした。
題材変更後はその指示を引き継ぎ、shopping-siteに導入した本文も明示的に読みました。
新しいshopping対話で再び自動ロードされた、とは記録していません。

| 確認対象 | 今回の観測 | 意味・限界 |
|---|---|---|
| 配置 | `npx --no-install musubix init`で両ホストのSkillを配置 | 指示ファイルの導入。アプリ開発の開始ではない |
| 発見 | shopping-siteで`copilot skill list`が3つのproject Skillsを表示 | ホストが見つけたこと。本文のロード・遵守までは証明しない |
| 明示ロード | ホストのSkill tool呼出しと`agent-invoked`イベント | CopilotがSkillを指定して本文を取り込んだこと |
| 導入本文の適用 | shopping-siteの`SKILL.md`を明示読取し、ロード済み本文とbytes一致を確認 | 導入版の指示と仕様→計画→Red/Green→完了の作業を対応付けられる |
| 利用者の`/sdd-tdd` | デモでの対話入力・展開は未実施 | 上の明示ロードと同じ履歴にはしない |
| 自然言語だけによる自動選択 | 導入先の独立した対話セッションでは未検証 | 自動発火の条件や必ず選ばれるという保証は示せない |

`technical-writing`は記事作成のwrite手順、`sdd-tdd`は新規アプリ開発の順序と
根拠の扱いへ適用しました。`existing-code-requirements`は発見されましたが使用していません。
ブラウザ確認には別の`orca-cli`を明示ロードして使いました。
これはOrca環境の操作用であり、musubix7が提供する開発Skillでも必須依存でもありません。

#### Skillの指示を受け、ホストが何を実行したか

次の表は、**この実演で実行した工程**です。各行ごとに利用者が新しいプロンプトを
入力したという意味ではありません。Copilotが依頼・Skill本文・現在の結果を読み、
native toolで次の操作へ進めました。コマンド結果はホストが回収しました。

| 依頼・判断の入口 | 適用した指示 | Copilotが実行した作業 | ファイル・観測された出力 |
|---|---|---|---|
| 実導入して記事を書く | 配置と適用を混同せず根拠を確認 | 既存パスを確認、npm導入、local bin確認、init、Skill一覧・本文読取 | 公開0.1.4、manifest/lock、両ホストのSkill配置 |
| 所有者のショッピング題材変更と調整役の返答 | 対象・非対象、未解決点、AI判断を分離 | 旧TODOを保全し、新rootの目的・反例・設計を実装前に記述 | `.sdd/specs/shopping-site.md`、REQ-SHOP-001〜009 |
| 仕様を順に満たす | 仕様からnative計画、依存、実際の進捗 | native `todos`/`todo_deps`へ新taskを登録・更新 | `shop-spec`→`shop-pricing`→`shop-orders`→`shop-http`、完了条件 |
| 複合料金を実装する | 意味あるassertion Red→同じGreen | 料金4件を先に作成、起動可能stubへ`npm test`、最小の料金処理を編集、同じテストを再実行 | `tests/domain.test.mjs`、`src/shop.mjs`、003/004：0pass・4fail→4pass |
| 在庫・注文・保存を実装する | 失敗原子性、互換性、明示エラーを検証 | 注文5件を追加してRed、全行検査・保存成功後commit・key再送を実装、再実行 | 005/006/007：4pass・5fail→9pass、再起動・I/O失敗・破損拒否 |
| HTTPと操作画面を作る | 境界・負のケースを観測 | HTTP3件を追加して501 stubでRed、HTTP処理を編集、追加ボタン0の画面Red確認後にUI実装 | `src/server.mjs`、`public/`、008/009：9pass・3fail→12pass、画面入口0→3 |
| 重複を整理し利用結果を確認する | 既存Green基準のrefactorと関連回帰 | `checkoutResult`抽出、`npm test`、HTTP script実行、実ブラウザ操作・assertion | 回帰12pass、HTTP18件、ブラウザ3フロー/6assertions |
| 成果を記事と再現手順へ残す | `technical-writing`のwrite、事実・例・未実施を区別 | 実装・ログを限定読取、記事とcompanion作成、別rootで再現、リンク・文書確認 | 本記事、`examples/shopping-site/`、同じRed/GreenとHTTP結果、外部receipt |
| 完了・保全 | 正本・入力・結果・制限を照合してDone | `.sdd/context.md`記述、native task更新、自分のserver停止、ローカルcommit | 実演data保全。所有者の受入・公開とは別のAI判断のDone |

表のREQ略記は`REQ-SHOP-`を省略しています。
各増分の具体的なassertion・編集内容・出力は後続の節で確認できます。
順序はSkillが指示し、実際の探索・ファイル編集・テスト実行はCopilotの
`view`/`apply_patch`/`bash`などのnative toolが担いました。
musubix7のCLIに「料金実装」「注文テスト」「記事作成」の専用コマンドがあるわけではありません。
Skillがあっても、根拠を伴わない成功報告や不正なRedを受け入れない確認は必要です。

#### 読者が同じ進め方を依頼する最小プロンプト

以下は**読者向けの新しい入力例・今回未入力**です。
上の実測履歴を再現した会話ログではなく、各段階でホストへ頼む内容を示しています。
新規開発の最初からなら、次節の一つの依頼例でまとめて頼めます。

| 段階 | ホストへ入力する自然言語の例 |
|---|---|
| 要件確認 | 「sdd-tddを使ってください。目的と対象外を整理し、結果に影響する不明だけ一問ずつ聞いて、回答待ちの部分は実装しないでください。通常判断はAI判断と記してください」 |
| 正本 | 「確認済みの回答とAI判断を分け、`.sdd/specs/shopping-site.md`へREQ ID、例・反例、TEST対応、設計判断を先に記してください」 |
| 計画・状態 | 「正本からnative taskと依存・完了条件を作り、着手・完了の実際の状態を更新してください。使えない機能は報告してください」 |
| 実装 | 「料金から一増分ずつ、起動可能な状態でassertion Redを観測し、同じテストがGreenになる最小実装へ進んでください。実コマンドと件数を残してください」 |
| 回帰 | 「既存Greenを基準に必要な重複だけ整理し、同じテストと影響する検証を再実行してください。skip・未実施を成功に含めないでください」 |
| 完了 | 「REQと現在の結果を照合し、正本への参照・実結果・未実施・制限・次の操作を短く残してください。公開や破壊的操作は行わないでください」 |

この実演では、利用者が工程別の開発プロンプトを追加で打つ代わりに、
Copilotが受領した作業依頼と明示ロード済みSkillをもとにtool呼出しを続けました。
上の例を入力すれば必ず同じ自動選択・結果になる、という保証はありません。
質問が返った場合は一問への回答を正本へ反映してから次へ進みます。
本記事の架空の送料質問を、この実演で実際に得た回答に読み替えないでください。

## 3. 要件定義：複雑さを観測可能なルールにする

### 最初の依頼例

以下は**説明用の入力例**であり、実際のプロンプト履歴ではありません。
自然言語が製品コードを自動実行するものでもありません。

```text
sdd-tddを使い、このrootでローカルのショッピングサイトをゼロから作ってください。
商品一覧、カート、数量割引・クーポン・送料の複合計算、注文時の在庫チェック、
注文失敗時の原子性、同じ注文の再送による二重減算防止、JSON永続化が対象です。
実決済、外部サービス、認証、個人情報、公開は不要です。
判断に影響する不明だけを一問ずつ確認し、AIの教材判断と人間の回答を区別してください。
.sdd/specs/shopping-site.mdに目的・対象外・REQ ID・例/反例・テスト対応・設計を先に記し、
native計画、意味あるassertion Red→同じGreen、回帰、実HTTP、実ブラウザ、Doneまで進めてください。
テストの保存先は隔離し、既存データを消さず、未実施やskipを成功扱いにしないでください。
```

### 不明点は一問ずつ尋ねる

実業務で価格が変わるなら、送料の判定順を想像で補わないでください。
次は**架空の説明例**です。この実演でこの質問・回答は行っていません。

| 順序 | 説明例 | 反映 |
|---|---|---|
| 質問1 | AI「送料無料の判定はクーポン適用前ですか、後ですか？」 | 未回答の間は送料の該当部分を確定・実装しない |
| 回答1 | 利用者「適用後の商品額で判定してください」 | REQ-SHOP-004へ適用順と境界例を記す |
| 質問2 | 回答1を反映後、AI「同じ注文キーで異なるカートを送った場合は？」 | 二重注文と入力変更を区別する |
| 回答2 | 利用者「エラーにし、元の注文は変えないでください」 | REQ-SHOP-006へ409とデータ保全を記す |

既知の回答を聞き直さず、回答がなければ該当部分をblockerとして残します。
今回の通常判断は教材としてAIが選択し、**AI承認**と記しました。
所有者のサイト題材の指定を、具体的な割引率の人間承認へ読み替えていません。

### 唯一の正本と受入条件

正本はアプリrootの`.sdd/specs/shopping-site.md`です。
[companionの正本全文](../examples/shopping-site/.sdd/specs/shopping-site.md)には
目的、読者、対象外、仮定、設計、REQ/TEST対応、完了条件を収めています。
この記事は説明であり、別の競合する仕様を作るものではありません。

教材の料金ルールは次です。価格は税込・JPYの整数です。

| SKU | 商品 | 単価 | 初期在庫 |
|---|---|---:|---:|
| BOOK | 設計の本 | 3200円 | 8 |
| MUG | マグカップ | 1800円 | 6 |
| CABLE | USBケーブル | 1200円 | 10 |

```text
subtotal = 単価 × 数量の合計
bulkDiscount = subtotal >= 10000 ? floor(subtotal / 10) : 0
SAVE500は数量割引後が5000円以上の場合だけ500円引き
shipping = 両割引後の商品額 >= 8000 ? 0 : 600
total = subtotal - bulkDiscount - couponDiscount + shipping
```

各行の数量は1〜20の整数、SKU重複は拒否します。
空カート、未知SKU、非数・小数・範囲外の数量、未知couponは400、
現在在庫を超える注文は409です。見積りは在庫を予約しません。

特に次の2例を受入条件へ先に記しました。

| 入力 | 計算 | 期待total |
|---|---|---:|
| BOOK×2＋MUG×2、SAVE500 | 10000−1000−500、送料0 | 8500円 |
| BOOK×2＋MUG×1、couponなし | 8200、送料0 | 8200円 |
| 同じカート、SAVE500 | 8200−500＝7700、送料600 | 8300円 |

**クーポンで送料無料の境界を下回り、総額が増える**という非直感的な結果も、
この教材では意図したルールです。AIが「便利そうだから」と適用順を変えないよう、
仕様・テスト・画面の注意書きで揃えました。

主な対応は次のとおりです。詳細は正本を参照します。

| REQ | 確認するもの | TEST・観測 |
|---|---|---|
| REQ-SHOP-001/002 | 商品・在庫、入力検査 | PRICE-INVALID、SHOP-ORDER、HTTP-FLOW |
| REQ-SHOP-003/004 | 複合割引、送料境界 | PRICE-COMPOSITE/BOUNDARY/SHIPPING、ブラウザ |
| REQ-SHOP-005 | 全行在庫検査、注文の原子性、競合 | SHOP-ATOMIC、HTTP-CONCURRENT |
| REQ-SHOP-006 | 冪等性、同key異cart、再起動後再送 | SHOP-IDEMPOTENCY/ORDER、HTTP-FLOW |
| REQ-SHOP-007 | 永続化、I/O失敗、破損拒否 | SHOP-IO/CORRUPT/ORDER |
| REQ-SHOP-008/009 | HTTP境界、画面の正常・失敗フロー | HTTP-ERRORS、実ブラウザ |

表のTEST名は実際のテスト名の`TEST-`接頭辞を省略しています。

## 4. native計画と設計を作る

仕様は「何を満たすか」、計画は「どの順で、何を確認して終えるか」です。
実演ではホスト提供のnative `todos`と`todo_deps`へ依存・完了条件・実際の進捗を記録しました。
製品に専用の`musubix task list`コマンドがあるわけではありません。
読者は自分のホストの計画・task機能を使います。
利用不能なら短い引継ぎへ残し、独自schedulerを作りません。

次は**アプリ実演完了・記事執筆開始時**の実際の計画です。

- [x] `shop-spec`：導入、正本、REQ/TEST対応、AI承認の設計。
- [x] `shop-pricing`：仕様後、料金4件のRed→同じGreen。
- [x] `shop-orders`：料金後、注文・保存5件追加のRed→Green。
- [x] `shop-http`：注文後、HTTP3件追加のRed→Green、UIと実ブラウザ。
- [ ] `shop-guide`：実測に基づく記事とcompanionの作成（作業中）。
- [ ] `shop-delivery`：掲載source再現、文書・リンク確認、commit・receipt。

旧TODOのDoneを、新しいサイトの成功に使い回していません。
新しい`SHOP-001`と新しいtaskを作り、旧履歴は保全しました。

### 最小の設計を選ぶ

| 責務 | ファイル・判断 |
|---|---|
| 商品 | [`src/catalog.mjs`](../examples/shopping-site/src/catalog.mjs)：固定商品・価格・初期在庫 |
| 業務・保存 | [`src/shop.mjs`](../examples/shopping-site/src/shop.mjs)：正規化、料金、在庫、注文、冪等性、JSON transaction |
| HTTP | [`src/server.mjs`](../examples/shopping-site/src/server.mjs)：JSON境界、status、静的UI |
| 起動 | [`src/start.mjs`](../examples/shopping-site/src/start.mjs)：loopbackだけにlisten |
| 画面 | [`public/app.js`](../examples/shopping-site/public/app.js)：操作、見積り、注文結果、失敗表示 |
| 検証 | [`tests/`](../examples/shopping-site/tests/)：業務9件＋HTTP3件、隔離storage |

TypeScriptやframeworkは有用ですが、この実演では追加ビルド・framework依存を避けました。
メモリだけでは再起動後の注文再送を扱えないためJSON保存を選びました。
DBは複数writer向けですが、今回の単一Node processには同期transactionが最小です。

注文は次の順序で実行します。

```text
key検査 → cart正規化 → 保存済みkey照合
  同key・同cartなら保存済み結果（在庫を再減算しない）
  同key・異cartなら409
新注文なら料金計算 → 現在の全行在庫検査 → candidate作成
  → 同ディレクトリの一意tempへ書込 → rename
  → 保存成功後だけメモリ状態を置換 → 成功応答
```

**在庫を1行ずつ変更しながら検査しない**ことが重要です。
BOOKを減らした後にCABLE不足が分かるような部分更新を避けます。
同期区間に`await`を置かず、単一process内の競合HTTP注文を直列に確定します。
別processや電源断に対する保証とは別です。

## 5. 読者がコードと途中状態を再現する準備

companionには完成sourceに加え、実演時のrunnable stub・途中状態を収めています。
`steps/`は**`src/`や`public/`へコピーして使う教材用スナップショット**で、
直接起動するentrypointではありません。
完成codeを読めば済む場合は、以下のTDD再演を行う必要はありません。

この記事とexamplesを含む**手元checkoutのroot**で、source位置を控えます。
examplesはnpm packageへ同梱されていません。`node_modules/musubix7/examples`を探さないでください。

```sh
export MUSUBIX_SOURCE="$PWD"
```

前節のinstall/initを済ませた、**新規・自分専用のアプリroot**からコピーします。
`src`などが既存なら上書きせず停止し、以下は未作成の場合だけ実行します。
製品のmanifest/lockや導入済みSkillをコピーで上書きしません。

```sh
cd /tmp/demo-musubix7/shopping-site &&
test ! -e src &&
test ! -L src &&
test ! -e public &&
test ! -L public &&
test ! -e tests &&
test ! -L tests &&
test ! -e scripts &&
test ! -L scripts &&
test ! -e steps &&
test ! -L steps &&
test ! -e .sdd/specs &&
test ! -L .sdd/specs &&
cp -R "$MUSUBIX_SOURCE/examples/shopping-site/src" \
  "$MUSUBIX_SOURCE/examples/shopping-site/public" \
  "$MUSUBIX_SOURCE/examples/shopping-site/tests" \
  "$MUSUBIX_SOURCE/examples/shopping-site/scripts" \
  "$MUSUBIX_SOURCE/examples/shopping-site/steps" . &&
cp -R "$MUSUBIX_SOURCE/examples/shopping-site/.sdd/specs" .sdd/ &&
npm pkg set 'scripts.test=node --test --test-reporter=tap tests/*.test.mjs' \
  'scripts.start=node src/start.mjs'
```

`.mjs`なのでnpm初期設定の`type:"commonjs"`でも実行できます。
UIの`app.js`はHTMLの`type="module"`からブラウザで実行します。
依存manifest/lockはこのrootのinstall結果を保ちます。

再演用に、自分の完成sourceを未使用の名前へ控えます。
既存・リンクのbackupがあれば停止してください。

```sh
test ! -e src/shop.final.mjs &&
test ! -L src/shop.final.mjs &&
test ! -e src/server.final.mjs &&
test ! -L src/server.final.mjs &&
cp src/shop.mjs src/shop.final.mjs &&
cp src/server.mjs src/server.final.mjs
```

## 6. 増分A：料金の4件をRedから作る

実演では、仕様を書いた後、まず料金の4件を
[`domain.test.mjs`](../examples/shopping-site/tests/domain.test.mjs)へ書きました。
最初のstubは起動・import可能で、`quote()`が0円の結果を返します。
8500円を期待するassertionが実際に失敗しました。
ファイル欠落・import・構文・compiler失敗をRedの代用にしていません。

複合ルールを確認する実際のテストの抜粋です。

```js
const quote = shop.quote(cart([['BOOK', 2], ['MUG', 2]], 'SAVE500'));
assert.deepEqual(costs(quote), {
  subtotal: 10000, bulkDiscount: 1000, couponDiscount: 500, shipping: 0, total: 8500,
});
```

4件は複合計算・明細、送料の逆転、適用境界、無効・曖昧なcartを検査します。
保存先は各テストが`mkdtempSync`で作る専用ディレクトリです。
テスト後にそのディレクトリだけを片付け、利用者のdataに触れません。

途中状態を使った読者の再演コマンドです。
完成済みテストから対象4件を選ぶので、実演時に4件を順に書いた履歴とは区別します。

```sh
cp steps/shop-stub.mjs src/shop.mjs
node --test --test-reporter=tap --test-name-pattern='TEST-PRICE' tests/domain.test.mjs
```

実演の`npm test`の**Red実測抜粋**です。

```text
# tests 4
# pass 0
# fail 4
# skipped 0
```

exitは1、各失敗は実行済みassertionの`ERR_ASSERTION`でした。
ここから最小の正規化・料金計算・在庫検査を実装して、同じ4件をGreenにしました。
再演では実際の途中実装を使います。

```sh
cp steps/shop-pricing.mjs src/shop.mjs
node --test --test-reporter=tap --test-name-pattern='TEST-PRICE' tests/domain.test.mjs
```

実測は**4件pass、fail 0、skip 0、exit 0**でした。
料金計算の核は、正本の順序をそのままコードへ写しています。

```js
const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
const bulkDiscount = subtotal >= 10000 ? Math.floor(subtotal / 10) : 0;
if (cart.coupon && subtotal - bulkDiscount < 5000) {
  throw new ShopError(400, 'SAVE500 requires at least 5000 yen after bulk discount');
}
const couponDiscount = cart.coupon ? 500 : 0;
const discounted = subtotal - bulkDiscount - couponDiscount;
const shipping = discounted >= 8000 ? 0 : 600;
```

この時点では注文保存はまだstubです。料金がGreenでも全体Doneではありません。

## 7. 増分B：注文・保存の5件を先に追加する

実装前に、次の5件を同じdomainテストへ追加しました。

| TEST | 新しい期待・負のケース |
|---|---|
| SHOP-ORDER | 注文と在庫を保存し、再起動後も同keyで同じ注文を返す |
| SHOP-ATOMIC | BOOKは足りても後続CABLEが不足したら、在庫もfileも変更しない |
| SHOP-IDEMPOTENCY | 行順だけ異なるcartは同一と扱い、同key異cartは409・元bytes保全 |
| SHOP-IO | 自分専用fixtureでrename失敗を起こし、メモリ在庫不変・自分のtempをcleanup |
| SHOP-CORRUPT | 不正JSON、schema不正、注文と在庫の不整合は起動時拒否・resetなし |

原子性テストの実際のassertionです。

```js
const before = shop.products();
assert.throws(
  () => shop.checkout(cart([['BOOK', 1], ['CABLE', 11]]), 'atomic-one'),
  rejects(409),
);
assert.deepEqual(shop.products(), before);
assert.equal(existsSync(options.file), false);
```

再演では料金実装のまま、全domain 9件を実行します。

```sh
node --test --test-reporter=tap tests/domain.test.mjs
```

実演のRedは**9件中4件pass・5件fail、skip 0、exit 1**でした。
注文stubが在庫を変えず、保存・再送・拒否も実装していないという挙動の不足です。
assertionより前の環境エラーで失敗件数を作っていません。

最小実装では、正規化したcartとkeyを注文履歴へ保存し、
再送は保存済み結果を返します。全行在庫検査後にcandidateを作り、
temp/rename成功後だけメモリを置換します。
不正JSONを空状態へresetしません。初回のENOENTだけを未保存状態と扱います。

```sh
cp steps/shop-before-refactor.mjs src/shop.mjs
node --test --test-reporter=tap tests/domain.test.mjs
```

実測は**同じ9件pass、fail 0、skip 0、exit 0**でした。
I/O失敗はメモリ上の在庫まで含めて確認しています。
HTTP境界では内部エラーの原因をserverへ記録し、利用者には500を返します。
黙って新しいstoreへfallbackする実装ではありません。

## 8. 増分C：HTTPの3件と画面を作る

HTTPの実装前に[`http.test.mjs`](../examples/shopping-site/tests/http.test.mjs)の3件を追加しました。
最初のserver stubは実際にlistenし、JSONで501を返します。
200/201/400などを期待するassertionが失敗しました。
接続・import失敗をRedと呼んでいません。

```sh
cp steps/server-stub.mjs src/server.mjs
npm test
```

実測Redは**12件中9件pass・3件fail、skip 0、exit 1**でした。

| TEST | HTTPで検証する業務結果 |
|---|---|
| HTTP-FLOW | 見積り8500、新注文201、同key再送200、異cart409、在庫は1回だけ減る |
| HTTP-CONCURRENT | 最後の在庫2に2件の注文を並行送信し、201と409が1件ずつ、在庫0 |
| HTTP-ERRORS | JSON不正400、Content-Type不正415、16KiB超413、key欠落400、未知route404、I/O失敗500・原因記録 |

実装後、同じ全12件を実行しました。

```sh
cp src/server.final.mjs src/server.mjs
npm test
```

実測は**12件pass、fail 0、skip 0、exit 0**でした。
HTTPでは自分専用storageとloopbackの空きportを使い、テスト後に自分のserverをcloseします。

### ブラウザの入口も不足を観測してから実装する

APIがGreenになった後、200で表示できるplaceholderの画面を開きました。
実ブラウザで「cart操作を始める追加ボタンが3つある」というassertionを実行し、
**実際は0で失敗**しました。

```text
BROWSER-ADD: cannot start cart flow; expected 3 add buttons, observed 0
```

これはUIの入口不足を確認したブラウザassertionであり、
node:testの12件に混ぜた件数ではありません。
その後、HTML/CSS/JSを実装し、同じ入口assertionの成功を確認しました。
画面を表示しただけで業務処理が成功したとはせず、次節の実フローまで進めます。

読者が再演する場合は、自分の未使用backupを確認して次のようにplaceholderへ切り替えます。

```sh
test ! -e public/index.final.html &&
test ! -L public/index.final.html &&
cp public/index.html public/index.final.html &&
cp steps/index-placeholder.html public/index.html
npm start
```

表示されたloopback URLをブラウザで開き、cart操作を開始できないことを確認します。
別のシェルで次を実行し、ページを再読み込みします。

```sh
cp public/index.final.html public/index.html
```

画面とserverのコード全文はcompanionにあります。
ボタン無効化だけに二重注文防止を任せず、
同cartの通信再試行では同じkeyを使い、server側の永続化したkeyで保護します。
このclient keyの保持は同ページ内だけです。リロード後の復元は未実装です。

### Green後の限定refactor

実演では新規注文と再送の応答組立ての重複だけを`checkoutResult`へまとめました。
仕様、保存schema、テスト期待は変更しません。

```js
function checkoutResult(order, replayed) {
  return { order: structuredClone({ id: order.id, quote: order.quote }), replayed };
}
```

`src/shop.mjs`の再送・新規注文のreturnを、それぞれ
`checkoutResult(previous, true)`と`checkoutResult(order, false)`へ置き換えます。
完成sourceを復元する再演でも同じ結果になります。

```sh
cp src/shop.final.mjs src/shop.mjs
npm test
```

**refactor後に再実行した12件はpass、fail 0、skip 0、exit 0**でした。
人工的なRedや、実装に合わせた期待値の弱体化は行っていません。
後述の実HTTPと最終ブラウザ確認も、この最終sourceで実行しています。

## 9. 実HTTPで注文・競合・再起動を確認する

自動テストとは別に、実HTTPを使う
[`scripts/http-demo.mjs`](../examples/shopping-site/scripts/http-demo.mjs)を実行しました。
自分のloopback serverを起動し、実際に`fetch`し、結果をassertしてcloseします。
保存fileは確認用に残します。

```sh
node scripts/http-demo.mjs data/http-demo.json
```

**既存のfile・ディレクトリ・リンクは拒否**します。
この実演の`http-demo.json`は残してあるので、再実行するなら自分の新しいfile名を指定します。
同じ出力にするために既存dataを消す必要はありません。

18リクエストの実測を要約します。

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

主な確認順です。

| 操作 | 実測・受入 |
|---|---|
| 初期商品、複合見積り、送料境界2例 | 200、8500/8200/8300 |
| 新規注文・同key再送 | 201→200、同じORD-0001、在庫は1回だけ減る |
| key衝突、後続SKU不足、不正JSON、SKU重複、key欠落 | 409/400、前後のstore bytes不変 |
| BOOK在庫を2まで減らして2件を並行送信 | 201と409が各1件。在庫0、部分注文なし |
| serverをcloseし、同fileで再起動して再送 | 200で元のORD-0001。在庫0のまま |

競合のどちらが勝つかは未規定です。勝者・配列順を固定するテストにはしていません。
期待エラー6件は受入条件を満たした拒否であり、テストの失敗ではありません。

自分でAPIを試す場合は`npm start`が表示したURLに合わせて、例えば次を実行します。
以下の4173は起動のdefaultで、実演のブラウザ確認では空きportを使いました。
同じkeyを使うので、2回目は同じcartなら再送になります。

```sh
curl -i http://127.0.0.1:4173/api/orders \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: reader-order-one' \
  --data '{"lines":[{"sku":"BOOK","quantity":2},{"sku":"MUG","quantity":2}],"coupon":"SAVE500"}'
```

このリクエストは実際に注文を作ります。自分専用のデモserverでだけ実行してください。
在庫や既存keyにより初回のstatusは変わるため、
再現性を確認する場合は上の専用HTTP scriptと新しいstorageを使います。

## 10. 実ブラウザで主要ユーザーフローを確認する

実演ではOrcaのversion-matched browser guideを読み、
自分のpageを固定してfill/click/selectを実行しました。
最終sourceで**3ユーザーフロー、6つのブラウザassertionが成功**しました。
同時点のconsole取得結果は0件でした。
ブラウザはHTTPデモと別の自分専用storageを使っています。

読者は`npm start`のURLを通常のブラウザで開き、同じ操作を確認できます。
Orcaや特定のブラウザ自動化toolをアプリの前提にする必要はありません。

| フロー | 具体的な操作 | 実測 |
|---|---|---|
| 正常注文 | BOOKを2、MUGを2追加→SAVE500→見積り→注文 | 小計10000、数量割引1000、coupon500、送料0、total8500。ORD-0001、BOOK6/MUG4、cart空 |
| 在庫不足 | 注文後、BOOKを7追加→見積り | `Insufficient stock: BOOK`をalert表示。cart数量7、BOOK在庫6を保全、注文ボタン無効 |
| 送料境界 | cartをBOOK2＋MUG1へ変更→couponなし/ありを順に見積り | なし8200・送料0、あり8300・送料600 |

正常フローの実際の画面です。画面だけでなく、注文明細・API在庫と保存stateも照合しました。

![最終sourceで注文を確定した実ブラウザ画面。ORD-0001、合計8500円、BOOK在庫6・MUG在庫4。](assets/ai-coding-shopping-order.png)

UIの入口assertionと、金額・注文・在庫・失敗保全・送料境界のassertionは別です。
ボタンが見つかったことを、複雑な業務処理の検証の代用にはしていません。
browser用serverと自分のpageは検証後に停止・closeしました。
起動したreaderのserverも、確認が済んだらCtrl+Cで終了してください。

## 11. Done、現在地、継続開発

実演の主要ファイルです。完成source、正本、tests、途中状態はcompanionから再現できます。
node_modules、lock、実データ、私有ログは製品repoへコピーしていません。

```text
/tmp/demo-musubix7/shopping-site/
├── package.json / package-lock.json / node_modules/
├── .github/skills/ / .claude/skills/
├── .sdd/
│   ├── skill-install*.json
│   ├── specs/shopping-site.md
│   └── context.md
├── src/             # catalog、shop、server、start
├── public/          # HTML、CSS、ブラウザJS
├── tests/           # domain 9件、HTTP 3件、専用fixture
├── scripts/http-demo.mjs
└── data/            # HTTP用とブラウザ用を分離して保全
```

### 実行済みの根拠をまとめる

| 段階 | コマンド・範囲 | tests | pass | fail | skip | exit |
|---|---|---:|---:|---:|---:|---:|
| A Red | `npm test`：料金 | 4 | 0 | 4 | 0 | 1 |
| A Green | 同じテスト | 4 | 4 | 0 | 0 | 0 |
| B Red | `npm test`：注文5件追加 | 9 | 4 | 5 | 0 | 1 |
| B Green | 同じテスト | 9 | 9 | 0 | 0 | 0 |
| C Red | `npm test`：HTTP3件追加 | 12 | 9 | 3 | 0 | 1 |
| C Green | 同じテスト | 12 | 12 | 0 | 0 | 0 |
| refactor回帰 | `npm test`：最終source | 12 | 12 | 0 | 0 | 0 |

これとは別に、実HTTPは18リクエスト（正常12・期待エラー6）、
最終ブラウザは3フロー・6assertions成功です。
各Red/Green間でテストのbytes一致を確認しました。
完全ログと各段階のsource/test snapshotは外部作業artifactの
`red-a.log`/`green-a.log`、`red-b.log`/`green-b.log`、`red-c.log`/`green-c.log`、
`refactor-regression.log`、`http-receipt.json`、`browser-final/receipt.json`へ保存しました。
記事には実測の抜粋を載せ、非公開sessionのパスや全文transcriptをコピーしていません。

対象範囲のアプリは次を照合して**AI判断でDone**としました。
ownerの記事受入、Issue/itemのclosure、人間の業務承認、公開完了は別です。

- [x] 唯一の正本、安定REQ ID、例・反例、TEST対応がある。
- [x] 各増分の意味あるassertion Red→同じGreenを観測した。
- [x] 最終sourceの12件がpass、skip 0。
- [x] 部分更新拒否、競合在庫、冪等性、再起動、I/O失敗と破損拒否を確認した。
- [x] 実HTTPと実ブラウザを照合し、制限と現在地を残した。
- [x] 検証用serverを停止し、デモdataと証拠を保全した。

### 中断・再開と変更単位

実演では`.sdd/context.md`へ、正本・sourceの参照、判断、実結果、未実施、制限、次の操作を記しました。
この名前は今回選んだ短い引継ぎ先で、musubix7が自動生成するセッションファイルではありません。
読者も自分の実結果を記録します。配布された完成履歴を自分の実行成功に読み替えないでください。

```markdown
正本: .sdd/specs/shopping-site.md / 変更: SHOP-001
実行済み: npm test 12/12 pass、skip 0、exit 0。
実HTTP: 正常12、期待エラー6。再起動後再送200、競合で在庫負数なし。
実ブラウザ: 正常注文・在庫不足・送料境界、3フロー/6assertions。
未実施: Claude、対話的Skill展開、圧縮・再開、他OS、商用運用。
次: 現在の入力・環境・commandを照合し、新しい変更IDとnative taskを作る。
```

Copilotの`/compact`、`/resume`などはホストのセッション操作です。
本実演では実行していません。利用時はホストのヘルプを確認し、操作前に現在地を残し、
操作後に現行の仕様・code・tests・設定・環境と照合します。
利用不能なら正本と短い引継ぎを明示して続けます。
圧縮・再開自体をテストやDoneの代わりにしてはいけません。

次は**継続依頼の説明例・未実施**です。今回の範囲に返品機能を追加するものではありません。

```text
sdd-tddで変更SHOP-002を進めてください。
.sdd/specs/shopping-site.md、.sdd/context.md、現行src/tests/public、
package.jsonとlockを必要な範囲だけ読み、旧Doneと現在の入力・結果を照合してください。
変更は「注文取消を1回だけ許可して在庫を戻す」に限定します。
完成baselineが不足すれば先に報告してください。
旧REQ IDと旧Doneを保全し、新要件・二重取消の反例・TEST対応を正本へ先に反映してAI承認し、
保存schemaと旧注文履歴の互換性・移行の必要性も評価し、破壊的な復旧を勝手に行わず、
新しいnative task、assertion Red→同じGreen、影響回帰、変更のDoneまで記録してください。
```

関連入力・環境・commandが変わった旧結果はstaleです。
必要な検証を再実行し、有効な旧結果を再利用する場合だけ出典と照合理由を記します。
仕様・tests・Doneのない既存サイトに、完成baselineがあると仮定してはいけません。

## 12. 制限と再現性

JSON transactionは**単一Node process・同一ローカルFS**向けです。
別processの同時writer、ネットワークFS、fsyncによる電源断耐性は保証しません。
自分専用fixtureでrename失敗を確認しましたが、全てのディスク・権限・中断障害を検証したわけではありません。
破損時は原本を保全して修復方針を決め、自動resetや破壊的復旧を行いません。
商品・料金ルールは固定で、起動時に注文履歴を現ルールと照合します。
商品価格やルールを変更する場合は履歴・schemaの互換性を検討します。移行機能は未実装です。

client keyのリロード後復元、認証、決済、個人情報、商用運用、性能、他OS、
独立レビューは未実施です。
追加の型検査・lint・format toolは設定しておらず、実行済みとはしません。
実際のプロジェクトに必須checkがあるなら省略せず、失敗・skip・未確認をDoneにしないでください。

記事とcompanionに含めた途中状態を使う再演は、
現在の完成sourceへ人工的に「新規開発の履歴」を付けることではありません。
今回の実際の順序は外部ログ・snapshotで残し、読者の再演結果とは区別しています。
companionからも同じrunnerとHTTP scriptで結果を確認できる構成にしました。

入口は[README-ja](../README-ja.md)、[`sdd-tdd`](../.github/skills/sdd-tdd/SKILL.md)、
[ワークフロー](../.github/skills/sdd-tdd/references/workflow.md)、
[インタビュー](../.github/skills/sdd-tdd/references/interview.md)、
[検証](../.github/skills/sdd-tdd/references/verification.md)です。
Git文書とnpm公開物は同じ配布ではありません。
導入先の`node_modules/musubix7`と配置したSkillも読み、実際の版・根拠・未確認を分けて開発してください。
