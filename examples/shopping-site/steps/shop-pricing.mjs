import { catalog } from './catalog.mjs';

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

export function createShop({ file }) {
  return {
    products: () => structuredClone(catalog),
    quote(input) {
      const cart = normalizeCart(input);
      checkStock(cart, initialStock());
      return priceCart(cart);
    },
    checkout: () => ({ order: { id: 'ORD-STUB', quote: {} }, replayed: false }),
  };
}
