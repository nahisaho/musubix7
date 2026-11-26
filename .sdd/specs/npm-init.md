# npm Skill init (Issue24 / item19)

## 目的・境界

所有者指定は対象rootで順次 `npm install musubix7 && npx musubix init`。
今回の受入はローカルtarballからの導入まで。#22はrevision2で所有者のMIT決定を反映する。#23の公開前手順、
registry名の権利確認、publish/push/PR/merge/main/tag/releaseは別gate。
根拠はIssue24と今回dispatch、開始入力はea28332ee4d1d996cb88058d14d4d4958f0afc8a。
Linux / Node.js 24で検証し、Node.js 22以上を前提とする。他OS/host実sessionは未検証。

## 観測可能な受入

v0.1.3変更（Issue #25、AI承認）: REQ-NPM-02/05/07の対象Skillを
`technical-writing`を含む3つへ拡張する。新Skillの要件・変更単位と検証は
[technical-writing](technical-writing.md)を正本とし、以下の0.1.2時点の完了記録は保持する。
全target先行検査、baseline形式、単一Skill APIのdefault、安全境界は不変。

| REQ | 条件・例と反例 | TEST / 検証 |
|---|---|---|
| REQ-NPM-01 | musubix7のbin musubix（訂正版0.1.2候補）。runtime依存と自動配置lifecycleなし。未知command/optionは非zero・無書込 | TEST-NPM-CWD / TEST-NPM-ARGS、pack実検証 |
| REQ-NPM-02 | initの対象は呼出cwd。sdd-tddとexisting-code-requirementsを.github/skillsと.claude/skillsへcopyする。別project/配布source/既存文書・他Skill・code/configを変更しない | TEST-NPM-CWD、隔離tarball実検証 |
| REQ-NPM-03 | 初回は明示initで新規作成、同一再実行はmetadata/ファイルの書込なし。既存installerのdefault、copy/link、採用手順、sdd-tdd baseline形式は互換 | TEST-NPM-CWD、既存TEST-HARD-INSTALL |
| REQ-NPM-04 | 全Skill/hostを先行検査。後方の編集・余剰/欠落・unknown baseline・mode変更・外部/壊れたsymlink・配布sourceとのaliasを検出したら全体を非zero/無書込で拒否。unknownを黙って採用しない | TEST-NPM-PROTECT / TEST-NPM-LINKS / TEST-NPM-BASELINE |
| REQ-NPM-05 | files allowlistはbin・両Skill全体・README/package/LICENSEのみ。Skill相対参照/helper importを配布後に解決できる。開発証跡/.sdd/DB/raw session/node_modules/他アプリは配布しない | pack entry照合、tarball install/local npx、全entry SHA256 |
| REQ-NPM-06 | initはSkill配置と既存形式の導入metadataのみ。git起動/依存install/shell/Skill実行/共有設定/認証変更なし | CLI読取レビューとfixture保全assertion |
| REQ-NPM-07 | rootと両Skillに同一MIT LICENSE。両hostへcopyしたSkill単独でも全文・著作権表示を読める。対象projectのLICENSEは変更しない。導入LICENSEの編集/欠落も既存baseline保護の対象 | TEST-NPM-CWD / TEST-NPM-BASELINE、pack/local init実検証 |
| REQ-LIC-01 | 所有者e303のMIT選択をroot LICENSE・README・packageへ整合。表記は2026 nahisaho。本体code/Skill/文書/例に適用し、依存/第三者物を再licenseしない | README/標準本文/既存TypeScript依存条件の静的確認 |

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

revision1の公開初回版0.1.0、private:true、UNLICENSEDは未決時の一時設定だった。
revision2では所有者item17 e303「ライセンスはMITライセンスにします。」に従いMITへ変更する。
private:trueはlicenseと独立した公開gateとして維持し、名前の空き/公開権限は未確認。
過去時点の未決報告と旧tgz/commit/reportはそのまま保全する。

### revision2の最小設計（AI承認）

既存権利表記は今回限定読取した本体/Skill/例に未発見。明示指定に従い2026 nahisahoを用いる。
root LICENSEだけではSkill単独配布時に失われるため、同一標準MIT本文を各SkillのLICENSEへ
同梱する。installerへ特別なroot書込やlicense処理を足す案は不要なので採用しない。
既存tree/hash/metadataが通常ファイルとして扱い、既知baselineへの追加更新と編集保護を維持する。
対象project自体のlicenseや依存条件は変更しない。TypeScript 5.9.3のApache-2.0表示等は維持する。
既存手動copyはSkillディレクトリ全体を表示ごとコピーし、コピー/改変/再配布でMIT表示を保持する。
新license管理基盤/依存/全OS検証を追加せず、変更した焦点testと必要なNode/配布物検証を行う。

## 計画・完了条件

native todoの npm-spec → npm-red → npm-implementation → npm-validation →
npm-delivery に依存と進捗を記録する。実assertion Redと同一test Greenを保存し、
共通installer変更のため既存Node回帰を一度まとめて実行する。
pack/install/local npxの実出力、入力hash/command/env、前後current snapshot、
配布tgzと開発再現source subsetの全entry hash、report/receiptをsession filesへ保存する。
旧証跡は削除せず、今回入力でstaleとなる旧currentを再利用成功としない。
完了はcoauthored local commitとclean/identity、coordinator通知まで。

revision2はnative todoのmit-spec → mit-red → mit-implementation → mit-validation →
mit-deliveryで別taskとして記録し、旧Doneを使い回さない。Issues22/24それぞれの実装結果・必須受入・
未実施を新report/receiptへ分け、coordinatorへ最新Task/Dispatchだけで完了通知する。

revision4では所有者指定のActions/token公開準備を
[別機能の正本](npm-publish.md)で定義する。private:true仮gateを除去し、
手動開始/version/commit照合とEnvironment運用へ置換するが、公開は実行/承認されていない。
MIT決定、init保護、旧の未公開/ライセンス未決の履歴は不変。
