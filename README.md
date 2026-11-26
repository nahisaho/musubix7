# musubix7

新規 TypeScript/Node.js・Python・Rust 開発と、musubix7 で一度完成し仕様・テスト・完了記録を持つプロジェクトの継続開発向けの小さな SDD/TDD Agent Skill。Copilot CLI と Claude Code が同じ本体を読み、要件の不足確認、機能ごとの正本仕様、ネイティブ計画、変更に適した TDD、影響に応じた検証、引継ぎを行う。旧版 [musubix6](https://github.com/nahisaho/musubix6) の大きな証跡・実行基盤を移植していない。sdd-tddでは仕様のない既存プロジェクトの逆仕様化・レガシー移行、公開・リリース、汎用文書校正は対象外。既存コードの文書化には下記の独立した任意Skillを使う。

**境界:** AI は通常の要件・設計・実装を判断し「AI承認」と記す。不可逆・高リスクな同意や未解決の意図は blocker とする。人間承認を偽らない。スキルと補助スクリプトはエージェントの判断や実際の実行を保証せず、改ざん不能の security boundary ではない。

## ライセンス

所有者の選択により、musubix7自身のcode・Skill・文書・例は、別途表示のあるものを除き
[MIT License](LICENSE)（Copyright (c) 2026 nahisaho）で提供する。
コピー・改変・再配布では著作権表示と許諾表示を保持する。
両Skillにも同一本文の `LICENSE` を同梱するため、ディレクトリ全体をコピーすれば
単独配置後も読める。`musubix init` も両hostの各Skill内へ表示を配置し、
導入先プロジェクト自体の `LICENSE` やその利用条件は変更しない。

依存や第三者由来のものはそれぞれの条件・表示に従い、MITへ再licenseしたとは扱わない。
例えば開発用TypeScript 5.9.3の既存Apache-2.0表示はそのまま保全する。
npm配布物にはこの依存や他の第三者物を追加同梱せず、runtime依存もない。
license採用はnpm公開・push・releaseの承認ではない。

## 任意: 既存コードから要件定義書

[`existing-code-requirements`](.github/skills/existing-code-requirements/SKILL.md) は、指定された機能・入口・読取予算内でcode/test/文書を読み、観測事実・推定意図・未知・要求された将来状態と根拠を分けたドラフトを作成する独立Skill。既存正本・ID・ユーザー編集を保全し、未実行testや矛盾を成功・正しい業務要件と断定しない。既定の文書作成では対象source/test/configを変更しない。利用者の明示指示がある場合だけ振る舞い保全refactorも行えるが、文書作成に強制しない。新規開発の自動前処理ではなく、既存sdd-tddの対象条件も変えない。

refactor時は目的・許可範囲・保つ外部挙動/API/データ/設定・影響と受入を先に定義し、実Green baseline→限定変更→同じテストと必要な回帰のGreenを確認する。baselineの失敗/欠落/skip/実行不能や保全判断不能なら該当コードを変更しない。矛盾の正しさを勝手に決めず、挙動変更は質問/別bugfix・featureへ分ける。人工Redやtest期待の都合よい変更はしない。仕様のない対象は新Skillの限定契約で扱い、ドラフトだけで既存sdd-tddの完成済み条件に適格化しない。

両hostへの導入には下記の `musubix init` を利用できる。片hostのみ/Claude相対リンクを選ぶ場合は手動で行う。以下はUnix系の**新規配置のみ**の例。`/path/to/musubix7` を確認済みの導入元へ置換し、対象rootで実行する。既存のディレクトリ・コピー・リンク（壊れたリンクを含む）があれば停止し、バックアップと差分レビューなしに上書きしない。他writerと同時に実行しない。既存 `scripts/install.mjs` の位置引数CLIと `installSkill` の既定は **sdd-tdd専用** であり、新Skillをそのままsourceに渡してはいけない。npm CLIは同じhelperの明示Skill指定batch APIを利用する。

```sh
test ! -e .github/skills/existing-code-requirements && \
test ! -L .github/skills/existing-code-requirements && \
mkdir -p .github/skills && \
cp -R /path/to/musubix7/.github/skills/existing-code-requirements .github/skills/existing-code-requirements
```

ClaudeはCopilot配置後、次の相対リンクか、同じ本体のコピーを**どちらか一方**だけ作る。

```sh
test ! -e .claude/skills/existing-code-requirements && \
test ! -L .claude/skills/existing-code-requirements && \
mkdir -p .claude/skills && \
ln -s ../../.github/skills/existing-code-requirements .claude/skills/existing-code-requirements
```

リンク不可なら最後の `ln -s ...` の代わりに `cp -R .github/skills/existing-code-requirements .claude/skills/existing-code-requirements` を使い、同じ存在確認を省かない。Windows等も同じ両配置へ、既存ファイル/リンクを保全して手動コピーする。更新は導入元と両配置の差分・ローカル編集を確認して必要部分だけ反映する。コピーは自動同期されない。配置後は両hostの `SKILL.md` と確認済み導入元の内容一致を確認する。この手順は原子的更新や全OSでの実証を保証しない。

対象rootで各hostのSkill一覧に同名があることを確認し、`/existing-code-requirements` または明示した自然言語で対象機能・入口・出力先を渡す。配置/静的検査と実際のSkill適用は別。文書作成・明示refactor・baseline失敗時の停止はCopilot ACPで明示読取・手動適用し、native自動trigger/Claude/全OSの新Skill実行は未実証（[現在の範囲と結果](artifacts/item17-refactor/report.md)、[共通部分の旧記録](artifacts/item17/report.md)）。文書完成をコード完成や業務承認としない。

## 導入と呼び出し

### npmによる両Skillの配置

**訂正版0.1.1は対象を限定したpreview（MIT）。正規branchは`main`、版は`v0.1.1`。
公開状況は[GitHub Release](https://github.com/nahisaho/musubix7/releases/tag/v0.1.1)と
[npmの0.1.1](https://www.npmjs.com/package/musubix7/v/0.1.1)を別々に確認する。**
この案内の準備時点では0.1.1は未公開であり、公開成功を先取りしない。
既存npm 0.1.0は旧branchの8ファイル版で、CLI・ECR・LICENSEを欠くため、この導入手順には使わない。
Git tag v0.1.0とも内容が異なる。0.1.1はCLI・両Skill・MIT表示と必要なhelper/referenceを揃えた訂正版である。
公開はGitHub Actionsの明示的な手動開始だけで行う（下記）。
公開後はNode.js 22以上の環境で、導入したい
プロジェクトのrootから次を**順次**実行する（`&`による並列起動ではない）。

```sh
npm install musubix7@0.1.1 && npx musubix init
```

`musubix7`がpackage名、`musubix`がlocal bin名。公開前のlocal検証とregistry installの
成功は別である。同名の未確認packageを代用せず、ローカル配布物の確認には
このcheckoutで作ったtarballを使う。

```sh
# このcheckoutのrootで実行。出力tarballの絶対pathを控える
npm pack --ignore-scripts
# 別の新規/使い捨てtarget rootへ移動し、上の実ファイルを指定する
npm install --ignore-scripts --no-audit --no-fund /absolute/path/musubix7-0.1.1.tgz
npx --no-install musubix init
# local bin解決のみをofflineでも確認できる
npm_config_offline=true npx musubix init
```

`init`は**呼出cwd**へ、`sdd-tdd`と`existing-code-requirements`を
`.github/skills/` / `.claude/skills/` の両hostへcopyする。host選択optionはなく、
片hostやlinkが必要なら既存の手動手順を選ぶ。同一内容の再実行は書込なし。
導入baselineは既存形式の `.sdd/skill-install.json` とECR用の
`.sdd/skill-install-existing-code-requirements.json`。他のSkill、文書、code/configや
無関係な`.sdd`ファイルは変更しない。git init/add/commit、依存install、Skill指示、
任意shell、共有CLI設定/認証の操作は行わず、npm lifecycleの自動配置もない。

既存の手動配置は同一内容でもunknown baselineとして停止し、編集・余剰/欠落・
mode変更・外部/壊れたlink等も説明付きの非zeroで拒否する。forceや自動採用はない。
元コピーとmetadataを保全して差分を確認する。既存sdd-tddだけを明示採用する場合は
下記helperの `--adopt` 手順を使い、ECRの既存配置も手動レビューする。
両Skill/hostを先行検査するが、並行writer/電源断に対する完全原子性は保証しない。
途中I/O失敗は `incomplete: true` / 非zeroで、書込済みを自動削除・rollbackしない。

ローカルtarball導入の実証はLinux / Node.js 24でのみ実施し、Node.js 22・他OS・
native hostでのSkill実行を実証したものではない。配布物は両Skillと必要な
reference/scriptと各LICENSE、bin、README/package/root LICENSEのみで、以下の開発用証跡・examples等は
checkout側に残し、npmには同梱しない。

Copilot CLI / Claude Codeの**どちらか片方だけで利用できる**。両hostを同時に使う必要はない。
対象は新規TypeScript/Node.js・Python・Rust開発、完成記録のある対象の継続開発、
独立ECRの限定読取であり、全OS/言語/native hostでの実証や本番適合を保証しない。
更新時は版別Releaseの変更・制限と導入先の編集差分を確認し、無断上書きしない。

### 公開担当者向け: GitHub Actionsのみ

所有者指定により公開経路は `.github/workflows/npm-publish.yml` へ集約する。
`workflow_dispatch`だけで開始し、通常push、tag、releaseでは起動しない。
旧`private:true`仮gateは公開可能なmanifestと矛盾するため除去したが、
この変更だけでは公開承認にならない。2026-11-27の所有者e385により訂正版0.1.1の
main・tag・Release・Actions公開が承認されたが、承認と実際の公開結果は区別する。
対象版と完全なcommit SHAをレビューし、版ごとの明示承認後にのみ、公開担当者が
Actionsの「Run workflow」で該当refを選び、versionと40桁commitを入力する。
checkout HEAD/manifestとの不一致は停止する。workflowはdefault branchにも存在する必要がある。
実行結果は[Actions](https://github.com/nahisaho/musubix7/actions/workflows/npm-publish.yml)で確認し、
成功とregistryの版・integrityの照合前には公開成功と案内しない。

単一GitHub-hosted Ubuntu jobでNode 24.22.1/npm 11系を確認し、既存Node tests、
`npm pack`、`scripts/check-package.mjs`による実archiveのallowlist/全file内容/各MIT表示を検査する。
そのtgzをSHA256再照合して公開し、検査後に作り直さない。runtime依存なしのためnpm ciは不要。
公式checkout v6/setup-node v7を確認したcommitへ固定し、cache/checkout credential永続化を無効にする。

jobはEnvironment `npm-publish` に紐付け、所有者が設定済みと申告した
Secret `NPM_TOKEN`を**公開stepだけ**の`NODE_AUTH_TOKEN`で使う。
値を取得・表示・保存・依頼せず、テスト/packには渡さない。空なら値なしの説明で失敗する。
coordinatorによるSecret名metadata確認はHTTP404で確認不能だったが、未設定とは断定しない。
この実装者は別credential/APIで追跡していない。設定済み申告は認証/公開成功の実証ではない。
Environmentのreviewer/ref制約は外部設定であり、名前だけで保護有効とは主張しない。
権限はcontents:readだけで、OIDC併用/id-token権限/token自動fallbackはない。

初回registry登録も同じActions workflowで行い、手元でのnpm publishへ迂回しない。
名前`musubix7`の利用可能性、npm accountの作成権限/既存package所有権、
tokenの期限・publish権限（stage-only不可）・対象package/scope・IP制限・2FA条件は
外部前提で未確認。失敗時は前提を所有者が確認し、別認証へ自動変更しない。
公式npm文書はtokenによるdirect publishを2027年1月に廃止予定としているため、
実行時点に再確認し、利用不能なら方式の所有者判断まで停止する。
provenance生成には追加OIDC権限/対応CI等の条件があり、今回のtoken限定workflowは
`--provenance=false` として生成/実証を主張しない。

公式根拠（2026-11-27確認）:
[GitHub npm公開/標準NODE_AUTH_TOKEN](https://docs.github.com/en/actions/tutorials/publish-packages/publish-nodejs-packages)、
[手動開始とdefault branch](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)、
[Environment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)、
[npm tokenの条件と廃止予定](https://docs.npmjs.com/about-access-tokens/)、
[初回unscoped公開](https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages/)、
[provenance制約](https://docs.npmjs.com/generating-provenance-statements/)。
ローカル静的/pack検証と実Actions/Secret動作/registry公開は別で、公開結果は上記の版別URLで確認する。
Issue22のMIT整備・Issue24のlocal init実証と、Issue23全体の最終受入/Closeも分けて扱う。

前提: 対象プロジェクトの native なツール群。補助スクリプトは Node.js 22 以上、付属 TypeScript 実例は Node.js 24 以上と `npm ci` が必要。元の `.github/skills/sdd-tdd/` 全体を対象プロジェクトの同じ場所にコピーできる。既存ファイルがあればバックアップして差分を確認し、無断上書きしない。任意の小さな [安全な導入・更新コマンド](.github/skills/sdd-tdd/references/helpers.md#安全な導入更新) は両ホスト配置のpreview、導入元識別、編集保護、更新後同一性を確認する。既存手動導入はunknown baselineから明示的に照合・採用するまで上書きしない。

| ホスト | 発見場所と利用 |
|---|---|
| Copilot CLI | `.github/skills/sdd-tdd/SKILL.md`。対象 root で `copilot skill list` に `sdd-tdd` が出ることを確認し、対話中に `/sdd-tdd` または自然言語で依頼する。 |
| Claude Code | `.claude/skills/sdd-tdd/SKILL.md`。下記のリンクかコピーを用意し、対象 root で `claude` を起動、`/sdd-tdd` または自然言語で依頼する。モデルは Claude の利用可能な設定に従う。 |

両ホストで使う場合、Unix 系シェルで対象 root から実行する。相対リンクは単一の共通本体を指す。

```sh
mkdir -p .claude/skills
ln -s ../../.github/skills/sdd-tdd .claude/skills/sdd-tdd
```

Windows PowerShell や symlink が使えない環境では、同一内容をコピーする。コピーは独立して更新されないため、元本体の更新ごとにバックアップ・差分確認後に同期する。既存のコピーがあればこのコマンドをそのまま重ねない。

```powershell
New-Item -ItemType Directory -Force .claude/skills | Out-Null
Copy-Item -Recurse .github/skills/sdd-tdd .claude/skills/sdd-tdd
```

各ホストで `新しい機能を SDD/TDD で開発して`、または対象の完成済みプロジェクトで `この変更を差分 SDD/TDD で進めて` と依頼し、スキルが読み込まれること、正本と実行結果を生成することを確認する。Copilot の発見は本リポジトリで実確認済み。受入仕上げでは、この同一 Copilot セッションの native skill tool で `sdd-tdd` をロードし、正本照合・影響判断・完了確認に実際に適用した（対話 UI の `/sdd-tdd` 入力試験ではない）。item9 v2では **Claude Code2.1.332のLinux実セッション**でもSkill発見/読込、正本先行、新規と継続変更の実assertion Red→同一test Green、旧Done保全を独立小fixtureで確認した（[実出力と限界](artifacts/item9/host-check.md)）。質問・計画・レビュー・セッション/圧縮と利用不能時の扱いは [ホスト差分](.github/skills/sdd-tdd/references/hosts.md)。発見順序・呼び出しは [Copilot CLI skills](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) と [Claude Code skills](https://code.claude.com/docs/en/skills) を参照。

## 作業の流れ

任意の [明示REQ/TEST・変更照合](.github/skills/sdd-tdd/references/contracts.md) を追加した。既存manifestや手動利用を変更せず、小さな対象宣言と現在入力だけを検査する。意味的正しさや実行の証明ではない。

[TDD記録・選択context補助](.github/skills/sdd-tdd/references/helpers.md) も任意。TDD順序はagent提供記録の検査、contextは明示selector/宣言depsだけでUTF8実bytesを制限し、不明/循環/overflowを完全成功にしない。

[Orca 委譲・開始確認・完了受入プロファイル](.github/skills/sdd-tdd/references/orca-handoff.md) も任意。薄いhandoff/receipt例、日本語のpreflight、通知待機・追加指示・同session再開を示す。Skillの導入元/内容一致と実装sessionの実設定は別に確認し、ACPや希望値をnative観測にしない。native終了だけでは全体完了とせず、最新入力と必須結果を受入する。独自実行基盤は追加せず、Orcaなしの通常利用・既存manifest/導入方式は不変。

開始時に目的・成功条件・根拠、前提・未解決点、対象・非対象を整理し、判断に影響する不明点は調査後も不明なら一問ずつ確認し回答前の該当実装を保留する。設計は必要な案のトレードオフを比べて最小の十分な方法を選び、変更は依頼と必要な依存に限定する。焦点検証と必要な回帰の実結果で完了を判断する。[曖昧な依頼・明確な小変更・失敗時の具体例](.github/skills/sdd-tdd/references/workflow.md#簡潔な判断例)。

1. 判断に影響する欠けた意図だけを一問ずつ確認し、解決済みの通常の設計判断は AI が理由を記録して進める。機能ごとに `.sdd/specs/<feature>.md` を唯一の仕様とし、目的・除外・受入条件・例・反例・仮定・REQ ID・テスト対応・設計判断・AI承認を記す。
2. ホストの計画機能に依存と完了条件・進捗を記す。runner はプロジェクトの標準を使い、assertion Red、同一テストの Green、必要な Refactor を確認する。
3. 変更影響を判断し、テスト・仕様・実装を照合する。検証の段階と evidence の扱いは [検証手順](.github/skills/sdd-tdd/references/verification.md)、実例は [3言語デモ](examples/README.md) と [実行記録](docs/verification.md)。デモの [共通正本](.sdd/specs/discount.md) は元の Red/Green 後に補完したもので、最初から spec-first だったとは主張しない。
4. 完了前に必須チェックの結果とリスク比例レビューを確認し、引継ぎに実行済・再利用・未実施と未完了を残す。helper は宣言されたファイルの内容と手動記録を照合するだけで、自動影響解析や実行証明はしない。

完成済みプロジェクトでは、元の Done を残して新しい変更 task を作る。機能追加は必要な正本の作成・更新、設計・計画の更新と AI承認を先行し、assertion Red → 同一テスト Green。バグ修正は Issue と正しい期待仕様を確認し、回帰 Red → 最小 fix → Green。挙動不変 refactor は既存 Green を基準とし、人工 Red や不要な要件変更をしない。各変更の影響と不変の理由、API・データ・設定の互換性、必要な移行・復旧を検討し、関連結果のみ再検証する。具体的な分岐と記録は [実装と引継ぎ](.github/skills/sdd-tdd/references/workflow.md#完成後の変更単位) を参照。

### current と監査履歴

通常 gate が肥大化した追記履歴を毎回読む構造は採用しない。feature ごとの `.sdd/verification/<feature>/manifest.json` に必須チェックを宣言し、各 `current/<check>.json` へ直接アクセスする。成功だけでなく最新失敗・未完了も current。別の `history/<check>-<UUID>-*.json` は監査専用で、通常 gate は列挙も読込みもしない。

`node <skill>/scripts/evidence.mjs record <manifest.json> <check-id> <incoming.json>` で更新する。**実行前の incomplete 記録を成功させてから** native command を実行し、実測結果を再び record する。更新中断 marker・欠落・破損・stale は拒否し、過去成功への fallback はない。`node <skill>/scripts/evidence.mjs check <manifest.json> --json` は現在証跡を照合し、内容読込の件数・byte数も返す。helper はコマンドを代行実行しない。

manifest と結果の例、全履歴監査の別コマンド、旧 `results` 配列の保全・移行、同時 writer・電源断等の限界は [検証手順](.github/skills/sdd-tdd/references/verification.md#current-と監査を分ける小さな機械的照合) を参照する。所有者から旧版の `.sdd/tdd.jsonl` 肥大化と読込み遅延の報告を受けたが、本セッションによる旧版の原因実測や速度比較ではない。

通常テスト・current 照合は Git 必須ではなく、helper は元々 Git 起動0の経路。Git 多用による旧版遅延も所有者報告であり、旧版の実測証明ではない。対象が既知なら計画・引数・manifest を使い、Git 変更集合が必要な境界だけで NUL区切りの status を一括取得し、同じ実行内で共有する。ファイルごとの反復や永続 cache は作らず、HEAD 一致だけで未コミット変更を見落とさない。[具体的手順と空/不明の扱い](.github/skills/sdd-tdd/references/verification.md#git-は必要な境界で一括取得する)、[Git起動/I/O実測](docs/verification.md#git非依存と境界一括取得0e47d7e-後) を参照。

| 段階 | 実施範囲 |
|---|---|
| 編集時 | 影響するテストと必要な静的チェック |
| 機能完了時 | 影響する結合・回帰テストと差分レビュー。共通設定・依存の変更や影響不明は拡大 |
| 最終統合前 | プロジェクト全体の必須 test/typecheck/lint/format と必要なレビュー。対象 OS は明示 |

同一入力・同一範囲の結果は再利用可能だが、**再実行**ではなく**再利用**と報告する。欠落・失敗・skip・未実施・stale は完了を妨げる。OS や外部依存など helper が見ない入力も担当者が確認する。

## 検証の再現

Linux/macOS/WSL シェルまたは Windows PowerShell でリポジトリ root から実行（Python は環境により `python3` を `python` / `py -3` に変更）。Node 24、Python 3、Cargo/Rust が必要。TypeScript のみ `npm ci` でローカル開発依存を復元する。

```text
node --test tests/evidence.test.mjs tests/skills.test.mjs
node --check .github/skills/sdd-tdd/scripts/evidence.mjs
cd examples/typescript
npm ci
npm test
npm run typecheck
cd ../python
python3 -m unittest -v test_discount
cd ../rust
cargo test --offline
cargo check --offline
```

このリポジトリは formatter/linter を設定していない。Rust の `cargo fmt` / `cargo clippy` は本実行環境に未導入のため実行していない。実際の対象プロジェクトに設定があれば必須のものを実行する。`--offline` は外部依存を持たない付属 Rust 例専用。別 OS の上記手順は再現用であり、実行済みを意味しない。

## この実装セッションの設定

実装は指定された分離 Copilot home で行った。CLI 1.0.116、`copilot config fusionTier` が `high`、`copilot config model` が `fusion` と読み戻された。依頼者の preflight では同一 CLI/home/起動フラグの `/model` picker が「Copilot Fusion ✓ ← High →」を表示し、events は `selectedModel=auto`、autopilot、allow-all を記録した。`session.fusion_resolved policy=standard` の tier との対応は公開定義未確認であり、High と矛盾すると断定しない。managed model 警告の原因も未確定。`fusionTier` は `reasoning-effort` や `autoTier` とは別である。

再現時は自分の Git リポジトリで専用の state directory を指定する。以下は Unix 系シェルで root から実行する例。PowerShell では最初の行を `$env:COPILOT_HOME = Join-Path (Get-Location) '.git/copilot-runtime'` に置き換える。

```sh
export COPILOT_HOME="$PWD/.git/copilot-runtime"
copilot config fusionTier high
copilot config model fusion
copilot config fusionTier
copilot config model
copilot --model fusion --autopilot --allow-all
# 対話中に /model で High を確認する
```

`.git` 内の state や認証情報をコミットしない。`--allow-all` は広範な権限を付与するため信頼できる環境でのみ使う。`copilot config --local fusionTier high` は repository override 不可として拒否されたため、この実装では isolated home を使った。共有の `~/.copilot` や global 設定は変更していない。これは製品の必須設定ではない。

## 実行環境の限界

実行した native OS は Linux のみ。Copilot/ClaudeのLinux実セッションは検証済み。最新の所有者scopeによりitem9の今回必須受入は完了。macOS/native Windowsは未検証の将来pending（#15）、WSL専用実機検証は個別対象外であり、今回のblockerではない。全環境成功やWSL実施済みとはしない。正確なscopeは [正本のv3追記](.sdd/specs/priority-hardening.md#v3-最新の所有者受入scope2026-11-26)、結果は [実行記録](docs/verification.md) を参照。
