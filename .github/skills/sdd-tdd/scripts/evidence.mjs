import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;

export function snapshot(root, paths) {
  if (!Array.isArray(paths) || paths.length === 0 || paths.some((p) => !nonempty(p)) ||
      new Set(paths).size !== paths.length) {
    throw new Error('inputs must be a non-empty list of unique paths');
  }
  const base = realpathSync(root);
  const hashes = {};
  for (const path of paths) {
    if (isAbsolute(path)) throw new Error(`absolute input: ${path}`);
    const file = realpathSync(resolve(base, path));
    const rel = relative(base, file);
    if (!rel || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel) || !statSync(file).isFile()) {
      throw new Error(`input is not a file inside the project: ${path}`);
    }
    Object.defineProperty(hashes, path, {
      value: createHash('sha256').update(readFileSync(file)).digest('hex'),
      enumerable: true,
    });
  }
  return hashes;
}

export function evaluate(evidence, root) {
  const issues = [];
  if (!isObject(evidence) || !Array.isArray(evidence.checks) || evidence.checks.length === 0 ||
      !Array.isArray(evidence.results)) {
    return { ok: false, issues: ['missing or invalid checks/results'] };
  }
  const ids = new Set();
  for (const check of evidence.checks) {
    if (!isObject(check) || !nonempty(check.id) || !nonempty(check.command) || ids.has(check.id)) {
      issues.push('invalid or duplicate check');
      continue;
    }
    ids.add(check.id);
    const result = evidence.results.findLast((r) => isObject(r) && r.id === check.id);
    if (!result) {
      issues.push(`${check.id}: missing result`);
      continue;
    }
    if (result.status !== 'pass' || result.executed !== true || result.exitCode !== 0 ||
        result.skipped !== 0 || result.command !== check.command) {
      issues.push(`${check.id}: failed, skipped, unexecuted or changed command`);
      continue;
    }
    try {
      const current = snapshot(root, check.inputs);
      if (!isObject(result.inputs) || Object.keys(result.inputs).length !== Object.keys(current).length ||
          Object.keys(current).some((path) => result.inputs[path] !== current[path])) {
        issues.push(`${check.id}: stale or missing input hashes`);
      }
    } catch (error) {
      issues.push(`${check.id}: invalid input: ${error.message}`);
    }
  }
  if (evidence.results.some((r) => !isObject(r) || !ids.has(r.id))) {
    issues.push('invalid result or unknown check');
  }
  return { ok: issues.length === 0, issues };
}

function main(args) {
  const [action, ...rest] = args;
  if (action === 'snapshot') {
    console.log(JSON.stringify(snapshot(process.cwd(), rest), null, 2));
  } else if (action === 'check' && rest.length === 1) {
    const evidence = JSON.parse(readFileSync(rest[0], 'utf8'));
    const result = evaluate(evidence, process.cwd());
    console.log(result.ok ? 'PASS' : `INCOMPLETE\n${result.issues.join('\n')}`);
    if (!result.ok) process.exitCode = 1;
  } else {
    throw new Error('usage: evidence.mjs snapshot <input>... | check <evidence.json>');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`ERROR: ${error.message}`);
    process.exitCode = 1;
  }
}
