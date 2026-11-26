import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const helper = fileURLToPath(new URL('../.github/skills/technical-writing/scripts/analyze.py', import.meta.url));
const run = (code) => spawnSync('python3', ['-B', '-S', '-c', code, helper], { encoding: 'utf8' });

// SDD-TEST: TEST-TW-RANGES
test('Markdown source maps protect complete blocks without normalizing CRLF or Unicode offsets', () => {
  const result = run(`
import runpy, sys
from types import SimpleNamespace as Token
m = runpy.run_path(sys.argv[1])
text = "---\\r\\ntitle: 文\\r\\n---\\r\\n😀設定を保存します。\\r\\n\\r\\n\`\`\`sh\\r\\nnpm run test\\r\\n\`\`\`\\r\\n\\r\\n値は \`timeout=30\` です。\\r\\n"
tokens = [
    Token(type="fence", map=[5, 8], children=None),
    Token(type="inline", map=[9, 10], children=[Token(type="code_inline")]),
]
ranges = m["protected_ranges"](text, tokens)
assert [text[r["start"]:r["end"]] for r in ranges] == [
    "---\\r\\ntitle: 文\\r\\n---\\r\\n",
    "\`\`\`sh\\r\\nnpm run test\\r\\n\`\`\`\\r\\n",
    "値は \`timeout=30\` です。\\r\\n",
], ranges
assert text[len("---\\r\\ntitle: 文\\r\\n---\\r\\n")] == "😀"
assert all(r["reason"] for r in ranges)
`);
  assert.equal(result.status, 0, result.stderr);
});

// SDD-TEST: TEST-TW-OUTPUT
test('analysis feeds only original prose slices and returns global sentence/token/head offsets', () => {
  const result = run(`
import runpy, sys
from types import SimpleNamespace as Token
m = runpy.run_path(sys.argv[1])
text = "😀原文。\\r\\n\\r\\n\`\`\`\\r\\n保護\\r\\n\`\`\`\\r\\n末尾。\\r\\n"
calls = []
class Sentence(list):
    start_char = 0
    end_char = 0
def nlp(region):
    calls.append(region)
    token = Token(idx=0, text=region, lemma_="根拠", pos_="NOUN", tag_="名詞", dep_="ROOT")
    token.head = token
    sentence = Sentence([token])
    sentence.end_char = len(region)
    return Token(sents=[sentence], has_annotation=lambda _: True)
result = m["analyze"](text, [Token(type="fence", map=[2, 5], children=None)], nlp, {"test": "not GiNZA"})
assert calls == ["😀原文。\\r\\n\\r\\n", "末尾。\\r\\n"], calls
assert result["source"]["length"] == len(text)
assert result["analysis_only"] is True
for s in result["sentences"]:
    assert text[s["start"]:s["end"]] == s["text"]
    for t in s["tokens"]:
        assert text[t["start"]:t["end"]] == t["text"]
        assert text[t["head_start"]:t["head_end"]] == t["text"]
`);
  assert.equal(result.status, 0, result.stderr);
});

// SDD-TEST: TEST-TW-MISSING
// SDD-TEST: TEST-TW-ERROR
test('missing optional dependencies and invalid UTF-8 fail explicitly without touching the input', (t) => {
  const directory = mkdtempSync(join(tmpdir(), 'musubix7-writing-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, 'original.md');
  for (const [input, diagnostic] of [
    [Buffer.from('設定を保存します。\r\n'), /GiNZA dependency\/model error[\s\S]*venv[\s\S]*pip install -r/],
    [Buffer.from([0xff, 0xfe]), /input error/],
  ]) {
    writeFileSync(file, input);
    const result = spawnSync('python3', ['-B', '-S', helper, file], { encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.equal(result.stdout, '', 'no success-shaped JSON on failure');
    assert.match(result.stderr, diagnostic);
    assert.deepEqual(readFileSync(file), input);
  }
});

test('model-load and analysis errors remain explicit failures, never successful empty output', () => {
  for (const stage of ['model', 'analysis']) {
    const result = run(`
import importlib.metadata, runpy, sys
from types import SimpleNamespace
importlib.metadata.version = lambda _: "unit-test-double"
def fail(*args):
    raise RuntimeError("unit-test ${stage} failure")
sys.modules["spacy"] = SimpleNamespace(load=fail if "${stage}" == "model" else lambda _: None)
sys.modules["markdown_it"] = SimpleNamespace(MarkdownIt=lambda _: SimpleNamespace(enable=lambda _: SimpleNamespace(parse=fail)))
m = runpy.run_path(sys.argv[1])
sys.argv = [sys.argv[1], "-"]
sys.exit(m["main"]())
`);
    assert.notEqual(result.status, 0);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, stage === 'model' ?
      /GiNZA dependency\/model error[\s\S]*pip install -r/ : /local analysis failed/);
    assert.match(result.stderr, new RegExp(`unit-test ${stage} failure`));
  }
});
