import { describe, expect, it } from "vitest";
import { sanitizeCart, cartSubtotal, addItem } from "@/lib/cart";
describe("showroom selection", () => {
  it("rejects malformed saved selections", () => {
    expect(sanitizeCart(null)).toEqual([]);
    expect(sanitizeCart([{id:"unknown",size:"50",qty:1},{id:"ember-veil",size:"20",qty:1},{id:"ember-veil",size:"50",qty:-1}])).toEqual([]);
  });
  it("merges duplicate selections and calculates subtotal", () => {
    const items = sanitizeCart([{id:"ember-veil",size:"50",qty:2},{id:"ember-veil",size:"50",qty:1}]);
    expect(items).toEqual([{id:"ember-veil",size:"50",qty:3}]);
    expect(cartSubtotal(items)).toBe(11700);
    expect(addItem(items,"ember-veil","50")[0].qty).toBe(4);
  });
});
