import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { openBoard } from './board.mjs';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeServer } from './server.mjs';

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'task-board-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return join(dir, 'tasks.json');
}

test('create: trimmed title, UUID and todo', () => {
  const board = openBoard();
  const task = board.create('  Write tutorial  ');
  assert.ok(task, 'creation must return a task');
  assert.match(task.id, /^[0-9a-f-]{36}$/);
  assert.equal(task.title, 'Write tutorial');
  assert.equal(task.status, 'todo');
  assert.deepEqual(board.list(), [task]);
});

test('validation: blank, type and Unicode boundary; reject without mutation', () => {
  const board = openBoard();
  for (const title of ['   ', '', null, 42, 'a'.repeat(81), '😀'.repeat(81)]) {
    assert.throws(() => board.create(title), /title/, `reject ${JSON.stringify(title)}`);
  }
  assert.deepEqual(board.list(), []);
  assert.equal(board.create('😀'.repeat(80)).title, '😀'.repeat(80));
});

test('transitions: forward only, no-op, invalid requests leave state unchanged', () => {
  const board = openBoard();
  const task = board.create('Review guide');
  assert.deepEqual(board.transition(task.id, 'doing'), { ...task, status: 'doing' });
  assert.deepEqual(board.transition(task.id, 'doing'), { ...task, status: 'doing' });
  for (const [id, status] of [[task.id, 'todo'], [task.id, 'unknown'], ['missing', 'doing']]) {
    assert.throws(() => board.transition(id, status), /transition|status|not found/);
  }
  assert.equal(board.list()[0].status, 'doing');
  assert.equal(board.transition(task.id, 'done').status, 'done');
  assert.throws(() => board.transition(task.id, 'doing'), /transition/);
});

test('filters: status subsets and unknown rejection', () => {
  const board = openBoard();
  const first = board.create('First');
  const second = board.create('Second');
  board.transition(second.id, 'doing');
  assert.deepEqual(board.list('todo'), [first]);
  assert.equal(board.list('doing').length, 1);
  assert.deepEqual(board.list('done'), []);
  assert.equal(board.list('all').length, 2);
  assert.throws(() => board.list('unknown'), /filter/);
});

test('persistence: reopen restores IDs and state; invalid input never writes', t => {
  const file = fixture(t);
  const board = openBoard(file);
  const task = board.create('Survive restart');
  const updated = board.transition(task.id, 'doing');
  assert.deepEqual(openBoard(file).list(), [updated], 'new store must restore saved tasks');
  const before = readFileSync(file, 'utf8');
  assert.throws(() => board.create(' '), /title/);
  assert.throws(() => board.transition(task.id, 'todo'), /transition/);
  board.transition(task.id, 'doing');
  assert.equal(readFileSync(file, 'utf8'), before);
});

test('failures: corrupt file and write failure are explicit and nonmutating', t => {
  const file = fixture(t);
  writeFileSync(file, '{broken');
  assert.throws(() => openBoard(file), /JSON|Unexpected|property/);
  writeFileSync(file, JSON.stringify([{ id: 'bad', title: 'x', status: 'unknown' }]));
  assert.throws(() => openBoard(file), /saved/);
  writeFileSync(file, '[]');
  const board = openBoard(file);
  rmSync(file);
  mkdirSync(file);
  assert.throws(() => board.create('Fail to save'), /EISDIR|ENOTDIR/);
  assert.deepEqual(board.list(), []);
});

test('HTTP: create, reject, transition, filter, reload and UI asset', async t => {
  const file = fixture(t);
  const server = makeServer(openBoard(file));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve())));
  const base = `http://127.0.0.1:${server.address().port}`;
  const send = (path, method = 'GET', body) => fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  let response = await send('/api/tasks', 'POST', { title: 'Browser task' });
  assert.equal(response.status, 201, 'HTTP creation must return 201');
  const task = await response.json();
  response = await send('/api/tasks', 'POST', { title: ' ' });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /title/);
  assert.equal((await send('/api/tasks', 'POST', null)).status, 400);
  assert.equal((await fetch(base + '/api/tasks', { method: 'POST', body: '{bad' })).status, 400);
  assert.equal((await send('/api/tasks?status=unknown')).status, 400);
  assert.equal((await send('/api/tasks/missing', 'PATCH', { status: 'doing' })).status, 404);
  assert.equal((await send(`/api/tasks/${task.id}`, 'PATCH', { status: 'done' })).status, 409);
  assert.equal((await send(`/api/tasks/${task.id}`, 'PATCH', { status: 'doing' })).status, 200);
  assert.deepEqual(await (await send('/api/tasks?status=todo')).json(), []);
  assert.equal((await (await send('/api/tasks?status=doing')).json())[0].id, task.id);
  assert.equal(openBoard(file).list()[0].status, 'doing');
  const html = await (await send('/')).text();
  assert.match(html, /<form/);
  assert.match(html, /textContent/);
  assert.equal((await send('/not-found')).status, 404);
});
