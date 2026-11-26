import { strict as assert } from 'node:assert';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkManifest, snapshot } from '../../.github/skills/sdd-tdd/scripts/evidence.mjs';
import { bindContract, checkContract } from '../../.github/skills/sdd-tdd/scripts/contract.mjs';
import { selectContext } from '../../.github/skills/sdd-tdd/scripts/context.mjs';

const [action, root] = process.argv.slice(2);
assert.ok(root && root.includes('/item9-measure-'), 'explicit item9 measurement directory required');
const save = (path, data) => writeFileSync(join(root, path), JSON.stringify(data));
if (action === 'prepare') {
  mkdirSync(join(root, 'current'), { recursive: true });
  mkdirSync(join(root, 'history'), { recursive: true });
  writeFileSync(join(root, 'spec.md'), '| REQ-X | 日本語 |\n');
  writeFileSync(join(root, 'test.mjs'), '// SDD-TEST: TEST-X\n');
  writeFileSync(join(root, 'src.mjs'), 'export const x = 1;\n');
  const inputs = ['spec.md', 'test.mjs', 'src.mjs'];
  // Synthetic current fixture for read-boundary measurement, not execution evidence.
  save('manifest.json', { checks: [{ id: 'unit', command: 'node --test test.mjs', inputs }] });
  save('current/unit.json', { id: 'unit', command: 'node --test test.mjs', status: 'pass',
    executed: true, exitCode: 0, skipped: 0, inputs: snapshot(root, inputs) });
  const contract = { specs: ['spec.md'], tests: ['test.mjs'],
    links: [{ req: 'REQ-X', test: 'TEST-X' }], inputs };
  contract.binding = bindContract(root, contract);
  save('contract.json', contract);
  save('index.json', { nodes: [{ id: 'x', reqs: ['REQ-X'], features: [], files: [],
    paths: ['spec.md', 'test.mjs'], deps: [] }] });
} else if (action === 'grow') {
  for (let n = 0; n < 2000; n++) writeFileSync(join(root, 'history', `${n}.json`), 'x'.repeat(8192));
  console.log(JSON.stringify({ historyFiles: 2000, historyBytes: 16384000 }));
} else if (action === 'check') {
  const contract = JSON.parse(readFileSync(join(root, 'contract.json')));
  const index = JSON.parse(readFileSync(join(root, 'index.json')));
  const evidence = checkManifest(root, 'manifest.json');
  const trace = checkContract(root, contract);
  const context = selectContext(root, index, 'req:REQ-X', 1000);
  assert.equal(evidence.ok, true);
  assert.equal(trace.ok, true);
  assert.equal(context.ok, true);
  assert.equal(context.bytes, Buffer.byteLength(context.context));
  assert.equal(selectContext(root, index, 'req:REQ-X', context.bytes).ok, true);
  assert.equal(selectContext(root, index, 'req:REQ-X', context.bytes - 1).ok, false);
  console.log(JSON.stringify({ evidence: evidence.io, contract: trace.io,
    context: { io: context.io, bytes: context.bytes, exactBoundary: true, oneByteBelowRejected: true } }));
} else {
  throw new Error('prepare|grow|check required');
}
