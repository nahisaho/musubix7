# npm Skill init (Issue24 / item19)

## 目的・境界

所有者指定は対象rootで順次 `npm install musubix7 && npx musubix init`。
今回の受入はローカルtarballからの導入まで。#23の公開前手順、#22のlicense決定、
registry名の権利確認、publish/push/PR/merge/main/tag/releaseは別gate。
根拠はIssue24と今回dispatch、開始入力はea28332ee4d1d996cb88058d14d4d4958f0afc8a。
Linux / Node.js 24で検証し、Node.js 22以上を前提とする。他OS/host実sessionは未検証。

## 観測可能な受入

| REQ | 条件・例と反例 | TEST / 検証 |
|---|---|---|
| REQ-NPM-01 | privateなmusubix7 0.1.0のbin musubix。runtime依存と自動配置lifecycleなし。未知command/optionは非zero・無書込 | TEST-NPM-CWD / TEST-NPM-ARGS、pack実検証 |
| REQ-NPM-02 | initの対象は呼出cwd。sdd-tddとexisting-code-requirementsを.github/skillsと.claude/skillsへcopyする。別project/配布source/既存文書・他Skill・code/configを変更しない | TEST-NPM-CWD、隔離tarball実検証 |
| REQ-NPM-03 | 初回は明示initで新規作成、同一再実行はmetadata/ファイルの書込なし。既存installerのdefault、copy/link、採用手順、sdd-tdd baseline形式は互換 | TEST-NPM-CWD、既存TEST-HARD-INSTALL |
| REQ-NPM-04 | 全Skill/hostを先行検査。後方の編集・余剰/欠落・unknown baseline・mode変更・外部/壊れたsymlink・配布sourceとのaliasを検出したら全体を非zero/無書込で拒否。unknownを黙って採用しない | TEST-NPM-PROTECT / TEST-NPM-LINKS / TEST-NPM-BASELINE |
| REQ-NPM-05 | files allowlistはbin・両Skill全体・README/packageのみ。Skill相対参照/helper importを配布後に解決できる。開発証跡/.sdd/DB/raw session/node_modules/他アプリは配布しない | pack entry照合、tarball install/local npx、全entry SHA256 |
| REQ-NPM-06 | initはSkill配置と既存形式の導入metadataのみ。git起動/依存install/shell/Skill実行/共有設定/認証変更なし | CLI読取レビューとfixture保全assertion |

## 設計・互換性（AI承認）

既存install.mjsを最小共通化し、単一Skill APIのdefaultはsdd-tddのまま、
明示された両Skillのbatch APIが全prepare後にapplyする。CLIで保護を複製しない。
汎用registry/runner/自動探索は過剰なため作らず、対象2Skillを固定する。
initは両host copy固定でoptionを増やさない。片hostのみ/Claude linkは既存手動手順を使う。
既存.sdd/skill-install.jsonはsdd-tdd専用を維持し、ECRは別名の小baselineにする。
既存metadataに新形式への移行を強制しない。互換でないmode切替は従来どおり拒否する。
同一source/targetとmetadataなら書込を省略する。metadataのみのidentity更新は許容する。

完全原子性/並行writer/電源断対策は追加しない。先行検査後のI/O失敗は
非zero/incompleteで、書込済みを自動削除・rollbackしない。元コピーとmetadataを
保全して手動復旧する。sourceと導入destinationの重なりは拒否しsourceを保護する。
既存.git、ユーザー文書/.sddの無関係な項目、code/config/API/DBに移行はない。

公開初回版0.1.0、private:true、UNLICENSEDはAI承認の一時設定であり権利の決定ではない。
公開にはlicenseと権限の所有者判断が必要。名前の空き/権限は未確認。

## 計画・完了条件

native todoの npm-spec → npm-red → npm-implementation → npm-validation →
npm-delivery に依存と進捗を記録する。実assertion Redと同一test Greenを保存し、
共通installer変更のため既存Node回帰を一度まとめて実行する。
pack/install/local npxの実出力、入力hash/command/env、前後current snapshot、
配布tgzと開発再現source subsetの全entry hash、report/receiptをsession filesへ保存する。
旧証跡は削除せず、今回入力でstaleとなる旧currentを再利用成功としない。
完了はcoauthored local commitとclean/identity、coordinator通知まで。
