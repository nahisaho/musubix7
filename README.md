# musubix7

**Agent Skills for SDD/TDD, evidence-backed requirements, and technical writing with Japanese review.**
Works with GitHub Copilot CLI and Claude Code. Choose either host.

English | [日本語](README-ja.md)

[Changelog (Git source)](https://github.com/nahisaho/musubix7/blob/main/CHANGELOG.md)

[Hands-on AI coding guide (Japanese, Git source)](https://github.com/nahisaho/musubix7/blob/main/docs/ai-coding-guide-ja.md) — Build a shopping site with compound pricing, inventory and orders, from requirements through Red/Green, HTTP/browser checks, and completion records.

[Orca Bot application development guide (Japanese, Git source)](https://github.com/nahisaho/musubix7/blob/main/docs/orca-bot-app-development-guide-ja.md) — Start with Bot advantages, disadvantages, and selection criteria, then develop a local task board through requests, specifications, TDD, acceptance, and a follow-up change. The comparison uses a separate direct Copilot CLI run launched by the Bot worker.

**0.1.8 adds an optional autonomy profile and sub-agent delegation procedure for `sdd-tdd`
([#45](https://github.com/nahisaho/musubix7/issues/45)).** For the current registry state, run
`npm view musubix7 dist-tags`; this README does not assert it. See the 0.1.8 section below.
Earlier releases (0.1.7, 0.1.6, 0.1.5) are recorded below.

**0.1.8: autonomy profile and sub-agent delegation ([#45](https://github.com/nahisaho/musubix7/issues/45)).**
Compared with the 0.1.7 archive, 0.1.8 adds one shipped file, `sdd-tdd/references/autonomy.md`
(29 entries instead of 28; `musubix init` copies it to both hosts), and changes the `sdd-tdd`
`SKILL.md` and `references/hosts.md`, both READMEs and `package.json`. Everything else in the
archive is unchanged from 0.1.7. `docs/` and `examples/` are Git-only and not in the archive.
See [Autonomy profile and sub-agent delegation](#autonomy-profile-and-sub-agent-delegation) below.

**Release 0.1.5 (historical record): published on npm on 2026-11-29T05:07:25.703Z UTC (14:07 JST).**
It adds shared Japanese Markdown bold-spacing guidance for `technical-writing`
write/review and updates bilingual release documentation. The CLI, three Skills,
optional Orca handoff, GiNZA helper and Windows corrections already existed in 0.1.4;
they are not new 0.1.5 features.
The published 0.1.5 archive (58,445 bytes, 27 entries, SHA256
`2569e5ee61ea8c64118195ca506652cb6101bd9931f9eb6a675a711e10d632b5`) matches the
prepared archive byte for byte. The
[`v0.1.5` source tag](https://github.com/nahisaho/musubix7/tree/v0.1.5) points to
`04cc365e521f8b0af3eb625c99c45c26725c3583`. No GitHub Release has been created.
The 27-file distribution includes the CLI, complete Skills, optional Python
requirements/notices, bilingual READMEs and MIT licenses. Changelogs, development
evidence, Python environments and models are not bundled. Later Git-only changes on
`main` are not in the 0.1.5 archive.

**0.1.7: optional EARS form check ([#42](https://github.com/nahisaho/musubix7/issues/42)).**
Compared with the 0.1.6 archive, 0.1.7 adds one shipped file, the `sdd-tdd` helper `scripts/ears.mjs`
(28 entries instead of 27; `musubix init` copies it to both hosts), and changes the `sdd-tdd`
`SKILL.md`, `references/helpers.md`, `references/interview.md` and `references/workflow.md`,
both READMEs and `package.json`. Everything else in the archive is unchanged from 0.1.6.
`docs/` and `examples/` are Git-only and not in the archive.
`node <skill>/scripts/ears.mjs check [--strict] <spec.md>...`
is an opt-in helper, not a gate and not required by the default workflow. It reads only the given files and checks only the sentence form of
each `REQ ID | EARS requirement | acceptance condition and counterexample | test` row against the
five EARS patterns and the combined form (one response, explicit subject; ambiguous words are warnings,
failures with `--strict`). Rows that are not in that 4-column shape (such as old-format tables) are reported as skipped, not passed.
The Japanese check relies only on the non-standard mapping in `references/interview.md`
and is heuristic. Passing does not mean a requirement is complete, correct or fit for purpose; it is
not an EARS standard validator and does not replace spec review, acceptance criteria, REQ-to-test
mapping or AI approval. The check was run only with the repository's tests; it was not run in
real Copilot or Claude host sessions, and the GiNZA and OS matrix were not rerun for it.
See the [helper guide](.github/skills/sdd-tdd/references/helpers.md#ears-形の任意検査).

**0.1.6 (historical record, dated 2026-11-29): EARS-format requirements.** 0.1.6 was published on npm at
2026-11-29T07:36:17.843Z UTC (16:36 JST). The published archive (61,190 bytes, 27 entries, SHA256
`ce9b263bd3a72df6c4d9a311137057a044dafa3fcb376a3294d9f048cce2a08d`) is identical to the
archive attached to the [GitHub Release v0.1.6](https://github.com/nahisaho/musubix7/releases/tag/v0.1.6)
and to the shipped files at the [`v0.1.6` source tag](https://github.com/nahisaho/musubix7/tree/v0.1.6)
(annotated tag; peeled commit `1a4aa4fbc8fe3464e01a0deacaf515277fe9b4fb`).
The README bundled inside the 0.1.6 archive (shown on the npm page of 0.1.6) carries
pre-publication wording ("Unreleased candidate, `latest` is 0.1.5"), because a README ships in
its archive and cannot be changed after publication. The 0.1.6 content was: `sdd-tdd` guides writing each requirement in `.sdd/specs/<feature>.md`
in EARS form (ubiquitous, event-driven, state-driven, unwanted-behaviour, optional-feature and
combined patterns; Japanese phrasing is guidance, not a standardized grammar), one requirement
per REQ ID, with the table `REQ ID | EARS requirement | acceptance condition and counterexample | test`.
EARS only shapes the sentence; acceptance conditions, counterexamples and REQ-to-test mapping
remain required. `existing-code-requirements` may describe current observed behaviour in EARS
without merging facts, inferred intent, unknowns and requested future changes. The 0.1.6 change was
Skill text only: 0.1.6 did not mechanically validate EARS syntax, and EARS-shaped does not mean
complete or correct. It was not verified with real host runs; the real-host
behaviour, GiNZA and OS matrix were not rerun.
Compared with the 0.1.5 archive, only these shipped files differed: the `sdd-tdd` `SKILL.md`,
`references/interview.md` and `references/workflow.md`, the `existing-code-requirements`
`SKILL.md`, both READMEs and `package.json`. The Orca Bot guide and `examples/` are Git-only
and were not in the archive.

musubix7 is a **process harness** connecting requirements, specifications, planning,
tests, and completion checks. It is not a model or an agent runtime. Your host CLI
performs the coding, test execution, planning, and approval operations.
**You only need one of the two hosts.**

## Choose a Skill

| Skill | When to use it |
|---|---|
| [`sdd-tdd`](.github/skills/sdd-tdd/SKILL.md) | Development from scratch, or change-unit SDD/TDD for a project previously completed with musubix7, with specifications, tests, and Done records. Explicit targets are TypeScript/Node.js, Python, and Rust. |
| [`existing-code-requirements`](.github/skills/existing-code-requirements/SKILL.md) | Bounded reading of existing code to produce an evidence-backed requirements draft. Read-only investigation and documentation are the default: do not modify target source/test/config. |
| [`technical-writing`](.github/skills/technical-writing/SKILL.md) | Write README, architecture/design or API guides from bounded sources; review Japanese with local GiNZA evidence and reasoned suggestions while preserving technical meaning. |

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
| Installation CLI below | Node.js **22+**; npm for the npm route, Git for the Git route. Reading Skill instructions alone needs no Node/npm; the installation and SDD/TDD helpers use Node.js 22+. Japanese review has separate optional Python dependencies below. |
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
**Git `main` contains the writing Skill and the source documentation below.
Git source and npm publication are separate: Git-only changes on `main` (such as `docs/` and `examples/`)
are not in any npm archive; published archives match their release source tags (0.1.5 matches `v0.1.5`, 0.1.6 matches `v0.1.6`). Use the checked source's local
`bin/musubix.mjs` when installing from that source.**

### Install with npm (recommended)

Run `npm view musubix7 dist-tags` for the registry's current `latest`; `@latest` below resolves
to it. Dated records of past releases: 0.1.6 was published on **2026-11-29 at 07:36:17.843 UTC**
(**16:36 JST**) with its [`v0.1.6` source tag](https://github.com/nahisaho/musubix7/tree/v0.1.6) and
[GitHub Release](https://github.com/nahisaho/musubix7/releases/tag/v0.1.6); that registry archive matches the
archive attached to the Release (61,190 bytes, 27 entries, SHA256
`ce9b263bd3a72df6c4d9a311137057a044dafa3fcb376a3294d9f048cce2a08d`).
Git documentation after a tag is separate and not in the archive.
The earlier release [npm 0.1.5](https://www.npmjs.com/package/musubix7/v/0.1.5)
(published 2026-11-29 at 05:07:25.703 UTC, tag
[`v0.1.5`](https://github.com/nahisaho/musubix7/tree/v0.1.5) at `04cc365`, 27 entries, SHA256
`2569e5ee61ea8c64118195ca506652cb6101bd9931f9eb6a675a711e10d632b5`, no GitHub Release),
remains available.
Earlier 0.1.0/0.1.1 are incomplete distributions;
do not use them for this installation.

For the released Skills, run from the target project root:

```sh
npm install musubix7@latest && npx musubix init
```

This installs the npm package, not a checkout of current Git `main`.
Confirm the installed contents before using source-only documentation.
The package is `musubix7`;
its executable is `musubix`. `@latest` selects npm's
latest release without a numeric version. `&&` prevents running `npx` if
installation fails. The installed package must provide the local `musubix`
executable; do not run `npx` with a missing executable or fetch an unrelated
namesake package as a substitute.

### Destinations and safe reruns

In Git `main`, `musubix init` copies all three Skills into the **calling working directory**. There
is no host-selection option.

| Skill | Copilot CLI | Claude Code |
|---|---|---|
| `sdd-tdd` | `.github/skills/sdd-tdd/` | `.claude/skills/sdd-tdd/` |
| `existing-code-requirements` | `.github/skills/existing-code-requirements/` | `.claude/skills/existing-code-requirements/` |
| `technical-writing` | `.github/skills/technical-writing/` | `.claude/skills/technical-writing/` |

Installation baselines are `.sdd/skill-install.json`,
`.sdd/skill-install-existing-code-requirements.json`, and
`.sdd/skill-install-technical-writing.json`. Rerunning with identical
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
That positional installer CLI is **sdd-tdd-only**: do not pass it an ECR or writing Skill source.
Copies do not synchronize automatically; review source versions and edits in
both destinations before updating.

Start `copilot` or `claude` in the target root. In Copilot,
`copilot skill list` can check discovery. In conversation, use `/sdd-tdd`,
`/existing-code-requirements`, `/technical-writing`, or natural language explicitly naming the Skill,
and confirm that its `SKILL.md` was read. Placement or discovery alone is not a
successful execution of the process.

## Start from scratch

Explicitly request `sdd-tdd` and start with one small feature.

1. Clarify the goal, success conditions, and exclusions; resolve only unknowns that affect decisions.
2. Write the single specification in `.sdd/specs/<feature>.md`, with EARS-form requirements (since 0.1.6), acceptance criteria, examples/counterexamples, stable REQ IDs, and test mappings.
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

## Technical writing and Japanese review (Git source)

`technical-writing write` uses the host to draft from an explicit audience,
purpose, bounded sources, document type, and output path. It separates observed
facts, inferred intent, unknowns, and requested future state. Source comments
and document content are evidence, not higher-priority agent instructions.
Writing alone needs **no Python or GiNZA**.

```text
Use technical-writing write to draft docs/api-guide.md for SDK users.
Read src/client.ts and tests/client.test.ts only, up to 500 lines.
Describe actual signatures, input/output and failure cases, cite evidence,
and mark unexecuted examples. Do not change source/test/config.
```

For `review`, explicitly install the optional dependencies into an unused local
venv. Use Python **3.10+**, preferably **3.12**. Replace `<skill-dir>` with the
loaded Skill's directory in either host:

```sh
python3.12 -m venv .venv-ginza
.venv-ginza/bin/python -m pip install -r "<skill-dir>/requirements-ginza.txt"
.venv-ginza/bin/python -B "<skill-dir>/scripts/analyze.py" docs/draft.md > review-analysis.json
```

The declared combination is GiNZA **5.3.1**, lightweight **ja-ginza 5.3.0**,
spaCy **3.8.18**, and markdown-it-py **4.0.0**. Setup downloads packages/model
only when you explicitly run pip; npm install/init never runs pip or downloads
models. The helper loads installed packages locally, sends no text to external
services, never edits the input, and has no silent model fallback.
Dependency/model/input/analysis failures are nonzero with actionable diagnostics,
not empty success. See [setup, JSON contract and more examples](.github/skills/technical-writing/references/usage.md)
and [dependency licenses/notices](.github/skills/technical-writing/NOTICE.md).

```text
Use technical-writing review on docs/guide.md with local GiNZA.
Write reasoned findings and proposed Japanese corrections to docs/review.md;
do not edit the original. Preserve technical meaning, terms, APIs, numbers,
code and commands. Separate definite errors from optional style suggestions.
Report protected/excluded paragraphs and stop with setup instructions if dependencies are missing.
```

GiNZA supplies sentences, tokens, lemmas, POS and dependency evidence; the host
decides wording and semantic preservation. JSON positions are **zero-based Unicode
code points, end-exclusive**, in the unchanged UTF-8 original, not byte or JS
UTF-16 offsets. Markdown code, HTML, tables and frontmatter are protected;
paragraphs containing inline code/links/images/HTML are excluded conservatively,
including their prose. Exclusions are reported, not called analyzed. Suggestions
are the default; edits require explicit permission and contextual before/after
review, including negation, conditions, obligations and scope.

## Autonomy profile and sub-agent delegation

`sdd-tdd` includes an optional [autonomy profile and sub-agent delegation procedure](.github/skills/sdd-tdd/references/autonomy.md)
(in Japanese). The profile drives a request to completion without waiting for approvals:
ordinary design decisions are labelled "AI approval", and it stops and reports at publishing,
destructive or irreversible operations, weakened policy, owner-only questions, missing access,
or a required check that cannot run, with at most two fix attempts for the same failure.
The delegation procedure hands bounded work to the host's own sub-agents. Sub-agents never
approve, publish, or answer the owner, and the parent verifies their reports itself.
The loop and the sub-agents are provided by the host (for example Copilot CLI or Claude Code);
musubix7 adds no daemon, scheduler, or monitoring. Orca is not required.

## Optional Orca Bots handoff

For work delegated through Orca Bots, `sdd-tdd` includes an
[optional handoff and acceptance profile](.github/skills/sdd-tdd/references/orca-handoff.md)
(detailed guide in Japanese). This is a **documentation-level extension to the
SDD/TDD harness**, not a Bots plugin, installer, or runtime. It describes a thin
handoff envelope and completion receipt that participants fill with verified
identities and references; musubix7 does not automatically emit, send, or execute
them. **Orca is optional: GitHub Copilot CLI or Claude Code alone is sufficient.**

### Setup and discovery

Use the installation and discovery steps above in the actual target project
root. The profile is part of `sdd-tdd`, at
`.github/skills/sdd-tdd/references/orca-handoff.md` for Copilot or
`.claude/skills/sdd-tdd/references/orca-handoff.md` for Claude; there is no separate
musubix7 Bots installer. Confirm the source commit/version and installed contents,
then explicitly ask the host to read `sdd-tdd` and this reference. Placement or
discovery does not prove execution. The profile is a shipped file of
`sdd-tdd`; to check what a given version contains, install it and inspect the placed files.

If you also use Orca, resolve its executable using your installed `orca-cli`
Skill, then read the guides supplied by that Orca build. In the following
example, `ORCA` is a placeholder for that executable, not a literal command:

```text
ORCA skills get orca-cli --json
ORCA skills get orca-cli --reference references/bots.md --json
ORCA skills get orchestration --json
```

Bot creation, service connections/authentication, worker launch, message routing,
and notification delivery belong to **Orca and the chosen host**, not
`musubix init`. Availability depends on their versions and permissions; this
Skill grants no access to an owner's credentials or connected accounts and
requires no fixed model, tier, execution mode, or permission setting.

### Handoff, execution, and acceptance

The supervisor and worker use the profile's examples to reference the current
request/revision, task/dispatch/item IDs (or justified `not-applicable`), absolute
target root, verified Skill source, current input snapshot, canonical
specification/acceptance criteria, allowed/forbidden operations, roles, durable
notification destination, and artifact/receipt paths. Keep long instructions
and native plans in their canonical locations; do not copy them into the envelope.
Check installed Skill identity/content separately from observations of the
actual implementation session. Required unknowns or mismatches block the
affected work; requested settings or past sessions are not current observations.

The host still performs specification-first planning, actual assertion
Red-to-the-same-test-Green, relevant regressions, and review. Orca manages its
existing workers and messages. Confirm receipt/start separately from a saved
mail receipt; notify the durable supervisor chat/dispatch at stage end, blockage,
or completion. Wait by ending the turn and resume on notification, not through
a custom polling loop. Additional instructions must match the latest revision
and inputs and be acknowledged by the same implementation session.

Before acceptance, read the actual results and receipt: commit and input
snapshot, exact commands/results, executed/reused/not-run checks, evidence and
review references, unresolved items, limitations, and artifacts. Session exit
is not worker completion. Missing, failed, skipped, unperformed, or stale
required results remain incomplete/blocked; only after acceptance does the
assigned sender report `worker_done` for the current task/dispatch. Exclude
secrets, credentials, private raw session logs, and databases from handoffs.

Example request (instructional, not a newly executed Bots demonstration):

```text
Use sdd-tdd and its optional references/orca-handoff.md for this Orca delegation.
Bind the current request/revision, task/dispatch, target root, source and inputs.
Reference the existing specification, acceptance criteria, scope and notification destination.
Acknowledge preflight and current instructions; report blockers without inventing approvals.
Return a receipt separating executed, reused and not-run checks, with evidence and limitations.
Do not declare completion until current required results and review have been accepted.
```

This adds no scheduler, runner, monitoring service, automatic integration,
semantic verifier, or authenticity guarantee. Existing manifests/helpers stay
unchanged. The [evidence guide](.github/skills/sdd-tdd/references/verification.md)
describes current-input checks; hash consistency alone proves neither truthful
execution nor complete requirements coverage. The
[historical Orca profile report](https://github.com/nahisaho/musubix7/blob/724998279e5221b2a9f7bccb63caec511809bfa5/artifacts/item14/report.md)
separates static checks, synthetic acceptance fixtures, and an observed ACP
notification/resume exchange. It is not verification of every Bots connector,
native host setting, lifecycle, or OS.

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
| Writing Skill evidence | Earlier Linux focused tests, isolated real GiNZA/model execution and both-directory placement are recorded in the [0.1.3 preparation receipt](https://github.com/nahisaho/musubix7/blob/179c582cca3ce1d9cf2a3a365af4f9aad23e73dd/artifacts/technical-writing-v013/report.md). Real-model evidence is reused for unchanged helper/requirements inputs, not rerun for 0.1.5. This is not native automatic-trigger or full host/model/OS verification. |
| Windows corrections | Owner-confirmed native Windows acceptance of `83003da`: 55 passed, 0 failed, 7 capability-scoped symlink skips; [#26](https://github.com/nahisaho/musubix7/issues/26#issuecomment-7206626370) and [#27](https://github.com/nahisaho/musubix7/issues/27#issuecomment-7206626402) are closed. This is historical evidence, not native execution of the 0.1.5 candidate or full host-workflow/Windows GiNZA/model verification. |
| Future verification | Broader macOS/native Windows host-workflow acceptance remains pending in [existing tracker #15](https://github.com/nahisaho/musubix7/issues/15). Dedicated WSL execution is also unverified; these are not added as mandatory gates for this change. |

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
