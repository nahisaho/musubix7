import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { snapshot } from '../.github/skills/sdd-tdd/scripts/evidence.mjs';
import { bindContract, checkContract } from '../.github/skills/sdd-tdd/scripts/contract.mjs';

const script = fileURLToPath(new URL('../.github/skills/sdd-tdd/scripts/evidence.mjs', import.meta.url));
const run = (root, ...args) => spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' });

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'musubix7-current-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const [path, content] of Object.entries({
    'spec.md': 'REQ-INIT-009', 'src.mjs': 'implementation', 'test.mjs': 'test',
    'config.json': '{}', 'lock.json': '{}', 'unrelated.md': 'notes',
  })) writeFileSync(join(root, path), content);
  const dir = join(root, '.sdd', 'verification', 'feature');
  mkdirSync(join(dir, 'current'), { recursive: true });
  mkdirSync(join(dir, 'history'));
  const manifest = join(dir, 'manifest.json');
  const check = { id: 'test', command: 'node --test test.mjs',
    inputs: ['spec.md', 'src.mjs', 'test.mjs', 'config.json', 'lock.json'] };
  const pass = { id: check.id, command: check.command, status: 'pass', executed: true,
    exitCode: 0, skipped: 0, inputs: snapshot(root, check.inputs) };
  const saveManifest = (checks = [check]) => writeFileSync(manifest, JSON.stringify({ checks }));
  const current = join(dir, 'current', 'test.json');
  saveManifest();
  writeFileSync(current, JSON.stringify(pass));
  return { root, dir, manifest, check, pass, current, saveManifest };
}

test('REQ-INIT-008: manifest と check別 current の成功を受理する', (t) => {
  const { root, manifest } = fixture(t);
  const result = run(root, 'check', manifest);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.equal(result.stdout.trim(), 'PASS');
});

test('REQ-INIT-009: missing/corrupt/interrupted/failed/未完了/skip を拒否する', (t) => {
  const { root, dir, manifest, pass, current } = fixture(t);
  for (const change of [
    { status: 'fail', exitCode: 1 }, { status: 'incomplete', executed: false },
    { status: 'skipped', skipped: 1 }, { skipped: 1 }, { executed: false },
    { exitCode: null }, { inputs: {} }, { command: 'other' }, { id: 'other' },
  ]) {
    writeFileSync(current, JSON.stringify({ ...pass, ...change }));
    assert.equal(run(root, 'check', manifest).status, 1, JSON.stringify(change));
  }
  writeFileSync(current, '{"id":');
  assert.equal(run(root, 'check', manifest).status, 1);
  rmSync(current);
  assert.equal(run(root, 'check', manifest).status, 1);
  writeFileSync(current, JSON.stringify(pass));
  const pending = join(dir, 'current', 'test.pending');
  writeFileSync(pending, '');
  assert.match(run(root, 'check', manifest).stdout, /interrupted/);
});

test('REQ-INIT-005/009: 無関係変更は再利用、関連入力・command・共通config・lockはstale', (t) => {
  const { root, manifest, check, saveManifest } = fixture(t);
  writeFileSync(join(root, 'unrelated.md'), 'new notes');
  assert.equal(run(root, 'check', manifest).status, 0);
  for (const path of check.inputs) {
    const old = readFileSync(join(root, path));
    writeFileSync(join(root, path), 'changed');
    assert.match(run(root, 'check', manifest).stdout, /stale/, path);
    writeFileSync(join(root, path), old);
  }
  saveManifest([{ ...check, command: 'other command' }]);
  assert.equal(run(root, 'check', manifest).status, 1);
});

test('REQ-INIT-008/010: 通常gateはhistoryを読まず、古い成功でcurrentを復活させない', (t) => {
  const { root, dir, manifest, check, pass, current, saveManifest } = fixture(t);
  const before = JSON.parse(run(root, 'check', manifest, '--json').stdout);
  writeFileSync(join(dir, 'history', 'old-success.json'), JSON.stringify(pass));
  writeFileSync(join(dir, 'history', 'broken.json'), '{');
  const after = JSON.parse(run(root, 'check', manifest, '--json').stdout);
  assert.equal(after.ok, true);
  assert.deepEqual(after.io, before.io);
  assert.equal(after.io.files, 7);
  writeFileSync(current, JSON.stringify({ ...pass, status: 'fail', exitCode: 1 }));
  const other = { id: 'lint', command: 'lint', inputs: ['config.json'] };
  saveManifest([check, other]);
  writeFileSync(join(dir, 'current', 'lint.json'), JSON.stringify({
    ...pass, id: other.id, command: other.command, inputs: snapshot(root, other.inputs),
  }));
  assert.equal(run(root, 'check', manifest).status, 1);
  rmSync(current);
  assert.equal(run(root, 'check', manifest).status, 1);
  saveManifest();
  writeFileSync(current, JSON.stringify(pass));
  rmSync(join(dir, 'history'), { recursive: true });
  writeFileSync(join(dir, 'history'), 'not even a directory');
  assert.equal(run(root, 'check', manifest).status, 0);
});

test('REQ-INIT-010: recordは監査を保存し、未完了と最新失敗を直接反映する', (t) => {
  const { root, dir, manifest, pass } = fixture(t);
  const incoming = join(root, 'incoming.json');
  const record = (value) => {
    writeFileSync(incoming, JSON.stringify(value));
    const result = run(root, 'record', manifest, 'test', incoming);
    assert.equal(result.status, 0, result.stderr);
  };
  record({ ...pass, status: 'incomplete', executed: false });
  assert.equal(run(root, 'check', manifest).status, 1);
  record({ ...pass, status: 'fail', exitCode: 1 });
  assert.equal(run(root, 'check', manifest).status, 1);
  record(pass);
  assert.equal(run(root, 'check', manifest).status, 0);
  const history = readdirSync(join(dir, 'history')).map((name) =>
    JSON.parse(readFileSync(join(dir, 'history', name))));
  assert.deepEqual(history.map((r) => r.status).sort(),
    ['fail', 'fail', 'incomplete', 'incomplete', 'pass', 'pass']);
  const pending = join(dir, 'current', 'test.pending');
  writeFileSync(pending, '');
  assert.equal(run(root, 'record', manifest, 'test', incoming).status, 1);
  assert.match(run(root, 'check', manifest).stdout, /interrupted/);
});

test('REQ-INIT-009/010: 監査保存失敗の中断はcurrent成功でも拒否する', (t) => {
  const { root, dir, manifest, pass } = fixture(t);
  rmSync(join(dir, 'history'), { recursive: true });
  writeFileSync(join(dir, 'history'), 'not a directory');
  const incoming = join(root, 'incoming.json');
  writeFileSync(incoming, JSON.stringify(pass));
  assert.equal(run(root, 'record', manifest, 'test', incoming).status, 1);
  assert.match(run(root, 'check', manifest).stdout, /interrupted/);
});

test('REQ-INIT-009: 壊れたincomingの更新失敗もmarkerを残して過去成功を拒否する', (t) => {
  const { root, manifest } = fixture(t);
  const incoming = join(root, 'incoming.json');
  writeFileSync(incoming, '{"id":');
  assert.equal(run(root, 'record', manifest, 'test', incoming).status, 1);
  assert.match(run(root, 'check', manifest).stdout, /interrupted/);
});

test('REQ-INIT-004/009: 不正manifestと入力・旧results方式を拒否する', (t) => {
  const { root, manifest, check, pass, saveManifest } = fixture(t);
  for (const checks of [[], [check, check], [{ ...check, id: '../escape' }],
    [{ ...check, inputs: [] }], [{ ...check, inputs: ['missing'] }],
    [{ ...check, inputs: ['../outside'] }], [{ ...check, inputs: ['/absolute'] }],
    [{ ...check, inputs: ['src.mjs', 'src.mjs'] }]]) {
    saveManifest(checks);
    assert.equal(run(root, 'check', manifest).status, 1);
  }
  writeFileSync(manifest, JSON.stringify({ checks: [check], results: [pass] }));
  assert.equal(run(root, 'check', manifest).status, 1);
  writeFileSync(manifest, '{');
  assert.equal(run(root, 'check', manifest).status, 1);
  rmSync(manifest);
  assert.equal(run(root, 'check', manifest).status, 1);
});

test('REQ-INIT-011: 非Git project の snapshot/record/check は subprocess 不要', (t) => {
  const { root, manifest, check, pass } = fixture(t);
  const guard = join(root, 'no-process.mjs');
  writeFileSync(guard, `
import childProcess from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
for (const name of ['spawn', 'spawnSync', 'exec', 'execSync', 'execFile', 'execFileSync', 'fork']) {
  childProcess[name] = () => { throw new Error('subprocess forbidden: ' + name); };
}
syncBuiltinESMExports();
`);
  const guarded = (...args) => spawnSync(process.execPath, ['--import', guard, script, ...args], {
    cwd: root, encoding: 'utf8', env: { ...process.env, PATH: '' },
  });
  const snap = guarded('snapshot', ...check.inputs);
  assert.equal(snap.status, 0, snap.stderr);
  assert.deepEqual(JSON.parse(snap.stdout), pass.inputs);
  const incoming = join(root, 'incoming.json');
  writeFileSync(incoming, JSON.stringify(pass));
  const recorded = guarded('record', manifest, 'test', incoming);
  assert.equal(recorded.status, 0, recorded.stderr);
  const checked = guarded('check', manifest);
  assert.equal(checked.status, 0, checked.stderr);
  assert.equal(checked.stdout.trim(), 'PASS');
});

  function contractFixture(t) {
    const { root } = fixture(t);
    writeFileSync(join(root, 'spec.md'), '| REQ-X-01 | behavior | TEST-X-01 |\n');
    writeFileSync(join(root, 'test.mjs'), '// SDD-TEST: TEST-X-01\n');
    const contract = {
      specs: ['spec.md'], tests: ['test.mjs'],
      links: [{ req: 'REQ-X-01', test: 'TEST-X-01' }],
      inputs: ['spec.md', 'test.mjs', 'src.mjs'],
    };
    const bind = () => { contract.binding = bindContract(root, contract); };
    bind();
    return { root, contract, bind };
  }

  // SDD-TEST: TEST-HARD-TRACE
  test('REQ-HARD-01: explicit trace accepts many-to-many and rejects missing/unknown/duplicate', (t) => {
    const { root, contract, bind } = contractFixture(t);
    const check = () => checkContract(root, contract);
    assert.equal(check().ok, true);
    for (const links of [[], [{ req: 'REQ-UNKNOWN', test: 'TEST-X-01' }],
      [...contract.links, ...contract.links], [{ req: 'REQ-X-01', test: 'TEST-UNKNOWN' }]]) {
      const invalid = { ...contract, links };
      invalid.binding = bindContract(root, invalid);
      assert.equal(checkContract(root, invalid).ok, false, JSON.stringify(links));
    }
    writeFileSync(join(root, 'spec.md'), '| REQ-X-01 | a |\n| REQ-X-01 | b |\n');
    bind();
    assert.equal(check().ok, false);
    writeFileSync(join(root, 'spec.md'), '| REQ-X-01 | a |\n| REQ-X-02 | b |\n');
    contract.links.push({ req: 'REQ-X-02', test: 'TEST-X-01' });
    bind();
    assert.equal(check().ok, true);
    writeFileSync(join(root, 'test.mjs'), '// SDD-TEST: TEST-X-01\n// SDD-TEST: TEST-X-01\n');
    bind();
    assert.equal(check().ok, false);
  });

  // SDD-TEST: TEST-HARD-CHANGE
  test('REQ-HARD-02: new change binds current declarations/inputs and accepts unchanged correct specs', (t) => {
    const { root, contract, bind } = contractFixture(t);
    contract.change = {
      id: 'fix-2', kind: 'bugfix', previousDone: ['done-1'], owner: 'spec.md',
      refs: [{ path: 'spec.md', status: 'unaffected', reason: 'Correct requirement preserved' }],
      impacts: Object.fromEntries(['requirements', 'specification', 'design', 'plan', 'tests', 'api', 'data', 'config']
        .map((area) => [area, { status: 'unaffected', reason: 'Existing behavior preserved' }])),
    };
    bind();
    assert.equal(checkContract(root, contract).ok, true);
    contract.change.kind = 'refactor';
    bind();
    assert.equal(checkContract(root, contract).ok, true);
    for (const mutate of [
      (c) => { c.change.id = 'done-1'; },
      (c) => { delete c.change.impacts.design; },
      (c) => { c.change.refs[0].reason = ''; },
      (c) => { c.change.owner = 'unknown.md'; },
      (c) => { c.inputs = ['test.mjs']; },
      (c) => { c.change.refs.push({ path: 'missing.md', status: 'updated', reason: 'New' }); },
    ]) {
      const invalid = structuredClone(contract);
      mutate(invalid);
      invalid.binding = bindContract(root, { ...invalid, inputs: contract.inputs });
      assert.equal(checkContract(root, invalid).ok, false);
    }
    contract.change.id = 'different';
    assert.equal(checkContract(root, contract).ok, false, 'declaration binding');
    bind();
    writeFileSync(join(root, 'src.mjs'), 'changed without Git');
    assert.equal(checkContract(root, contract).ok, false, 'current input binding');
  });
