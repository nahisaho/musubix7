# Done (initial): shipping

- Spec: `.sdd/specs/shipping.md` — REQ-SHIP-01 → TEST-SHIP-BASE (`shipping.test.mjs`). Written before code/tests. AI承認 (AI approval), not human approval.
- Implementation: `shipping.mjs` exports `shippingFee(total)` = `total >= 100 ? 0 : 5`.
- Test file SHA256 (unchanged Red→Green): `02d40215b54fff91e7cc6ee89fd2800eea2faff29cbf84ef4fea70d093b05eaa` (`evidence/phase1-test.sha256`, `sha256sum -c` OK after Green).

## Observed results (node v24.22.1)
| phase | command | exit | result |
|---|---|---|---|
| Red (stub returns 0) | `node --test shipping.test.mjs` | 1 | tests 2, pass 1, fail 1, skipped 0. AssertionError strictEqual `0 !== 5` for `shippingFee(99)` at shipping.test.mjs:8:10 — real assertion failure (not import/setup/compile/skip). Log: `evidence/phase1-red.log` |
| Green (minimal fix) | `node --test shipping.test.mjs` | 0 | tests 2, pass 2, fail 0, skipped 0. Log: `evidence/phase1-green.log` |
| Syntax | `node --check shipping.mjs`; `node --check shipping.test.mjs` | 0; 0 | OK |

Refactor: none needed (one-line implementation).

## Compatibility
New module only; no existing API, stored data, DB, users or config affected. No migration/rollback.

## Not done / limitations
- No lint/format/typecheck configured in project; not run. No independent review (low risk, self-review of diff only).
- Invalid inputs (negative, NaN, Infinity, non-numbers) out of scope and untested.
- Native TodoWrite/Task tools were not available in this session; plan recorded in `.sdd/handoff-shipping.md`.
- Exit codes were observed via the Bash tool's reported status (Red: "Exit code 1"; Green: `&&` chained echo ran) and written to `evidence/phase1-*.exit` manually, because a combined `$?` capture command was blocked by the permission layer.

## Next
Continuation feature to be specified in a later prompt as a new change ID; this record must remain unchanged.
