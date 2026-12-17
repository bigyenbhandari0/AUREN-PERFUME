/**
 * Client-facing configuration. Do not put actual private customer data here.
 * Supply verified seller contact details before enabling public enquiries.
 */
export type ShowroomSettings = {
  brandName: string;
  currencyLabel: string;
  whatsappNumber: string;
  contactEmail: string;
  designerCredit: string;
};

export const showroom: ShowroomSettings = {
  brandName: "AUREN PERFUMES",
  currencyLabel: "NPR",
  whatsappNumber: "", // Country code + number, digits only. Blank disables WhatsApp.
  contactEmail: "",   // Blank disables email.
  designerCredit: "AUREN",
};

export function validWhatsApp(number: string): string | null {
  const trimmed = number.trim();
  return /^[1-9][0-9]{7,14}$/.test(trimmed) ? trimmed : null;
}

export function validEmail(address: string): string | null {
  const trimmed = address.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : null;
}

export function enquiryLinks(message: string, config: ShowroomSettings = showroom) {
  const phone = validWhatsApp(config.whatsappNumber);
  const email = validEmail(config.contactEmail);
  return {
    whatsapp: phone ? "https://wa.me/" + phone + "?text=" + encodeURIComponent(message) : null,
    email: email ? "mailto:" + email + "?subject=" + encodeURIComponent("Fragrance enquiry") + "&body=" + encodeURIComponent(message) : null,
  };
}
