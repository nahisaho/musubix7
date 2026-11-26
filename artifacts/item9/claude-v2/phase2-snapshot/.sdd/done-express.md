# Done (change shipping-express): shipping

- Change id: `shipping-express`. Spec: `.sdd/specs/shipping.md` (section "Change shipping-express") — REQ-SHIP-02 → TEST-SHIP-EXPRESS. Spec updated before tests/code. AI承認 (AI approval), not human approval.
- Implementation: added `expressShippingFee(total)` = `shippingFee(total) + 2` in `shipping.mjs`. `shippingFee` unchanged.
- Test file SHA256 (unchanged Red→Green): `efd8c6edd1882df5399675e4d16fe9a87162765a96f502017082b09a61051d0d` (`evidence/phase2-test.sha256`, `sha256sum -c` OK after Green). Original TEST-SHIP-BASE tests preserved; import line extended to also import `expressShippingFee`.
- `.sdd/done-initial.md` SHA256 before = after = `f260d7d7e3d0f5e0ca3853e5169e0ef022d1581c6223f87aaf8383ca8cfb0c03` (`evidence/done-initial.before.sha256`, `evidence/done-initial.after.sha256`). Phase1 evidence file hashes also unchanged.

## Observed results (node v24.22.1)
| phase | command | exit | result |
|---|---|---|---|
| Red (stub returns 0) | `node --test shipping.test.mjs` | 1 | tests 3, pass 2 (both TEST-SHIP-BASE), fail 1, skipped 0. AssertionError strictEqual `0 !== 7` for `expressShippingFee(99)` at shipping.test.mjs:18:10 — real assertion failure, export resolved. Log: `evidence/phase2-red.log` |
| Green (minimal fix) | `node --test shipping.test.mjs` | 0 | tests 3, pass 3, fail 0, skipped 0. Log: `evidence/phase2-green.log` |
| Syntax | `node --check shipping.mjs`; `node --check shipping.test.mjs` | 0; 0 | OK |

Refactor: none.

## Impact / compatibility
- REQ-SHIP-01, its examples, and done-initial: unchanged. Existing API `shippingFee` unchanged (regression tests passed).
- API change is additive (new export). No data, DB, config, or dependency changes. No migration/rollback needed.

## Limitations
- No lint/format/typecheck configured; not run. No independent review (low risk; self-review only).
- Native TodoWrite/Task tools not available in this session; change id and stages recorded in `.sdd/handoff-shipping.md`.
- Exit codes taken from the Bash tool's reported status and written to `evidence/phase2-*.exit` manually.
- Invalid inputs remain out of scope and untested.
