import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { addItem, cartSubtotal, MAX_QTY, normalizeCartItems, useCart } from "@/lib/cart";
import { buildEnquiryMessage } from "@/lib/enquiry";
import { enquiryLinks, validEmail, validWhatsApp, type ShowroomSettings } from "@/lib/showroom";

const config: ShowroomSettings = {
  brandName: "Test Perfume Boutique",
  currencyLabel: "NPR",
  whatsappNumber: "9779800000000",
  contactEmail: "hello@example.com",
  designerCredit: "AUREN",
};

describe("safe customer selections", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => window.localStorage.clear());

  it("rejects corrupted saved selections and impossible quantities", () => {
    expect(normalizeCartItems(null)).toEqual([]);
    expect(normalizeCartItems("unexpected")).toEqual([]);
    expect(normalizeCartItems([
      { id: "unknown", size: "50", qty: 1 },
      { id: "ember-veil", size: "20", qty: 1 },
      { id: "ember-veil", size: "50", qty: -1 },
      { id: "ember-veil", size: "50", qty: "3" },
      { id: "ember-veil", size: "50", qty: 1.5 },
      { id: "ember-veil", size: "50", qty: Number.POSITIVE_INFINITY },
    ])).toEqual([]);
  });

  it("merges duplicate items, caps quantities, and calculates a correct subtotal", () => {
    const items = normalizeCartItems([
      { id: "ember-veil", size: "50", qty: 98 },
      { id: "ember-veil", size: "50", qty: 2 },
      { id: "moss-theory", size: "100", qty: 1 },
    ]);
    expect(items).toEqual([
      { id: "ember-veil", size: "50", qty: MAX_QTY },
      { id: "moss-theory", size: "100", qty: 1 },
    ]);
    expect(addItem(items, "ember-veil", "50")[0]?.qty).toBe(MAX_QTY);
    expect(cartSubtotal(items)).toBe(99 * 3900 + 6000);
  });

  it("recovers from malformed localStorage JSON", async () => {
    window.localStorage.setItem("yp-bag-v1", "{invalid JSON");
    const { result } = renderHook(() => useCart());
    await waitFor(() => expect(result.current.items).toEqual([]));
    act(() => result.current.add("blue-hour", "100"));
    expect(result.current.count).toBe(1);
    expect(result.current.subtotal).toBe(6500);
    await waitFor(() => expect(window.localStorage.getItem("yp-bag-v1")).toContain("blue-hour"));
  });

  it("removes quantity zero and never exceeds the maximum", () => {
    const { result } = renderHook(() => useCart());
    act(() => result.current.add("rose-static", "50"));
    act(() => result.current.setQty("rose-static", "50", 10000));
    expect(result.current.items[0]?.qty).toBe(MAX_QTY);
    act(() => result.current.setQty("rose-static", "50", 0));
    expect(result.current.items).toEqual([]);
  });
});

describe("genuine direct enquiries", () => {
  it("creates a readable enquiry, not a payment or order receipt", () => {
    const message = buildEnquiryMessage([
      { id: "ember-veil", size: "50", qty: 2 },
      { id: "rose-static", size: "100", qty: 1 },
    ]);
    expect(message).toContain("Ember Veil · 50 ml × 2");
    expect(message).toContain("Rose Static · 100 ml × 1");
    expect(message).toContain("NPR 14,000");
    expect(message).toContain("not a confirmed order or payment");
    expect(buildEnquiryMessage([])).toBe("");
  });

  it("uses no external contact when none is configured", () => {
    const links = enquiryLinks("Hello", { ...config, whatsappNumber: "", contactEmail: "" });
    expect(links.whatsapp).toBeNull();
    expect(links.email).toBeNull();
  });

  it("builds encoded WhatsApp and mailto links only for valid contacts", () => {
    const links = enquiryLinks("Two bottles & a quote?", config);
    expect(links.whatsapp).toBe("https://wa.me/9779800000000?text=Two%20bottles%20%26%20a%20quote%3F");
    expect(links.email).toContain("mailto:hello@example.com?");
    expect(links.email).toContain("Two%20bottles%20%26%20a%20quote%3F");
    expect(validWhatsApp("+977 9800000000")).toBeNull();
    expect(validEmail("bad-email")).toBeNull();
  });
});
