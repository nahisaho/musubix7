import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../.github/skills/sdd-tdd/scripts/ears.mjs', import.meta.url));
const header = '| REQ ID | EARS要件 | 受入条件と反例 | テスト |\n|---|---|---|---|\n';
const table = (...rows) => header + rows.map(([id, text]) => `| ${id} | ${text} | 例と反例 | TEST-X |`).join('\n') + '\n';

function ears(t, files, ...flags) {
  const dir = mkdtempSync(join(tmpdir(), 'musubix7-ears-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const paths = Object.entries(files).map(([name, text]) => {
    writeFileSync(join(dir, name), text);
    return join(dir, name);
  });
  const run = spawnSync(process.execPath, [script, 'check', ...paths, ...flags], { cwd: dir, encoding: 'utf8' });
  return { run, out: run.stdout ? JSON.parse(run.stdout) : null };
}
const one = (t, text, ...flags) => {
  const r = ears(t, { 'a.md': table(['REQ-A-001', text]) }, ...flags);
  return { ...r, req: r.out?.requirements[0] };
};

// SDD-TEST: TEST-EARS-PASS
test('EARS form check: five patterns and the complex form pass in English and Japanese', (t) => {
  const good = {
    ubiquitous: ['The order system shall store amounts as integers', '注文システムは金額を整数で保持しなければならない'],
    event: ['When an order is confirmed, the order system shall reduce stock', '注文が確定したとき、注文システムは在庫を減らさなければならない'],
    state: ['While the cart is empty, the screen shall disable the order button', 'カートが空の間、画面は注文ボタンを無効にしなければならない'],
    unwanted: ['If stock is insufficient, then the order system shall reject the order', '在庫が不足している場合は、注文システムは注文を拒否しなければならない'],
    optional: ['Where the coupon feature is installed, the order system shall apply the discount', 'クーポン機能を備える場合、注文システムは割引を適用しなければならない'],
    complex: ['While the user is a member, when a purchase is confirmed, the system shall grant points', '会員の間、購入を確定したとき、システムはポイントを付与しなければならない'],
  };
  for (const [pattern, texts] of Object.entries(good)) {
    for (const text of texts) {
      const { run, req } = one(t, text);
      assert.equal(run.status, 0, `${text}: ${run.stdout}`);
      assert.equal(req.status, 'pass', text);
      assert.equal(req.pattern, pattern, text);
    }
  }
});

// SDD-TEST: TEST-EARS-FAIL
test('EARS form check: counterexamples fail with exit 1', (t) => {
  const bad = {
    'no EARS pattern': ['The order screen is blue', '画面は青い'],
    'one response': ['When an order is confirmed, the system shall reduce stock and the system shall send mail',
      '注文が確定したとき、システムは在庫を減らし、かつメールを送らなければならない'],
    'missing subject': ['When an order is confirmed, shall reduce stock', '注文が確定したとき、在庫を減らさなければならない'],
    'missing response': ['When an order is confirmed, the system shall', '注文が確定したとき、システムはなければならない'],
    'empty requirement': ['', '   '],
  };
  for (const [reason, texts] of Object.entries(bad)) {
    for (const text of texts) {
      const { run, req } = one(t, text);
      assert.equal(run.status, 1, `${reason}: ${text}`);
      assert.equal(run.status === 1 && JSON.parse(run.stdout).ok, false);
      assert.equal(req.status, 'fail', `${reason}: ${text}`);
      assert.ok(req.errors.some((e) => e.includes(reason)), `${reason}: ${JSON.stringify(req.errors)}`);
    }
  }
});

// SDD-TEST: TEST-EARS-DUPLICATE
test('EARS form check: duplicate REQ ID across the checked files fails', (t) => {
  const row = ['REQ-A-001', 'The system shall log events'];
  const { run, out } = ears(t, { 'a.md': table(row), 'b.md': table(row) });
  assert.equal(run.status, 1);
  assert.ok(out.requirements.some((r) => r.errors.some((e) => e.includes('duplicate REQ ID'))));
});

// SDD-TEST: TEST-EARS-WARN
test('EARS form check: ambiguous words warn and only --strict fails', (t) => {
  for (const text of ['The system shall respond fast', 'システムは適切に応答しなければならない']) {
    const warn = one(t, text);
    assert.equal(warn.run.status, 0, text);
    assert.equal(warn.out.ok, true);
    assert.equal(warn.req.status, 'pass');
    assert.ok(warn.req.warnings.some((w) => w.includes('ambiguous')), text);
    const strict = one(t, text, '--strict');
    assert.equal(strict.run.status, 1, text);
    assert.equal(strict.out.ok, false);
  }
});

// SDD-TEST: TEST-EARS-SKIP
test('EARS form check: old-format rows are skipped, never reported as passes', (t) => {
  const old = '| REQ ID | 要件 | テスト |\n|---|---|---|\n| REQ-OLD-001 | 画面は青い | TEST-X |\n';
  const { run, out } = ears(t, { 'old.md': old });
  assert.equal(out.requirements.length, 0);
  assert.equal(out.skipped.length, 1);
  assert.match(out.skipped[0].reason, /skipped: not an EARS-form table/);
  assert.equal(out.ok, false, 'nothing was checked, so nothing may be reported as validated');
  assert.equal(run.status, 1);
  const mixed = ears(t, { 'old.md': old, 'new.md': table(['REQ-A-001', 'The system shall log events']) });
  assert.equal(mixed.run.status, 0);
  assert.equal(mixed.out.requirements.length, 1);
  assert.equal(mixed.out.skipped.length, 1);
});

// SDD-TEST: TEST-EARS-READ
test('EARS form check: reads only the given files and fails cleanly on a missing one or bad usage', (t) => {
  const { run } = ears(t, { 'a.md': table(['REQ-A-001', 'The system shall log events']) });
  assert.equal(run.status, 0);
  const dir = mkdtempSync(join(tmpdir(), 'musubix7-ears-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(join(dir, 'a.md'), table(['REQ-A-001', 'The system shall log events']));
  const missing = spawnSync(process.execPath, [script, 'check', join(dir, 'a.md'), join(dir, 'missing.md')],
    { cwd: dir, encoding: 'utf8' });
  assert.equal(missing.status, 1);
  assert.equal(missing.stdout, '');
  assert.match(missing.stderr, /^ERROR: .*missing\.md/);
  const usage = spawnSync(process.execPath, [script, 'check'], { cwd: dir, encoding: 'utf8' });
  assert.equal(usage.status, 1);
  assert.match(usage.stderr, /usage: ears\.mjs check/);
  const unknown = spawnSync(process.execPath, [script, 'check', join(dir, 'a.md'), '--bogus'], { cwd: dir, encoding: 'utf8' });
  assert.equal(unknown.status, 1);
});

// SDD-TEST: TEST-EARS-HONEST
test('EARS form check: output states that only the sentence form was checked', (t) => {
  const { out } = ears(t, { 'a.md': table(['REQ-A-001', 'The system shall log events']) });
  assert.match(out.note, /form only/);
  assert.match(out.note, /not.*complete/);
});
