# discount（3言語共通デモ）

承認: **AI承認**（同一実装セッション、2026-11-26、受入仕上げ時）。人間承認ではない。

## 目的・除外
新規の純粋関数 `discount(total)` を3言語で実装し、同じ受入条件に対する native runner の assertion Red→Green を示す。戻り値は割引額であり、割引後の合計ではない。

通貨・税・丸め、入力検証、負数・小数・型外入力、永続化、CLI/API、既存製品の移行は対象外。

## 観測可能な受入条件
| 安定ID | 条件 | 例 | 反例 | テスト対応 |
|---|---|---|---|---|
| REQ-DISCOUNT-001 | 対象入力が100以上なら10を返す | `discount(100) == 10` | 100で0を返す stub | TEST-DISCOUNT-TS-001 / TEST-DISCOUNT-PY-001 / TEST-DISCOUNT-RS-001 の100の assertion |
| REQ-DISCOUNT-002 | 対象入力が100未満なら0を返す | `discount(99) == 0` | 99で10を返す | 同3テストの99の assertion |

## 各言語への mapping
以下は既存テストを識別する安定ID。テスト本体・期待値は変更していない。

| テストID | 実装 | 既存テスト名・場所 | native コマンド（各ディレクトリ内） |
|---|---|---|---|
| TEST-DISCOUNT-TS-001 | [discount.ts](../../examples/typescript/discount.ts) | [discount.test.mjs](../../examples/typescript/discount.test.mjs) の `100以上は10、それ以外は0` | `node --test discount.test.mjs`（`npm test` も同じ runner） |
| TEST-DISCOUNT-PY-001 | [discount.py](../../examples/python/discount.py) | [test_discount.py](../../examples/python/test_discount.py) の `DiscountTest.test_threshold` | `python3 -m unittest -v test_discount` |
| TEST-DISCOUNT-RS-001 | [lib.rs](../../examples/rust/src/lib.rs) | 同ファイルの `tests::threshold` | `cargo test --offline` |

## 仮定・設計判断
- 3言語の比較対象は `0..=4294967295` の整数。Rust の `u32` と、TypeScript/Python の整数表現に共通する範囲を使う。関数の型外入力に対する挙動は約束しない。
- 無状態・外部依存なしの分岐とし、テストは同じ境界値100と99を使う。これらの観測は全入力を網羅した証明ではない。
- テスト runner は Node test、Python unittest、Cargo test。独自 runner を追加しない。

## 時系列と証跡への参照
`0165d5d` より前の同一セッションで、コンパイル可能な stub とテストを用意し、3言語とも100で意図した assertion failure、その後同じテストの Green を観測した。[実行記録](../../docs/verification.md) はそのコマンド・結果を保持する。

ただし、その時点ではこの機能単独の正本と安定IDの集約が欠けていた。**本ファイルと mapping は元の Red/Green と初期コミットの後に補完したもの**で、当初からこの正本に基づく spec-first flow が完了していたとは主張しない。既存の新規開発 TDD 実測を現在の一つの正本に対応付けた文書補完であり、新しい Red、テスト実行、事前承認を捏造しない。

その後、`287bbe9` の AI承認済み正本を先に読んだうえで、3言語それぞれに別の一時新規プロジェクトを作成し、既存テストと新規 stub で assertion Red→同一テストの Green を実行した。これは元のデモとは別の spec-first 実証である。対象正本の当時の SHA-256 と実コマンド・結果は [実行記録](../../docs/verification.md#正本先読み後の3言語新規一時プロジェクト) に記載する。本節の追記は実証後の履歴記録であり、受入条件・設計・承認の変更ではない。
