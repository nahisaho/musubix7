import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { inside, isObject, nonempty } from './evidence.mjs';
import { requireThat } from './contract.mjs';

const locations = ['.github/skills/sdd-tdd', '.claude/skills/sdd-tdd'];
const hash = (data) => createHash('sha256').update(data).digest('hex');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function tree(directory) {
  const files = {};
  const walk = (dir, prefix) => {
    for (const name of readdirSync(dir).sort()) {
      const file = join(dir, name);
      const path = prefix ? `${prefix}/${name}` : name;
      const stat = lstatSync(file);
      requireThat(!stat.isSymbolicLink(), `symlink inside Skill tree: ${path}`);
      if (stat.isDirectory()) walk(file, path);
      else {
        requireThat(stat.isFile(), `unsupported file: ${path}`);
        Object.defineProperty(files, path, { value: hash(readFileSync(file)), enumerable: true });
      }
    }
  };
  walk(directory, '');
  requireThat(Object.hasOwn(files, 'SKILL.md'), 'missing SKILL.md');
  return files;
}

function safePath(root, path) {
  const full = resolve(root, path);
  const rel = relative(root, full);
  requireThat(rel && rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel),
    `invalid destination: ${path}`);
  let current = root;
  for (const segment of rel.split(sep)) {
    current = join(current, segment);
    if (lstatSync(current, { throwIfNoEntry: false })) inside(root, current);
  }
  return full;
}

function targetState(root, mode) {
  return locations.map((path, index) => {
    const full = safePath(root, path);
    const stat = lstatSync(full, { throwIfNoEntry: false });
    if (!stat) return null;
    requireThat(stat.isDirectory() || stat.isSymbolicLink(), `not a Skill directory: ${path}`);
    const link = stat.isSymbolicLink() ? readlinkSync(full) : null;
    if (index === 1 && mode === 'link') {
      requireThat(link !== null && realpathSync(full) === realpathSync(safePath(root, locations[0])),
        'Claude link must point to this project Copilot Skill');
    }
    return { link, files: tree(full) };
  });
}

export function installSkill(source, target, options = {}) {
  let baseline = 'unknown';
  let writing = false;
  let differences = [];
  try {
    const { mode, identity, adopt = false, apply = false } = options;
    requireThat(['copy', 'link'].includes(mode) && nonempty(identity), 'mode copy/link and source identity required');
    const root = realpathSync(target);
    const origin = realpathSync(source);
    const files = tree(origin);
    const metadata = safePath(root, '.sdd/skill-install.json');
    const stored = lstatSync(metadata, { throwIfNoEntry: false }) ?
      JSON.parse(readFileSync(metadata)) : null;
    const before = targetState(root, mode);
    differences = locations.flatMap((location, index) =>
      [...new Set([...Object.keys(files), ...Object.keys(before[index]?.files ?? {})])].sort()
        .map((path) => ({
          path: `${location}/${path}`,
          status: !Object.hasOwn(files, path) ? 'remove' : !before[index]?.files[path] ? 'add' :
            before[index].files[path] === files[path] ? 'unchanged' : 'change',
        })));
    if (stored) {
      baseline = 'known';
      requireThat(isObject(stored) && stored.version === 1 && stored.mode === mode &&
        isObject(stored.files) && Array.isArray(stored.targets), 'invalid baseline or mode change; manual review required');
      requireThat(same(before, stored.targets), 'local edit/missing/extra files or changed link; protected');
      requireThat(Object.keys(stored.files).every((p) => Object.hasOwn(files, p)),
        'source removes files; manual review required (no deletion)');
    } else if (before.some(Boolean)) {
      requireThat(adopt === true, 'unknown baseline; explicit adopt of identical content required');
      requireThat(before.every((s) => !s || same(s.files, files)), 'unknown baseline differs; protected');
      baseline = 'adopt-identical';
    } else {
      baseline = 'new';
    }
    if (!apply) return { ok: true, baseline, identity, mode, differences, changed: false };
    // Recheck immediately before writing. This is not a transaction or a multi-writer lock.
    requireThat(same(before, targetState(root, mode)), 'destination changed after preview');
    requireThat(same(files, tree(origin)), 'source changed after preview');
    writing = true;
    for (let index = 0; index < locations.length; index++) {
      const destination = safePath(root, locations[index]);
      if (index === 1 && mode === 'link') {
        if (!before[index]) {
          mkdirSync(safePath(root, dirname(locations[index])), { recursive: true });
          symlinkSync('../../.github/skills/sdd-tdd', destination, 'dir');
        }
        continue;
      }
      mkdirSync(destination, { recursive: true });
      for (const path of Object.keys(files)) {
        const to = safePath(root, `${locations[index]}/${path}`);
        mkdirSync(dirname(to), { recursive: true });
        const data = readFileSync(join(origin, path));
        requireThat(hash(data) === files[path], `source changed: ${path}`);
        writeFileSync(to, data);
      }
    }
    const after = targetState(root, mode);
    requireThat(after.every((s) => s && same(s.files, files)) && same(files, tree(origin)),
      'post-update identity mismatch; preserve files and inspect manually');
    mkdirSync(safePath(root, '.sdd'), { recursive: true });
    writeFileSync(metadata, JSON.stringify({ version: 1, identity, mode, files, targets: after }, null, 2) + '\n');
    return { ok: true, baseline, identity, mode, differences, changed: true };
  } catch (error) {
    return { ok: false, baseline, differences, issues: [error.message], changed: writing, incomplete: writing };
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [action, source, target, mode, identity, ...flags] = process.argv.slice(2);
  if (!['preview', 'apply'].includes(action) || !source || !target ||
      flags.some((f) => f !== '--adopt') || flags.length > 1) {
    console.error('usage: install.mjs preview|apply <source> <target-root> copy|link <identity> [--adopt]');
    process.exitCode = 1;
  } else {
    const result = installSkill(source, target, { mode, identity, adopt: flags.includes('--adopt'), apply: action === 'apply' });
    console.log(JSON.stringify(result));
    if (!result.ok) process.exitCode = 1;
  }
}
