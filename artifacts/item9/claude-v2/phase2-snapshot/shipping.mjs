// REQ-SHIP-01: free shipping at or above 100, otherwise 5.
export function shippingFee(total) {
  return total >= 100 ? 0 : 5;
}

// REQ-SHIP-02: express = standard fee + 2.
export function expressShippingFee(total) {
  return shippingFee(total) + 2;
}
