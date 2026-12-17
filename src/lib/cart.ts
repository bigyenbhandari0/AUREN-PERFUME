import { useEffect, useState } from "react";
import { perfumes, type Size } from "./perfumes";

export type CartItem = { id: string; size: Size; qty: number };
const KEY = "yp-bag-v1";

export function sanitizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const result: CartItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || !perfumes.some(p => p.id === item.id) || !["50","100"].includes(item.size) || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 99) continue;
    const existing = result.find(i => i.id === item.id && i.size === item.size);
    if (existing) existing.qty = Math.min(99, existing.qty + item.qty);
    else result.push({id:item.id,size:item.size,qty:item.qty});
  }
  return result;
}

export function cartSubtotal(items: CartItem[]) {
  return items.reduce((s, i) => {
    const p = perfumes.find((x) => x.id === i.id);
    return s + (p ? p.prices[i.size] * i.qty : 0);
  }, 0);
}

export function addItem(items: CartItem[], id: string, size: Size): CartItem[] {
  const f = items.find((i) => i.id === id && i.size === size);
  if (f) return items.map((i) => (i === f ? { ...i, qty: Math.min(99, i.qty + 1) } : i));
  return [...items, { id, size, qty: 1 }];
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(sanitizeCart(JSON.parse(raw)));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* Selection remains usable in memory. */ } }
  }, [items, ready]);

  return {
    items,
    count: items.reduce((s, i) => s + i.qty, 0),
    subtotal: cartSubtotal(items),
    add: (id: string, size: Size) => setItems((c) => addItem(c, id, size)),
    setQty: (id: string, size: Size, qty: number) =>
      setItems((c) =>
        qty <= 0
          ? c.filter((i) => !(i.id === id && i.size === size))
          : c.map((i) => (i.id === id && i.size === size ? { ...i, qty: Math.min(99, Math.floor(qty)) } : i)),
      ),
    remove: (id: string, size: Size) => setItems((c) => c.filter((i) => !(i.id === id && i.size === size))),
  };
}
