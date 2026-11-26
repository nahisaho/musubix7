// REQ-SHIP-01: free shipping at or above 100, otherwise 5.
export function shippingFee(total) {
  return total >= 100 ? 0 : 5;
}
