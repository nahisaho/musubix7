# Orca Bot経由でmusubix7を使うアプリ開発手順

Orca Botへ自然言語で依頼し、仕様・テスト・実装・結果を確認しながら、小さなアプリを作る手順です。
Node.jsとファイル操作の基礎を知る読者を想定します。
題材はローカルタスクボード。実際にBot経路と直接Copilot CLI経路で別々に開発しました。
完成例を試したい場合は [実行可能なcompanion](../examples/orca-task-board/) から始められます。

## 目次

1. [Botのメリットとデメリットから選ぶ](#1-botのメリットとデメリットから選ぶ)
2. [役割と開発全体の流れ](#2-役割と開発全体の流れ)
3. [前提と新規projectの準備](#3-前提と新規projectの準備)
4. [Orcaへ接続してBotに依頼する](#4-orcaへ接続してbotに依頼する)
5. [実アプリの仕様から設計とTDDを確認する](#5-実アプリの仕様から設計とtddを確認する)
6. [起動と受入と完了後の変更](#6-起動と受入と完了後の変更)
7. [再開する場所と困ったときの対応](#7-再開する場所と困ったときの対応)
8. [Botを使わず直接Copilot CLIで進める](#8-botを使わず直接copilot-cliで進める)
9. [証跡と再現の限界](#9-証跡と再現の限界)

## 1. Botのメリットとデメリットから選ぶ

Botを選ぶ前に、依頼を追跡できる利点と、接続・振り分け・設定を管理する負担を確認します。
下表は今回の実行で観測した管理方法と、help/guideで確認した操作に基づく運用上の判断を整理したものです。
再開・引継ぎの手掛かりは示しますが、Orca再起動後のBot復元は未実演です。

ここでitemは **Botが依頼を追跡するための記録** 、workerは **指定された開発場所で実作業を行うAI作業者** です。
taskは委譲する作業の単位、dispatchはその作業をworkerへ割り当てた記録です。
アプリ内のタスクカードとは別の、開発作業を管理するための用語です。

今回追跡した依頼の名称は **「Orca Bot経由のmusubix7アプリ開発実践手順書」** です。
所有者が求めた成果は、公開musubix7を使ってBot経由と直接CLIでアプリ開発を実践し、
SDD/TDDと実ブラウザ受入の証跡を残し、両経路のメリット・デメリットをこの手順書で説明することでした。
その題材としてworkerがローカルタスクボードを選びました。題材と業務ルールはAI判断であり、
所有者が最初から個々のアプリ機能を指定したわけではありません。

この **手順書作成・比較実践の依頼記録** が、実演環境のOrcaでitem72と呼ばれています。
「72」はその環境でこの記録に付いていた番号で、私有の作業記録と実行証跡を対応付けるために登場します。
musubix7の要件ID、アプリの機能名、実行するコマンド、製品共通の識別子ではありません。
読者は自分の依頼に付いた別のitem番号を使い、72を作成・指定する必要はありません。

この依頼で確認すべき完了条件は、導入とSkill適用、仕様・設計・計画、増分ごとのRed/Green、
ブラウザ受入・保存後の再起動確認、結果と限界を含む比較記事がそろうことです。
記録された結果はBot側7/7、直接CLI側14/14の自動試験成功と、両アプリの基本ブラウザ受入・再起動確認です。
Bot側だけの完成後変更と、直接CLI自身のUI試験をworkerが実ブラウザで補った点は、後の節で分けて説明します。
これは開発・文書の実行結果であり、人間の受入承認やOrca上のitemの最終状態を証明するものではありません。

| 観点 | Orca Bot経由 | 直接CLI |
|---|---|---|
| 作業の所有・追跡 | item/task/dispatchで依頼・担当・作業状態をたどる | CLIの会話履歴と仕様・完了記録を中心にたどる |
| 質問・報告 | Botが質問・結果を取りまとめる。重要な判断は人が行う | 同じCLI対話で質問に答え、結果を確認する |
| 再開・引継ぎ | item・会話・割当記録から再開先を探す | 保存したsessionと仕様・完了記録から再開する |
| 準備・運用負担 | 接続先・振り分け先・Bot設定の管理が加わる | Botの準備は不要。複数作業の対応付けは自分で行う |
| 正しさ | Skillの適用、テスト、受入確認が必要。追跡だけでは保証しない | 同じ確認が必要。直接対話だけでは保証しない |

**作業の所有・追跡：誰に頼み、どこまで進んだかを残す**

たとえば「タスクを保存できるようにする」と「画面の絞込を追加する」を別々に頼む場合、
Bot経由では依頼のitemと、workerへ割り当てたtask/dispatchを手掛かりに担当や作業状態を確認できます。
あなたは目的・対象外・完了条件を伝え、Botは作業を振り分け、workerは仕様・テスト・実装と結果報告を進めます。
依頼が増えたときに、どの報告がどの依頼への回答かをたどりやすくなるのが利点です。
ただし、記録があるだけでは完成ではありません。あなたは報告と実際の差分・結果を照合し、未完了を確認します。
今回のBot経路では、この手順書作成・比較実践の依頼をworkerへ実委譲しました。

直接CLIでも会話履歴の保存や作業計画の管理はできます。今回の直接経路ではBotのitem/dispatchを作らず、
CLIのsession（保存された対話の単位）と、仕様・完了記録を中心に管理しました。
複数のCLIで作業するなら、どのsessionがどの依頼・ファイルに対応するかを自分で残します。

**質問・報告：実装中の判断を誰が取りまとめるか**

たとえば保存先やエラー時の表示が未確定なら、workerは質問を送り、回答を受けて作業を続けます。
Bot経由では、coordinator（workerの作業を取りまとめるAI側の調整役）が質問や結果を受け、
必要な判断をあなたへ確認する形で進められます。あなたが各workerの対話を直接追わずに済むのが利点です。
非同期とは、質問を送った時点ですぐ回答がなくても、後から同じ質問へ返信できることです。
その分、回答待ちの作業を把握し、回答・承認・AI側の判断を混同しない調整が必要です。
今回の実験ではworkerからcoordinatorへの質問・返信を実行しましたが、人間の受入承認とは別です。

直接CLIでは、CLIが質問し、あなたがその対話で答えます。その場で細部を詰めるには入口が単純ですが、
対話が複数に分かれたときの回答先や判断結果は、自分で整理して共有します。

**再開・引継ぎ：次に開く場所と判断材料を残す**

引継ぎとは、途中の作業を別の担当者へ渡す際に、目的・現在の状態・未完了・確認結果を伝えることです。
たとえば翌日に保存機能の続きへ戻るなら、Botのitemや会話、dispatchを手掛かりに、
対象workspace（作業用フォルダと、その作業環境）やworkerの報告を探せます。
依頼から再開先へたどれる利点はありますが、あなたは最新の仕様・差分・テスト結果を確認する必要があります。
過去の成功報告が、現在のファイルにも当てはまるとは限りません。

直接CLIも保存したsessionを再開できます。仕様とDone（完了内容・実結果・残リスクの記録）を合わせて読めば、
前回の判断を確かめられます。ただし、sessionと作業フォルダ、正本、未完了の対応は自分で残します。
どちらも記録の鮮度と内容が重要で、Botの記録だけによる自動復旧や引継ぎの完全性を保証するものではありません。

**準備・運用負担：作業を始めるまでと、依頼を増やした後の手間**

Bot経由では、あなたが対象project・workspace・実行する機械を確認し、Botの目的や作業範囲を設定します。
context（作業の判断に必要な前提情報）には、対象フォルダ、依頼、仕様、過去の判断などが含まれます。
context routingは、作業をどこへ振り分け、どの前提情報を渡すかを決めることです。
たとえば別アプリの仕様を渡したり、別workspaceへ依頼を送ったりしないよう、接続先と情報の範囲を確認します。
Botが振り分けを担う分、継続する依頼の入口をまとめられますが、誤った振り分けの訂正や設定の見直しは残ります。
外部通知のconnectorは必要な場合だけで、今回のローカル教材には不要でした。

直接CLIでは、対象フォルダで起動して依頼でき、Bot固有の接続・設定は不要です。
ただし、CLIの導入・認証、Skillの配置・明示ロード、仕様などの前提情報を渡す手間は、どちらにもあります。
直接CLIならBot固有の準備を省けますが、並行する依頼が増えると、その対応付けを自分で管理します。

**正しさ：作業記録ではなく、仕様と実結果で確かめる**

たとえば「空白だけのタイトルは拒否する」「保存に失敗したら成功表示しない」という条件は、
どちらの経路でも仕様に書き、反例を含むテストと実際の画面操作で確かめます。
workerまたは直接CLIがSkillを読み、編集・テストを実行して結果を報告し、あなたは条件の意味と利用結果を確認します。
Botの追跡記録は、どの依頼に対して何を確認したかを調べる助けになりますが、実装品質そのものの保証ではありません。
直接CLIで細かく対話しても、仕様とテストへ同じ誤解が入る可能性は残ります。
Skillは配置しただけで必ず自動実行されるものではなく、どちらも明示ロード・適用と実結果の確認が必要です。
テスト成功と、人間が目的を満たすと判断する受入承認も分けて扱います。

継続する依頼、非同期作業、担当・再開先を残したい場合はBotが候補です。
短い一人作業でその場で対話・確認できる場合は直接CLIが候補です。
これは観測した入口・管理方法の違いからの選択指針で、測定済み生産性ランキングではありません。
どちらでも仕様とtestへ同じ誤解が入る可能性があり、人の意味確認は残ります。

今回の直接経路は **Bot workerが比較用に起動した直接CLI** です。
Bot-managed成果の言い換えでも、独立した人間ユーザーの調査でもありません。
アプリの比較範囲は共通のREQ-BOARD-001～005です。完成後の件数表示変更はBot側だけの追補で、比較に含めません。
session・実装・test構成は別なので、test件数を品質比較には使いません。
同等の工数・費用計測は行わず、速度・コスト・品質の普遍的優位は主張しません。

Botを使う場合は、次の役割と流れを確認してから準備・依頼へ進みます。
直接CLIを選ぶ場合は [第3節の準備](#3-前提と新規projectの準備) と
[第8節の直接CLI手順](#8-botを使わず直接copilot-cliで進める) を参照してください。

## 2. 役割と開発全体の流れ

| 役割 | 責任 |
|---|---|
| あなた（owner） | 目的・対象外を伝え、重要な質問に答え、仕様・差分・利用結果を確認する |
| Orca Bot | 依頼と作業itemを保持し、対象projectへ作業を振り分け、質問・報告を取りまとめる |
| coordinator | Botからの作業を取りまとめるAI側の調整役。workerへの割当、質問への返信、結果の集約を行う |
| worker | 指定workspaceで要件・設計・計画を作り、hostの編集・テスト・ブラウザ操作を実行する |
| musubix7 Skills | SDD/TDDの順序、根拠・未確認・完了の扱いをhostへ指示する |
| Copilot CLI | AIとの対話、ファイル編集、計画、コマンド実行、session保存を担う |

この実演では既存Botを入口に、coordinatorがOrcaのCopilot workerへ作業を割り当てました。
workerは別の対話で実作業を行い、質問や完了報告をcoordinatorへ返しました。
hostはここでは編集・コマンド・ブラウザ操作などの実行機能を提供する側を指します。
実行場所としてのhost localは「この機械」です。Botとの会話、作業用フォルダ、アプリの保存データは別物です。

| 記録・識別子 | 何を識別するか／読者が見る場所 |
|---|---|
| Botのitem | 開発や文書作成の依頼。Botの作業一覧・チャットで、自分の依頼の名称と番号を確認する |
| orchestrationのtask / dispatch | workerへ委譲する作業／その割当。担当と報告を照合するため、Botから該当IDを示してもらう |
| run / session | 調整する実行のまとまり／Bot・worker・CLIそれぞれの対話。異なる対話のIDを取り違えない |
| アプリのtask ID | タスクボードで作成したカードのUUID。保存JSONやAPIにあり、Botのitem番号とは無関係 |
| .sddのREQ-BOARD-001など | アプリの受入条件を仕様・テストへ対応付ける教材の要件ID。Orcaの作業記録ではない |
| BOARD-CHANGE-001 | 完成後の件数表示変更を追跡する教材の変更名。アプリのtask IDやBotのitem番号ではない |

読者向けコマンドの山括弧付きの値は **自分の環境の値へ置き換える欄** です。
過去のitem・task・dispatch・sessionの実IDは [証跡要約](../examples/orca-task-board/execution.md#歴史的実行の識別子) にまとめています。
それらを読者の操作対象としてコピーしません。

musubix7は独自モデルやアプリruntimeではありません。Botがすべてのコードを書く、Skillを入れるだけで
必ず自動実行される、という仕組みでもありません。 **配置・ロード・適用・成功は別** です。

```text
ownerの依頼 → Botのitem → 対象project/workspaceのworker
  → installed Skillの明示読取・適用
  → 要件 → 設計 → hostの作業計画
  → 増分ごとの実assertion Red → 同じtest Green → 必要なRefactor/関連回帰
  → アプリ全体の受入 → 証跡付き報告 → ownerの確認
```

詳細なSDD/TDDは [既存AI Codingガイド](ai-coding-guide-ja.md)、
[Skillのワークフロー](../.github/skills/sdd-tdd/references/workflow.md)を参照してください。
ここではBotに依頼してから生成物を見つけ、次の変更へ進む部分を具体化します。

「正本」は、そのアプリで現在の受入条件・判断・結果を確認する基準となるファイルです。
この教材では [.sdd/specs/task-board.md](../examples/orca-task-board/.sdd/specs/task-board.md) が要件・設計・増分計画、
[.sdd/done.md](../examples/orca-task-board/.sdd/done.md) が実結果と残リスク、
[execution.md](../examples/orca-task-board/execution.md) が歴史的実行の識別子・コマンド・hashの要約です。
新規開発では自分のproject内の対応するファイルをBotに示してもらいます。
古い会話や私有itemへのリンクだけを正本の代わりにせず、変更後も仕様と結果の対応を確認します。

## 3. 前提と新規projectの準備

Orcaがこの機械で動き、対象フォルダに書込権限があることが前提です。
[Copilot CLIの導入・認証](https://docs.github.com/en/copilot/how-tos/copilot-cli/cli-getting-started)と利用権限も
別途必要です。認証情報は自分の環境に置き、Botへの依頼やGitへ貼り付けません。
Node.jsは22以上、npm、通常ブラウザを用意します。package取得とAI利用にはネットワークが必要ですが、
教材アプリは外部サービス・アカウント・実個人情報・デプロイを使いません。

以下はPOSIXシェル用の **読者向け手順例** です。既存フォルダは削除せず、未使用名を選びます。
APP_PROJECTはこれから作るアプリのフォルダを保持する環境変数です。
例のフォルダ名は任意で、記事を収録したGit checkoutや実演者の作業フォルダとは別です。

```sh
export APP_PROJECT="$HOME/musubix-task-board"
test ! -e "$APP_PROJECT" &&
test ! -L "$APP_PROJECT" &&
mkdir "$APP_PROJECT" &&
cd "$APP_PROJECT" &&
npm init -y &&
npm install musubix7@latest &&
./node_modules/.bin/musubix init
npm list musubix7
copilot --version
copilot skill list
```

package名はmusubix7、bin名はmusubixです。ローカルbinを使うことで、導入失敗時に無関係な同名packageを
取得しません。initはSkillを配置するだけで、認証・開発・テストは実行しません。
配置先・再実行時の保全は [インストール説明](../README-ja.md#インストール) を参照してください。

実演では両方のfresh directoryで `npm install musubix7@0.1.5` とinstalled binのinitを実行し、
導入版 **0.1.5** を確認しました。2026-11-29のregistry latestも0.1.5でした。
既存READMEの公開状態説明は準備時点の記録を含むため、導入時の実版も必ず控えてください。
実測環境はLinux、Node.js v24.22.1、npm 11.19.1、Copilot CLI 1.0.117です。
他OS・版の成功を実証したものではありません。

## 4. Orcaへ接続してBotに依頼する

### projectを登録・選択する

UIではOrcaで対象フォルダまたはGit projectを開き、開発場所と実行hostを確認します。
既存projectを使うなら、他workspaceと取り違えないよう名前・パス・branchを確認してください。
新しい普通のフォルダを登録するCLI例は次のとおりです。 **登録例であり、今回の実行ログではありません** 。

```sh
"$ORCA_CLI_COMMAND" repo add --path "$APP_PROJECT" --kind folder --json
```

ORCA_CLI_COMMANDはOrcaがexportしたCLI実行ファイルのパスです。
上の例は、その値があるターミナル向けです。値がないLinux環境では
Orca IDEのCLIを確認し、orca-ideを使います。裸のorcaがOSのスクリーンリーダーを指す場合があるので、
名前だけで起動しません。CLI利用時は、選んだ実行ファイルのhelpとSkill guideを先に確認します。

Orcaに記録済みのproject（durable project）をこの機械のフォルダへ結び付ける場合は、
project listで実在IDを確認し、次の形を使います。存在しないproject IDを作り話で補いません。
existing-project-idは一覧に出た自分のprojectのIDであり、アプリのtask IDではありません。

```sh
"$ORCA_CLI_COMMAND" project list --json
"$ORCA_CLI_COMMAND" project setup-existing-folder --project "<existing-project-id>" --host local --path "$APP_PROJECT" --kind folder --json
```

実演者のworkspaceは既にこの機械へ登録済みのmusubix7 Git checkoutで、mainと同じcommitから作成済みでした。
workerはworktree currentとworker-showで実登録・branch・dispatchを確認し、再登録しませんでした。
これは実演時の前提であり、読者の新規アプリが登録済みであることを意味しません。

### 既存Botを選ぶ、または作成を提案する

OrcaのBotチャットで、このprojectの開発を担当するBotを選びます。
対象project/workspace、使うhost、作業範囲、質問・報告先を確認してください。
対象projectを担当するBotがない場合は、利用できる別の既存Botのチャットへ次の **依頼例** を入力できます。

```text
このローカルprojectのアプリ開発を担当するBotを作成する提案をしてください。
目的はmusubix7のSkillを使った仕様・TDD・結果確認です。
対象は今開いたprojectだけ。公開・外部サービス接続・認証変更はしません。
対象workspaceと作業範囲を作成前に示してください。
```

依頼例の「この」「今開いた」は、直前に自分が選び、パスを確認したprojectを指します。
Bot作成提案はアプリ開発の依頼とは別です。担当Botを追加する場合の説明であり、提案できる既存Botもなければ、
OrcaのUIとその版のhelpで作成入口を確認してください。ここでは未実演のクリック手順を補いません。

現在のCLIでBot作成は即時作成ではなくowner向けの提案カードです。
Bot側はbot create --offer --name/--purpose/--worktreeの形を使い、
ownerがカードのCreate botを選んだときに作成します。Editで確認・修正し、不要ならNot nowを選びます。
この実演では **既存musubix7 Botを使用し、新しいBotを作成していません** 。
UIによる新規Bot作成・設定のクリック操作も今回の実測範囲外です。

GitHub/Slack等の通知を利用する場合だけconnectorを接続します。
Bot側のbot connectorsはサービスごとの実tool・権限主体・接続状態を示し、
--offer github等はownerへConnectカードを出します。今回のローカル教材には追加connectorは不要です。
認証をagentが迂回したり、秘密をログへexportしたりしません。
上の登録・Bot作成・connectorの説明は現在のhelp/guideで確認した操作で、実際の作成・接続成功とは区別します。

### 自然言語でアプリを依頼する

次はコピーして調整できる **依頼例** です。今回のowner会話の引用ではありません。
第3節でSkillを配置したアプリのprojectを選んでから送ります。
以下の細かな受入条件は実演でAIが決めた仕様を読者向けに明文化したもので、所有者の原文指示ではありません。

```text
このprojectでsdd-tddを明示ロードし、配置済みSKILL.mdを読んで適用してください。
ローカルタスクボードを新規開発します。ブラウザで作成、状態進行、絞込、保存を使いたいです。
タイトルはtrim後1～80 Unicode code points。空白のみ、非文字列、81文字は理由付き拒否。
状態はtodo→doing→doneのみ。同状態はno-op。逆行・未知状態・未知IDは明示拒否。
フィルタはall/todo/doing/done。未知フィルタは拒否。
成功変更をローカルJSONへ保存し、再起動後もID・タイトル・状態を復元。
無効操作は保存不変。壊れたJSON・保存失敗を空データへ黙って置換しないでください。
単一利用者・単一Nodeプロセス、127.0.0.1 HTTP、Node標準機能とHTML/CSS/JSだけに限定。
アカウント、実個人情報、外部サービス、デプロイは対象外。
仕様・設計・host計画を先に作り、増分ごとの実assertion Red→同じtest Green、
必要なRefactor/回帰、実ブラウザ受入、未実施を区別した結果報告まで進めてください。
```

質問が来たら、結果を左右する不明点へ答えます。仕様を確認して実装へ進める判断と、完成アプリの受入承認は別です。
通常の細部をAIが決めた場合はAI判断と記録させ、
自分の回答・承認と混同させません。itemは依頼の追跡単位、workerは実作業者です。
itemの作成やworker起動だけでは完成ではないので、生成先と現在の未完了を確認します。
別projectへ振り分けられたら、その部分を止めて正しい対象を伝えます。

## 5. 実アプリの仕様から設計とTDDを確認する

今回の題材と細部はworkerの **AI判断** です。ownerが元からこの業務ルールを指定した、とは主張しません。
仕様は [.sdd/specs/task-board.md](../examples/orca-task-board/.sdd/specs/task-board.md) を正本とし、
REQ-BOARD-001～005へ作成/検証・遷移・絞込・保存・UIを対応付けました。

設計は業務store→HTTP→UIです。DB/frameworkではなく同期JSONを選び、少量の単一プロセスに限定しました。
保存候補を一時ファイルへ書いてrename成功後にmemoryへ反映するので、保存失敗を成功表示しません。
複数writerや電源断時の完全durabilityは保証しません。タイトルはUTF-16のlengthではなくcode pointsで数えます。

生成物を見る順序は、仕様の受入例・反例→設計判断と制限→host計画の依存・完了条件→testと実結果→差分です。
見た目が完成していても、保存・無効入力・再起動の受入が抜けていないかを確認します。
今回はhostのsql todos/todo_depsに増分と依存を記録しました。独自schedulerは追加していません。
これはAI作業用の計画記録で、アプリのtasks.jsonとは別です。読者がそのSQL表や実演時の計画IDを作る手順ではありません。
次のI1～I3は開発を分けた増分の番号で、REQ IDとは別に、どの段階のRed/Greenかを示します。

| 増分 | 実コマンド（Bot app root） | 観測したRed → 同test Green |
|---|---|---|
| I1 作成・入力検証 | `node --test board.test.mjs` | 0/2成功 → 2/2成功。task未返却と未拒否のassertion失敗 |
| I2 遷移・filter | 同上 | 2/4成功 → 4/4成功。null遷移と余分なtaskの失敗 |
| I3 保存・HTTP・UI | 同上 | 4/7成功 → 7/7成功。復元なし、不正JSON未拒否、501≠201 |

Red/Greenのexitは1→0、skipなし、各ペアのtest SHA256は一致しました。
import/setup失敗やskipはRedではありません。期待を弱めてGreenにしていないかも確認してください。
共用title検証を使い回帰を確認し、追加のRefactorは不要と判断しました。
具体的なhash、direct側の失敗試行も [公開用証跡要約](../examples/orca-task-board/execution.md) に残しています。

## 6. 起動と受入と完了後の変更

記事を収録したmusubix7 Git checkoutのrootから、完成companionを試す場合は次のコマンドを使います。依存installは不要です。
これは **完成例の回帰・利用確認** であり、新規開発のRedではありません。
自分の新規アプリを試す場合は、そのアプリのREADMEとDoneに示された起動コマンド・保存先を使います。

```sh
cd examples/orca-task-board
npm test
npm start
```

表示されたURLを通常ブラウザで開き、空白のみ・81文字の拒否、前後空白のtrim、
作成→進行中→完了、各filter、停止して同じ保存先で再起動を確認します。停止はCtrl+Cです。
保存場所とAPIは [companion README](../examples/orca-task-board/README.md) とsourceから確認できます。
今回はOrca CLIの実fill/click/selectで操作し、実Nodeプロセスを停止・再起動して、
同じID/title/statusをAPIのbyte比較と画面のassertionで確認しました。
Bot全体の自動試験は7/7、基本ブラウザ受入も成功。補助server/pageは最後に終了しました。

![件数表示の追加後に実ブラウザで確認したタスクボード](assets/orca-bot-task-board.png)

Doneは [.sdd/done.md](../examples/orca-task-board/.sdd/done.md) にまとめました。
人間による受入承認とは別です。Botの報告には仕様、変更ファイル、実コマンド・結果、残リスク、
次に開く場所を含めてもらいます。

### 完成baselineから変更を依頼する

次は **読者向け変更依頼例** です。
「前回」は自分のアプリの基本受入が完了した時点を指します。
対象project・仕様・test・Doneのパスを添えて送ります。BOARD-CHANGE-001とREQ-BOARD-006はこの教材の名前であり、
自分の仕様ですでに使われていれば、既存IDを上書きせず未使用の変更名・要件IDを選びます。

```text
前回の仕様・test・Doneを確認してsdd-tddで変更BOARD-CHANGE-001を進めてください。
filterに連動する表示中の件数をUIへ追加し、0件も明示してください。
既存REQ IDと基本動作を保持し、新REQ-BOARD-006を先に仕様・計画へ追加。
実assertion Red→同test Green→関連回帰→画面確認を実施し、前回結果の再利用と今回実行を分けて報告してください。
```

今回もこの変更を実施しました。ただし、人間からの追加依頼ではありません。
workerが実Orca orchestration askで提案し、coordinatorが「追加してください。」とAI判断で採用しました。
質問・返信IDと判断境界は公開証跡要約に記録しています。
既存baseline完成後、新REQと計画を追加し、実ブラウザtestの0件表示でnull≠期待値のRedを観測。
同じtestのtodo0/done1/all1表示がGreenとなり、既存7testの回帰も成功しました。
API/schemaは不変、表示件数だけの変更です。direct側へは追加していないので、変更対応の優劣は比較しません。

## 7. 再開する場所と困ったときの対応

依頼したBotの同じチャットで、再開したい依頼の名称と自分のitem番号を示し、
「この依頼のworkspace、仕様とDoneのパス、未完了、最新結果を示して再開してください」と伝えます。
別のチャットから戻る場合も、単に「前回」と言わず、対象の依頼とprojectのパスを明記します。
結果だけでなく、どのhostのどのworkspaceかを確認してください。
必要ならBot側へ、次の形で自分のBotのチャットと該当割当を確認するよう依頼できます。
reader-bot-nameは自分が選んだBotの名前、reader-dispatch-idはその依頼に対してBotが示した割当IDです。
item番号やアプリのtask IDをdispatch欄へ入れません。

```sh
"$ORCA_CLI_COMMAND" bot chats --bot "<reader-bot-name>" --json
"$ORCA_CLI_COMMAND" orchestration worker-show --dispatch "<reader-dispatch-id>" --json
"$ORCA_CLI_COMMAND" orchestration worker-read --dispatch "<reader-dispatch-id>" --limit 20 --json
```

チャット一覧では対象project・依頼に対応するchat IDを確認し、別chatと混同しません。
これらはhelpで確認した診断用commandで、読者がworkerを重複起動する手順ではありません。
今回worker-showは実行済みですが、Orca再起動後のBot復元そのものは未実演です。

| 症状 | 対応 |
|---|---|
| Skillが見えない | app rootとskill list、配置先を確認。initは既存編集を強制上書きしない |
| 質問待ち | 必要な回答を同じBot/chatへ返す。待機を失敗・完了扱いしない |
| CLIが拒否・認証不可 | exact errorと未実施を記録しownerへ戻す。authの迂回や別hostへの無断変更をしない |
| test失敗・setup error | 対象REQと実原因を確認。setup/skipをRed、失敗をDoneと呼ばない |
| 保存エラー・壊れたJSON | server logと保存先を調べ、原データを保全。空配列への自動置換・削除をしない |
| itemと結果が食い違う | task/dispatch、最新入力、spec、差分、結果の鮮度を照合し、不明な必須結果を再実行 |

## 8. Botを使わず直接Copilot CLIで進める

Bot経路も試した場合は、[第3節](#3-前提と新規projectの準備) のexport行のフォルダ名を
そのアプリと別の未使用名に変えて、install/initを行います。直接経路だけなら最初に用意したフォルダで構いません。
そのrootでcopilotを起動します。
Orca Botへ送らず、CLI対話で/sdd-tddまたはSkill名を明示し、
[第4節のアプリ依頼例](#自然言語でアプリを依頼する) を入力します。
仕様・設計・計画・Red/Green・受入・Doneを確認する工程は同じです。

```sh
cd "$APP_PROJECT"
copilot
```

対話での/sdd-tddはシェルのコマンドではありません。
再開時は同じrootでcopilot --resumeを使い、CLIが示すsessionを選んで現在の仕様・差分・結果を再照合します。
Botのitem管理はないため、session ID、未完了、正本、報告を自分で管理してください。

今回の直接経路は、本当に別のfresh directoryへ0.1.5をinstall/initした後、
実CLIのdocumented -p entry pointで独立開発しました。次は **歴史的実行例のコマンド形** です。
通常の読者向け手順は上の対話形式です。次の例を試すなら、direct-prompt.txtを自分で用意する必要があります。
これは第4節の依頼例に相当する仕様と制限を書いた入力ファイルで、initが生成するものではありません。
--share、--log-dirとリダイレクト先は対話・ログの出力先で、既存ファイルと衝突しない名前を選びます。
実演のpromptは共通の基本要件（仕様のREQ-BOARD-001～005）と
「別の完成実装を読まない、Bot/item/dispatch/subagentを使わない」を指定しました。

```sh
copilot -p "$(cat direct-prompt.txt)" \
  --allow-tool write \
  --allow-tool 'shell(node:*)' \
  --allow-tool 'shell(npm:*)' \
  --allow-tool 'shell(mkdir:*)' \
  --deny-tool task \
  --deny-tool 'shell(orca:*)' \
  --deny-tool 'shell(git:*)' \
  --deny-tool 'shell(gh:*)' \
  --share direct-session.md \
  --log-dir direct-host-logs \
  --output-format json > direct-host.jsonl 2> direct-host.stderr
```

これは実験用の許可範囲であり、汎用推奨のallow-allではありません。writeとnodeの許可は編集・実行能力を持ち、
指示・denyだけで完全な隔離を保証しません。通常は対話で必要な操作を確認して許可します。
新規認証・共有設定変更はせず、既存認証で実行しました。拒否された場合は原因を確認し、迂回しません。

直接CLIはinstalled sdd-tddを明示ロード・読取・適用し、3増分と14/14の全自動受入を実行しました。
第3増分の最初の「green」名ログは7成功/1失敗で、Greenとは認定していません。
テスト手段を修正し新反例を追加した後、改訂testのRed→同test Greenを確認しました。
CLI自身のUI試験はDOM代替だったため、終了後にworkerがOrca browserで独立に基本受入・実restartを追加しました。

比較の範囲と実行主体の区別は [第1節](#1-botのメリットとデメリットから選ぶ) のとおりです。
Bot worker/直接CLIのhost提供modelはともにgpt-6.1-solですが、session・実装・test構成は別です。
Bot側はOrcaのCopilot構造化worker、直接側は非対話のcopilot -pプロセスで、指示の受渡しと許可の入口も異なります。

## 9. 証跡と再現の限界

実Bot経路はownerの手順書作成・比較実践の依頼→既存musubix7 Botの依頼記録→
coordinatorの割当→Orca Copilot worker→installed Skillsの読取・適用→開発です。
ここで開発を実行したのはhostの編集・テスト機能であり、musubix7独自runtimeではありません。
item/task/dispatch/session、コマンド・hash、実質問経路、試行失敗は
[公開用証跡要約](../examples/orca-task-board/execution.md)へ分離しました。
raw logs、両fresh app、CLI transcript、screenshots、receiptは公開記事の外のローカル証跡として保全し所有者へ渡しています。
私有会話・認証設定・秘密は公開しません。一般読者はこのガイドの依頼例とcompanionで再現でき、
所有者のローカルパスへのアクセスを前提にしません。
元のowner→Bot→依頼記録の来歴は、委譲時の作業説明と所有者から提示された依頼名・内容に基づきます。
元の私有会話の全文、itemの最終状態、人間の受入承認はこの記事から独立検証できません。
この限界は残しますが、依頼の内容や教材の完了条件を知るために、その私有会話を読む必要はありません。

technical-writingを明示ロードしwrite/reviewを適用しました。
既存local venvでGiNZA5.3.1/ja-ginza5.3.0、spaCy3.8.18、markdown-it-py4.0.0を実確認しました。
新規installなしで構成改訂後の最終本文も解析しました。今回の変更は文書のみで、アプリの実行結果は初回記録の再利用です。
code/fence、table、inline code/linkを含む段落等はhelperの保護対象です。
GiNZA解析とhostの意味レビューは別で、解析が全文品質・技術的正しさを保証するものではありません。
日本語太字は区切りの外側にASCII空白を置き、原文引用・code・識別子を保全しました。

新規Bot作成・connector接続、OS間互換、独立ユーザー研究、Orca再起動復元、商用運用は未実演です。
musubix7 runtime、tag、package versionは変更せず、main統合・push・Release・公開は行いません。
