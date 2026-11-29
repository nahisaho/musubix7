# musubix7によるAI Codingガイド

要件を決め、テストで失敗を確認し、最小実装で成功へ変えるところまでを、
**実際に作った永続TODO CLI**で説明します。読者はNode.jsとシェルの基本操作を知り、
AIへの依頼を「コードを書いて」で終わらせず、受入条件と実行結果で確認したい人を想定しています。

本記事の題材は、記事作成のためにAIが選んだ小規模アプリです。
利用者から確認済みの業務要件ではありません。機能は追加・一覧・完了とJSON保存だけです。
Web UI、サーバー、認証、外部サービス、DB、削除、デプロイは扱いません。
アプリ実行とテストはNode.js標準機能だけを使います。

musubix7は独自モデルやアプリ生成サービスではなく、ホストの開発作業を
要件・仕様・計画・テスト・完了判断へつなぐAgent Skillsです。
この実演の開発実行者はGitHub Copilot CLIです。Claude Codeも配置対象ですが、
本実演では起動・開発を行っていません。Orcaは製品の前提条件ではありません。

## 1. 実測と説明例を区別する

2026-11-29の実行で確認した環境は次のとおりです。

| 項目 | 実測値・扱い |
|---|---|
| OS | Linux x86_64 |
| Node.js | v24.22.1 |
| npm | 11.19.1 |
| 開発ホスト | GitHub Copilot CLI 1.0.117 |
| 公開package | `npm install musubix7@latest`で実際に解決した**0.1.4** |
| アプリroot | `/tmp/demo-musubix7`。作業開始時は存在せず、新規作成した |
| 導入CLIの前提 | packageの`engines.node`は`>=22` |
| アプリの追加依存 | なし。`.mjs`と`node:test`を使用 |

`latest`は動く指定です。別の日に0.1.4を選ぶとは限りません。
導入時の`npm ls`と`package-lock.json`を記録し、同じ環境の再導入には
保存したmanifest/lockに対して`npm ci`を使います。
この実演はNode.js 24で検証し、他のNode版・OSの動作は検証していません。
Copilot CLIの導入・認証・利用権限は
[公式手順](https://docs.github.com/en/copilot/how-tos/copilot-cli/cli-getting-started)で別途準備してください。

| 本文の情報 | 根拠 |
|---|---|
| インストール、Red/Green、回帰、CLI出力 | このデモで実行した結果の抜粋 |
| 要件・設計 | 記事用にAIが選択し、実装前に正本へ記した判断 |
| 自然言語の依頼、質問と回答 | 読者向けの**説明例**。実際の会話ログではない |
| `/sdd-tdd`、Claudeの操作、圧縮・再開 | 利用方法の案内。デモでの実行成功を主張しない |

記事作成には`technical-writing`のwrite手順を使い、直接関係するSkill、導入CLI、
デモの仕様・コード・テスト・実行ログを根拠にしました。
日本語添削のreviewは依頼範囲外であり、Python/GiNZAは導入・実行していません。

## 2. 空のプロジェクトへ公開版を導入する

### 保存先を確認する

**既存ディレクトリを消したり、中身を上書きしたりしないでください。**
今回の実演ディレクトリは結果確認用に残しています。
この作業済み環境では以下の新規作成手順を再実行せず、中身を確認します。
再現する場合は新しい環境、または自分の未使用パスを選び、以後のパスも揃えます。

最初に存在・リンクの有無を調べます。存在するなら内容と所有者を確認して停止します。
実演ではこの確認で「存在しない」と分かってから作成しました。

```sh
ls -ld /tmp/demo-musubix7
```

以下は**未作成と確認できた場合だけ**実行します。
`mkdir`が既存パスを拒否し、`&&`が後続のinstallを止めます。

```sh
mkdir /tmp/demo-musubix7 &&
cd /tmp/demo-musubix7 &&
npm init -y &&
npm install musubix7@latest &&
test -f node_modules/.bin/musubix &&
npx --no-install musubix init
```

package名は`musubix7`、実行ファイル名は`musubix`です。
ローカルbinを確認してから`--no-install`を付けることで、
binがないときに無関係な同名packageを取得する操作を避けます。
binがなければ先へ進まずinstall結果を確認します。

```sh
node --version
npm --version
copilot --version
npm ls --depth=0
ls -l node_modules/.bin/musubix
```

実測の抜粋です。

```text
demo-musubix7@1.0.0 /tmp/demo-musubix7
└── musubix7@0.1.4
```

`musubix init`のJSON出力は`ok:true`、`changed:true`で、
各Skillの`baseline:"new"`、`identity:"musubix7@0.1.4"`、`mode:"copy"`を確認できました。
これは**配置の成功**であり、Skillによる開発完了ではありません。
`init`は依存導入、Git操作、モデル選択、認証変更、Skill実行を行いません。

### 両ホストへの配置を確認する

| Skill | Copilot CLI | Claude Code |
|---|---|---|
| `sdd-tdd` | `.github/skills/sdd-tdd/` | `.claude/skills/sdd-tdd/` |
| `existing-code-requirements` | `.github/skills/existing-code-requirements/` | `.claude/skills/existing-code-requirements/` |
| `technical-writing` | `.github/skills/technical-writing/` | `.claude/skills/technical-writing/` |

配置baselineは`.sdd/skill-install.json`、
`.sdd/skill-install-existing-code-requirements.json`、
`.sdd/skill-install-technical-writing.json`です。
既存配置やローカル編集と衝突したら、エラーと差分を読み、上書きで解消しないでください。
途中I/O失敗の場合も成功と扱わず、書込済みの範囲を確認します。
詳細は[READMEの安全な再実行](../README-ja.md#配置先と安全な再実行)を参照してください。

### `sdd-tdd`を明示して使う

新規開発なので選ぶSkillは`sdd-tdd`です。
`existing-code-requirements`は既存コードからの要件整理向けで、
今回の自動前処理としては使いません。

導入先rootで、シェルから発見状況を確認します。

```sh
cd /tmp/demo-musubix7
copilot skill list
```

実測では`Project skills:`に3つのSkillが表示されました。
ただし、**発見・ロード・手順の適用は別の確認**です。
今回のホスト提供Skill loaderは製品worktree側の`sdd-tdd`をロードしました。
デモ側では、導入された`SKILL.md`と`references/workflow.md`、
`interview.md`、`verification.md`を明示的に読み、その指示を適用しました。
デモ側の本文はロードされた本文とbytes一致し、両ホストの`sdd-tdd`配置も一致しました。
デモrootの対話で`/sdd-tdd`が自動発見・展開されたという実証ではありません。

読者が対話セッションを始めるときの**シェルコマンド**は次です。

```sh
copilot
```

起動後の**ホスト内slash command**は次です。シェルへ入力しません。

```text
/sdd-tdd
```

または次節のように自然言語でSkillを指定し、対象の`SKILL.md`が読み込まれたことを
ホストの表示で確認します。利用不能なら、ファイルを明示して読ませたことと
slash commandの未確認を分けて記録します。
配置しただけでAIの手順遵守を保証するものではありません。

Claude Codeを選ぶ場合は導入先rootで`claude`を起動し、
`.claude/skills/sdd-tdd/SKILL.md`と`/sdd-tdd`の利用状況を確認します。
この代替手順は本記事では未実施です。詳細は
[ホスト差分](../.github/skills/sdd-tdd/references/hosts.md)を参照してください。

## 3. 依頼を観測可能な要件へ変える

### 最初の依頼例

以下は**入力例であり、実際のプロンプト履歴ではありません**。
自然言語を入力しても製品コードが自動で実行されるわけではなく、
ホストが解釈・計画・編集・コマンド実行を行います。

```text
sdd-tddを使い、このrootでNode.jsの永続TODO CLIをゼロから作ってください。
add/list/done、JSONローカル保存、入力不正・未知IDの明示エラーだけが対象です。
Web UI、サーバー、DB、削除、公開は不要です。
目的・成功条件・対象外と判断に影響する不明だけを確認し、
.sdd/specs/todo-cli.mdに安定REQ ID、例・反例、テスト対応、設計判断を先に記してください。
ホストの計画へ依存と完了条件を記し、意味あるassertionのRed、
同じテストのGreen、必要なrefactor・回帰、実CLI、Doneまで進めてください。
テストはnode:test、保存先は隔離し、既存ファイルを消さないでください。
実行済み・再利用・未実施を分け、人間の回答や承認を作らないでください。
```

### 不明点は一問ずつ確認する

既知の条件を聞き直す必要はありません。
実際の業務で判断が変わる不明点だけを調査し、残れば一問ずつ尋ねます。
次は**説明用の架空のやり取り**です。この実演では質問・回答は発生していません。

| 順序 | 説明例 | 正本への反映例 |
|---|---|---|
| 質問1 | AI「終了後もTODOを残しますか？」 | 未回答の間は保存方式を確定・実装しない |
| 回答1 | 利用者「次回起動でも同じ一覧を見たいです」 | REQ-TODO-003へプロセス間永続化を追加 |
| 質問2 | 回答1を反映してから、AI「存在しないIDの完了操作はどうしますか？」 | 正常扱いとエラー扱いを混同しない |
| 回答2 | 利用者「エラーを出し、保存済みデータは変えないでください」 | REQ-TODO-005へexit 1・原因表示・変更なしを追加 |

回答がない場合は勝手に補わず、その部分をblockerとして残します。
今回は教材の範囲が指定され、通常判断はAIに委ねられていたため、
JSON保存・逐次利用などを**AI承認**と記して進めました。業務承認ではありません。

### 唯一の仕様を保存する

アプリrootで以下のディレクトリを用意し、
以後のコードブロックを示したファイルへ保存します。
ファイルがすでにあれば、上書き前に既存内容と編集者を確認してください。

```sh
mkdir -p src tests .sdd/specs
```

`.sdd/specs/todo-cli.md`は要件・設計・テスト対応の**正本**です。
下記は実演で保存した内容です。記事はその説明であり、別の開発正本を増やすものではありません。

```markdown
# 永続TODO CLI

承認: GitHub CopilotによるAI承認。利用者の業務承認ではない。
関連: nahisaho/musubix7 Issue #34 / item60。

## 目的・対象・非対象

読者はNode.jsの基本とシェル操作を知り、AI開発の仕様→テスト→実装の進め方を学びたい人。
題材は記事のためにAIが選択した小規模CLIであり、利用者から確認済みの業務要件ではない。
対象はadd/list/done、JSONファイル永続化、明示的エラー。Web UI、サーバー、外部サービス、
認証、DB、削除、並列writer、デプロイ、電源断対策は対象外。

## 受入条件（正本）

成功はexit 0、stderr空。入力不正・未知ID・破損データの拒否はexit 1、stdout空、
stderrにError:と原因を出し、データを変更しない。I/O失敗も明示するが、書込途中の保全は保証しない。
CLIはnode src/todo.mjs。保存先はTODO_FILE、未指定ならcwdのtodos.json。

| ID | 観測可能な条件・例と反例 | 対応テスト |
|---|---|---|
| REQ-TODO-001 | add "  牛乳を買う  "はtrimしたtitle、正の連番id、done:falseを保存しAdded 1: 牛乳を買うと出力。次のaddは2。 | TEST-TODO-ADD |
| REQ-TODO-002 | listは保存順に1 [ ] 牛乳を買う、完了は[x]。保存がなければNo todos.を表示しファイルを作らない。 | TEST-TODO-LIST、TEST-TODO-DONE |
| REQ-TODO-003 | 別のNodeプロセスでadd/list/doneしても同じJSON配列を読む。 | TEST-TODO-ADD、TEST-TODO-LIST、TEST-TODO-DONE |
| REQ-TODO-004 | done 2は2だけを完了にしCompleted 2: 本を読むと出力。再度doneしても成功し状態不変。 | TEST-TODO-DONE |
| REQ-TODO-005 | 空/空白title、0/-1/小数/非数/安全整数外のidを拒否。存在しない99はTodo 99 not found。未知command、引数不足・過剰はusageエラー。 | TEST-TODO-INVALID、TEST-TODO-UNKNOWN、TEST-TODO-USAGE |
| REQ-TODO-006 | 不正JSON、配列以外、不正item、重複idをInvalid data:で拒否し元bytesを保全。ENOENTだけを初回の空状態とする。読書きのI/O失敗は明示する。 | TEST-TODO-CORRUPT（JSON・schema）、自己差分レビュー（I/O） |

## 設計判断・仮定

AI承認: JavaScript ES modulesとnode:testを使う。TypeScriptは型検査に利点があるが、
この題材では追加ビルドを避ける。状態境界のschema検証は実行時に行う。
一つのCLIファイルと一つの子process結合テストを使い、公開APIを増やさない。
メモリだけではプロセス間永続化を満たさず、DBは準備が増えるためJSON配列を採用。
IDは保存済み最大値+1。削除はないので再利用しない。安全整数上限はエラー。
同期I/Oと直接書込は小規模・逐次利用向け。並列更新・書込途中の中断には耐えない。
破損時に自動初期化せず利用者が原本を保全して修復する。移行・上書き復旧は実施しない。
未解決の業務意図はない（記事用のAI選択範囲）。I/O障害注入と他OS検証は未実施として残す。
最終照合で、変更なしの受入対象を入力不正・未知ID・破損拒否に限定して明確化した。機能・テスト期待は不変。

## 増分・完了条件

増分A: add/list/persistenceの2テストRed→同じ2テストGreen。
増分B: done/invalid/unknown/corrupt/usageの5テストを追加、全7テストでRed→Green。
Green後にJSON書込の重複を一つのhelperへ抽出し、同じ全7テストの回帰を実行する。
完了は全7テストpass・skip 0、実CLIの正常/異常例、仕様照合、制限を記録した時点。
```

「保存する」だけでなく「別プロセスでも読める」を受入条件にした点が重要です。
JSONの形は`[{ "id": 1, "title": "牛乳を買う", "done": false }]`とし、
空ファイル・不正JSONを都合よく空配列へ初期化しません。

## 4. 計画を作り、最小の設計を選ぶ

仕様は「何を満たすか」、計画は「どの順で、何を確認して終えるか」です。
この実演ではホストが提供するnativeの`todos`と`todo_deps`へ記録しました。
製品に専用の`musubix task list`コマンドがあるわけではありません。
読者は自分のホストの計画・task機能を使います。
Copilotの計画操作例には`--plan`や`/session plan`がありますが、
この実演でその対話操作は行っていません。
機能が提供されなければ短い引継ぎに依存・完了条件を残し、独自schedulerを作らないでください。

次は**デモ完了・記事執筆開始前の実際のnative計画のスナップショット**です。
未実施の文書作業を完了扱いにしていません。

- [x] `demo-spec`：正本、REQ/TEST対応、AI承認の設計を保存する。
- [x] `demo-add-list`：`demo-spec`後、2件のassertion Red→同じ2件Green。
- [x] `demo-done-errors`：add/list後、5件追加のRed→全7件Green、refactor回帰、実CLI。
- [ ] `guide-writing`：デモ結果からコードと手順を含む記事を書く。
- [ ] `guide-delivery`：記事後、掲載コード再現、文書・リンク確認、文書commit。

今回は次の選択で準備負担を減らしました。

| 選択 | 理由・代替案との違い |
|---|---|
| JavaScript `.mjs` | TypeScriptの静的検査は有用だが、この題材ではビルド・追加依存を避ける |
| JSON配列 | メモリだけでは永続化できず、DBは今回不要な準備を増やす |
| 同期I/O | 単発・逐次CLIなので読みやすい。並列writerや大量データ向けではない |
| 子プロセスの結合テスト | 関数単体でなく、実際の引数・exit・出力・ファイルを確認する |
| `TODO_FILE`で保存先指定 | テストごとに自分専用の一時ファイルを使い、利用者のTODOに触れない |

`package.json`の既存項目を保ち、`scripts.test`だけを次に変更します。
これは実演で使った設定の抜粋です。`dependencies`はinstallが作成した値です。

```json
{
  "scripts": {
    "test": "node --test --test-reporter=tap tests/todo.test.mjs"
  },
  "dependencies": {
    "musubix7": "^0.1.4"
  }
}
```

このブロックだけでpackage全体を置換しないでください。
`.mjs`なので`type:"commonjs"`のままでも、このアプリのES modulesを実行できます。
テストrunnerやframeworkを追加でinstallする必要はありません。

## 5. 増分A：追加・一覧・永続化をRedから作る

### 実行可能なstubを用意する

最初の`src/todo.mjs`は次の**全2行**です。

```js
console.error('Error: usage: add <title> | list | done <id>');
process.exitCode = 1;
```

ファイルは存在し、Node.jsから起動できます。
まだ`add`も`list`も成功しないため、成功を期待するassertionが失敗します。
ファイル欠落、import失敗、構文・compiler失敗をRedの代用にはしません。

### 先に2件のテストを書く

`tests/todo.test.mjs`へ次の全文を保存します。
各テストの一時ディレクトリは自分で作り、そのテスト終了時にそのディレクトリだけを片付けます。
各CLI呼出しは別プロセスです。親環境の`TODO_FILE`もテスト専用値で上書きします。

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const cli = fileURLToPath(new URL('../src/todo.mjs', import.meta.url));

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'musubix7-todo-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'todos.json');
  return {
    file,
    run(...args) {
      const result = spawnSync(process.execPath, [cli, ...args], {
        cwd: dir, env: { ...process.env, TODO_FILE: file }, encoding: 'utf8',
      });
      if (result.error) throw result.error;
      return result;
    },
  };
}

function succeeds(result, output) {
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.equal(result.stdout, `${output}\n`);
}

function fails(result, message) {
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, `Error: ${message}\n`);
}

test('TEST-TODO-ADD: add trims titles and persists sequential IDs', (t) => {
  const { file, run } = fixture(t);
  succeeds(run('add', '  牛乳を買う  '), 'Added 1: 牛乳を買う');
  succeeds(run('add', '本を読む'), 'Added 2: 本を読む');
  assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), [
    { id: 1, title: '牛乳を買う', done: false },
    { id: 2, title: '本を読む', done: false },
  ]);
});

test('TEST-TODO-LIST: empty state and persistence across invocations', (t) => {
  const { file, run } = fixture(t);
  succeeds(run('list'), 'No todos.');
  assert.equal(existsSync(file), false);
  succeeds(run('add', '牛乳を買う'), 'Added 1: 牛乳を買う');
  succeeds(run('list'), '1 [ ] 牛乳を買う');
  succeeds(run('list'), '1 [ ] 牛乳を買う');
});
```

`fails`と`writeFileSync`は増分Bで使う共通準備です。
この段階でテストを実行します。

```sh
npm test
```

**実測Redの抜粋**です。両テストとも`AssertionError`で
期待exit 0・実際exit 1が違いました。

```text
not ok 1 - TEST-TODO-ADD: add trims titles and persists sequential IDs
not ok 2 - TEST-TODO-LIST: empty state and persistence across invocations
# tests 2
# pass 0
# fail 2
# skipped 0
```

runnerの終了コードは1でした。プロセス起動失敗ではなく、
stubに追加・一覧の挙動がないことを観測しています。

### 同じテストを最小実装でGreenにする

`src/todo.mjs`を次の全文へ変更します。まだ完成版ではありません。
`done`と入力・schema検査は次の増分で作ります。

```js
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = process.env.TODO_FILE ?? resolve('todos.json');
const [command, value] = process.argv.slice(2);

function load() {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

if (command === 'add') {
  const todos = load();
  const todo = {
    id: Math.max(0, ...todos.map((item) => item.id)) + 1,
    title: value.trim(), done: false,
  };
  todos.push(todo);
  writeFileSync(file, `${JSON.stringify(todos, null, 2)}\n`);
  console.log(`Added ${todo.id}: ${todo.title}`);
} else if (command === 'list') {
  const todos = load();
  console.log(todos.length === 0 ? 'No todos.' :
    todos.map((todo) => `${todo.id} [${todo.done ? 'x' : ' '}] ${todo.title}`).join('\n'));
} else {
  console.error('Error: usage: add <title> | list | done <id>');
  process.exitCode = 1;
}
```

期待値を変更せず、同じコマンドを実行します。

```sh
npm test
```

実測は**2件pass、fail 0、skip 0、exit 0**でした。
テストファイルはRed時とbytes一致を確認しました。
「一覧が表示できた」だけでなく、ファイルのJSONと別プロセスでの再読込も確認できました。
ただし、まだ正本全体のDoneではありません。

## 6. 増分B：完了・入力エラー・破損データのテストを追加する

実装を変更する前に、`tests/todo.test.mjs`の末尾へ以下を**追記**します。
既存2件と共通helperは残します。これでテスト全文が揃います。

```js

test('TEST-TODO-DONE: marks only selected item and persists completion', (t) => {
  const { run } = fixture(t);
  succeeds(run('add', '牛乳を買う'), 'Added 1: 牛乳を買う');
  succeeds(run('add', '本を読む'), 'Added 2: 本を読む');
  succeeds(run('done', '2'), 'Completed 2: 本を読む');
  succeeds(run('list'), '1 [ ] 牛乳を買う\n2 [x] 本を読む');
  succeeds(run('done', '2'), 'Completed 2: 本を読む');
  succeeds(run('list'), '1 [ ] 牛乳を買う\n2 [x] 本を読む');
});

test('TEST-TODO-INVALID: rejects empty titles and invalid IDs without writes', (t) => {
  const { file, run } = fixture(t);
  succeeds(run('add', '牛乳を買う'), 'Added 1: 牛乳を買う');
  const before = readFileSync(file, 'utf8');
  for (const title of ['', '   ']) {
    fails(run('add', title), 'Title must not be empty');
    assert.equal(readFileSync(file, 'utf8'), before);
  }
  for (const id of ['0', '-1', '1.5', 'abc', '9007199254740992']) {
    fails(run('done', id), 'ID must be a positive safe integer');
    assert.equal(readFileSync(file, 'utf8'), before);
  }
});

test('TEST-TODO-UNKNOWN: unknown ID is explicit and preserves data', (t) => {
  const { file, run } = fixture(t);
  succeeds(run('add', '牛乳を買う'), 'Added 1: 牛乳を買う');
  const before = readFileSync(file, 'utf8');
  fails(run('done', '99'), 'Todo 99 not found');
  assert.equal(readFileSync(file, 'utf8'), before);
});

test('TEST-TODO-CORRUPT: rejects invalid JSON/schema without resetting bytes', (t) => {
  const { file, run } = fixture(t);
  const item = { id: 1, title: '牛乳を買う', done: false };
  for (const [data, reason] of [
    ['{broken', 'JSON parse failed'],
    ['{}', 'expected unique positive IDs, nonempty titles and boolean done values'],
    [JSON.stringify([{ ...item, title: '' }]),
      'expected unique positive IDs, nonempty titles and boolean done values'],
    [JSON.stringify([{ ...item, done: 'false' }]),
      'expected unique positive IDs, nonempty titles and boolean done values'],
    [JSON.stringify([item, item]),
      'expected unique positive IDs, nonempty titles and boolean done values'],
  ]) {
    writeFileSync(file, data);
    fails(run('list'), `Invalid data: ${reason}`);
    assert.equal(readFileSync(file, 'utf8'), data);
    fails(run('add', '上書きしない'), `Invalid data: ${reason}`);
    assert.equal(readFileSync(file, 'utf8'), data);
  }
});

test('TEST-TODO-USAGE: rejects extra/missing arguments and unknown commands', (t) => {
  const { file, run } = fixture(t);
  for (const args of [['list', 'extra'], ['add'], ['add', 'one', 'two'],
    ['done'], ['done', '1', 'extra'], ['remove', '1'], []]) {
    fails(run(...args), 'usage: add <title> | list | done <id>');
    assert.equal(existsSync(file), false);
  }
});
```

ここで再び実行します。

```sh
npm test
```

実測Redは**7件中2件pass・5件fail、skip 0、exit 1**でした。
既存add/listは成功したまま、新しい受入条件だけが失敗しています。

| 失敗テスト | 実際の不足 |
|---|---|
| `TEST-TODO-DONE` | `done`がusageを返し、期待exit 0に対して1 |
| `TEST-TODO-INVALID` | 空titleを成功扱いにし、期待exit 1に対して0 |
| `TEST-TODO-UNKNOWN` | `Todo 99 not found`でなくusageを出した |
| `TEST-TODO-CORRUPT` | 不正JSONで生の`SyntaxError`を出し、要求したエラー形式にならない |
| `TEST-TODO-USAGE` | `list extra`を成功扱いにした |

破損テストの`SyntaxError`は、意図的に作った不正JSONをCLIが読み込んだ結果です。
JavaScriptの構文・import・環境設定の失敗をRedと呼んでいるのではありません。
各失敗は実行済みのassertionで確認しました。

## 7. 増分Bを実装し、同じ7件をGreenにする

次が**refactor前の実装全文**です。`src/todo.mjs`を変更します。
まず引数を検査し、保存データを読み、変更し、保存が成功した後に成功出力を出します。
最上位のcatchはCLIのエラー境界として、原因をstderrへ表示しexit 1にします。
読込ではENOENTだけを初回状態と扱い、破損・権限など他の失敗を黙殺しません。

```js
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = process.env.TODO_FILE ?? resolve('todos.json');
const args = process.argv.slice(2);
const [command, value] = args;

function load() {
  try {
    const todos = JSON.parse(readFileSync(file, 'utf8'));
    const seen = new Set();
    if (!Array.isArray(todos) || !todos.every((todo) => {
      if (!todo || !Number.isSafeInteger(todo.id) || todo.id <= 0 ||
        seen.has(todo.id) || typeof todo.title !== 'string' ||
        todo.title.trim().length === 0 || typeof todo.done !== 'boolean') return false;
      seen.add(todo.id);
      return true;
    })) {
      throw new Error('Invalid data: expected unique positive IDs, nonempty titles and boolean done values');
    }
    return todos;
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    if (error instanceof SyntaxError) throw new Error('Invalid data: JSON parse failed');
    throw error;
  }
}

try {
  if (!['add', 'list', 'done'].includes(command) ||
    args.length !== (command === 'list' ? 1 : 2)) {
    throw new Error('usage: add <title> | list | done <id>');
  }
  if (command === 'add' && value.trim().length === 0) {
    throw new Error('Title must not be empty');
  }
  if (command === 'done' &&
    (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value)))) {
    throw new Error('ID must be a positive safe integer');
  }

  const todos = load();
  if (command === 'add') {
    const id = todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
    if (!Number.isSafeInteger(id)) throw new Error('ID limit reached');
    const todo = { id, title: value.trim(), done: false };
    todos.push(todo);
    writeFileSync(file, `${JSON.stringify(todos, null, 2)}\n`);
    console.log(`Added ${todo.id}: ${todo.title}`);
  } else if (command === 'done') {
    const todo = todos.find((item) => item.id === Number(value));
    if (!todo) throw new Error(`Todo ${value} not found`);
    todo.done = true;
    writeFileSync(file, `${JSON.stringify(todos, null, 2)}\n`);
    console.log(`Completed ${todo.id}: ${todo.title}`);
  } else {
    console.log(todos.length === 0 ? 'No todos.' :
      todos.map((todo) => `${todo.id} [${todo.done ? 'x' : ' '}] ${todo.title}`).join('\n'));
  }
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
```

同じテストを実行します。

```sh
npm test
```

実測は**7件pass、fail 0、skip 0、exit 0**でした。
Red時のテストファイルとbytes一致を確認しました。
期待値を実装に合わせて弱めず、未知ID・空入力・壊れた保存データを拒否しています。
破損テストは拒否だけでなく、読み込んだ元bytesが書き換わらないことも検査します。

## 8. Greenの後に限定refactorと回帰を行う

今回のrefactorは、2か所に重複していたJSON書込を一つへまとめるだけです。
仕様・出力・保存schema・テストを変更しません。人工的なRedも作りません。

`load`関数の後、最上位の`try`の前へ次を追加します。

```js
function save(todos) {
  writeFileSync(file, `${JSON.stringify(todos, null, 2)}\n`);
}
```

`add`と`done`の分岐にある次の2行を、それぞれ`save(todos);`へ置き換えます。
新しい`save`関数の中の行は置き換えません。
これで前節の全文から最終版を再現できます。

```js
    writeFileSync(file, `${JSON.stringify(todos, null, 2)}\n`);
```

置換後の各分岐の行です。

```js
    save(todos);
```

同じ全7件を回帰として実行します。

```sh
npm test
```

**実測回帰の抜粋**です。

```text
1..7
# tests 7
# suites 0
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

終了コードは0でした。以前のGreenを引用したのではなく、
refactor後の入力で再実行しています。

## 9. 実CLIで正常例と異常例を確認する

テストとは別に、実演rootのJSONを使ってコマンドを実行しました。
以下は**新規の自分専用rootで、`todos.json`がまだない場合**の手順です。
残してある実演データに対して再度`add`するとID・出力は変わります。
同じ初期出力にするために既存データを削除・初期化しないでください。

まず保存先をこのrootへ固定します。親環境の`TODO_FILE`を使わないためです。

```sh
cd /tmp/demo-musubix7
export TODO_FILE="$PWD/todos.json"
node src/todo.mjs list
node src/todo.mjs add "  牛乳を買う  "
node src/todo.mjs add "本を読む"
node src/todo.mjs list
node src/todo.mjs done 2
node src/todo.mjs list
```

実測の出力を呼出し順に並べます。6コマンドともexit 0、stderrは空でした。

```text
No todos.
Added 1: 牛乳を買う
Added 2: 本を読む
1 [ ] 牛乳を買う
2 [ ] 本を読む
Completed 2: 本を読む
1 [ ] 牛乳を買う
2 [x] 本を読む
```

`todos.json`の実際の最終内容です。

```json
[
  {
    "id": 1,
    "title": "牛乳を買う",
    "done": false
  },
  {
    "id": 2,
    "title": "本を読む",
    "done": true
  }
]
```

次は異常例です。空の文字列を渡す`add ""`と、引数自体がない`add`は別の入力です。
各コマンドの直後に`echo $?`を実行すると終了コードを確認できます。

```sh
node src/todo.mjs done 99
node src/todo.mjs add ""
node src/todo.mjs done 0
node src/todo.mjs remove 1
node src/todo.mjs list extra
```

実測stderrを呼出し順に並べます。各exitは1、stdoutは空でした。

```text
Error: Todo 99 not found
Error: Title must not be empty
Error: ID must be a positive safe integer
Error: usage: add <title> | list | done <id>
Error: usage: add <title> | list | done <id>
```

不正JSONは正常データを壊さず、**新しい自分専用の別ファイル**で試します。
次は未使用と確認したファイルだけにfixtureを作る読者向けコマンドです。
実演でも別ファイル`bad-todos.json`を作って呼び出しました。

```sh
test ! -e bad-todos.json &&
test ! -L bad-todos.json &&
printf '{broken\n' > bad-todos.json &&
TODO_FILE="$PWD/bad-todos.json" node src/todo.mjs list
```

実測stderrです。

```text
Error: Invalid data: JSON parse failed
```

この呼出しもexit 1、stdoutは空でした。
正常データは異常例5件の前後でbytes一致し、破損fixtureも拒否後にbytes一致を確認しました。
手動CLI実演は合計**12呼出し＝正常6件＋期待エラー6件**です。
これは7件の自動テストとは別の集計です。

## 10. Done、現在地、継続開発を記録する

実演後の主要ファイルは次の構成です。
記事の掲載コードを順に保存・追記・限定置換すると、実装とテストを再現できます。
`node_modules`やlockを製品リポジトリへコピーする必要はありません。

```text
/tmp/demo-musubix7/
├── package.json
├── package-lock.json
├── node_modules/
│   ├── .bin/musubix
│   └── musubix7/
├── .github/skills/{sdd-tdd,existing-code-requirements,technical-writing}/
├── .claude/skills/{sdd-tdd,existing-code-requirements,technical-writing}/
├── .sdd/
│   ├── skill-install.json
│   ├── skill-install-existing-code-requirements.json
│   ├── skill-install-technical-writing.json
│   ├── specs/todo-cli.md
│   └── context.md
├── src/todo.mjs
├── tests/todo.test.mjs
├── todos.json
└── bad-todos.json
```

### 完了根拠をまとめる

| 検証 | コマンド・段階 | tests | pass | fail | skip | exit |
|---|---|---:|---:|---:|---:|---:|
| 実行済み | `npm test`：増分A Red | 2 | 0 | 2 | 0 | 1 |
| 実行済み | `npm test`：増分A Green | 2 | 2 | 0 | 0 | 0 |
| 実行済み | `npm test`：増分B Red | 7 | 2 | 5 | 0 | 1 |
| 実行済み | `npm test`：増分B Green | 7 | 7 | 0 | 0 | 0 |
| 実行済み | `npm test`：refactor回帰 | 7 | 7 | 0 | 0 | 0 |
| 実行済み | 実CLI | 12呼出し | 正常6 | 期待エラー6 | — | 0/1 |

最後の行の期待エラーは受入条件を満たした拒否であり、テストの失敗ではありません。
完全ログは外部の作業artifactに`red-a.log`、`green-a.log`、
`red-b.log`、`green-b.log`、`refactor-regression.log`、`cli.log`として保存しました。
`cli-receipt.json`には呼出し・stdout/stderr・終了コードと
仕様・実装・テスト・manifest/lockのSHA-256を記録しています。
本記事には読者が確認できる実測抜粋を載せ、非公開sessionのパスや全文transcriptはコピーしていません。
製品の過去のテスト結果を、このデモの成功根拠に流用していません。

次の完了条件を実際に照合し、対象範囲のアプリをAI判断でDoneとしました。
人間の業務承認・記事のowner受入・公開完了とは別です。

- [x] 唯一の正本とREQ/TEST対応がある。
- [x] 各増分で意味あるassertion Red→同じテストGreenを観測した。
- [x] refactor後、関連する全7件の回帰がpass・skip 0。
- [x] 別プロセスの永続化、異常入力、未知ID、破損時の保全を確認した。
- [x] 実CLIと仕様・コードの自己差分レビューを行い、制限を記録した。

### 中断・再開に備える

実演では`.sdd/context.md`へ正本の参照、判断、上表の実結果、
未実施・制限、現在の入力を変更したら再検証する方針を保存しました。
このファイルは本記事で選んだ短い引継ぎ先であり、
musubix7が自動生成するセッションファイルではありません。
読者も同じ名前、または自分のプロジェクト標準の記録へ現在地を残します。

記録例です。自分の実行結果へ置き換え、未実施を成功へ書き換えないでください。

```markdown
正本: .sdd/specs/todo-cli.md
実装: src/todo.mjs / テスト: tests/todo.test.mjs
判断: AI承認、JSON配列、逐次CLI。人間の業務承認ではない。
実行済み: npm test、refactor後7/7 pass、skip 0、exit 0。
実CLI: 正常6、期待エラー6、拒否後の保存bytes不変。
未実施: Claude、対話的/sdd-tdd、圧縮・再開、他OS、I/O障害注入。
制限: 並列writer・書込中断耐性なし。
次: 現在の仕様・実装・テスト・設定を照合し、新しい変更IDで計画する。
```

Copilotの`/compact`、`/resume`などはホストのセッション操作です。
このデモでは実行していません。利用できる場合はホストのヘルプを確認し、
操作前に未完了と実結果を残します。利用できなければ、正本と短い引継ぎを明示して続けます。
圧縮や再開そのものを検証・Doneの代わりにしてはいけません。

次は**継続依頼の入力例であり未実施**です。新しい機能を本記事で追加するものではありません。

```text
sdd-tddで変更TODO-002を進めてください。
.sdd/specs/todo-cli.md、.sdd/context.md、現行のsrc/todo.mjs、
tests/todo.test.mjs、package.jsonとlockを限定して読んでください。
旧Doneと現在の入力・結果を照合し、完成baselineが不足すれば先に報告してください。
変更は「listに--pendingを追加し未完了だけ表示」に限定します。
旧REQ IDと旧Doneを保全し、新要件・反例・テスト対応を正本へ先に反映してAI承認し、
新しいnative task、assertion Red→同じGreen、必要な回帰、変更のDoneを記録してください。
```

仕様・コード・テスト・設定・実行環境が変われば、その影響範囲の古い成功はstaleです。
現在の入力で再実行し、有効な旧結果を再利用する場合だけ出典と照合理由を記します。
今回のデモは仕様・テスト・Doneを揃えましたが、
仕様のない既存アプリへ同じ完成baselineを仮定してはいけません。

## 11. 今回確認していないこと

直接書込のJSONは小さく逐次利用する教材向けです。
同時更新での取りこぼしや書込途中の中断を防ぎません。
破損時は自動resetしないので、原本を保全して修復方針を決めます。
ENOENT以外のI/Oエラーを伝える実装は自己差分レビューしましたが、
権限・ディスク満杯・中断の障害注入は実施していません。
最終照合で「拒否後もデータ不変」の対象を検証した入力不正・未知ID・破損拒否へ明確化し、
I/O書込途中の保全保証とは切り分けました。コードとテスト期待は変えず、再度7件の回帰を実行しました。

Claude実機、質問フォーム、対話的Skill展開、`/compact`・`/resume`、
他OS、独立レビュー、外部サービス、性能、公開・配布は未実施です。
このアプリには型検査・lint・formatの追加ツールを設定しておらず、
それらを実行済みとはしません。
実際のプロジェクトに必須checkがある場合は省略せず、失敗・skip・未確認を完了扱いにしないでください。

参照した入口は[README-ja](../README-ja.md)、
[`sdd-tdd`本体](../.github/skills/sdd-tdd/SKILL.md)、
[ワークフロー](../.github/skills/sdd-tdd/references/workflow.md)、
[インタビュー](../.github/skills/sdd-tdd/references/interview.md)、
[検証](../.github/skills/sdd-tdd/references/verification.md)です。
公開版の説明は導入した`node_modules/musubix7`と配置先でも確認できます。
Gitの`main`文書と公開packageの内容が常に同じとは限らないため、版と根拠を分けて読んでください。
