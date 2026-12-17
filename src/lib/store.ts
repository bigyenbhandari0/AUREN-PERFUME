// Customize these values for each client. Never use an unverified contact.
export const store = {
  name: "AUREN",
  whatsapp: "", // International digits only, without +.
  email: "",
  currency: "NPR",
  credit: "Designed by AUREN",
};
export function enquiryUrl(message: string): string | null {
  if (/^[1-9]\d{7,14}$/.test(store.whatsapp)) return "https://wa.me/" + store.whatsapp + "?text=" + encodeURIComponent(message);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(store.email)) return "mailto:" + store.email + "?subject=" + encodeURIComponent("Fragrance enquiry") + "&body=" + encodeURIComponent(message);
  return null;
}
