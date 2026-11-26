# GitHub Actionsによるnpm公開準備 (Issue23 / item19 revision4)

## 目的・権限

所有者item17 e312がnpm公開をGitHub Actionsへ限定し、e316がEnvironment
`npm-publish` のSecret `NPM_TOKEN`を指定した。revision3のOIDC優先を置換する。
今回許可はローカルworkflow/手順の準備だけ。push/tag/PR/release/Actions dispatch/
npm publish、Secret/Environment/npm認証設定の変更は行わない。
開始入力は568d998e074880a54178d663acb4d4beb3c92c9e。
Issue22のMITとIssue24の安全initは維持し、Issue23全体の完了/Closeは主張しない。

## 受入

| REQ | 観測可能な条件 | TEST / 検証 |
|---|---|---|
| REQ-PUB-01 | workflow_dispatchだけが開始条件。対象versionと40桁commitを必須入力とし、checkout HEADとpackage versionの一致を公開前に確認する。単一GitHub-hosted Linux job、contents:readだけ、公式Actionの確定SHA固定 | workflow静的検査、公式資料 |
| REQ-PUB-02 | jobのenvironmentはnpm-publish。Secret参照は最後の公開stepのNODE_AUTH_TOKENだけ。空なら値を表示せず非zero。OIDC/id-token、token自動fallback、秘密付きenv全体出力、ローカルtoken利用なし | workflow静的検査 |
| REQ-PUB-03 | 既存Node回帰とnpm packを実施し、実tarballのversion/allowlist/全file内容/各SkillのMIT表示を検査する。その同一tgzをhash再確認後に公開する。再packしない | TEST-PUB-ARCHIVE、ローカル実pack/検査 |
| REQ-PUB-04 | private:true仮gateは公開可能なmanifestと矛盾するため除去し、手動開始・厳密な入力・Environmentの外部運用を公開境界とする。除去自体は公開承認/公開実行ではない | manifest/README/workflow review |
| REQ-PUB-05 | 初回登録も同じActions経路。名前/所有権/期限/権限/2FA等は外部前提で、設定済み申告やHTTP404を認証成功/未設定へ読み替えない。公式資料と未実証を明示する | README、report/receipt |

## 最小設計（AI承認）

新runner/サービス/依存は不要。小さいread-only pack verifierと既存node:testを使う。
単一jobの順序はcheckout → Node24/npm11確認 → commit/version確認 → 既存tests →
pack → 同一tgzのallowlist/内容/license検査 → hash再照合 → publish。
runtime依存がないためnpm ci/installは不要で、package-manager-cacheは無効とする。
publishは標準setup-node registry設定と所有者指定tokenを使い、--ignore-scriptsを付ける。
id-token権限は与えず、provenanceは生成しない。この方式をOIDC/provenance実証とはしない。
Actionは公式の現在tagから確認したcommitへ固定する。GitHub-hosted runner以外は未検証。

packageの公開先identityはmusubix7 / nahisaho/musubix7 / npmjs registryに明示する。
初回0.1.0はローカル候補のままで、提供形態/対象版/実公開は所有者の別判断。
Environment保護は外部設定であり、名前を記しただけでrequired reviewerが有効とは主張しない。
公式npm文書は2027年1月にtoken direct publish廃止予定としているため、実公開時点に再確認する。
期限/権限不足やstage-only tokenでは失敗し、別方式へ自動変更しない。

## 計画・完了条件

native todoのpublish-spec → publish-red → publish-implementation → publish-validation →
publish-deliveryで新しい変更として追跡する。実archive破損/余剰/欠落を拒否するassertion
Red→同一test Green、影響する既存Node回帰とpack/init、workflowの必要な静的確認を行う。
command/env/入力hash、旧current/納品保全、source subset/実tgzの全entry hash、
Issues22/24とIssue23の方式/実装/外部前提を分けたreport/receipt、coauthored local commit、
最終cleanを保存する。実Actions/registry公開/Secret動作/全OSは未実施として残す。

## 変更 PUB-SOURCE-01（Issue23 / item20、2026-11-27、AI承認）

所有者e335がmain/push/v0.1.0/Actions公開、e347がworkflow登録更新を承認した。
上記のローカル準備限定は当時の記録として維持する。既存v0.1.0 tagのsource
`43d76b8ba487d2986e3273296ee7d2c8ac867405`は移動せず、main上のworkflow定義だけを更新する。

| REQ | 観測可能な条件 | TEST |
|---|---|---|
| REQ-PUB-06 | workflow定義SHAと公開source入力SHAを分離する。checkoutは入力commitを明示し、40桁形式・実HEAD一致・workflow定義SHAの祖先であることを公開前に検査する。不一致/非祖先は非zero | TEST-PUB-SOURCE |

最小設計（AI承認）: checkoutの`ref`を既存commit入力へ向け、`fetch-depth: 0`で
workflow定義の履歴を含めて祖先照合する。checkout直後の小さいshell stepで境界を検査する。
履歴取得はCI公開境界だけで、製品Skillの通常gateを変更しない。
tag移動やpackage変更より、既存sourceを明示checkoutする方が版の同一性を保てる。
新trigger/job/matrix、認証変更、runtime/package/README変更は不要。
既存REQ-PUB-01のHEAD一致と他のversion/archive/token gateは保つ。

検証は実Git履歴を使う焦点testのassertion Red→Green、Actions構文とshell構文。
既存suite/pack成功はsource不変で再利用し、実Actions inventoryのid/path/stateを
登録受入とする。登録未完/公開未完は別に残し、旧Doneを上書きしない。

## 変更 PUB-RELEASE-011（Issue23 / item20、AI承認）

所有者e385「v0.1.1で公開する」により、正しい製品manifestを0.1.1へ上げ、
既存手動Actionsで新版source/tag/Release/npmを対応させる。
先行npm0.1.0は旧branchの8ファイル版であり、受入source43d76b8の20ファイル版とは異なる。
既存npm版/tag/draftを変更・削除せず、新しい版を使うのが最小の互換性維持策である。
安定REQ-PUB-01〜06、bin/API/Skill/host/MIT/init安全性は変更しない。
version/README/直接依存正本だけを更新し、新機能・自動移行は追加しない。
焦点は既存npm-init/skills tests、実0.1.1 packの全entry guard、実Actions必須gate。
公開済みなら再publishせず内容確認、未完runは正確なID/URLで引き継ぐ。

## 変更 PUB-PREPARE-012（Issue23 / item20、AI承認）

所有者e414によりnpm公開は所有者手動へ移管し、e445が正しいmainからの0.1.2準備を承認した。
既存0.1.0/0.1.1は旧8ファイル版として公開済みのため上書きしない。
version・英日READMEの現状注意・直接依存正本だけを更新し、既存21-entry契約と
CLI/両Skill/MIT/安全init/runtime依存なしを維持する。推奨latest commandは変えない。
履歴と既存REQ-PUB-01〜06は保全するが、今回はActionsを開始しない。

最小設計（AI承認）: 最終sourceから単一tgzを作り、既存文書/配布契約testと
全entry/bytes/MIT guardで確認後、そのtgzだけを隔離targetへ導入してlocal bin/init/no-opを確認する。
同tgzとchecksumを所有者へ渡し、旧cwdの暗黙publishでなくarchiveを直接指定してもらう。
OTP/認証は所有者の端末だけで扱う。新version/tagは0.1.2だけ、旧tag/draftは不変。
通常push/annotated tagとdraft準備までとし、npm公開・registry確認・GitHub Release公開は別段階。
