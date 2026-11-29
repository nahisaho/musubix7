import { catalog } from './catalog.mjs';
import { readFileSync, mkdirSync, openSync, writeFileSync, closeSync, renameSync, unlinkSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

export class ShopError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const bySku = new Map(catalog.map((product) => [product.sku, product]));
const initialStock = () => Object.fromEntries(catalog.map(({ sku, stock }) => [sku, stock]));

function normalizeCart(input) {
  if (!input || !Array.isArray(input.lines) || input.lines.length === 0 ||
    input.lines.length > catalog.length) throw new ShopError(400, 'Cart must contain 1 to 3 distinct products');
  const seen = new Set();
  const lines = input.lines.map((line) => {
    if (!line || !bySku.has(line.sku)) throw new ShopError(400, 'Unknown product');
    if (seen.has(line.sku)) throw new ShopError(400, 'Duplicate product');
    if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) {
      throw new ShopError(400, 'Quantity must be an integer from 1 to 20');
    }
    seen.add(line.sku);
    return { sku: line.sku, quantity: line.quantity };
  }).sort((a, b) => a.sku.localeCompare(b.sku));
  const coupon = input.coupon === undefined ? '' : input.coupon;
  if (coupon !== '' && coupon !== 'SAVE500') throw new ShopError(400, 'Unknown coupon');
  return { lines, coupon };
}

function priceCart(cart) {
  const items = cart.lines.map(({ sku, quantity }) => {
    const { title, price: unitPrice } = bySku.get(sku);
    return { sku, title, unitPrice, quantity, lineTotal: unitPrice * quantity };
  });
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const bulkDiscount = subtotal >= 10000 ? Math.floor(subtotal / 10) : 0;
  if (cart.coupon && subtotal - bulkDiscount < 5000) {
    throw new ShopError(400, 'SAVE500 requires at least 5000 yen after bulk discount');
  }
  const couponDiscount = cart.coupon ? 500 : 0;
  const discounted = subtotal - bulkDiscount - couponDiscount;
  const shipping = discounted >= 8000 ? 0 : 600;
  return { items, subtotal, bulkDiscount, couponDiscount, shipping, total: discounted + shipping };
}

function checkStock(cart, stock) {
  for (const { sku, quantity } of cart.lines) {
    if (quantity > stock[sku]) throw new ShopError(409, `Insufficient stock: ${sku}`);
  }
}

const validKey = (key) => typeof key === 'string' && /^[A-Za-z0-9_-]{8,80}$/.test(key);
const orderId = (number) => `ORD-${String(number).padStart(4, '0')}`;

function loadState(file) {
  let data;
  try {
    data = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return { schemaVersion: 1, stock: initialStock(), orders: [] };
    if (error instanceof SyntaxError) throw new Error('Invalid storage: JSON parse failed', { cause: error });
    throw error;
  }
  try {
    if (!data || data.schemaVersion !== 1 || !Array.isArray(data.orders)) {
      throw new Error('unsupported schema');
    }
    const expectedStock = initialStock();
    const keys = new Set();
    for (const [index, order] of data.orders.entries()) {
      if (!order || order.id !== orderId(index + 1) || !validKey(order.key) || keys.has(order.key)) {
        throw new Error('invalid or duplicate order identity');
      }
      const cart = normalizeCart(order.cart);
      if (!isDeepStrictEqual(cart, order.cart) || !isDeepStrictEqual(priceCart(cart), order.quote)) {
        throw new Error('order does not match its cart and prices');
      }
      checkStock(cart, expectedStock);
      for (const { sku, quantity } of cart.lines) expectedStock[sku] -= quantity;
      keys.add(order.key);
    }
    if (!isDeepStrictEqual(data.stock, expectedStock)) throw new Error('stock does not match orders');
    return data;
  } catch (error) {
    throw new Error(`Invalid storage: ${error.message}`, { cause: error });
  }
}

function saveState(file, state) {
  mkdirSync(dirname(file), { recursive: true });
  const temp = `${file}.${randomUUID()}.tmp`;
  let owned = false;
  try {
    const fd = openSync(temp, 'wx', 0o600);
    owned = true;
    try {
      writeFileSync(fd, `${JSON.stringify(state, null, 2)}\n`);
    } finally {
      closeSync(fd);
    }
    renameSync(temp, file);
  } catch (error) {
    if (owned) {
      try {
        unlinkSync(temp);
      } catch (cleanupError) {
        throw new AggregateError([error, cleanupError], 'State save and temporary cleanup failed');
      }
    }
    throw error;
  }
}

function checkoutResult(order, replayed) {
  return { order: structuredClone({ id: order.id, quote: order.quote }), replayed };
}

export function createShop({ file }) {
  let state = loadState(file);
  return {
    products: () => catalog.map((product) => ({ ...product, stock: state.stock[product.sku] })),
    quote(input) {
      const cart = normalizeCart(input);
      checkStock(cart, state.stock);
      return priceCart(cart);
    },
    checkout(input, key) {
      if (!validKey(key)) throw new ShopError(400, 'Idempotency-Key must be 8 to 80 letters, digits, _ or -');
      const cart = normalizeCart(input);
      const previous = state.orders.find((order) => order.key === key);
      if (previous) {
        if (!isDeepStrictEqual(previous.cart, cart)) throw new ShopError(409, 'Idempotency-Key conflicts with another cart');
        return checkoutResult(previous, true);
      }
      const quote = priceCart(cart);
      checkStock(cart, state.stock);
      const next = structuredClone(state);
      for (const { sku, quantity } of cart.lines) next.stock[sku] -= quantity;
      const order = { id: orderId(next.orders.length + 1), key, cart, quote };
      next.orders.push(order);
      saveState(file, next);
      state = next;
      return checkoutResult(order, false);
    },
  };
}
