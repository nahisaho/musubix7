import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skill = join(root, '.github', 'skills', 'sdd-tdd');

function verifySkill(dir) {
  const text = readFileSync(join(dir, 'SKILL.md'), 'utf8');
  assert.match(text, /^---\nname: sdd-tdd\ndescription: .+\n---\n/);
  const docs = [join(dir, 'SKILL.md'), ...readdirSync(join(dir, 'references')).map((f) => join(dir, 'references', f))];
  for (const doc of docs) {
    for (const match of readFileSync(doc, 'utf8').matchAll(/\]\(([^)]+)\)/g)) {
      if (!/^(?:https?:|#)/.test(match[1])) {
        assert.ok(existsSync(resolve(dirname(doc), match[1].split('#')[0])), `${doc}: ${match[1]}`);
      }
    }
  }
}

test('REQ-INIT-006: メタデータと相対参照が有効', () => verifySkill(skill));

test('REQ-INIT-006: Claude 用コピーも同じ本体と helper を使える', (t) => {
  const rootCopy = mkdtempSync(join(tmpdir(), 'musubix7-skill-'));
  t.after(() => rmSync(rootCopy, { recursive: true, force: true }));
  const copy = join(rootCopy, '.claude', 'skills', 'sdd-tdd');
  cpSync(skill, copy, { recursive: true });
  verifySkill(copy);
  assert.deepEqual(readFileSync(join(copy, 'SKILL.md')), readFileSync(join(skill, 'SKILL.md')));
  const run = spawnSync(process.execPath, [join(copy, 'scripts', 'evidence.mjs'), 'snapshot', 'SKILL.md'], {
    cwd: copy, encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
  assert.match(JSON.parse(run.stdout)['SKILL.md'], /^[a-f0-9]{64}$/);
});
