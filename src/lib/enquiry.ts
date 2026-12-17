import type { CartItem } from "./cart";
import { perfumes, formatNPR } from "./perfumes";
import { showroom } from "./showroom";

/** A request to contact the seller, never an order or an invoice. */
export function buildEnquiryMessage(items: CartItem[]) {
  const lines = items.flatMap((item) => {
    const product = perfumes.find((p) => p.id === item.id);
    if (!product || !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 99 ||
        (item.size !== "50" && item.size !== "100")) return [];
    return [product.name + " · " + item.size + " ml × " + item.qty +
      " — " + formatNPR(product.prices[item.size] * item.qty)];
  });
  if (lines.length === 0) return "";
  const total = items.reduce((sum, item) => {
    const product = perfumes.find((p) => p.id === item.id);
    if (!product || (item.size !== "50" && item.size !== "100") ||
        !Number.isInteger(item.qty) || item.qty < 1 || item.qty > 99) return sum;
    return sum + product.prices[item.size] * item.qty;
  }, 0);
  return [
    "Hello " + showroom.brandName + ", I'd like to ask about these fragrances:",
    "",
    ...lines,
    "",
    "Indicative product subtotal: " + formatNPR(total),
    "Please confirm availability, delivery charges, and final pricing.",
    "This is an enquiry, not a confirmed order or payment.",
  ].join("\n");
}
