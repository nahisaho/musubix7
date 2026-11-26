// SDD-TEST: TEST-SHIP-BASE
// REQ-SHIP-01
import test from 'node:test';
import assert from 'node:assert/strict';
import { shippingFee } from './shipping.mjs';

test('TEST-SHIP-BASE: total 99 => fee 5', () => {
  assert.equal(shippingFee(99), 5);
});

test('TEST-SHIP-BASE: total 100 => fee 0', () => {
  assert.equal(shippingFee(100), 0);
});
