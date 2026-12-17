import { useEffect, useState } from "react";
import { perfumes, type Size } from "./perfumes";

export type CartItem = { id: string; size: Size; qty: number };
export const MAX_QTY = 99;
const KEY = "yp-bag-v1"; // Keep the original key so existing selections are preserved.

export function normalizeCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const valid: CartItem[] = [];
  for (const row of value) {
    if (!row || typeof row !== "object") continue;
    const { id, size, qty } = row as { id?: unknown; size?: unknown; qty?: unknown };
    if (typeof id !== "string" || !perfumes.some((p) => p.id === id) ||
        (size !== "50" && size !== "100") ||
        typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) continue;
    const existing = valid.find((item) => item.id === id && item.size === size);
    if (existing) existing.qty = Math.min(MAX_QTY, existing.qty + qty);
    else valid.push({ id, size, qty });
  }
  return valid;
}

export function cartSubtotal(items: CartItem[]) {
  return normalizeCartItems(items).reduce((sum, item) => {
    const product = perfumes.find((p) => p.id === item.id);
    return sum + (product ? product.prices[item.size] * item.qty : 0);
  }, 0);
}

export function addItem(items: CartItem[], id: string, size: Size): CartItem[] {
  const current = normalizeCartItems(items);
  if (!perfumes.some((p) => p.id === id) || (size !== "50" && size !== "100")) return current;
  const existing = current.find((item) => item.id === id && item.size === size);
  if (existing) return current.map((item) =>
    item === existing ? { ...item, qty: Math.min(MAX_QTY, item.qty + 1) } : item);
  return [...current, { id, size, qty: 1 }];
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved) setItems(normalizeCartItems(JSON.parse(saved)));
    } catch {
      // Storage can be disabled or data can be corrupt; the showroom still works.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      // Keep selection in memory if browser storage is not writable.
    }
  }, [items, ready]);

  return {
    items,
    count: items.reduce((sum, item) => sum + item.qty, 0),
    subtotal: cartSubtotal(items),
    add: (id: string, size: Size) => setItems((current) => addItem(current, id, size)),
    setQty: (id: string, size: Size, qty: number) => setItems((current) => {
      if (!Number.isFinite(qty) || qty <= 0) {
        return current.filter((item) => !(item.id === id && item.size === size));
      }
      const normalized = Math.min(MAX_QTY, Math.max(1, Math.floor(qty)));
      return current.map((item) =>
        item.id === id && item.size === size ? { ...item, qty: normalized } : item);
    }),
    remove: (id: string, size: Size) => setItems((current) =>
      current.filter((item) => !(item.id === id && item.size === size))),
    clear: () => setItems([]),
  };
}
