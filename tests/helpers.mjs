import { strict as assert } from 'node:assert';
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';

export function fencedBlocks(text, language) {
  return [...text.replace(/\r\n/g, '\n').matchAll(new RegExp('```' + language + '\\n([\\s\\S]*?)\\n```', 'g'))]
    .map((match) => match[1]);
}

export function skillHeader(text, name) {
  const header = text.match(/^---\r?\nname: ([a-z0-9-]+)\r?\ndescription: ([^\r\n]+)\r?\n---\r?\n/);
  assert.ok(header, 'Skill requires name and nonempty description frontmatter');
  assert.equal(header[1], name);
}

export function npmSync(args, options) {
  let cli = process.env.npm_execpath;
  if (!cli && process.platform === 'win32') {
    cli = [dirname(process.execPath), ...(process.env.PATH ?? '').split(delimiter)]
      .map((directory) => join(directory, 'node_modules/npm/bin/npm-cli.js'))
      .find((path) => existsSync(path));
    assert.ok(cli, 'npm CLI not found; run via npm test or use Node with npm installed alongside it');
  }
  const result = cli ? spawnSync(process.execPath, [cli, ...args], options) : spawnSync('npm', args, options);
  if (result.error) throw result.error;
  return result;
}

export function requireSymlinks(t, directory, types = ['dir', 'file']) {
  const probe = mkdtempSync(join(directory, 'symlink-capability-'));
  try {
    for (const type of types) {
      const source = join(probe, type);
      if (type === 'dir') mkdirSync(source);
      else writeFileSync(source, 'fixture capability');
      try {
        symlinkSync(source, `${source}-link`, type);
      } catch (error) {
        if (!['EPERM', 'EACCES', 'ENOSYS', 'ENOTSUP', 'EOPNOTSUPP'].includes(error.code)) throw error;
        t.skip(`symlink ${type} fixture unavailable (${error.code}); this link scope was not executed`);
        return false;
      }
    }
    return true;
  } finally {
    rmSync(probe, { recursive: true, force: true });
  }
}
