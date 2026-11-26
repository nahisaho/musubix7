import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { checkPackage } from '../scripts/check-package.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// SDD-TEST: TEST-PUB-ARCHIVE
test('publish guard accepts exactly the verified tarball and rejects version, content, extra and missing files', async (t) => {
  const temp = mkdtempSync(join(tmpdir(), 'musubix7-publish-'));
  t.after(() => rmSync(temp, { recursive: true, force: true }));
  const source = join(temp, 'source');
  const packed = join(temp, 'packed');
  const extracted = join(temp, 'extracted');
  for (const dir of [source, packed, extracted]) mkdirSync(dir);
  for (const path of ['package.json', 'README.md', 'LICENSE', 'bin', '.github/skills']) {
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
  assert.throws(() => checkPackage(source, manifest, 'not-this-version'), /version/);
  assert.deepEqual(readFileSync(archive), original, 'guard must not rewrite the tarball');
  command('tar', ['-xzf', archive, '-C', extracted]);
  const paths = pack.files.map((entry) => `package/${entry.path}`);
  const license = join(extracted, 'package/LICENSE');
  const originalLicense = readFileSync(license);
  mkdirSync(join(extracted, 'package/.sdd'));
  writeFileSync(join(extracted, 'package/.sdd/not-for-distribution'), 'unwanted audit data');
  for (const change of ['content', 'extra', 'missing']) {
    await t.test(change, () => {
      writeFileSync(license, change === 'content' ? 'modified license' : originalLicense);
      const entries = change === 'extra' ? [...paths, 'package/.sdd/not-for-distribution'] :
        change === 'missing' ? paths.filter((p) => p !== 'package/.github/skills/sdd-tdd/LICENSE') : paths;
      command('tar', ['-czf', archive, '-C', extracted, ...entries]);
      assert.throws(() => checkPackage(source, manifest, pack.version), /content|files|allowlist|license/);
    });
  }
});
