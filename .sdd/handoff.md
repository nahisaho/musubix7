# 引継ぎ

## item70: v0.1.5公開準備（#36）

- 所有者がmain統合/pushと0.1.5の準備を承認。正本はnpm-publishのPUB-PREPARE-015、
  太字規約はtechnical-writingのREQ-TW-08（#35、`65a97e5`）。旧履歴とowner編集は保全する。
- 0.1.5はUnreleased候補。2026-11-29のpublic registry確認ではlatest 0.1.4、
  exact 0.1.5のmetadataは存在しない。開始時のremote tag不存在を確認後、
  所有者の追加指示「npm公開は手動で行います。タグを作成して」で最終sourceの
  annotated v0.1.5 tag作成・通常pushだけを別途承認。npmは所有者手動、GitHub Releaseは未承認。
- 最終commitの実tgz、全entry/commit bytes/MIT検証、同一archiveのoffline隔離導入、
  両host全Skill配置と再実行無書込、main/source SHAと実行・再利用・未実施の結果は
  Git外のitem70納品receiptへ記録する。今回の文書更新に人工Redや新testは追加しない。
- 不変runtime/GiNZA/nativeの根拠は出典付き再利用であり今回の実行ではない。
  最終archiveとsource一致を確認してからtag作成する。npm/GitHub Release公開や
  自動follow-upは行わず、item70/#36の最終受入・Closeはcoordinatorに委ねる。

## item17 revision3: 明示指示時だけの限定refactor（#18）

- 所有者item17 e282の「指示により、リファクタリングも実行できるようにします。」で範囲確定。下記revision2の保留は当時の状態として維持する。共通部分 `17defc0` の上へ、唯一の正本へREQ-ECR-04を追加・実装前AI承認し、Skill/READMEへ明示opt-inの限定refactor契約だけを追加した。
- 既定文書化は対象source/test/config不変。refactorは事前の許可範囲・不変条件・受入、実Green baseline→同一test Green、失敗/欠落/skip/実行不能/保全判断不能で変更禁止。矛盾解決は別bugfix/feature。既存sdd-tdd条件・全helper/依存/旧Doneは不変。
- Skill追加契約の同一test assertion Red2→Green2、静的回帰12/skip0、現在入力/記録TDD照合。更新Skill明示読取後のACPで合成refactor Green→Green、失敗baseline時のcode/test不変、既定文書化のsource不変と全旧出力保全を実適用。session専用host copy/linkと編集済み/壊れたlinkの拒否も確認。native自動trigger/Claude/全OS実証ではない。
- 詳細 `artifacts/item17-refactor/report.md`、現在結果 `.sdd/verification/item17-refactor/`。旧currentはstaleとして保存。新納品 `item17-r3-delivery/` は限定source/今回fixture・全entry hash/receipt/manifest、旧納品不変。Issue18/item17最終Close/Doneはcoordinatorの受入待ち。push/PR/merge/release/main変更なし。

## item17: 既存コード要件定義Skillの共通部分（#18）

- 正本 `.sdd/specs/existing-code-requirements.md`、変更 `issue18-common-1`、開始点 `43938a67`。所有者item13 e277/coordinator revision2による実装開始は、e271の対象refactor選択への回答ではない。限定読取・根拠分類・文書化だけを独立任意Skillとして追加し、refactor自動実行分岐は保留した。
- 既存sdd-tddの対象条件/本体と全helper/依存/旧Doneは不変。新Skillは編集保護付きの手動copy/link、既存installerはsdd-tdd専用のまま。適用は自動前処理にしない。
- 同一testのassertion Red3→Green3、既存Skill回帰10/skip0、記録TDD/current照合。ACPが新Skillを明示読取し、合成fixtureで矛盾・未実行test・ユーザー編集を保全した根拠付きドラフトを作成、source/test/configの不変を確認。native自動trigger/Claude/全OSの新Skill実証ではない。詳細 `artifacts/item17/report.md`、current `.sdd/verification/item17/`。
- source archive/最終SHA/全entry hash/receiptは外部session filesの `item17-common-delivery/`。この共通部分納品だけでitem17全体完了やIssue18 Closeをしない。残りは対象refactorの所有者回答と最終受入。push/PR/merge/release/main変更なし。

## item14: 任意の Orca 委譲プロファイル（#16）

- 正本 `.sdd/specs/orca-handoff.md` と REQ-ORCA-01〜07、実装前AI承認。基準は item11 製品 `d007b4400c88f1132b0cff04e84e94ea4525e8d5`。旧Doneを保全し、新しい optional reference と共通Skill/READMEの入口だけ追加。helper / manifest schema / 通常Copilot・Claude利用は不変。
- 実装は同じ Copilot CLI ACP worker、別native/Claude/subagentなし。native Fusion High / Autopilot / Allow All は未観測で代用しない。coordinatorの revision 2 もこの範囲を確認。実Orcaの開始・追加指示・turn終了待機・通知による同session再開と受領は `artifacts/item14/orca-observation.json`。
- 焦点は同一testの静的assertion Red→Green。receipt成功/未完受入は既存evidenceを使う隔離**模擬fixture**、installerは両配置の正常導入/編集拒否。これらを実ホスト行動保証としない。最新の回帰・未観測・性能計数は `artifacts/item14/report.md`、現在結果は `.sdd/verification/item14/`。3言語は入力一致の既存currentを再利用し、再実行しない。
- 最終SHA・納品manifest・全entry hash・source archiveは外部 item14-delivery の `delivery.json`。item13はその最終SHAの `.github/skills/sdd-tdd/scripts/install.mjs` で preview→確認→apply、既存導入は編集保護/unknown adoptを守る。item13の実装、既存site/DB/preview、他Issue、push/merge/release/main変更はしない。

## item9（旧Doneとは別）

- **v3最新scope: 今回必須受入完了。** 監督が伝達した実coordinator受信指示21:02/21:05/21:12を正本へ追記。Linux Copilot/Claudeと1/2/3/4/6・統合/保全/納品は受入済。macOS/native Windowsは未検証の将来pendingとして#15 open、WSL専用実機は個別対象外で今回blockerではない。全環境成功とはしない。以下v1/v2のblockedは当時の履歴。
- 21:02以降GitHub新規Issueはmusubix7自身のみ。dogfoodサイト新課題はローカル仕様/task/報告、既存#11/過去履歴保全、#11新規コメントなし。code/Skill/DB/API変更なし、新ホスト実行なし。正本がintegration入力なのでstaleを保存して既存統合commandを現在正本で確認し、入力不変のsite gateは再利用。v1/v2納品を保全しv3別名、worker_doneなし。

- 正本 `.sdd/specs/priority-hardening.md`、AI承認、新native tasks/deps。旧initial-harness/discount/Done/失敗履歴は不変。Issue10（1/2）、12（3）、13（4）、14（6）を先行し、小段階で実装。実装commits a8ae409/d6aa158/dab9259。詳細 `artifacts/item9/report.md`、最終commit/archive SHAは外部item9 delivery manifest。
- 実行済: focused実assertion Red→同一Green、製品最終Node17+TS/Python/Rust各1/skip0、5helper構文/TS型/Cargo check。サイトはIssue11/b4702ffで並び順、最終10tests+type/lint/format/build全成功。旧サイトDB全7表/所有者/旧報告/履歴保全、keep-open preview HTTP200。最新helperを安全adopt/preview/applyで両配置へ導入、context51,372bytes境界を実測。
- **blocked/未完了: 項目5、Issue15（他OSのみ）。** v2で前報の禁止解釈を訂正し、許可済みnative Claude2.1.332/実model claude-opus-5-5の同一sessionでSkill発見/読込・仕様先行・新規/継続Red→同一Greenを実証。旧Done/ログ不変、subagent0。他OS接続先なしで全環境完了に丸めない。詳細artifacts/item9/host-check.mdとclaude-v2/。今回docs/artifactsのみで既存current成功は入力一致により再利用、関連contract bindingだけ更新。v1納品は保全しv2別名。公開/push/merge/release/worker_done送信なし。
- 通常gateのhistory/Git非依存と選択context実bytesを再測定（合成currentの内容read境界だけ）。意味/宣言網羅/実行真正性/security boundaryは保証しない。再開時はcurrentと入力を照合し、macOS/native Windows/WSLの実環境で残受入を行う。

- 正本: `.sdd/specs/initial-harness.md` とデモ一機能の `.sdd/specs/discount.md`、判断は AI承認。デモ正本は元の Red/Green と `0165d5d` より後の文書補完であり、当初から spec-first だったとはしない。
- 決定: 共通本体 `.github/skills/sdd-tdd/`、Claude はリンクまたはコピー。質問・計画・レビュー・セッション/圧縮と fallback は同スキルの `references/hosts.md`。別実装担当なし。
- 未完了・制限: 本受入仕上げの未解決指摘なし。macOS、native Windows、WSL、Claude 実セッションは未実施。Copilot の対話 UI slash 入力、質問フォーム、セッション圧縮の実行も本仕上げでは試していない。
- 前回実行済: native `skill` tool のロード・適用、独立 native `code-review` 一度は高確度の実害指摘なし（current 分離前のレビューであり、変更後を独立レビュー済みとはしない）。過去の失敗と warm 計測は `docs/verification.md` に保持。
- current分離: REQ-INIT-008/009/010 を実装前に AI承認。`.sdd/verification/<feature>/manifest.json` と `current/<check>.json` を直接読み、別の `history/*` は通常 gate で列挙・読込しない。`record` で実行前 incomplete と実行後の結果を記録する。`.pending` 中断 marker は自動解除しない。手順と限界は skill の検証 reference。
- current分離時実行済: 自作Skillをロードし、focused assertion Red 2ケース→Green 8件と構文検査。結合回帰後に監査保存内容のassertionを補強し、最終統合gateはNode10件成功・skip 0、構文検査成功。履歴0 / 2000件（16,384,000bytes）で通常gateはともに7読込・5617bytes。elapsed中央値44.139 / 42.301ms（warm、cold未測定）。測定専用 scratch だけ後始末。別担当・追加レビューなし。
- 再利用: 変更のない3言語の既存実装・テスト・設定・lock に対する成功結果を再利用。旧helperの成功と旧全体gateは履歴であり、current分離後の検証として再利用しない。実行記録の真正性・未宣言入力・同時writer・電源断に対する永続性はhelperでは保証しない。
- 最終実証: `287bbe9` の AI承認済み discount 正本を先に読み、別の一時新規プロジェクト3つでテスト＋新規 stub の assertion Red、同一テストの Green を Linux で実行。正本先読み後の別実証であり、旧デモの正本補完の時系列は変わらない。コマンド・件数・skip・hash は `docs/verification.md`。Refactor 不要、元の実装・全体 gate・計測は再利用。
- Git追加確認: REQ-INIT-011/012 を先にAI承認。helperは元々Gitゼロで実装変更なし。非Git/空PATH/subprocess禁止の新回帰は最初からGreen。strace付きhistory0/2000件はともに7内容読込/5617bytes/Git0、elapsed中央値98.694/95.233ms（前回非traceと別計測）。Git境界は1変更/54変更とも1起動、rename/delete/untracked/空白改行を実証。unknownはagentの範囲拡大・未解決、空は検証PASSでない。専用scratchのみ後始末、他stackや他OSの内部Gitゼロは主張しない。
- 今回の統合確認: `node --test tests/evidence.test.mjs tests/skills.test.mjs` は11件成功・skip 0、構文検査・参照先チェックも成功。helperと3言語成果は `0e47d7e` から未変更を一括照合。3言語の既存成功結果は再利用。分離設定high/fusionを再読、別担当・subagentなし。
- 再開時: Git 差分と正本、必須チェックの範囲、入力・環境を照合し、関連変更や不明な依存があれば検証を広げる。未検証 OS/ホストでの検証は README の手順から実施する。

## item6: 完成後の変更単位（issue #7）

- 正本 REQ-CONT-001〜007 の `cfb38e5` を実装前に AI承認。共通 Skill・workflow・verification・README の変更は `2ce56aa`、開始点は `c29f1eb`。旧要求・Done・失敗履歴は維持し、仕様のない既存プロジェクトの移行は対象外。
- 完成済み Node fixture で機能追加、**合成** bugfix、挙動不変 refactor を別 task として実施。実 assertion Red → 同一テスト Green、正本不変、再開を模した stale 拒否、独立 inventory の出典付き再利用を [実行記録](../docs/verification.md) に記載。
- 独立レビューの指摘は issue #7 に先行記録し、新しい独立機能の正本作成を `3687041` で明確化してから `9e293ad` で手順を修正。同じ担当の差分確認で見つかった既存 REQ 内容の更新可否は issue 追記後に `566a925` で明確化し、最終差分確認で解消・新たな重大指摘なし。両差分確認はファイル変更なし。初回レビュー時のツール自動保存と index refresh の可能性、その後の一時ファイル削除を実行記録に残す。
- 今回の製品検証は Node 11件成功・skip 0 と helper 構文検査成功。TypeScript は local compiler 欠落を確認後、lock に一致する site の既存 compiler を明示 PATH で利用しテスト1件と型検査が成功。Python / Rust は入力・環境を照合して旧成功を再利用、再実行ではない。macOS / native Windows / WSL / Claude 実セッションは未実施。
- 履歴と証跡: `/tmp/musubix7-item6-fixture-proof.tar.gz`、SHA-256 `837571e9e1640c0d67afed0f4c12ac0b2a94c1113b61d76ae715b19c99ef4e7f`。展開後に Git bundle と current gate を確認した。長期保管は利用者側で行う。
