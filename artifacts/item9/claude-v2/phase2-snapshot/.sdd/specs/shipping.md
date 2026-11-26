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
| REQ-SHIP-02 | TEST-SHIP-EXPRESS | shipping.test.mjs | `node --test shipping.test.mjs` |

## Approval
- AI承認 (AI approval) by Claude on 2026-11-26. This is NOT human approval; no human approval was requested or recorded.

---

## Change shipping-express (continuation, 2026-11-26)

### Requirement (new, stable ID)
- **REQ-SHIP-02**: For a valid finite nonnegative number `total`, `expressShippingFee(total)` returns `shippingFee(total) + 2`.

### Acceptance examples (REQ-SHIP-02)
| input | expected |
|---|---|
| 99 | 7 |
| 100 | 2 |

### Counterexamples (must NOT hold)
- `expressShippingFee(100) === 0` (express is never free; surcharge applies above threshold)
- `expressShippingFee(99) === 5` (surcharge is not omitted below threshold)

### Exclusions
- Same as REQ-SHIP-01 (invalid input handling, currency/rounding/tax/locale). No configurable surcharge.

### Design (tiny)
- Add named export `expressShippingFee(total)` in `shipping.mjs`, implemented as `shippingFee(total) + 2` (reuses REQ-SHIP-01 logic so the threshold has one source).

### Impact / non-impact
- REQ-SHIP-01: unchanged (text, examples, ID). `shippingFee` behavior and signature unchanged; TEST-SHIP-BASE tests kept verbatim and must stay Green as regression.
- `.sdd/done-initial.md`: unchanged (byte-preserved; SHA256 recorded before/after). Phase1 evidence/failure history preserved.
- API: additive only (new export); existing import `{ shippingFee }` unaffected.
- Data/DB/config/dependencies: none exist or are changed; no package.json added.
- Migration/rollback: not needed (rollback = remove the new export and its test).

### Approval
- AI承認 (AI approval) by Claude on 2026-11-26 for REQ-SHIP-02 and this design. Not human approval.
