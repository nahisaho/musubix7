import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { createShop } from '../src/shop.mjs';
import { createServer } from '../src/server.mjs';
import { fixture } from './helpers.mjs';

const cart = (quantity = 2) => ({ lines: [{ sku: 'BOOK', quantity }], coupon: '' });

async function site(t) {
  const options = fixture(t);
  const logged = [];
  const server = createServer(createShop(options), { logError: (error) => logged.push(error) });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    ...options, logged,
    async get(path) {
      const response = await fetch(base + path);
      return { status: response.status, body: await response.json() };
    },
    async post(path, input, key, { raw = false, type = 'application/json' } = {}) {
      const headers = { 'Content-Type': type };
      if (key !== undefined) headers['Idempotency-Key'] = key;
      const response = await fetch(base + path, {
        method: 'POST', headers, body: raw ? input : JSON.stringify(input),
      });
      return { status: response.status, body: await response.json() };
    },
  };
}

test('TEST-HTTP-FLOW: quote, commit, replay and conflict affect inventory exactly once', async (t) => {
  const api = await site(t);
  assert.equal((await api.get('/api/products')).status, 200);
  const input = { lines: [{ sku: 'BOOK', quantity: 2 }, { sku: 'MUG', quantity: 2 }], coupon: 'SAVE500' };
  const quote = await api.post('/api/quote', input);
  assert.equal(quote.status, 200);
  assert.equal(quote.body.total, 8500);
  const first = await api.post('/api/orders', input, 'http-order-one');
  assert.equal(first.status, 201);
  assert.equal(first.body.order.id, 'ORD-0001');
  const replay = await api.post('/api/orders', input, 'http-order-one');
  assert.equal(replay.status, 200);
  assert.deepEqual(replay.body.order, first.body.order);
  assert.equal((await api.post('/api/orders', cart(1), 'http-order-one')).status, 409);
  const products = (await api.get('/api/products')).body;
  assert.equal(products.find((item) => item.sku === 'BOOK').stock, 6);
  assert.equal(products.find((item) => item.sku === 'MUG').stock, 4);
  assert.equal(JSON.parse(readFileSync(api.file, 'utf8')).orders.length, 1);
});

test('TEST-HTTP-CONCURRENT: competing requests cannot oversell final stock', async (t) => {
  const api = await site(t);
  assert.equal((await api.post('/api/orders', cart(6), 'seed-order')).status, 201);
  const results = await Promise.all([
    api.post('/api/orders', cart(2), 'concurrent-one'),
    api.post('/api/orders', cart(2), 'concurrent-two'),
  ]);
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 409]);
  const products = (await api.get('/api/products')).body;
  assert.equal(products.find((item) => item.sku === 'BOOK').stock, 0);
  assert.equal(JSON.parse(readFileSync(api.file, 'utf8')).orders.length, 2);
});

test('TEST-HTTP-ERRORS: malformed requests and storage failures are explicit', async (t) => {
  const api = await site(t);
  assert.equal((await api.post('/api/quote', '{broken', undefined, { raw: true })).status, 400);
  assert.equal((await api.post('/api/quote', cart(1), undefined, { type: 'text/plain' })).status, 415);
  assert.equal((await api.post('/api/quote', ' '.repeat(16385), undefined, { raw: true })).status, 413);
  assert.equal((await api.post('/api/quote', cart(0))).status, 400);
  assert.equal((await api.post('/api/orders', cart(1))).status, 400);
  assert.equal((await api.get('/api/missing')).status, 404);
  assert.equal(existsSync(api.file), false);
  mkdirSync(api.file);
  const failed = await api.post('/api/orders', cart(1), 'failed-storage');
  assert.deepEqual(failed, { status: 500, body: { error: 'Internal server error' } });
  assert.equal(api.logged.length, 1);
  assert.match(api.logged[0].message, /EISDIR|ENOTEMPTY/);
  assert.equal((await api.get('/api/products')).body.find((item) => item.sku === 'BOOK').stock, 8);
});
