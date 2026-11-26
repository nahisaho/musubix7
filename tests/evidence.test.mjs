import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { evaluate, snapshot } from '../.github/skills/sdd-tdd/scripts/evidence.mjs';

test('REQ-INIT-004: 必須結果がなければ完了できない', () => {
  const result = evaluate({
    checks: [{ id: 'test', command: 'node --test', inputs: ['src.mjs'] }],
    results: [],
  }, '.');
  assert.equal(result.ok, false);
  assert.match(result.issues.join('\n'), /test.*missing/);
});

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'musubix7-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [path, content] of Object.entries({
    'src.mjs': 'implementation',
    'test.mjs': 'test',
    'config.json': '{}',
    'unrelated.md': 'notes',
  })) writeFileSync(join(root, path), content);
  const check = { id: 'test', command: 'node --test test.mjs', inputs: ['src.mjs', 'test.mjs', 'config.json'] };
  const pass = { id: check.id, command: check.command, status: 'pass', executed: true,
    exitCode: 0, skipped: 0, inputs: snapshot(root, check.inputs) };
  return { root, check, pass };
}

test('REQ-INIT-004: 有効な結果を受理し、不完全な結果を拒否する', (t) => {
  const { root, check, pass } = fixture(t);
  assert.equal(evaluate({ checks: [check], results: [pass] }, root).ok, true);
  for (const change of [
    { status: 'fail', exitCode: 1 }, { status: 'skipped', skipped: 1 },
    { skipped: 1 }, { executed: false }, { exitCode: null },
    { inputs: {} }, { command: 'other' },
  ]) {
    const result = evaluate({ checks: [check], results: [{ ...pass, ...change }] }, root);
    assert.equal(result.ok, false, JSON.stringify(change));
  }
  assert.equal(evaluate({ checks: [], results: [] }, root).ok, false);
  assert.equal(evaluate({ checks: [check, check], results: [pass] }, root).ok, false);
});

test('REQ-INIT-005: 無関係変更は再利用、関連入力と共通設定は stale', (t) => {
  const { root, check, pass } = fixture(t);
  const evidence = { checks: [check], results: [pass] };
  writeFileSync(join(root, 'unrelated.md'), 'new notes');
  assert.equal(evaluate(evidence, root).ok, true);
  writeFileSync(join(root, 'src.mjs'), 'changed');
  assert.match(evaluate(evidence, root).issues.join('\n'), /stale/);
  const current = { ...pass, inputs: snapshot(root, check.inputs) };
  assert.equal(evaluate({ checks: [check], results: [pass, current] }, root).ok, true);
  writeFileSync(join(root, 'config.json'), '{"changed":true}');
  assert.match(evaluate({ checks: [check], results: [pass, current] }, root).issues.join('\n'), /stale/);
});

test('REQ-INIT-005: 他チェックの成功は直近失敗を消さない', (t) => {
  const { root, check, pass } = fixture(t);
  const other = { id: 'lint', command: 'lint', inputs: ['config.json'] };
  const otherPass = { ...pass, id: other.id, command: other.command, inputs: snapshot(root, other.inputs) };
  const failure = { ...pass, status: 'fail', exitCode: 1 };
  const evidence = { checks: [check, other], results: [pass, failure, otherPass] };
  assert.match(evaluate(evidence, root).issues.join('\n'), /test: failed/);
  evidence.results.push(pass);
  assert.equal(evaluate(evidence, root).ok, true);
});

test('REQ-INIT-004: ファイル不在・ルート外入力を拒否する', (t) => {
  const { root, check, pass } = fixture(t);
  for (const inputs of [[], ['missing'], ['../outside'], ['/absolute'], ['src.mjs', 'src.mjs']]) {
    assert.equal(evaluate({ checks: [{ ...check, inputs }], results: [pass] }, root).ok, false);
  }
});

test('REQ-INIT-004: CLI は有効な結果を受理し stale を拒否する', (t) => {
  const { root, check, pass } = fixture(t);
  const script = fileURLToPath(new URL('../.github/skills/sdd-tdd/scripts/evidence.mjs', import.meta.url));
  const file = join(root, 'evidence.json');
  writeFileSync(file, JSON.stringify({ checks: [check], results: [pass] }));
  const run = () => spawnSync(process.execPath, [script, 'check', file], { cwd: root, encoding: 'utf8' });
  assert.equal(run().stdout.trim(), 'PASS');
  writeFileSync(join(root, 'test.mjs'), 'changed');
  const stale = run();
  assert.equal(stale.status, 1);
  assert.match(stale.stdout, /INCOMPLETE\ntest: stale/);
});
