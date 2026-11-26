# Handoff: shipping (native TodoWrite/Task tools not available in this session)

feature: shipping / spec: .sdd/specs/shipping.md (REQ-SHIP-01, TEST-SHIP-BASE)

| stage | depends on | done when | status |
|---|---|---|---|
| S1 spec | - | spec written + AI承認 | done |
| S2 test+stub, Red | S1 | `node --test shipping.test.mjs` exits non-zero with assertion failure at 99; hash saved | done (exit 1, 0 !== 5) |
| S3 minimal impl, Green | S2 | same command, same test hash, exit 0; node --check both files | done (exit 0, 2/2) |
| S4 done record | S3 | .sdd/done-initial.md + evidence/phase1-summary.json | done |
