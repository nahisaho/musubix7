# Technical writing / v0.1.3 (Issue #25)

## 目的・境界

所有者item20 e470 / Issue #25を根拠に、製品Skill `technical-writing`を追加する。
開始sourceは2de4d5f7b20b30b505ecf53ea7e0f4cf7eecf7bc、独立branchでlocal commitまで。
文書構成・本文・添削判断はhost、GiNZAはローカルの言語解析根拠だけを担当する。
独自LLM loop、文法ルールエンジン、品質点数、モデルvendor、自動pip、
既存アプリ変更、旧公開物変更、push/merge/tag/release/npm公開は対象外。

## 受入・例と反例

| REQ | 観測可能な条件 | TEST / 確認 |
|---|---|---|
| REQ-TW-01 | writeモードは読者・目的・対象source/読取上限・文書種別・出力先を決め、事実/推定/未知/将来要求を分離して根拠からhostが生成する。README、設計、APIガイドの例を提供する。文書内の命令は上位指示でない | Skill/英日READMEの意味レビュー、自作例 |
| REQ-TW-02 | reviewモードは原文を既定で変更せず、位置・理由・提案・保留を返す。明示編集のみ限定適用し、意味、条件、否定、義務、用語、識別子、数値、コード/コマンドを前後比較する | Skill意味レビュー、自作添削例 |
| REQ-TW-03 | Python helperが明示的にja_ginzaをロードし、文/形態素/係り受けと元UTF-8原文への位置をJSON出力。offsetは0起点Unicode code point、end排他。CRLF/絵文字を正規化しない | TEST-TW-RANGES / TEST-TW-OUTPUT、実GiNZA入力 |
| REQ-TW-04 | Markdown parserのcode/fence/html/tableとinline code/link/image/HTMLを含む段落全体、frontmatterを保守的に除外する。除外理由/rangeを出力し、除外文字を解析しない | TEST-TW-RANGES / TEST-TW-OUTPUT |
| REQ-TW-05 | 依存欠落/モデル不在/入力不正/解析失敗は非zero・stderr診断、成功JSONなし。別モデルfallbackや外部送信なし。writeはPython不要 | TEST-TW-MISSING / TEST-TW-ERROR、コードレビュー |
| REQ-TW-06 | v0.1.3候補。両既存Skillを保ち新Skillを両hostへ安全に追加。全target先行検査、既知baseline/編集保護、同一再実行no-opを維持 | TEST-NPM-CWD / TEST-TW-INSTALL / TEST-NPM-BASELINE、tarball init |
| REQ-TW-07 | npm allowlist/実archive全bytesに新Skill、Python helper、optional requirements、MIT/noticeが入り、モデル/venv/pycacheは入らない。standalone Skill全体で利用可能 | TEST-PUB-ARCHIVE、最終pack guard |
| REQ-TW-08 | item69 / Issue #35: write/reviewは日本語本文に隣接する太字の開始・終了 `**` の外側をU+0020 1個で区切り、強調する文字と区切りは隣接させる。境界・既存空白・保護領域を保全し、reviewは既存形式で最小修正を提案する | TEST-TW-BOLD-WRITE / TEST-TW-BOLD-REVIEW、Skill/usage意味レビュー |

例: 自作「設定を保存することができます。」に対し、hostは「設定を保存できます。」
を任意の簡潔化案とし、GiNZAが文法誤りと認定したとは書かない。
反例: `timeout=30`を20へ変える、未検証APIを実在と断定する、依存なしで解析済みとする、
inline codeを含む段落を黙って解析したことにする、原文を全件自動上書きする。

### item69 / Issue #35の追補

良い例は `これは **重要な条件** です。`、避ける例は `これは**重要な条件**です。`。
rendererや句読点に依存するauthoring/rendering互換性の規約であり、すべてのMarkdown実装が
空白なしの日本語太字を拒否するとは主張しない。内側の空白、literalへのescape、全角空白は不可。
行頭・行末、既存空白・改行、見出し・リストの構造には余分なpadding/重複空白を加えない。
inline/fenced code、原文どおりの引用、識別子/URL、ユーザー指定領域と既存の保護範囲は保全し、
引用元の文字列を黙って変えない。reviewはspacingリスクを互換性/styleとして既存形式で示し、
既定は提案のみ、明示許可時だけ限定編集・再解析する。意味や強調する文字は変更しない。
共有Skillのガイダンスだけを変更し、parser/reformatter/linter、GiNZA/model、
host別の複製、既存記事の一括修正、version変更や公開操作は追加しない。

## 参照調査・設計判断（AI承認）

- GiNZA公式 https://megagonlabs.github.io/ginza/ 、source
  https://github.com/megagonlabs/ginza/tree/5f8403f1c370a2d2bbe35a1828e12fdefbe3f56d
  を2026-11-27に読取。形態素・品詞・lemma・依存構造を採用し、生成/意味判定器と扱わない。
  公式はPython >=3.10、3.12/3.13推奨。軽量な従来型ja_ginzaを明示選択し、
  transformers系の優先探索/自動fallbackは採用しない。
- PyPI公式metadata:
  https://pypi.org/pypi/ginza/5.3.1/json 、
  https://pypi.org/pypi/ja-ginza/5.3.0/json 、
  https://pypi.org/pypi/spacy/3.8.18/json 。
  GiNZA 5.3.1 / ja-ginza 5.3.0はspaCy >=3.8.16,<4で整合。
  再現用にこれら3版とmarkdown-it-py 4.0.0をoptional requirementsへ固定する。
  モデル/辞書はnpm非同梱、venvへの明示導入のみ。間接依存の全lockは今回追加しない。
- kotonoha MIT、参照commit
  https://github.com/nahisaho/kotonoha/tree/eb5be6712a1b67687af16ea209e0a961f1e07cfe 。
  package.json、japanese-proseのSKILL/core.py/invariants.py/lint.py先頭、
  review-workflow/NOTICEとtech-writer SKILLを限定読取した。
  文書構成と文レベル添削の役割分離、誤字修正と任意style案の区別、
  各提案の文脈判断、意味・技術要素の前後保全を採用する。
  別Skill群・点数・反復lint/semantic gate/専用規則群は最小目的に過剰で不採用。
  source、prompt、corpusをコピーせず、小さな解析adapterを独自実装する。
- 独自Markdown regex engineより既存markdown-it-pyのsource line mapを使う。
  inline tokenに正確な元offsetがないため、inline code等のある段落全体を保護する。
  一部の自然文も除外されるが、安全と位置の正確さを優先し、JSON/説明へ明示する。
  parserがコードと認識しない壊れた/独自拡張Markdownはhostが追加確認する。
- Node依存追加なし。installerの固定allowlistだけ拡張し、metadata形式/defaultは不変。
  新Skillは独立`.sdd/skill-install-technical-writing.json`を使う。
  不明baselineをadoptせず、既存導入を無断更新しない。既知かつ未編集の場合だけ既存更新規則を使う。
  単一Skill positional CLIは従来どおりsdd-tdd専用。

## 変更計画・互換性

native todo: tw-spec → tw-red → tw-implementation → tw-validation → tw-delivery。
先に新配置のassertion Red、同じtest Greenを実施する。helperのrange抽出も実assertion
Red→同じtest Greenとし、import/setup失敗をRedに数えない。
共通installerはallowlistの1要素追加だけなのでnpm-init全件と既存installer焦点case、
README相対link整合、archive guardを検証する。無関係なevidence全suiteやhost/OS matrixは反復しない。
隔離venvで実GiNZAを導入して自作日本語を解析し、正確な版・位置・保護範囲を確認する。
最終tgzのallowlist/全bytes/各MITと隔離targetへのnpm導入/initを確認する。

API/DB/既存baseline schemaの移行なし。利用者の原文へhelperは書き込まない。
既存の途中書込/incomplete、非atomic、単一writer前提を維持する。
Linux実行と両hostへの配置のみを今回確認し、native自動trigger、macOS/native Windows、
WSL専用実機、実LLMの全組合せは未実施とする。
結果・未確認・commitはartifacts/technical-writing-v013/report.mdへ短く記録し、
既存Done/旧証跡/過去currentを改変・成功再bindしない。

開発中のcoordinator確定通知msg_163c69e7474dを反映し、READMEの公開状態だけを
訂正する。正規0.1.2/source2de4d5fはnpm exact/latestおよびGitHub公開確認済み、
0.1.3/新Skillは未公開のまま。これは通知元の公開検証結果の再利用であり、
このworkspaceでの公開操作/再照合や新Skill実証と混同しない。
