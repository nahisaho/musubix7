import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { discount } from './discount.ts';

test('100以上は10、それ以外は0', () => {
  assert.equal(discount(100), 10);
  assert.equal(discount(99), 0);
});
