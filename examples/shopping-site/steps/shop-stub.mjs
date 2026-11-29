import { catalog } from './catalog.mjs';

export class ShopError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function createShop({ file }) {
  return {
    products: () => structuredClone(catalog),
    quote: () => ({ items: [], subtotal: 0, bulkDiscount: 0,
      couponDiscount: 0, shipping: 0, total: 0 }),
    checkout: () => ({ order: { id: 'ORD-STUB', quote: {} }, replayed: false }),
  };
}
