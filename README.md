# musubix7

**Agent Skills for AI coding with Spec-Driven Development (SDD) and Test-Driven Development (TDD).**
Works with GitHub Copilot CLI and Claude Code. Choose either host.

English | [日本語](README-ja.md)

musubix7 is a **process harness** connecting requirements, specifications, planning,
tests, and completion checks. It is not a model or an agent runtime. Your host CLI
performs the coding, test execution, planning, and approval operations.
**You only need one of the two hosts.**

## Choose a Skill

| Skill | When to use it |
|---|---|
| [`sdd-tdd`](.github/skills/sdd-tdd/SKILL.md) | Development from scratch, or change-unit SDD/TDD for a project previously completed with musubix7, with specifications, tests, and Done records. Explicit targets are TypeScript/Node.js, Python, and Rust. |
| [`existing-code-requirements`](.github/skills/existing-code-requirements/SKILL.md) | Bounded reading of existing code to produce an evidence-backed requirements draft. Read-only investigation and documentation are the default: do not modify target source/test/config. |

ECR is not an automatic preprocessing step for new development. A draft alone
does not satisfy the completed-project gate for `sdd-tdd`. Parts of the process
are language-independent, but this does not promise support or verification for
other languages. Skills and helpers are not a security boundary guaranteeing
agent judgment or execution. Label ordinary AI decisions as "AI approval", not
human approval; unresolved intent or required high-risk consent remains a blocker.

## Install

### Prerequisites

| Purpose | Requirements |
|---|---|
| Host | [Install and authenticate GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/cli-getting-started), or [install Claude Code](https://code.claude.com/docs/en/setup) and [authenticate](https://code.claude.com/docs/en/authentication). Arrange access and authentication separately with your host. |
| Installation CLI below | Node.js **22+**; npm for the npm route, Git for the Git route. Reading Skill instructions alone needs no Node/npm; bundled helpers require Node.js 22+. |
| Your project | Its native language toolchain and test runner. Reproducing the bundled TypeScript example separately requires Node.js **24+** and `npm ci`. |
| Write access | `.github/skills/`, `.claude/skills/`, and `.sdd/` in the target project root. No shared CLI configuration or authentication changes are needed. |

### Install from Git source

Run **from your target project root**, using an unused neighboring directory for
the checkout. The `main` source contains the existing `bin/musubix.mjs`
entrypoint; it does not execute a registry package.

```sh
git clone --branch main --single-branch https://github.com/nahisaho/musubix7.git ../musubix7-skills &&
git -C ../musubix7-skills rev-parse HEAD &&
node ../musubix7-skills/bin/musubix.mjs init
```

If you change the checkout location, update all three paths. Keep the printed
source commit for reference, and run the final command from the target root too.
**These rewritten READMEs are included in the 0.1.2 candidate, not the older tags' artifacts.**

### Install with npm (recommended)

Public metadata checked on 2026-11-27 lists **0.1.1** as `latest`.
Published 0.1.0 and 0.1.1 contain the older eight-file distribution without the
CLI, ECR, or MIT license files; do not use either for this installation.
The corrected **0.1.2** candidate includes both Skills, the CLI, MIT notices,
and both READMEs, and is being prepared for manual publication by the owner.
It is not yet a verified public release. Check
[npm 0.1.2](https://www.npmjs.com/package/musubix7/v/0.1.2) and the
[GitHub Release](https://github.com/nahisaho/musubix7/releases/tag/v0.1.2) separately.

**Do not run this with today's latest. Only after confirming that latest is the
corrected, CLI-ready release**, run from the target project root:

```sh
npm install musubix7@latest && npx musubix init
```

The package is `musubix7`; its executable is `musubix`. `@latest` selects npm's
latest release without a numeric version. `&&` prevents running `npx` if
installation fails. The installed package must provide the local `musubix`
executable; do not run `npx` with a missing executable or fetch an unrelated
namesake package as a substitute.

### Destinations and safe reruns

`musubix init` copies both Skills into the **calling working directory**. There
is no host-selection option.

| Skill | Copilot CLI | Claude Code |
|---|---|---|
| `sdd-tdd` | `.github/skills/sdd-tdd/` | `.claude/skills/sdd-tdd/` |
| `existing-code-requirements` | `.github/skills/existing-code-requirements/` | `.claude/skills/existing-code-requirements/` |

Installation baselines are `.sdd/skill-install.json` and
`.sdd/skill-install-existing-code-requirements.json`. Rerunning with identical
source, identity, destinations, and baselines writes nothing. Existing manual
copies stop as an unknown baseline even if identical; local edits, extra/missing
files, mode changes, and unsafe links are also rejected with a nonzero result.
Preserve the original files and metadata and review the differences. There is
no force option or automatic overwrite. Do not run alongside another writer.
All destinations are preflighted, but the operation is not fully atomic:
mid-write I/O failures report `incomplete: true` without automatically rolling
back files already written.

`init` does not run git operations, install dependencies, execute Skills, or
change shared settings or authentication. For manual single-host installation,
copy each **entire** verified Skill directory to the appropriate location above;
stop and review differences if any file, directory, or link (including a broken
link) already exists. See the [installation helper guide](.github/skills/sdd-tdd/references/helpers.md#安全な導入更新)
for the relative Claude link mode and update preview, review, and apply steps.
That positional installer CLI is **sdd-tdd-only**: do not pass it an ECR source.
Copies do not synchronize automatically; review source versions and edits in
both destinations before updating.

Start `copilot` or `claude` in the target root. In Copilot,
`copilot skill list` can check discovery. In conversation, use `/sdd-tdd`,
`/existing-code-requirements`, or natural language explicitly naming the Skill,
and confirm that its `SKILL.md` was read. Placement or discovery alone is not a
successful execution of the process.

## Start from scratch

Explicitly request `sdd-tdd` and start with one small feature.

1. Clarify the goal, success conditions, and exclusions; resolve only unknowns that affect decisions.
2. Write the single specification in `.sdd/specs/<feature>.md`, with acceptance criteria, examples/counterexamples, stable REQ IDs, and test mappings.
3. Use the host's planning facilities for dependencies and completion criteria, then run a meaningful failing assertion: **Red**, using the project's native runner.
4. Make **the same test Green** with minimal implementation; refactor and run affected regressions as needed.
5. Reconcile specification, implementation, and tests; collect required checks, evidence, and review before recording Done. Failures, skips, and unperformed checks are not success.

Example request (copy and adapt):

```text
Use sdd-tdd to build a TypeScript discount calculator from scratch in this root.
Amounts are nonnegative integers; discount percentages are integers from 0 to 100.
Round the discounted amount down. Reject out-of-range inputs; exclude UI, databases,
and publishing. Clarify only missing intent, then define the specification and acceptance criteria first.
Use the host's plan, run an actual assertion Red and the same test Green, then the
necessary regressions, evidence, and Done. Distinguish executed, reused, and unperformed checks.
```

Environment, import, or compiler failures and skipped tests are not TDD Red.
See the [workflow](.github/skills/sdd-tdd/references/workflow.md) and
[verification guide](.github/skills/sdd-tdd/references/verification.md).

## Start from existing code, then add a feature

First request `existing-code-requirements` with a **reading scope and output**.
Separate observed facts, inferred intent, unknowns, and requested future state,
with evidence such as paths, symbols, and tests. Preserve existing canonical
documents, IDs, and user edits. Unexecuted tests are not proof of success or
correct business requirements.

```text
Use existing-code-requirements to draft requirements for this root's discount feature.
Start at src/discount.ts. Read only src/discount.ts, tests/discount.test.ts,
the existing .sdd/specs/discount.md, and directly referenced configuration, up to 800 lines total.
Write limited changes to .sdd/specs/discount.md, preserving existing documents, IDs, and edits.
Separate observed facts, inferred intent, unknowns, and requested future state, with evidence.
Identify contradictions and unexecuted tests. Do not change source/test/config.
If more reading is needed, stop and report before expanding the scope.
```

Replace those example paths with your project's paths. After drafting, resolve
intent and contradictions, supply missing requirements and actual tests, **run**
the necessary checks, and identify verification gaps. **Actually establish a
completed baseline with specifications, tests, and Done under musubix7 before**
moving to change-unit SDD/TDD. Fill baseline gaps first or explicitly leave the
work incomplete; a draft alone does not pass the completed-project gate.
Then, for example:

```text
Verify the completed baseline against its specification, actual tests, and Done,
then use sdd-tdd for change DISCOUNT-002: change the maximum discount percentage to 50.
Preserve the old Done and REQ IDs. Update affected canonical specifications,
acceptance criteria, and the host plan first, then run assertion Red for the new
expectation, the same test Green, necessary regressions and evidence, and this change's Done.
If the completed baseline cannot be confirmed, report what is missing instead of starting the feature.
```

**Refactoring requires a separate explicit instruction.** Define the allowed
scope and behavior to preserve, establish an actual Green baseline, make the
bounded change, then rerun the same tests and necessary regressions:
**Green to Green**. Do not modify the affected code if that baseline fails, is
missing, skipped, or cannot run. This is separate from feature TDD Red to Green;
do not manufacture Red or adjust expectations merely to make tests pass.

## Support and evidence levels

The request snippets above are **instructional examples**, not newly executed
demonstrations. Documented support, placement checks, manual application, and
native host sessions are different evidence levels.

| Level | Scope and limitations |
|---|---|
| Supported hosts | Copilot CLI and Claude Code use the same Skill instructions. Available operations and permissions depend on the host version and settings. |
| Observed installation | Earlier local-tarball installation was checked on Linux / Node.js 24, not every OS or the Node.js 22 minimum. |
| Historical SDD/TDD sessions | Linux Copilot and Claude Code records cover discovery/loading and actual assertion Red to the same test Green for new and continued development. This is not a fresh verification of every latest native trigger. |
| Observed ECR | Explicit reading and manual application through Copilot ACP covered documentation, explicitly requested refactoring, and stopping on a failed baseline. Latest native automatic triggers, Claude execution, and all-OS execution remain unverified. |
| Future verification | macOS/native Windows remain pending in [existing tracker #15](https://github.com/nahisaho/musubix7/issues/15). Dedicated WSL execution is also unverified; these are not added as mandatory gates for this change. |

Historical evidence and detailed limits:
[SDD/TDD host sessions](https://github.com/nahisaho/musubix7/blob/724998279e5221b2a9f7bccb63caec511809bfa5/artifacts/item9/host-check.md),
[ECR report](https://github.com/nahisaho/musubix7/blob/724998279e5221b2a9f7bccb63caec511809bfa5/artifacts/item17-refactor/report.md),
and [three-language examples](https://github.com/nahisaho/musubix7/blob/724998279e5221b2a9f7bccb63caec511809bfa5/examples/README.md).
These link to pinned Git source because they are not shipped in npm.
The [host reference](.github/skills/sdd-tdd/references/hosts.md) predates the later
Linux Claude session when it says Claude was not session-tested; use the table
and records above for that later observation. Past success is not current-version success.

## License

musubix7 code, Skills, documentation, and examples are under the
[MIT License](LICENSE), except where otherwise noted. Copy whole Skill
directories including their `LICENSE`, and retain the copyright and permission
notices when copying, modifying, or redistributing. `init` includes the notices
in each Skill; it does not change your project's license. Dependencies and
third-party material remain subject to their own terms.
