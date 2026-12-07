import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    orderStatus: {
      draft: "Entwurf",
      confirmed: "Bestätigt",
      partiallyDelivered: "Teilweise geliefert",
      delivered: "Geliefert",
      cancelled: "Storniert",
    },
    invoiceStatus: {
      nothing: "Nichts abzurechnen",
      toInvoice: "Abzurechnen",
      partiallyInvoiced: "Teilweise abgerechnet",
      invoiced: "Vollständig abgerechnet",
    },
    invoiceKind: {
      regular: "Rechnung",
      downPayment: "Anzahlung",
    },
  },
};
