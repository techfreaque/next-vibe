import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    orderStatus: {
      draft: "Koncept",
      confirmed: "Potvrdená",
      partiallyDelivered: "Čiastočne dodaná",
      delivered: "Dodaná",
      cancelled: "Zrušená",
    },
    invoiceStatus: {
      nothing: "Nič na fakturáciu",
      toInvoice: "Na fakturáciu",
      partiallyInvoiced: "Čiastočne fakturovaná",
      invoiced: "Úplne fakturovaná",
    },
    invoiceKind: {
      regular: "Faktúra",
      downPayment: "Záloha",
    },
  },
};
