import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createShop, ShopError } from '../src/shop.mjs';
import { fixture } from './helpers.mjs';

const cart = (lines, coupon = '') => ({
  lines: lines.map(([sku, quantity]) => ({ sku, quantity })), coupon,
});
const costs = ({ subtotal, bulkDiscount, couponDiscount, shipping, total }) =>
  ({ subtotal, bulkDiscount, couponDiscount, shipping, total });
const rejects = (status) => (error) => error instanceof ShopError && error.status === status;

test('TEST-PRICE-COMPOSITE: bulk then coupon then shipping with line items', (t) => {
  const shop = createShop(fixture(t));
  const quote = shop.quote(cart([['BOOK', 2], ['MUG', 2]], 'SAVE500'));
  assert.deepEqual(costs(quote), {
    subtotal: 10000, bulkDiscount: 1000, couponDiscount: 500, shipping: 0, total: 8500,
  });
  assert.deepEqual(quote.items, [
    { sku: 'BOOK', title: '設計の本', unitPrice: 3200, quantity: 2, lineTotal: 6400 },
    { sku: 'MUG', title: 'マグカップ', unitPrice: 1800, quantity: 2, lineTotal: 3600 },
  ]);
});

test('TEST-PRICE-SHIPPING: coupon can cross free-shipping boundary', (t) => {
  const shop = createShop(fixture(t));
  assert.equal(shop.quote(cart([['BOOK', 2], ['MUG', 1]])).total, 8200);
  assert.deepEqual(costs(shop.quote(cart([['BOOK', 2], ['MUG', 1]], 'SAVE500'))), {
    subtotal: 8200, bulkDiscount: 0, couponDiscount: 500, shipping: 600, total: 8300,
  });
});

test('TEST-PRICE-BOUNDARY: discount, shipping and coupon thresholds', (t) => {
  const shop = createShop(fixture(t));
  assert.equal(shop.quote(cart([['BOOK', 1], ['CABLE', 4]])).shipping, 0);
  assert.equal(shop.quote(cart([['BOOK', 1], ['MUG', 3], ['CABLE', 1]])).bulkDiscount, 0);
  assert.equal(shop.quote(cart([['BOOK', 2], ['MUG', 2]])).bulkDiscount, 1000);
  assert.equal(shop.quote(cart([['BOOK', 1], ['MUG', 1]], 'SAVE500')).couponDiscount, 500);
  assert.throws(() => shop.quote(cart([['BOOK', 1]], 'SAVE500')), rejects(400));
});

test('TEST-PRICE-INVALID: invalid and ambiguous carts fail explicitly', (t) => {
  const shop = createShop(fixture(t));
  for (const input of [null, cart([]), cart([['UNKNOWN', 1]]),
    ...[0, -1, 1.5, 21, '2'].map((qty) => cart([['BOOK', qty]])),
    cart([['BOOK', 1], ['BOOK', 1]]), cart([['BOOK', 1]], 'NOPE'),
    { lines: [{ sku: 'BOOK', quantity: 1 }], coupon: 500 }]) {
    assert.throws(() => shop.quote(input), rejects(400));
  }
});

test('TEST-SHOP-ORDER: persist order and inventory, then replay after restart', (t) => {
  const options = fixture(t);
  const shop = createShop(options);
  const input = cart([['BOOK', 2], ['MUG', 2]], 'SAVE500');
  const result = shop.checkout(input, 'order-one');
  assert.equal(result.order.id, 'ORD-0001');
  assert.equal(result.replayed, false);
  assert.equal(shop.products().find((item) => item.sku === 'BOOK').stock, 6);
  assert.equal(existsSync(options.file), true);
  const restarted = createShop(options);
  assert.equal(restarted.products().find((item) => item.sku === 'MUG').stock, 4);
  assert.deepEqual(restarted.checkout(input, 'order-one'), { ...result, replayed: true });
  assert.equal(JSON.parse(readFileSync(options.file, 'utf8')).orders.length, 1);
});

test('TEST-SHOP-ATOMIC: a later unavailable SKU changes no inventory or file', (t) => {
  const options = fixture(t);
  const shop = createShop(options);
  const before = shop.products();
  assert.throws(() => shop.checkout(cart([['BOOK', 1], ['CABLE', 11]]), 'atomic-one'), rejects(409));
  assert.deepEqual(shop.products(), before);
  assert.equal(existsSync(options.file), false);
});

test('TEST-SHOP-IDEMPOTENCY: canonical replay and conflicting key preserve bytes', (t) => {
  const options = fixture(t);
  const shop = createShop(options);
  const first = shop.checkout(cart([['BOOK', 1], ['MUG', 1]], 'SAVE500'), 'retry-one');
  const second = shop.checkout(cart([['MUG', 1], ['BOOK', 1]], 'SAVE500'), 'retry-one');
  assert.equal(second.replayed, true);
  assert.deepEqual(second.order, first.order);
  const before = readFileSync(options.file, 'utf8');
  assert.throws(() => shop.checkout(cart([['BOOK', 2]]), 'retry-one'), rejects(409));
  assert.equal(readFileSync(options.file, 'utf8'), before);
  assert.throws(() => shop.checkout(cart([['BOOK', 1]]), ''), rejects(400));
});

test('TEST-SHOP-IO: failed atomic rename changes no in-memory stock and cleans own temp', (t) => {
  const options = fixture(t);
  const shop = createShop(options);
  const before = shop.products();
  mkdirSync(options.file);
  assert.throws(() => shop.checkout(cart([['BOOK', 1]]), 'io-failure'), /EISDIR|ENOTEMPTY/);
  assert.deepEqual(shop.products(), before);
  assert.deepEqual(readdirSync(options.dir), ['store.json']);
});

test('TEST-SHOP-CORRUPT: invalid JSON and inconsistent state stop startup without reset', (t) => {
  const options = fixture(t);
  for (const data of ['{broken', '{"schemaVersion":99}',
    JSON.stringify({ schemaVersion: 1, stock: { BOOK: 7, MUG: 6, CABLE: 10 }, orders: [] })]) {
    writeFileSync(options.file, data);
    assert.throws(() => createShop(options), /Invalid storage/);
    assert.equal(readFileSync(options.file, 'utf8'), data);
  }
});
