# Feature: shipping (sole canonical spec)

## Purpose
Provide `shippingFee(total)` from the Node.js ESM module `shipping.mjs`.

## Requirements
- **REQ-SHIP-01**: For a valid finite nonnegative number `total`, `shippingFee(total)` returns `0` when `total >= 100`, otherwise returns `5`.

## Acceptance examples (REQ-SHIP-01)
| input | expected |
|---|---|
| 99 | 5 |
| 100 | 0 |

## Counterexamples (must NOT hold)
- `shippingFee(99) === 0` (just-below threshold is not free)
- `shippingFee(100) === 5` (threshold is inclusive; 100 is free)

## Exclusions (out of scope)
- Invalid input handling: negative numbers, NaN, Infinity, non-number types, strings. Behavior is unspecified.
- Currency, rounding, tax, and locale.

## Assumptions
- Inputs are plain JS numbers already validated by the caller.

## Design (tiny)
- File `shipping.mjs`, named export `shippingFee(total)`; single comparison `total >= 100 ? 0 : 5`. No dependencies, no package.json required (`.mjs` = ESM).

## Compatibility
- New module; no existing API, stored data, DB schema, users, or configuration affected. No migration/rollback needed.

## Test mapping
| REQ | TEST | file | runner |
|---|---|---|---|
| REQ-SHIP-01 | TEST-SHIP-BASE | shipping.test.mjs | `node --test shipping.test.mjs` |

## Approval
- AI承認 (AI approval) by Claude on 2026-11-26. This is NOT human approval; no human approval was requested or recorded.
