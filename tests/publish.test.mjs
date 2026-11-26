import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkPackage } from '../scripts/check-package.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// SDD-TEST: TEST-PUB-SOURCE
test('workflow checks out the approved source and rejects mismatched or unrelated commits', () => {
  const workflow = readFileSync(join(root, '.github/workflows/npm-publish.yml'), 'utf8');
  const checkout = workflow.match(/- uses: actions\/checkout@[^\n]+\n([\s\S]*?)(?=      - )/)[1];
  assert.match(checkout, /ref: \$\{\{ inputs\.commit \}\}/);
  assert.match(checkout, /fetch-depth: 0/);
  assert.match(workflow, /WORKFLOW_COMMIT: \$\{\{ github\.sha \}\}/);
  const script = workflow.match(/- name: Confirm source commit\n        run: \|\n([\s\S]*?)(?=      - )/)[1]
    .split('\n').map((line) => line.replace(/^          /, '')).join('\n');
  const temp = mkdtempSync(join(tmpdir(), 'musubix7-source-'));
  try {
    const git = (...args) => {
      const p = spawnSync('git', args, { cwd: temp, encoding: 'utf8',
        env: { ...process.env, GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.invalid',
          GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.invalid' } });
      assert.equal(p.status, 0, p.stderr);
      return p.stdout.trim();
    };
    git('init', '--quiet');
    git('commit', '--quiet', '--allow-empty', '-m', 'source');
    const source = git('rev-parse', 'HEAD');
    git('commit', '--quiet', '--allow-empty', '-m', 'workflow definition');
    const definition = git('rev-parse', 'HEAD');
    git('checkout', '--quiet', '--detach', source);
    const check = (commit, workflowCommit) => spawnSync('bash', ['-e', '-o', 'pipefail', '-c', script], {
      cwd: temp, encoding: 'utf8',
      env: { ...process.env, EXPECTED_COMMIT: commit, WORKFLOW_COMMIT: workflowCommit },
    });
    assert.equal(check(source, definition).status, 0, 'older approved source must be accepted');
    assert.notEqual(check(definition, definition).status, 0, 'HEAD mismatch must fail');
    assert.notEqual(check('main', definition).status, 0, 'non-SHA input must fail');
    git('checkout', '--quiet', '--orphan', 'unrelated');
    git('commit', '--quiet', '--allow-empty', '-m', 'unrelated source');
    const unrelated = git('rev-parse', 'HEAD');
    assert.notEqual(check(unrelated, definition).status, 0, 'unrelated source must fail');
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

// SDD-TEST: TEST-PUB-ARCHIVE
test('publish guard accepts exactly the verified tarball and rejects version, content, extra and missing files', async (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'musubix7-publish-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const source = join(temp, 'source');
  const packed = join(temp, 'packed');
  const extracted = join(temp, 'extracted');
  for (const dir of [source, packed, extracted]) mkdirSync(dir);
  for (const path of ['package.json', 'README.md', 'README-ja.md', 'LICENSE', 'bin', '.github/skills']) {
    cpSync(join(root, path), join(source, path), { recursive: true });
  }
  const command = (name, args, cwd = source) => {
    const p = spawnSync(name, args, { cwd, encoding: 'utf8', env: { ...process.env,
      npm_config_offline: 'true', npm_config_cache: join(temp, 'cache'),
      npm_config_userconfig: join(temp, 'unused-user.npmrc'),
      npm_config_globalconfig: join(temp, 'unused-global.npmrc') } });
    assert.equal(p.status, 0, p.stderr);
    return p.stdout;
  };
  const metadata = command('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', packed]);
  const manifest = join(packed, 'pack.json');
  writeFileSync(manifest, metadata);
  const [pack] = JSON.parse(metadata);
  const archive = join(packed, pack.filename);
  const original = readFileSync(archive);
  assert.equal(checkPackage(source, manifest, pack.version), archive);
  const packedFiles = new Set(pack.files.map((entry) => entry.path));
  for (const file of ['README.md', 'README-ja.md']) {
    assert.ok(packedFiles.has(file), `${file} must ship with the package`);
    const text = readFileSync(join(source, file), 'utf8');
    for (const match of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (!/^(?:https?:|#)/.test(match[1])) {
        assert.ok(packedFiles.has(match[1].split('#')[0]), `${file} links outside package: ${match[1]}`);
      }
    }
  }
  assert.throws(() => checkPackage(source, manifest, 'not-this-version'), /version/);
  assert.deepEqual(readFileSync(archive), original, 'guard must not rewrite the tarball');
  command('tar', ['-xzf', archive, '-C', extracted]);
  const paths = pack.files.map((entry) => `package/${entry.path}`);
  const license = join(extracted, 'package/LICENSE');
  const originalLicense = readFileSync(license);
  mkdirSync(join(extracted, 'package/.sdd'));
  writeFileSync(join(extracted, 'package/.sdd/not-for-distribution'), 'unwanted audit data');
  for (const change of ['content', 'extra', 'missing', 'missing-translation']) {
    await t.test(change, () => {
      writeFileSync(license, change === 'content' ? 'modified license' : originalLicense);
      const entries = change === 'extra' ? [...paths, 'package/.sdd/not-for-distribution'] :
        change === 'missing' ? paths.filter((p) => p !== 'package/.github/skills/sdd-tdd/LICENSE') :
          change === 'missing-translation' ? paths.filter((p) => p !== 'package/README-ja.md') : paths;
      command('tar', ['-czf', archive, '-C', extracted, ...entries]);
      assert.throws(() => checkPackage(source, manifest, pack.version), /content|files|allowlist|license/);
    });
  }
});
