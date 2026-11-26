# 3言語の新規開発デモ

機能の唯一の正本は [discount](../.sdd/specs/discount.md)。目的・範囲・仮定・設計・AI承認・安定REQと各言語テストの対応はそこに集約する。条件をこの文書で再定義しない。

| 言語 | 実装・テストへの入口 | 正本のテストID |
|---|---|---|
| TypeScript/Node.js | [discount.ts](typescript/discount.ts)、[discount.test.mjs](typescript/discount.test.mjs) | TEST-DISCOUNT-TS-001 |
| Python | [discount.py](python/discount.py)、[test_discount.py](python/test_discount.py) | TEST-DISCOUNT-PY-001 |
| Rust | [src/lib.rs](rust/src/lib.rs) | TEST-DISCOUNT-RS-001 |

実際の Red/Green と再現コマンドは [実行記録](../docs/verification.md)、前提ツールと全体の手順は [README](../README.md#検証の再現) を参照する。正本は元の実行後の補完であり、現在の成功テストを新たな Red として扱わない。
