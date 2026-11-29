import assert from 'node:assert/strict';
import { lstatSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createShop } from '../src/shop.mjs';
import { createServer } from '../src/server.mjs';

if (process.argv.length !== 3) throw new Error('usage: node scripts/http-demo.mjs <new-storage-file>');
const file = resolve(process.argv[2]);
try {
  lstatSync(file);
  throw new Error('Storage path already exists; choose a new owned file');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

let server;
let base;
const results = [];
const cart = (quantity) => ({ lines: [{ sku: 'BOOK', quantity }], coupon: '' });
const composite = { lines: [{ sku: 'BOOK', quantity: 2 }, { sku: 'MUG', quantity: 2 }], coupon: 'SAVE500' };
const boundary = { lines: [{ sku: 'BOOK', quantity: 2 }, { sku: 'MUG', quantity: 1 }], coupon: '' };

async function start() {
  server = createServer(createShop({ file }));
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
}

async function close() {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

async function call(label, path, input, key, raw = false) {
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers['Idempotency-Key'] = key;
  const response = await fetch(base + path, input === undefined ? {} : {
    method: 'POST', headers, body: raw ? input : JSON.stringify(input),
  });
  const result = { label, method: input === undefined ? 'GET' : 'POST', path,
    status: response.status, body: await response.json() };
  results.push(result);
  return result;
}

await start();
try {
  assert.equal((await call('initial-products', '/api/products')).status, 200);
  assert.equal((await call('composite-quote', '/api/quote', composite)).body.total, 8500);
  assert.equal((await call('boundary-no-coupon', '/api/quote', boundary)).body.total, 8200);
  assert.equal((await call('boundary-coupon', '/api/quote', { ...boundary, coupon: 'SAVE500' })).body.total, 8300);
  const first = await call('new-order', '/api/orders', composite, 'demo-order-one');
  assert.equal(first.status, 201);
  assert.equal(first.body.order.id, 'ORD-0001');
  const replay = await call('same-key-replay', '/api/orders', composite, 'demo-order-one');
  assert.equal(replay.status, 200);
  assert.deepEqual(replay.body.order, first.body.order);
  const before = readFileSync(file, 'utf8');
  assert.equal((await call('key-conflict', '/api/orders', cart(1), 'demo-order-one')).status, 409);
  assert.equal((await call('atomic-stock-rejection', '/api/orders',
    { lines: [{ sku: 'BOOK', quantity: 1 }, { sku: 'CABLE', quantity: 11 }], coupon: '' }, 'demo-atomic-one')).status, 409);
  assert.equal((await call('invalid-json', '/api/quote', '{broken', undefined, true)).status, 400);
  assert.equal((await call('duplicate-sku', '/api/quote',
    { lines: [{ sku: 'BOOK', quantity: 1 }, { sku: 'BOOK', quantity: 1 }], coupon: '' })).status, 400);
  assert.equal((await call('missing-key', '/api/orders', cart(1))).status, 400);
  assert.equal(readFileSync(file, 'utf8'), before);
  assert.equal((await call('after-errors-products', '/api/products')).body.find((p) => p.sku === 'BOOK').stock, 6);
  assert.equal((await call('seed-final-stock', '/api/orders', cart(4), 'demo-seed-order')).status, 201);
  const concurrent = await Promise.all([
    call('concurrent-one', '/api/orders', cart(2), 'demo-concurrent-one'),
    call('concurrent-two', '/api/orders', cart(2), 'demo-concurrent-two'),
  ]);
  assert.deepEqual(concurrent.map((result) => result.status).sort(), [201, 409]);
  assert.equal((await call('after-concurrent-products', '/api/products')).body.find((p) => p.sku === 'BOOK').stock, 0);
  await close();
  await start();
  const restarted = await call('replay-after-restart', '/api/orders', composite, 'demo-order-one');
  assert.equal(restarted.status, 200);
  assert.deepEqual(restarted.body.order, first.body.order);
  assert.equal((await call('products-after-restart', '/api/products')).body.find((p) => p.sku === 'BOOK').stock, 0);
  assert.equal(JSON.parse(readFileSync(file, 'utf8')).orders.length, 3);
} finally {
  await close();
}
const receipt = {
  executedAt: new Date().toISOString(), storage: file, total: results.length,
  successful: results.filter((r) => r.status < 400).length,
  expectedErrors: results.filter((r) => r.status >= 400).length,
  statuses: Object.fromEntries([...new Set(results.map((r) => r.status))].sort().map((status) =>
    [status, results.filter((r) => r.status === status).length])),
  finalOrders: 3, finalBookStock: 0, results,
};
console.log(JSON.stringify(receipt, null, 2));
