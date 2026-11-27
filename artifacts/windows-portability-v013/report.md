# v0.1.3 Windows portability correction receipt - Issues #26 / #27

**Corrections and Linux regression complete; native Windows acceptance incomplete.**
Owner item20 e486 adds these issues to the unpublished 0.1.3 candidate.
Base is `40d30445c1e3b909c3dce80ee9d3f9e20592dd73`, not public main.
Branch: `nahisaho/windows-portability-v013`; the commit containing this receipt
is the updated candidate, including the existing technical-writing/GiNZA Skill.
Canonical change unit: `.sdd/specs/npm-publish.md`, WIN-PORT-013,
REQ-WIN-01..05. Normal design choices are AI approval, not owner approval.

## Changes and preserved coverage

Only the affected tests, small test helper, package guard and direct records changed.
No shipped Skill/Python/model/requirements/bin/README/license/package bytes changed;
version remains 0.1.3. No new dependency, process framework or test runner was added.

- Skill frontmatter and shared shell/JSON fence extraction accept LF/CRLF.
  All three current README shell blocks must be present and nonempty before
  bilingual comparison; mixed LF/CRLF documents compare actual commands.
  Wrong/missing frontmatter, missing/empty blocks, invalid JSON and changed
  commands remain rejection cases. The new Skill's frontmatter is included.
- Workflow text is interpreted with LF/CRLF line boundaries before the existing
  checkout/source-script assertions and actual Bash/Git source tests.
  Missing verification/ref, mismatched HEAD, non-SHA and unrelated history still fail.
- The no-subprocess guard uses `pathToFileURL`, with spaces and `#` in its real
  fixture filename. An explicit forbidden spawn proves the guard is active;
  snapshot/record/check still pass under it with an empty PATH.
- npm uses npm's existing `npm_execpath` when available. Direct Windows Node
  invocation discovers the adjacent/PATH npm JavaScript CLI and executes it
  through Node with an argument array, never `shell:true`. POSIX direct invocation
  retains `spawnSync('npm', args)`. Launch errors are thrown, including actual
  ENOENT from a nonexistent cwd, rather than mistaken for an exit status.
- Copy and link installer checks are separate subtests. Actual file/directory
  symlink probes run inside each fixture; only EPERM/EACCES/ENOSYS/ENOTSUP/
  EOPNOTSUPP during link creation can skip that specific scope with a reason.
  Unexpected errors propagate. No platform-wide skip or privilege/config change.
  Directory fixtures explicitly use `dir`, including broken targets.
  Unknown-baseline/adopt, unsafe directory links and source file links retain
  assertions; file-only capability absence does not skip directory tests.
- Archive listing handling removes only LF/CRLF delimiters and at most one final
  empty terminator, not filename whitespace or archive/source content.
  Exact metadata/member sets, source bytes, MIT and version checks are unchanged.
  Extra blank/duplicate/extra/missing entries and trailing-space/internal-CR
  filename mismatches are rejected. Real altered archives still fail.

## Executed on Linux

Environment: Linux, Node 24.22.1, npm 11.19.1. Logs/artifacts named below are
in the worker session `files/` directory, not shipped in npm.

1. Before implementation, the five selected CRLF/nonempty/listing assertions
   failed. The first run exposed an incorrectly targeted workflow mutation;
   corrected that fixture before counting the definitive Red.
   `windows-red-corrected.log`: **0 pass, 5 assertion failures**, including
   the real CRLF workflow extraction, interior listing CR, missing frontmatter,
   zero shell blocks and zero JSON examples.
2. The same command became **5 pass, 0 fail, 0 skip** (`windows-green.log`):
   `node --test --test-name-pattern 'frontmatter accepts|bilingual command extraction|JSON handoff fences|workflow source extraction|archive listing accepts' tests/skills.test.mjs tests/publish.test.mjs`.
3. `node --test tests/skills.test.mjs tests/npm-init.test.mjs tests/publish.test.mjs`:
   **48 pass, 0 fail, 0 skip** (`windows-linux-affected.log`).
   Includes actual copy/link updates, unknown/adopt/edit/alias/metadata protections,
   all three Skills/both destinations/no-op, source commit gating, actual npm pack,
   and version/content/extra/missing/missing-translation archive rejection.
   The EPERM-versus-EIO capability regression uses explicitly synthetic errors;
   it is not native Windows evidence. Actual Linux symlink scopes all executed.
4. `node --test --test-name-pattern subprocess tests/evidence.test.mjs`:
   **1 pass, 0 fail, 0 skip** (`windows-linux-no-subprocess.log`).
   Unrelated evidence-helper tests were not repeated.
5. Actual isolated-cache `npm pack --offline --ignore-scripts --json`, then
   `verify-windows-package.mjs`: **27 exact entries**, complete archive/metadata
   allowlists, all source/archive bytes and root/all three Skill MIT checks pass.
   `windows-package/validation.json` includes every file's size and both SHA-256s.
   Archive SHA-256:
   `1f9b6a57b5b1eed681877d6d3070af9c188f3f9ecb9e931671bbd3da2e35d461`.

The archive hash equals the original 40d3044 receipt because this correction
does not change npm-shipped bytes; it corrects development checks/guard only.
The prior real GiNZA/model/standalone-helper and offline package-install/init
evidence in `artifacts/technical-writing-v013/report.md` is reused for those
unchanged inputs, not represented as a new execution. No new NLP install or
real-model analysis was performed. Existing technical-writing unit tests already
exercise original CRLF offsets; they were inspected, not changed or rerun.

## Remaining acceptance and safe handoff

No native Windows machine or saved remote environment is available in this task.
REQ-WIN-05 and the native checkboxes of Issues #26/#27 remain **unperformed**:
native Windows npm-CLI discovery/launch, Windows file-URL import, affected tests
under a real CRLF checkout, actual tar.exe archive acceptance and malformed/
mismatched archive rejection. Linux text fixtures are not a native execution.

If native symlink privileges/filesystem capability are unavailable, seven link
scopes can be individually unexecuted: installer link update, unknown/adopt/unsafe
directory links, source file links, and npm-init external/broken/source-alias/
metadata subtests. Copy and the independent tests must still run. Record their
actual reasons/counts, not a successful link-safety claim; do not elevate privileges.
Bash/Git/native tar are explicit publication-test prerequisites. The unchanged
optional Python helper suite additionally needs a working `python3`; the focused
native acceptance commands do not execute that suite or install GiNZA.

Session attachments provide a single minimal Git bundle above public base
`2de4d5f7b20b30b505ecf53ea7e0f4cf7eecf7bc`, its checksum and
`native-windows-acceptance.md` for a new unused native clone. The bundle contains
40d3044 plus this correction, not the full repository history; no unpublished
remote branch must be fetched. Exact final SHA, bundle hash/size, clean status
and paths are in session `windows-delivery-receipt.json`.

No push, main/release merge, tag, Release, Actions dispatch, npm publication,
old-publication modification or shared Git/host/security setting change occurred.
Issue #15 remains the broader OS/host tracker; #26/#27 and their item stay open.
Coordinator owns integration, native acceptance and closure.
