# Handoff: shipping (native TodoWrite/Task tools not available in this session)

feature: shipping / spec: .sdd/specs/shipping.md (REQ-SHIP-01, TEST-SHIP-BASE)

| stage | depends on | done when | status |
|---|---|---|---|
| S1 spec | - | spec written + AI承認 | done |
| S2 test+stub, Red | S1 | `node --test shipping.test.mjs` exits non-zero with assertion failure at 99; hash saved | done (exit 1, 0 !== 5) |
| S3 minimal impl, Green | S2 | same command, same test hash, exit 0; node --check both files | done (exit 0, 2/2) |
| S4 done record | S3 | .sdd/done-initial.md + evidence/phase1-summary.json | done |

## Change id: shipping-express (REQ-SHIP-02, TEST-SHIP-EXPRESS)
Scope: shipping.mjs (new export), shipping.test.mjs (append test), spec append. Initial rows above and done-initial.md are not reused/edited.

| stage | depends on | done when | status |
|---|---|---|---|
| E1 spec update + AI承認 | initial Done | REQ-SHIP-02 in sole spec before code/tests | done |
| E2 test+stub, Red | E1 | same command: base tests pass, express assertion fails; test hash saved | done (exit 1, 2 pass/1 fail, 0 !== 7) |
| E3 minimal impl, Green | E2 | same command/same hash exit 0; node --check both | done (exit 0, 3/3) |
| E4 done record | E3 | .sdd/done-express.md + evidence/phase2-summary.json; done-initial hash unchanged | done |
