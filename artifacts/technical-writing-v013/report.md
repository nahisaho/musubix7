# v0.1.3 technical-writing candidate receipt — Issue #25

## Scope and implementation

Base: `2de4d5f7b20b30b505ecf53ea7e0f4cf7eecf7bc`; branch
`nahisaho/technical-writing-v013`, isolated `technical-writing-v013` workspace.
Canonical requirements/design/AI decisions: `.sdd/specs/technical-writing.md`
(REQ-TW-01..07); existing npm spec receives only a change-scope note.
The commit containing this report is the local candidate; its exact SHA and
post-commit clean status are recorded in the session `delivery-receipt.json`.

Added one product Skill, `technical-writing`, with `write` and `review` modes.
The host writes README/design/API guides and judges Japanese suggestions;
the Python adapter supplies local GiNZA sentence/token/lemma/POS/dependency
evidence with original Unicode-code-point offsets and conservative Markdown
exclusions. It never writes the original or sends text to a service.
Errors are explicit nonzero without success JSON or another-model fallback.
Writing alone does not require Python. Full Skill copies include MIT, notices,
usage, helper and optional requirements. No Node runtime dependency was added.

The fixed installer/init/archive Skill lists now include all three Skills.
Existing baseline format/default, all-target preflight, editing protection and
write-free identical reruns are unchanged. New metadata is
`.sdd/skill-install-technical-writing.json`; unknown manual copies are not adopted.
Both host destinations are installed, but either host alone suffices.

## Research and choices (AI approval, not human approval)

GiNZA official documentation and source
`5f8403f1c370a2d2bbe35a1828e12fdefbe3f56d`, PyPI metadata for GiNZA 5.3.1,
ja-ginza 5.3.0 and spaCy 3.8.18 confirm Python >=3.10 and spaCy >=3.8.16,<4
compatibility. Selected the lightweight conventional model, not transformers.
Explicit setup is pinned in `requirements-ginza.txt`; no npm lifecycle/pip/model
download or model vendor was added. Python 3.12 is recommended.

Reviewed kotonoha MIT commit
`eb5be6712a1b67687af16ea209e0a961f1e07cfe`:
package/Skill boundaries, japanese-prose workflow/core/invariants/lint declaration,
notices and tech-writer. Adopted contextual decisions, distinction between fixes
and optional style, and preservation of technical/semantic invariants.
Did not copy implementation/prompts/corpus, scoring, rules or the multi-Skill
diagnostic engine. Reference URLs and dependency notices ship in the new Skill;
detailed source links and tradeoffs are in the canonical spec.

Used markdown-it-py source line maps instead of a custom Markdown engine.
Inline protected constructs exclude their entire paragraph/inline block;
some prose is deliberately not analyzed and every exclusion has a reason/range.
GiNZA evidence cannot prove grammar or semantic equivalence.

## SDD/TDD and checks actually executed

- Before implementation, `node --test --test-name-pattern 'installs all|new writing|Markdown source' tests/npm-init.test.mjs tests/technical-writing.test.mjs`
  produced actual assertion Red: absent writing Skill, unknown writing baseline
  incorrectly accepted, and missing token-map protection. The additional edited
  fixture initially hit ENOENT and is **not** counted as assertion Red.
  Logs: session `tw-red.log`. The initial helper only protected frontmatter;
  it did not return fake successful GiNZA results.
- Same selected cases became Green; full npm-init plus new helper cases:
  **21 passed**, no skips (`tw-green.log`).
- `node --test tests/npm-init.test.mjs tests/technical-writing.test.mjs tests/publish.test.mjs`:
  **28 passed**, no skips (`tw-validation.log`). Includes explicit missing
  optional dependencies (`python3 -S`), invalid UTF-8/no input writes, synthetic
  model-load/analysis error paths, offset mapping, all-target editing protection,
  actual archive corruption rejection and existing publish-source checks.
  Unit doubles are not real GiNZA observations.
- Existing standalone copy/link/unknown/edit protections, README references and
  command parity: `node --test --test-name-pattern 'REQ-HARD-04|bilingual READMEs|REQ-INIT-006|REQ-ECR: independent' tests/skills.test.mjs`:
  **5 passed**, no skips (`tw-skills-regression.log`).
  After the coordinator's publication-state correction, bilingual parity was
  rerun: **1 passed**. New standalone Skill's local links were also checked.

## Actual GiNZA execution and distribution

Explicitly installed the declared optional requirements into a session-only
venv using the existing Python 3.12.13 interpreter:
`uv venv --python 3.12 <session>/files/ginza-venv`, then
`uv pip install --python <venv>/bin/python -r .github/skills/technical-writing/requirements-ginza.txt`.
Actual versions: **GiNZA 5.3.1 / ja-ginza 5.3.0 / spaCy 3.8.18 /
markdown-it-py 4.0.0**, SudachiPy 0.6.11 / SudachiDict-core 20260723.
Installed model metadata reports Japanese ginza 5.3.0 and MIT.
Dependency MIT/Apache declarations/notices were inspected, not relicensed.

`<venv>/bin/python -B <session>/files/verify-real-ginza.py .github/skills/technical-writing/scripts/analyze.py`
ran the real model on the self-authored sample with emoji and CRLF:
**512 code points, 7 sentences, 59 tokens, 10 protected ranges**.
Original hash/slices/token positions, dependency annotations, no protected-token
overlap and input preservation passed. Initially the sample's four-space command
was a list continuation, not CommonMark indented code; inspected actual parser
tokens, corrected the sample to six spaces inside that list, and reran successfully.
That fixture failure was not hidden or represented as a product defect.
Raw results: session `real-ginza.json`; setup: `ginza-setup.log`.

Final `npm pack --ignore-scripts --json` archive has **27 entries**.
The existing guard verified metadata and actual tar allowlists, **all file bytes**,
and root/all three standalone MIT files against source. Optional helper,
requirements and notice ship; models/venv/pycache/development evidence do not.
Offline isolated npm install plus local `npx --no-install musubix init` installed
all three complete Skills into both host directories; repeated init changed
nothing, including file metadata, and the installed package source stayed intact.
Archive SHA-256:
`1f9b6a57b5b1eed681877d6d3070af9c188f3f9ecb9e931671bbd3da2e35d461`.
Per-file hashes and detailed checks: session `v013-package/validation.json`.
No shipped input changed after this pack; this report/spec are not npm files.
The installed standalone Claude-directory helper was also run from the isolated
target with the real venv: it reproduced the entire source analysis exactly,
and every dependency-head range matched an original token range.

## Evidence reuse, limits and handoff

Reused the coordinator's completed publication verification only for the public
state in README (mail `msg_163c69e7474d`): exact/latest npm and non-draft GitHub
Release **0.1.2** are verified; it contains the two earlier Skills, not this new
one. This workspace did not republish or re-verify the registry.
**0.1.3 remains unpublished**. Prior tags/source/tgz/evidence and other workspaces
were not modified. No push, merge, tag, Release, Actions dispatch or npm publish.

Executed here: Linux / Node 24.22.1 / npm 11.19.1, focused Node tests, explicit
real local GiNZA, package and both-directory placement. Native automatic Skill
triggering and a fresh full Copilot/Claude interaction were **not** demonstrated.
macOS/native Windows, dedicated WSL and Node 22 minimum execution remain unverified;
no full OS/host/model matrix or unrelated evidence suite was repeated.
Indirect Python dependencies are resolved by pip, not a complete transitive lock.
Malformed/custom Markdown and NLP errors need host review; semantic preservation
is a contextual responsibility, not a mechanical guarantee.

Owner-readable self-authored artifacts in the session:
`writing-sample.md`, `sample-technical-guide.md`, `sample-japanese-review.md`.
They are manual host-application examples, not native-trigger evidence.
Coordinator retains Issue/item closure, integration and any future release decision.
